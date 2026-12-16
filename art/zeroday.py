"""Day Zero, impression XXXVI.  Run python art/zeroday.py for the single plate.

The two settings share a vanishing point. A vacant dial, a vase and the
corolla take the place of the missing hands. --study exports a local proof.
"""
from math import sin, cos, hypot, pi, exp, sqrt
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageOps

import plates as p
from plates import (add, sub, mid, mul, unit, mix, clamp, clip, line, path, poly,
                    ellipse, stroke, bowed, cubic, curve, serrate, veil, pt,
                    PAPER, SIZE, LANCZOS, CUBIC, H, W)


C = (1000, 438)
TAU = pi*2


def haze(x, y, rx, ry, amount, tone=246):
    veil(clip(amount*np.exp(-((X-x)/rx)**2-((Y-y)/ry)**2)), tone)


def arc(cx, cy, rx, ry, a, b, n=30):
    return [(cx+rx*cos(t), cy+ry*sin(t)) for t in (mix(a,b,j/n) for j in range(n+1))]


def well():
    """The far wall is slowly lost in the light behind the stopping clock."""
    p.layer(118)
    light=np.exp(-((X-1023)/277)**2-((Y-463)/621)**2)
    air=114+113*light+13*p.clouds+8*p.fog
    p.page.paste(p.field(air).resize(PAPER,CUBIC), (0,0))
    # Looking through to the last lit windows at the far end of the rift.
    for i in range(-12,13):
        if abs(i)<2:
            continue
        u=1000+i*35
        t=r(-12,25)
        g=r(87,131)
        p.face([(u,-42),(u+33,-42),(u+33,1037),(u,1037)],g,63,2,True)
        for k in range(-2,27):
            y=t+42*k
            v=ri(0,15)
            poly([(u+5,y),(u+27,y),(u+27,y+31),(u+5,y+31)],g-39,g+11,.8)
            line((u+6,y+28),(u+26,y+28),g+35,1.6)
            if v<4:
                line((u+12,y+9),(u+20,y+9),214,12)
            line((u+16,y),(u+16,y+25),g-19,1.45)
        for k in (0,1,2):
            x=u+ri(26,33)
            line((x,-35),(x,957),g-33+35*k,1.3)
    veil(clip(.24+.12*p.fog+.55*light))
    for y,n in [(171,18),(647,13),(781,9)]:
        p.bridge((534,y),(1450,y+r(-13,13)),n,ri(94,128),1.06,True)
        haze(986,y,457,121,.41)
    veil(.46*light,244)
    # The rays behind the dial do not pass through the near architecture.
    for _ in range(865):
        a=r(0,TAU)
        def at(distance):
            return add(C,(cos(a)*distance,sin(a)*distance))
        line(at(r(102,190)),at(r(196,521)),r(134,252),r(.32,1.24))
    haze(1000,448,275,369,.38)


def dial():
    """A plain clock face with the hands missing."""
    x,y=C
    def pt_at(a,d):
        return x+d*cos(a), y+d*sin(a)
    def ring(radius,tone,width):
        ellipse(x,y,radius,radius,None,tone,width)
    for s in (-1,1):
        for v in (-1,1):
            a=add(C,(128*s,99*v))
            b=(1000+s*735,455+v*371)
            p.chain(a,b,5,71)
            p.wire(a,(1000+s*710,455+v*131),41*v,84,.9,9)
        for w,t in [(122,49),(130,117),(134,65)]:
            line((1000+s*w,-160),(1000+s*w,1249),t,1.65)
    for _ in range(168):
        u=r(0,TAU)
        d=r(165,199)
        stroke(arc(x,y,d,d,u,u+r(.13,.92)),r(86,223),r(.47,1.51))
    for d,g,w in [(192,122,1),(179,82,2),(175,155,2),(171,58,5),
                  (167,202,2),(165,46,10),(161,112,1.5),(159,242,2),
                  (155,44,6),(147,75,2),(142,45,2),(125,68,2),(120,19,4),
                  (117,178,2),(115,53,2),(108,128,1)]:
        ring(d,g,w)
    ellipse(x,y,146,146,219,13,4)
    for i in range(60):
        t=TAU*i/60
        end=128 if i%5 else 104
        line(pt_at(t,139),pt_at(t,end),18,2 if i%5 else 6)
    ellipse(x,y,5,5,23)


def clockwork():
    # Lay the dial against the far wall, behind the light and the dust.
    wall=p.page
    p.layer()
    dial()
    scale=.677
    im=p.page.resize(tuple(round(d*scale) for d in PAPER),LANCZOS)
    mask=im.getchannel('A')
    wall.paste(im.getchannel('L').convert('LA'), pt(mul(C,1-scale)),mask)
    p.use(wall)
    haze(*C,51,53,.31)
    for sign in (-1,1):
        haze(1000+343*sign,447,165,289,.32)


def tenements(side):
    """Cut the two walls along the return galleries, one bay at a time."""
    def q(depth, h, x=1040):
        return 1000+side*depth*x, 455+h*depth
    def d(j):
        return 1/(.81+.235*j)
    for j in range(17,-2,-1):
        a,b=d(j+1),d(j)
        def point(u,v,x=1040):
            return q(d(j+1-u),h+v,x)
        def tile(u,v,w,z,c,edge=None,width=.86,x=1040):
            poly([point(u,v,x),point(w,v,x),point(w,z,x),point(u,z,x)],c,edge,width)
        # Project the bays before the shelf that carries each of them.
        for i in range(-14,15):
            h=186*i+78
            if (h-203)*a>547 or h*a<-496:
                continue
            g=26+9*(1-b)+r(-8,8)
            tile(-.002,-198,1.003,5,g,8,1.8)
            lit=ri(0,10)
            offset=r(.094,.23)
            for m in (0,1):
                u=offset+.35*m
                v=ri(0,8)
                tile(u-.024,-145,u+.35,-32,g-16,g+12,1.3*b)
                light=r(110,188) if lit<2 or v==0 else r(9,53)
                tile(u,-139,u+.299,-38,light,9,1.5*b)
                for k in range(5):
                    uh=r(u,u+.282)
                    line(point(uh,-131),point(uh,r(-117,-39)),light+r(-42,25),r(.5,3)*b)
                for y in (-117,-48):
                    line(point(u,y),point(u+.31,y),10,3*b)
                for z in (0,.16,.296):
                    line(point(u+z,-141),point(u+z,-35),11,3.1*b)
                for y in (-151,-34):
                    line(point(u-.02,y),point(u+.34,y),g+46,1.3*b)
                if v==6:
                    tile(u,-161,u+.36,-9,17,56)
                    tile(u+.05,-147,u+.325,-31,12,33)
                    line(point(u+.041,-136),point(u+.041,-16),86,1.45*b)
            # Piers, rain channels and chinks in the formwork.
            edge=ri(984,1006)
            p.face([point(.03,-180,edge),point(.03,-180,1040),
                    point(.03,-6,1040),point(.03,-6,edge)],g+23,34,1)
            tile(.016,-186,.054,0,g-11,5,.7,edge)
            for k in range(9):
                u=r(.02,.96)
                line(point(u,-179),point(u,r(-168,-147)),g+r(-27,19),r(.35,1.2))
            # A plank bed, a pillow and the iron staples at its head and foot.
            if ri(0,3):
                k=1 if h>40 else -1
                def cot(x,y,z):
                    return point(x,-y if k==1 else y-162,z)
                for x in (.28,.77):
                    for z in (926,991):
                        line(cot(x,0,z),cot(x,44,z),16,3.61*b)
                    line(cot(x,44,926),cot(x,44,991),31,2.74*b)
                for z,y,t in [(990,30,73),(926,30,117),(926,24,34)]:
                    line(cot(.27,y,z),cot(.77,y,z),t,b*6)
                line(cot(.29,36,945),cot(.42,36,945),153,6*b)
    # The cut edges of the shelves, their returned soffits and handrails.
    for i in sorted(range(-14,15),key=abs,reverse=True):
        h=186*i+78
        u=849-38*(i%5==1)
        v=0 if h>0 else 26
        k=1 if h>0 else -1
        for j in range(17,-2,-1):
            a,b=d(j+1),d(j)
            if abs(h)*a>633:
                continue
            f=[q(a,h+v,u),q(b,h+v,u),q(b,h+v,1045),q(a,h+v,1045)]
            g=r(43,74) if k>0 else r(13,29)
            poly(f,g,15,1.4*b)
            for z in range(11):
                t=r(.012,.99)
                line(mid(f[0],f[3],t),mid(f[1],f[2],t),g+r(-17,16),r(.34,1))
            lip=[q(a,h,u),q(b,h,u),q(b,h+26,u),q(a,h+26,u)]
            poly(lip,r(26,58),15,1.6*b)
            for dy,c,w in [(0,134,2.11),(6,18,1.7),(8,91,.82),(23,13,3),(26,67,1.1)]:
                line(q(a,h+dy,u),q(b,h+dy,u),c,w*b)
            for t in (0,.5,1):
                v0=mix(a,b,t)
                line(q(v0,h,u),q(v0,h+25,u),21,1.27*b)
                for dy in (9,19):
                    ellipse(*q(v0,h+dy,u),1.76*b,1.84*b,13,123,.46)
            # The top half obeys a different gravity.
            base=h if k>0 else h+26
            for t in (.07,.41,.75):
                v0=mix(a,b,t)
                line(q(v0,base,u),q(v0,base-48*k,u),10,3.4*b)
                line(q(v0,base,u-1),q(v0,base-48*k,u-1),100,.62*b)
            if ri(0,15)<2:
                tile(.08,base-h-33*k,.6,base-h-11*k,186,18,1.8*b,u)
            for dy,c,w in [(22,39,1.52),(46,18,3.5),(48,139,1.17)]:
                line(q(a,base-k*dy,u),q(b,base-k*dy,u),c,w*b)


def light():
    """A band of sun caught between the wings of the building."""
    dx=X-1000
    depth=np.exp(-np.abs(dx/369)**2.6)
    veil(clip(depth*(.6+.14*p.fog)+.035*p.clouds),226)
    for s in (-1,1):
        for j in range(5):
            x=1000+s*(321+j*69)
            for _ in range(3):
                y=r(-118,172)
                p.wire((x,y),(x+s*368,r(186,667)),r(68,317),
                       r(12,51),r(.57,2),ri(3,10))
            for v in (-1,1):
                h=r(38,161) if v<0 else r(798,952)
                p.chain((x,h),(x+s*9,h-v*r(51,339)),r(3,8),ri(30,65))
    veil(clip(.37*depth+.06*p.fog),243)
    t=(X-610-Y*.532)/(1+.0005*Y)
    bar=clip(.52+.1*np.sin(t*.55)+.15*np.cos(t*.083)+.08*np.cos(t*.163))
    beam=np.exp(-(t/127)**2)*.54+np.exp(-((t-244)/129)**2)*.24
    veil(clip(beam*(bar+.33)+.1*depth*p.fog),251)
    haze(978,736,469,168,.69)
    haze(1001,164,382,179,.54)


def floor(s):
    """Hard light on the two platforms. One meets the ceiling."""
    high=s<0
    y0=455+s*(332 if high else 349)
    def plank(x,u):
        d=1+u*.78
        return 1000+x*d,y0+s*u*(212 if high else 237)
    width=482 if high else 596
    # Each edge is dressed with a line of bolts and a rolled metal return.
    def rail(x,t):
        return x,y0-t*s
    for t,w,g in [(0,34,23),(3,6,87),(11,4,37),(16,1,146)]:
        line(rail(1000-width,t),rail(1000+width,t),g,w)
    for x in range(1000-width+3,1000+width,15):
        line(rail(x,2),rail(x,15),r(9,62),r(.5,1.3))
        ellipse(*rail(x+5,9),1.31,1.3,9,110,.56)
    n=21 if high else 27
    for j in range(n):
        x=width*(2*j/n-1)
        w=width*2/n
        g=69+77*exp(-(x/312)**2)+r(-13,13)
        a,b,c,d=plank(x,0),plank(x+w,0),plank(x+w,1.2),plank(x,1.2)
        poly([a,b,c,d],g,13,2)
        line(add(a,(1.2,0)),add(d,(2.6,0)),g+68,1.61)
        for k in range(60):
            v=r(.03,.98)
            u=r(-.01,1)
            length=r(.1,.97)
            pts=[plank(x+w*v+1.44*sin(m*.54+k),u+length*m/16) for m in range(17)]
            stroke(pts,g+r(-42,36),r(.66,2.31))
        for k in range(2):
            u=r(.11,.96)
            xx=x+w*r(.24,.61)
            for i in range(6):
                h=.016+i*.009
                path([plank(xx+cos(t)*h*122,u+sin(t)*h) for t in
                      [TAU*m/24 for m in range(25)]],g+r(-44,17),.93)
        for u in (.045,.63):
            for xx in (x+5,x+w-5):
                ellipse(*plank(xx,u),2.12,1.32,g-87,g+53,.55)
    for side in (-1,1):
        x=1000+side*width
        line((x,y0),(x,y0-s*64),23,9)
        line((x-side*2,y0),(x-side*2,y0-s*67),127,1)
        p.wire((x,y0-s*61),(x+side*645,y0+s*134),s*115,11,3.7,5)
        p.wire((x,y0-s*39),(x+side*645,y0+s*155),s*112,49,1.7,5)
        for h,tone,radius in [(67,13,9),(73,174,6),(83,35,4)]:
            ellipse(x,y0-s*h,radius,radius,tone,17,.89)
    # Irregular cracks where plank ends meet a darker steel margin.
    for side in (-1,1):
        a=plank(side*width,0)
        b=plank(side*width,1.35)
        for d,w,g in [(0,22,17),(-8,3,124),(4,2,68)]:
            line(add(a,(d,0)),add(b,(d,0)),g,w)
        for k in range(39):
            u=k/38
            ellipse(*mid(a,b,u),1+u*2,1+u,24,126,.77)
    haze(1000,y0,441,92,.28)
    # Long shadows splay over the boards, outside the outlines of the chairs.
    for side in (-1,1):
        for x in [184,227,353,421]:
            for k in range(64):
                u=r(-14,14)
                a=plank(side*x*.825+u,r(.21,.69))
                b=plank(side*x*.825+u,r(.69,1.27))
                line(a,b,r(15,54),r(.4,2.27))


def spindle(a,b,radius,gray=17):
    """Hand-turned rails and posts with an unpolished strip on one side."""
    dx,dy=unit(sub(b,a))
    def q(t,v):
        return add(mid(a,b,t),(dy*v*radius,-dx*v*radius))
    poly([q(0,-1.07),q(0,1.07),q(1,1.07),q(1,-1.07)],8,6,1.5)
    for i in range(24):
        u=i/11.5-1
        g=gray+exp(-((u+.57)/.22)**2)*81+22*abs(u)**5+r(-12,11)
        line(q(0,u),q(1,u),g,radius*.105+.29)
        for _ in range(2):
            t=r(.07,.96)
            line(q(t,u),q(t*r(.16,.84),u),g+r(-27,26),.47)
    for t in (.09,.14,.84,.89):
        for v,w,g in [(-1,3.9,9),(0,1.62,87),(1,1.27,21)]:
            d=t+.009*v
            line(q(d,-1.28),q(d,1.28),g,w)


def chair(side,scale,back):
    """A ladder back at the adult's place. A smaller seat pulled out opposite."""
    def q(u,y,v=0):
        x=back+scale*(u+v*.61+(max(0,y-125)/214)**1.4*22)
        return 1000+side*x,866+scale*(v*.363-u*.085-y*(1+.00049*v))
    # The front and back pairs are joined by low stretchers.
    for v in (0,120):
        for u in (-142,0):
            spindle(q(u,123,v),q(u+u*.037,0,v),8*scale)
        spindle(q(-141,56,v),q(0,56,v),4.51*scale)
    for u in (-142,0):
        spindle(q(u,76,0),q(u,76,120),4.35*scale)
    # The woven seat and its apron.
    for j in range(24):
        u=-149+j*6.5
        poly([q(u,125),q(u+6.5,125),q(u+6.5,125,125),q(u,125,125)],
             r(38,92),14,.61)
    for v in range(0,125,7):
        line(q(-147,125,v),q(-2,125,v),r(32,101),1.3)
    for y,c,w in [(120,9,15),(127,134,1.7),(116,67,1.5),(113,22,1.72)]:
        path([q(-150,y),q(-150,y,125),q(7,y,125),q(7,y)],c,w*scale)
    for v in (0,120):
        spindle(q(0,122,v),q(0,309,v),8.5*scale)
        for j in range(13):
            ellipse(*add(q(0,316,v),(-.21*j,-.16*j)),scale*(11-j*.73),
                    scale*(15-j*.99),16+j*8)
    for v in [26,60,94]:
        spindle(q(0,157,v),q(0,284,v),4.31*scale)
    for y in (157,223,277):
        ends=[q(0,y,-5),q(0,y,125),q(0,y+19,125),q(0,y+19,-5)]
        poly(ends,21,6,2.3)
        line(*ends[2:],149,2)
        line(q(0,y+3,-4),q(0,y+3,124),74,1.1)
        for z in range(0,130,15):
            ellipse(*q(0,y+10,z),1.92*scale,2.25*scale,78,161,.6)
    # A glint where the chair has rubbed the plaster many times.
    curve([q(0,303,5),q(0,277,2),q(0,149,2),q(0,126,1)],187,.9)


def table():
    for s in (-1,1):
        x=1000+s*193
        spindle((x,680),(x,853),14)
        for j in range(5):
            ellipse(x,851-j,17-j,4.7,21+j*6,14,.72)
    spindle((807,804),(1193,804),5)
    for s in (-1,1):
        x=1000+s*246
        spindle((x-s*52,815),(x,879),5)
        spindle((x,754),(x,936),15)
        for j in range(8):
            ellipse(x,938-j,17.4-j*.434,5,24+j*4,21,.62)
        ellipse(x,930,14,4.11,18,112,1.1)
    # The short spandrels below the apron are carved out, leaving the gap.
    for s in (-1,1):
        def at(u,v):
            return 1000+s*u,v
        edge=cubic(at(225,817),at(207,789),at(158,783),at(47,783))
        poly([at(265,755),at(265,793),at(225,817),*edge,at(-1,783),at(-1,750)],19,8,2)
        for j in range(7):
            path([add(q,(2*j*s,-1.9*j)) for q in edge],13+64*sin(j*1.48)**2,1.25)
        for j in range(15):
            x=j*16+4
            ellipse(*at(x,771),2.4,2.7,24,127,.89)
        for j in range(3):
            ellipse(*at(242,792),11-j*2.9,11-j*2.9,18,127-27*j,1)
    for j in range(34):
        y=746+j*.596
        g=19+72*sin(.19*j)**7+27*cos(.52*j)**8+r(-9,11)
        line((720,y),(1280,y),g,1)
    for y,c,w in [(765,11,3),(761,83,1.1),(756,22,3),(749,174,1.36)]:
        line((718,y),(1282,y),c,w)
    # Long boards, cross grain and very fine dry cracks.
    def pos(u,v):
        return 1000+u*(236+46*v),675+72*v
    for j in range(6):
        g=132+r(-9,14)
        a,b,c,d=pos(-1,j/6),pos(1,j/6),pos(1,(j+1)/6),pos(-1,(j+1)/6)
        poly([a,b,c,d],g,46,.72)
        line(a,b,207,.94)
        for k in range(62):
            t=r(0,1)
            u=r(-1,.9)
            w=min(1-u,r(.021,.87))
            pts=[pos(u+w*m/14,(j+t+.049*sin(m*.62+k))/6) for m in range(15)]
            stroke(pts,g+r(-57,43),r(.44,1))
    for s in (-1,1):
        line(pos(s,0),pos(s,1),214,1.3)
        line(pos(s*.975,0),pos(s*.975,1),57,1.37)
    line((718,747),(1282,747),211,1.78)


def porcelain(x,y,profile,vase=False):
    """Follow the potter's profile with curved cuts and bands under the glaze."""
    def at(t,h,d):
        return x+d*sin(t),y-h+.227*d*cos(t)
    for j in range(137):
        u=pi*(j/136-.5)
        v=u+pi/136
        g=(68+108*max(0,cos(u+.58))**2+49*exp(-((u+.74)/.16)**2)
           +94*exp(-((u-1.33)/.25)**2)+r(-19,13))
        for (h,d),(h1,d1) in zip(profile,profile[1:]):
            c=g+77*(d-d1)/hypot(d-d1,h-h1)
            poly([at(u,h,d),at(v,h,d),at(v,h1,d1),at(u,h1,d1)],c)
    for h,d in (profile[:-1] if vase else profile[:4]+profile[-3:-1]):
        for v,c,w in [(0,39,1.41),(1.15,191,.83)]:
            path(arc(x,y-h-v,d,.227*d,0,pi),c,w)
    if vase:
        for j in range(13):
            u=pi*(j/13-.5)
            q=at(u,23,23)
            f=max(.123,cos(u))
            p.lozenge(*q,2.2*f,6.8,24,183,.57)
        for j in range(7):
            x0=x-11+j*1.67
            bowed((x0, y-18),(x0+5,y-53),(-5,0),r(139,229),1.21)
    else:
        for j in range(18):
            t=pi*(j/18-.5)
            u=t+pi/36
            v=t+pi/18
            curve([at(t,31,47),at(u,16,38),at(u,16,38),at(v,31,47)],42,1.3)
            ellipse(*at(u,27,44),max(.39,1.91*cos(u)),2.65,29,111,.61)
        for h,d in [(15,35),(33,47)]:
            path(arc(x,y-h,d,.227*d,0,pi,48),43,1.67)
    h,d=profile[-1]
    for u,v,g,w in [(0,0,197,2),(1,0,236,1),(2,0,35,1),(4,-1,83,1),(6,-2,36,1)]:
        ellipse(x,y-h-v,d-u,.227*(d-u),g,8 if u==0 else g+18,w)
    if not vase:
        for j in range(18):
            t=r(-2.82,.43)
            u=r(.39,.93)
            stroke(arc(x,y-h+2,(d-7)*u,(d-6)*.19*u,t,t+r(.16,1.8)),r(83,171),r(.43,.92))
        path(arc(x,y-h,d-1,.227*d,.08,pi-.07,51),243,2)
        for xx in (x-19,x+22):
            line((xx-7,y-h),(xx+6,y-h),183,.81)


def setting():
    for side in (-1,1):
        cx=1000+134*side
        # Two parallel sticks on a little porcelain rest.
        for k in range(15):
            ellipse(cx+side*(11-.55*k),717-k*.35,55-k*1.87,11-.39*k,
                    23+2*k,68-4*k,1)
        q=1000+side*200
        ellipse(q,721,19,4,37)
        line((q-9,717),(q+9,717),21,7)
        line((q-8,715),(q+10,715),226,2.3)
        for j in (-1,1):
            a=(1000+side*(181+4*j),687)
            b=(1000+side*(230+5*j),732)
            line(add(a,(1,4)),add(b,(1,4)),24,4)
            spindle(a,b,2.1,48)
            line(a,b,181,1.01)
        porcelain(cx,712,[(0,17),(5,17),(6,19),(8,19),(10,26),(15,35),
                          (21,40),(28,45),(36,48),(40,50),(41,50)])
    for k in range(10):
        ellipse(1002,712,32-1.4*k,8-k*.42,33+k*2,59-3*k)
    porcelain(1000,711,[(0,16),(4,17),(7,16),(11,19),(16,22),(24,23),
                         (32,21),(38,16),(43,11),(48,10),(57,10),(60,12),
                         (64,13)],True)


def supper(upper):
    # Each grain, knot and glint is cut anew on the ceiling.
    under=p.page
    p.layer()
    chair(-1,1.04,412)
    chair(1,.826,405)
    table()
    setting()
    furniture=p.page
    p.use(under)
    if upper:
        im=furniture.crop((450*2,451*2,1550*2,951*2))
        im=im.transpose(Image.Transpose.ROTATE_180).resize(pt((880,400)),LANCZOS)
        dst=pt((560,28))
    else:
        im=furniture
        dst=(0,0)
    p.page.paste(im.getchannel('L').convert('LA'),dst,im.getchannel('A'))


def petal(rail,base,nib,pen):
    a,b=(cubic(*q,22) for q in rail)
    outline=a+b[::-1]
    pen.polygon([pt(q) for q in outline],255)
    poly(outline,base)
    for k in range(24):
        t=(k+.5)/24
        pts=[mid(q,e,t) for q,e in zip(a,b)]
        value=base+54*cos(t*pi)+r(-16,15)+nib*sin(t*6)
        path(pts,value,1.23)
        stroke(pts[:ri(11,21)],value-79,r(.58,1.12))
        stroke(pts[ri(8,16):],value+52,r(.49,1.23))
    path(a,53,1.09)
    path(b,221,.92)


def flower():
    """A single bloom, bitten in silver first, then wiped with madder."""
    mask=Image.new('L',PAPER)
    pen=ImageDraw.Draw(mask)
    stem=[(1000,648),(994,620),(1023,603),(1020,580)]
    curve(stem,9,4.3)
    curve([add(q,(1,0)) for q in stem],127,.85)
    for a,b,turn in [((1006,620),(967,587),1),((1014,608),(1052,594),-1),
                     ((1000,633),(1031,626),-1),((1017,600),(1001,585),1)]:
        rail=cubic(a,add(a,(4*turn,-10)),add(b,(4*turn,11)),b,24)
        edge=[add(q,((9+2*sin(j*3.1))*sin(pi*j/24)*turn,
                     -(3+1.5*sin(j*2))*sin(pi*j/24))) for j,q in enumerate(rail)]
        low=[mid(q,h,-.84) for q,h in zip(rail,edge)]
        poly(edge+low[::-1],34,14,1)
        path(rail,147,.7)
        for i in range(1,20,2):
            line(rail[i],edge[i+4],91,.61)
            line(rail[i],low[i+3],17,.72)
    cx,cy=1021,577
    # The raised, scalloped edges overlap. Light passes through the rim.
    for k,(a,d,w,g) in enumerate([(-1.38,26,19,156),(-2.36,29,16,117),
                                   (-.76,34,17,172),(.18,32,17,146),
                                   (-3.02,32,18,173),(-1.92,22,14,166),
                                   (2.48,23,15,136),(.91,21,17,155)]):
        def q(t,v):
            return cx+d*t*cos(a)-w*v*sin(a),cy+.78*(d*t*sin(a)+w*v*cos(a))
        left=(q(0,0),q(.11,-1.24),q(1.12,-1.51),q(1.04,0))
        right=(q(0,0),q(.15,.74),q(1.05,1.7),q(1.04,0))
        petal((left,right),g,20+17*cos(k*5),pen)
    ellipse(cx,cy,8.67,5.63,23,11,1)
    pen.ellipse(pt((cx-7,cy-5))+pt((cx+7,cy+5)),0)
    for i in range(24):
        t=TAU*i/24
        a=(cx+cos(t)*6,cy+sin(t)*3)
        b=(cx+cos(t)*r(9,13),cy-1+sin(t)*r(5,9))
        line(a,b,17,.8)
        ellipse(*b,1.18,1.28,r(116,214),21,.46)
    return mask


def steam():
    """The soup has not cooled. Long contours become lost in the light."""
    for s in (-1,1):
        x=1000+s*135
        for j in range(27):
            t=j/26-.5
            tone=220+30*sin(40*t)+r(-14,15)
            a=(x+s*18*t,667)
            b=(x+s*(41+t*33),608+15*t)
            c=(x+s*(59+t*71),524+21*t)
            pts=cubic(a,(x+s*(51+t*23),642),(x+s*(1+t*36),635),b,23)
            pts+=cubic(b,(x+s*(121+t*36),568),(x+s*(27+t*68),568),c,31)
            stroke(pts[ri(0,15):ri(39,54)],tone,r(.36,.87))


def roots():
    """Filaments fray from the split oak roots on the underside of the wall."""
    import ciel
    ciel.r,ciel.ri=r,ri
    for s in (-1,1):
        def q(x,y):
            return 1000+s*x,y
        for k in range(9):
            x=527+k*61+r(-20,20)
            y=r(191,732)
            if x<599:
                y=min(410,y)
            tip=x+r(-69,41)
            for _ in range(5):
                d=r(-51,44)
                curve([q(x+d,-71),q(x+73+d,76),q(tip-113+d,152),
                       q(tip+d,y+r(-14,61))],r(10,55),r(.47,1.39))
            ciel.wood([q(x+76,-139),q(x+73,76),q(tip-113,152),q(tip,y)],
                      r(21,69),r(9,21),23,True)
            if k%3==1:
                ciel.ivy(q(x,0),q(tip,y+42),57,3.1,13)
        ciel.wood([q(1122,822),q(815,687),q(1101,125),q(589,-88)],211,21,105)
        for k in range(10):
            x=r(485,896)
            y=r(35,541)
            ciel.wood([q(946,42),q(872,211),q(x,62),q(x-41,y)],
                      r(17,56),r(13,26),32,True)
            ciel.ivy(q(x+36,-51),q(x-17,y),74,2.24,15)
        for j in range(3):
            x=936+j*93
            p.chain(q(x,-105),q(x-96,1105),r(11,23),15)


def render():
    global X,Y,r,ri
    p.prepare(35)
    X,Y,r,ri=p.X,p.Y,p.rr,p.ri
    well()
    tenements(-1)
    tenements(1)
    light()
    clockwork()
    floor(-1)
    floor(1)
    veil(clip((np.abs(Y-485)-318)/197)*.52,17)
    roots()
    for _ in range(537):
        x,y=r(92,1889),r(9,995)
        if abs(x-1000)>217:
            d=r(.41,2.11)
            ellipse(x,y,d*.72,d,r(89,244))
    steam()
    supper(True)
    supper(False)
    red=flower()
    ink=p.bite(0)
    stain=ImageOps.colorize(ink,(61,4,8),(247,98,68),mid=(164,34,24))
    plate=Image.composite(stain,ink.convert('RGB'),red.resize(SIZE,LANCZOS))
    study='--study' in sys.argv
    dest=p.ROOT/'build/zeroday' if study else p.ROOT/'assets'
    dest.mkdir(exist_ok=True,parents=True)
    filename=dest/'plate-35-0.webp'
    plate.save(filename,quality=87,method=4)
    if study:
        Image.open(filename).resize((1440,720),LANCZOS).save(dest/'study.png')
    print(filename,filename.stat().st_size)


if __name__=='__main__':
    render()

