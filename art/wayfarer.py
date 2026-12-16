"""Eight leaves and two alternative states of plate VII for the field guide to CIEL.

    python art/wayfarer.py [0 1 ...] [--proof]

The finished impressions are 1600 x 1000. Proofs stay in build/pilgrim.
The two small pieces of sky from Doré are documented in licenses/Art.md.
Everything else is drawn here and with the brushes of the earlier cycles.
"""
from math import atan2, cos, exp, hypot, pi, sin, sqrt
from pathlib import Path
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates

import plates as p
import remains as m
import ciel as grove
from plates import (line, path, poly, stroke, ellipse, lozenge, serrate, wire,
                    spire, block, face, bridge, cubic, veil, bowed, clip, mid,
                    mix, clamp, unit, add, sub, mul, LANCZOS, CUBIC)
from remains import iron, arc

W, H = 1600, 1000
TAU = 2*pi
ROOT = Path(__file__).resolve().parents[1]
PROOF = '--proof' in sys.argv
WORK = ROOT/'build'/'pilgrim'
DEST = WORK if PROOF else ROOT/'assets'


def prepare(i):
    global r, ri, X, Y, hatch, layers
    p.W, p.H = W, H
    p.PAPER, p.SIZE = (p.S*W, p.S*H), (W, H)
    p.prepare(100+i)
    r, ri, X, Y = p.rr, p.ri, p.X, p.Y
    grove.r, grove.ri, m.r, m.ri = r, ri, r, ri
    hatch = np.zeros((H,W), 'B')
    layers = []


def lift():
    layers.append(p.page)
    p.layer()


def lay(kind, mask=None):
    """Choose the cutting direction separately for each material."""
    a = mask if mask is not None else p.page.getchannel('A')
    hatch[np.asarray(a.resize((W,H)))>127] = kind
    bg = layers.pop()
    bg.paste(p.page,(0,0),a)
    p.use(bg)


def print_plate():
    """Scored metal. Ink gathers on the dark side of worn edges.

    Curved cuts follow the vault of the sky. The city has plumb cuts,
    the sea long shallow furrows and the cloak oblique counter-hatching.
    """
    assert not layers and p.page.getchannel('A').getextrema()==(255,255)
    tone = np.asarray(p.page.getchannel('L').resize((W,H),LANCZOS)).astype('f')
    rock, tooth = p.stone, p.fiber
    speck = p.rng.standard_normal(X.shape,dtype='f')
    coords = (Y+.19*tooth+.14*speck-.19*rock,X+.23*rock+.13*tooth-.11*speck)
    tone = map_coordinates(tone,coords,order=1,mode='nearest')
    edge = tone-gaussian_filter(tone,1.38)
    pool = tone-gaussian_filter(tone,6.2)
    x,y = X+.25*rock,Y+.32*rock
    wave = .245*y+2.63*np.sin(.011*x+.004*y)+3.73*np.sin(.014*y-.006*x)
    facet = .11*x+.172*y+1.2*np.sin(.016*x-.002*y)
    def etch(k,primary,secondary):
        a = hatch==k
        wave[a],facet[a]=primary[a],secondary[a]
    etch(1, .262*x-.019*y+.58*np.sin(.017*y)+.83*np.sin(.009*x+.012*y),
         .186*y+.117*x+.48*np.sin(x*.027))
    etch(2, .27*y-.049*x+.29*np.sin(.021*x+.037*y),
         .212*x+.106*y+.5*np.sin(.012*y))
    etch(3, .176*x+.192*y+.84*np.sin(.029*y+.015*x),
         .21*y-.124*x+.53*np.sin(.021*x))
    etch(4, .266*y+.47*np.sin(.021*x+.041*y),.126*y-.15*x)
    light = clip(tone/255+rock*.027+tooth*.023+speck*.018+edge*.0018+pool*.001)
    line1 = np.cos(TAU*(wave+.043*rock+.026*tooth+.014*speck))
    line2 = np.cos(TAU*(facet-.043*rock+.016*speck))
    value = light+.198*line1+(.163-.121*light)*line2
    strength = np.where(hatch==3,.34,.44).astype('f')
    ink = mix(light,clip(.52+(value-.48)*2.98),strength)
    return p.field(6+242*ink+edge*.185+speck*3.03+tooth*1.8)


def fog(x,y,a,b,t=.74,c=239):
    veil(t*np.exp(-((X-x)/a)**2-((Y-y)/b)**2),c)


def sky(x,y,w,h,base=46,clouds=0):
    p.layer(base)
    glow = np.exp(-((X-x)/w)**2-((Y-y)/h)**2)
    bank = p.clouds+.24*p.fog-.6*glow
    value = base+glow*176+11*p.fog-17*bank-34*clip(1.3*bank)
    value += 21*np.exp(-((bank-.17)/.31)**2)
    p.page.paste(p.field(value).resize(p.PAPER,CUBIC),(0,0))
    if clouds==0:
        p.thunder(-167,-192,1106,941,16,165)
        p.cloudbank(975,-73,801,1087,29,181,3)
    elif clouds==1:
        p.thunder(518,198,1328,1191,21,223,3)
        p.cloudbank(-198,-207,1046,924,15,157)
    elif clouds==2:
        p.cloudbank(1080,-274,761,1381,7,176,1)
        p.thunder(-120,97,928,1261,4,182,2)
    veil(.51*glow+.06*clip(p.fog),242)


def burst(x,y,inner,outer,count,tones=(118,249),stretch=1,start=0,end=TAU):
    for _ in range(count):
        a,b=r(start,end),r(inner,outer)
        def spot(d):
            return x+d*cos(a),y+stretch*d*sin(a)
        line(spot(b),spot(b+r(14,.49*outer)),r(*tones),r(.33,1.17))


def radial(a,angle,d):
    return add(a,(cos(angle)*d,sin(angle)*d))


def star(x,y,s,c=255):
    for angle in (0,pi*.5):
        a,b=radial((x,y),angle,s*.65),radial((x,y),angle,-s*.65)
        bowed(a,b,(0,0),c,.91)
    lozenge(x,y,.14*s,s,c)
    lozenge(x,y,.72*s,.115*s,c)


def transform(x,y,s=1,rot=0,sign=1):
    cs,sn=cos(rot)*s,sin(rot)*s
    return lambda u,v:(x+sign*(u*cs-v*sn),y+u*sn+v*cs)


class Cloth:
    """Ruled patches between two cut curves, with intermittent glints."""
    def __init__(self,x,y,s=1,rot=0,sign=1):
        self.f = transform(x,y,s,rot,sign)
        self.s = s

    def shape(self,pts,c,g=None,w=1):
        poly([self.f(*q) for q in pts],c,g,w*self.s)

    def hem(self,pts,c,w=1):
        path([self.f(*q) for q in pts],c,w*self.s)

    def curl(self,pts,c,w=1):
        stroke(cubic(*(self.f(*q) for q in pts)),c,w*self.s)

    def rivet(self,x,y,w,c,g=None,d=.8):
        ellipse(*self.f(x,y),w*self.s,w*self.s,c,g,d*self.s)

    def fold(self,a,b,tones,n=16,sheen=.73,wear=5):
        p.loft(self.f,a,b,tones,n,sheen,wear)

    def silk(self,rails,peaks,tattered=False):
        for j,(a,b) in enumerate(zip(rails,rails[1:])):
            hi=peaks[j%len(peaks)]
            self.fold(a,b,[5,hi*.5,hi,hi*.51,hi*.26,7,20],25,.74,13)
            self.curl(a,hi+r(19,63),r(.92,2.03))
            if j%3==0:
                self.curl([mid(q,u,.19) for q,u in zip(a,b)],hi+37,1.13)
            if not tattered:
                continue
            for k,g,w in [(21,7,3.7),(19.4,131,1.1),(15.2,78,2.2),(12.8,11,2)]:
                def edge(v):
                    q=mid(a[-1],b[-1],v)
                    return add(q,mul(unit(sub(mid(a[-2],b[-2],v),q)),k))
                self.hem([edge(0),edge(.5),edge(1)],g,w)
            self.hem([a[-1],b[-1]],16,1.7)
            for _ in range(19):
                t=r(.01,1)
                v=mid(a[-1],b[-1],t)
                d=unit(sub(v,mid(a[-2],b[-2],t)))
                q=add(v,mul(d,r(2,15)))
                self.curl([sub(v,mul(d,11)),v,add(q,(r(-3,4),r(-4,4))),q],
                          r(6,79),r(.57,1.71))

    def tube(self,a,b,start,end,hi=111,armor=False):
        dx,dy=unit(sub(b,a))
        def at(t,z=0):
            return add(mid(a,b,t),mul((-dy,dx),z*mix(start,end,t)))
        def rail(z):
            return [at(-.053,z*.86),at(.32,z*1.15),at(.63,z*1.04),at(1.04,z*.91)]
        self.rivet(*a,start*.93,34,6,1.7)
        self.fold(rail(-1),rail(1),[24,hi,57,31,83,44,19,9,41,17],24,.61,13)
        self.curl(rail(-1),hi+78,1.9)
        self.curl(rail(1),7,2.11)
        n=6 if armor else 10
        for k in range(n):
            t=(k+r(.06,.53))/n
            w=.056 if armor else r(-.09,.07)
            u=[at(t,-.98),at(t+w,-.68),at(t+w*1.72,.45),at(t+.018,.93)]
            self.curl(u,16,r(1.71,4.72))
            self.curl([add(z,(0,-1.29)) for z in u],r(58,143),1.32)
        if armor:
            for t in [0,.068,.784,.945,1]:
                self.hem([at(t+.043*cos(i*pi/20),i/10) for i in range(-10,11)],
                         174 if t in (.068,.945) else 13,1.57)

    def glove(self,wrist,end,size,side=1,open_hand=True):
        """Palm and individually bent phalanges, thumb on the near side."""
        dx,dy=unit(sub(end,wrist))
        def q(u,v):
            return add(wrist,mul((dx*u-dy*v*side,dy*u+dx*v*side),size))
        for i,y in enumerate([-10,-3,4,11]):
            tilt=(-.84,-.29,.21,.62)[i] if open_hand else (-.18,-.08,.06,.21)[i]
            reach=(22,25,23,18)[i]
            nodes=[q(21,y),q(21+.41*reach,y+tilt*reach*.39),
                   q(21+.79*reach,y+tilt*reach*.84),q(21+reach,y+tilt*reach+2)]
            self.hem(nodes,8,7.5*size)
            for j,(a,b) in enumerate(zip(nodes,nodes[1:])):
                self.rivet(*b,(3.71-.39*j)*size,54,11,.9)
                self.hem([a,b],65,5.04*size)
                self.hem([add(a,(0,-2*size)),add(b,(0,-2*size))],158,1.03*size)
                self.rivet(*a,3.04*size,28,11)
        self.shape([q(0,-8),q(13,-13),q(25,-14),q(26,14),q(2,11)],38,7,1.43)
        thumb=[q(5,-5),q(11,-15),q(19 if open_hand else 25,-26 if open_hand else -14)]
        self.hem(thumb,9,10*size)
        self.hem(thumb,72,6.83*size)
        self.hem(thumb,153,1.23*size)
        self.rivet(*thumb[-1],4.24*size,62,14,.93)
        self.rivet(*q(15,0),8.8*size,22,155,.99)
        self.shape([q(15,-6),q(21,0),q(15,6),q(9,0)],206,9,.83)

    def arm(self,a,b,c,tip,open_hand=True):
        self.tube(a,b,25,21,124)
        self.tube(b,c,21,13,153,True)
        self.glove(c,tip,.92,1,open_hand)

    def boot(self,knee,ankle,toe):
        dx,dy=unit(sub(toe,ankle))
        def q(u,v):
            return add(ankle,(u*dx-v*dy,u*dy+v*dx))
        self.tube(knee,ankle,19,12,82,True)
        self.shape([q(-12,-9),q(10,-11),q(23,-2),q(37,0),q(41,6),q(41,12),
                    q(18,14),q(4,11),q(-13,13)],24,4,2)
        self.curl([q(1,-14),q(14,6),q(35,-8),q(41,8)],155,2.5)
        self.hem([q(-12,8),q(6,7),q(19,10),q(40,9)],107,1.41)
        for j in range(6):
            self.hem([q(7+3*j,-8+j),q(4+3*j,6)],67,1.12)

    def badge(self,x,y,s):
        for rad,c,g in [(20,11,146),(16,21,113),(10,42,9)]:
            self.rivet(x,y,s*rad,c,g,1.56*s)
        for d,c in [(16,192),(12,16),(6,212)]:
            self.shape([(x,y-d*s),(x+d*s*.54,y),(x,y+d*s),(x-d*s*.54,y)],c)
        for i in range(12):
            a=i*pi/6
            self.rivet(x+17.5*s*cos(a),y+17.5*s*sin(a),s*.85,172)

    def hood(self,front=False,wind=1):
        # The open hood has no features. The innermost sliver catches the sky.
        if front:
            outer=[(-51,36),(-57,-6),(-36,-48),(3,-43)]
            ridge=[(-28,30),(-9,-14),(-30,-45),(5,-43)]
            self.fold(outer,ridge,[8,93,48,15,32,12],44)
            self.shape([(-40,34),(-41,-1),(-21,-32),(7,-43),(26,-35),
                        (38,-10),(35,12),(25,34),(10,45)],6)
            for k in range(13):
                d=k*.49
                self.curl([(-18-d,31),(-42-d,-62),(16+d,-58),(44+d,-11)],
                          r(21,137),1.23)
            # Roll the hood back on the shaded side. The sharp peak overlaps
            # the face, leaving only a thin reflected edge inside the opening.
            self.silk([
                [(-56,36),(-54,9),(-67,-24),(-19,-40)],
                [(-49,33),(-49,12),(-51,-35),(-6,-44)],
                [(-42,33),(-36,9),(-46,-43),(6,-45)],
                [(-34,40),(-36,2),(-29,-56),(21,-38)],
                [(-15,33),(-36,8),(-8,-60),(34,-28)],
                [(-12,27),(-32,-3),(13,-47),(43,-17)]],[77,25,64,106,39])
            self.fold([(-15,-31),(13,-64),(47,-36),(51,-9)],
                      [(-8,-24),(6,-36),(28,-22),(40,-3)],[117,72,36,13,41,7],34)
            self.curl([(-12,-31),(8,-57),(45,-35),(52,-8)],203,1.03)
            self.curl([(-19,22),(-26,-13),(16,-59),(42,-7)],121,1.05)
            self.curl([(36,-17),(42,-4),(41,19),(13,42)],185,1.47)
            for _ in range(22):
                d=r(-5,9)
                self.curl([(-61,22+d),(-48,18+d),(-29,31+d),(-21,8+d)],
                          r(26,111),r(.19,.77))
            for j in range(43):
                t=r(-.88,1)
                self.curl([(19+10*t,-21),(35+5*t,-3),(29+8*t,18),(17+6*t,26)],
                          r(8,28),r(.44,1.02))
        else:
            self.shape([(-43,41),(-33,-15),(-22,-32),(8,-39),(30,-27),
                        (41,-9),(36,-9),(31,19),(20,31),(22,48)],8,4,2.12)
            self.silk([
                [(-54,43),(-25,11),(-57,-37),(-2,-38)],
                [(-41,39),(-13,23),(-43,-38),(8,-38)],
                [(-18,37),(8,17),(-20,-29),(20,-32)],
                [(9,36),(-14,3),(2,-33),(34,-18)],
                [(19,39),(12,9),(7,-17),(42,-8)]],[67,39,81,123])
            self.curl([(-33,-21),(-21,-49),(26,-47),(41,-8)],232,2.49)
            self.curl([(42,-9),(24,-22),(16,-1),(24,21)],151,2.04)
            self.curl([(36,-7),(34,1),(36,16),(27,25)],195,1.68)
            for j in range(9):
                t=j*2.5
                self.curl([(-44,41-t),(-23,36-t),(-16,18-t),(11,23-t)],
                          r(34,123),r(.73,2.01))
        # Twin ends of the worn scarf. Each section rolls over the next.
        for j in range(2):
            speed=wind*(1-.24*j)
            def scarf(k):
                return [(-32,34+9*k),(-123*speed,12+j*33+26*k),
                        (-138*speed,81-94*j+11*k),(-(262+28*k)*speed,38+j*31+18*k)]
            self.fold(scarf(0),scarf(1),[119,73,34,56,9,26,8],23)
            self.curl(scarf(.07),147,1.37)
        for j in range(3):
            def rail(k):
                return [(-61+4*k,34+k*8),(-19,20+14*k),(2,49+7*k),(36,14+12*k)]
            self.fold(rail(j),rail(j+1),[130,67,35,68,21,8],16)
            self.curl(rail(j),188 if j==0 else 107,1.94)


def wanderer(x,y,s,mode,angle=0,sign=1):
    """A stride, a leap, a tumble and the quiet walk home.

    Local origin is the centre of the hood. The fabric is cut after laying
    out both legs, so the knees and heels remain legible in silhouette.
    """
    lift()
    body=Cloth(x,y,s,angle,sign)
    if mode=='stride':
        arms=[((-24,61),(-64,148),(-113,196),(-128,208)),
              ((29,66),(113,66),(72,-11),(40,-15))]
        legs=[((-68,288),(-127,360),(-104,406)),((88,277),(83,392),(132,389))]
        ends=[(-244,185),(-213,205),(-226,225),(-201,252),(-197,292),
              (-159,297),(-131,333),(-93,329),(-60,337),(-19,321),(18,332),
              (45,323),(72,331),(107,301),(99,267),(67,204)]
        wind=1
    elif mode=='rise':
        arms=[((-33,73),(-126,124),(-202,134),(-253,119)),
              ((28,66),(99,-6),(139,-99),(158,-138))]
        legs=[((-45,282),(-162,344),(-149,387)),((122,212),(145,310),(195,314))]
        ends=[(-327,95),(-291,126),(-311,147),(-255,151),(-264,182),
              (-205,197),(-226,236),(-191,243),(-158,271),(-133,287),
              (-98,285),(-62,303),(-31,269),(3,267),(33,246),(82,240),
              (111,254),(144,237),(133,213),(95,167)]
        wind=1.12
    elif mode=='fall':
        arms=[((-37,74),(-110,23),(-137,-59),(-127,-96)),
              ((37,72),(115,132),(206,134),(247,115))]
        legs=[((-46,293),(-61,394),(-29,431)),((94,249),(82,359),(101,396))]
        ends=[(-148,286),(-126,317),(-105,294),(-67,327),(-45,314),
              (-28,338),(8,310),(22,329),(53,296),(74,287),
              (118,296),(144,262),(139,232),(177,211),(121,183)]
        wind=.51
    else:
        arms=[((-36,64),(-85,140),(-98,212),(-105,256)),
              ((38,67),(91,158),(140,182),(182,171))]
        legs=[((-13,296),(-33,386),(-1,423)),((38,291),(32,394),(72,392))]
        ends=[(-187,227),(-151,248),(-168,263),(-124,309),(-114,332),
              (-81,323),(-73,351),(-54,333),(-22,346),(2,324),(31,343),
              (58,337),(55,317),(79,291),(61,249)]
        wind=.78
    if mode=='stride':
        # Fingers rest a fraction above the brow.
        body.arm(*arms[1],False)
    body.arm(*arms[0])
    for knee,ankle,toe in legs:
        body.tube((0,171),knee,38,23,79)
        body.boot(knee,ankle,toe)
    body.shape([(-51,56),(18,37),(52,80),(29,169),(62,225),(-66,214)],22)
    rails=[]
    for j,(u,v) in enumerate(ends):
        t=j/(len(ends)-1)
        bend=sin(pi*t)*(-57 if mode!='fall' else 42)
        rails.append([(mix(-37,39,t),45+17*t),
                      (mix(-118,66,t)+.13*u+bend*.47,65+55*sin(t*pi)),
                      (.53*u+bend, .85*v+24*cos(pi*t)),(u,v)])
    body.silk(rails,[147,54,87,28,99,73,44,25,85,51,23,58,101,39,143],True)
    for j in range(7):
        body.curl([(-41,54),(-44,80+8*j),(-12,110+7*j),(33,65+11*j)],r(49,108),1.62)
    if mode!='stride':
        body.arm(*arms[1])
    body.hem([(-28,44),(23,122),(41,168)],7,18)
    body.hem([(-28,44),(23,122),(41,168)],75,10)
    body.hem([(-27,46),(23,121),(41,168)],182,1.24)
    body.badge(14,106,.93)
    body.hood(front=mode=='fall',wind=wind)
    lay(3)
    return body


# The first waking ----------------------------------------------------------

def skyline(y,h=180,base=88,slope=0):
    lift()
    for k in range(2):
        p.district(lambda x:y-abs(x-774)*slope+k*h*.27,base-23*k,39+12*k,h,1)
    for _ in range(24):
        x=r(-180,W-70)
        top=y-abs(x-774)*slope+r(-h*.36,h*.58)
        width=r(64,308)
        wire((x,top),(x+width,top+r(-96,71)),r(12,96),base-43,r(.49,1.56))
    lay(1)


def court(x,y,s):
    """A door to the upper air, threaded by a suspended spindle."""
    f=transform(x,y,s)
    for side in (-1,1):
        for dx,w,v,c in [(218,117,-562,57),(166,66,-304,85),(140,25,-331,62),
                         (107,38,-226,42),(86,15,-176,27)]:
            u=dx*side
            block(*f(u,v),w*s,1321*s,c+13*side,82,2,w>27,.44)
            for j in range(3):
                block(*f(u,v+43+j*104),s*w*1.22,s*6,c+14,62,1,False)
        for j in range(12):
            u=side*r(108,238)
            line(f(u,-372),f(u,-13),r(14,88),r(.67,2.6))
        for j in [-1,1]:
            wire(f(0,j*63),f(side*213,-20+j*72),66,24,1.32)
            iron(f(side*94,j*13),f(side*164,j*51),9,41,7,3)
    for rad,c,w in [(118,85,.91),(111,26,3.1),(103,174,1.67),(95,29,21),
                    (99,102,1.75),(90,86,4.5),(86,11,2),(82,187,1.71)]:
        ellipse(x,y,s*rad,s*rad,None,c,w*s)
    for i in range(124):
        angle=TAU*i/124
        line(radial((x,y),angle,90*s),radial((x,y),angle,(110 if i%4==0 else 96)*s),
             146 if i%4 else 17,1.71*s)
    for j in (-1,1):
        line(f(0,0),f(0,j*257),24,2.8)
        for k in range(3):
            lozenge(*f(0,j*(68+k*12)),s*4,s*7,24)
    for w,h,c in [(21,72,20),(16,59,102),(11,44,10),(7,21,245)]:
        lozenge(x,y,s*w,s*h,c)


def flank(x,sign,y=-75,base=31):
    for u,w,v in [(135,146,54),(47,83,-22),(178,191,248),(212,54,162)]:
        spire(x+u*sign,y+v,w,1350,base+r(2,23),2,72)
    for _ in range(17):
        u=x+sign*r(14,226)
        line((u,-247),(u,1084),r(9,55),r(.94,3.52))
    for j in range(4):
        u=x+sign*r(82,178)
        iron((u,-43),(u,1111),r(9,21),r(base-16,base+18),bolts=21)


def pavement(a,b,c,d,tone,n):
    """Perspective paving stones, including the grain of the worn nosing."""
    for k in range(n):
        u,v=k/n,(k+1)/n
        l,rr,lr,ll=mid(a,b,u),mid(a,b,v),mid(d,c,v),mid(d,c,u)
        t=tone+r(-7,9)
        poly([l,rr,lr,ll],t,t-46,.93)
        line(l,ll,t+32,.71)
        line(ll,lr,t+51,1.3)
        for _ in range(max(5,int(.38*hypot(*sub(l,rr))))):
            q=r(.01,.94)
            z=r(.03,1)
            f=mid(l,ll,z)
            g=mid(rr,lr,z)
            line(mid(f,g,q),mid(f,g,min(.99,q+r(.03,.67))),t+r(-42,27),r(.33,1.21))
        if ri(0,4)==0:
            root=mid(ll,lr,r(.21,.66))
            path(serrate([root,mid(l,lr,.52),mid(l,rr,r(.34,.74))],1.6,4),t-44,.94)


def lamppost(x,y,s=1):
    f=transform(x,y,s)
    iron(f(0,18),f(0,-251),17*s,24,11*s,13)
    for u in (1,-1):
        poly([f(0,-266),f(19*u,-223),f(17*u,-182),f(0,-166)],42,8,2*s)
        poly([f(11*u,-220),f(13*u,-184),f(2*u,-179),f(2*u,-221)],242,92,1.4*s)
        line(f(0,-262),f(17*u,-220),118,1.47*s)
    for w,h in [(10,-11),(13,-26),(15,-176),(23,-223),(12,-239),(7,-266)]:
        iron(f(-w,h),f(w,h),6*s,29,bolts=3)
    lozenge(*f(0,-278),5*s,16*s,23,133,1.1*s)


def ascent():
    sky(873,273,612,503,68)
    skyline(529,196,107,.16)
    bridge((295,469),(1609,424),15,78)
    veil(clip(.42+.065*p.fog+.18*np.sin(.0024*X)),222)
    lift()
    for x,y,w in [(1450,132,212),(1361,219,121),(1144,483,183),
                  (316,315,193),(254,143,54),(-17,-133,248)]:
        spire(x,y,w,1318,83,2,67)
    bridge((1257,382),(72,612),13,72,2.4,True)
    bridge((1008,523),(1687,684),6,43,2.13,True)
    lay(1)
    veil(clip(.13+.08*p.clouds+.42*Y/H),183)
    fog(783,393,391,427,.66,244)
    p.thunder(71,-312,1013,817,32,215)
    fog(711,371,339,302,.64,249)
    lift()
    court(1129,245,.89)
    for j in range(4):
        wire((1268,162+17*j),(1783,84),r(79,154),27,1.21)
    for j in range(4):
        wire((-111,-74),(390,420+j*13),r(67,159),33,1.71,7)
    lay(1)
    fog(1071,395,281,269,.33,221)
    fog(1001,694,971,271,.67,202)
    lift()
    for x,y,w in [(1466,479,113),(1494,602,218),(173,478,131),(219,669,177)]:
        spire(x,y,w,841,54,2,76)
    bridge((159,771),(658,629),4,24,.48,True)
    bridge((1091,741),(1751,656),4,43,.48,True)
    flank(9,1)
    flank(1619,-1,-195,27)
    for i in range(8):
        x=1512+r(-53,59)
        wire((x,r(-19,334)),(1056,r(606,746)),r(109,287),13,r(.72,2.04),5)
    lay(1)
    veil(clip(.108+.109*p.fog+.16*np.sin(X*.0021)),156)
    fog(591,539,309,288,.68,245)
    fog(1140,768,209,292,.52,229)
    # A few birds beating towards the upper opening.
    for _ in range(19):
        x=r(702,867)
        y=127+.39*(991-x)+r(-39,38)
        span=r(3,12)
        for u in [-1,1]:
            bowed((x,y),(x+u*span,y+r(-7,3)),(0,-3),r(24,117),r(1.27,3.8))
    # Broken suspension line above the stair.
    lift()
    for j in range(4):
        wire((-152,201+j*41),(337,858),78+j*24,11,2.36,13)
    iron((100,-32),(121,982),31,21,49,17)
    iron((-32,11),(175,497),18,24,11,11)
    iron((174,479),(169,891),22,19,38,13)
    iron((195,511),(-16,626),18,21,27,9)
    for k in range(4):
        wire((153,499+18*k),(227,-92),r(45,151),13,r(.76,1.98))
    wire((122,229),(420,-119),91,15,2.69)
    wire((1490,244),(1822,62),176,22,3.32)
    lay(1)
    # Rising street. A constant depth interval becomes foreshortened toward
    # the gate. The two incised parapets run parallel in world coordinates.
    def at(t,u,v=0):
        z=1/(1+.155*t)
        return 1182+z*(-779+u*554),401+z*(682+v)
    lift()
    face([(1146,490),(1163,498),(1176,1100),(1034,1100)],39,71,2,True)
    for k in reversed(range(44)):
        q0=at(k+1,1)
        q1=at(k,1)
        dy=82/(1+k*.155)
        face([q0,q1,add(q1,(0,dy+599)),add(q0,(0,dy+615))],35,41,2)
    for k in reversed(range(42)):
        a,b=at(k+1,-1),at(k+1,1)
        d,c=at(k,-1),at(k,1)
        z=1/(1+.155*k)
        h=clamp(.5*z+.26)
        t=mid(a,d,h)
        v=mid(b,c,h)
        ht=d[1]-t[1]
        t,v=add(d,(0,-ht)),add(c,(0,-ht))
        g=191-72*z+r(-17,13)
        pavement(a,b,v,t,g,7)
        poly([t,v,c,d],g-92,g-142,1.21)
        line(t,v,g+48,z*2.86+.74)
        line(add(t,(0,ht*.79)),add(v,(0,ht*.79)),g-127,ht*.31)
        for _ in range(int(192*z)):
            u=r(.008,.992)
            line(mid(t,v,u),mid(d,c,u),g-r(58,127),r(.55,2.1))
        for _ in range(int(31*z)):
            u=r(.02,.977)
            x0,y0=mid(t,v,u)
            span=r(1,20)*z
            poly(serrate([(x0,y0),(x0+span,y0-1),(x0+.21*span,y0+span*.33)],.77,3),
                 g-r(16,89))
        for side in [-1,1]:
            a1=at(k+1,side)
            b1=at(k,side)
            iron(a1,b1,31*z,43,36*z,3)
            if k%2==0:
                tip=at(k,side,-189)
                iron(b1,tip,18*z,28,12*z,7)
                for v0 in [-41,-144]:
                    iron(at(k+2,side,v0),at(k,side,v0),8*z,21,9*z)
                wire(at(k+2,side,-183),tip,z*26,28,max(1,4*z))
                for c1,u in [(9,12),(141,6),(26,3)]:
                    ellipse(*tip,u*z,u*z,c1)
                if k%10==2:
                    lamppost(*b1,z*1.39)
    lay(2)
    fog(1116,438,181,86,.65,236)
    # Footfall and shadow.
    for _ in range(156):
        x=r(628,687)
        line((x,811+r(-3,7)),(x-r(146,351),1002),r(15,64),r(.48,2.36))
    wanderer(574,403,1.015,'stride')
    veil(.39*clip((abs(X-801)-589)/269+.045*p.fog),9)


# The crossing ---------------------------------------------------------------

def shard(x,y,w,h,g=38,glint=144,angle=0):
    f=transform(x,y,1,angle)
    a,b,c,d,e,j=[f(u*w,v*h) for u,v in
                 [(-.62,.12),(-.24,-.45),(.22,-.52),(.55,.13),(.19,.52),(-.32,.37)]]
    poly([a,b,c,d,e,j],g,7,.95)
    v=mid(b,e,.61)
    poly([a,v,e,j],max(g-31,4))
    poly([b,c,d,v],glint)
    line(c,d,219,1.1)
    for _ in range(int(w*.37)):
        k=r(.03,.98)
        line(mid(b,c,k),mid(v,d,k),glint+r(-81,19),.58)
    line(a,c,g+29,.79)


def blade(x,y,width,lean,gray):
    """A steeply foreshortened fin of the city seen from under the bridge."""
    def q(u,v):
        return x+width*u+v*lean,y+v+u*width*.26*(1-v/1953)
    for i in range(9):
        a0,a1=i*188,(i+1)*188
        for lo,hi,c in [(-.58,-.24,gray-27),(-.24,.56,gray),(.56,.63,gray+31)]:
            face([q(lo,a0),q(hi,a0),q(hi,a1),q(lo,a1)],c+r(-6,6),53,2,True)
        if i%3==0:
            for side in (-1,1):
                iron(q(.6*side,a0),q(.6*side,a0+364),6,gray-21,5,14)
            iron(q(-.64,a0),q(.66,a0),9,gray-14,8,11)
            iron(q(-.64,a0+38),q(.66,a0+38),7,gray-24,7,11)
    for _ in range(7):
        u=r(-.69,.71)
        t=r(11,186)
        line(q(u,t),q(u,1356),gray+r(-34,11),r(.62,3.1))


def ledge():
    # The broken end of the lower bridge and its exposed bars.
    lift()
    for x in (411,316,144,62,-2):
        h=793-.073*x
        for _ in range(3):
            wire((x,h),(x+r(-316,201),1231),r(133,287),19,r(.71,2.33))
    iron((352,808),(21,1021),42,27,61,17)
    iron((277,821),(91,1054),18,24,36,8)
    iron((165,866),(174,1040),107,31,116,9)
    for j in range(12):
        a=(-34,827+j*5)
        b=(343+r(41,85),780+j*4)
        iron(a,b,7,r(15,47),4,11)
        if j%3==0:
            q=add(b,(r(14,74),r(-9,13)))
            path([b,q,add(q,(r(13,27),r(27,46)))],22,3.92)
    # Draw exposed concrete, top planes split by diagonal cracks.
    pavement((-132,794),(356,739),(427,775),(-151,862),117,4)
    for k in range(98):
        x=r(-100,436)
        y=847-.147*x
        q=r(12,54)
        shard(x,y+r(-6,26),q,r(17,63),r(6,43),r(21,79),r(-.51,.41))
    iron((-31,867),(401,788),21,34,17,18)
    for _ in range(141):
        x=r(-20,441)
        y=r(806,834)-x*.156
        z=r(1,9)
        shard(x,y,z,z*.68,r(10,68),r(97,154),r(-2,2))
    for x in (-31,194,316):
        y=789-x*.14
        iron((x,y),(x-23,y-158),15,26,13,6)
        if x==316:
            break
        for dy in (78,136):
            iron((x-18,y-dy),(298,744-dy),9,29,7,13)
    wire((-133,343),(281,617),139,27,3.7)
    wire((292,587),(338,713),94,23,2.8)
    for i in range(13):
        ellipse(341+4*sin(i*.24),710+i*9,5 if i%2 else 2,7,None,17,1.9)
    for _ in range(170):
        t=r(0,1)
        x=413+t*218+r(-24,44)
        y=766-97*t+232*t*t+r(-28,24)*(1+t)
        w=1+r(0,1)**4*23
        shard(x,y,w,w*r(.28,1.31),r(18,77),r(61,147),r(0,7))
    lay(2)


def crossing():
    sky(645,416,611,487,47,1)
    skyline(908,277,91,.19)
    lift()
    for i in range(15):
        x=i*126-70
        v=abs(x-803)/803
        blade(x,r(711,1021)-v*776,r(72,192),.24-.42*i/15,96)
    for j in range(4):
        x=r(-41,266)
        y=r(74,463)
        wire((x,y),(1536,y+r(-252,51)),r(101,407),53,r(.97,2.67),7)
    lay(1)
    veil(clip(.45+Y*.00014+.09*p.clouds),207)
    lift()
    blade(1360,-211,193,-.219,53)
    blade(1497,-121,73,-.173,79)
    blade(1598,113,174,-.176,57)
    blade(97,-254,184,.144,63)
    blade(259,-371,73,.197,79)
    for i in range(4):
        wire((411,461+i*19),(-41,253+i*28),r(31,83),19,2.5,6)
    lay(1)
    fog(634,617,449,611,.78,236)
    fog(1024,846,439,319,.72,226)
    # A moving column of pale air below the floating mantle.
    for i in range(713):
        d=r(-512,462)
        x,y=r(102,1083),646+d
        span=r(29,332)
        bowed((x,y),(x+span,y-.38*span),(0,r(-21,6)),r(125,248),r(.35,1.21))
    fog(713,511,431,301,.79,253)
    veil(clip(.85*np.exp(-((X-1306)/286)**2-((Y-173)/267)**2)+.018*p.fog),23)
    # Iron framework and the backlit lip of the landing.
    lift()
    for x,left in [(1254,138),(1397,194),(1508,216)]:
        iron((x,left),(x+66,-150),16,19,9,8)
        wire((x,left),(x-287,-242),103,19,2.52,8)
    iron((1314,247),(1672,791),82,26,142,32)
    iron((1314,241),(1542,722),23,21,41,17)
    for x in (1294,1421,1500,1559):
        iron((x,197),(x+89,461),11,22,13,9)
        wire((x,230),(x+411,419),206,12,3.21)
    for k in range(17):
        iron((1232,162+k*6),(1670,269+k*8),7,r(18,71),9,18)
    face([(1179,157),(1236,142),(1236,268),(1179,276)],49,81,2,True)
    poly([(1181,276),(1237,268),(1651,396),(1489,462)],17)
    iron((1178,162),(1664,287),18,46,25,21)
    iron((1173,243),(1664,382),14,27,28,22)
    iron((1178,273),(1664,414),22,22,31,17)
    for i in range(6):
        t=i/5
        a=(1180+t*454,167+121*t)
        b=add(a,(24,-147))
        iron(a,b,12,19,9,7)
        if i:
            for k in (0,51):
                iron(add(b,(-91,-25+k)),add(b,(0,k)),7,28,7,5)
    for j in range(6):
        wire((1452+j*9,361),(1661,834),r(73,279),22,r(1.4,4.1))
    lay(1)
    ledge()
    # A tensed filament, illuminated from the two ends. The fine strands
    # peel away only between the palm and the iron ring.
    x,y,s,ang=763,368,1.21,.47
    hand=transform(x,y,s,ang)(146,-113)
    hook=(1198,214)
    for rad,c,w in [(45,12,9),(41,109,4),(36,19,5),(27,73,7),(25,221,2)]:
        ellipse(*hook,rad,rad,None,c,w)
    for z in (0,.47,1.6,2.1):
        line(radial(hook,z,22),radial(hook,z,46),158,1.81)
    dx,dy=unit(sub(hook,hand))
    d=(X-hand[0])*dx+(Y-hand[1])*dy
    u=(Y-hand[1])*dx-(X-hand[0])*dy
    veil(.58*np.exp(-(u/22)**2)*clip(d/48)*clip((366-d)/73),250)
    for i in range(27):
        t=r(-1,1)
        bowed(hand,hook,(t*24,t*34),r(181,255),r(.47,1.64))
    for _ in range(121):
        t=r(.02,.92)
        q=add(mid(hand,hook,t),mul((-dy,dx),r(-1,1)**3*52))
        if ri(0,7)==0:
            star(*q,r(4,12))
        else:
            ellipse(*q,r(.6,2.9),r(.6,3),239)
    line(hand,hook,254,4.2)
    fog(*hook,57,57,.73,251)
    star(*hook,43)
    wanderer(x,y,s,'rise',ang)
    fog(*hand,32,36,.79,248)
    star(*hand,19)
    veil(.47*clip((abs(X-811)-591)/261+.06*p.fog),8)


# The found object ----------------------------------------------------------

def seal(x,y,w,h,phase=0,light=0):
    """A worn setting with eccentric flanges and a little stone in the bezel."""
    def q(t,d):
        return x+w*d*cos(t+phase),y+h*d*sin(t+phase)
    for k,g,e,a in [(1.09,8,4,5.4),(1.03,52,86,2.3),(.97,22,176,2.1),
                    (.9,17,69,3),(.74,36,134,1.3),(.68,67,5,3.6),
                    (.64,9,131,1.7),(.58,17,6,2.4)]:
        ellipse(x,y,w*k,h*k,g,e,a)
    for k in range(170):
        t=k*TAU/170
        line(q(t,.74 if k%5==0 else .815),q(t,.91),r(71,167),1.28)
        if k%17==0:
            a=q(t,.93)
            for d,g in [(6,8),(4,114),(3,19)]:
                ellipse(*a,d,d,g)
        if k%2==0:
            line(q(t,.975),q(t,1.021),r(7,132),1.88)
    for t,g in [(-2.13,233),(.94,123)]:
        stroke(arc(x,y,w*1.018,h*1.018,t-.38,t+.66,32),g,3.9)
    for k,g in [(.69,122),(.59,7),(.45,182),(.34,28),(.26,light),(.19,238)]:
        poly([q(i*pi*.5,k) for i in range(4)],g,8,1.32)
    for i in range(4):
        t=i*TAU/4
        poly([q(t,.61),q(t,.69),q(t+TAU/4,.69)],r(72,217),7,1.2)


def finger(nodes,radii):
    """Segmented phalanges. The cuffs follow the bend of each joint."""
    cloth=Cloth(0,0)
    for i,(a,b) in enumerate(zip(nodes,nodes[1:])):
        dx,dy=unit(sub(b,a))
        w,w2=radii[i:i+2]
        def q(t,z=0):
            return add(mid(a,b,t),mul((-dy,dx),z*mix(w,w2,t)))
        last=i==2
        ellipse(*a,w*.95,w*.95,23,6,2.7)
        radius=w2*(.68 if last else .91)
        ellipse(*b,radius,radius,62,9,2.3)
        def rail(v):
            return [q(-.059,v*.96),q(.22,v*1.16),q(.77,v*1.01),
                    q(.93+.23*sqrt(1-v*v),v*(.72 if last else .94))]
        cloth.fold(rail(-1),rail(1),[132,43,76,151,94,54,23,12,39,7],54,.85,51)
        for k in range(34):
            t=r(.33,.95)
            u=r(-.55,.11)
            bowed(q(t,u),q(t+.13,u+r(.22,.91)),(2,3),r(8,59),r(.51,1.62))
        for v,g in [(-1,8),(-.91,198),(.93,117),(1,8)]:
            cloth.curl(rail(v),g,1.82)
        # Lacquered rings at the flexor creases.
        for t,g,l in [(.017,11,13),(.047,163,2.29),(.11,11,3.6),(.147,86,2),
                      (.21,9,6.1),(.248,237,2.1),(.29,16,4.3),(.327,91,1.6)]:
            path([q(t+.084*cos(j*pi/32),j/16) for j in range(-16,17)],g,l)
        if last:
            def loop(t,s):
                return q(.792+.322*cos(t)*s,.705*sin(t)*s)
            poly([loop(j*TAU/40,1) for j in range(40)],49,7,2.8)
            for j in range(11):
                stroke([loop(k*TAU/38,(.57+j)/11) for k in range(-12,20)],
                       12 if j%2 else 146,1.55)
            stroke([loop(k*TAU/40,.98) for k in range(-19,1)],226,2.3)
        else:
            for t in (.5,.82):
                for h,g in [(4.6,7),(3.4,113),(1.8,24)]:
                    ellipse(*q(t,.46),h,h,g)
            for j in range(4):
                t=.54+j*.056
                path([q(t,-.63),q(t+.119,-.23),q(t,.16)],61+j*32,1.45)


def gauntlet():
    lift()
    # From little finger to index. The offset pads describe a shallow cup.
    for nodes,rad in [
        ([(1023,839),(1142,821),(1233,776),(1278,715)],[35,34,28,22]),
        ([(1008,801),(1146,751),(1235,681),(1272,609)],[41,36,33,27]),
        ([(983,753),(1113,681),(1195,586),(1215,505)],[43,39,33,26]),
        ([(936,705),(1034,611),(1097,516),(1110,438)],[41,37,31,26])]:
        finger(nodes,rad)
    cloth=Cloth(0,0)
    # The palm rolls over the knuckles toward the stone.
    palm=[
        [(439,898),(576,787),(719,711),(928,667)],
        [(451,953),(589,778),(785,717),(968,707)],
        [(489,985),(633,814),(784,782),(1012,722)],
        [(557,1042),(672,831),(882,855),(1032,769)],
        [(622,1086),(745,921),(871,908),(1057,801)],
        [(663,1110),(806,913),(920,967),(1074,848)],
        [(672,1119),(881,997),(932,958),(1067,876)]]
    cloth.silk(palm,[116,92,46,77,37,57])
    for k in range(42):
        t=r(0,138)
        cloth.curl([(913+t*.93,736+t),(978+t*.41,781+t*.47),
                    (984+t*.29,755+t*.41),(995+t*.51,689+t)],r(8,113),r(.73,2.73))
    finger([(680,834),(725,711),(779,608),(859,574)],[58,55,47,34])
    cloth.fold([(589,781),(709,785),(688,686),(823,634)],
               [(743,931),(816,868),(724,757),(921,689)],
               [6,17,54,26,91,28,18,59,37,66,11],81,.93,92)
    for j in range(24):
        t=j/24
        a=mid((721,746),(823,634),t)
        cloth.curl([a,add(a,(16,47)),add(a,(55,22)),add(a,(76,36))],r(14,133),r(.6,2.4))
    # Flexible curved gussets and narrow channels around the stud.
    for a,b in [([(609,855),(776,701),(894,699),(1038,764)],
                 [(613,904),(759,684),(928,673),(1048,733)]),
                ([(714,1007),(812,941),(907,973),(1064,826)],
                 [(673,1061),(833,927),(983,976),(1063,878)])]:
        cloth.fold(a,b,[6,68,14,79,28,9,134,17],32,.81,17)
        cloth.curl(a,9,4)
    seal(878,841,117,104,-.35,219)
    # Curved bracer with two raised lips. Wrap the decoration with the metal.
    def wrap(t,d):
        return (636+99*sin(t)+47*cos(t)-d*179,897+158*sin(t)-29*cos(t)+d*108)
    for j,k in enumerate([.87,.59,.35,.16,0]):
        for i in range(119):
            a=-pi/2+i*pi/119
            b=a+pi/119
            g=(19+34*cos(a)**2+89*exp(-((a+.41)/.21)**2)+r(-11,21))*(.8 if j%2 else 1.1)
            poly([wrap(a,k),wrap(b,k),wrap(b,k+.31),wrap(a,k+.31)],g)
            line(wrap(a,k),wrap(a,k+r(.04,.28)),g+r(-41,29),r(.39,1.32))
        for offset,g,w0 in [(0,9,4.7),(.014,173,2),(.066,21,3.1),(.089,117,1.7),
                            (.253,14,4),(.27,141,2.1),(.297,7,3.5)]:
            path([wrap(-pi*.5+i*pi/120,k+offset) for i in range(121)],g,w0)
        for i in range(17):
            t=-pi*.5+.18*i
            path([wrap(t,k+.09),wrap(t+.09,k+.23),wrap(t+.18,k+.1)],148,1.76)
            if not i%2:
                for v,g in [(5,11),(3,167),(1,33)]:
                    ellipse(*wrap(t+.09,k+.16),v,v,g)
    for j in range(3):
        a=417-j*33
        cloth.fold([(566,737+j*16),(338,679+j*34),(230,947+j*81),(-73,a+408)],
                   [(571,759+j*17),(341,693+j*41),(208,984+j*97),(-72,a+445)],
                   [181,78,42,23,9,42],26)
    lay(3)


def crystal(x,y,s):
    """Cut planes, chips in the girdle and a small floating core."""
    f=transform(x,y,s)
    outer=[(0,-192),(117,-15),(89,41),(0,188),(-91,48),(-118,-15)]
    poly([f(*q) for q in outer],16,21,3.1)
    for side in (-1,1):
        def q(u,v):
            return f(side*u,v)
        top,bottom=q(0,-192),q(0,188)
        girdle=[q(0,-54),q(42,-41),q(85,-24),q(118,-15)]
        aft=[q(0,49),q(39,69),q(72,58),q(92,39)]
        for j,values in enumerate([(66,23,36),(139,72,49),(41,117,21)]):
            a,b=girdle[j:j+2]
            d,c=aft[j:j+2]
            for face_pts,g in [([top,a,b,top],values[0]),([a,b,c,d],values[1]),
                               ([bottom,d,c,bottom],values[2])]:
                v=g*(1.2 if side>0 else .58)
                poly(face_pts,v,8,1.65)
                for _ in range(58):
                    t=r(.01,.97)
                    left=mid(face_pts[0],face_pts[3],t)
                    right=mid(face_pts[1],face_pts[2],t)
                    line(mid(left,right,r(0,.61)),right,v+r(-65,54),r(.38,1.34))
                path(face_pts[:3],r(96,217),1.28)
        for k in range(3):
            d=19.5+9*k
            path([q(0,-181+k*15),q(d,-29),q(d*.87,29),q(0,172-k*15)],8,3)
        for i in range(56):
            a=r(-133,134)
            u=112*(1-abs(a)/165)
            line(q(u*.75,a),q(u*.95,a+1),r(82,217),.84)
    for d,h,c in [(55,116,178),(51,108,9),(36,86,43),(25,69,26),
                  (21,63,239),(13,45,255)]:
        lozenge(x,y,s*d,s*h,c,12,1.38)
    for k in range(9):
        a=k*pi*.22
        t=r(141,189)
        u=x+t*cos(a)*s
        v=y+t*sin(a)*s
        if abs(cos(a))>.71 and not (u>x and v>y+41):
            lozenge(u,v,r(5,13),r(9,28),29,144,1.23)
            line((u,v-9),(u-3,v+7),184,1.11)
    fog(x,y,36,73,.62,255)
    star(x,y,24)


def discovery():
    x,y=972,317
    sky(x,y,569,498,38,2)
    skyline(751,247,37,.28)
    lift()
    flank(1424,1,-167)
    for j in range(3):
        wire((1581,477+41*j),(975,967),162+j*17,27,r(1.56,3.23),6)
    lay(1)
    veil(clip(.134+.066*p.fog),97)
    # Fine rays are scattered by the particulate haze of an unsealed room.
    burst(x,y,179,742,830,(87,229))
    fog(x,y,493,508,.82,236)
    for rad,g,l in [(212,123,1.17),(217,103,2.4),(233,117,.8),(273,137,1.47)]:
        ellipse(x,y,rad,rad,None,g,l)
    for i in range(209):
        t=i*TAU/209
        a=radial((x,y),t,217)
        b=radial((x,y),t,r(237,276) if i%9==0 else r(219,231))
        line(a,b,r(41,151),r(.51,1.79))
    fog(x,y,289,325,.76,251)
    for _ in range(519):
        a=r(0,TAU)
        point=radial((x,y),a,r(169,581))
        if ri(0,31)==0:
            star(*point,r(6,24))
        else:
            q=r(.57,2.56)
            ellipse(*point,q,q,r(158,255))
    # The still, empty hood behind the moving hand.
    lift()
    cloth=Cloth(329,374,4.96,.113)
    cloth.silk([
        [(-37,32),(-68,39),(-63,83),(-161,119)],
        [(-29,36),(-57,68),(-44,75),(-121,138)],
        [(-36,33),(-52,67),(-40,89),(-56,159)],
        [(-28,44),(-43,88),(-27,121),(-24,177)],
        [(-15,43),(-26,121),(-7,133),(26,187)],
        [(2,34),(4,89),(33,123),(46,181)],
        [(19,42),(38,96),(61,114),(91,169)],
        [(33,29),(62,56),(53,111),(135,119)]],[76,42,28,69,27,56,93])
    cloth.hem([(-46,51),(14,126)],7,17)
    cloth.hem([(-46,51),(14,126)],73,11)
    cloth.hem([(-46,51),(14,126)],134,.59)
    cloth.badge(-10,94,.68)
    cloth.hood(front=True)
    lay(3)
    fog(65,761,316,411,.53,8)
    veil(clip(.49*np.exp(-((Y-886)/316)**2)+.023*p.fog),18)
    fog(827,737,466,276,.48,171)
    crystal(x,y,1.08)
    gauntlet()
    fog(929,526,179,106,.19,248)
    veil(.48*clip((abs(X-837)-618)/243+.04*p.fog),8)


# The breach ----------------------------------------------------------------

def concrete():
    p.layer(36)
    hatch[:]=1
    def wall(i,j):
        x=1034+(i+.24)*221
        y=528+(j-.17)*178
        return x+(x-1073)*y*.000155,y-(x-909)*.126
    for i in range(-7,4):
        for j in range(-5,4):
            a,b,c,d=wall(i,j),wall(i+1,j),wall(i+1,j+1),wall(i,j+1)
            g=r(36,63)+45*exp(-((i+1)/3)**2)
            poly([a,b,c,d],g,9,3)
            line(add(a,(1,2)),add(b,(1,2)),g+59,1.31)
            line(a,d,g+36,1.38)
            def pt(u,v):
                return mid(mid(a,b,u),mid(d,c,u),v)
            for _ in range(137):
                u=r(.01,.99)
                v=r(.02,.88)
                line(pt(u,v),pt(u,min(1,v+r(.12,.7))),g+r(-24,19),r(.35,2.23))
            for u in (.09,.5,.91):
                for v in (.16,.84):
                    x,y=pt(u,v)
                    ellipse(x,y+2,4,3.7,g+67)
                    ellipse(x,y,4.2,3.9,9)
                    line((x,y),(x,y+r(6,37)),g-31,.91)
    erosion=p.noise((H,W),144,9,5,.73)
    veil(clip(.31+.11*p.clouds),61+erosion*27+9*p.fog)
    for i in range(4):
        iron((42+38*i,-123),(-43+35*i,976),r(11,39),29,37,13)
    for k in range(7):
        wire((-121,-61),(1601,-364),r(131,301),14,r(.92,3.2),7)
    veil(clip(.45-.35*X/W+.051*p.fog),13)


def garden():
    p.layer(221)
    veil(clip(.54+p.fog*.14),197+26*p.clouds)
    for j in range(28):
        x=r(803,1569)
        y=r(-142,171)
        grove.wood([(x,778),(x-24,532),(x+27,248),(x+r(-54,49),y)],
                   r(9,31),r(79,141),9)
        grove.crown(x,y+86,r(41,117),92,83,114)
    fog(1038,389,324,417,.86,248)
    for x,y,s in [(900,551,-1),(1271,716,1),(1389,548,1)]:
        grove.wood([(x,y+109),(x-72*s,y-167),(x+81*s,297),(x+21*s,-21)],79,39,49)
        for _ in range(11):
            v=r(215,569)
            u=x+r(-213,189)
            z=v-r(121,209)
            grove.wood([(x,v),(x+r(-57,32),v-52),(u,z+137),(u,z)],r(9,24),44,12,True)
            grove.crown(u,z,r(43,101),r(29,73),r(28,71),117)
        for j in range(5):
            grove.ivy((x-37*s,132),(x+r(-124,71),r(353,583)),r(-82,71),2,13)
    for _ in range(38):
        x=r(797,1500)
        y=r(628,757)
        grove.crown(x,y,r(23,59),r(45,107),r(13,73),94)
    for _ in range(43):
        x=r(974,1324)
        y=r(592,696)
        grove.flower(x,y,r(3,13))
    fog(989,421,221,173,.94,252)
    fog(1183,341,146,258,.38,226)


def breach():
    concrete()
    center=(1108,401)
    def edge(a,d=1):
        t=d*(1+.104*sin(a*6)+.09*cos(a*9)+.062*sin(17*a))
        return (1108+t*307*cos(a),408+t*284*sin(a))
    # Fractures branch out across the casting seams.
    for k in range(29):
        a=k*TAU/29+r(-.087,.087)
        last=edge(a,.93)
        d=r(1.23,2.89)
        for j in range(11):
            q=edge(a+r(-.043,.043),mix(.96,d,j/10))
            rail=serrate([last,q],2.71,6)
            path([add(pt,(3.1,1.9)) for pt in rail],117,1.83)
            path(rail,12,(11-j)*.53)
            if ri(0,2)==0:
                tip=radial(last,a+r(-1.16,1.21),r(41,137))
                path(serrate([last,tip],2.27,8),19,r(.65,2.64))
            last=q
    outer=[add(edge(i*TAU/89),(r(-16,13),r(-15,13))) for i in range(89)]
    inner=[add(mid(q,center,r(.098,.22)),(21,-12)) for q in outer]
    for j,(a,b) in enumerate(zip(outer,outer[1:]+outer[:1])):
        q,z=inner[j],inner[(j+1)%len(inner)]
        g=86+61*sin(j*TAU/89)+r(-51,37)
        poly([a,b,z,q],g,12,1.27)
        for _ in range(22):
            t=r(0,1)
            line(mid(a,b,t),mid(q,z,t),g+r(-55,47),r(.36,1.51))
        line(a,b,g+57,1.6)
        if j%3==1:
            shard(*a,27,r(9,46),49,121,r(0,7))
    mask=Image.new('L',p.PAPER)
    ImageDraw.Draw(mask).polygon([p.pt(q) for q in inner],255)
    lift()
    garden()
    lay(0,mask)
    for i in range(11):
        a=r(0,TAU)
        q=edge(a,.96)
        t=edge(a,.746)
        iron(q,t,7,27,5,3)
        iron(t,radial(t,a+2.46,r(21,47)),5,19,4)
    fog(937,457,239,224,.53,244)
    # Slivers and blocks move away from the bright ragged lip.
    lift()
    for _ in range(195):
        a=r(0,TAU)
        x,y=edge(a,r(1,1.59))
        if y>491:
            y+=r(0,191)
        w=3+r(0,1)**4*38
        shard(x,y,w,w*r(.57,1.77),r(13,74),r(94,208),r(0,TAU))
    for x,y,w,h in [(797,279,42,67),(851,723,69,48),(1252,808,74,81),
                    (1415,604,51,79),(976,882,36,52),(661,416,22,31)]:
        shard(x,y,w,h,31,163,r(-1,2))
    lay(2)
    # Light is projected by the seal in the palm, leaving the leaves beyond
    # the opening in half-shadow.
    x,y,s=339,498,2.22
    palm=transform(x,y,s)(219,22)
    focus=(1023,413)
    for _ in range(211):
        q=r(-1,1)
        a=add(palm,(r(-11,7),q*5))
        b=add(focus,(q*63+r(-35,113),q*144))
        line(a,b,r(143,255),r(.37,1.41))
    for i in range(3):
        bowed(palm,focus,(r(-35,64),r(-34,51)),231,4.51)
    burst(*focus,76,617,357,(123,239),.67,2.34,3.97)
    fog(653,527,341,199,.49,192)
    fog(*palm,128,89,.86,251)
    lift()
    robe=Cloth(x,y,s)
    robe.shape([(-49,51),(17,26),(62,71),(54,171),(66,263),(-276,345)],14)
    ends=[(-269,141),(-224,154),(-237,178),(-186,171),(-204,203),(-172,217),
          (-126,257),(-102,269),(-85,241),(-54,264),(-34,282),(-7,251),
          (24,247),(45,258),(63,243)]
    robe.silk([[(-43+6*i,46),(-99+i*11,54),(.38*u-39,v*.86),(u,v)]
               for i,(u,v) in enumerate(ends)],[145,36,113,46,78,21,66,98,33],True)
    robe.hem([(-19,55),(21,116),(49,148),(28,169)],6,21)
    robe.hem([(-19,55),(21,116),(49,148),(28,169)],78,13)
    robe.hem([(-19,55),(21,116),(49,148),(28,169)],145,1)
    robe.badge(12,104,1.14)
    robe.tube((33,72),(119,62),29,24,162)
    robe.tube((110,63),(197,32),24,14,162,True)
    robe.glove((197,32),(248,10),1.48)
    robe.hood()
    lay(3)
    fog(*palm,52,47,.79,251)
    for i in range(15):
        t=r(-1,1)
        bowed(palm,focus,(14*t,33*t),r(216,255),r(.79,2.59))
    line(palm,focus,253,6)
    star(*palm,42)
    for _ in range(83):
        t=r(.05,1)
        u,v=add(mid(palm,focus,t),(r(-13,41),r(-51,49)))
        ellipse(u,v,r(1,3),r(1,3),249)
    veil(.46*clip((abs(X-812)-631)/209+.112*p.fog),9)


# The sea on both sides -----------------------------------------------------

def island(reverse):
    """A slice of the ocean piers. The opposite city has a different shore."""
    lift()
    if reverse:
        sites=[(22,177,176),(139,231,102),(242,108,114),(338,196,96),
               (422,291,78),(512,402,54)]
    else:
        sites=[(86,38,181),(211,114,92),(284,201,93),(358,283,78),
               (478,313,118),(541,389,64)]
    for x,y,w in sites:
        spire(x,y,w,552-y,56,2,79)
        for j in range(4):
            v=y+j*24+11
            wire((x,v),(x+91,v+r(-27,101)),r(27,97),17,r(.97,2.04),6)
    bridge((78,341),(744,431),7,47,.63,True)
    for i in range(19):
        x=r(-113,617)
        y=393+.119*x+r(-66,14)
        spire(x,y,r(18,88),613-y,r(23,68),1,43)
    for i in range(6):
        y=i*13+435
        iron((218,y),(731,y+14),7,29,5,13)
    for x in (89,207,302,481):
        iron((x,268),(x,595),15,21,21,9)
        wire((x,323),(x+224,471),r(72,151),13,1.76)
    # The towers on the opposite shore are seen through a film of water.
    for x,y,w in [(1227,363,113),(1421,239,122),(1538,119,99)]:
        spire(x,y,w,568-y,109,2,38)
    face([(1221,475),(1649,432),(1650,612),(1233,617)],78,54,2,True)
    if reverse:
        p.use(p.page.transpose(Image.Transpose.ROTATE_180))
    a=p.page.getchannel('A')
    if reverse:
        a.paste(0,(0,0,p.PAPER[0],500*p.S))
    else:
        a.paste(0,(0,500*p.S,p.PAPER[0],p.PAPER[1]))
    lay(1,a)


def droplet(x,y,q):
    ellipse(x,y,q,q*1.02,161,61,1.17)
    stroke(arc(x,y,q*.91,q*.92,2.79,5.41,26),246,q*.23)
    stroke(arc(x,y,q*.86,q*.87,-.1,2.76,26),29,q*.48)
    stroke(arc(x,y,q*.71,q*.69,.12,1.74,23),239,q*.22)
    ellipse(x-.43*q,y-.51*q,q*.16,q*.13,253)


def inversion():
    sky(810,468,587,582,35,1)
    # Across the seam the two shores grow in opposite directions.
    island(False)
    island(True)
    veil(clip(.098+.09*p.fog+.37*clip((X-919)/441)*clip((500-Y)/63)
              +.36*clip((664-X)/483)*clip((Y-477)/113)),181)
    fog(794,446,439,478,.82,235)
    fog(756,773,437,396,.61,242)
    # A circle of rising bubbles is visible on both sides of the water.
    for j in range(630):
        a=r(0,TAU)
        d=r(344,699)
        span=r(.03,.52)
        stroke(arc(823,505,d,d*.87,a,a+span,25),r(66,219),r(.35,1.06))
    fog(821,494,422,445,.66,248)
    # Fold a moving reflection into the thin strip where the oceans touch.
    sea=np.asarray(p.page.getchannel('L').resize((W,H),LANCZOS)).astype('f')
    wave=p.noise((H,W),19,207,5,.61)
    step=np.abs(Y-500)
    reflected=map_coordinates(sea,(500-(Y-500)*2.2+wave*7,X+wave*7),order=1,mode='nearest')
    a=clip(1-step/(21+abs(X-806)*.064)+.057*wave)
    veil(a,.54*reflected+42+27*wave)
    lift()
    for i in range(1960):
        x=r(-112,1631)
        t=r(-1,1)
        y=500+t*t*t*(31+abs(x-805)*.062)
        g=r(10,195)+36*exp(-((x-817)/513)**2)
        bowed((x,y),(x+r(3,145),y+r(-2.1,2.1)),(0,r(-3,3)),g,r(.59,2.97))
    for y,g,w in [(499,17,3),(502,213,1.7),(505,32,1.1)]:
        path(serrate([(0,y),(1600,y)],.97,7),g,w)
    lay(4)
    fog(825,511,252,149,.64,241)
    for j in range(2):
        for _ in range(76):
            t=r(0,1)
            a=(1-j*2)*t*2.39+j*pi*.69
            d=r(277,437)
            x=827+d*cos(a)
            y=508+d*sin(a)
            q=1.71+r(0,1)**5*17
            if not (588<y<734 and (435<x<654 or 968<x<1134)):
                droplet(x,y,q)
    for x,y,d in [(429,466,26),(569,682,18),(1174,331,24),(1024,198,12),
                  (466,551,14),(1005,756,18),(1167,688,11),(621,812,9)]:
        droplet(x,y,d)
    wanderer(874,665,1.24,'fall',2.66)
    veil(.46*clip((abs(X-802)-601)/239+.048*p.fog),8)


# The way home --------------------------------------------------------------

def archway(x,y,rad,width,g):
    """Receding vaults. The soffit is carved with narrow coffers and studs."""
    def pt(a,v):
        return x+(rad+v*width)*cos(a),y-(rad+v*width)*sin(a)
    n=max(19,int(rad*.152))
    for i in range(n):
        a,b=pi*i/n,pi*(i+1)/n
        for t,v,c in [(0,.34,g-22),(.34,.43,g+46),(.43,.57,g-14),(.57,1,g)]:
            color=c+r(-12,17)
            poly([pt(a,t),pt(b,t),pt(b,v),pt(a,v)],color,g-33,1.12)
            for j in range(9):
                u=r(a,b)
                line(pt(u,t),pt(u,r(t,v)),color+r(-37,29),r(.37,1.14))
        if not i%2:
            q=pt((a+b)/2,.74)
            for k,h in [(.061,8),(.042,114),(.027,16)]:
                ellipse(*q,k*width,k*width,h)
        if i%5==0:
            line(pt(a,.07),pt(a,1),g+67,2)
    for k,h,w in [(0,113,2),(.14,13,2),(.31,107,2.8),(.59,11,3.5),(.99,74,2.1)]:
        path([pt(pi*j/221,k) for j in range(222)],h+g*.39,w)
    for s in (-1,1):
        def col(t,v):
            return x+s*(rad+t*width),y+v
        for t,v,c in [(0,.34,g-22),(.34,.43,g+36),(.43,.57,g-27),(.57,1,g)]:
            face([col(t,0),col(v,0),col(v,727),col(t,727)],c,57,2,v==1)
        for v in [1,16,33]:
            iron(col(0,v),col(1,v),8,g,bolts=3)
        for j in range(4):
            u=r(.12,.99)
            line(col(u,-5),col(u,571),g-19,r(.46,2.56))


def chart(x,y):
    for q in [178,182,204,252,318,327,432]:
        ellipse(x,y,q,q,None,r(83,177),r(.89,2.1))
    for i in range(900):
        u,v=r(157,1449),r(-9,613)
        star(u,v,r(2,13) if i%13==0 else r(1,4),r(149,249))
    for _ in range(24):
        a=r(0,TAU)
        last=radial((x,y),a,r(53,369))
        for j in range(5):
            q=radial(last,r(0,TAU),r(42,96))
            line(last,q,136,1.14)
            star(*last,r(6,21))
            last=q
    for k in range(167):
        a=k*TAU/167
        line(radial((x,y),a,319),radial((x,y),a,347 if not k%5 else 329),178,1.43)


def return_path():
    """A ribbon of paving climbs and doubles back through the gates."""
    def crossing(t,v,drop=0):
        scale=1/(1+t*8.1)
        x=803-161*scale+162*sin(8.17*t)*(1-t)
        y=453+637*scale-43*t
        return x+v*(484*scale),y+scale*drop
    lift()
    for i in reversed(range(74)):
        a,b=i/74,(i+1)/74
        s=1/(1+a*8.1)
        for side in (-1,1):
            q,v=crossing(a,side),crossing(b,side)
            c,d=crossing(a,side,166),crossing(b,side,166)
            poly([q,v,d,c],18,6,1.3)
            if i%4==0:
                iron(q,add(c,(0,624)),26*s,24,31*s,11)
            iron(q,d,16*s,31,9*s,3)
            iron(c,d,17*s,27,13*s,3)
    for i in reversed(range(74)):
        a,b=i/74,(i+1)/74
        s=1/(1+a*8.1)
        u,v=crossing(b,-1),crossing(b,1)
        d,c=crossing(a,-1),crossing(a,1)
        pavement(u,v,c,d,154-71*s+29*sin(7*a),6)
        for side in (-1,1):
            q,z=crossing(b,side),crossing(a,side)
            iron(q,z,26*s,39,31*s)
            if not i%3:
                tip=crossing(a,side,-164)
                iron(z,tip,14*s,16,11*s,4)
                if i%12==0:
                    lamppost(*z,s*1.41)
                old=crossing((i+3)/74,side,-164)
                wire(tip,old,16*s,17,4*s)
    lay(2)


def homecoming():
    sky(807,467,511,234,27,2)
    veil(.41*clip((512-Y)/362),9)
    chart(813,426)
    skyline(674,142,64,.296)
    fog(804,518,339,243,.85,234)
    lift()
    bridge((169,721),(1564,659),9,44,.74,True)
    for j,(rad,y,width,g) in enumerate([(83,446,27,106),(136,441,39,91),(201,457,56,87),
                                         (293,488,67,73),(401,525,96,57),
                                         (557,554,148,37),(762,632,163,28)]):
        archway(808,y,rad,width,g)
        for side in (-1,1):
            x=808+rad*side
            if j>=3:
                for k in range(3):
                    wire((x,y-154-k*18),(x+side*191,-73),r(112,228),23,1.67,6)
            if j>=4:
                for k in range(5):
                    y0=y+96*k-286
                    dx=side*(102+k*41)
                    iron((x,y0),(x+dx,y0+97),11,23,18,7)
                    iron((x,y0+98),(x+dx,y0+97),11,37,18,7)
    lay(1)
    fog(809,462,254,176,.69,231)
    burst(808,413,26,326,589,(148,243))
    fog(808,423,165,154,.89,248)
    # The tiny spindle seen in the first plate marks this as the same shore.
    line((808,324),(808,487),27,2)
    for u,v,c in [(21,53,21),(14,41,83),(11,24,9),(6,17,235)]:
        lozenge(808,402,u,v,c)
    ellipse(808,402,62,62,None,77,1.29)
    fog(805,759,463,249,.69,182)
    return_path()
    fog(805,469,216,104,.72,237)
    for _ in range(186):
        u=r(763,827)
        line((u,897),(u-r(53,126),1034),r(9,33),r(.6,2.77))
    wanderer(798,623,.67,'home')
    veil(.56*clip((abs(X-801)-502)/297+.048*p.fog),6)


def render(i):
    prepare(6 if i>7 else i)
    if i<6:
        (ascent,crossing,discovery,breach,inversion,homecoming)[i]()
    else:
        import sanctum
        if i==7:
            sanctum.ivory(sys.modules[__name__])
        else:
            sanctum.vigil(sys.modules[__name__],max(0,i-7))
    image=print_plate()
    DEST.mkdir(exist_ok=True,parents=True)
    label={8:'6-tide',9:'6-reef'}.get(i,i)
    dest=DEST/f'guide-{label}.webp'
    image.save(dest,quality=(63,63,63,55,63,59,64,66,65,68)[i],method=6)
    print(dest.name,round(dest.stat().st_size/1024),'KiB',flush=True)


if __name__=='__main__':
    for i in [int(a) for a in sys.argv[1:] if a.isnumeric()] or range(10):
        render(i)
