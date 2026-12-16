"""Six testimonies from inside the city, archival leaves VII–XII."""
from math import cos, sin, pi, exp, sqrt

import numpy as np
from PIL import Image, ImageDraw, ImageChops

import plates as p
import nocturnes as sky


def draw(i):
    (returning_wind, ebb, balance, archive, consent, spring)[i-6]()


def mist(x, y, w, h, strength=.7, tone=249):
    p.veil(strength*np.exp(-((p.X-x)/w)**2-((p.Y-y)/h)**2), tone)


def curve(a, b, c, d, tone, w=1):
    p.stroke(p.cubic(a, b, c, d), tone, w)


def wind(t, q):
    """A closed streamline. The same sill intercepts it on both crossings."""
    r = 612 + 39*cos(3*t) + q*(56+32*sin(t*3))
    x = 1050 + r*sin(t)
    y = 390 + 221*sin(t*2) - (x-1050)*.126
    return x, y + 27*cos(t*3) + q*(37*cos(t)+11*sin(t*4))


def current(t0, t1):
    # The spool of wind is mostly hairlines, separated by broad paper gaps.
    for j in range(263):
        t = p.rr(t0, t1)
        q = p.rnd.gauss(0, .89)
        u = min(t1, t+p.rr(.22, 1.9))
        tone = p.rnd.choice([p.rr(11, 86), p.rr(168, 255)])
        p.stroke([wind(p.mix(t, u, k/78), q) for k in range(79)], tone, p.rr(.42, 1.74))
    # Twisted lengths of the meteorological paper tape.
    for j, q in enumerate([.56, -.65, -.32, .08]):
        n = 384
        a, b = t0+.036*j, t1-.04*j
        def edge(k, sign):
            t = p.mix(a, b, k/n)
            x, y = wind(t, q+.17*sin(8*t+j))
            halfwidth = [8, 15, 6, 24][j]*sin(pi*k/n)**.64
            return (x+sign*halfwidth*(-.22-.77*sin(t*2.3+j)),
                    y+sign*halfwidth*cos(t*4.3-1.4*j))
        for k in range(n):
            t = p.mix(a, b, k/n)
            tone = 82+59*cos(t*7+j*3)+39*sin(18*t-4*j)+21*cos(9*t-2*j)
            l, r, s, u = edge(k,-1), edge(k,1), edge(k+1,1), edge(k+1,-1)
            p.poly([l,r,s,u], tone)
            p.line(l, u, 9, 1.4)
            p.line(r, s, 236, 1)
            for _ in range(3):
                f = p.rr(0, 1)
                p.line(p.mid(l,r,f), p.mid(u,s,f), tone+p.rr(-63, 62), .73)
            if j == 3 and k%2 == 0:
                p.line(p.mid(l,r,.13),p.mid(u,s,.34 if k%10 else .61),15,1.1)
    for j in range(159):
        t, q = p.rr(t0,t1), p.rnd.gauss(0, 1.25)
        a, b = wind(t,q), wind(t+p.rr(.007,.049),q)
        n = p.mul(p.unit(p.sub(a,b)),p.rr(.6,5.3))
        v = (-n[1], n[0])
        if j%8:
            p.poly([a,p.add(p.mid(a,b),v),b,p.sub(p.mid(a,b),v)],p.rr(9,95))
        else:
            p.poly([a,p.add(a,v),p.add(b,v),b],230,11,1)


def returning_wind():
    p.sky(1078,297,95,682,.28,664)
    p.district(lambda x:557-.18*abs(1100-x),141,19,135)
    p.bridge((-87,639),(2100,426),26,113,1.69)
    p.veil(p.clip(.13+(p.Y-421)/290+p.fog*.19)*.87,239)
    p.district(lambda x:807-.27*abs(1080-x),117,42,150,2)
    p.bridge((-19,540),(2027,802),14,89,.49,True)
    p.veil(.66*np.exp(-((p.Y-644+50*p.clouds)/205)**2),248)
    mist(1060,412,423,711,.84)
    current(pi*.5,pi*1.5)
    # The unglazed window, seen from a lower balcony. Receding faces on
    # the masonry and the little broken shutters make the wind legible.
    def win(x,y,z=0):
        return 1050+x-57*z, 426+y-.11*x+z*(23-.17*y)
    def slab(x,y,w,h,gray,depth=1):
        b = [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]
        near = [win(*v) for v in b]
        far = [win(*v,depth) for v in b]
        p.face([near[0],far[0],far[3],near[3]],gray+54,45,2)
        p.face([near[3],far[3],far[2],near[2]],gray-12,26,1)
        p.face(near,gray,63,2)
    slab(-207,172,414,531,51)
    for x in [-207,133]:
        slab(x,-252,74,449,56)
        for dx,w,v in [(-3,9,124),(11,19,30),(21,4,143),(43,7,92),(61,9,33)]:
            slab(x+dx,-239,w,427,v,.11)
        for y in [-212,-201,130,166]:
            slab(x-4,y,89,10,60,.22)
        for j in range(17):
            u,v = win(x+31,-178+17*j)
            p.lozenge(u,v,3,7,18,148,.76)
        for dx in [15,68]:
            p.line(win(x+dx,-247),win(x+dx,575),15,1.8)
    slab(-214,-298,431,73,42)
    for y,h,g in [(-315,6,134),(-310,14,26),(-258,14,76),(-232,4,154),(171,28,63),
                  (181,6,172),(201,22,32),(232,7,124)]:
        slab(-227,y,454,h,g,1.08)
    for j in range(27):
        u,v = win(-191+14.7*j,-276)
        p.ellipse(u,v,4.5,6,13,135,1.4)
    for x in [-132,133]:
        p.line(win(x,-215),win(x,166),201,2.1)
    for x in [-62,45]:
        p.line(win(x,-220),win(x,172),19,7.6)
        p.line(win(x+3,-220),win(x+3,172),135,1.3)
    p.line(win(-137,-129),win(136,-129),15,10)
    for j in range(23):
        x = p.rr(-196,181)
        u,v = win(x,-297)
        p.block(u,v-p.rr(13,73),p.rr(8,36),72,p.rr(24,91),52,1)
    for _ in range(7):
        p.wire((p.ri(1777,2082),p.ri(-254,-10)),win(p.ri(121,196),-302),
               p.rr(97,199),p.rr(26,102),p.rr(.62,1.3),9)
    for x in [-171,-108,-51,-12,72,101,158]:
        u,v=win(x,241)
        p.spire(u,v+p.ri(21,72),p.ri(27,67),460,p.ri(31,74),2)
    p.veil(p.clip((p.Y-572)/311+p.clouds*.083)*.86,173)
    current(-pi*.5,pi*.5)
    for t in [-pi*.5,pi*.5]:
        for j in range(123):
            q = p.rnd.gauss(0,.77)
            a,b = t-p.rr(.12,.63),t+p.rr(.11,.66)
            tone = p.rr(12,71) if j%3 else 241
            p.stroke([wind(p.mix(a,b,k/73),q) for k in range(74)],tone,p.rr(.53,2.3))
    for x,w,y in [(72,213,-256),(1793,122,140),(1946,228,-351)]:
        p.spire(x,y,w,1180-y,42,2)
    p.veil(p.clip((p.Y-760)/229)*.86,18)
    p.tree(43,904,268,-1.18,35,6)
    p.tree(102,863,182,-.92,19,5)
    p.promontory(579,889)
    p.traveler(597,885,149,'listen')


def ebb():
    sky.night(853,421,135,578,19,1830)
    mist(773,594,712,226,.85)
    sky.moon(665,321,181,.78,2.1,31,241)
    for j in range(114):
        r = p.rnd.choice([201,219,262,357,510,746,873,1174])+p.rr(-9,11)
        t = p.rr(-pi,pi)
        p.stroke([(665+r*cos(t+k/49),321+r*sin(t+k/49)) for k in range(94)],
                 p.rr(136,252),p.rr(.41,1.61))
    p.carillon(651,369,.404)
    p.district(lambda x:573-.157*abs(x-676),121,21,121,1)
    p.bridge((-34,648),(2040,483),22,105,2.19)
    p.veil(.82*np.exp(-((p.Y-559+p.fog*29)/162)**2),230)
    for x,y,w in [(413,455,43),(307,276,108),(161,134,168),
                  (1341,367,71),(1510,251,92),(1691,77,176),(1929,-102,274)]:
        p.spire(x,y,w,1127-y,p.rr(43,91),2)
    for _ in range(7):
        p.wire((p.ri(1596,1741),p.ri(94,319)),(p.ri(1172,1414),p.ri(564,674)),
               p.rr(71,163),p.rr(27,98),.81,14)
    mist(996,623,666,261,.91)
    # The chain of hands crossing the viaduct breaks into dust from the
    # bell end. A pair in the foreground are still just touching.
    p.bridge((-66,443),(2140,903),9,31,3.97,True)
    last = None
    for j in range(60):
        t = .017*j
        x = 10+2020*t/(1+(1-t)*3.9)
        y = 454+.205*x
        w = 410/(1+(1-t)*3.9)**2
        if x < 522:
            continue
        h = w*p.rr(.37,.61)
        c = p.mix(162,16,p.clamp((x-650)/771))
        p.walker(x,y,h,c)
        hand = (x,y-h*.7)
        if last:
            joint = p.add(p.mid(last,hand), (0,h*.08))
            p.path([last,joint,hand],c,h*.053)
        last = hand
    p.veil(.69*np.exp(-((p.Y-627+p.fog*33)/216)**2),212)
    for x,y,w in [(-33,-451,302),(146,-111,104),(1925,-124,261)]:
        p.spire(x,y,w,1127-y,23,2)
    for u in [73,204,232,1754,1788,1872]:
        p.chain((u,-33),(u-13,1143),p.rr(4,14),22)
    mist(926,581,486,245,.78,254)
    p.face([(-44,851),(2032,836),(2032,1052),(-44,1067)],39,53,2,True)
    for y,c,w in [(850,6,17),(851,161,2),(842,247,3),(862,11,8),(873,100,3),(883,12,2)]:
        p.line((-44,y),(2032,y-15),c,w)
    for j in range(13):
        x=22+j*161
        p.line((x,883-x*.007),(x,1012),12,2)
        for dx in (19,141):
            p.ellipse(x+dx,908-x*.007,3.4,3.4,17,88,1.1)
    # Mother dissolves first. Preserve the edges of her sleeve and fingers
    # longer than the folds of the mantle.
    ground = p.page
    p.layer()
    p.traveler(831,835,404,'give')
    alpha = p.page.getchannel('A')
    layer = p.page
    p.use(ground)
    d = 904-p.X+.114*(604-p.Y)+p.clouds*24+p.fog*22
    wear = p.clip(1-d/282)
    mask = np.asarray(alpha.resize((2000,1000)))
    opacity = p.clip(wear*1.19+.16*p.rng.standard_normal(wear.shape))
    weight = p.field(255*opacity).resize(p.PAPER,p.CUBIC)
    ground.paste(layer.getchannel('L'),(0,0),ImageChops.multiply(alpha,weight))
    for j in range(1934):
        x,y=p.ri(550,938),p.ri(430,825)
        if mask[y,x]<111:
            continue
        shift = p.rr(2,41)+(1-wear[y,x])*p.rr(1,280)
        a,b = x-shift, y-shift*.43+p.rr(-13,16)
        r = p.rr(.51,3.64)
        c = p.rnd.choice([19,67,239,249,252])
        p.poly([(a-r,b),(a-.5*r,b-r),(a+r,b),(a+.56*r,b+r)],c)
        if j%9==0:
            curve((a,b),(a-12,b-2),(a-32,b-17),(a-62,b-21),c,r*.37)
    p.traveler(1086,834,284,'child',-1)


def turned(a, b, w, c):
    """A turned wood spindle with a fluted center and a pair of collars."""
    ax, ay = p.unit(p.sub(b,a))
    def at(u,v):
        return p.add(p.mid(a,b,u), (ay*v*w,-ax*v*w))
    for j in range(23):
        t = j/11-1
        tone = c+92*exp(-((t+.43)/.27)**2)+34*abs(t)**9+p.rr(-8,8)
        p.line(at(0,t),at(1,t),tone,w*.117)
    for t in [.103,.143,.87,.919]:
        x,y = at(t,0)
        p.ellipse(x,y,w*1.32,w*.55,29,7,1)
        p.ellipse(x,y-1,w*1.17,w*.4,None,141,.91)
    p.line(a,b,11,.95)


def chair(x,y,s,d):
    def point(u,v,z=0):
        return x+d*s*(u+.63*z), y+s*(v+.19*z-.043*u)
    for z in [0,177]:
        for u in [0,176]:
            turned(point(u,-210,z),point(u*1.09,0,z),s*9,19)
        turned(point(0,-72,z),point(182,-72,z),s*4,21)
    for j in range(6):
        u = j/6*176
        p.poly([point(u,-213),point(u+30,-213),point(u+30,-213,177),point(u,-213,177)],
               p.rr(43,86),25,1)
    for j,v in enumerate([-213,-193]):
        p.path([point(0,v,177),point(176,v,177),point(176,v)],22 if j else 57,15*s)
        p.path([point(0,v-4,177),point(176,v-4,177),point(176,v-4)],117 if j else 182,s*1.6)
    for z in [0,177]:
        turned(point(-51,-527,z),point(0,-204,z),10*s,17)
        for j in range(9):
            p.ellipse(*point(-52,-538-j*.8,z),(14-j)*s,(21-j*1.59)*s,14+12*j)
    for j in range(1,9):
        z=j*20
        turned(point(-43,-467,z),point(-8,-256,z),5*s,18)
    for v in [-494,-465,-282]:
        x0 = (v+205)*.16
        p.poly([point(x0,v,0),point(x0,v,177),point(x0,v+19,177),point(x0,v+19,0)],
               24,7,2*s)
        p.line(point(x0,v,0),point(x0,v,177),148,2*s)
        for j in range(9):
            p.ellipse(*point(x0,v+8,j*20),2*s,4*s,89,201,.58)


def balance():
    p.sky(966,429,132,741,.16,388)
    p.district(lambda x:684-.00051*(x-988)**2,124,29,158,2)
    p.bridge((-83,739),(2094,461),19,99,.54,True)
    p.veil(p.clip(.41 + p.fog*.13),223)
    for x,y,w,c in [(11,21,159,63),(141,221,111,66),(272,363,84,94),
                    (1662,411,75,121),(1825,241,133,79),(1924,34,108,53)]:
        p.spire(x,y,w,1117-y,c,2)
    p.bridge((-114,810),(2180,676),21,76,1.6,True)
    mist(994,519,743,622,.89)
    p.veil(p.clip((p.Y-689)/311+p.fog*.074),24)
    # A single weigh pan seen from above. The other end is lost in the
    # weather. The chains and the chairs cast their shadows on the metal.
    for u in [1230,1251]:
        p.chain((u-151,-37),(u,671),6,90)
    for k in range(129):
        t = k/128
        y = 933-171*t
        w = 724*sqrt(t)
        v = 18+21*t+13*sin(t*147)+29*cos(13*t)**8
        p.ellipse(979,y,w,w*.15,v,12,1.2)
    for x0 in range(126):
        a = pi*x0/125
        def ring(u):
            return 979+724*cos(a)*sqrt(u), 933-171*u+108*sin(a)*sqrt(u)
        p.path([ring((k+3)/28) for k in range(26)],p.rr(36,125),1.28)
    p.ellipse(979,759,726,109,67,12,7)
    for j in range(174):
        w = 720-j*4.1
        p.ellipse(979,759,w,w*.144,None,p.rr(24,122),p.rr(.16,1.2))
    for r,c,w in [(715,196,3.1),(692,18,4),(681,160,2),(663,12,3)]:
        p.ellipse(979,759,r,r*.145,None,c,w)
    for x,y,w in [(643,741,203),(945,745,346),(1336,766,162)]:
        for j in range(31):
            p.ellipse(x,y,w*(1-j/49),33-j,None,15,1.8)
    chair(504,719,.96,1)
    # Dining table. The hem hangs at a different height at each place.
    for x in [793,1164]:
        turned((x,498),(x,751),19,13)
        p.ellipse(x,753,25,7,13,91,1.3)
    def top(t):
        return (965+298*cos(t),472+47*sin(t))
    for j in range(32):
        p.ellipse(965,503-j,299,47,22+j*3.8,10,1)
    prev = None
    for j in range(507):
        t = j*pi/506
        x,y = top(t)
        wave=sin(27*t+.52*sin(t*9))
        h=113+57*cos(4*t)+6*wave
        edge = p.cubic((x,y),(x+13*wave,y+15),
                       (x+9*wave+17*cos(t),y+h*.66),(x+39*cos(t)+6*wave,y+h))
        c=112+57*wave+28*cos(58*t)+33*cos(7*t)
        if prev:
            p.poly(prev+edge[::-1],c)
        p.path(edge,c+p.rr(-21,22),1.31)
        for u,v in [(17,17),(20,28),(22,51),(24,214)]:
            p.line(edge[u],p.add(edge[u],(0,3)),v,1.92)
        prev=edge
    p.ellipse(965,472,298,47,172,243,2.1)
    for x,d in [(781,1),(1103,-1)]:
        for j in range(11):
            p.ellipse(x,468-j,68+j,11+j*.15,137,212 if j%3 else 43,1.2)
        p.ellipse(x,458,53,7,116,36,1.3)
        x+=101*d
        p.ellipse(x,468,22,5,24,176,1.3)
        turned((x,432),(x,466),3,19)
        for j in range(33):
            p.ellipse(x,432-j,sqrt(j+1)*4.48,5,19,67 if j%4 else 116,1.14)
        p.ellipse(x,400,26,6,19,179,1.6)
        p.line((x-13,412),(x-6,428),227,2)
    # Smoke from a candle whose flame went out a second ago.
    for j in range(99):
        t = p.rr(-1,1)
        curve((957,306),(903+22*t,252),(1115+9*t,243),(983+41*t,170),p.rr(76,175),.72)
        curve((983+41*t,170),(855+36*t,99),(1122+31*t,66),(1182+88*t,-12),p.rr(118,210),.64)
    p.ellipse(958,441,27,7,17,152,2)
    turned((958,373),(958,439),6,23)
    p.poly([(946,379),(946,318),(966,322),(969,379)],189,13,2)
    p.line((951,325),(951,372),241,4)
    p.path([(956,322),(956,313),(960,306)],16,3.6)
    chair(1477,747,.72,-1)
    for d in [-1,1]:
        x = 979+721*d
        for j in range(4):
            p.ellipse(x,738,39-j*4,54-j*4,None,12+j*33,5)
        p.chain((x-412*d,-37),(x,726),24,13)
        p.chain((x+109*d,-107),(x,736),10,19)


def archive():
    sky.night(1048,511,194,427,9,1573)
    p.light(1048,523,-.24,.8)
    # Chains descend to the lower boards of upside-down books.
    for j in range(3):
        u=9
        while u<2030:
            w=p.rr(9,31)*(1.8**j)
            h=w*p.rr(3.8,7.1)
            u+=w*1.24
            x=u-w*.6
            y=(844-702*exp(-((x-1025)/(375+140*j))**2)-210*j+p.rr(-117,131))
            c=p.rr(78,156)-j*25
            if y<0: continue
            theta=p.rr(-.17,.17)
            def pt(a,b):
                return x+w*a+b*theta,y-b
            p.line(pt(0,h),pt(0,1400),c,1.24)
            p.poly([pt(-.56,0),pt(.55,0),pt(.55,h),pt(-.56,h)],22,11,1.7)
            for k in range(18):
                t=k/17
                p.line(pt(t-.51,0),pt(t-.51,h),c*.51+67*sin(t*pi)+p.rr(-21,14),w*.072)
            for t in [.01,.04,.18,.24,.71,.84,.95]:
                p.line(pt(-.61,h*t),pt(.63,h*t),c*.17,w*.18)
                p.line(pt(-.61,h*t),pt(.63,h*t),c+86,w*.04)
            p.poly([pt(-.27,.33*h),pt(.27,.33*h),pt(.27,.64*h),pt(-.27,.64*h)],c*.31,154,1)
            p.lozenge(*pt(0,.48*h),w*.17,w*.34,c+34)
            p.poly([pt(-.55,0),pt(.55,0),pt(.81,-w*.28),pt(-.32,-w*.28)],c+16,18,1)
        p.veil(p.clip(.23-p.fog*.11)*.71,135)
    mist(1040,552,226,371,.85)
    # A gathering of leaves seen almost edge-on. Page curvature changes
    # over the thickness of the book. A person stands on the binding.
    for d in [-1,1]:
        def page(v,depth):
            a=(1040+d*depth*31,686+141*depth)
            return p.cubic(a,(1040+227*d,503+268*depth-v*258),
                           (1040+532*d,647+197*depth-v*239),
                           (1040+d*(679+63*depth-v*155),558+192*depth-v*328),56)
        for k in range(129):
            t=1-k/128
            a=page(0,t)
            c=p.rr(97,221)
            if k<15:c=19 if k%6 else 76
            if k>0:p.poly(a+prev[::-1],c)
            p.path(a,c*.31,1.3)
            prev=a
        for k in range(8):
            v=k/8
            a=page(v**3,0)
            b=page(v**3,-.17)
            p.poly(a+b[::-1],175+k*8,20,1.6)
            for _ in range(6):
                portion=p.rr(.07,.82)
                p.path([p.mid(x,y,portion) for x,y in zip(a,b)][7:51],p.rr(66,122),.61)
            p.path(a,249,1.2)
    p.veil(.77*p.clip((p.Y-741)/211+.11*p.fog),11)
    mist(1040,550,166,242,.77)
    for j in range(196):
        radius=p.rr(75,690)
        theta=radius*.009+p.rnd.gauss(-.4,.83)
        x=1030+radius*sin(theta)
        y=515-.71*radius+p.rr(-163,119)
        if abs(x-1040)<137 and y>263:continue
        u,v=p.rr(5,18)+radius*.04,p.rr(4,17)
        a=p.rr(-pi,pi)
        def leaf(f,g):
            return x+f*u*cos(a)-g*v*sin(a), y+f*u*sin(a)+g*v*cos(a)
        p.poly([leaf(-1,0),leaf(-.34,-.62),leaf(.24,-.17),leaf(1,-1),
                leaf(.43,.72),leaf(-.12,.85)],p.rr(151,249),22,.82)
        p.line(leaf(-1,0),leaf(.28,.34),85,.68)
    p.traveler(1044,690,206,'give')
    p.traveler(1021,515,91,'child')
    for _ in range(244):
        x=p.rr(1009,1070)
        y=p.rr(668,826)
        p.line((x,y),(x+p.rr(-17,21),y+p.rr(2,131)),p.rr(123,253),.72)
    for x in [56,195,1833,1954]:
        p.chain((x,-83),(x+p.ri(-41,68),1124),p.rr(11,27),12)


def consent():
    sky.night(923,575,209,745,25,3384)
    p.district(lambda x:680-.217*abs(x-992),116,31,189,2)
    p.bridge((-71,557),(2099,743),23,75,.52,True)
    p.veil(.78*np.exp(-((p.Y-621+46*p.fog)/207)**2),243)
    for x,y,w in [(156,341,181),(397,507,71),(1543,348,81),(1750,178,163)]:
        p.spire(x,y,w,1198-y,71,2)
    for i in range(21):
        p.wire((p.ri(51,251),p.ri(96,567)),(p.ri(1440,1870),p.ri(61,328)),
               p.ri(146,376),p.ri(61,121),p.rr(.54,1.14),13)
    mist(871,521,586,301,.61)
    # Silvered aluminium. The whorl at the center grows out into loops on
    # one side, cut by scars and the black granular voids of the print.
    def foil(x,y):
        return 857+x+.141*y+11*cos(y*.013),393+y-.137*x+9*cos(x*.018)
    shape=p.serrate([foil(x,y) for x,y in
        [(-321,-346),(39,-331),(317,-338),(462,-327),(538,-333),(568,-116),
         (540,-99),(555,-3),(530,85),(538,218),(561,314),(414,321),
         (251,307),(83,324),(-221,335),(-307,331),(-321,188),(-308,61),
         (-319,-61),(-312,-164),(-321,-346)]],4,7)
    alpha=Image.new('L',p.PAPER)
    ImageDraw.Draw(alpha).polygon([p.pt(a) for a in shape],255)
    ground=p.page
    p.layer(210)
    grain=205+21*p.fog+13*p.clouds+17*np.sin(p.X*.023+p.Y*.014)
    p.page.paste(p.field(grain).resize(p.PAPER,p.CUBIC),(0,0))
    for _ in range(413):
        x,y=p.ri(-311,527),p.ri(-324,310)
        dx,dy=p.rr(-39,51),p.rr(17,129)
        t=p.rr(-10,14)
        p.poly([foil(x,y),foil(x+dx,y+dy),foil(x+dx+t,y+dy-11)],p.rr(137,238))
        p.line(foil(x,y),foil(x+dx,y+dy),236,1.57)
    for x in [-284,-270,269,283,493]:
        p.path([foil(x,j) for j in range(-297,301,4)],64,2)
    for y in [-292,-283,286,295]:
        p.path([foil(j,y) for j in range(-282,518,5)],41,1.86)
    for j in range(15):
        y=-251+j*33
        p.line(foil(280,y),foil(525,y),56,.91)
        for k in range(9):
            x=304+k*23
            p.line(foil(x,y),foil(x,y+33),79,.58)
            for l in range(p.ri(2,7)):
                p.line(foil(x+4,y+6+3*l),foil(x+p.ri(9,20),y+6+3*l),26,p.rr(.67,2.51))
    def mark(r,t):
        v=sin(t)
        x=198*r*cos(t)*(1+.051*sin(t*3)) + 4*r*v
        y=261*r*v + 6*r*cos(3*t)
        x+=.022*y+7*sin(y*.019)+4*sin(x*.031)
        if y>0:
            x+=31*sin((1-r)*pi)*(y/145)**2
            y+=48*sin(r*pi)*(y/132)**1.2
        return foil(x-17,y-22)
    for k in range(32):
        t0=p.rr(0,pi)
        r=(k+1)/33
        for i in range(120):
            if p.ri(0,53)==0:continue
            t=t0+pi*i/60
            a,b=mark(r+(i/120-.5)/33,t),mark(r+((i+1)/120-.5)/33,t+pi/60)
            p.line(a,b,p.rr(8,57),p.rr(2.7,5.4))
            if i%4==1:
                p.line(mark(r+.013,t),mark(r+.013,t+.034),p.rr(39,102),1.1)
        if k%4==0:
            p.line(mark(r,t0),mark(r+.03,t0+.1),23,3.6)
    for _ in range(574):
        x,y=mark(p.rr(.07,.97),p.rr(0,2*pi))
        p.ellipse(x,y,p.rr(.4,3),p.rr(.4,3),p.rr(136,239))
    for a,b in [((-131,-321),(-87,-141)),((142,247),(68,131)),((-268,74),(-96,146))]:
        p.path(p.serrate([foil(*a),foil(*b)],2.6,7),215,3.8)
    ground.paste(p.page,(0,0),alpha)
    p.use(ground)
    p.path(shape,9,2)
    # A continuous pour, the new column crossing out the old time limit.
    p.block(1297,-187,111,1327,65,113,2,False)
    for j in range(13):
        p.block(1297,j*92-55,127,7,54,74,2,False)
    for x in [1162,1459]:
        p.wire((1296,46),(x,313),82,29,1.6,11)
        p.chain((x,308),(x-19,730),9,23)
    p.veil(p.clip((p.Y-545)/301+.073*p.fog)*.94,222)
    p.bridge((2041,561),(-144,943),11,42,2.97,True,True)
    for x,y,w in [(0,-267,210),(179,-45,93),(1835,31,77),(1943,-201,180)]:
        p.spire(x,y,w,1190-y,34,2)
    p.promontory(518,874)
    p.traveler(559,877,184,'post')


def spring():
    p.sky(1073,431,73,499,.12,517)
    p.district(lambda x:535-.123*abs(x-1080),126,21,93)
    mist(1044,521,245,238,.95)
    p.tree(1078,547,91,-1.42,12,7)
    p.tree(1078,548,82,-1.77,10,6)
    # Flecks of blossom at the ends of the fine twigs, their centers
    # punched out with the smallest point.
    blooms=np.asarray(p.page.getchannel('L').resize((2000,1000)))
    yy,xx=np.where(blooms[291:503,903:1244]<147)
    for i in p.rng.choice(len(xx),133):
        x,y=903+xx[i],291+yy[i]
        if blooms[y+2,x]<117 or blooms[y-2,x]<117:continue
        for j in range(5):
            u,v=x+p.rr(-7,7),y+p.rr(-6,6)
            p.ellipse(u,v,p.rr(1,3),p.rr(1,3),p.ri(20,110),13,.57)
            p.ellipse(u,v,.77,.77,244)
    # Widening rings, alternating ashlar and the dark intrados of each
    # successive wall. Frost gathers on the alternating ledges.
    for k,r in enumerate([189,243,314,421,568,771,1021]):
        def point(t,u):
            return 1078+r*(u*cos(t)-.052*k),448+r*(u*sin(t)+.011*k)
        c=152-21*k
        n=round(24+31*k)
        for j in range(n):
            a,b=2*pi*(j+.317*k)/n,2*pi*(j+1+.317*k)/n
            for u,v,bias in [(1,1.13,-49),(1.13,1.15,29),(1.15,1.43,-6)]:
                tone=c+bias+p.rr(-19,21)+23*cos(a+1.61)
                p.poly([point(a,u),point(b,u),point(b,v),point(a,v)],tone,c-79,1.41)
                for _ in range(21):
                    t=p.rr(a,b)
                    p.line(point(t,u),point(t,p.rr(u,v)),tone+p.rr(-39,36),.59)
                if v>1.16:
                    p.line(point(a,u),point(b,u),c+68,1.18)
                    for f in [.13,.87]:
                        p.ellipse(*point(p.mix(a,b,f),1.183),1.8,1.8,c-51,c+16,1)
            p.line(point(a,1),point(b,1),c+91,1.83)
            if sin(a)<.17:
                for _ in range(7+k):
                    x,y=point(p.rr(a,b),1)
                    w=p.rr(1,3+.42*k)
                    h=p.rr(4,12+7*k)
                    p.poly([(x-w,y-2),(x+w,y+2),(x+.3,y+h)],c+p.rr(13,96),c-36,.38)
                    p.line((x-w,y-1),(x+.3,y+h),c+114,.86)
        if k in [2,4]:
            p.veil(.127*p.clip(1+p.clouds*.53),227)
    # Broken slabs approach the first wall. A slit of white sky catches
    # the frost on their edges and the footsteps of the measurer.
    for j in range(29):
        def edge(t,d):
            w=29+301*t**2.4
            return 1078-411*t**2+d*w,550+490*t**2.6
        t,u=j/29,(j+1)/29
        g=127-92*t
        a,b,c,d=edge(t,-1),edge(t,1),edge(u,1),edge(u,-1)
        p.poly([d,c,p.add(c,(0,35)),p.add(d,(0,34))],g-42,11,2)
        p.poly([a,b,c,d],g,10,1.53)
        for k in range(43):
            h=p.rr(0,1)
            p.line(p.mid(a,b,h),p.mid(d,c,h),g+p.rr(-38,63),.9)
        p.line(d,c,g+114,1.9)
        p.ellipse(*edge(t,.084*(-1)**j),2+4*t,.6+3*t,15)
    for j in range(2371):
        x,y=p.rr(0,2000),p.rr(0,1000)
        p.ellipse(x,y,p.rr(.3,2),p.rr(.51,2.1),p.rr(123,245))
    p.crag([(-61,759),(249,843),(491,941),(580,1067)])
    p.crag([(1108,1094),(1315,953),(1539,898),(1831,755),(2093,716)],27,173,1)
    p.light(1002,536,-.84,.49)
    mist(799,767,193,116,.34,248)
    p.traveler(787,849,154,'staff')
