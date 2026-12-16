"""Two single impressions for the station and the drowned harbour.

    python art/remains.py [36 37] [--draft]

The coordinates and cutting ground are shared with plates.py. Only the
sky uses the two public-domain banks of cloud documented in licenses/Art.md.
--draft keeps both WebP and reduced proofs in build/remains.
"""
from math import cos, sin, pi, exp, hypot, sqrt
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

import plates as p
import undertow as u
from plates import (W, H, PAPER, S, clip, line, path, poly, ellipse, add, sub,
                    mix, mid, mul, unit, cubic, bowed, stroke, wire, veil,
                    serrate, lozenge, block, face, spire)
from undertow import beam, truss, pin, surf_rings


def glow(x, y, w, h, strength, tone=247):
    veil(strength*np.exp(-((X-x)/w)**2-((Y-y)/h)**2), tone)


def atmosphere(x, y, broad, high):
    d = ((X-x)/broad)**2+((Y-y)/high)**2
    halo = np.exp(-d)
    skew = p.clouds + .31*p.fog - 1.15*halo
    value = (48+189*halo + 7*p.fog - 16*skew - 30*clip(skew*1.3)
             + 27*np.exp(-((skew-.13)/.2)**2))
    u.background(value)
    p.thunder(-226, -216, 1096, 1033, 12, 172, 0)
    p.cloudbank(1316, -214, 882, 1040, 7, 171, 3)
    veil(.48*halo+.1*clip(p.fog), 218)


def iron(a, b, w, c, end=None, bolts=0):
    """Tapered flanges with a dark web and one burnished edge."""
    dx, dy = unit(sub(b, a))
    if end is None:
        end = w

    def q(t, v):
        return add(mid(a, b, t), mul((-dy, dx), mix(w, end, t)*v))

    if w < 2.5:
        line(a, b, c, w)
        return
    poly([q(0,-.5), q(1,-.5), q(1,.5), q(0,.5)], c-7, c-21, .81)
    for v, g, k in [(-.42, 75, .09), (-.22, -23, .13), (.26, 29, .08), (.41, -13, .09)]:
        poly([q(0,v), q(1,v), q(1,v+k), q(0,v+k)], c+g)
    if w >= 9:
        for _ in range(int(2*w)):
            t, v = r(0,.91), r(-.36,.4)
            line(q(t,v), q(min(1,t+r(.04,.29)),v), c+r(-38,36), r(.24,.88))
    for j in range(bolts):
        t = (j+.5)/bolts
        s = min(2.7, mix(w,end,t)*.101)
        ellipse(*q(t,.06), s, s, c-29)
        ellipse(*q(t,.02), s*.62, s*.49, c+101)


def arc(cx, cy, rx, ry, a, b, n=50):
    return [(cx+rx*cos(mix(a,b,j/n)), cy+ry*sin(mix(a,b,j/n))) for j in range(n+1)]


# The Overhead Line -----------------------------------------------------------

VX, VY = 1090, 637


def project(x, y, t):
    return VX+t*(x-VX), VY+t*(y-VY)


def lattice():
    """Successive transverse rows of box trusses, partly glazed from below."""
    def scale(z):
        return 1/(1+.402*z)

    def roof(i, j, h=0):
        t = scale(j)
        return VX+(i-.29)*409*t, VY+(-697+h)*t

    for j in range(12,-1,-1):
        s, f = scale(j), scale(j+1)
        g = 12+114*(1-s)**3
        for i in range(-13,14):
            a,b,c,d = roof(i,j), roof(i+1,j), roof(i+1,j+1), roof(i,j+1)
            if max(b[0],c[0]) < -30 or min(a[0],d[0]) > 2030:
                continue
            # The open panels are staggered. Leave a shaft over the last
            # passenger rather than covering the vanishing point uniformly.
            open_cell = (i,j) in {(-1,2),(0,1),(0,2),(-1,3),(0,3),(0,4)}
            if not open_cell and ri(0,9)<6:
                def pane(x, y, h=0):
                    return roof(i+.04+x*.92, j+.08+y*.84, 11+h)
                shade = g+r(11,67)+(j>=3)*42
                n = max(3, int(11*s))
                for k in range(n):
                    u0,u1 = k/n,(k+1)/n
                    v = r(-24,24)
                    poly([pane(u0,0),pane(u1,0),pane(u1,1),pane(u0,1)],
                         shade+v,shade-41,.84)
                    line(pane(u0,0),pane(u0,1),shade+47,.64)
                    for _ in range(int(26*s)):
                        x, y = r(u0,u1), r(0,.87)
                        line(pane(x,y),pane(x,min(1,y+r(.07,.55))),
                             shade+v+r(-51,32),r(.47,1.57))
                for k in [0,1]:
                    iron(pane(k,0),pane(k,1),7*s,g+6,6*f)
                    iron(pane(0,k),pane(1,k),8*s,g+15)
                if ri(0,2) == 0:
                    for t in [.3,.7]:
                        line(pane(0,t),pane(1,t),g+4,3*s)
            else:
                if not open_cell or j == 2:
                    line(a, c, g+14, 1.43*s)
                    line(b, d, g+14, 1.18*s)
            # The lower chords of the girder carry the inspection catwalk.
            for xx in [0,.05]:
                h = 49 if not xx else 28
                aa,dd = roof(i+xx,j,h),roof(i+xx,j+1,h)
                n = max(3,int(7*s))
                for k in range(n):
                    v,y = k/n,(k+1)/n
                    line(mid(a,d,v), mid(aa,dd,y),g+3,3*s)
                    line(mid(aa,dd,v),mid(a,d,y),g+9,1.44*s)
                    line(mid(a,d,v),mid(aa,dd,v),g+12,2*s)
                iron(aa,dd,7.2*s,g+4,7*f)
            iron(a,d,9*s,g+9,9*f,6 if j<2 else 0)
            truss(roof(i,j,22),roof(i+1,j,22),39*s,11,3.6*s,g)
            iron(roof(i,j,44),roof(i+1,j,44),10*s,g+9,bolts=17 if j<3 else 0)
            if ri(0,3)==0 and (i!=0 or j>5):
                wire(roof(i,j,44),roof(i+1,j,44),r(16,78)*s,g+5,2*s,6)
            if j < 6 and ri(0,2)==0:
                x,y = roof(i,j,45)
                for _ in range(ri(2,6)):
                    l = r(15,165)*s
                    line((x,y),(x,y+l),g+7,r(.71,2)*s)
                    if ri(0,2)==0:
                        lozenge(x,y+l,4*s,13*s,g+17,g+119,.62)
                    x += r(3,12)*s
        if j in (9,5,3,1):
            veil(clip((544-Y)/127)*(.13+.25*f+.06*p.fog), 184)


def carriage():
    """A train hung upside down on one of the radial lines."""
    def q(t, h, x=0):
        return project(1738+x, 92+h, t)

    for u0 in (5,33,132,169):
        iron(q(1.42,-7,u0), q(.091,-7,u0), 18,21,1.15,31)
    for j in range(33):
        v = 1/(.715+j*.165)
        iron(q(v,-16,-25),q(v,-16,196),8*v,22)
    # Each carriage has its own pairs of wheels, spring packs and recessed
    # windows. The diminishing intervals are equal in the railway's space.
    for j in range(6,-1,-1):
        def t(x):
            return 1/(1+(j+x)*.736)

        def at(x, h):
            return q(t(x),h)

        def panel(x1,x2,h1,h2,c,e=None,w=1):
            poly([at(x1,h1),at(x2,h1),at(x2,h2),at(x1,h2)],c,e,w)

        s = t(0)
        gray = 23+j*8
        for k in [.054,.138,.85,.932]:
            f = t(k)
            x,y = at(k,16)
            for z,v in [(16,4),(14,123),(12,12),(7,52),(4,9),(2,132)]:
                ellipse(x,y,z*f*.68,z*f,v+j*6)
        for k in [.012,.813]:
            panel(k,k+.167,21,36,gray,gray-17,s)
            for m in range(4):
                h = 24+3*m
                line(at(k,h),at(k+.167,h),gray+57,1.14*s)
        panel(0,.978,37,184,gray+28,gray-25,2*s)
        for h,g in [(40,-11),(52,15),(63,-17),(78,36),(90,-21),(151,-12),(162,64),(171,-9)]:
            panel(0,.978,h,h+7,gray+g)
            line(at(0,h),at(.978,h),gray+109,1.3*s)
        for m in range(11):
            z = .021+m*.087
            panel(z,z+.008,43,178,gray-9)
            panel(z+.012,z+.076,78,147,gray-12,gray+82,.89*s)
            panel(z+.019,z+.07,82,142,r(55,214))
            panel(z+.019,z+.07,86,116,r(18,63))
            panel(z+.019,z+.07,119,137,r(87,216))
            panel(z+.038,z+.044,82,142,gray+4)
            if m in (0,10):
                panel(z+.012,z+.076,47,73,gray-1)
                line(at(z+.019,52),at(z+.019,170),gray+111,1.4*s)
        # Corrugated roof, viewed from beneath.
        for m in range(31):
            v = m/31
            u1 = 178*v
            h = 181+24*sin(pi*v)
            poly([q(t(0),h,u1),q(t(.978),h,u1),q(t(.978),h+2,u1+7),q(t(0),h+3,u1+7)],
                 gray+18*sin(2*pi*v)+r(-12,11))
        for m in range(21):
            x = t(m/21)
            path([q(x,181+24*sin(pi*k/24),178*k/24) for k in range(25)],gray-9,1.72*s)
        if j:
            continue
        # End of the last carriage, with an empty gangway and two tail lamps.
        def cab(x,y):
            return q(1,y,x)
        outline = [cab(0,34),cab(178,34),cab(178,181)]
        outline.extend(cab(178*k/43,181+25*sin(pi*k/43)) for k in range(43,-1,-1))
        poly(outline,47,6,3)
        for _ in range(230):
            x,y = r(1,175),r(40,159)
            line(cab(x,y),cab(x,y+r(6,32)),r(5,82),r(.34,1.51))
        for h,w,c in [(32,12,21),(31,1.7,146),(48,4,10),(86,3,19),(171,3,104)]:
            line(cab(-5,h),cab(184,h),c,w)
        for x in (12,121):
            face([cab(x,89),cab(x+43,89),cab(x+43,158),cab(x,158)],14,31,1)
            for h in (98,133):
                poly([cab(x+4,h),cab(x+39,h),cab(x+39,h+19),cab(x+4,h+19)],92,126,1.2)
            line(cab(x+21,96),cab(x+21,156),9,3)
            pin(cab(x+20,66),13)
            ellipse(*cab(x+20,66),7,7,244)
        for i in (0,5,9):
            poly([cab(59+i,41+i),cab(119-i,41+i),cab(119-i,179-i),cab(59+i,179-i)],
                 7,139-i*6,2)
        path(outline[2:],6,7)
        path([add(a,(0,-5)) for a in outline[2:]],126,1.9)
        for k in range(15):
            line(cab(61,64+7*k),cab(119,64+7*k),37,.82)


def railbed():
    """Ballast, chairs, rail heads and beds of old timber sleepers."""
    d = clip((Y-VY)/396)
    glare = np.exp(-((X-1125)/(119+412*d))**2)
    grain = p.noise((H,W),191,295,4,.82)
    veil(clip(Y-VY), 33+glare*109*(1-d)+17*grain+11*p.fog)
    for i in range(7600):
        x,v = r(-12,2011),r(.015,1.1)
        y = VY+390*v
        q = v*r(.6,7)
        lozenge(x,y,q,q*r(.3,.78),r(6,89),r(8,109),r(.3,.76))
    for x in (-813,-223,1228,1791,2334,2960):
        def at(u,t,h=0):
            return project(x+u,1028+h,t)
        for k in range(95,-1,-1):
            t = 1/(.818+k*.097)
            q = 1/(.818+(k+.37)*.097)
            c = r(24,62)+26*(1-t)
            w = r(216,240)
            poly([at(-w,t), at(w,t), at(w,q), at(-w,q)],c,c-23,.81)
            for v in range(3):
                f = mix(t,q,r(.1,.9))
                line(at(-w,f),at(w,f),c+r(-21,24),r(.33,1.4))
            line(at(-w,t),at(w,t),8,t*4.2)
            for s in (-129,129):
                a = at(s,t)
                line(add(a,(-42*t,0)),add(a,(42*t,0)),18,10*t)
                for dx in (-29,29):
                    ellipse(*add(a,(dx*t,-5*t)),4*t,3*t,88,7,1*t)
        for side in (-129,129):
            for dx,h,w,g in [(0,0,45,9),(0,-9,18,96),(0,-15,24,15),(2,-19,16,151),(7,-20,4,247)]:
                poly([at(side+dx-w/2,.019,h),at(side+dx-w/2,1.2,h),
                      at(side+dx+w/2,1.2,h),at(side+dx+w/2,.019,h)],g)
    # A turnout with a polished crossing nose.
    for u0 in (-125,125):
        a = project(1228+u0,1011,.18)
        b = project(1791+u0,1011,1.2)
        for z,c,w in [(7,9,14),(0,18,11),(-4,188,4.2)]:
            pts = cubic(a,project(1228+u0,1011,.3),project(1791+u0,1011,.74),b,80)
            stroke([add(pt,(0,z*i/80)) for i,pt in enumerate(pts)],c,w)
    for x in (-1144,2620):
        for j in range(10,-1,-1):
            s = 1/(.91+.354*j)
            line(project(x,942,s),project(x,998,s),12,s*38)
            iron(project(x,944,s),project(x,944,s*.75),s*21,43,s*15)
    # The illuminated platform narrows to a silver point.
    def at(x,t,h=0):
        return project(x,1000+h,t)
    a,b = -71,803
    face([at(b,.05),at(b,1.2),at(b,1.2,94),at(b,.05,94)],20,74,2)
    for dx, h, c, w in [(0,5,12,9),(4,12,128,4),(0,46,75,3),(0,56,8,16)]:
        iron(at(b+dx,1.2,h),at(b+dx,.05,h),w,c,.5)
    for j in range(78,-1,-1):
        f = 1/(.88+.158*j)
        g = 1/(.88+.158*(j+1))
        x0 = a
        while x0 < b:
            x1 = min(b, x0+r(120,320))
            c = 166-128*f+r(-21,16)
            poly([at(x0,f),at(x1,f),at(x1,g),at(x0,g)],c,c-68,1.23*f)
            line(at(x0,g),at(x1,g),c+59,max(.41,f*2.46))
            for _ in range(int(74*f)):
                t = r(g,f)
                x2 = r(x0,x1)
                line(at(x2,t),at(min(x1,x2+r(17,159)),t),c+r(-49,43),r(.36,1.21))
            if f>.34 and ri(0,2)==0:
                v = r(x0,x1)
                path(serrate([at(v,f),at(v+17,mix(f,g,.4)),at(v-7,g)],2,6),c-59,.89)
            x0 = x1
        if f>.11:
            for dx in (0,36):
                x = b-dx
                poly([at(x,f),at(x-22,f),at(x-22,g),at(x,g)],154-f*53,21,.61)
    for h,g,w in [(0,194,4),(4,8,5),(10,114,3),(24,7,11)]:
        line(at(b-2,1.11,h),at(b-2,.051,h),g,w)
    for _ in range(2300):
        t = r(.104,1.11)
        x = r(a+10,b-22)
        u0 = max(a,x-r(5,104))
        tone = 154-121*t+r(-63,78)
        line(at(u0,t),at(x,t),tone,r(.31,2)*t)
    veil(clip((Y-VY+12)/8)*np.exp(-d*6.81)*.93,227)
    glow(918,711,210,103,.69,231)
    veil(.44*clip((Y-813)/192+p.fog*.11),9)


def dial(x,y,rad):
    """An unnumbered station clock. One hand points back to the roof."""
    for f,g in [(1.17,17),(1.13,102),(1.11,11),(1.07,91),(1.04,16),(1,172),(.98,212)]:
        ellipse(x,y,f*rad,f*rad,g,9,1)
    for s in [.956,.786,.742,.314]:
        ellipse(x,y,rad*s,rad*s,None,71,.77)
    for k in range(60):
        a = k*pi/30
        d = (cos(a)*rad,sin(a)*rad)
        line(add((x,y),mul(d,.78 if k%5==0 else .869)),
             add((x,y),mul(d,.942)),16,3.6 if k%5==0 else 1.26)
        if k%5==0:
            ellipse(*add((x,y),mul(d,1.092)),2.3,2.3,219)
    for a,l in [(-1.47,.8),(.62,.61)]:
        def hand(v,w):
            return (x+rad*(v*cos(a)-w*sin(a)), y+rad*(v*sin(a)+w*cos(a)))
        poly([hand(-.19,0),hand(.27,-.025),hand(.45,-.055),hand(l,0),
              hand(.45,.055),hand(.27,.025)],8)
    pin((x,y),7)


def lamp(x,y,t,c):
    def q(v,w):
        return x+v*t,y+w*t
    for i in (-1,1):
        pts = cubic(q(0,65),q(0,-16),q(66*i,18),q(54*i,32))
        path(pts,c,3.78*t)
        path([add(p0,(0,-t*1.8)) for p0 in pts],c+107,t)
        path(cubic(q(0,68),q(10*i,32),q(35*i,51),q(42*i,20)),c,2*t)
        ellipse(*q(27*i,34),6*t,6*t,None,c,2*t)
        poly([q(54*i,28),q(28*i,47),q(80*i,47)],c)
        ellipse(*q(54*i,49),13*t,15*t,243,c,t)
        line(q(27*i,47),q(81*i,47),c,4*t)
        line(q(33*i,48),q(74*i,48),167,t)
    beam(q(0,393),q(0,23),14*t,7*t,c-31,True)
    iron(q(0,408),q(0,314),26*t,c+5,17*t,5)
    lozenge(x,y,5*t,18*t,c,c+46,1*t)


def station_house():
    # Wrought-iron platform roofs with arched knee braces, and two rows
    # of recessed doors below the upper galleries.
    for sign in (-1,1):
        x = -311 if sign<0 else 2637
        for j in range(21,-1,-1):
            t,v = 1/(.76+j*.448),1/(.76+(j+1)*.448)
            g = 16+79*(1-t)**2
            def q(dx,h,s=t):
                return project(x+dx*sign,h,s)
            if min(q(-240,0)[0],q(-240,0,v)[0])>2080 or max(q(-240,0)[0],q(-240,0,v)[0])<-80:
                continue
            face([q(368,280),q(368,280,v),q(368,997,v),q(368,997)],g+21,72,2,True)
            for dx in (0,78,117):
                iron(q(dx,480),q(dx,968),18*t,g+16,31*t,7)
            poly([q(384,454),q(384,454,v),q(-228,424,v),q(-228,424)],g-4)
            for h in [400,421,435]:
                iron(q(-228,h),q(-228,h,v),14*t,g+11,14*v)
            truss(q(-228,453),q(-228,453,v),27*t,11,2.5*t,g)
            for dx in (-209,-142,-72,55,184):
                line(q(dx,440),q(dx,440,v),g+48,t*1.1)
            truss(q(-225,447),q(388,471),34*t,17,3*t,g)
            for dx in (-203,132):
                a,b = q(0,617),q(dx,468)
                for h in (0,17,55):
                    pts = cubic(a,q(5,490+h),q(dx*.56,464+h),b)
                    path(pts,g,5*t)
                    path([add(pt,(0,-t*2)) for pt in pts],g+51,t)
            iron(q(0,480),q(0,971),21*t,g+4,32*t,9)
            for h in [475,514,548,862,881,962]:
                line(q(-22,h),q(22,h),g-14,6*t)
                line(q(-22,h-3),q(22,h-3),g+115,t*1.7)
            line(q(-180,974),q(-180,974,v),g,36*t)
            line(q(-180,956),q(-180,956,v),g+141,2*t)
    for j in range(8,-1,-1):
        t = 1/(1.3+j*.46)
        x,y = project(153,972,t)
        lamp(x,y-408*t,t,14+42*(1-t))
        x,y = project(2371,951,t)
        lamp(x,y-408*t,t,16+47*(1-t))
    # The clock hangs from an old counterweighted bracket.
    beam((68,905),(68,246),39,28,-14,True)
    truss((65,292),(450,292),29,14,3.1,17)
    iron((66,310),(471,310),11,19,bolts=17)
    iron((69,183),(446,286),10,34,bolts=16)
    for h in (0,29,38):
        path(cubic((72,441+h),(84,321+h),(171,314+h),(299,313)),15,7)
    for x in (385,428):
        p.chain((x,315),(x,376),7,20)
    wire((-28,123),(462,290),54,19,2.7,8)
    wire((-71,91),(744,432),89,16,1.8)
    for m in range(3):
        wire((467,311+5*m),(759,567),r(37,74),19,1.28)
    dial(407,447,74)


def passenger():
    """The last traveller, turning slightly towards the sound overhead."""
    x,y = 908,776
    # Evening light throws his shadow past the near edge of the platform.
    def shadow(a,b):
        return x+a*(1+b*.0019)-b*1.55,y+1.72*b
    def cast(q):
        poly(serrate([shadow(a,b) for a,b in q],.94,5),13)
    for dx in (-12,10):
        cast([(dx-7,53),(dx+7,53),(dx+4,7),(dx+12,0),(dx-6,0)])
    cast([(24,18),(66,18),(66,52),(42,54),(34,77),(16,88),(14,77),
          (29,68),(31,54),(22,56)])
    cast([(-49,32),(-14,37),(24,39),(21,91),(27,116),(9,144),
          (-12,151),(-25,126),(-32,91),(-28,68)])
    for _ in range(245):
        t = r(9,151)
        a = r(-41,37)
        u0,v0 = shadow(a,t)
        line((u0,v0),(u0+r(3,55),v0),r(3,65),r(.47,2.3))
    def at(a,b):
        return x+a,y-b
    def shape(coords,c=9,e=None,w=1):
        poly([at(*p0) for p0 in coords],c,e,w)
    def cut(coords,c,w=1):
        stroke(cubic(*[at(*p0) for p0 in coords]),c,w)
    for dx in (-12,10):
        shape([(dx-7,57),(dx+8,57),(dx+4,13),(dx+13,6),(dx+12,1),
               (dx-6,1),(dx-8,8),(dx-5,22)],11)
        for j in range(4):
            cut([(dx+2*j-5,44),(dx+2*j-2,12),(dx+2*j-7,8),(dx+4,6)],r(20,71),1.31)
    # Brass corners and two straps on the small leather case.
    shape([(28,51),(68,53),(68,21),(28,19)],23,5,2)
    shape([(21,56),(27,51),(27,19),(21,24)],67,9)
    shape([(21,56),(59,58),(68,53),(28,51)],94,4)
    for dx in (32,54):
        line(at(dx,54),at(dx,21),4,5)
        line(at(dx+2,54),at(dx+2,21),114,1.2)
        line(at(dx,52),at(dx-6,56),12,4)
        ellipse(*at(dx,42),2.5,2,18,123,1)
    path([at(32,57),at(32,63),at(45,64),at(45,58)],4,3)
    # A heavy wind-blown overcoat. The illuminated folds follow the hem.
    shape([(-11,129),(-26,119),(-31,92),(-28,70),(-48,32),(-27,39),
           (-11,35),(4,41),(27,40),(22,74),(23,108),(13,123),(9,128)],11,5,1.7)
    for j in range(27):
        v = j/26
        a = mix(-22,22,v)
        b = mix(-47,28,v)
        cut([(a*.66,125),(a*1.48,96),(a*.61,78),(b,36+6*sin(v*3.48))],
            26+43*sin(v*13.2)**4+r(-14,8),r(.51,1.49))
    shape([(13,121),(25,115),(28,99),(33,78),(39,71),(38,62),
           (30,60),(23,69),(16,75),(12,91)],17,8)
    cut([(19,118),(34,112),(22,81),(39,70)],137,2)
    cut([(24,109),(27,97),(21,85),(34,73)],57,1.8)
    line(at(27,69),at(36,75),81,1.5)
    ellipse(*at(36,64),5,6,13)
    shape([(-8,127),(-7,139),(-2,148),(8,145),(12,142),(15,140),
           (13,139),(14,135),(12,132),(7,131),(8,123)],23,4)
    ellipse(*at(-1,140),11,11,11)
    shape([(-14,145),(-11,156),(-3,159),(7,158),(12,149),(24,151),
           (24,149),(9,144),(-21,139),(-22,141)],11,5)
    line(at(-11,151),at(10,155),62,1.6)
    line(at(-12,145),at(21,150),126,1)
    cut([(-9,143),(-7,133),(-10,130),(-2,130)],114,1.7)
    cut([(-14,125),(-31,108),(-17,87),(-39,45)],155,1.58)
    cut([(-31,46),(-17,75),(-4,68),(-18,117)],83,2.1)
    for j in range(2):
        cut([(-11,129-j*3),(-39,119-j*4),(-61,143-j*16),(-106+j*12,111-j*19)],16,9-j*4)
    cut([(-12,127),(-39,120),(-61,143),(-104,111)],92,1.21)
    cut([(-20,117),(-15,134),(8,113),(14,129)],101,2)
    cut([(13,128),(2,124),(-8,123),(-16,129)],162,1.2)
    for _ in range(92):
        x0,y0 = x+r(-74,83),y+r(1,41)
        line((x0,y0),(x0+r(1,32),y0),r(13,93),r(.41,1.34))


def station():
    atmosphere(1031,481,783,539)
    p.district(lambda x:603-.163*abs(x-1050),103,37,124)
    veil(clip(.38+.26*p.fog+.44*np.exp(-((Y-573)/168)**2)),220)
    for x in [11,189,398,596,747,1522,1646,1782,1971]:
        y = 590-.346*abs(x-VX)+r(-116,73)
        spire(x,y,r(82,141),728-y,r(62,101),2)
    p.bridge((51,559),(2024,559),9,84,1,True)
    glow(1049,620,611,256,.91)
    lattice()
    for j in range(3):
        wire((-21,135+j*45),(823,395+j*2),r(75,132),31,1.8,6)
    glow(1016,452,366,161,.51)
    p.light(1042,344,-.27,.54)
    for j in range(7,-1,-1):
        t = 1/(1.36+j*.54)
        a,b = project(-380,371,t),project(2479,371,t)
        truss(a,b,t*28,65,2.5*t,54+61*(1-t))
        for x in (46,2136):
            truss(project(x,362,t),project(x,1004,t),24*t,14,t*3.1,55)
        for dx in (-242,645,1337,1815):
            wire(project(dx,382,t),project(dx,382,1/(1.9+j*.54)),24*t,61,1.56*t)
    glow(999,608,510,129,.84)
    railbed()
    station_house()
    glow(1060,643,274,127,.77)
    carriage()
    depth = np.exp(-((X-1114)/191)**2-((Y-587)/92)**2)
    veil(clip(1.21*depth+.28*depth*p.fog),239)
    # A second oblique fan of rays hangs in the steam above the tracks.
    dx,dy = X-1148,Y-179
    edge = np.arctan2(dx,dy)
    shaft = np.exp(-((edge+.466)/.29)**2)
    veil(shaft*clip(dy/129)*clip((713-Y)/187)*(.21+.1*np.sin(edge*33)
         +.047*np.sin(edge*68)+.022*np.cos(edge*132)+p.fog*.04),251)
    passenger()


# Port of Rebar --------------------------------------------------------------

def gear(cx,cy,rad,depth,teeth,arms,shade,phase,spool=False):
    """Two cast rims with a ruled wall inside each opening. The projection
    axis is almost parallel to the sea. Depth is the length of the axle
    visible beyond the front rim, in units of radius.
    """
    s = rad/476
    aspect = .806
    pitch = 2*pi/teeth

    def pos(t,d=1,z=0):
        return cx+rad*(aspect*d*cos(t)-depth*z), cy+rad*(d*sin(t)-.032*z)

    def ring(d, z, c, w, start=0, stop=2*pi):
        n = max(4,int(abs(stop-start)*rad*d/5))
        path([pos(mix(start,stop,k/n),d,z) for k in range(n+1)],shade+c,w*s)

    def part(a,b,d,f,z,c,edge=0):
        n = max(1,int(abs(b-a)*rad*f/11))
        pts = [pos(mix(a,b,k/n),d,z) for k in range(n+1)]
        pts.extend(pos(mix(a,b,k/n),f,z) for k in range(n,-1,-1))
        poly(pts,shade+c,shade+edge if edge else None,.91*s)

    def plane(a,b,e,f,c,count):
        # Chisel lines across the thickness of the casting.
        poly([a,b,f,e],c+shade,4+shade,.95*s)
        line(a,b,c+shade+49,1.55*s)
        for k in range(count):
            t = (k+r(.1,.9))/count
            u0 = mid(a,b,t)
            u1 = mid(e,f,t)
            line(u0,mid(u0,u1,r(.39,1)),c+shade+r(-53,37),s*r(.58,1.43))

    def tooth(k):
        t = k*pitch+phase
        return [(t+pitch*v,f) for v,f in [(-.5,1),(-.31,1),(-.245,1.02),
                (-.192,1.089),(-.139,1.104),(.139,1.104),(.192,1.089),
                (.245,1.02),(.31,1),(.5,1)]]

    def teeth_face(z,back):
        for k in range(teeth):
            t = k*pitch+phase
            outline = tooth(k)
            pts = [pos(a,d,z) for a,d in outline]
            c = 21+24*max(0,-cos(t+.43))+r(-6,11)+(14 if back else 0)
            poly(pts+[pos(t+.5*pitch,.932,z),pos(t-.5*pitch,.932,z)],
                 c+shade,shade+6,.79*s)
            if not back:
                path(pts,shade+123,1.14*s)
                line(pts[3],pts[4],shade+211,1.82*s)
                for _ in range(int(23*s)):
                    a = t+r(-.19,.19)*pitch
                    d = r(.96,1.06)
                    line(pos(a,d),pos(a,min(1.09,d+r(.002,.087))),
                         c+shade+r(-46,63),r(.51,1.75)*s)

    def spoke(t,z,back):
        # Tapered spokes fork into triangular knees at the rim.
        def at(d,w,extra=0):
            return add(pos(t,d,z+extra),(-rad*aspect*w*sin(t),rad*w*cos(t)))
        outline = [(.237,-.083),(.412,-.043),(.68,-.036),(.786,-.109),(.842,-.131),
                   (.843,.131),(.786,.109),(.68,.036),(.412,.043),(.237,.083)]
        if not back:
            for (d,w),(e,f) in zip(outline,outline[1:]+outline[:1]):
                c = 14+74*max(0,-sin(t)*(-1 if w<0 else 1))+r(-7,8)
                plane(at(d,w),at(e,f),at(d,w,.94),at(e,f,.94),c,round(39*s))
        pts = [at(d,w) for d,w in outline]
        poly(pts,shade+26+(17 if back else 0),shade+7,2*s)
        if back:
            return
        path(pts[:5],shade+121,2.1*s)
        path(pts[5:],shade+93,1.77*s)
        for w in [-1,1]:
            path([at(.279,.051*w),at(.431,.029*w),at(.704,.027*w),at(.81,.084*w)],shade+79,1.21*s)
            for k in range(6):
                pin(at(.43+.048*k,.019*w),2.23*s,shade+63)
            iron(at(.641,0),at(.827,.153*w),6*s,shade+32,11*s,6)
        iron(at(.292,0),at(.792,0),14*s,shade+19,6*s,9)
        pin(at(.784,0),11*s,shade+33)
        for d in (.364,.405,.675,.711):
            line(at(d,-.04),at(d,.04),shade+7,4*s)
            line(at(d+.004,-.04),at(d+.004,.04),shade+103,1.4*s)

    def disk(d,z,g):
        ellipse(*pos(0,0,z),rad*d*aspect,rad*d,g+shade,shade+6,s*2)

    def axle(z):
        disk(.321,z,22)
        for k in range(66):
            d = r(.233,.32)
            a = r(0,6.28)
            ring(d,z,r(6,99),r(.56,1.71),a,a+r(.15,1.7))
        for d,g,w in [(.321,9,5),(.317,147,1.47),(.306,97,2),(.296,5,4),(.245,13,7),
                      (.241,81,1.84),(.231,6,7),(.221,84,2)]:
            ring(d,z,g,w)
        for i in range(36):
            a = i*pi/18+phase
            pin(pos(a,.273,z),8*s,shade+74)
            line(pos(a+.07,.246,z),pos(a+.07,.294,z),shade+77,1.35*s)
        # A short spindle projects forward, ending in an empty central eye.
        for i in range(31):
            f = z-.27*i/30
            disk(.213,f,37+r(-14,22))
            ring(.211,f,7 if i%6 else 93,1.3,-1.54,1.53)
        for d,g,w in [(.217,13,6),(.201,119,4),(.193,21,8),(.172,105,2),
                      (.141,6,9),(.132,136,1.63),(.126,9,3),(.117,89,1.71)]:
            ring(d,f,g,w)
        disk(.116,f,6)
        for k in range(26):
            u0 = .096-.0024*k
            g = 12+31*(1+cos(.74*k))
            ring(u0,f,g,.89,.34*k,.34*k+2.64)
        ring(.109,f,117,1.7,-1.02,.15)
        ring(.091,f,67,1.1,.39,1.96)
        ring(.07,f,31,3.21)
        ring(.069,f,159,1.4,2.71,4.3)
        for i in range(17):
            a = phase+2*i*pi/17
            pin(pos(a,.158,f),s*6,shade+94)

    # Rear casting and wire rope coiled around the central barrel.
    teeth_face(1,True)
    part(0,2*pi,.79,.96,1,29)
    for k in range(arms):
        spoke(phase+2*pi*k/arms,1,True)
    if spool:
        for i in range(33):
            z = 1-i/32
            disk(.269,z,19)
            ring(.266,z,91,1.9,-pi*.5,pi*.5)
            ring(.26,z,213,1.21,-pi*.48,-pi*.31)
    # Inner reveal of the ring, caught on the side facing the light.
    for k in range(88):
        a,b = k*pi/44,(k+1)*pi/44
        if cos(a)<-.05:
            continue
        c = 19+69*max(0,sin(a+.49))
        plane(pos(a,.789),pos(b,.789),pos(a,.789,1),pos(b,.789,1),c,9)
    # The back edge of each tooth projects to the left. Only draw facets
    # whose outward normal faces us, from the far side towards the viewer.
    for k in range(teeth):
        outline = tooth(k)
        for (a,m),(b,n) in zip(outline,outline[1:]):
            u0,v0 = pos(a,m),pos(b,n)
            u1,v1 = pos(a,m,1),pos(b,n,1)
            dx,dy = unit(sub(v0,u0))
            if dy*depth-.032*dx < 0:
                l = max(0, -.62*dy+.83*dx)
                plane(u0,v0,u1,v1,21+104*l+r(-13,23),int(19*s))
    for k in range(arms):
        spoke(phase+2*pi*k/arms,0,False)
    teeth_face(0,False)
    for k in range(teeth):
        a,b = phase+(k-.5)*pitch,phase+(k+.5)*pitch
        c = 37+22*max(0,-cos(a))+r(-13,9)
        for d,e,v in [(.789,.846,8),(.846,.926,-19),(.926,.964,15)]:
            part(a,b,d,e,0,c+v,7)
        for j in range(int(45*s)):
            t = r(a,b)
            d = r(.791,.949)
            line(pos(t,d),pos(t,min(.959,d+r(.009,.076))),c+shade+r(-48,37),s*r(.3,1.34))
        for d in (.812,.944):
            for j in range(4):
                a0 = mix(a,b,(j+.5)/4)
                pin(pos(a0,d),s*3.2,shade+86)
        pin(pos((a+b)/2,.883),s*13,shade+17)
        for t in (.12,.88):
            line(pos(mix(a,b,t),.843),pos(mix(a,b,t),.921),shade+75,1.19*s)
    for d,g,w in [(.785,7,4),(.793,117,2),(.833,9,4),(.842,97,1.8),
                  (.916,6,5),(.925,115,2),(.956,6,5),(.963,171,1.81),(.982,7,2)]:
        ring(d,0,g,w)
    for _ in range(int(1102*s)):
        t,d = r(-pi,pi),r(.791,.983)
        ring(d,0,r(5,111),r(.43,1.41),t,t+r(.003,.133))
    axle(0)
    if spool:
        # Loose ropes and the narrow inspection stairs make the scale legible.
        for t in [2.58,2.994,3.38,.63,.396,5.91]:
            a = pos(t,.79)
            b = pos(t+.31,.79)
            wire(a,b,r(8,83),19,r(.81,2.1),7)
            wire(a,b,r(51,114),17,r(1.16,3.13))
        for k in range(51):
            t = r(pi*.91,pi*1.11)
            a = pos(t,1.01)
            if ri(0,3)==0:
                b = add(a,(r(-5,5),r(14,119)))
                line(a,b,12,r(.6,2.5))
        ring(1.027,0,12,2.1,2.692,4.18)
        ring(1.052,0,82,1.2,2.692,4.18)
        for k in range(62):
            a = mix(2.692,4.18,k/61)
            line(pos(a,.973),pos(a,1.057),15,1.46)


def immerse(sea,h,opacity=.57,reflection=.51):
    """Refract the walls separately from the image of the superstructure.
    Only the part of the impression below this particular quay is disturbed.
    """
    level = round(S*h)
    rows = PAPER[1]-level
    size = rows,PAPER[0]
    y,x = np.mgrid[:rows,:PAPER[0]].astype('f')
    wave = p.noise(size,33,179,4,.62)
    tide = p.noise(size,8,37,5,.61)
    v = y/rows
    edge = .5+wave*1.6+tide*2.7
    scene = np.asarray(p.page)
    water = np.asarray(sea.getchannel('L'))[level:].astype('f')
    for reflected in (True,False):
        if reflected:
            u0 = x+wave*(1.7+19*v)
            v0 = level-1.31*y+wave*(2.5+7*v)
            density = reflection*(1-v**.87)*clip(.93+.42*wave)
        else:
            u0 = x+wave*(.97+3.8*v)+tide*4
            v0 = level+2+1.26*y+2*wave
            density = opacity*np.exp(-v*1.78)*clip(.88+.19*tide)
        coords = (v0,u0)
        alpha = map_coordinates(scene[...,1],coords,order=1,mode='nearest')/255.
        tone = map_coordinates(scene[...,0],coords,order=1,mode='nearest')
        water = mix(water,13+.74*tone,alpha*density*clip(.31*y-edge+1))
    top = p.page.crop((0,0,PAPER[0],level))
    sea.paste(top,(0,0),top.getchannel('A'))
    sea.paste(p.field(water),(0,level))
    p.use(sea)


def crown(x,y,w,base,gray,spire_top):
    """Only the tops of the old bells and the roofs are above the flood."""
    def at(a,b):
        return x+a*w,y+b*w
    face([at(-.43,0),at(.24,-.01),at(.24,base),at(-.43,base)],gray+37,57,2)
    face([at(.24,-.01),at(.52,.08),at(.52,base),at(.24,base)],gray-7,53,2)
    for j in range(int(base//.79)):
        d = .3+j*.79
        for u0 in [-.299,-.09,.119,.393]:
            a,b = at(u0,d)
            v = (.067 if u0<.3 else .058)*w
            ellipse(a,b,v,w*.133,gray-27)
            poly([(a-v,b),(a+v,b),(a+v,b+w*.332),(a-v,b+w*.332)],gray-27)
            if ri(0,8)==0:
                ellipse(a,b,v*.67,w*.089,238)
            line((a-v,b),(a-v,b+w*.33),gray+98,1.13)
        for v,g in [(0,-18),(.029,96),(.072,13)]:
            line(at(-.48,d+.417+v),at(.58,d+.417+v),gray+g,1.73)
    for k in range(38):
        a,b = k*pi/38,(k+1)*pi/38
        height = 1.29 if spire_top else .73
        def pos(t,v):
            f = (1-v)**.87 if spire_top else sqrt(max(0,1-v*v))
            return at(.011+.54*f*cos(t),.052*sin(t)*f-height*v)
        pts = [pos(a,m/17) for m in range(18)]+[pos(b,m/17) for m in range(17,-1,-1)]
        g = gray-13+87*max(0,-cos(a+.52))+r(-19,14)
        poly(pts,g,g-22,.61)
    for j in (0,.045,.099):
        line(at(-.548,j),at(.563,j),gray-17+j*433,max(1,w*.037))
    iron(at(0,-height),at(0,-height-.37),w*.084,gray,1)
    ellipse(*at(0,-height),.054*w,.063*w,gray,gray+79,1.13)


def submerged_streets():
    sea = p.page
    p.layer()
    for k in range(23):
        x = r(508,1326)
        h = r(673,738)
        block(x,h,r(30,72),442,r(60,97),59,2,True)
    for q in [(652,664,41,9,56,True),(758,713,62,7,42,False),
              (819,671,36,9,61,True),(895,626,42,11,58,True),
              (1031,668,98,6,46,False),(1122,691,36,9,41,True),
              (1201,637,49,9,46,True)]:
        crown(*q)
    p.bridge((615,728),(1260,731),10,48,1,True)
    immerse(sea,701,.73,.39)
    for x in [654,807,899,1025,1198]:
        surf_rings(x,702,r(52,92),151)
    glow(820,697,216,41,.44,219)
    sea = p.page
    p.layer()
    p.bridge((730,813),(1454,759),6,39,1.47,True)
    crown(1142,745,81,5,25,True)
    crown(764,782,62,7,42,False)
    crown(1322,784,87,7,29,False)
    immerse(sea,771,.81,.28)
    for x,y in [(763,774),(1141,772),(1338,771)]:
        surf_rings(x,y,99,127)
    for _ in range(950):
        x,y = r(457,1621),r(690,962)
        light = 82+117*exp(-((x-876)/261)**2-((y-717)/122)**2)
        length = r(4,92)
        bowed((x,y),(x+length,y+r(-1.2,1.6)),(2,r(-1.8,1.3)),r(9,light),r(.31,1.66))


def crane(x,y,s,d,g):
    """A luffing harbour crane, counterweight house, cage ladder and empty hook."""
    def q(a,b):
        return x+a*s*d,y+b*s

    def girder(a,b,w,n,c=0):
        truss(q(*a),q(*b),w*s,n,max(.5,w*s*.1),g+c)

    def rod(a,b,w):
        iron(q(*a),q(*b),s*w,g+8,bolts=11 if w*s>8 else 0)

    def box(a,b,w,h,c):
        face([q(a,b),q(a+w,b),q(a+w,b+h),q(a,b+h)],c+g,71,2)
    for i in [-1,1]:
        girder((i*89,2),(i*25,-153),28,7)
        rod((i*67,-3),(-i*37,-142),9)
        rod((i*114,-6),(i*64,-6),14)
        pin(q(i*92,-11),12*s,g+51)
    for h in [-137,-157,-183]:
        rod((-67,h),(72,h),17)
    # Steel rollers and a slewing ring transfer the load to the legs.
    for i in range(13):
        xx = -42+i*7
        line(q(xx,-187),q(xx,-154),g+11+int(32*cos(.25*i)),7*s)
        line(q(xx+1,-187),q(xx+1,-154),g+64,1.6*s)
    rod((-54,-171),(58,-171),6)
    # The small ladder runs all the way to the inspection platform.
    for dx in (-6,8):
        line(q(dx,-1),q(dx,-203),g,2*s)
    for j in range(29):
        line(q(-7,-3-j*6),q(9,-3-j*6),g+33,1.95*s)
    for k in range(2):
        girder((-105,-213+k*14),(73,-213+k*14),25,9)
    for h in [-167,-222]:
        box(-111,h-34,69,35,18)
    girder((-76,-222),(-19,-368),22,8)
    girder((22,-224),(-19,-368),13,11)
    girder((51,-216),(366,-422),34,16)
    girder((65,-231),(378,-429),17,17,14)
    rod((45,-202),(383,-424),9.6)
    rod((41,-233),(370,-442),8)
    for a,b in [((-19,-368),(379,-438)),((-34,-358),(286,-389)),
                ((-113,-228),(-22,-373)),((-92,-214),(-19,-368))]:
        for k in range(3):
            line(q(a[0]+k*4,a[1]+k*3),q(b[0]+k*3,b[1]+k*3),g,1.81*s)
    box(-56,-283,107,63,38)
    box(-69,-289,126,9,-5)
    box(40,-273,51,69,19)
    for j in range(6):
        box(-46+18*j,-276,13,26,-14)
    for j in range(3):
        box(47+13*j,-269,9,32,112)
    pin(q(43,-211),23*s,g+72)
    pin(q(-18,-367),12*s,g+64)
    pin(q(375,-431),13*s,g+52)
    for dx in [363,369,378,382]:
        line(q(dx,-425),q(373+(dx-373)*.6,-257),g,1.34*s)
    pin(q(373,-255),10*s,g+45)
    rod((373,-249),(373,-238),6)
    path(cubic(q(373,-241),q(341,-223),q(389,-208),q(385,-238)),g,5.2*s)
    for y0 in (-209,-193):
        line(q(-144,y0),q(111,y0),g,2*s)
    for j in range(22):
        a = -142+j*12
        line(q(a,-211),q(a,-183),g,1.64*s)
    for j in range(3):
        wire(q(-68,-258),q(-124,-186),r(7,34)*s,g,1.6*s)
        wire(q(82,-228),q(201,-308),r(11,49)*s,g,1.87*s)


def snapped_span(a,b,scale,direction,gray,broken=True):
    """A box beam in two skins, ruptured concrete, curled reinforcing rods."""
    dx,dy = unit(sub(b,a))
    length = hypot(*sub(a,b))
    def q(t,v):
        return add(mid(a,b,t),mul((-dy,dx),scale*v*direction))
    def girder(u,v,h,w,c):
        iron(q(u,h),q(v,h),w*scale,gray+c,bolts=max(4,int((v-u)*length/14)))
    def railing(h,roof):
        n = max(4,int(length/scale/31))
        top = []
        for i in range(n+1):
            t = i/n
            damage = max(0,.93-abs(t-.82)*2.4) if broken else 0
            cap = q(t+r(-.14,.19)*damage,h-r(4,55)*damage)
            top.append(cap)
            iron(q(t,roof),cap,4.8*scale,gray+18)
            if i == 0 or (damage>.17 and ri(0,4)==0):
                continue
            for m in [1,.48]:
                line(mid(q(t,roof),cap,m),mid(q(t-1/n,roof),top[i-1],m),gray,2.2*scale)

    # Truncated metal tunnel below a crumbling double deck.
    truss(q(.005,66),q(.95,66),52*scale,int(length/48)+1,4.37*scale,gray)
    girder(-.01,.955,94,10,6)
    for j in range(3):
        x = .89+j*.032
        wire(q(.53,56+j*5),q(x,56),r(41,95)*scale,gray,r(1,3)*scale,9)
    side = [q(.002,0),q(.77,0),q(.89,1)]
    if broken:
        side += [q(.97,-5),q(.959,5),q(1.015,11),q(.947,17),q(.938,39),q(.893,46)]
    else:
        side += [q(1,0),q(1,43)]
    side += [q(.44,44),q(0,41)]
    side = serrate(side,2.61*scale,7)
    poly(side,gray+22,gray-7,2.1*scale)
    for k in range(int(length*1.36)):
        t,v = r(0,.948),r(0,31)
        if k%4 == 0:
            line(q(t,v),q(min(.952,t+r(.01,.14)),v),gray+r(-18,64),r(.36,1.42)*scale)
        else:
            line(q(t,v),q(t+r(.003,.009),min(42,v+r(3,38))),gray+r(-19,58),r(.56,2.23)*scale)
    for t in (.13,.32,.51,.68,.861):
        path(serrate([q(t,42),q(t+.021,29),q(t+.016,18),q(t+.041,0)],1.4,4),
             gray-11,scale*1.42)
    girder(0,.957,38,8,13)
    girder(0,.966,2,9,2)
    girder(0,.982,-9,5,54)
    railing(-49,-11)
    if not broken:
        return
    # The lower remains of the twisted truss and the ends of the bars curl
    # away from the break in fans. Bright incisions follow the bends.
    for h in [36,42,68,86]:
        t = r(.89,.96)
        iron(q(t,h),q(t+r(.07,.25),h+r(-59,81)),r(4,14)*scale,gray+14,2.7*scale,5)
    for k in range(43):
        t,h = r(.84,.95),r(-7,41)
        u0 = r(.1,.59)
        m = r(-1.2,.94)
        v = m*104
        pts = cubic(q(t,h),q(t+.116,h+r(-13,12)),
                    q(t+u0*.86,h+v+r(-47,17)),q(t+u0,h+v+r(-23,84)))
        w = scale*r(.92,4.6)
        path(pts,gray-6,w)
        path([add(pt,(0,-w*.4)) for pt in pts],gray+r(45,112),.92*scale)
        if k%5==0:
            for i in range(3,22):
                x,y = pts[i]
                line((x-w*.52,y-w*.74),(x+w*.43,y+w*.74),gray+16,1.13)


def footings(x,base,w,top,g):
    h = base-top
    for dx in (-.32,.29):
        a,b = (x+dx*w,top),(x+1.36*dx*w,base)
        iron(a,b,w*.27,g,w*.38,11)
        beam(add(a,(8,0)),add(b,(7,0)),w*.047,w*.088,g-23,True)
    for i in (-1,1):
        a = (x+i*w*.29,top+h*.21)
        b = (x-i*w*.42,base-h*.08)
        truss(a,b,11,7,1.46,g+2)
    for d in (0,.144,.92):
        iron((x-.63*w,top+h*d),(x+.63*w,top+h*d),.14*w,g+6,bolts=9)
    block(x,base-w*.14,w*1.77,w*.19,g+17,41,2,False,.54,635)


def quay():
    save = p.page
    p.layer()
    for x in (47,177,311):
        footings(x,749,r(67,111),598,22)
    snapped_span((-94,535),(343,559),1,1,19,False)
    snapped_span((312,551),(590,709),.97,1,14)
    crane(170,552,1.04,1,12)
    for j in range(7):
        wire((r(47,261),r(392,519)),(r(-141,45),r(318,429)),r(78,243),15,r(.81,2.21),11)
    for h in (.16,.22,.31):
        wire((301,551),(506,655),153*h,12,2)
    for x in (1821,1941):
        footings(x,742,99,614,11)
    snapped_span((2082,547),(1756,571),.86,-1,24,False)
    snapped_span((1799,568),(1567,633),.87,-1,26)
    # A single lit signal on the opposite lip of the breach.
    truss((1641,606),(1618,512),15,7,2.4,12)
    box = [(1607,458),(1628,454),(1641,505),(1619,514)]
    poly(box,12,112,1.5)
    for x,y,g in [(1619,469,244),(1623,485,45),(1627,501,77)]:
        pin((x,y),8)
        ellipse(x,y,5.6,5.6,g)
    for _ in range(5):
        wire((1629,r(484,516)),(2016,r(183,314)),r(92,179),12,r(1.21,4))
    immerse(save,744,.56,.72)
    glow(1618,467,53,48,.25,232)
    line((1601,469),(1637,469),191,.92)
    line((1619,449),(1619,487),204,1.22)
    ellipse(1619,469,5.2,5,253)
    for x in (99,312,494,583,1540,1803,1958):
        surf_rings(x,744,r(59,142),121)
    for _ in range(308):
        x,y = r(282,759),r(741,816)
        line((x,y),(x+r(3,74),y+r(-1,2)),r(23,156),r(.47,2))


def bollard(x,y,s):
    """An old capstan, polished only at the bearing of its mooring chain."""
    for radius,h,c in [(65,0,18),(66,-7,64),(59,-12,23),(43,-16,109)]:
        ellipse(x,y+h*s,radius*s,radius*s*.28,c,6,1.75*s)
    for j in range(16):
        a = j*pi/16
        pin((x+52*s*cos(a),y-9*s+14*s*sin(a)),3.2*s,67)
    for i in range(89):
        a = pi*i/88
        g = 17+116*exp(-((a-.78)/.31)**2)+r(-12,17)
        xx = x+36*cos(a)*s
        line((xx,y+s*(10*sin(a)-15)),(xx,y+s*(10*sin(a)-93)),g,2.1*s)
    for h in [-17,-35,-74,-89]:
        for k in range(3):
            path(arc(x,y+(h-2*k)*s,36*s,11*s,0,pi),[17,93,9][k],1.81*s)
    for h,c in [(-91,11),(-94,82),(-98,22),(-102,55)]:
        ellipse(x,y+h*s,48*s,12*s,c,8,s*1.6)
    for k in range(16):
        path(arc(x,y-102*s,(44-2*k)*s,(11-.5*k)*s,-pi,pi),r(8,87),r(.49,1.61)*s)


def breakwater():
    # Old iron sheets and chunks of fallen masonry in the foreground.
    for x,y,s in [(1910,807,1),(1743,853,.69),(1610,922,.73),(625,923,.51)]:
        for k in range(14):
            dx,dy = r(-92,79)*s,r(-51,18)*s
            a = (x+dx,y+dy)
            b = add(a,(r(-57,73)*s,r(-126,28)*s))
            iron(a,b,r(3,13)*s,18,bolts=3)
        for k in range(7):
            block(x+r(-71,81)*s,y-r(18,57)*s,r(23,86)*s,r(22,68)*s,r(17,41),45,2,False)
        surf_rings(x,y,149*s,94)
    edge = [(-90,693),(113,728),(182,753),(264,760),(337,833),(438,866),
            (493,881),(512,921),(583,963),(623,1054)]
    p.crag(edge,21,101,-1)
    p.crag([(1362,1032),(1421,997),(1512,976),(1682,897),(1776,881),
            (1861,828),(1921,819),(1994,782),(2048,796)],18,84,1)
    for _ in range(42):
        t = r(0,1)
        x,y = mix(36,441,t),mix(741,946,t)
        iron((x,y),(x+r(-33,39),y-r(9,97)),r(1.5,5),r(11,32))
    a,b = (141,804),(394,918)
    bollard(*b,.812)
    bollard(*a,1.24)
    # Each link follows the tangent at its own place on the hanging curve.
    for a,b,h,n,s in [((190,752),(357,879),78,9,23),((-86,825),(106,752),64,9,24),
                      ((418,882),(698,1048),62,17,16),((1832,901),(2096,860),60,14,18)]:
        knots = [add(mid(a,b,k/n),(0,4*h*k*(n-k)/(n*n))) for k in range(n+1)]
        for j,(u0,u1) in enumerate(zip(knots,knots[1:])):
            dx,dy = unit(sub(u1,u0))
            def q(t):
                v = s*(.241 if j%2 else .49)*sin(t)
                return add(mid(u0,u1,.5+.73*cos(t)),mul((-dy,dx),v))
            path([q(pi*k/16) for k in range(33)],5,.42*s)
            path([q(pi*k/16) for k in range(33)],35,.26*s)
            path([q(pi*k/16) for k in range(16,30)],r(81,167),.082*s)
    bollard(1867,913,.923)


def through_teeth():
    # The sun is hidden behind a tooth. Light spills past the two shoulders.
    dx,dy = X-877,Y-288
    d = np.hypot(dx,dy)
    angle = np.arctan2(dy,-dx)
    spread = np.exp(-((angle+.34)/1.11)**2)
    shaft = .29+.12*np.cos(angle*19)+.071*np.cos(angle*57)+.046*np.sin(angle*121)
    shaft += .11*np.cos(angle*9)+.039*np.sin(angle*272)
    veil(clip(1.17-d/716)*spread*clip(shaft)*1.31,251)
    glow(863,257,94,143,.54,254)
    # A few distant gulls catch the light in the gap below the empty hook.
    for x,y,s,t in [(678,353,1.1,-.25),(725,366,.61,.1),(743,354,.38,.34),
                    (629,377,.72,.37),(602,394,.48,-.43),(511,349,.41,-.28)]:
        def q(a,b):
            return x+s*(a*cos(t)-b*sin(t)),y+s*(a*sin(t)+b*cos(t))
        for u0 in (-1,1):
            stroke(cubic(q(0,0),q(5*u0,-8),q(11*u0,-6),q(18*u0,-4)),31,1.85*s)
        line(q(-1,1),q(2,-1),31,2.67*s)


def harbour():
    atmosphere(843,361,636,446)
    haze = np.exp(-((Y-597)/156)**2)
    veil(.42*haze+.07*clip(p.clouds),210)
    p.light(864,242,-.36,.73)
    u.stars(143,339)
    p.district(lambda x:621-.053*abs(x-844),111,29,59)
    for x in [121,355,481,573,1498,1685]:
        spire(x,r(390,537),r(29,57),417,95,2)
    for x in (77,431,612,1477,1646):
        crane(x,638,r(.28,.46),1,94)
    veil(clip(.2+haze*.56+.069*p.fog),206)
    glow(783,615,317,221,.64,244)
    u.sea(643,836,187,22,652,3183)
    crane(377,631,.541,1,101)
    glow(413,537,287,224,.46,195)
    sea = p.page
    p.layer()
    for i in (997,1016,1154,1172,1373,1614,1642):
        for z in range(4):
            line((i+z*4,-8),(i+z*4,704),r(18,73),r(.61,2.73))
    gear(1943,512,222,.201,26,8,11,.06)
    gear(1382,354,473,.213,49,12,0,.116,True)
    immerse(sea,681,.42,.71)
    through_teeth()
    veil(clip(.45+.16*p.fog)*np.exp(-((Y-651)/121)**2),187)
    glow(867,573,233,195,.51,228)
    for x in (982,1130,1339,1551,1674,1875):
        surf_rings(x,686,r(79,197),137)
    submerged_streets()
    quay()
    breakwater()
    veil(clip((Y-809)/254+p.fog*.053)*.78,7)


def render(number):
    global r, ri, X, Y
    p.prepare(number)
    r, ri, X, Y = p.rr, p.ri, p.X, p.Y
    u.r, u.rand, u.X, u.Y = r, ri, X, Y
    (station if number == 36 else harbour)()
    if p.page.getchannel('A').getextrema()[0] != 255:
        raise ValueError('Unprinted area on plate')
    result = p.bite(0)
    out = p.ROOT/'build'/'remains' if '--draft' in sys.argv else p.ROOT/'assets'
    out.mkdir(parents=True,exist_ok=True)
    dest = out/f'plate-{number}-0.webp'
    result.save(dest, quality=83, method=4)
    with Image.open(dest) as proof:
        assert proof.size == (2500,1250)
        if '--draft' in sys.argv:
            proof.convert('L').resize((1600,800),p.LANCZOS).save(out/f'view-{number}.png')
    print(dest.name, dest.stat().st_size//1024, 'KiB', flush=True)


if __name__ == '__main__':
    tasks = [int(a) for a in sys.argv[1:] if not a.startswith('-')] or [36,37]
    for task in tasks:
        if task not in (36,37):
            raise SystemExit('Choose 36 or 37')
        render(task)
