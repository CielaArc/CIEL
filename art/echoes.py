"""The last six testimonies of Lacuna. Drawn on plates' 2:1 field."""
from math import cos, exp, hypot, pi, sin, sqrt

import numpy as np
from PIL import Image, ImageDraw, ImageOps

import nocturnes as sky
import plates as p


def glow(x, y, rx, ry, amount, ink=248):
    p.veil(amount*np.exp(-((p.X-x)/rx)**2-((p.Y-y)/ry)**2), ink)


def arc(x, y, rx, ry, a, b, c, w=1, n=60):
    p.path([(x+rx*cos(t), y+ry*sin(t)) for t in
            (p.mix(a, b, k/n) for k in range(n+1))], c, w)


def pier(x, y, w, h, gray, sun=98):
    """An engaged fluted pier seen in elevation."""
    for i in range(52):
        u = i/52
        z = x+w*(u-.5)
        g = gray + sun*(.52*cos(u*10-1.8)+.43*sin(u*35)**8)
        p.line((z,y), (z,y+h), g+p.rr(-7,7), w/52+1)
        for _ in range(6):
            v = p.rr(0,.93)
            p.line((z, y+h*v), (z, y+h*min(1,v+p.rr(.03,.38))), g+p.rr(-42,32), .7)
    for yy, s in [(y,1),(y+h,-1)]:
        for v, width, thickness, c in [(0,.86,.23,0),(.14,.72,.08,-38),(.21,.66,.04,53),
                                       (.28,.55,.13,-20),(.39,.59,.04,44),(.49,.51,.07,-17)]:
            t = yy+s*w*v
            p.line((x-width*w,t),(x+width*w,t),gray+c,thickness*w)
            p.line((x-width*w,t),(x+width*w,t),gray+c+52,.74)


def vacancy():
    """One footbridge. Two lit seams separated by ten thousand winters."""
    sky.night(998,636,199,403,16,3150)
    sky.moon(995,257,180,phase=-.48,angle=-.24,light=240)
    for k in range(129):
        a = p.rr(0,2*pi)
        r = p.rr(190,369)
        arc(995,257,r,r,a,a+p.rr(.05,.87),p.rr(38,125),p.rr(.35,.82),24)
    p.cloudbank(535,228,554,581,37,211,0)
    p.cloudbank(1055,349,547,575,36,194,1)
    p.district(lambda x: 887-abs(x-965)*.67,110,21,266)
    p.bridge((321,902),(1627,804),20,129)
    p.veil(p.clip(.96-np.abs(p.Y-648)/301+.17*p.fog),235)
    for s in (-1,1):
        for k in range(6):
            x = 1000+s*(361+k*57)
            p.spire(x,p.ri(-214,-17),p.rr(61,96),1536,84-k*6,2)
            for _ in range(4):
                p.wire((x,p.ri(11,384)), (x-s*76, p.ri(500,941)), p.rr(48,164), 50,.87,8)
    p.veil(p.clip((p.Y-667)/314+.11*p.fog)*.65,44)
    # The cross section of each gallery cuts through three inhabited seams.
    for s in (-1,1):
        def f(u,v):
            return (1000+s*u, v)
        for i in range(5,-1,-1):
            x = 438+i*118
            p.face([f(x,-28),f(x+124,-28),f(x+124,1040),f(x,1040)],
                   p.ri(27,48),35,2,True)
            pier(*f(x,-59),27,1188,36,52)
        for y in (-167,104,375,665,957):
            for xx in (458,693,897):
                p.face([f(xx-45,y),f(xx+146,y),f(xx+146,y+275),f(xx-45,y+275)],31,65,2)
                for k in range(5):
                    a = 36+5*k
                    p.path([f(xx-a,y+240), f(xx-a,y+107-k*7), f(xx,y+56-6*k),
                            f(xx+a,y+107-7*k),f(xx+a,y+240)],26+11*(k%3),5)
                p.poly([f(xx-35,y+244),f(xx-35,y+104),f(xx,y+57),
                        f(xx+35,y+104),f(xx+35,y+244)],10)
                if xx==458 and y==375:
                    p.poly([f(xx-51,y+245),f(xx-51,y+104),f(xx,y+57),
                            f(xx+48,y+104),f(xx+48,y+245)],235)
                    p.line(f(xx+42,y+98),f(xx+42,y+243),42,5)
            for dy,t,c in [(237,29,16),(219,3,75),(212,9,22),(205,2,85),(255,6,46)]:
                p.line(f(401,y+dy+33),f(1060,y+dy+33),c,t)
        for u in [597,792,991]:
            pier(*f(u,-60),75,1190,23,54)
        for _ in range(200):
            u,v=p.rr(334,366),p.rr(-127,989)
            p.line(f(u,v),f(u,v+p.rr(1,142)),p.rr(54,128),p.rr(.4,1.2))
        x,y=f(472,549)
        glow(x,y,83,117,.57)
        for k in range(6):
            p.chain(f(382+k*53,-44), f(391+k*53,p.ri(190,411)),p.rr(3,9),19)
        p.traveler(*f(440,612),124 if s<0 else 78,'give' if s<0 else 'child',-s)
    # A slight bench in the deck is matched by the sag of the cables.
    def deck(t,h):
        return (581+838*t,611+78*t*(1-t)+h)
    for t in (-1,0,1):
        p.path([deck(k/130, 6+5*t) for k in range(131)], 24+t*15,5)
    for k in range(106):
        t = k/106
        p.line(deck(t,0),deck(t+.008,0),p.ri(68,182),2)
        p.line(deck(t,2),deck(t,11),9,1)
        if k%4==1:
            p.line(deck(t,8),deck(t,-42),22,2.5)
            p.ellipse(*deck(t,-42),2.7,3.2,18)
            if k%12==1:
                a,b=deck(t,16)
                h = p.rr(16,89)
                p.line((a,b),(a,b+h),42,.78)
                p.lozenge(a,b+h,3,10,35)
    for h in [-39,-24,16,31]:
        p.path([deck(k/130,h-11*sin(26*pi*k/130)**2*(h>0)) for k in range(131)],20,1.62)
    for s in (-1,1):
        p.chain((1000+s*645,616),(1000+s*824,1057),23,14)
        p.wire((1000+s*808,-80),(1000+s*624,620),169,16,5,2)
    for _ in range(229):
        u = p.rr(.003,.99)
        x,y=deck(u,p.rr(42,292))
        p.line((x,y),(x-1,y+p.rr(1,12)),p.rr(164,245),p.rr(.46,1.31))


def watcher(cx, cy, scale):
    """First patrol, in profile. Four temple spurs and a rotating lens."""
    def f(x,y):
        return (cx+scale*x,cy+scale*y)

    def bead(x,y,r):
        for k,c in [(1,8),(.90,161),(.79,29),(.58,72),(.46,18),(.24,230)]:
            p.ellipse(*f(x,y),r*scale*k,r*scale*k,c)

    for s in [1,-1]:
        side = s*(.8 if s>0 else 1.13)
        def a(x,y):
            return f(x*side,y)
        p.poly([a(139,-97),a(97,-194),a(132,-327),a(165,-202),
                a(273,-390),a(217,-179),a(243,8),a(131,241)],14,5,3)
        for dx,dy,g in [(132,-327,116),(273,-390,94)]:
            p.loft(a, [(88,-121),(122,-167),(dx-45,dy+98),(dx,dy)],
                   [(221,-122),(199,-216),(dx+1,dy+118),(dx,dy)],
                   [175,42,79,21,g,8,47,7,134],65,.92,42)
            p.curve([a(211,-114),a(201,-227),a(dx+3,dy+128),a(dx,dy)],165,1.7)
        for sig in (-1,1):
            v = 232*sig
            p.loft(a,[(155,v),(175,.75*v),(198,.41*v),(178,0)],
                   [(155,v),(181,.76*v),(253,.17*v),(250,0)],
                   [2,91,15,28,173,216,101,12,49,125],42,.8,32)
        for u,v in [(208,0),(160,-173)]:
            p.ellipse(*a(u,v),13*scale,15*scale,16,95,1.7*scale)
            p.line(a(u-6,v-5),a(u+6,v+5),109,1.4*scale)

    for k in range(175):
        r = 176-k
        g = 16+54*exp(-((r-148)/10)**2)+19*sin(r*.11)**8
        p.ellipse(*f(-k*.19,-k*.14),r*scale,r*scale,g+p.rr(-9,16))
    for _ in range(571):
        a = p.rr(1.82,4.43)
        r = p.rr(86,175)
        arc(*f(0,0),r*scale,r*scale,a,a+p.rr(.01,.33),p.rr(14,122),p.rr(.4,1),14)
    for k in range(84):
        a = k*pi/42
        g = 75-46*sin(a)+p.rr(-19,19)
        p.line(f(12+138*cos(a),158*sin(a)), f(68+127*cos(a),148*sin(a)),g,10*scale)
        p.line(f(12+138*cos(a),158*sin(a)), f(68+127*cos(a),148*sin(a)),g+76,.87*scale)
    for radius,c,w in [(159,16,8),(154,103,3),(150,6,8),(144,209,1),(139,6,3),
                       (135,55,9),(121,159,3),(117,9,5),(111,128,2),(107,11,4),(103,194,1)]:
        p.ellipse(*f(66,0),radius*.85*scale,radius*scale,9,c,w*scale)
    for k in range(120):
        a=k*pi/60
        l=124 if k%5 else 119
        p.line(f(66+l*.85*cos(a),l*sin(a)),f(66+116*cos(a),137*sin(a)),
               91-65*sin(a),scale*(1.21 if k%5 else 3.22))
        if k%10==0:
            bead(66+111*cos(a),130*sin(a),4.9)
    for j in range(414):
        a = p.rr(0,2*pi)
        r = p.rr(37,93)
        p.bowed(f(66+85*cos(a),99*sin(a)),f(72+.86*r*cos(a),r*sin(a)),
                (sin(a)*7,-cos(a)*7),p.rr(27,163),p.rr(.46,1.62))
    for j in range(22):
        p.ellipse(*f(83,0),scale*(41-j),scale*(85-.63*j),11+10*j)
    p.ellipse(*f(86,0),9*scale,55*scale,7)
    for j in range(12):
        a = p.rr(3.6,4.26)
        r = p.rr(78,88)
        arc(*f(66,0),.85*r*scale,r*scale,a,a+p.rr(.12,.71),p.rr(93,221),1.43,15)
    if scale>.6:
        glow(*f(83,0),39,108,.42)
    sky.star(*f(71,-42),6*scale)


def repair():
    """A keeper sutures the fissure from the outside."""
    p.layer(26)
    for i in range(-3,13):
        x = i*189
        y = p.ri(-250,-25)
        while y<1040:
            h = p.ri(121,341)
            g = p.rr(26,73)
            p.face([(x,y),(x+185,y),(x+185,y+h-5),(x,y+h-5)],g,51,2,True)
            if p.ri(0,2):
                for j in (13,21,156,164):
                    p.line((x+j,y),(x+j,y+h),g+p.ri(-22,40),p.rr(1,5))
            y += h
    for x in [44,386,1654,1921]:
        pier(x,-33,89,1134,21,46)
    for _ in range(158):
        x,y=p.rr(-200,2143),p.rr(-97,976)
        a = (x,y)
        for j in range(p.ri(3,8)):
            b = p.add(a,(p.rr(-41,30),p.rr(-7,41)))
            p.path(p.serrate([a,b],2,4),p.rr(6,33),1.17)
            a=b
    p.veil(p.clip(.37+p.clouds*.16+p.fog*.11),8)
    seam = [(921,-50),(1018,89),(1003,155),(1148,284),(1169,407),
            (1260,495),(1286,676),(1415,756),(1409,846),(1515,1068)]
    left,right=[],[]
    for s in [-1,1]:
        border = p.serrate([(x+s*(23+85*exp(-((y-502)/203)**2)),y)
                            for x,y in seam],12,12)
        (left if s<0 else right).extend(border)
        for a,b in zip(border,border[1:]):
            d = (s*p.rr(22,158),p.rr(-65,52))
            g=p.rr(23,108)
            p.poly([a,b,p.add(p.mid(a,b),d)],g,5,1.15)
            p.line(b,p.add(p.mid(a,b),d),g+58,.65)
            for j in range(6):
                q=p.mid(a,b,p.rr(0,1))
                p.line(q,p.mid(q,p.add(p.mid(a,b),d),p.rr(.14,.86)),g+p.rr(-47,37),.74)
            if p.ri(0,8)==1:
                e=p.add(a,(s*p.rr(132,476),p.rr(-211,125)))
                p1=p.serrate([a,p.mid(a,e,.44),e],23,45)
                p.path(p.serrate(p1,4,7),10,2.4)
    p.poly(left+right[::-1],243,81,2)
    for side in [left,right]:
        p.path(side,250,3)
        for x,y in side:
            a,b=p.rr(-144,103),p.rr(-45,15)
            p.line((x,y),(x+a,y+b),p.rr(108,245),p.rr(.43,1.32))
    for x,y in seam:
        glow(x,y,143,167,.51)
    # Behind the brightest recess the occupants are already moving.
    p.line((1128,589),(1389,589),115,4)
    p.walker(1226,586,90,120)
    p.walker(1289,586,60,123)
    glow(1246,495,211,216,.31)
    for k,(x,y) in enumerate([(959,17),(995,69),(1078,181),(1148,283),
                               (1281,666),(1356,731),(1413,812),(1455,929),
                               (1497,991)]):
        dx = 94+(k in [3,4])*44
        a,b=(x-dx,y+19),(x+dx,y-33)
        for q in (a,b):
            p.ellipse(*q,23,26,15,75,2)
            p.ellipse(*q,16,18,22,137,1.4)
        p.chain(a,b,9 if k%2 else 14,16)
    for j in range(10):
        a=(857,368+j*26)
        b=(p.rr(1301,1348),p.rr(418,538))
        p.wire(a,b,p.rr(-117,146),32,p.rr(.6,1.3),0)
    glow(781,471,415,474,.46,182)
    watcher(784,519,1.04)
    # Vanishing patrols and stone blown out of the gap.
    for x,y,s in [(409,211,.14),(278,697,.27),(1608,509,.24),(1788,252,.12)]:
        glow(x,y,330*s,326*s,.36)
        watcher(x,y,s)
    for _ in range(132):
        x,y=p.rr(443,1719),p.rr(-43,1012)
        if hypot(x-784,y-510)<310 or hypot(x-1237,y-523)<123:
            continue
        p.stone_cube(x,y,p.rr(2,23),0,p.rr(.42,1.11))


def assembly():
    """An empty seat at the centre of the whole electorate."""
    p.sky(1032,237,52,604,.02,423)
    p.district(lambda x: 417-abs(x-1000)*.282,97,31,216)
    p.veil(.5+p.clip(p.fog*.27),213)
    # Several tiers of the rotunda, with paired shafts in the foreground.
    for j in (0,1,2):
        radius = 946+j*274
        g = 116-43*j
        y = 366+107*j
        for k in range(-13,14):
            angle = (k+(j%2)*.5)*.119
            u = 1000+radius*sin(angle)
            v = y-128*cos(angle)
            h = 155 if j==0 else (238 if j==1 else 566)
            w = radius*.027
            pier(u,v-h,w,h,g,57)
            if j==2:
                p.wire((u,v-71),(1000+radius*sin(angle+.119),v-71),47,g,2,7)
        for offset,c,w in [(31,g-18,84),(50,g-49,11),(0,g-12,14),(-9,g+74,4),
                           (17,g-33,3),(23,g+46,2),(61,g+57,4)]:
            arc(1000,y+offset,radius,128,pi,2*pi,c,w,128)
        for k in range(199):
            t = pi+pi*k/198
            p.lozenge(1000+radius*cos(t),y+128*sin(t)+37,3.5,13,g+18,49,1)
        if j<2:
            p.veil(p.clip(.24+.11*p.fog),204)
    for s in (-1,1):
        for i,w in enumerate((92,145,185)):
            x = 1000+s*(563+213*i)
            y = 582+62*i
            pier(x,-85,w,85+y,51-12*i,54)
            p.chain((x+s*w,-32),(x+s*w*1.1,y),9+2*i,31-i*6)
            for j in range(5):
                p.wire((x+s*111,31*j-134),(x-s*251,j*27-129),
                       p.rr(113,454),p.ri(20,72),p.rr(.46,2.34),5)
    p.veil(p.clip((p.Y-371)/325+.17*p.fog)*.76,163)

    # An oculus high above the floor and the bell no one is left to ring.
    for r, c, w in [(887,26,138),(809,98,7),(774,32,47),(766,96,4),(753,184,3),
                    (713,26,18),(689,101,6),(610,61,12),(598,121,3)]:
        p.ellipse(1000,-30,r,.23*r,None,c,w)
    for k in range(321):
        t = pi*k/320
        def rim(r):
            return (1000+r*cos(t),-30+.23*r*sin(t))
        p.line(rim(826),rim(946),p.ri(48,113),p.rr(.67,1.74))
        if not k%6:
            p.line(rim(718),rim(747),184,3.13)
    beam = np.exp(-((p.X-1000)/(.43*p.Y+168))**2)
    p.veil(.71*p.clip(beam+.094*p.fog),249)
    for _ in range(271):
        u = p.rr(-.72,.72)
        d = p.rr(229,671)
        p.line((1000+249*u,p.rr(-30,177)),(1000+u*(d+123),d),
               p.rr(155,245),p.rr(.39,1.66))
    for x in (982,1018):
        p.chain((x,-7),(x,114),4,27)
    p.carillon(1000,301,.32,31)
    glow(1002,362,276,169,.31)
    # The slate arena is incised with lines of sight and concentric seats.
    cx,cy=1000,680
    for k in range(221):
        a = 2*pi*k/221
        r = (257 if k%4 else 178)
        p.line((cx+r*cos(a),cy+r*.31*sin(a)),(cx+1803*cos(a),cy+630*sin(a)),
               p.rr(32,159),p.rr(.44,1.7))
    for j in range(22):
        p.ellipse(cx,cy,210+j*58,72+j*17,None,59,1.7)
    for j in range(11):
        r = 1311-j*83
        y = 605+j*9
        ry = 191-4*j
        g = 78+j*3
        arc(cx,y,r,ry,pi,pi*2,g-23,27,160)
        arc(cx,y-16,r,ry,pi,pi*2,g+53,3,160)
        for k in range(94):
            t = pi+(k+.5)*pi/94
            x0 = cx+r*cos(t)
            y0 = y-ry*abs(sin(t))
            w = r*.025*abs(sin(t))
            if w<3 or k%12==0:
                continue
            p.line((x0,y0-22),(x0,y0+5),g-49,w)
            p.line((x0-w*.33,y0-21),(x0-w*.33,y0+5),g+4,1.25)
            p.line((x0-w*.53,y0-22),(x0+w*.53,y0-22),g+34,2)
    glow(1000,560,538,272,.84)
    for j in range(7):
        r=342-22*j
        y=710-10*j
        p.ellipse(1000,y,r,.236*r,115+6*j,14+12*j,7)
        p.ellipse(1000,y-5,r,.236*r,156+8*j,240,2)

    # Empty carved chair, no figure or portrait.
    p.poly([(934,624),(943,475),(960,473),(1000,436),(1040,473),
            (1057,475),(1066,624)],19,7,3)
    for s in (-1,1):
        pier(1000+s*58,460,11,189,53,93)
        p.lozenge(1000+s*58,448,8,27,23,102,1.72)
        pier(1000+s*69,567,16,109,26,104)
        p.line((1000+s*57,542),(1000+s*69,569),14,14)
        p.line((1000+s*57,542),(1000+s*69,569),111,2)
        for i in range(4):
            p.path([(1000+s*(49-5*i),595),(1000+s*(49-5*i),480+i*4),
                    (1000,440+i*10)],100-i*18,2)
    p.poly([(943,592),(1057,592),(1065,617),(935,617)],77,7,4)
    for j in (0,1,2):
        p.line((935,618+7*j),(1065,618+7*j),19+14*j,6)
    p.veil(.64*p.clip((p.Y-797)/255),24)
    # The dark ranks in front are interrupted by an aisle to the vacant seat.
    for j in range(10):
        r = 409+114*j
        y = 697+j*14
        ry = 121+j*29
        g = max(12,58-j*6)
        for s in (-1,1):
            a = .518 if s>0 else 1.68
            b = 1.46 if s>0 else pi-.518
            arc(cx,y,r,ry,a,b,g,32,75)
            arc(cx,y-21,r,ry,a,b,g+71,4,75)
            n = int((b-a)*r/59)
            for k in range(n+1):
                t = a+(b-a)*k/n
                x0 = cx+r*cos(t)
                y0 = y+ry*sin(t)
                w = 24*sin(t)
                p.poly([(x0-w,y0-56),(x0,y0-68),(x0+w,y0-56),
                        (x0+w,y0+18),(x0-w,y0+18)],g-6,g-27,3)
                p.path([(x0-w,y0+6),(x0-w,y0-56),(x0,y0-68),(x0+w,y0-56)],g+72,2)
                p.lozenge(x0,y0-38,w*.37,24,g-22,g+36,1.3)
    for k in range(286):
        t = p.rr(0,2*pi)
        r = p.rr(142,866)
        x,y=1000+r*cos(t),512+min(570,r)*sin(t)
        if abs(x-1000)<83 and y>173:
            continue
        w = p.rr(2,6)*(1+r*.00165)
        p.poly([(x-w,y),(x+1.6*w,y-w),(x+w,y+.33*w),(x-w,y+w)],
               p.rr(180,255),p.rr(18,124),.65)



def effigy():
    """The unpainted face of the envoy. Other faces are held in the blank."""
    sky.night(1000,381,159,658,17,1261)
    p.thunder(-217,116,815,989,18,114,0)
    p.cloudbank(1493,39,721,1104,13,159,1)
    for k in range(1301):
        a=p.rr(0,2*pi)
        r=p.rr(213,536)
        d=r+p.rr(14,266)
        p.line((1000+cos(a)*r,354+sin(a)*r),(1000+cos(a)*d,354+sin(a)*d),
               p.rr(48,207),p.rr(.31,1.12))
    p.district(lambda x: 746-abs(x-1000)*.19,68,41,161)
    glow(1000,338,604,440,.43,214)
    # The mantle is woven from backward impressions of different streets.
    for s in (-1,1):
        def f(x,y):
            return (1000+s*x,y)
        fabric=[[(56,127),(256,187),(159,351),(198,471)],
                [(36,162),(176,231),(184,439),(249,578)],
                [(28,168),(212,268),(97,384),(162,564)],
                [(66,153),(273,187),(206,442),(126,526)]]
        for a,b in zip(fabric,fabric[1:]):
            p.loft(f,a,b,[6,83,14,63,29,133,29,12],47,.89,55)
        p.poly([f(0,431),f(127,362),f(214,471),f(271,533),f(414,611),
                f(538,886),f(511,1073),f(0,1042)],22)
        for i in range(12):
            v=i*31
            a=[(95+4*i,347),(117+11*i,586),(97+v,597),(51+v*1.37,1084)]
            b=[(154+3*i,338),(153+12*i,564),(158+v,587),(125+v*1.37,1048)]
            p.loft(f,a,b,[9,31,73,38,11,46,17],27,.86,31)
            if i%3==0:
                p.curve([f(*q) for q in a],94,1.21)
        for k in range(22):
            v=k*8
            p.bowed(f(201,436+v),f(4,679+v),(-61*s,65),
                    p.rr(31,112),p.rr(.62,2.91))
        for j in range(4):
            p.loft(f,[(116,410+j*9),(183,618),(437,541+j*17),(548,817)],
                   [(143,378+j*21),(327,584),(459,507+j*24),(594,828)],
                   [12,96,39,17,43,9],42,.72,24)
    # A featureless oval, not a skull. Retain the cloudlike paper within it.
    head=p.cubic((1000,107),(772,88),(791,407),(941,489))
    head+=p.cubic((941,489),(978,521),(1018,521),(1059,489))
    head+=p.cubic((1059,489),(1209,407),(1228,88),(1000,107))
    p.poly(head,231,8,5.2)
    for i in range(22):
        q=i/220
        p.path([p.mid(t,(1000,308),q) for t in head],p.rr(39,211),p.rr(.65,1.39))
    # Small profiles around the edge never quite resolve into a portrait.
    for s in (-1,1):
        for j in range(5):
            x=1000+s*(119-abs(j-2)*16)
            y=186+54*j
            p.walker(x,y+41,p.rr(39,59),p.ri(131,206))
            glow(x,y,54,71,.31,232)
    glow(1000,288,166,211,.51)
    for sign in (-1,1):
        p.glove(502 if sign==1 else 1498,788,sign,.286,.916)


def duplicate():
    """Two casts of one concrete island, the second receding in distance."""
    sky.night(1190,383,169,472,24,1762)
    p.cloudbank(-159,113,771,862,33,168,0)
    p.cloudbank(1496,116,551,848,28,146,1)
    sky.moon(1098,193,98,phase=-.41,angle=-.42,light=221)
    # Same towers, cranes, suspended streets and empty square in both casts.
    def island(x,y,s,shadow):
        def q(u,v):
            return x+s*u,y+s*v
        for j in range(26):
            u=233*sin(j*7.51)
            yy= -296+73*cos(j*8.76)+abs(u)*.68
            p.block(*q(u,yy),s*(16+6*(j%6)),s*(65-yy),shadow+21,47,1)
        for j in range(5):
            u=-186+94*j
            v=-306+97*cos(4*j)
            p.spire(*q(u,v),55*s,-v*s,shadow+13,2,71)
        p.keep(*q(19,-462),201*s,shadow,68)
        for sgn in (-1,1):
            u=sgn*212
            p.spire(*q(u,-267),39*s,309*s,shadow+13,2)
            for j in range(4):
                p.wire(q(u,-267+7*j),q(0,-428+6*j),s*(156+j*14),shadow-14,1.43)
        p.poly([q(-283,0),q(-214,-68),q(-91,-32),q(73,-44),q(243,-56),q(276,11),
                q(145,134),q(40,148),q(9,211),q(-59,162),q(-201,119)],shadow-22)
        for k in range(45):
            u=k*11-243
            h=44+(266-abs(u))*.57+35*sin(k*17)
            p.block(*q(u,6),s*13,s*h,shadow+11*sin(k*31),46,1,False)
            if not k%3:
                p.line(q(u,h+6),q(u,h+78+27*cos(k*91)),shadow-15,s*1.36)
        for j in [-22,-11,6,23]:
            p.line(q(-271,j),q(271,j),shadow-19,7*s)
            p.line(q(-274,j-4),q(274,j-4),shadow+68,2*s)
        for k in range(17):
            p.walker(*q(61+k*9,-36),s*(15+cos(k*4)*6),shadow-24)
    seed=p.rnd.getstate()
    island(1454,533,.79,94)
    p.veil(p.clip(.24+.11*p.fog),176)
    p.rnd.setstate(seed)
    island(603,601,1.15,52)
    # The sound travels along a delicate, sagging bridge and wakes the other eye.
    def at(t,margin=0):
        return (854+436*t,595-79*t+103*t*(1-t)+margin)
    for h,c,w in [(0,22,11),(-7,129,1.3),(-42,19,1.81),(-37,19,.85),(11,16,3)]:
        p.path([at(k/186,h) for k in range(187)],c,w)
    for j in range(23):
        p.line(at(j/22,6),at(j/22,-45),25,1.71)
    for j in range(6):
        u=1024+63*j
        v=567-9*j
        arc(u,v,15+4*j,47+15*j,-1.26,1.17,214,1.3,69)
    glow(1441,232,71,56,.39,241)
    sky.star(1441,232,4.3,236)
    p.veil(.84*p.clip((p.Y-693)/289+p.fog*.07),27)
    glow(591,741,124,118,.59,202)
    p.promontory(557,849)
    p.traveler(597,841,181,'listen')
    p.stone_cube(655,694,5.4,1,1.03)
    for k in range(11):
        arc(662,697,15+k*9,19+k*12,-.83,.89,p.rr(89,204),1.2,31)


def outside():
    """Each lintel has a bridge. The nearest door is still ajar by a handspan."""
    p.sky(1139,406,41,536,.13,642)
    p.district(lambda x:697-.32*abs(x-1015),101,39,211)
    p.veil(p.clip(.45+p.fog*.12),194)
    for j in range(4):
        p.bridge((-129,421+182*j),(2130,249+143*j),17-j,95-j*12,.87)
    p.veil(.49+.15*p.fog,213)
    for x in (244,1548,1789):
        pier(x,-108,161,1325,42,46)
        for j in range(6):
            y=129+173*j
            p.poly([(x-32,y),(x-32,y-96),(x+33,y-96),(x+33,y)],p.ri(89,197),16,5)
            p.line((x-36,y+2),(x+38,y+2),185,3.1)
            p.line((x-27,y-66),(x-27,y-14),37,4)
            p.wire((x-36,y),(994,529+j*65),41,38,1,11)
    glow(1054,419,435,489,.42,219)
    def deck(t,w):
        u=.41+t*.59
        return 1071+(w*439-209)*u,616+t*t*488
    for j in range(45):
        t=j/45
        a=deck(t,0)
        b=deck(t,1)
        c=deck(t+1/45,1)
        d=deck(t+1/45,0)
        p.poly([a,b,c,d],p.rr(49,121),8,1)
        p.line(a,b,149,1.21)
        for _ in range(16):
            v=p.rr(.01,.98)
            p.line(p.mid(a,b,v),p.mid(d,c,v),p.rr(19,97),.71)
    for s in (0,1):
        for j in range(14):
            a=deck(j/13,s)
            b=deck((j+1)/13,s)
            p.line(a,p.add(a,(0,-66-j*2)),26,3.12)
            p.wire(p.add(a,(0,-61-j*2)),p.add(b,(0,-63-j*2)),9,14,2)
    # The open doorway with deeply recessed reveals.
    x,y=866,141
    for dx,dy,w,c,h in [(-98,-58,625,21,571),(-76,-39,585,98,541),
                         (-65,-31,558,36,530),(-38,-11,502,82,512),(-26,-2,479,12,498)]:
        p.poly([(x+dx,y+dy),(x+dx+w,y+dy),(x+dx+w,y+dy+h),(x+dx,y+dy+h)],c,8,4)
    for u in (793,829,1336,1368):
        pier(u,133,27,533,49,86)
    opening=[(866,169),(1289,169),(1289,629),(866,629)]
    p.poly(opening,234,5,3)
    p.poly([(866,169),(1198,207),(1198,593),(866,629)],27,8,5)
    for dx in [11,19,28,41,45,83]:
        w=332-dx
        p.path([(866+dx,618-dx),(866+dx,170+dx),(866+w,207+dx),
                (866+w,592-dx),(866+dx,618-dx)],59 if dx%2 else 14,3)
    for i in range(364):
        u=p.rr(889,1187)
        v=p.rr(233,554)
        p.line((u,v),(u,min(572,v+p.rr(6,113))),p.rr(16,66),.71)
    glow(1235,367,91,206,.38)
    # Four fingers curl round the inside edge. No handle on this side.
    p.poly([(1193,369),(1212,365),(1223,375),(1229,403),
            (1226,434),(1219,453),(1213,447),(1210,422),(1190,413)],96,9,2.4)
    for j in range(4):
        v=369+13*j
        u=1197-7*sin(j*.94)
        p.ellipse(u-5,v,19-j,7,126,12,2)
        p.line((u+11,v-4),(u+14,v+4),78,2.1)
        p.bowed((u-17,v+3),(u+9,v+4),(5,-1),52,1.36)
        p.curve([(u-21,v),(u-16,v-7),(u+8,v-5),(u+11,v)],239,2)
        p.line((u-14,v-4),(u-15,v+4),58,1.2)
    p.traveler(997,868,209,'give')
    for x in [173,467,1616,1831]:
        p.chain((x,-137),(x-39,1139),19 if x==467 else 31,19)
    for s in (-1,1):
        for j in range(7):
            p.wire((1071+1011*s,159+j*106),(1067+s*472,798+j*29),p.rr(167,313),19,2.1,7)


def draw(i):
    [vacancy, repair, assembly, effigy, duplicate, outside][i-12]()
