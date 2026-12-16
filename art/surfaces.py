"""Deterministic seamless noise, architectural ornament and the city's seal."""
import math, sys, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import zoom, gaussian_filter
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT/'assets'
N = 1024
rng=np.random.default_rng(2816)
def norm(x):return (x-x.mean())/x.std()
def fbm(x,y,octaves=6,a=.67):
    out=np.zeros((N,N))
    for i in range(octaves):
        w,h=min(N,x*2**i),min(N,y*2**i)
        grid=rng.standard_normal((h,w))
        field=zoom(grid,(N/h,N/w),mode='grid-wrap',grid_mode=True,order=3)
        out+=norm(field)*a**i
    return norm(out)
def byte(x):return np.uint8(np.clip(128+x,0,255))
def build_concrete():
    # Formwork, pinholes, grit and the tracks left by rain.
    pores=np.zeros((N,N))
    for j in range(5):
        dots=rng.random((N,N))<(.013/(4.4**j))
        blur=gaussian_filter(dots.astype(float),.45*1.8**j,mode='wrap')
        pores+=np.minimum(blur/(.7/(1.8**j)**2),1.5)*rng.uniform(.76,1.1)
    a=fbm(6,6,8,.88)
    sand=fbm(64,64,6,.92)
    water=fbm(48,3,5,.81)
    r=byte(a*21+sand*13+rng.normal(0,10,(N,N))-pores*168+water*6)
    g=byte(water*27+fbm(5,4,7,.67)*21+fbm(210,12,3,.82)*6)
    b=byte(fbm(6,6,8,.57)*39)
    Image.fromarray(np.stack((r,g,b),axis=-1)).save(OUT/'mineral.webp',quality=94,method=6)
    # Tileable high contrast cloud field for the sky dome.
    a=fbm(5,5,8,.59)
    b=fbm(7,7,7,.68)
    c=fbm(9,9,7,.61)
    Image.fromarray(np.stack((byte(a*46),byte(b*44),byte(c*43)),axis=-1)).save(OUT/'vault.webp',quality=92,method=6)
if __name__=='__main__':
    from seraph import seraph
    build_concrete()
    seraph()
