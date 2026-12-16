"""A continuous negative of a stellar river for the unmoored ocean.
No source photographs. Sky directions and star magnitudes are seeded separately.
"""
from pathlib import Path
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
import numpy as np
import math
rng=np.random.default_rng(2173031)
W,H=4096,2048
pi=math.pi
ROOT=Path(__file__).resolve().parents[1]
# The old galactic plane passes from lower left to upper right as seen from the water.
lon=np.linspace(-pi,pi,W,dtype='f',endpoint=False)[None,:]
lat=np.linspace(-pi/2,pi/2,H,dtype='f')[:,None]
centerLat=.354
slope=.43
X=np.cos(lat)*np.sin(lon)
Y=np.sin(lat)*np.ones_like(X)
Z=np.cos(lat)*np.cos(lon)
x=X*.872+Y*.451-Z*.164
y=-X*.481+Y*.827-Z*.29
z=Z*.942+Y*.333
u=np.arctan2(x,z)
v=np.arcsin(np.clip(y,-1,1))
def cloud(f,l,stretch=1):
    src=rng.normal(0,1,(max(4,int(f*stretch)),f*2)).astype('f')
    yy=(v/pi+.5)*src.shape[0]
    xx=(u/(2*pi)+.5)*src.shape[1]
    out=map_coordinates(src,[yy,xx],order=1,mode='grid-wrap',prefilter=False)
    return out*l
def squash(x):return np.clip(x,0,1)
def normbell(x):return np.exp(-np.minimum(40,x*x))
def grain(l,rat=1):
    return sum(cloud(f,w,rat) for f,w in l)
f=grain([(9,.31),(14,.27),(23,.27),(46,.19),(87,.169),(173,.154),(380,.12),(879,.084),(1497,.064),(2400,.037)],1.31)
d=grain([(29,.28),(60,.25),(144,.23),(301,.183),(640,.131),(1200,.08),(2400,.044)],1.61)
q=v+.049*f+.008*np.sin(u*11)+.013*d
trail=normbell((q+.027*np.sin(u*2))/.17)*(.35+.62*normbell((u+.46)/1.81))
disk=normbell(q/.047)*normbell((u+.12)/.95)
core=normbell((q-.018)/.099)*normbell((u-.01)/.31)
silver=(trail*(.66+.61*f+.48*d)+disk*.53+core*(.91+.25*f))*squash(1.32+f-d*.24)
lane=normbell((v+.082*d+.021*np.sin(6*u)+.012)/.046)
silver*=1.-.92*lane*squash(.96-f+.38*d)
haze=normbell(v/.371)*(.118+.12*f+.045*d)
tin=np.stack((.029+silver*.406+haze*.471,
              .06+silver*.445+haze*.856,
              .101+silver*.47+haze*1.06),-1)
tin+=np.array([.098,.067,.04],dtype='f')*(normbell((q-.018)/.137)*normbell((u-.08)/.49)*squash(silver*1.34))[...,None]
tin+=np.array([.009,.026,.049],dtype='f')*(1.-squash(.65*silver+.43))[:,:,None]*(1.+.8*f)[:,:,None]
# Fractional star positions retain their energy in the mip chain.
stars=np.zeros((H,W),dtype='f')
density=np.maximum(.002,(.125+np.maximum(0,silver)*1.57+haze*.58)*np.cos(lat))
density=(density/density.sum()).reshape(-1)
indices=rng.choice(W*H,232000,p=density.astype('d')/density.sum(dtype='d'))
ix=indices%W;iy=indices//W
mag=np.minimum(5.5,.024*(rng.pareto(1.345,len(indices))+.59))
fx=rng.random(len(indices));fy=rng.random(len(indices))
for a in range(2):
    for b in range(2):
        np.add.at(stars,((iy+a)%H,(ix+b)%W),mag*(fx if b else 1-fx)*(fy if a else 1-fy))
stars=gaussian_filter(stars,.44,mode='wrap')*1.72+gaussian_filter(stars,1.87,mode='wrap')*1.17
points=np.where(stars>2)
for yy,xx in zip(*points):
    a=stars[yy,xx]
    for k in range(1,11):
        l=a*.147*math.exp(-abs(k)*.382)
        stars[yy,(xx-k)%W]+=l;stars[yy,(xx+k)%W]+=l
        stars[(yy-k)%H,xx]+=l;stars[(yy+k)%H,xx]+=l
tin+=stars[...,None]*np.array([.89,.976,1.04],dtype='f')
tin=np.clip(tin,0,1.25)
tin=np.minimum(tin,.71)+(1.-np.exp(-np.maximum(0,tin-.71)*4.3))*.289
im=Image.fromarray(np.uint8(255*tin))
im.save(ROOT/'assets/starless.webp',quality=92,method=6)
im.crop((W//4,H//2,3*W//4,H)).transpose(Image.Transpose.FLIP_TOP_BOTTOM).resize((1024,512)).save(ROOT/'build/nightfall.jpg',quality=92)
