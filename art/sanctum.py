"""The two large encounter leaves. All coordinates refer to the copper sheet.
Called by wayfarer after preparing the stochastic grain and brush palette.
"""
from math import sin, cos, pi, sqrt, exp
import numpy as np

from plates import (line, path, stroke, poly, lozenge, ellipse, wire, cubic,
                    spire, bridge, mid, sub, add, mul, clip, mix, serrate)
from remains import iron, arc

TAU = pi*2


def clock(w, x, y, radius, flame=False):
    """Seven concentric scales. The tiny serrations on the teeth catch white ink."""
    r, q = w.r, radius
    def at(t,d):
        return x+q*d*sin(t),y-q*d*cos(t)
    def rim(d,tone,edge=None,thick=.01):
        ellipse(x,y,q*d,q*d,tone,edge,q*thick)
    rim(1.08,18,3,.022)
    for i in range(96):
        a=TAU*i/96
        t,b=a-.021,a+.021
        h=1.22 if i%6==0 else 1.12
        poly([at(t,1),at(t,h),at(b,h),at(b,1)],r(21,71),6,q*.006)
        line(at(t,1.04),at(t,h),173,q*.011)
    for d,c,e,t in [(1.04,42,146,.009),(1,8,218,.012),(.948,66,116,.007),
                    (.913,17,6,.027),(.778,9,157,.011),(.724,65,139,.01),(.65,7,2,.013)]:
        rim(d,c,e,t)
    for i in range(180):
        t=TAU*i/180
        line(at(t,.793 if i%5==0 else .845),at(t,.92),r(107,202),max(.67,q*.007))
    for i in range(12):
        a=TAU*(i+.5)/12
        line(at(a,.65),at(a,.771),180,q*.022)
        for k,g in [(.043,22),(.028,184),(.013,11)]:
            ellipse(*at(a,.716),q*k,q*k,g)
    if flame:
        for j in range(425):
            t=r(0,TAU)
            line(at(t,.097),at(t,r(.38,.667)),r(143,252),r(.38,1.66))
        rim(.58,None,225,.018)
        # The fixed vertical pupil of the keeper.
        for s in [-1,1]:
            points=cubic((x,y-q*.55),(x+q*s*.382,y-q*.187),
                         (x+q*s*.339,y+q*.189),(x,y+q*.555))
            poly(points,233,16,q*.013)
            stroke(points,7,q*.037)
        for i in range(97):
            f=r(-1,1);a=.182*(1-f*f)
            for s in (-1,1):
                line((x+s*q*a,y+q*f*.48),(x+s*q*a*.41,y+q*f*.31),r(71,202),.77)
        ellipse(x,y,.074*q,.338*q,4,8,1)
        ellipse(x-.047*q,y-.076*q,.021*q,.058*q,230)
    else:
        for i in range(24):
            a=TAU*i/24
            poly([at(a-.083,.61),at(a,.18),at(a+.081,.61)],r(63,112),24,.95)
            line(at(a,.31),at(a,.629),163,.9)
        for a in (.555,4.61):
            poly([at(a+.121,.13),at(a,.674),at(a-.111,.13),at(a+pi,.15)],11,208,.92)
        rim(.135,12,174,.011);rim(.06,181)


def bell(w,x,y,s):
    """Turning marks follow the profile of the skirt, even under the lip."""
    r=w.r
    f=w.transform(x,y,s)
    iron(f(0,-481),f(0,-185),20*s,20,bolts=8)
    for h in [-297,-282,-249,-215,-209]:
        ellipse(*f(0,h),34*s,8*s,28,144,s)
    for side in (-1,1):
        path([f(0,-204),f(33*side,-253),f(71*side,-251),f(40*side,-187)],12,16*s)
    profiles=[(7,-198),(40,-202),(93,-174),(104,-142),(113,-47),
              (132,16),(154,45),(184,72),(189,94)]
    def xy(j,a):
        d,h=profiles[j]
        return f(d*sin(a),h+d*.178*cos(a))
    for i in range(155):
        a=-pi/2+i*pi/155
        shine=12+19*abs(sin(a))**5+143*exp(-((a-.525)/.359)**2)+21*exp(-((a+1.1)/.253)**2)
        for j in range(len(profiles)-1):
            c=shine+r(-9,9)
            poly([xy(j,a),xy(j+1,a),xy(j+1,a+.023),xy(j,a+.023)],c)
            line(xy(j,a),xy(j+1,a),c+r(-56,33),r(.46,1.34)*s)
    for k in [1,2,3,5,6,7,8]:
        for delta,c,b in [(0,3,7),(-3,132,1.55),(5,44,2.35)]:
            path([add(xy(k,-pi/2+pi*i/78),(0,delta*s)) for i in range(79)],c,b*s)
    for j in range(-7,8):
        a=j*.186
        q=mid(xy(3,a),xy(4,a),.51)
        k=cos(a)
        lozenge(*q,7*k*s,21*s,15,99,.99*s)
        lozenge(*q,4*k*s,10*s,103)
    for q,c,e in [(183,6,8),(169,14,106),(154,5,20)]:
        ellipse(*f(0,94),q*s,q*s*.169,c,e,s*2)
    iron(f(-8,84),f(-50,164),15*s,16,bolts=3)
    ellipse(*f(-51,166),27*s,27*s,18,8,s*3)
    for j in range(7):
        stroke(arc(*f(-51,166),(24-j)*s,(24-j)*s,-1.11,.6,22),124-j*11,1.63*s)


def organ(w):
    r=w.r
    # Long cables, fluted spires and blind windows on both halves of the organ.
    for side in (-1,1):
        def a(u,v):
            return 872+u*side,363+v
        for j in range(9):
            x=222+j*37
            wire(a(x,-602),a(x+32,16),29,39,r(.64,2.53))
        for i in range(29):
            t=i/28
            end=326-174*t+39*sin(8*t)
            dest=a(end,-336+537*t)
            origin=a(0,53)
            iron(origin,dest,r(6,13),30,2.9)
            if not i%2:
                iron(dest,a(end*1.27,-403+611*t),7,41,1.2)
        for i in range(11):
            u=114+i*39
            z=(i-5)/5
            h=-175-88*cos(z*3.12)-r(0,38)
            x,y=a(u,h)
            spire(x,y,55 if i%2 else 41,247,43,1,58)
            lozenge(x,y-16,3.4,29,12,101,1)
        for i in range(8):
            k=i/7
            x,y=a(99+425*k,109-179*k)
            z=a(130+434*k,234-154*k-210*k*k)
            iron((x,y-164),z,26,43,7,8)
            wire(z,a(22,209),143,23,1.46,5)
            wire((x,y-45),a(55,181),69,29,2)
            if i in [3,5,7]:
                line(z,add(z,(0,73)),13,2.3)
                lozenge(*add(z,(0,74)),7.1,27,8,151,1)
        for j in range(3):
            iron(a(69,147+j*24),a(561,-69+j*35),25,31,14,19)
        for i in range(19):
            h=130+i*21
            iron(a(h,160-i*10),a(h+28,192-i*10),6,124)
        clock(w,*a(333,-18),137)
        for i in range(4):
            wire(a(395,106),a(614+71*i,-474),r(127,277),14,1.3+1.7*(i%2),4)
    for i in range(-11,12):
        k=abs(i)/11;x=872+i*11.1
        iron((x,379),(x+77*(k-.44)*i/11,635-k*83+26*sin(i)),9,31,2.5,3)
    clock(w,872,383,155,True)
    for i in range(9):
        x=872+(i-4)*21
        poly([(x-10,217),(x,68+69*abs(i-4)/4),(x+11,215)],17,79,1.6)
        line((x-3,216),(x,104+65*abs(i-4)/4),166,1.3)
    lozenge(872,148,26,76,24,170,1.3)
    lozenge(872,148,11,42,211,29,2)


def vigil(w, form=0):
    """A great pendulum over a broken court. The foreground bell is optional."""
    X,Y,r,p=w.X,w.Y,w.r,w.p
    w.sky(930,332,743,451,77,2)
    w.skyline(583,272,104,.17)
    w.fog(823,666,1041,354,.86,207)
    w.burst(872,373,176,810,1600,(139,252))
    for q in [303,326,329,383,456,481,496,571]:
        ellipse(872,373,q,q,None,r(104,178),r(.61,1.44))
    w.fog(927,319,465,502,.67,250)
    w.lift()
    if not form:
        organ(w)
    else:
        import apparitions
        (apparitions.black_tide, apparitions.crown)[form-1](w)
    w.lay(1 if not form else 4 if form==1 else 3)
    w.fog(782,685,514,131,.77,238)
    w.lift()
    # Parted curtains of masonry, with a broken floor converging under the dial.
    w.flank(-64,1,-209,19);w.flank(1652,-1,-91,34)
    bridge((7,728),(1643,623),21,58,.79,True)
    for i in range(25):
        x=r(296,1584)
        wire((x,648),(x+r(-45,28),1070),r(19,46),22,r(.49,2.24))
    w.lay(1)
    w.fog(978,721,892,156,.64,220)
    w.lift()
    for i in range(21):
        t=i/21;v=(i+1)/21
        def q(k,s):
            return 853+s*(114+k*k*1198),666+407*k*k
        w.pavement(q(t,-1),q(t,1),q(v,1),q(v,-1),183-142*t,14)
        for s in (-1,1):iron(q(t,s),q(v,s),7+11*t,23)
    w.lay(2)
    # The expanding impact is a pair of thin luminous rings over the ground.
    for ra,rb in [(540,78),(891,158)]:
        for j in range(16):
            d=r(-11,11) if j>2 else 0
            ellipse(864,665,ra+d*2,rb+d,None,238 if j<4 else r(134,224),5.1 if j==0 else r(.51,1.7))
    w.fog(735,711,549,54,.59,237)
    # Displaced joints run all the way to the cut edge of the plate.
    for k in range(8):
        f=1-(k*.12)**.71
        u,v=(k-3.5)*213+851,810+f*219
        path(serrate([(u,v),mid((u,v),(852,681),.36),mid((u,v),(852,681),.7)],1.43,4),47,1.21)
        for q in range(31):
            p0=mid((u,v),(852,681),r(.02,.27))
            z=(p0[0]+r(-71,81),p0[1]+r(-9,11))
            line(p0,z,r(51,145),r(.38,1.15))
    for q in range(148):
        x,y=r(41,1060),r(865,997)
        line((x,y),(x+r(6,127),y+r(-1,1)),r(37,113),r(.36,1.13))
    w.fog(1110,614,261,167,.86,246)
    w.lift()
    iron((3,35),(493,35),26,22,bolts=13)
    iron((61,383),(436,36),18,21,bolts=8)
    for i in range(5):wire((278+i*8,-219),(213+i*2,482),r(71,237),16,r(1.4,3.6),13)
    bell(w,243,495,1.18)
    for j in range(3):
        x=213+j*.8
        stroke(arc(x,491,184-j*2,143-j*2,.19,1.88,81),96-j*6,1.1)
    for k in range(3):
        a=.51+k*.14
        stroke(arc(182,554,413+83*k,233+k*38,-.16,a,71),55,1.2)
        stroke(arc(182,555,412+83*k,233+k*38,-.16,a,71),235,.9)
    w.lay(1)
    w.fog(242,747,316,137,.36,57)
    for j in range(174):
        f=r(.02,1);x=1324-r(41,219)*f
        line((x,834+f*27),(x+143*f,919+177*f),r(7,52),r(.51,1.71))
    w.wanderer(1204,522,.827,'rise',-.025,-1)
    w.star(1078,409,23)
    veil=clip((abs(X-840)-541)/281+.034*p.fog+clip((Y-817)/372))
    w.veil(.65*veil,7)


def loggia(w,x0,y0,half,depth,span,bays,base):
    """A full ring of bays in projection. Elliptical rims rise with the camera."""
    r=w.r
    def point(t,h=0,delta=0):
        v=cos(t)
        bend=1+h*.00041
        return (x0+(half+delta)*bend*sin(t),y0+h-(depth+delta*.118)*v)
    x,y=point(-pi/2)
    # The far façade under the arcade.
    ns=96
    def track(h,delta=0):
        return [point(pi*(j/ns-.5),h,delta) for j in range(ns+1)]
    poly(track(0)+track(span)[::-1],base-38)
    for i in range(bays):
        a=pi*(i/bays-.5);b=a+pi/bays;t=(a+b)*.5
        tone=base+46*max(0,cos(t+1.02))-.49*base*max(0,sin(t))
        def xy(u,v):return point(mix(a,b,u),span*v)
        poly([xy(0,.06),xy(1,.06),xy(1,.95),xy(0,.95)],tone-33,29,1.3)
        def arch(v,d=.415):
            return xy(.5+d*cos(v),.451-.267*sin(v)*d/.415)
        shape=[arch(pi*j/23) for j in range(24)]
        poly(shape+[xy(.085,.923),xy(.915,.923)],tone*.219,15,1.17)
        for k in range(14):
            s=pi*k/14;f=pi*(k+1)/14
            poly([arch(s),arch(s,.487),arch(f,.487),arch(f)],tone+r(-24,12),tone-64,1.17)
            line(arch(s),arch(s,.49),tone+33,.8)
        for d,c,k in [(.4,13,3.5),(.446,base-29,1.4),(.494,tone+56,2)]:
            path([arch(pi*j/26,d) for j in range(27)],c,k)
        for k in range(17):
            u=r(.135,.843)
            line(xy(u,.88),xy(u,r(.496,.91)),r(7,56),r(.41,1.29))
        if i%3!=1:
            sx,sy=xy(.51,.665);ss=span*.012
            lozenge(sx,sy,ss*2.4,ss*12,97,23,.84)
            ellipse(sx,sy-ss*11,ss*1.7,ss*2.2,130,52,.82)
            ellipse(sx,sy-ss*13,ss*4.1,ss*1.29,None,171,1.2)
            for j in [-1,1]:
                stroke(cubic((sx,sy),(sx+j*ss*5,sy-ss*5),(sx+j*ss*3,sy-ss*8),
                             (sx+j*ss*6,sy-ss*12)),147,ss*1.86)
        for k in range(12):
            u=(k-6)*.012
            line(xy(u,.44),xy(u,.985),tone*(.69+.31*cos((k-3)*.409)),1+.013*span)
            if k%3==0:line(xy(u,.44),xy(u,.985),tone*.42,.77)
        for f,bw in [(.432,.139),(.447,.122),(.466,.099),(.892,.088),(.91,.103),(.923,.128)]:
            line(xy(-bw,f),xy(bw,f),tone-70,5)
            line(xy(-bw,f),xy(bw,f),tone+34,1.46)
        for side in (-1,1):
            z=xy(.119*side,.415)
            ellipse(*z,3.24,3.15,tone*.72,tone+48,1.18)
        for j in range(6):
            u=.04+j*.157;v=r(.09,.145)
            line(xy(u,v),xy(u+.152,v),tone+r(-44,7),r(.6,2.24))
    for h,k,t,c in [(0,12,15,base*.52),(.034,12,3,base+69),(.053,7,2,base-55),(.088,0,5,base+21),
                    (.942,0,5,base+15),(.957,8,8,base-64),(.985,12,5,base+27),(1,13,2,base*.7)]:
        path(track(h*span,k),c,t)
    for i in range(192):
        a=pi*(i/192-.5)
        line(point(a,.014*span,10),point(a,.06*span,11),r(base-111,base-35),1.31)


def ivory(w):
    X,Y,r,p=w.X,w.Y,w.r,w.p
    w.sky(692,202,893,612,68,1)
    w.skyline(714,216,83,-.12)
    w.fog(718,638,950,429,.76,242)
    w.burst(843,290,336,691,1402,(124,239))
    w.lift()
    for j in reversed(range(8)):
        h=161-j*9.1;y=556-165*j+4.56*j*j
        loggia(w,997-j*21,y,552-31*j,6+34*j,h,19,122+8*j)
    for j in range(2):
        loggia(w,1019+j*15,715+178*j,574+28*j,-34-21*j,183+7*j,19,93-j*17)
    w.lay(1)
    # Cloud banks run diagonally through the tower, erasing its upper storeys.
    w.veil(.67*clip((238-Y)/310+.16*p.clouds+.122*p.fog),237)
    p.cloudbank(-213,-116,998,1001,27,223,2)
    w.fog(897,731,882,154,.93,228)
    w.fog(1065,531,300,212,.63,253)
    w.burst(1053,524,21,375,1280,(118,255))
    for i in range(4):ellipse(1058,502,241+i*5,241+i*5,None,83 if i%2 else 231,1.19)
    # A suspended sun. Three attendant seals are the three possible choices.
    for i in range(154):
        a=i*TAU/154
        line(w.radial((1058,502),a,189),w.radial((1058,502),a,211+(i%7==0)*21),77,1.34)
    w.lift()
    for s in (-1,1):
        for j in range(4):
            x=1059+s*(126+j*7)
            wire((x,487),(x+s*193,-34),r(128,273),38,1+j*.39)
    for j in range(21):
        k=j/21
        wire((984+j*7,525),(1026+j*3,747),r(84,227),37,1.07)
    w.seal(1058,502,155,155,light=202)
    for i in (-1,0,1):
        x=1058+i*169;y=241+64*abs(i)
        w.seal(x,y,42,42,light=236)
        ellipse(x,y,22,22,9,161,1.27)
        if i<0:
            for j in range(8):
                a=j*pi/4
                ellipse(*w.radial((x,y),a,12),3.4,3.4,244)
            ellipse(x,y,6,6,228)
        elif i>0:
            for side in (-1,1):
                for n in range(4):
                    path([(x,y-6+n*5),(x+side*(17-n),y-15+n*5)],221,2.34)
        else:
            lozenge(x,y,8.5,19,250)
            lozenge(x,y,18,6,240)
        line((x,y-68),(x,y-271),36,1.6)
        lozenge(x,y-63,4.56,18.2,18,194,.74)
    w.lay(1)
    w.fog(1058,504,59,66,.997,249)
    w.star(1058,502,114)
    for q in [48,67,87]:
        ellipse(1058,502,q,q,None,239,1.49)
    w.lift()
    def edge(t,u):
        scale=1/(1+8.45*t)
        return 1079-(581-u*861)*scale,629+scale*432
    def spot(t,u,h):
        return add(edge(t,u),(0,h/(1+8.45*t)))
    for j in range(23):
        a,b=j/23,(j+1)/23
        k=1/(1+a*8.45)
        for s in (-1,1):
            poly([edge(a,s),edge(b,s),spot(b,s,320),spot(a,s,380)],37,18,1.42)
            iron(spot(a,s,322),spot(b,s,211),17*k,30,bolts=4)
            iron(edge(b,s),spot(a,s,244),25*k,68,10*k,4)
    for j in reversed(range(23)):
        a,b=j/23,(j+1)/23
        k=1/(1+a*8.45)
        w.pavement(edge(b,-1),edge(b,1),edge(a,1),edge(a,-1),186-109*k,10)
        for s in (-1,1):
            iron(edge(b,s),edge(a,s),31*k,92,bolts=3)
            iron(spot(a,s,-151),edge(a,s),17*k,38,bolts=3)
            wire(spot(a,s,-127),spot(b,s,-127),24*k,14,4*k)
            if j%4==0:w.lamppost(*edge(a,s),k*1.1)
    w.lay(2)
    w.fog(569,660,264,234,.77,235)
    for i in range(121):
        x=r(371,597)
        line((x,849+r(1,39)),(x-521,1111+r(1,59)),r(11,46),r(.46,2.27))
    w.wanderer(496,529,.827,'home')
    w.lift()
    w.lamppost(57,1084,2.227)
    for j in range(2):
        wire((81,691+43*j),(-115,799),79,31,3.15,6)
    for j in range(7):
        wire((0,434+j*22),(237,70-31*j),r(71,253),14,1.16+j*.29,7)
    w.lay(1)
    w.veil(.43*clip((abs(X-838)-618)/213+.08*p.fog),4)
