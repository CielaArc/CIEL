"""Six visions from above the city. Measurements in the original plate field."""
from math import cos, sin, hypot, pi, exp, sqrt, tau

import numpy as np
from PIL import ImageOps

import plates as p
from nocturnes import night, moon, star


def halo(x, y, r, strength, c=249):
    p.veil(strength * np.exp(-((p.X-x)**2+(p.Y-y)**2)/r**2), c)


def polar(x, y):
    return lambda a, r: (x+r*cos(a), y+r*sin(a))


def drum(x, y, r, width, n, c, pins=12):
    """Deep keyed masonry ring, stepped rebates and an inset scale."""
    f = polar(x, y)
    for i in range(n):
        a, b = tau*i/n, tau*(i+1)/n
        col = c - 34*cos(a-1) + p.rr(-18, 17)
        p.poly([f(a,r-width), f(a,r), f(b,r), f(b,r-width)], col, 6, 1.5)
        p.poly([f(a,r-width*.72), f(a,r-width*.36), f(b,r-width*.36), f(b,r-width*.72)], col*.34)
        p.line(f(a,r-width), f(a,r), col+71, .92)
        for _ in range(11):
            u = p.rr(a, b)
            p.line(f(u,r-p.rr(0,width*.2)), f(u,r-p.rr(width*.4,width)), col+p.rr(-51,44), p.rr(.3,1.13))
        if i % (n//pins) == 0:
            for v, h, color in [(width*.72, width*.46, 12), (width*.52, width*.43, 65), (width*.24, width*.32, 21)]:
                t = h/r*.5
                p.poly([f(a-t,r+v*.48),f(a+t,r+v*.48),f(a+t,r-v),f(a-t,r-v)],color,4,1)
                p.line(f(a-t,r+v*.48),f(a-t,r-v),190,1.4)
            p.ellipse(*f(a,r-width*.13),width*.051,width*.051,218,8)
    for u, col, w in [(0,15,3),(.068,177,1),(.24,17,3),(.28,135,1.3),
                      (.73,204,2.1),(.78,5,3),(.97,149,1),(1,7,2)]:
        t = r-width*u
        p.ellipse(x,y,t,t,None,col,w)
    for j in range(n*3):
        a = tau*j/(n*3)
        p.line(f(a,r-.72*width),f(a,r-(.33 if j%6==0 else .51)*width),p.rr(114,228),2.25 if j%6==0 else .87)


def meridian():
    # The upright piers and the split sun echo src/eclipse.hpp.
    x,y = 1000,424
    night(x,y,145,546,13,3050)
    p.thunder(-262,-70,986,946,7,137)
    p.cloudbank(1133,-137,988,1155,9,129,3)
    p.district(lambda u: 730-.00057*(u-1000)**2, 76, 31, 205)
    p.bridge((34,707),(1995,672),28,55)
    p.veil(p.clip((p.Y-373)/429+.12*p.fog)*.93,213)
    for side in [-1,1]:
        for k in range(4):
            u = x+side*(478+96*k)
            p.spire(u, -290+61*k,137 if k==0 else 93,1500,86-k*9,2)
            for j in range(3):
                p.wire((u+side*j*7,-15),(x+side*(230+j*27),176+18*k),49+k*17,18,.84,8)
        for k in range(7):
            p.block(x+side*(435+25*k),584-k*32,49,599,43+k*6,64,2)
        for j in range(5):
            a=(x+side*(430+12*j),158+j*87)
            p.block(*a,80,29,60,61,2,False)
            p.chain(a,(x+side*(311+20*sin(j)),y-126+63*j),8,20)
    halo(x,y,331,.97)
    f=polar(x,y)
    for k in range(1700):
        a=p.rr(0,tau)
        d=132+p.rr(0,1)**3*170
        p.line(f(a,d),f(a,d+p.rr(15,285)),p.rr(139,254),p.rr(.33,1.43))
    drum(x,y,391,64,120,70,24)
    # The opening of the atrium frames a remote eclipse through storm cloud.
    p.ellipse(x,y,151,151,7,234,2)
    halo(x-107,y-103,47,.73)
    fog = np.exp(-((p.Y-538+14*p.clouds)/51)**2)
    p.veil(.64*fog*p.clip(.49+p.fog*.38),228)
    p.veil(p.clip((p.Y-582)/262+.06*p.clouds)*.83,221)
    for s in [-1,1]:
        for k in range(4):
            u=x+s*(656+111*k)
            p.spire(u,193-152*k,151,1900,43,2)
            p.wire((u,81+115*k),(x+s*423,694),147,20,2,5)
        p.bridge((x+s*32,751),(x+s*1048,865),9,44,2.14,True)
    # The roof stair narrows to the breadth of a single witness.
    for j in range(42):
        t=(j/39)**2.4
        h=754+255*t
        w=50+467*t
        p.poly([(x-w,h),(x+w,h),(x+w,1030),(x-w,1030)],p.ri(17,37))
        p.line((x-w,h),(x+w,h),p.ri(137,208),1.2+t*1.4)
        for k in range(15):
            u = p.rr(-w,w)
            p.line((x+u,h+1),(x+min(w,u+p.rr(3,49)),h+2),p.ri(49,124),p.rr(.5,2.3))
        if j%4==1:
            for s in (-1,1):
                p.block(x+s*w,h-13-36*t,7+21*t,71+891*t,27,83,2,False)
    p.traveler(1000,780,95,'staff')
    for u in [67,215,1787,1889]:
        p.chain((u,-5),(u+p.ri(-71,61),1040),p.rr(15,32),14)


def backstreet():
    # Sweep sections of a street around a half-twist. Project both curbs and
    # the cross-streets with a common lens so the pavement becomes the soffit.
    p.sky(1261,329,87,780,.22,501)
    p.district(lambda u:725-.31*abs(u-1087),135,23,172)
    p.bridge((-5,681),(2015,593),30,127)
    p.veil(.72*p.clip(.63+(p.Y-486)/270+p.fog*.15),238)
    p.use(ImageOps.flip(p.page))
    p.district(lambda u:1214-.61*abs(u-1071),81,43,218,2)
    p.use(ImageOps.flip(p.page))
    for x,y,w in [(95,-520,221),(233,-24,81),(1645,191,110),(1852,-95,176),(1961,-150,161)]:
        p.spire(x,y,w,1700,56,2)
    halo(1015,476,583,.47)
    p.district(lambda u:944-.1*abs(u-1058),121,36,206,2)
    p.bridge((324,857),(2048,771),17,82,1.83)
    for x in [467,1529]:
        p.spire(x,384,76,780,112,2)
    p.veil(p.clip((p.Y-450)/516+.11*p.clouds)*.72,161)
    def view(t, u, v=0):
        turn=t*.5-.57
        r=518+87*cos(2*t)+u*cos(turn)-v*sin(turn)
        h=182*sin(2*t+.42)+u*sin(turn)+v*cos(turn)
        z=r*sin(t)
        lens=1640/(1640-z)
        return (1005+lens*r*cos(t),458+lens*(.35*z-h))
    steps=218
    def slab(i):
        a,b=tau*i/steps,tau*(i+1.032)/steps
        def pos(f,u,v):
            return view(p.mix(a,b,f),u,v)
        def face(u,h,v,k,grey,ink):
            path=[pos(0,u,h),pos(0,v,k),pos(1,v,k),pos(1,u,h)]
            p.poly(path,grey,ink,.69)
            return path
        turn=a*.5-.57
        # The projected winding distinguishes the upper and lower surfaces.
        dx,dy = p.sub(pos(1,0,0),pos(0,0,0))
        def visible(u,v):
            x,y = p.sub(pos(.5,u,v),pos(.5,0,0))
            return dx*y-dy*x
        # Draw the farther curb first, followed by alternate flagstones.
        sense=1 if visible(0,1)>0 else -1
        for edge in [-sense,0,sense]:
            if edge==0:
                sign=1 if visible(1,0)<0 else -1
                shade=107+59*cos(turn+.16)*sign-31*sin(a)
                for j in range(-3,3):
                    c=shade+p.rr(-16,16)
                    face(32*j,sign*23,32*j+32,sign*23,c,c-45)
                    for l in range(3):
                        u=32*j+p.rr(2,30)
                        p.line(pos(.09,u,sign*23),pos(.93,u,sign*23),c+p.ri(-51,36),.72)
                for u in [-91,-85,85,91]:
                    p.line(pos(0,u,sign*23),pos(1,u,sign*23),208,1.4)
                if i%6==0:
                    p.line(pos(.5,-85,sign*23),pos(.5,85,sign*23),43,1.6)
                continue
            u=edge*96
            c=63-27*sin(a)+edge*23*cos(turn)
            face(u,-28,u,28,c,10)
            for h,k,g in [(-16,16,9),(-23,-19,154),(20,24,155)]:
                face(u,h,u,k,g,8)
            # Window slits cast into the walls of the loop.
            p.poly([pos(t,u,v) for t,v in ((.22,-11),(.64,-11),(.64,11),(.22,11))],
                   p.ri(158,221) if i%9==0 else p.ri(41,91))
            if i%12==0:
                p.line(pos(0,u,-34),pos(0,u,34),25,5)
                p.line(pos(0,u,-34),pos(0,u,34),167,1.1)
            for s in (-1,1):
                p.line(pos(.5,u,s*26),pos(.5,u,s*45),19,1.2)
                for h in [37,44]:
                    p.line(pos(0,u,s*h),pos(1,u,s*h),24,1.4)
                if i%12==0:
                    p.line(pos(.5,u,s*28),pos(.5,u,s*79),12,2)
                    p.lozenge(*pos(.5,u,s*79),3.6,7.6,218,6,1.5)
    for i in sorted(range(steps), key=lambda j:sin(tau*(j+.5)/steps)):
        slab(i)
    for i in range(6):
        x,y=view(3.85+i*.1,73,-23)
        p.wire((x,y),(231,30+i*29),62+16*i,48,1.07)
    for u in [1721,1839,1995]:
        p.chain((u,-30),(u-112,1058),p.ri(7,17),17)
    p.veil(p.clip((p.Y-819)/201+.05*p.fog)*.77,27)
    p.promontory(570,794)
    p.traveler(591,791,189,'post')


def tides():
    # The 170 dusks are separate perforations in the inclined calendar.
    cx,cy,tilt=1039,441,-.283
    night(cx-92,cy-44,148,561,9,5140)
    for i in range(3470):
        u=p.rr(-130,2100)
        v=p.rnd.gauss(841-.47*u,82)
        star(u,v,p.rr(.18,1.21),p.rr(101,240))
    def orbit(t,r,h=0):
        u,v=r*cos(t),r*.26*sin(t)+h
        return (cx+u*cos(tilt)-v*sin(tilt),cy+v*cos(tilt)+u*sin(tilt))
    def band(start):
        for r,col,w in [(381,212,1),(391,132,1),(426,211,1),(544,238,2),(553,208,1),
                        (822,223,1.6),(848,91,2),(911,130,1.6),(969,202,1),(981,146,1.4),
                        (1149,201,1.3),(1202,221,1.1)]:
            p.path([orbit(start+i*pi/460,r) for i in range(461)],col,w)
        for i in range(680):
            a=start+p.rr(0,pi)
            r=p.rr(406,528) if i%4 else p.rr(849,945)
            length=min(start+pi-a,p.rr(.02,.56))
            p.stroke([orbit(a+length*j/36,r) for j in range(37)],p.rr(42,236),p.rr(.46,2.03))
        for j in range(85):
            a,b=start+j*tau/170,start+(j+1)*tau/170
            def span(r,h=0):
                return [orbit(a,r,h),orbit(b,r,h)]
            color=p.rr(70,142)-32*sin(a)
            p.poly(span(739,54)+span(739)[::-1],color*.44,4,.8)
            p.poly(span(739)+span(581)[::-1],color,16,1)
            for r in [601,627,669,711,723]:
                p.line(*span(r),p.ri(129,212),1.4)
            for h in [6,19,42]:
                p.line(*span(739,h),p.ri(96,161),1.1)
            for f in [.2,.37,.62,.79]:
                t=p.mix(a,b,f)
                p.line(orbit(t,739,15),orbit(t,739,37),7,3.25)
            p.line(orbit(a,612),orbit(a,715),18,3)
            p.line(orbit(a,687),orbit(a,712),231,2)
            u,v=orbit((a+b)/2,739,22)
            p.ellipse(u,v,7.5,7.5,9,164,1.2)
            p.ellipse(u,v,4.4,4.4,249 if j%17<12 else 131)
            if j%5==2:
                p.line(orbit(a,575),orbit(a,786),17,7)
                p.line(orbit(a,569),orbit(a,787),194,1.1)
                p.lozenge(*orbit(a,795),5,13,22,212,1.5)
    band(pi)
    moon(cx,cy,317,.18,-2.54,14,234)
    p.ellipse(cx,cy,324,324,None,207,1)
    for u,v,r in [(928,231,31),(1134,400,16),(1285,262,9)]:
        p.ellipse(u,v,r,r,7,217,1.3)
    band(0)
    moon(454,350,49,-.37,-.68,8,180)
    for a,r,size in [(.91,1021,.29),(2.41,914,.19),(1.23,1117,.11),(2.21,630,.13)]:
        p.ship(*orbit(a,r),size,-1)
    # Night shore. Rooflines in the foreground extinguish the lowest orbits.
    p.veil(.48*p.clip((p.Y-674)/242+.09*p.fog),178)
    p.district(lambda u:969-.00045*(u-993)**2,44,26,149,2)
    p.bridge((-80,912),(2080,774),24,43,.57,True)
    p.veil(.54*p.clip((p.Y-796)/200+.16*p.clouds),107)
    for u,v,b in [(154,471,152),(1913,358,215),(1689,558,116)]:
        p.keep(u,v,b,46,70)
        for i in range(4):
            p.wire((u,v+13*i),(u+326,v+34),p.ri(20,101),17,1.1,6)
    p.bridge((2167,719),(-121,1031),13,14,.49,True)
    p.crag([(-9,674),(157,749),(293,826),(461,833),(819,1064)],12,94)


def timepiece(x,y,r,a,c):
    """Sealed watches made of the metal of the first bell."""
    f=polar(x,y)
    def at(t,k):
        return f(t+a,r*k)
    p.ellipse(*at(-pi/2,1.22),r*.17,r*.17,None,c+6,r*.081)
    p.line(at(-pi/2,.96),at(-pi/2,1.19),c,r*.28)
    for d,g in [(1.04,7),(1,154),(.963,36),(.92,111),(.878,17),(.848,170)]:
        p.ellipse(x,y,d*r,d*r,c+g)
    for j in range(60):
        t=tau*j/60
        p.line(at(t,.8),at(t,.57 if j%5==0 else .71),c+3,r*(.042 if j%5==0 else .015))
    for theta,k in [(-.84,.74),(2.43,.53)]:
        p.poly([at(theta,-.18),at(theta+.29,.24),at(theta,k),at(theta-.29,.24)],c)
    p.ellipse(x,y,r*.073,r*.073,c+106,c,1)
    if r>34:
        for j in range(48):
            t=p.rr(-pi,pi)
            p.path([at(t+.17*i/12,p.rr(.918,.94)) for i in range(13)],p.ri(11,180),.86)
    return at(-pi/2,1.36)


def spring():
    p.sky(1013,346,113,770,.48,626)
    p.district(lambda u: 746-.00046*(u-1093)**2,115,38,295)
    p.bridge((-31,665),(2091,730),29,107)
    p.veil(p.clip(.49+(p.Y-397)/541+p.clouds*.15),229)
    p.carillon(523,381,1.32,13)
    p.veil(.83*p.clip((p.Y-314+58*p.fog)/306),198)
    p.crag([(-121,567),(115,625),(283,723),(645,808),(785,986),(991,1086)],53,162)
    p.veil(.65*p.clip((p.Y-553)/417+.11*p.fog),156)
    # Fine chains ascending out of the frame, with no one left to wind them.
    for k in range(45):
        u=p.rr(17,1930)
        v=p.rr(137,769)-297*exp(-((u-1070)/258)**2)
        if v<52 or (u<790 and v<511):
            continue
        r=p.rr(4,16)
        end=timepiece(u,v,r,p.rr(-.31,.31),p.ri(39,106))
        p.line((u+18,-15),end,83,.63)
    halo(1074,428,387,.63)
    p.tree(1968,815,368,-1.94,53,7)
    p.tree(1744,833,146,-2.13,23,6)
    p.promontory(1250,769,1)
    p.traveler(1227,768,256,'listen',-1)
    for i,(x,y,r,a) in enumerate([(1585,499,46,.1),(1366,203,22,-.16),(1070,501,29,-.09),
                                  (853,282,54,.19),(407,603,80,.14),(117,267,177,-.19),
                                  (621,843,111,-.24),(1776,154,77,-.03)]):
        end=timepiece(x,y,r,a,8)
        start=(x-66*sin(a),-17)
        p.chain(start,end,r*.082+1,12)
        if i==2:
            star(x+17,y-15,4.7)
    for _ in range(1013):
        u,v=p.rr(0,2000),p.rr(0,1000)
        r=2.67*p.rr(0,1)**2+.24
        p.ellipse(u,v,r,r*.81,p.rr(170,254))


def witness():
    """A head taller than the temple, built from split courses of stone."""
    x,y = 1104,391
    night(x,y,149,612,22,2086)
    p.cloudbank(-73,-155,894,1174,4,169)
    p.cloudbank(1406,-342,728,1219,8,187,1)
    p.district(lambda u: 771-.00037*(u-x)**2,66,42,203,2)
    p.veil(p.clip(.07+(p.Y-190)/580+.19*p.fog)*.86,216)
    halo(x,y,439,.91)
    drum(x,y,340,22,120,75)
    f=polar(x,y)
    for k in range(260):
        a=k*tau/260
        r=p.rr(361,452)
        p.line(f(a,353),f(a,r),p.ri(21,99),.83)
    for s in [-1,1]:
        for j in range(6):
            u=x+s*(168+j*28)
            h=270-p.ri(0,71)-j*10
            p.block(u,y-h+20,33,h*2,62+p.ri(-9,31),73,2,True)
            p.chain((u,y-h+24),(u+s*(191+j*25),-18),p.rr(5,12),16)
            p.line((u,y+h-9),(u,y+282),22,3)
            p.lozenge(u,y+279,6,23,36,124)
        for k in range(7):
            p.wire((x+260*s+k*9,273),(x+s*833,-41+k*41),286-k*28,18,p.rr(.7,2),7)
    # Shading on a carved relief. The two sockets, narrow ridge and hollow
    # below the lips are cut into the same volume before the chisel marks.
    X,Y=p.X-x,p.Y-y
    u,v=abs(X),Y
    def bump(a,b,w,h):
        return np.exp(-((u-a)/w)**2-((v-b)/h)**2)
    half=215-48*(v/265)**2-87*p.clip((v-81)/187)**1.27
    soft=p.clip((half-u)/42)
    z=117*(1-(u/np.maximum(80,half))**2)+26*soft
    z+=41*bump(103,51,65,58)-41*bump(101,-24,66,41)
    z+=39*bump(91,-69,87,36)+52*bump(0,216,75,43)
    z+=69*bump(0,20,21,112)+72*bump(0,73,32,27)
    z+=21*bump(29,77,26,24)-21*bump(0,105,51,10)
    z+=23*bump(0,123,51,14)+36*bump(0,147,49,16)
    z+=3*p.clouds+1.2*p.fog
    dy,dx=np.gradient(z)
    key=(.58*dx+.48*dy+.53)/np.sqrt(1+dx*dx+dy*dy)
    value=48+147*p.clip(key)+9*p.clouds+5*p.fog
    value-=47*bump(109,-28,68,29)
    cut=(v> -226)&(v<262)&(u<half)&(u>6)
    p.veil(cut.astype('f'),value)
    for s in [-1,1]:
        def loc(a,b):
            return x+s*a,y+b
        def mark(pts,c,w):
            p.path([loc(*a) for a in pts],c,w)
        for j in range(24):
            b=-226+j*20
            w=215-48*(b/265)**2-87*p.clamp((b-81)/187)**1.27
            a=loc(7,b)
            p.line(a,loc(w,b),31,1.1)
            p.line(loc(7,b+1.53),loc(w,b+1.53),168,.67)
            p.line(loc(w-4,b),loc(w-6,b+19),24,6)
            p.line(loc(w-7,b),loc(w-9,b+19),173,1.3)
            if j%3==1:
                t=p.rr(33,w*.89)
                p.path(p.serrate([loc(t,b),loc(t-4,b+13),loc(t+3,b+19)],1.7,2),27,1.15)
        p.poly([loc(a,b) for a,b in [(27,-55),(196,-84),(171,-33),(109,-8),(35,-12)]],11,49)
        mark([(24,-58),(184,-87),(198,-83)],199,2)
        for k in range(25):
            t=k/25
            p.bowed(loc(41,-52+36*t),loc(176,-77+37*t),(0,14),p.ri(9,56),1.25)
        p.bowed(loc(42,-32),loc(172,-59),(0,9),241,5.5)
        for j in range(6):
            t=j*15
            mark([(76+t,-7-t*.19),(76+t,34),(25+t*.64,203-t*.31)],24,5.4)
            mark([(78+t,-7-t*.19),(78+t,34),(27+t*.64,203-t*.31)],184,1.25)
        mark([(7,92),(47,87),(32,76)],28,3)
        mark([(6,132),(48,134),(72,128)],14,6)
        mark([(9,141),(53,140)],191,1.8)
        mark([(9,256),(49,241),(75,189)],33,2)
        for j in range(37):
            u=69+3.34*j
            p.line(loc(u,-102),loc(u,-217),p.ri(12,115),p.rr(.65,2))
    p.line((x,y-232),(x,y+263),252,3.2)
    # A few cracks in the concrete, with the sky visible through one fault.
    for s in (-1,1):
        q = [(x+s*u,v) for u,v in [(47,165),(55,208),(37,235),(44,257),(29,289)]]
        p.path(p.serrate(q,3,4),29,2.2)
    p.veil(p.clip((p.Y-578)/194+.059*p.clouds)*.84,239)
    for j in range(29):
        t=j*pi/28
        u=x+653*cos(t)
        h=593+153*sin(t)
        w=17+21*sin(t)
        p.block(u,h,w,650,47,71,2,True)
        p.block(u,h-3,w*1.28,9,81,56,2,False)
    p.bridge((-42,945),(1574,794),13,32,.44,True)
    p.promontory(582,836)
    p.traveler(620,826,230,'give')
    for x0 in [65,301,1864,2017]:
        p.spire(x0,-221,203,1516,43,2)


def passage():
    """The ferryman's unclaimed boat. A spiral of drypoint flecks above it."""
    night(884,627,68,421,4,4278)
    # Inclined star disc, a dark dust lane on its near side and a hot core.
    x,y=912,362
    a=-.32
    u=(p.X-x)*cos(a)+(p.Y-y)*sin(a)
    v=(-(p.X-x)*sin(a)+(p.Y-y)*cos(a))/.312
    r=np.hypot(u,v)
    t=np.arctan2(v,u)
    spiral=2*t+r*.013+p.fog*.32+p.clouds*.29
    g=np.exp(-(r/623)**1.56)
    light=g*(.39+.18*p.clouds+.11*p.fog+.28*np.sin(spiral)+.06*np.sin(spiral*3))
    p.veil(p.clip(light),229)
    for j in range(38000):
        radius=p.rnd.gammavariate(2,157)
        theta=(j%2)*pi-radius*.0065+p.rnd.gauss(0,.121 if j%3 else .51)
        u=radius*cos(theta)
        v=radius*sin(theta)*.312+p.rnd.gauss(0,9)
        X,Y=x+u*cos(a)-v*sin(a),y+v*cos(a)+u*sin(a)
        if 0<X<2000 and 0<Y<673:
            size=p.rr(.08,1.0)**2
            if j%2471==0:
                star(X,Y,2.91)
            else:
                p.ellipse(X,Y,size+.16,size,p.ri(117,255))
    halo(x,y,104,.67)
    halo(x,y,42,.92)
    star(x,y,11)
    # No masonry on the horizon, only the lit windows of the last two piers.
    for s in [-1,1]:
        for k in range(11):
            u=(1945 if s>0 else 17)-s*k*26
            h=p.rr(16,206)*(1-k*.073)
            p.spire(u,691-h,p.rr(18,51),h+203,44,2)
        p.bridge((0 if s<0 else 2000,604),(1000+660*s,659),7,22,.52,True)
    p.veil(.84*np.exp(-((p.Y-687-p.fog*11)/86)**2),181)
    water=p.noise((1000,2000),22,171,5,.64)
    # Broken specular trail directly underneath the eye of the galaxy.
    reflection=np.exp(-((p.X-x+water*34)/(89+.49*(p.Y-636).clip(0)))**2)
    tone=11+reflection*(167+water*38)+12*water+76*np.exp(-(p.Y-674)/41)
    tone+=113*np.exp(-((p.X-1183)/220)**2-((p.Y-737)/49)**2)
    p.veil(p.clip((p.Y-671)/2),tone)
    for j in range(2658):
        u,v=p.rr(-20,1992),p.rr(675,1002)
        w=p.rr(11,140)*(.1+(v-666)/421)
        c=p.rr(6,97)+exp(-((u-x)/136)**2)*p.rr(0,156)
        p.bowed((u,v),(u+w,v+p.rr(-2,2)),(0,p.rr(-2,2)),c,p.rr(.46,1.71))
    halo(1174,686,131,.49)
    p.traveler(1096,766,94,'ferry',-1)
    p.ship(1172,770,.58)
    p.line((1034,729),(1034,753),27,1.5)
    halo(1034,756,32,.64)
    star(1034,755,4.8)
    for j in range(260):
        u,v=p.rr(1055,1253),p.rr(800,995)
        if u>1164 and v>901:
            continue
        p.bowed((u,v),(u+p.rr(7,93),v+1),(4,-1),p.rr(4,24),p.rr(.7,3.46))
    for j in range(69):
        u,v=p.rr(1011,1253),p.rr(795,817)
        p.line((u,v),(u+p.rr(8,58),v),p.rr(38,187),p.rr(.3,1.21))


def draw(i):
    [meridian, backstreet, tides, spring, witness, passage][i-18]()
