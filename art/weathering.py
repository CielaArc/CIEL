"""CIEL. Tileable weathering and wet leaf mould, sampled over a torus.

    python art/weathering.py [corrosion duff]

corrosion.webp is a linear data texture, never apply sRGB decoding to it.
Its channels are relief (neutral .5), oxidation and peeling, and directional
runoff. Increasing raster Y is down. duff.webp is a diffuse colour image in
sRGB at 2.6 m per repeat, with only short-range cavities baked in.
No photographic sources or input bitmaps are used.
"""
from pathlib import Path
from math import sin, cos, pi, ceil
import sys
import numpy as np
from scipy.ndimage import gaussian_filter, zoom
from PIL import Image

N = 1536
SIZE = (N,N)
OUT = Path(__file__).resolve().parents[1] / 'assets'


def normalized(a):
    return (a-a.mean()) / max(.0001, a.std())


def blur(a,radius):
    return gaussian_filter(a, radius, mode='wrap')


def clip(a):
    return np.clip(a, 0., 1.)


def smooth(a,b,v):
    x=clip((v-a)/(b-a))
    return x*x*(3-2*x)


def field(nx,ny=None,octaves=5,decay=.69):
    """Band-limited periodic noise with the same phase at either join."""
    out=np.zeros(SIZE,'f')
    ny=ny or nx
    for k in range(octaves):
        w,h=min(nx<<k,N),min(ny<<k,N)
        base=rng.standard_normal((h,w),dtype='f')
        band=zoom(base,(N/h,N/w),order=3,mode='grid-wrap',grid_mode=True)
        out+=decay**k*normalized(band)
        if h==w==N:
            break
    return normalized(out)


def grains(fraction,sigma):
    dots=rng.random(SIZE,dtype='f')<fraction
    return clip(blur(dots.astype('f'),sigma)*6.1*sigma*sigma)


def window(x,y,a,b,c,d):
    """Indices for a small stamp. Wrap only its destination, not its local coordinates."""
    u=np.arange(int(x)+a,int(x)+b+1)
    v=np.arange(int(y)+c,int(y)+d+1)
    return np.ix_(v%N,u%N), (u[None,:]-x).astype('f'),(v[:,None]-y).astype('f')


def corrosion():
    # Hot-rolled sheet. Polish marks run across the plate. Rain cuts down it.
    vertical=field(66,5,5,.78)
    brush=field(9,248,4,.91)
    mill=field(41,49,5,.85)
    pits=grains(.009,1.17)+grains(.031,.56)*.79
    coarse=field(6,5,7,.71)
    chalk=field(39,35,6,.87)
    grit=rng.standard_normal(SIZE,dtype='f')
    edge=field(91,75,5,.69)
    rivets=np.zeros(SIZE,'f')
    wash=np.zeros(SIZE,'f')
    bloom=np.zeros(SIZE,'f')
    # Uneven rows, occasional missing heads, and one or more viscous trails
    # per fastening. A dribble is wide at its neck, then forks and beads.
    for row in range(5):
        offset=r(-64,64)
        for j in range(10):
            if r()<.18:
                continue
            x=(j+.34)*N/10+offset+r(-27,27)
            y=(row+.2)*N/5+r(-17,17)
            rad=r(4.8,8.6)
            span=ceil(7*rad)
            idx,u,v=window(x,y,-span,span,-span,span)
            dx=u/rad
            dy=v/rad
            dist=np.hypot(dx,dy)
            # Slightly countersunk outer lip and a convex shoulder.
            rivets[idx]+=.18*clip(1-dist*dist)-.153*np.exp(-((dist-1.06)/.19)**2)
            bloom[idx]+=r(.57,1.37)*np.exp(-dist*.76)*(.86+.27*edge[idx])
            wash[idx]+=r(.15,.64)*np.exp(-dist*dist*.5)
            for lobe in range(int(r(1,4))):
                length=r(122,467) if lobe==0 else r(47,224)
                width=r(4.1,10.7)/(1+lobe*.59)
                x0=x+r(-rad*.93,rad*.93)
                idx,u,v=window(x0,y,-64,64,-6,ceil(length+24))
                phase=r(0,2*pi)
                t=clip(v/length)
                arc=(u-r(-18,18)*t**1.43+2.3*np.sin(t*7+phase)*t+
                     .86*np.sin(v*.16)*t+.62*edge[idx]+.92*vertical[idx])
                w=width*(.36+.83*(1-t)**2+.27*np.sin(v*.048+phase)**2)
                d=arc/w
                remaining=smooth(1.01,.46,t)*smooth(-2,11,v)
                threads=np.exp(-d*d*1.2)+.39*np.exp(-d*d*.072)
                threads+=.36*np.exp(-((d-.74)*5)**2)
                dark=r(.26,.74)*remaining*threads*(1+.13*vertical[idx]+.11*chalk[idx])
                bead=np.exp(-(arc/(width*.51))**2-((v-length*.92)/(width*.94))**2)
                wash[idx]+=dark+.21*bead
                bloom[idx]+=.63*dark
    # Patches of oxide and sharply peeled edges on an older, softer backing.
    rust=field(15,23,5,.72)
    value=.69*coarse+.23*vertical+.39*rust+.22*chalk+.126*edge+1.16*bloom
    chips=.64*field(19,24,6,.78)+.42*edge+.2*mill
    peeled=smooth(.46,.78,value+.26*chips)
    broken=smooth(1.05,1.33,value+.49*chips+.18*chalk)
    oxide=.019+smooth(.073,1.34,value)*.37+peeled*.24+broken*.32
    oxide+=smooth(.27,.82,value)*(.052*chalk+.11*pits)
    oxide+=.44*grains(.00042,1.26)*smooth(-.32,.12,value)
    oil=.009+.046*smooth(1.13,2.36,vertical)*smooth(-.1,1.15,coarse)
    oil+=wash*(1+.026*grit)
    shoulder=np.exp(-((value+.26*chips-.65)/.19)**2)
    relief=.523+.075*brush+.031*mill+.022*vertical+.009*grit
    relief+=rivets+.075*shoulder-.099*pits-.072*peeled-.036*broken
    relief+=.057*chalk*peeled-.059*clip(oil)
    return clip(np.stack((relief,oxide,oil),axis=-1))*255


def terrain():
    """Damp earth between pillows of moss. Heights are relative millimetres."""
    global rgb,height,moss
    hollows=field(7,6,6,.72)
    clay=field(11,12,7,.78)
    fibre=field(109,83,5,.82)
    sand=field(196,162,4,.9)
    leafmould=field(27,32,6,.77)
    moss=smooth(-.67,.92,.78*hollows+.47*leafmould+.23*clay+.12*sand)
    wet=smooth(-.63,.63,clay*.5-.73*leafmould)
    earth=np.array([73,65,52],dtype='f')
    cushion=np.array([66,82,54],dtype='f')
    f=field(8,8,4,.77)
    rgb=earth+(cushion-earth)*moss[...,None]
    shade=4*hollows+4*f+4*fibre+5*sand+3*leafmould-11*wet
    rgb+=shade[...,None]
    rgb[...,1]+=2*f
    rgb[...,2]+=1.5*f
    height=4*moss+2.3*clay+1.45*fibre+.68*sand+2.24*leafmould
    height+=grains(.036,.83)*1.12
    # Spongy leafy tips rather than a flat change of colour on the soil.
    for scale,density in [(1.42,.032),(.81,.092),(.42,.16)]:
        tips=grains(density,scale)
        variation=moss*(tips-.12)
        height+=variation*1.13
        rgb+=variation[...,None]*np.array([21,25,12],'f')
    for j in range(4500):
        x,y=place()
        if moss[int(y),int(x)]<r(.06,.96):
            continue
        length=r(2.6,6.4)
        span=ceil(length)+1
        idx,u,v=window(x,y,-span,span,-span,span)
        dist=np.hypot(u,v)/length
        angle=np.arctan2(v,u)
        shape=clip((.77+.24*np.cos(angle*5+r(0,6.28))-dist)*7)
        shape*=smooth(0,.22,dist)
        light=shape*r(5,21)
        rgb[idx]+=light[...,None]*np.array([.9,1,.45],'f')
        height[idx]+=shape*r(.37,1.13)


def place():
    return r(0,N),r(0,N)


def stamp(idx,amount,tone,lift):
    """Composite local albedo and vary relief without a shadow border."""
    rgb[idx]+=amount[...,None]*(tone-rgb[idx])
    height[idx]+=amount*lift


def pebble(x,y,l):
    span=ceil(l*1.4)
    idx,u,v=window(x,y,-span,span,-span,span)
    a=r(0,2*pi)
    dx=(u*cos(a)+v*sin(a))/l
    dy=(v*cos(a)-u*sin(a))/(l*r(.46,1.07))
    ang=np.arctan2(dy,dx)
    dist=np.hypot(dx,dy)+.073*np.sin(5*ang+a)+.12*np.sin(3*ang-a)
    # Intersect an ellipsoid with two worn fracture planes.
    h=np.minimum(np.sqrt(clip(1-dist*dist)),.72-.37*dx)
    h=clip(np.minimum(h,.86+.36*dy))
    amount=smooth(1+.41/l,.94-.21/l,dist)
    value=r(51,117)+7*h+6*dx-8*dy+4*rng.standard_normal(h.shape,dtype='f')
    tint=np.array([1.,.99,.92],dtype='f')+rng.uniform(-.067,.067,3).astype('f')
    stamp(idx,amount,value[...,None]*tint,h*min(8,.61*l))


def splinter(x,y,angle,length,width,kind,depth=0):
    # Every twig has its own taper and changing grain. Broken bark exposes
    # a lighter filament, more frequently on the thinnest splinters.
    c,s=cos(angle),sin(angle)
    bend=r(-.083,.083)*length
    margin=abs(bend)+width*1.4+1
    hw=ceil(length*.5*abs(c)+margin)
    hh=ceil(length*.5*abs(s)+margin)
    idx,u,v=window(x,y,-hw,hw,-hh,hh)
    t=(c*u+s*v)/length+.5
    cross=(c*v-s*u)
    warp=bend*np.sin(t*pi)+.13*width*np.sin(t*19+angle)
    q=(cross-warp)/(width*(1-clip(t)*.42))
    amount=smooth(.53,-.53,(abs(q)-1)*width)
    amount*=smooth(-.5,.51,t*length)*smooth(-.5,.51,(1-t)*length)
    base=[(71,60,45),(88,74,51),(65,65,40),(99,81,54)][kind]
    color=np.array(base,'f')*r(.54,1.34)
    variation=5*np.sin(14*q+t*4)+9*np.sin(q*4.8+t*.79)+6*np.sin(t*51)
    albedo=color+variation[...,None]
    lift=(.3+.7*np.sqrt(clip(1-q*q)))*min(width*1.3,5.8)
    stamp(idx,amount,albedo,lift)
    if width>1.71 and length>37 and depth<2:
        for _ in range(int(r(1.3,3.4))):
            f=r(.15,.83)
            a=angle+(1 if r()>.5 else -1)*r(.41,1.1)
            child=r(.18,.42)*length
            px=x+(f-.5)*length*c-s*bend*sin(pi*f)+cos(a)*child/2
            py=y+(f-.5)*length*s+c*bend*sin(pi*f)+sin(a)*child/2
            splinter(px,py,a,child,width*r(.21,.62),kind,depth+1)


def fallen(x,y,length,angle,kind):
    # Local coordinates follow a curved central rib. Different species have
    # fine serrations, rounded lobes or an entire, lance-shaped margin.
    palette=[(96,77,51),(90,75,53),(115,83,46),(96,92,54),
             (72,78,42),(71,58,41),(94,62,43),(106,92,66)]
    a=angle
    c,s=cos(a),sin(a)
    curve=r(-.096,.093)
    width=length*r(.17,.273)
    if kind==2:
        width*=.52
    hw=ceil(length*.65*abs(c)+(width*1.43+abs(curve)*length)*abs(s)+2)
    hh=ceil(length*.65*abs(s)+(width*1.43+abs(curve)*length)*abs(c)+2)
    idx,u,v=window(x,y,-hw,hw,-hh,hh)
    t=(c*u+s*v)/length+.5
    blade=clip(t)
    q=(c*v-s*u-curve*length*np.sin(t*pi))/width
    phase=r(0,pi)
    count=int(r(6,12))
    veins=blade*(count+.3)-abs(q)*.91
    # A few curved lobes accentuate the silvered, tattered perimeter.
    edge=clip(np.sin(pi*blade))**r(.55,.89)
    edge*=1.08-.27*blade
    edge*=1+.048*np.sin(veins*2*pi+phase)+.034*np.sin(veins*4*pi+.2*a)
    if kind==0:
        edge*=1+.25*np.cos(veins*3.26+phase)
    edge*=1+r(-.27,.23)*np.tanh(q*13)
    gap=(edge-abs(q))*width
    noise=rng.standard_normal(gap.shape,dtype='f')
    decay=normalized(gaussian_filter(noise,r(.91,2.31)))
    torn=clip((-decay-r(1.03,2.66))*1.8)*smooth(-4,1,-gap)
    cover=clip(.5+gap+.19*noise)
    cover*=1-torn
    cover*=smooth(-.31,.55,t*length)*smooth(-.11,.7,(1-t)*length)
    rib=abs(q)*width
    center=np.exp(-rib**2*.89)
    side=np.exp(-((np.abs(veins-np.round(veins)))*length/count/.58)**2)
    side*=smooth(.1,.74,rib)*smooth(0,2,gap)
    # Brittle upturned margins, uneven translucent patches and spots of rot.
    curl=smooth(.38,.89,abs(q))*np.sin(blade*8+phase)
    ridge=smooth(2.1,-.1,gap)
    fold=5.5*np.cos(t*9-q*1.6)+r(-14,14)*np.tanh(4*q)
    freckles=clip((-decay-1.15)*1.6)
    variation=fold+5*decay+2*noise+6*curl-16*freckles+24*center+16*side+9*ridge
    base=np.array(palette[int(r(0,len(palette)))],'f')*r(.62,1.22)
    colour=base+variation[...,None]
    lift=1.84+.68*center+.34*side+1.6*abs(q)+1.4*curl+.4*ridge+.12*decay
    stamp(idx,cover,colour,lift)
    # The petiole shares the tangent at the base.
    if length>31:
        l=length*r(.085,.207)
        t=-l/(2*length)
        x0=x+length*((t-.48)*c-s*curve*sin(pi*t))
        y0=y+length*((t-.48)*s+c*curve*sin(pi*t))
        splinter(x0,y0,angle+curve*pi,l,r(.43,.96),1)


def duff():
    terrain()
    # Clusters are irregular: bare wet pockets survive beside deep litter.
    wind=field(4,5,3,.53)
    density=field(8,8,5,.61)
    for _ in range(3600):
        x,y=place()
        pebble(x,y,r(1.41,4.66))
    for _ in range(89):
        x,y=place()
        for _ in range(int(r(3,16))):
            px,py=(x+rng.normal()*47)%N,(y+rng.normal()*47)%N
            pebble(px,py,r(2,10.9))
    for _ in range(3100):
        x,y=place()
        if moss[int(y),int(x)]>.68 and r()>.42:
            continue
        angle=wind[int(y),int(x)]+r(-2.4,2.4)
        splinter(x,y,angle,r(4.7,33.1),r(.53,1.34),int(r(0,4)))
    for stage in [0,1]:
        for _ in range(970 if stage==0 else 471):
            x,y=place()
            m=moss[int(y),int(x)]
            half=clip(.88-.38*m+.21*density[int(y),int(x)])
            if r()>half:
                continue
            l=r(13,39) if stage==0 else r(36,77)
            angle=wind[int(y),int(x)]+r(-2.56,2.56)
            fallen(x,y,l,angle,int(r(0,3)))
        for _ in range(103 if stage==0 else 60):
            x,y=place()
            splinter(x,y,r(-pi,pi),r(36,137),r(1.19,3.69),int(r(0,2)))
    # Contact occlusion is isotropic. Keep the low frequencies free of any
    # directional light so the terrain works under a rotating sky.
    fine=blur(height,.73)
    cavity=clip((blur(height,2.5)-fine)/3.1)
    occlusion=clip((blur(height,6.7)-fine)/6.2)
    slope=((np.roll(fine,1,1)-np.roll(fine,-1,1))*.39+
           (np.roll(fine,1,0)-np.roll(fine,-1,0))*.56)
    colour=rgb*(1-.29*cavity-.29*occlusion)[...,None]
    colour+=np.clip(slope*8.3,-23,24)[...,None]
    return np.clip(colour,9,211)


def report(name,a):
    out=OUT/(name+'.webp')
    print(name,round(out.stat().st_size/1024),'KiB')
    print('mean',np.round(a.mean(axis=(0,1)),3))
    print('quantiles',np.round(np.percentile(a,[1,5,50,90,95,99,99.9],axis=(0,1)),3))
    for axis in (0,1):
        avg=np.mean(abs(np.diff(a,axis=axis)),axis=(0,1))
        seam=np.mean(abs(np.take(a,0,axis)-np.take(a,-1,axis)),axis=0)
        print('seam / mean step',axis,np.round(seam/avg,2))


def align_wrap(a):
    """Choose a quiet meridian without altering any pixels in the field.

    WebP pads at the outside of its last macroblock. Minimise chroma change
    across that boundary at the first five filter widths before encoding.
    """
    for axis in (0,1):
        b=a.swapaxes(0,axis)
        score=np.zeros(N,'f')
        for span in (1,2,4,8,16):
            delta=np.abs(np.roll(b,span,axis=0)-b).mean(axis=1)
            ratio=delta/delta.mean(axis=0)
            score+=np.sum(((ratio-.78)*np.array([.78,1.12,.89]))**2,axis=1)
        start=np.argmin(score)
        a=np.roll(a,-start,axis=axis)
    return a


def build(name):
    global rng,r
    rng=np.random.default_rng(741794 if name=='corrosion' else 662172)
    r=rng.uniform
    raw={'corrosion':corrosion,'duff':duff}[name]()
    out=OUT/(name+'.webp')
    assert np.isfinite(raw).all()
    if name=='corrosion':
        raw=align_wrap(raw)
    # WebP's 4:2:0 chroma pad samples the edge twice. Precondition a narrow
    # strip with the true opposite neighbours so distant mips join cleanly.
    # A subpixel correction leaves all but the two outside rows intact.
    for axis in (0,1):
        a=raw.swapaxes(0,axis)
        profile=blur(np.concatenate([a[-5:],a[:5]],axis=0),(1.,0.,0.))
        strength=.91 if name=='corrosion' else .23
        for j in (0,1):
            weight=strength*(1-.67*j)
            a[j]+=weight*(profile[5+j]-a[j])
            a[-j-1]+=weight*(profile[4-j]-a[-j-1])
        if name=='corrosion':
            # Compensate for the missing cross-boundary chroma interpolation.
            avg=(a[0]+a[-1]+a[1]+a[-2])*.25
            for j,f in [(0,.73),(1,.24),(-1,.73),(-2,.24)]:
                a[j]+=(avg-a[j])*f
    im=Image.fromarray(np.uint8(np.clip(raw+.5,0,255)))
    im.save(out,quality=77 if name=='corrosion' else 78,method=6)
    decoded=np.asarray(Image.open(out),dtype='f')/255
    report(name,decoded)
    print('RMS',np.round(np.sqrt(((raw/255-decoded)**2).mean(axis=(0,1))),3))


if __name__=='__main__':
    for task in sys.argv[1:] or ['corrosion','duff']:
        build(task)

