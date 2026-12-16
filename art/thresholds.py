"""First six testimonies of Lacuna. All distances in copperplate units."""
from math import cos, sin, pi, sqrt, exp

import numpy as np
from PIL import Image, ImageDraw, ImageOps

import plates as p
import nocturnes as sky


def draw(i):
    (inspection, survey, delivery, reservoir, bequest, ascension)[i]()


def arc(x, y, a, b, start=0, end=2*pi, count=96):
    return [(x+a*cos(t), y+b*sin(t))
            for t in [p.mix(start, end, j/count) for j in range(count+1)]]


def haze(x, y, w, h, alpha, tone=246):
    p.veil(alpha*np.exp(-((p.X-x)/w)**2-((p.Y-y)/h)**2), tone)


def arch(x, y, r, thickness, c):
    """Deep intrados lined with carved square stones and brass nails."""
    def pt(t, d):
        return (x+(r+d)*cos(t), y-(r+d)*sin(t))

    n = int(pi*r/42)
    for j in range(n):
        u, v = j*pi/n, (j+1)*pi/n
        for a, b, shade in [(0,.34,c+38),(.34,.44,c-14),(.44,1,c)]:
            d, e = a*thickness, b*thickness
            tone = shade+p.rr(-15,12)
            pts = [pt(u,d),pt(v,d),pt(v,e),pt(u,e)]
            p.poly(pts,tone,8,1.8)
            p.line(*pts[:2],tone+80,2)
            for _ in range(12):
                t = p.rr(u,v)
                p.line(pt(t,d),pt(t,p.rr(d,e)),tone+p.rr(-45,25),p.rr(.5,1.4))
        if j%2:
            X,Y = pt((u+v)/2,.73*thickness)
            for size,tone in [(8,8),(6,135),(4,31),(2,214)]:
                p.ellipse(X,Y,size,size,tone)
    for s in [-1,1]:
        for a, b, tone in [(0,.34,c+29),(.34,.44,c-24),(.44,1,c)]:
            u, v = x+s*(r+a*thickness), x+s*(r+b*thickness)
            p.face([(u,y),(v,y),(v,1080),(u,1080)],tone,84,2,True)
            for k in [0,22,36]:
                p.line((u,y+k),(v,y+k),tone+50-k,9)


def inspection():
    p.sky(758,410,56,675,-.25)
    p.district(lambda x:680-abs(x-715)*.48,134,29,149)
    p.bridge((0,605),(1650,731),20,111,1.6)
    p.veil(p.clip((p.Y-368)/409+p.fog*.11)*.76,227)
    p.bridge((-32,702),(1782,859),11,83,1.93,True)
    for side in [-1,1]:
        for k in range(6):
            x = 908+side*(532+64*k)
            p.spire(x,203-k*74,117,1537,89-k*12,2)
            p.wire((x,188-k*74),(933+side*309,-41),142+k*19,34,1.8,5)
    p.veil(p.clip((p.Y-616)/460+p.clouds*.18)*.71,92)
    haze(788,404,369,450,.48)
    # Successive archivolts enclosing the illuminated slit behind the palm.
    arch(912,537,452,145,49)
    arch(912,537,600,76,24)
    for s in [-1,1]:
        for k in range(5):
            x = 912+s*(707+k*89)
            p.block(x,-37,106,1199,p.rr(19,60),60,2,True)
        for k in range(7):
            x = 925+s*p.rr(498,708)
            p.chain((x,-28),(x+15*s,1030),p.rr(5,19),p.rr(8,24))
    # Two echoes, the second still inside the wall.
    for x, y in [(1189,448),(1262,428)]:
        for j in range(21):
            r = p.rr(239,399)
            start = p.rr(0,2*pi)
            p.stroke(arc(x,y,r,r,start,start+p.rr(.35,1.65)),p.rr(67,207),p.rr(.55,2.1))
    p.glove(1194,439,-1,1.04,1.37)
    haze(1194,439,47,47,.50)
    p.crag([(2050,649),(1810,683),(1796,730),(1720,728),(1620,903),(1311,996),(1220,1103)],18,107,1)
    p.promontory(657,727)
    p.traveler(664,725,279,'give')
    sky.star(794,548,3)
    for k in range(3):
        p.tree(15+k*62,802,p.rr(65,124),-1.75,p.rr(8,17),5)


def survey():
    sky.night(1055,502,137,484,11,2850)
    sky.moon(1642,232,119,-.68,2.39)
    p.district(lambda x:1231-.537*abs(1048-x),50,47,154)
    p.veil(p.clip((p.Y-698+p.fog*44)/296)*.49,132)
    for side in [-1,1]:
        for k in range(3):
            x = 1020+side*(736+k*103)
            p.spire(x,602-k*176,137,1030,54-11*k,2)
            for j in range(3):
                p.wire((x,622-k*172),(x+side*203,213-j*88),p.rr(44,213),27,2,7)
    # Study in exploded projection. Remove the axial cross from a 3x3x3 block.
    def project(i,j,k):
        return 1046+252*(i*.839-k*.543),483+224*((i*.543+k*.839)*.385+j*.92)
    for n in range(3):
        for a in [-1.5,-.5,.5,1.5]:
            for b in [-1.5,-.5,.5,1.5]:
                def end(c):
                    q = [a,b]
                    q.insert(n,c)
                    return project(*q)
                p.line(end(-2),end(2),p.rr(113,211),.64)
                for t in [-1.5,-.5,.5,1.5]:
                    p.ellipse(*end(t),2,2,224)
    p.light(1046,464,.21,.89)
    cubes = [(i,j,k) for i in [-1,0,1] for j in [-1,0,1] for k in [-1,0,1]
             if (i==0)+(j==0)+(k==0) < 2]
    for i,j,k in sorted(cubes,key=lambda q:q[0]-q[1]+q[2]):
        x,y = project(i,j,k)
        p.stone_cube(x,y,42.5,1,1+.115*(i-j+k),.385)
    for _ in range(245):
        t = p.rr(-pi,pi)
        d = p.rr(389,694)
        u,v = 1046+d*cos(t),460+.72*d*sin(t)
        if p.ri(0,5):
            p.line((u,v),(u+p.rr(1,4),v),p.rr(145,245),p.rr(.8,2.7))
        else:
            p.stone_cube(u,v,p.rr(2,16),0)
    p.crag([(-96,632),(172,683),(252,738),(402,765),(578,784),(650,886),(753,1078)],26,167)
    p.traveler(510,773,185,'staff')
    p.crag([(2052,743),(1853,783),(1768,843),(1680,891),(1613,1056)],18,123,1)


def letter(x, y, size, angle):
    def pt(a,b):
        u,v = a*size,b*size
        return x+u*cos(angle)-v*sin(angle), y+v*cos(angle)+u*sin(angle)
    corners = [pt(-1,-.58),pt(1,-.58),pt(1,.58),pt(-1,.58)]
    p.poly(corners,231,24,size*.047)
    p.poly([corners[2],corners[3],pt(0,-.13)],183,63,.75)
    p.poly([*corners[:2],pt(0,.28)],237,44,.95)
    p.ellipse(*pt(0,.24),size*.115,size*.107,22)


def delivery():
    """Looking down the South District. All streets share a nadir."""
    p.sky(1148,455,65,513)
    ox,oy,lean = 1148,455,-.34
    def project(x,y,r):
        return ox+r*(x*cos(lean)-y*sin(lean)), oy+r*(y*cos(lean)+x*sin(lean))
    # Deep light well. The scale of successive floors follows an inverse law.
    corners = [(-742,-445),(742,-445),(742,445),(-742,445)]
    for j in range(140,-1,-1):
        r = 14/(7+j)
        prev = 14/(8+j)
        for side,a in enumerate(corners):
            b = corners[(side+1)%4]
            n = 11 if side%2==0 else 7
            shade = (86,42,69,54)[side]+100*exp(-r*3)
            def at(u,s=0,offset=0):
                return project(*p.mid(a,b,u/n),p.mix(prev,r,s)-offset)
            def rect(u,v,s,t,c,edge,w=1):
                p.poly([at(u,s),at(v,s),at(v,t),at(u,t)],c,edge,w)
            p.poly([at(0),at(n),at(n,1),at(0,1)],shade,11,.86)
            if j>67:
                continue
            for k in range(n):
                base = p.rr(-15,17)+shade
                rect(k,k+1,0,1,base,shade*.56)
                door = k%3==1
                if door:
                    rect(k+.20,k+.79,.024,.91,base+22,shade-42)
                    rect(k+.29,k+.72,.05,.87,base*.23,14)
                    rect(k+.33,k+.68,.062,.8,base*.51,16)
                    p.line(at(k+.38,.69),at(k+.65,.69),base+52,1.4*r)
                else:
                    for i in range(4):
                        u = k+.11+i*.211
                        rect(u,u+.127,.22,.76,base*.29,base-24,.6)
                        p.line(at(u,.22),at(u+.127,.22),base+62,r*1.36)
                if j<23:
                    for _ in range(13):
                        u = k+p.rr(.02,.99)
                        p.line(at(u,p.rr(.05,.4)),at(u,p.rr(.59,.95)),
                               p.rr(12,base+12),p.rr(.43,.9))
                    if door:
                        p.line(at(k+.82,.57),at(k+.94,.57),231,r*1.7)
            # Cornices beneath each sill, cantilevers and ladders.
            for a1,b1,w in [(.06,shade-28,5),(.1,shade+43,2)]:
                p.line(at(0,a1),at(n,a1),b1,r*w)
            if j%3==1:
                k = 1+3*p.ri(0,(n-2)//3)
                end = min(n,k+2)
                depth = r*p.rr(.061,.166)
                p.poly([at(k-1),at(end),at(end,0,depth),at(k-1,0,depth)],
                       shade+48,shade*.41,1.47)
                for i in range(20):
                    u = p.mix(k-1,end,i/19)
                    p.line(at(u),at(u,0,depth),shade-19,r*.86)
                    p.line(at(u,0,depth),at(u,.38,depth),19,r*1.89)
                p.line(at(k-1,.38,depth),at(end,.38,depth),21,2.64*r)
        if j in (33,21,15,10,7,6):
            i = j%4
            a = project(*p.mid(corners[i],corners[(i+1)%4],p.rr(.11,.86)),r)
            b = project(*p.mid(corners[(i+2)%4],corners[(i+3)%4],p.rr(.11,.94)),r)
            p.line(a,b,39,57*r)
            for h in [-1,1]:
                d = p.mul(p.unit(p.sub(a,b)),h*r*22)
                u = (d[1],-d[0])
                p.line(p.add(a,u),p.add(b,u),124,r*4)
            for j2 in range(32):
                v = p.mid(a,b,j2/32)
                p.line(p.add(v,u),p.sub(v,u),p.rr(52,132),r*2.1)
        if j in (65,38,20,13,8,5,3):
            haze(ox,oy,571,448,.125,227)
    p.veil(p.clip(.29+p.fog*.19+p.clouds*.13)*np.exp(
        -((p.X-ox)/611)**2-((p.Y-oy)/440)**2),231)
    haze(ox,oy,207,158,.83,254)
    haze(763,503,221,247,.52,238)
    p.light(ox,oy,.5,.55)
    # Ascending rain rises from the vanishing point.
    for _ in range(830):
        a,b = p.rr(-1177,901),p.rr(-485,611)
        point = ox+a,oy+b
        p.bowed(point,p.mid(point,(ox,oy),p.rr(.02,.34)),(p.rr(-4,4),3),
                p.rr(86,235),p.rr(.48,1.65))
    for s in (-1,1):
        for j in range(4):
            p.wire((ox+1380*s,p.rr(-254,411)),(ox+81*s,-79),
                   p.rr(145,467),21,p.rr(1,6),5)
    p.crag([(-103,364),(68,493),(109,737),(531,894),(742,1061)],17,77)
    # Delivery platform. The ends of the planks lead into haze.
    for i in range(10):
        a = -172+30*i,857+18*i
        b = 704+23*i,697+7*i
        p.line(a,b,8,49)
        p.line(a,b,74-i*5,42)
        for k in range(25):
            off = p.rr(-20,19)
            u = p.rr(0,1)
            p.line(p.add(p.mid(a,b,u),(0,off)),p.add(p.mid(a,b,min(1,u+.31)),(0,off)),
                   p.rr(4,91),p.rr(1,2.9))
        p.line((b[0],b[1]-18),(b[0],b[1]+23),23,8)
    p.face([(98,1010),(927,766),(911,843),(97,1123)],31,91,2)
    p.line((98,1010),(927,766),126,3)
    for j in range(7):
        x,y = p.mid((39,806),(706,689),j/6)
        p.line((x,y),(x,y-92),22,7)
        p.ellipse(x,y-92,6,8,27,101)
    for h in [36,92]:
        p.line((8,810-h),(708,690-h),17,6)
        p.line((8,807-h),(708,687-h),124,1.55)
    p.traveler(741,746,331,'post')
    for j in range(31):
        t = j/30
        u = 1149+307*t*cos(7.6*t)+p.rr(-53,53)
        v = 445-238*t*sin(7.6*t)+p.rr(-32,32)
        letter(u,v,5+24*t*t,p.rr(-pi,pi))
    letter(1559,524,47,.75)
    letter(1729,688,66,-.39)
    p.chain((1799,-56),(1950,1090),27,17)
    p.chain((1955,-52),(1906,1103),16,21)


def tower(x, y, r, base):
    """Riveted tank and a crown of narrow struts."""
    def at(u,v):
        return x+r*u,y+r*v
    def line(a,b,c,w):
        p.line(at(*a),at(*b),c,r*w)
    for u in [-.76,-.26,.26,.76]:
        line((u,.1),(u*1.5,8),base-24,.15)
        line((u-.035,.1),(u*1.5-.035,8),base+40,.019)
    for j in range(9):
        k = j*.8
        for s in [-1,1]:
            line((s*(.74+k*.044),k+.7),(-s*(.74+(k+.8)*.044),k+1.5),base-19,.056)
        line((-.86-k*.045,k+.72),(.86+k*.045,k+.72),base+2,.082)
    p.poly([at(-1,-.91),at(1,-.91),at(1,.6),at(-1,.6)],base-13)
    p.ellipse(*at(0,.58),r,.134*r,base-24)
    for j in range(232):
        t = pi*j/232
        u = cos(t)
        shade = base+105*exp(-((t-1.04)/.48)**2)+p.rr(-21,18)
        p.poly([at(u,-.88),at(u,.57),at(cos(t+.016),.57),
                at(cos(t+.016),-.88)],shade)
        line((u,-.87),(u,p.rr(-.66,.51)),shade-47,.009)
        if j%12==0:
            line((u,-.89),(u,.58),8,.026)
            for v in [-.71,-.61,.37,.46]:
                p.ellipse(*at(u,v),.022*r,.022*r,shade+84,21,.6)
    for v in [-.87,-.78,-.32,.23,.56,.68]:
        p.path(arc(*at(0,v),1.06*r,.16*r,0,pi),base-38,r*.09)
        p.path(arc(*at(0,v),1.06*r,.16*r,0,pi),base+62,r*.025)
    p.ellipse(*at(0,-.91),r*1.09,r*.159,13,base+49,r*.035)
    for j in range(16):
        u = cos(j*pi/15)
        line((u,-.92+.16*sin(j*pi/15)),(u,-1.13+.16*sin(j*pi/15)),17,.023)
    p.ellipse(*at(0,-1.13),r*1.036,r*.16,None,22,.022*r)


def reservoir():
    p.sky(1049,358,86,563,.02,592)
    p.district(lambda x:691-.11*abs(x-1062),122,23,176)
    p.bridge((-48,701),(2110,573),27,94,1.78,True)
    p.veil(p.clip((p.Y-388)/373+.126*p.fog)*.54,211)
    for x,y,r in [(636,588,49),(769,643,32),(1340,603,49),(1444,531,68)]:
        tower(x,y,r,78)
    p.veil(.38*np.exp(-((p.Y-678+43*p.fog)/184)**2),233)
    haze(1041,306,512,302,.45)
    # Closed sea, seen from beneath. Short, curved cuts fizz at the selvage.
    def wave(t,r):
        f = r*(1+.027*sin(13*t+12*r)+.017*sin(23*t-17*r))
        return (1041+463*f*cos(t),257+114*f*sin(t)+22*r*cos(t)
                +10*sin(11*t+4*r)*r*r+4*r*sin(53*t-6*r))
    for k in range(172):
        r = 1-k/172
        p.poly([wave(j*pi/144,r) for j in range(288)],
               13+74*r**3+p.rr(-13,19))
    for k in range(2103):
        t = p.rr(-pi,pi)
        r = p.rr(.14,1.09)**.61
        dt = p.rr(.018,.47)
        pts = [wave(t+j*dt/13,r-.021*j/13) for j in range(14)]
        p.stroke(pts,(p.rr(6,41) if k%3 else p.rr(112,245)*r),p.rr(.38,2.33))
    p.ship(1096,386,.42,-1)
    p.ship(1228,373,.175,-1)
    # Thin water columns, their crests bending in the direction of the wind.
    for x,y,w in [(752,287,53),(862,331,24),(1277,343,49),(1375,278,24)]:
        for j in range(w):
            dx,dy = p.rr(-w,w),p.rr(183,599)
            s = 1 if x>1000 else -1
            start = x+dx,y+p.rr(-8,13)
            p.stroke(p.cubic(start,(x+dx+4,y+57),(x+.77*dx+s*27,y+dy*.83),
                              (x+.46*dx+s*68,y+dy)),p.rr(63,228),p.rr(.55,2.22))
    for x,y,r in [(500,452,109),(1574,499,139),(316,329,127),(1831,268,182)]:
        s = 1 if x>1000 else -1
        for j in range(6):
            t = p.rr(112,234)
            p.wire((x,y-r*.91),(x+s*528,t-85),p.rr(46,264),26,p.rr(1.4,4.6),8)
        tower(x,y,r,39)
        for j in range(3):
            a,b = x+s*r*(1.18+.14*j),y-.48*r
            pts = [(x+s*.79*r,b-11*j),(a,b-11*j),(a,1000)]
            p.path(pts,10,r*.122)
            p.path(pts,83,r*.038)
    haze(921,602,557,233,.12)
    # Streambed of curled grey clay. Crevices widen towards the reader.
    p.poly([(-20,815),(563,756),(1075,701),(1642,751),(2070,779),(2103,1147),(-26,1032)],62)
    for k in range(12):
        y = 702+2.63*k*k
        h = 2.63*(2*k+1)
        w = 3.7*h
        x = max(-250,1036-k*287)+p.rr(-.34,.27)*w
        while x<min(2250,1123+k*287):
            mid = p.rr(.31,.73)
            end = x+p.rr(.59,1.24)*w
            tone = 164-10.7*k+p.rr(-19,35)
            cell = [(x,y+p.rr(-.25,.26)*h),(p.mix(x,end,mid),y-.31*h),
                    (end,y-.19*h),(end+.07*w,y+h*.42),
                    (end-.11*w,y+h),(x-.05*w,y+h)]
            p.poly(p.serrate(cell,2.51,5),tone,11,1+.24*k)
            p.path(cell[:3],tone+42,1+.08*k)
            for _ in range(7):
                a,b = p.rr(x,end),p.rr(y,y+h)
                p.bowed((a,b),(a+.39*w,b+.09*h),(1,-h*.07),tone+p.rr(-56,48),1.22)
            x = end
    haze(1093,755,312,86,.38)
    for x,y,w in [(887,835,122),(1198,826,18)]:
        for _ in range(84):
            u,v = x+p.rr(-w,w),y+p.rr(-5,9)
            p.bowed((u,v),(u+p.rr(89,192),v+p.rr(39,64)),(-4,1),p.rr(5,47),1.75)
    p.crag([(-34,411),(107,448),(176,556),(362,696),(524,757),(698,869),(984,1059)],17,127)
    p.crag([(2073,533),(1836,605),(1661,666),(1597,779),(1518,817),(1245,1069)],26,121,1)
    p.tree(236,770,181,-1.75,16,5)
    p.ship(886,810,.7,1,False)
    for k in range(297):
        x,y = p.rr(706,1094),p.rr(839,949)
        p.bowed((x,y),(x+p.rr(7,54),y-3),(3,-2),p.rr(10,102),p.rr(.74,3.81))
    p.traveler(1193,826,116,'listen',-1)


def globe(x, y, reverse):
    """Horizon and buildings printed inside a circular reserve."""
    original = p.page
    if reverse:
        sky.night(x+12,y+55,61,160,18,2277)
        sky.moon(x+35,y-64,82,.29,-1.31)
    else:
        p.sky(x-44,y-42,108,200,.23,y)
        p.cloudbank(x-261,y-243,251,328,39,182)
    p.district(lambda u:y+72-.52*abs(u-x) if abs(u-x)<240 else 1099,92,18,47)
    p.bridge((x-229,y+84),(x+233,y+35),12,84,1.7)
    p.veil(.47*np.exp(-((p.Y-y-87)/67)**2),235)
    p.keep(x-99 if reverse else x+142,y-109,111,43)
    p.bridge((x-230,y+98),(x+229,y+123),6,28,.61,True)
    p.crag([(x-225,y+13),(x-179,y+21),(x-111,y+113),(x,y+152),
            (x+120,y+255)],19,96)
    p.walker(x-54,y+132,61,18)
    if reverse:
        p.walker(x+61,y+123,56,17)
    r = 210
    gloss = np.hypot(p.X-x,p.Y-y)/r
    p.veil(p.clip((gloss-.59)/.4)**3*.69,21)
    ellipse = Image.new('L',(2*r*p.S,2*r*p.S),0)
    ImageDraw.Draw(ellipse).ellipse((0,0,ellipse.width-1,ellipse.height-1),255)
    piece = p.page.crop(p.pt((x-r,y-r))+p.pt((x+r,y+r)))
    if reverse:
        piece = ImageOps.flip(piece)
    p.use(original)
    p.page.paste(piece,p.pt((x-r,y-r)),ellipse)
    # Highlights and hairline graticules in the crystal.
    for a, ink, width in [(224,9,9),(220,188,2),(217,74,4),(213,229,1.46),(209,34,3)]:
        p.ellipse(x,y,a,a,None,ink,width)
    for j in range(128):
        a = pi*j/64
        start = p.rr(208,215)
        p.line((x+start*cos(a),y+start*sin(a)),(x+221*cos(a),y+221*sin(a)),174,1.4)
    for j in range(34):
        t = p.rr(3.36,4.39)
        d = p.rr(168,205)
        p.stroke(arc(x,y,d,d,t,t+p.rr(.13,.34),26),p.rr(162,249),p.rr(1,2.4))
    p.stroke(arc(x,y,191,191,.15,1.23),251,3)
    sky.star(x-141,y-123,5.9)


def bequest():
    sky.night(1011,653,138,476,13,3326)
    p.district(lambda x:963-.16*abs(1010-x),53,47,173,2)
    p.veil(.51*np.exp(-((p.Y-811-p.fog*43)/152)**2),198)
    for s in [-1,1]:
        for j in range(5):
            x = 1000+s*(726+j*77)
            p.block(x,-137,97,1189,35,62,2,True,.58)
            for k in range(2):
                p.chain((x-7*k,-182),(x+s*61,1056),p.rr(6,14),17)
    for t in range(170):
        start = p.rr(-pi,pi)
        r = p.rr(139,892)
        p.stroke(arc(1000,433,r,r,start,start+p.rr(.18,.29),32),p.rr(63,148),1)
    # Window sill and an oversized brass balance.
    p.face([(-51,852),(2066,852),(2066,1110),(-51,1110)],41,54,2)
    for i in range(13):
        y = 855+i*11
        p.line((-21,y),(2059,y),p.rr(27,98),p.rr(1,7))
    p.poly([(-23,841),(2041,841),(2052,868),(-22,868)],104)
    for j in range(235):
        x,y = p.rr(-92,2000),p.rr(841,868)
        p.line((x,y),(x+p.rr(44,385),y),p.rr(22,201),p.rr(.57,1.92))
    for s in [-1,1]:
        # Leaf springs rising from the central socket to the knife edges.
        def angle(u,v):
            return 1000+s*u,172+v
        for j in range(3):
            p.loft(angle,[(0,0),(71,-95+j*21),(265,-84+j*15),(367,0)],
                   [(0,19),(79,-76+j*27),(255,-81+j*23),(367,6)],
                   [9,135,76,39,10],13,.63,20)
        for j in range(13):
            u = 31+j*26
            h = (1-(u/367-.5)**2*4)*61
            p.line(angle(u,-h),angle(u,-h*.23),13,4)
            p.line(angle(u,-h),angle(u,-h*.23),180,1.2)
        x = 1000+s*377
        for i in [-1,1]:
            p.chain((x,173),(x+232*i,671),7,18)
            p.line((x+i*232,668),(x+i*108,737),129,3)
        p.ellipse(x,175,22,22,14,171,3.2)
        p.ellipse(x,175,11,11,118,6,4)
        globe(x,495,s>0)
        p.loft(lambda u,v:(x+u,668+v),
               [(-237,0),(-118,47),(118,47),(237,0)],
               [(-211,7),(-96,114),(96,114),(211,7)],
               [9,112,42,151,16,63,11],43,.59,19)
    p.chain((1000,-37),(1000,167),22,32)
    for r,c in [(33,19),(26,124),(23,36),(9,136)]:
        p.ellipse(1000,156,r,r,c,7)
    p.chain((1000,184),(1000,485),7,19)
    p.loft(lambda u,v:(1000+u,v),[(-9,484),(-12,531),(-68,590),(0,612)],
           [(9,484),(12,531),(68,590),(0,612)],[7,72,39,18,9,69,18],39,.72,15)
    haze(1000,754,117,143,.43)
    p.traveler(1006,853,117,'give')
    for x in [121,218,1634,1731]:
        p.tree(x,866,p.rr(114,172),-1.37,16,5)


def foot(x,y,s):
    """A casting with an open, saw-cut ankle, used as a lift landing."""
    def at(a,b):
        return x+a*s,y+b*s
    def patch(rail1,rail2,tones,count=26):
        p.loft(at,rail1,rail2,tones,count,.79,count*2)
    def cut(rail,tone,w):
        p.stroke(p.cubic(*(at(*a) for a in rail)),tone,w*s)
    def ring(u,v,r,h,c,e=None,w=1):
        p.ellipse(*at(u,v),s*r,s*h,c,e,w*s)
    # Lift platform receding just behind the heel.
    p.ellipse(*at(0,-3),s*299,s*33,36,151,2*s)
    for k in range(-14,15):
        a = k*19
        b = 29*sqrt(1-(a/281)**2)
        p.line(at(a,-b),at(a,b),p.rr(42,94),1.27*s)
        p.line(at(a,-b),at(a,-b-27),17,2.2*s)
    p.path(arc(*at(0,-28),280*s,30*s,pi,2*pi),23,2*s)
    for i in range(3):
        p.chain(at(-247-22*i,1),at(-282-22*i,-754),8+2*i,23)
    # Three-quarter view of the toes beyond the plane of the instep.
    for i in range(5):
        a = 186+i*9.8
        b = -66+i*10.4
        patch([(85,-104+i*12),(129,b-21),(a+16,b-25),(a+18,b)],
              [(83,-62+i*8),(131,b+20),(a+13,b+20),(a+18,b+3)],
              [237,193,137,90,51,27,21,8],27)
        cut([(a-30,b-15),(a-24,b-17),(a+9,b-15),(a+12,b-3)],228,3)
        cut([(a-3,b-5),(a-18,b-5),(a-15,b-14),(a-17,b-18)],46,2.5)
    # Continuous ruled surfaces over the ankle, instep and sole.
    rails = [
        [(-46,-284),(-61,-151),(13,-152),(146,-82)],
        [(-75,-288),(-69,-111),(74,-164),(171,-61)],
        [(-109,-281),(-108,-122),(7,-116),(177,-39)],
        [(-144,-288),(-133,-90),(67,-123),(189,-18)],
        [(-170,-286),(-186,-47),(46,-107),(175,-9)],
        [(-198,-281),(-240,37),(19,-76),(149,-2)],
        [(-195,-163),(-180,-12),(-49,-56),(131,-1)],
        [(-201,-96),(-251,76),(-79,-8),(-14,-39)]]
    for j,(a,b) in enumerate(zip(rails,rails[1:])):
        shades = [[84,167,219,182],[173,194,168,121],[129,174,132,101],
                  [108,76,117,88],[89,67,46,66],[48,83,46,22],[63,75,39,14]][j]
        patch(a,b,shades,47)
        cut(a,225 if j<2 else 48,1.73)
    patch([(-199,-112),(-229,-71),(-248,-14),(-174,0)],
          [(-165,-82),(-148,-33),(-112,-19),(-68,-13)],
          [16,42,94,57,22,84,57,12],31)
    # Weathering and the scored planes at the malleolus.
    for _ in range(120):
        a,b = p.rr(-192,-67),p.rr(-253,-143)
        p.bowed(at(a,b),at(a+p.rr(-6,3),b+p.rr(7,45)),(3,-2),p.rr(28,139),p.rr(.48,1.56))
    for k in range(45):
        q = k/45
        cut([(-166+q*14,-170),(-145+q*27,-85),(-93,-68+q*11),(-74,-104)],
            p.rr(34,134),p.rr(.52,1.52))
    # Calf ferrule and an open socket occupied by waiting passengers.
    patch([(-212,-293),(-166,-269),(-72,-266),(-34,-293)],
          [(-207,-246),(-157,-218),(-86,-214),(-38,-243)],
          [11,76,32,67,29,19,115,22,6],31)
    for r, tone in [(96,7),(91,194),(87,43),(76,126),(72,218)]:
        ring(-123,-292,r,r*.236,tone)
    for k in range(17):
        u = -205+k*10.3
        v = -267+17*sin(pi*k/16)
        ring(u,v,4,4,81,9,1.6)
    for k in range(4):
        dx = k*29
        p.walker(*at(-162+dx,-282),p.rr(22,47)*s,10)
    # Cast bands cut obliquely over the instep.
    for a,b,v in [(-169,-117,-218),(-109,-42,-213),(42,-7,-133),(104,65,-112)]:
        end = -11 if b>45 or b< -108 else -31
        rail = [(a,v),(a+14,v+42),(b-27,end-33),(b,end)]
        twin = [(u+21,h+3) for u,h in rail]
        patch(rail,twin,[5,106,19,57,26,151,13],24)
        cut(rail,16,3)
        cut(twin,197,2.4)
        for t in (.29,.49,.69):
            m = p.cubic(*rail)[int(24*t)]
            ring(m[0]+11,m[1]+2,3.72,4.22,136,5)
    # Riveted hinge at the ankle.
    for size,c in [(25,12),(21,102),(18,34),(8,89)]:
        ring(-108,-140,size,size,c)
    for i in range(2):
        p.chain(at(266+i*21,15),at(301+i*21,-831),10+i*4,17)
    # Cornice of the platform. Carved ribs get closer on the curved end.
    for j in range(153):
        a = j*pi/153
        a2 = (j+1)*pi/153
        r = p.rr(0,36)
        p.poly([at(299*cos(t),h+31*sin(t)) for t,h in [(a,0),(a2,0),(a2,51),(a,51)]],
               21+49*cos(a-.68)**2+r,13,.85)
    for d,tone,w in [(1,132,4),(7,17,6),(21,11,3),(34,89,3),(49,17,9),(47,145,2)]:
        p.path(arc(*at(0,d),301*s,31*s,0,pi),tone,w*s)
    for j in range(23):
        u = pi*j/22
        ring(292*cos(u),25+31*sin(u),4,4,11,98,1.2)


def ascension():
    p.sky(1007,304,64,666,-.19,467)
    p.district(lambda x:423-.28*abs(1000-x),113,43,268,2)
    p.bridge((0,497),(2091,301),23,119,1.73,True)
    p.veil(.65*p.clip((p.Y-218)/416+.15*p.clouds),234)
    p.district(lambda x:861-.23*abs(1000-x),94,61,232,2)
    p.bridge((-47,611),(2121,928),14,68,1.96,True)
    p.veil(.63*np.exp(-((p.Y-764+67*p.fog)/215)**2),211)
    p.light(1051,318,-.47,.53)
    for s in [-1,1]:
        for k in range(6):
            x = 1000+s*(649+74*k)
            p.spire(x,-295,121,1532,79-k*9,2)
            for j in range(3):
                h = p.rr(10,984)
                p.wire((x,h),(x+213*s,h-123),p.rr(31,111),13,p.rr(.94,3.72),5)
    foot(1341,449,.994)
    haze(1319,684,432,186,.33)
    foot(674,731,1.16)
    p.bridge((1391,765),(2143,853),3,37,1.74,True)
    p.block(1423,753,138,438,49,72,2)
    p.traveler(1432,743,167,'staff',-1)
    p.crag([(-107,396),(120,527),(183,758),(226,824),(433,947),(669,1094)],17,102)
    p.crag([(2103,694),(1903,721),(1822,864),(1632,968),(1422,1121)],17,98,1)
    for x in (89,213,1842,1916):
        p.chain((x+34,-67),(x,1123),p.rr(24,42),11)
