"""The lost ocean, three more plates for Lacuna.

Run python art/undertow.py [30 31 32] to make the nine WebP separations.
Coordinates are in the same 2000 x 1000 field as plates.py. All geometry
is original. A distant cloud wall and stone texture on the shore are drawn
from the public-domain landscape details documented in licenses/Art.md.
"""
from math import sin, cos, sqrt, exp, pi, hypot
from concurrent.futures import ProcessPoolExecutor
import sys
import numpy as np
from scipy.ndimage import map_coordinates
from PIL import Image, ImageOps, ImageDraw
import plates as p
from plates import (line, poly, path, ellipse, mid, mix, add, mul, unit, sub,
                    veil, clip, bowed, cubic, stroke, curve, layer, lozenge, face,
                    block, wire, pt, serrate, W, H, S, PAPER, CUBIC, LANCZOS)


def background(value):
    layer(22)
    p.page.paste(p.field(value).resize(PAPER, CUBIC), (0, 0))


def stars(count, bottom):
    for _ in range(count):
        x, y = r(0, W), r(0, bottom)
        q = r(.59, 1.51)
        f = r(82, 216)
        ellipse(x, y, q, q, f)
        if q > 1.27:
            bowed((x-6,y), (x+6,y), (0,0), f, .63)
            bowed((x,y-9), (x,y+9), (0,0), f, .73)


def plumes(x, y, spread, fall, light):
    """A succession of fine luminous cuts receding into the haze."""
    for _ in range(427):
        t = r(0, spread)*r(-1,1)
        q = r(.1, .87)
        f = r(q+.03, 1)
        u = r(-11, 11)
        a = x+t*q+u, y+fall*q
        b = x+t*f+u, y+fall*f
        line(a, b, light+r(-47,37), r(.35,.71))


def pin(a, size, tone=56):
    for q, color in [(1,6),(.88,tone+52),(.78,15),(.63,tone),(.27,17)]:
        ellipse(*a, size*q, size*q, color)
    if size>9:
        for k in range(10):
            t = k*pi/5
            ellipse(*add(a, mul((sin(t),cos(t)), size*.71)), 1,1,tone+78)
        ellipse(*add(a,(-size*.26,-size*.32)), size*.123, size*.094, tone+154)


def beam(a, b, w, end=None, shade=0, sleeve=False):
    """Unevenly milled iron sections. Alternating flanges catch the backlight."""
    dx,dy = unit(sub(b,a))
    if end is None:
        end = w
    def at(t, e):
        return add(mid(a,b,t),mul((-dy, dx), mix(w,end,t)*.5*e))
    def band(x,y,base):
        for k,(u,v,c) in enumerate([(-1,-.8,18),(-.8,-.69,97),(-.69,.13,41),
                                     (.13,.39,79),(.39,.73,37),(.73,.87,116),(.87,1,8)]):
            poly([at(x,u),at(x,v),at(y,v),at(y,u)], c+shade+base)
    band(0,1,0)
    if w<6:
        return
    for _ in range(int(w*.8)):
        t = r(.006,.78)
        u = r(-.96,.96)
        line(at(t,u),at(min(1,t+r(.09,.63)),u),shade+r(6,89),r(.3,1.12))
    if sleeve:
        for t,bias,gap in [(.013,0,.051),(.092,-23,.017),(.31,-11,.1),(.43,24,.018),
                           (.695,-11,.045),(.84,0,.029),(.947,8,.042)]:
            for offset,c,f in [(0,6,1.11),(.007,94,1.12),(gap*.8,13,1.07)]:
                line(at(t+offset,-f),at(t+offset,f),shade+c,max(1,w*.048))
            if w>19:
                for u in [-.69,-.23,.18,.63]:
                    ellipse(*at(t+gap*.51,u),1.3,1.3,shade+82)


def truss(a,b,width,n,weight,gray=19):
    dx,dy=unit(sub(b,a))
    def q(t,k):
        return add(mid(a,b,t),mul((-dy,dx),width*(k-.5)))
    for k in (0,1):
        line(q(0,k),q(1,k),gray,weight*1.52)
        line(q(0,k+.038),q(1,k+.038),gray+38,weight*.49)
    for i in range(n):
        u,v=i/n,(i+1)/n
        line(q(u,0),q(u,1),gray,weight*.83)
        line(q(u,i%2),q(v,1-i%2),gray,weight)
        if width>10:
            line(q(u,1-i%2),q(v,i%2),gray,weight*.32)
            for k in (0,1):
                ellipse(*q(u,k),weight*1.4,weight*1.29,gray)


def sea(h, lightx, brightness, dark, length, strokes=2300):
    """Flat horizon with diminishing intervals, wind scratches and white water."""
    dy = np.maximum(0,Y-h)/(1000-h)
    surf = p.noise((H,W),16,237,5,.61)
    v = np.exp(-((X-lightx)/(length+104*dy))**2)
    value = dark+brightness*(.28+.72*v)*(1-dy*.84)
    value += surf*(12+8*dy)+p.fog*3+13*np.cos(53*dy+3*surf)*v
    veil(clip(Y-h),value)
    line((0,h),(W,h),dark+brightness*.77,.77)
    for _ in range(strokes):
        x = r(-25,2013)
        u = r(0,1)
        y = h+u*u*(H-h)
        span = r(3,16+104*u)
        c = dark+(brightness+12)*(.28+.72*exp(-((x-lightx)/length)**2))*(1-u*u*.84)
        bowed((x,y),(x+span,y+r(-.48,.61)*u),(3,r(-1,1)*u*2), c+r(-63,52),r(.31,.72+u*.94))


def reflect(h, span, strength=.69, jitter=1, invert=False):
    """Extend the *current* silhouette into the sea with a broken reflected edge."""
    h = round(h*S)
    a = np.asarray(p.page).astype('f')
    maskh = PAPER[1]-h
    y,x = np.mgrid[0:maskh,0:PAPER[0]].astype('f')
    unit_y = y/max(1,maskh)
    wave = p.noise((maskh,PAPER[0]),28,182,4,.63)
    sx = x+wave*(.49+11*unit_y)*jitter
    sy = h-1-y*span+wave*(.37+5*unit_y)*jitter
    shape = (sy,sx)
    shade = map_coordinates(a[...,0],shape,order=1,mode='nearest')
    alpha = map_coordinates(a[...,1],shape,order=1,mode='nearest')
    opacity = clip(strength*(1-unit_y**1.34*.83)+wave*.082)
    dst = a[h:]
    alpha = alpha*opacity
    mask = alpha/255*(1-dst[...,1]/255)
    if invert:
        shade = 251-shade
    dst[...,0] = (dst[...,0]*dst[...,1]/255+(shade*.68+19)*mask)/np.maximum(.001,dst[...,1]/255+mask)
    dst[...,1] += mask*255
    p.use(Image.fromarray(np.uint8(np.clip(a,0,255)),'LA'))


def surf_rings(x,y,rad,base=148):
    for _ in range(29):
        k = r(.08,1)
        t = r(-pi,pi)
        e = r(.27,1.63)
        rx = k*rad
        ry = rx*r(.05,.104)
        stroke([(x+rx*cos(t+i*e/16),y+ry*sin(t+i*e/16)) for i in range(17)],base+r(-43,78),r(.55,1.82))


def broken_shore(x,y,direction=-1):
    """Broken beach with old sleepers projecting out into the water."""
    for k in range(3):
        n=27
        points=[]
        for i in range(n):
            t=i/(n-1)
            u=x+direction*(x+113)*(1-t) if direction<0 else x+(W-x+131)*(1-t)
            v=y+48*k+(.24*k-.32)*(1-t)*x+r(-16,15)
            points.append((u,v))
        points += [(x-89*direction,y+67+k*41),(x-123*direction,y+99+k*54),
                   (x-187*direction,1092)]
        p.crag(points,23-k*4,87-k*14,direction)
    for k in range(29):
        u=x+direction*r(67,441)
        v=y+r(-11,105)+.15*abs(x-u)
        block(u,v,r(12,81),r(7,117),r(12,49),35,1,False)
    for k in range(14):
        a=(x+direction*r(22,157),y+r(22,93))
        b=add(a,(-direction*r(49,183),r(-74,38)))
        beam(a,b,r(2.1,7.5),shade=-19)
    for k in range(75):
        u=x+direction*r(-23,133)
        v=y+r(-1,18)
        bowed((u-27,v),(u+19,v+1),(11,-3),r(41,139),r(.3,2.53))


def viaduct_ruin(x,base,w,height,c):
    p.spire(x,base-height,w,height+16,c,2,41)
    rafter = x+w*.31
    for j in range(4):
        s = x-w*.46+j*w*.23
        u = r(.14,.38)
        v = base-height
        truss((s,v),(s+w*r(-.12,.11),v-u*height),w*.079,9,.68,c-12)
    for j in range(6):
        wire((rafter,base-height+r(0,21)), (x-w*.33,base-height+r(0,72)),r(47,151),c-11,.85)
    for j in range(14):
        v = r(.52,.86)*height
        line((x+w*.23,base-v),(x+w*.24,base-v+r(9,41)),r(c-41,c-21),.96)


def tundra():
    h=669
    d = ((X-888)/634)**2+((Y-496)/329)**2
    haze = np.exp(-d)
    broad = np.exp(-((Y-597)/157)**2)
    thickness = clip(.62*p.clouds+p.fog*.16+.4)
    background(6+133*haze+89*broad+14*thickness+11*p.fog-13*p.clouds)
    p.thunder(-195,-151,763,730,12,81,0)
    p.cloudbank(1481,-97,635,701,7,106,3)
    veil(.51*haze+.28*broad,225)
    stars(143,357)
    veil(clip((317-Y)/201)*.68,8)
    # The ruins continue beyond the vanishing line. Low unbroken cloud cuts
    # off their roofs, with enough empty sky to leave the scale uncertain.
    p.district(lambda x:605-.119*abs(x-936),115,26,116)
    veil(clip(.42+.33*broad+.08*p.fog),203)
    for u,v,w,c in [(41,477,96,51),(211,327,108,86),(398,189,73,111),(539,149,51,119),
                    (1610,252,68,104),(1791,285,96,91),(1903,418,127,65)]:
        viaduct_ruin(u,h,w,v,c)
    truss((1842,333),(2024,473),21,18,2,52)
    truss((91,294),(362,533),13,19,1.71,68)
    wire((264,302),(449,606),79,81,1.3)
    veil(clip(.31+np.exp(-((Y-615)/103)**2)*.61+.089*p.fog),201)
    plumes(779,207,242,402,174)
    stars(95,238)
    sea(h,842,163,27,687)
    veil(clip((Y-853)/245)*.48,13)
    p.save(0)


def ribbed_core(cx,cy,w,h):
    # Curved, faceted shell with a narrow undercarriage.
    def q(t,v):
        f=1-.18*(abs(v)*2)**4
        return (cx+sin(t)*w*f,cy+v*h+cos(t)*(14+v*16)-sin(t)*19)
    for k in range(138):
        a=(k/138-.5)*pi
        b=((k+1)/138-.5)*pi
        gray=52+85*exp(-((a+.935)/.36)**2)+r(-4,9)
        pts=[q(a,i/22-.5) for i in range(23)]+[q(b,i/22-.5) for i in range(22,-1,-1)]
        poly(pts,gray,gray-13,.55)
        for j in range(8):
            y=j/9-.388
            if rand(0,8):
                line(q(a,y),q(b,y),gray+r(-15,26),r(.5,2.71))
    for k in range(30):
        v=(k+.22)/30-.5
        p1=[q((i/136-.5)*pi,v) for i in range(137)]
        path(p1,11 if k%6==0 else r(27,61),2.81 if k%6==0 else .85)
        if k%6==0:
            path([add(t,(0,-2.71)) for t in p1],93,1.29)
        elif k%4==0:
            for j in range(52):
                u=(j/52-.5)*pi
                line(q(u,v),q(u+.023,v),r(4,27) if rand(0,14) else r(94,171),3.53)
    for k in range(34):
        a=(k/34-.5)*pi
        for j in range(4):
            v=-.417+j*.195
            if rand(0,5)>2:
                pin(q(a,v),r(1.5,5.1))


def hive(x,y,w,h,broken=False):
    def q(a,t):
        return x+w*sin(a)*cos(t),y-h*sin(t)+w*.13*cos(a)*cos(t)
    for j in range(29):
        t=pi*.5*j/29
        t1=t+pi*.5/29
        for i in range(48):
            a=(i/48-.5)*pi
            b=a+pi/48
            if broken and i>21 and j>16 and i+j>r(47,59):
                continue
            g=19+81*max(0,.85*sin(t)-.64*sin(a))+r(-16,12)
            poly([q(a,t),q(a,t1),q(b,t1),q(b,t)],g,12,.51)
        path([q((k/48-.5)*pi,t) for k in range(49)],54 if j%4 else 108,.65)
    for i in range(17):
        a=(i/16-.5)*pi
        path([q(a,pi*.5*k/31) for k in range(32)],23,2.1)
        path([q(a+.009,pi*.5*k/31) for k in range(32)],91,1)


def leg(a,b,c,near):
    tone=0 if near else 21
    gauge=r(35,49) if near else r(19,28)
    dist=unit(sub(c,b))
    normal=(-dist[1],dist[0])
    # Pairs of split pressure cylinders and thin, slack hydraulic lines.
    for k in [-1,1]:
        u=add(b,mul(normal,k*gauge*.47))
        v=add(mid(b,c,.82),mul(normal,k*gauge*.29))
        beam(u,v,gauge*.28,gauge*.19,tone,True)
        beam(v,add(c,mul(normal,k*4)),gauge*.145,4,tone)
        wire(u,v,r(25,71),tone+9,r(.9,2.71))
    beam(a,b,gauge*1.12,gauge*.7,tone,True)
    beam(b,c,gauge*.882,gauge*.231,tone,True)
    beam(mid(b,c,.03),mid(b,c,.48),gauge*.931,gauge*.711,tone-7,True)
    for t in [.14,.278,.676,.79]:
        u=mid(a,b,t)
        pin(u,gauge*.076,36)
    pin(a,gauge*.758,38)
    pin(b,gauge*.616,39)
    pin(add(c,(0,-7)),gauge*.37,29)
    beam(add(c,(-17,-1)),add(c,(18,-1)),8,13,tone)
    surf_rings(*c,r(41,87))


def wanderer_city():
    tundra()
    layer()
    # Rear walking assemblies and the steel foundation above them.
    for a,b,c in [((893,461),(744,494),(611,677)),((1101,471),(931,529),(832,687)),
                  ((1392,467),(1513,493),(1562,681)),((1426,406),(1661,436),(1752,669))]:
        leg(a,b,c,False)
    for k in range(38):
        u=r(897,1433)
        v=r(472,555)
        block(u,v-74,r(13,53),r(53,111),r(18,41),36,1,False)
        line((u,v),(u+r(-4,4),v+r(12,85)),9,r(.79,1.71))
    truss((823,484),(1499,476),42,31,3.9)
    truss((938,539),(1460,526),17,32,2.21)
    # Broken district on the deck. Needles, observatories, construction cranes.
    for k in range(32):
        x=r(886,1463)
        v=r(171,234)+.254*abs(x-1158)
        block(x,v,r(18,76),366-v,r(29,94),91,2)
    for u,v,w in [(956,193,43),(1042,158,47),(1127,101,52),(1264,173,49),(1343,201,57)]:
        viaduct_ruin(u,328,w,328-v,r(41,95))
    for x,y,s in [(891,192,1),(1190,84,-1),(1387,164,1)]:
        truss((x,318),(x-3,y),11,16,1.26)
        truss((x-35*s,y+22),(x+119*s,y+11),9,12,1.14)
        line((x,y-21),(x+115*s,y+7),21,.97)
        line((x-31*s,y+17),(x-2,y-20),14,1)
        for i in range(2):
            line((x+113*s+i*4,y+14),(x+113*s+i*4,y+111),28,.94)
    for k in range(12):
        wire((890,195+r(2,55)),(1191,r(88,143)),r(40,157),r(13,39),r(.48,1.72),9)
        wire((1190,r(117,158)),(1381,r(186,248)),r(31,101),r(16,48),r(.47,1.14))
    ribbed_core(1163,395,397,229)
    hive(988,302,163,96)
    hive(1263,281,144,128,True)
    # The starboard housing remains open, exposing its triangular ribs.
    truss((782,370),(1512,343),22,41,2.4)
    truss((783,413),(1519,389),19,37,2.1)
    for j in range(53):
        x=802+13*j
        v=315-.031*(x-832)
        if j%7:
            block(x,v,11,r(17,37),r(19,76),47,1,True)
    for i in range(4):
        a=(860+i*186,323-i*7)
        b=(a[0],495-i*8)
        beam(a,b,14,21,-5,True)
    for a,b,c in [((839,424),(709,487),(692,714)),((1022,448),(919,507),(866,750)),
                  ((1226,440),(1272,538),(1357,756)),((1432,422),(1554,476),(1647,717))]:
        leg(a,b,c,True)
    for j in range(9):
        x=954+j*51
        u=(x,396-j*1.4)
        v=(x+87,400-j*1.4)
        wire(u,v,r(18,62),17,1.1,8)
    reflect(763,1.19,.88,1.53)
    for x,y in [(692,714),(866,750),(1357,756),(1647,717)]:
        surf_rings(x,y,123,125)
        for _ in range(35):
            u=x+r(-21,21)
            v=y+r(11,144)
            line((u,v),(u+r(-17,19),v+1),r(21,87),r(.44,2.11))
    p.save(1)
    layer()
    broken_shore(445,797)
    p.traveler(451,799,174,'post')
    for u in [68,132,238]:
        beam((u,877),(u-26,624+r(-71,15)),r(11,22),7,-4,True)
    wire((42,588),(207,613),68,9,2,7)
    p.save(2)


def funnel(x,bottom,rad,height,stories,gray,parity=1):
    """Oblique sections through a habitable inverted cooling tower."""
    def radius(t):
        return rad*(.118+.882*t**1.54)
    def pos(t,angle,extent=1,dz=0):
        a=radius(t)*extent
        y=bottom-height*t
        return x+a*sin(angle), y+parity*(dz+a*cos(angle)*(.04+.164*t))
    def arc(t,m,c,w,dz=0):
        path([pos(t,(k/130-.5)*pi,m,dz) for k in range(131)],c,w)
    for i in range(stories-1,-1,-1):
        t=i/stories
        f=(i+1)/stories
        g=gray+16+12*cos(t*4)
        ri=radius(t)
        thick=height/stories
        # Undersides are visible from below. Scalloped rings support each block.
        n=max(18,int(ri*.24))
        if i==stories-1:
            ellipse(x,bottom-height,rad*1.076,rad*.209,g-28,g-38,1)
        for k in range(n):
            a=(k/n-.5)*pi
            b=((k+1)/n-.5)*pi
            top=f-.009
            light=(.13+.75*max(0,-sin(a)))*73
            panel=g+light+r(-21,27)
            corners=[pos(t,a),pos(t,b),pos(top,b),pos(top,a)]
            poly(corners,panel,g-21,.57)
            if rand(0,18):
                slotted=panel*.27 if rand(0,17) else r(154,194)
                poly([pos(mix(t,f,v),mix(a,b,u)) for u,v in
                      [(.09,.13),(.86,.13),(.86,.81),(.09,.81)]],slotted)
            if k%6==0:
                line(pos(t,a),pos(top,a),panel+21,1.56)
            for _ in range(2):
                q=r(a,b)
                line(pos(t,q),pos(mix(t,top,r(.12,.86)),q),panel-24,.71)
        arc(t,1.09,g-29,thick*.27)
        arc(t,1.104,g+92,2.14,thick*-.09)
        arc(t,1.07,g+26,.81,thick*.088)
        if i%3==1:
            for j in range(26):
                a=(j/26-.5)*pi
                line(pos(t,a,1.07),pos(f,a,.96),g-29,1.64)
    # Cracked crown, stranded gantries and an open central aperture.
    ry=rad*.201
    ellipse(x,bottom-height,rad*1.082,ry*1.1,gray-23,gray+22,2)
    for k in range(28):
        s=1.08-k*.024
        ellipse(x,bottom-height,rad*s,ry*s,None,gray+r(-41,44),r(.32,1.94))
    for i in range(52):
        t=pi*i/26
        line((x+rad*.51*cos(t),bottom-height+ry*.51*sin(t)),
             (x+rad*1.073*cos(t),bottom-height+ry*1.073*sin(t)),gray+12,.81)
    ellipse(x,bottom-height,rad*.43,ry*.43,gray*.19,gray+59,1)
    for s in [-1,1]:
        for k in range(4):
            pts=[pos(i/60,s*(.65+.07*k),1.122) for i in range(61)]
            path(pts,gray-29,2)
            if k==0:
                path([add(q,(1.7,0)) for q in pts],gray+91,.96)
    for k in range(35):
        t=r(-1.42,1.47)
        u,v=pos(1,t)
        l=rad*r(.016,.19)
        line((u,v),(u,v-l),gray-26,r(.38,2.19))
        if rand(0,4)==0:
            block(u,v-l,rad*.025,l,gray-6,41,1)
    for _ in range(9):
        t=r(-1.28,1.34)
        z=r(.44,.98)
        u,v=pos(z,t,1.073)
        wire((u,v),(u+r(-16,11),v+r(40,135)),8,gray-21,r(.49,1.23))
    for k in range(6):
        t=k*.26-.72
        a=pos(.412,t,1.16)
        b=pos(.038,t,1.12)
        line(a,b,gray-14,1.42)


def grid(y,sign,weight,limit):
    """Orthographic upper trusses give way to receding, torn roof squares."""
    vanish=(1001,492)
    def at(u,v):
        depth=1/(1+.21*v)
        return 1000+(u-7)*344*depth,492+(y-492)*depth
    for j in range(limit-1,-1,-1):
        for i in range(14):
            a,b,c,d=at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)
            if max(a[0],b[0],c[0],d[0])<0 or min(a[0],b[0],c[0],d[0])>W:
                continue
            if 4<i<10 and j>=2:
                continue
            if rand(0,18)<5:
                continue
            q=weight/(1+.18*j)
            truss(a,b,13*q,11,max(.47,q*1.53),18)
            truss(a,d,8*q,5,max(.38,q*.78),21)
            if rand(0,6)<2:
                poly([a,b,c,d],r(17,52),9,1.21)
                for k in range(21):
                    line(mid(a,b,k/21),mid(d,c,k/21),r(14,71),.73)
            line(a,c,21,.64*q)
            if rand(0,5)==0:
                line(b,d,15,1.1*q)
            if rand(0,5)==0:
                wire(a,b,sign*r(29,89)*q,19,.87,6)
            if rand(0,5)==0:
                tip=add(a,(0,sign*r(11,120)*q))
                line(a,tip,14,q)
                lozenge(*tip,3*q,7*q,32,64,.61)


def cones():
    h=623
    # A nearly featureless mirror sea, broken by the bruised light of the axis.
    light=np.exp(-((X-921)/542)**2)
    axis=np.exp(-((Y-496)/306)**2)
    background(23+axis*(76+111*light)+11*p.clouds+8*p.fog)
    stars(123,335)
    for k in range(27):
        x=r(-41,2033)
        y=r(424,608)
        p.spire(x,y,r(7,34),634-y,117,1)
    veil(.28+.52*axis+.087*p.fog,214)
    plumes(915,261,211,303,193)
    # A suspended city, inverted and offset from the three on the water.
    sheet=p.page
    layer()
    funnel(1049,772,214,524,16,65)
    funnel(119,775,177,437,13,63)
    funnel(1872,754,141,379,14,77)
    sky=ImageOps.flip(p.page)
    sheet.paste(sky,(0,-261*S),sky.getchannel('A'))
    p.use(sheet)
    veil(clip(.14+.38*axis+.15*p.fog),197)
    sea(h,970,179,42,823,1381)
    veil(clip((Y-838)/225)*.71,7)
    p.save(0)
    layer()
    funnel(923,614,153,178,12,85)
    funnel(492,626,281,341,16,47)
    funnel(1494,639,365,417,18,33)
    for j in range(4):
        wire((608,288+j*7),(1347,206+j*7),79+17*j,25,r(.45,1.48),12)
        wire((690,331+j*11),(936,441+j*5),63+j*7,27,r(.5,1.66))
        wire((1011,426+j*4),(1345,342+j*6),63+j*7,32,r(.5,1.26))
    for q in [(492,625,129),(923,614,93),(1494,639,146)]:
        surf_rings(*q,103)
    reflect(640,1.08,.89,.61)
    p.save(1)
    layer()
    grid(-92,1,1.62,5)
    for j in range(7):
        a=(r(-201,82),r(-102,57))
        b=(r(339,571),r(22,114))
        c=(r(1512,1678),r(9,61))
        wire(a,b,r(23,286),16,r(.73,2.26),11)
        wire(c,(2037,r(94,134)),r(91,219),11,r(.78,2.64),7)
    for x in (123,1886):
        truss((x,-42),(x,1068),31,28,4)
        truss((x-33,-4),(x-19,1057),13,37,2)
        for _ in range(7):
            u=x+r(-65,42)
            line((u,-2),(u+r(-14,7),r(421,959)),16,r(.57,1.58))
    truss((-49,967),(2071,967),47,63,3.48)
    for k in range(28):
        a=(r(4,2010),r(926,999))
        beam(a,add(a,(r(-53,47),-r(13,83))),r(1,7),shade=-19)
    p.save(2)


def fire(x,y,w,h,heat):
    """Luminous brush strokes follow the updraft, tapering to a white incision."""
    a,b=r(-1.52,1.33)*w,r(-1.42,1.87)*w
    d=r(-1.61,1.92)*w
    for k in range(38):
        t=k/37
        v=t*2-1
        pts=cubic((x+v*w,y),(x+v*w*.61+a,y-h*.32),
                  (x-v*w*.12+b,y-h*.63),(x+d,y-h*(1-.14*v*v)))
        c=heat*(1-.76*abs(v)**1.42)+r(-8,21)
        stroke(pts,c,max(.91,w*.31),.01)
    for k in range(14):
        q=r(.09,.91)
        t=r(-.76,.76)
        stroke(cubic((x+t*w,y),(x+a+t*w*.77,y-h*.26*q),
                    (x+b+t*w*.32,y-h*.5*q),(x+d*t,y-h*q)),heat+r(-49,11),r(.33,1.38))


def rimstone(x,y,shadow):
    # A slice of the same geological age, cut by two impossible horizons.
    points=[(-61,873),(125,816),(263,799),(364,771),(419,768),(491,777),
            (538,746),(597,741),(642,745),(713,767),(757,759),(796,777)]
    offset=(x-650,y-746)
    ridge=serrate([add(p0,offset) for p0 in points],3,9)
    boundary=ridge+[(x+43,y+69),(x-41,y+86),(x-152,y+243),(x-201,y+419),(-89,y+484)]
    poly(boundary,shadow,8,2)
    mask=Image.new('L',PAPER)
    ImageDraw.Draw(mask).polygon([pt(a) for a in boundary],255)
    sheet=p.page
    layer(shadow)
    p.detail('04-31',[(572,486),(854,456),(850,941),(558,942),(520,728)],
             (x-573,y-69),(762,562),7,86,False,False,3)
    for k in range(93):
        u=x+r(-629,93)
        v=y+r(-4,115)
        l=r(23,157)
        bowed((u-l,v+8),(u+9,v),(0,-4),r(13,107),r(.47,4.41))
    sheet.paste(p.page,(0,0),mask)
    p.use(sheet)
    path(ridge,153,1.52)
    for k in range(13):
        u=x+r(-551,-182)
        v=y+r(21,91)
        block(u,v,r(12,59),r(38,171),r(24,50),54,2,True)
    for k in range(46):
        a=(x+r(-643,84),y+r(13,128))
        line(a,add(a,(r(-33,32),r(-81,11))),12,r(.88,3.46))
    # Wind-sheared remains of a forest over the weathered concrete.
    p.tree(x-403,y+48,156,-1.19,22,6)
    p.tree(x-243,y+48,63,-1.31,9.7,5)
    p.traveler(x,y+3,133,'staff')
    for _ in range(101):
        u=x+r(-177,71)
        v=y+r(0,17)
        bowed((u-27,v),(u+5,v+1),(1,-7),r(25,137),r(.39,1.73))


def depths():
    x,y=1000,430
    d=np.hypot(X-x,Y-y)
    theta=np.arctan2(Y-y,X-x)
    corona=np.exp(-((d-145)/173)**2)
    flare=np.exp(-((X-1000)/291)**2-((Y-683)/122)**2)
    twilight=np.exp(-((Y-489)/245)**2)
    rays=np.cos(theta*229)+.55*np.sin(theta*413)
    background(15+123*corona+34*rays*corona+93*twilight+12*p.clouds+7*p.fog)
    p.thunder(-189,-123,929,784,7,138,0)
    p.cloudbank(1213,-153,854,919,9,143,3)
    veil(.47*twilight+.09*p.fog,177)
    stars(297,363)
    # The sea surface is seen from both sides.
    sea(439,975,149,27,623,1407)
    veil(clip((Y-471)/174)*.94,16+133*flare+29*corona+11*p.clouds+8*p.fog)
    for _ in range(1208):
        t=r(-pi,pi)
        q=r(142,184)
        l=q+r(9,296)
        c=r(68,239)
        if sin(t)>.048:
            c*=.69
        bowed((x+q*cos(t),y+q*sin(t)),(x+l*cos(t),y+l*sin(t)),(0,0),c,r(.41,1.37))
    for radius,color,width in [(178,174,1.3),(162,213,1.13),(144,242,2),(141,235,1.2)]:
        ellipse(x,y,radius,radius,None,color,width)
    ellipse(x,y,139,139,6,225,1.79)
    for _ in range(91):
        v=r(439,578)
        half=sqrt(max(0,139**2-(v-y)**2))
        u=r(x-half,x+half)
        l=r(2,31)
        bowed((u,v),(u+l,v+r(-.42,.42)),(0,0),r(8,72),r(.31,1.12))
    for _ in range(208):
        u=r(648,1321)
        v=441+r(-4,6)
        line((u,v),(u+r(4,79),v),r(87,246),r(.41,1.26))
    # Refracted rays under the black sun and submerged ranks of empty windows.
    for side in (-1,1):
        for k in range(17):
            u=x+side*(k*42+322)
            v=746+r(-65,67)
            p.spire(u,v,r(18,64),1174-v,r(18,47),2)
        for k in range(107):
            u=x+side*r(121,674)
            v=447+r(0,139)
            bowed((u,v),(u+side*r(91,292),r(771,1132)),(0,0),r(31,105),r(.44,1.49))
    veil(clip((Y-445)/337)*.53,18+173*flare+9*p.fog)
    for k in range(253):
        u=r(804,1191)
        v=r(557,832)
        q=r(.31,4.6)
        ellipse(u,v,q,q*r(.83,1.4),None,r(83,193),.81)
    for _ in range(46):
        u=r(-1,1)
        fire(x+u*183,r(757,795),r(5,24),r(45,197)*(1-.57*abs(u)),r(98,209))
    for k in range(19):
        u=r(-1,1)
        fire(x+139*u,r(748,789),r(3,12),r(54,128),r(201,253))
    veil(.31*flare,243)
    for k in range(719):
        u=r(744,1224)
        v=r(779,982)
        f=exp(-((u-995)/164)**2-((v-716)/129)**2)
        bowed((u,v),(u+r(3,82),v+1),(8,-1),r(21,193)*f,r(.61,1.83))
    veil(clip((Y-773)/233)*.84,6)
    p.save(0)
    layer()
    rimstone(651,746,23)
    p.use(p.page.transpose(Image.Transpose.ROTATE_180))
    p.save(1)
    layer()
    rimstone(651,746,18)
    p.save(2)


def render(n):
    global r, rand, X, Y
    p.prepare(n-24)
    p.number=n
    r, rand = p.rr, p.ri
    X, Y = p.X, p.Y
    (wanderer_city, cones, depths)[n-30]()
    scene=Image.open(p.OUT/f'plate-{n}-0.webp').convert('RGBA')
    for i in (1,2):
        plane=Image.open(p.OUT/f'plate-{n}-{i}.webp')
        assert plane.size==scene.size==p.SIZE
        assert plane.mode=='RGBA' and plane.getchannel('A').getextrema()==(0,255)
        scene.alpha_composite(plane)
    scene.resize((1400,700),LANCZOS).save(p.PROOFS/f'undertow-{n}.png')


if __name__=='__main__':
    tasks = [int(a) for a in sys.argv[1:] if not a.startswith('-')] or [30,31,32]
    if not set(tasks)<=set((30,31,32)):
        raise SystemExit('Choose plate 30, 31 or 32')
    p.PROOFS.mkdir(parents=True,exist_ok=True)
    p.OUT.mkdir(parents=True,exist_ok=True)
    for name in ('16-32','21-28','04-31'):
        p.scan_path(name)
    if len(tasks)==1:
        render(tasks[0])
    else:
        with ProcessPoolExecutor(min(len(tasks),3)) as pool:
            list(pool.map(render,tasks))

