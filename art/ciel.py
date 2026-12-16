"""CIEL, a diptych. Draw three WebP separations at 2500 x 1250 per plate.

python art/ciel.py [33 34] [--proof]
The traveller stands at the same vanishing point on both sides. The seam
pattern in the lower wall reappears in the soil under the beech roots.
"""
from math import pi, sin, cos, sqrt, exp, hypot
from concurrent.futures import ProcessPoolExecutor
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageOps
import plates as p
from plates import (layer, line, path, poly, ellipse, add, mid, mul, sub,
                    clamp, unit, mix, curve, stroke, bowed, cubic, serrate,
                    veil, clip, H, W, PAPER, CUBIC, LANCZOS, pt)


def ground(x, y, value):
    return value + 32*exp(-((x-1010)/591)**2)-29*max(0, (y-807)/139)


def mosaic(top, value, pitch=1):
    # Seams and formwork tie holes repeat on the two sides of the wall.
    def at(i,j):
        return (1000+i*121*(1+.178*j)*pitch, top+12*j+3.3*j*j)
    for j in range(11):
        for i in range(-11,11):
            a,b,c,d=at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)
            if c[0]<0 or d[0]>W or a[1]>H:
                continue
            g=ground(*mid(a,c),value)+r(-11,11)
            poly([a,b,c,d],g,g-58,1.6)
            line(add(a,(0,1.8)),add(b,(0,1.8)),g+57,1.62)
            line(add(a,(1.2,0)),add(d,(1.2,0)),g+32,1.12)
            for _ in range(27):
                u,v=r(.01,.88),r(0,1)
                start=mid(mid(a,d,v),mid(b,c,v),u)
                end=mid(mid(a,d,v),mid(b,c,v),min(.991,u+r(.03,.56)))
                line(start,end,g+r(-21,13),r(.39,1.4))
            for u,v in [(.094,.23),(.906,.23),(.094,.81),(.906,.81)]:
                x,y=mid(mid(a,d,v),mid(b,c,v),u)
                ellipse(x,y,1.86+.18*j,.48+.115*j,g-43)
                line((x-2,y+1),(x+2,y+1),g+11,.76)


def wall():
    # Nothing breaks the top edge of the frame. The slope of the shuttering,
    # not a skyline, gives the wall its height.
    layer(67)
    def at(i,v):
        y=723-v
        u=(i-.36)*268
        f=1-v*.000274
        return (1000+u*f, y+u*(.032-.000026*v))
    for i in range(-7,7):
        for j in range(5):
            v=221*j
            w=221*(j+1)
            a,b,c,d=at(i,v),at(i+1,v),at(i+1,w),at(i,w)
            if min(a[0],d[0])>2048 or max(b[0],c[0])<-28 or a[1]<-55:
                continue
            g=(45+47*exp(-((i+.58)/2.61)**2)+r(-5,5))+8*j
            poly([a,b,c,d],g,g-38,1.95)
            line(a,d,g-36,2.71)
            line(add(a,(1.98,0)),add(d,(1.98,0)),g+51,1.28)
            line(add(a,(0,-1.72)),add(b,(0,-1.72)),g+35,1.14)
            for _ in range(156):
                t=r(.01,.99)
                v0=r(.05,1)
                q=mid(a,b,t)
                e=mid(d,c,t)
                line(mid(q,e,v0),mid(q,e,max(0,v0-r(.03,.92))),g+r(-15,12),r(.33,1.32))
            for t in [.11,.357,.643,.89]:
                for v0 in [.139,.86]:
                    x,y=mid(mid(a,d,v0),mid(b,c,v0),t)
                    ellipse(x+.5,y+1.6,2.61,2.11,g+41)
                    ellipse(x,y,2.72,2.14,g-63)
            for _ in range(3):
                x,y=mid(a,b,r(.04,.96))
                line((x,y),(x+(x-1000)*.011,y+r(10,59)),g-16,r(.46,1.21))
    # Centuries of rain have left vertical channels down the concrete.
    erosion=p.noise((H,W),188,7,5,.74)
    gradient=clip(.26+.17*p.clouds+.078*erosion)
    veil(gradient,68+erosion*18+p.fog*6)
    u=(X-1270+Y*.39)
    veil(clip(.87*np.exp(-((u+98)/428)**2)*(.94-.00052*Y)+.046*p.clouds),201)
    veil(clip(.34*np.exp(-((u-163)/86)**2)+.01*p.fog),197)
    veil(.32*clip(.94-abs(1000-X)/1241)*(Y/780)**2,187)
    veil(clip((Y-528)/218+p.fog*.12)*.47,35)
    # A single long construction break makes the change of plane legible.
    for off,c,w in [(0,13,8),(-7,24,3),(-11,81,1.4),(-21,27,1)]:
        line((0,688+off),(2000,752+off),c,w)
    for j in range(12):
        u=j*195
        line((u,680+.032*u),(u,777),35,1.7)
    veil(clip(.25*np.exp(-((Y-683)/91)**2)+.034*p.fog),157)
    p.save(0)
    layer()
    # Forecourt and windblown grit. No doors, trees or other datum of scale.
    for i in range(91):
        x=i*23
        c=r(31,69)
        poly([(x,687+x*.032),(x+23,687+(x+23)*.032),
              (x+23,764),(x,764)],c)
    line((-40,691),(2052,758),132,1.86)
    mosaic(748,71)
    for _ in range(872):
        x=r(-6,2006)
        y=r(690+x*.032,782)
        w=r(.4,9)
        ellipse(x,y,w,w*.27,r(9,91))
    for _ in range(37):
        i=ri(0,1)
        x=r(-33,591) if i==0 else r(1511,2019)
        y=r(737,981)
        path(serrate([(x,y),(x+r(-93,93),y+18),(x+r(-96,99),y+34)],2.11,6),12,r(.64,1.87))
    p.save(1)
    layer()
    # A narrow shadow of the pilgrim stretches back along the joints.
    for _ in range(72):
        x=1018+r(-8,8)
        v=r(31,167)
        line((x,792),(x-v*.61+r(-6,6),792+v),r(22,56),r(.53,1.34))
    p.traveler(1015,793,104,'post')
    for _ in range(483):
        x=r(-6,2041)
        y=r(754,1117)
        if abs(x-960)<278 and y<914:
            continue
        span=r(1,19)
        g=r(9,53)
        ellipse(x-span,y,span*1.29,span*.12,14)
        poly(serrate([(x-span,y),(x-.47*span,y-r(.17,.57)*span),(x,y),(x-6,y+1)],1.21,3),g,g-12,.6)
    p.save(2)


def leaf(x,y,angle,size,g,veins=True):
    dx,dy=cos(angle),sin(angle)
    def q(t,v):
        return x+size*(dx*t-dy*v),y+size*(dy*t+dx*v)
    a,b=q(0,0),q(1,r(-.12,.12))
    l=q(.35,-r(.16,.35))
    h=q(.47,r(.18,.31))
    poly([a,l,q(.61,-.17),b,q(.54,.21),h],g,g-26,.51)
    if veins and size>5:
        line(a,b,g+27,.71)
        if size>11:
            line(mid(a,b,.34),h,g+23,.54)
            line(mid(a,b,.45),l,g+18,.52)


def crown(cx,cy,rx,ry,gray,n,light=76):
    """Broken ovals of leaf cover, dark underneath, picked out towards the sun."""
    for k in range(n):
        a=r(0,pi*2)
        d=sqrt(r(0,1))
        x=cx+rx*cos(a)*d
        y=cy+ry*sin(a)*d
        facing=.5+.5*cos(a+.82)
        g=gray+r(-19,18)+facing*light*d**4
        q=r(3,12)
        ellipse(x,y,q,q*.79,g,g-31,.56)
        for j in range(4):
            leaf(x,y,a+j*1.34,q*r(.59,1.71),g+r(-19,21),False)


def wood(rail,width,base,grain=41,roots=False):
    """Carve the growth rings and split bark along the axis of a cubic stroke."""
    center=cubic(*rail,44)
    planes=[]
    for i,q in enumerate(center):
        u,v=unit(sub(center[min(i+1,44)],center[max(0,i-1)]))
        t=i/44
        swell=1+.079*sin(t*19)+.037*sin(t*51)
        planes.append((q,mul((-v,u),width*.5*mix(1,.02 if roots else .48,t)*swell)))
    def point(i,t):
        q,n=planes[i]
        return add(q,mul(n,t))
    left=[point(i,-1) for i in range(45)]
    right=[point(i,1) for i in range(45)]
    poly(left+right[::-1],base,7,2)
    for i in range(grain):
        u=(i+.5)*2/grain-1
        x=r(0,pi*2)
        pts=[point(j,u+.064*sin(.23*j+x)+r(-.017,.017)) for j in range(45)]
        lit=exp(-((u-.69)/.26)**2)
        path(pts,base+lit*54+r(-16,18),max(.68,width/grain*.86))
        for _ in range(3):
            a=ri(0,36)
            b=ri(a+3,min(45,a+17))
            stroke(pts[a:b],base+r(-47,27)+lit*70,r(.44,2.32))
    for _ in range(int(width*.72)):
        i=ri(1,40)
        u=r(-.93,.83)
        line(point(i,u),point(i+1,u+r(-.08,.12)),base+r(-32,19),r(.54,1.17))


def ivy(start,end,bend,width=3,length=17):
    a,b=start,end
    points=cubic(a,add(mid(a,b,.31),(bend,-11)),add(mid(a,b,.78),(-bend,18)),b,47)
    path(points,9,width*1.61)
    path([add(q,(1.4,.42)) for q in points],76,width*.46)
    for j,q in enumerate(points):
        if ri(0,4):
            s=(-1)**j
            x,y=q
            leaf(x,y,pi*(.5-.34*s)+r(-.58,.58),r(.4,1.38)*length,r(22,97))


def flower(x,y,size,red=False):
    line((x,y),(x+r(-12,12),y+size*3),62,1.24)
    for t in range(6):
        a=t*pi/3
        u,v=x+size*.53*cos(a),y+size*.53*sin(a)
        ellipse(u,v,size*.46,size*.44,r(185,234) if red else r(201,249),39,.72)
        if red:
            rad=size*.427
            redpen.ellipse(pt((u-rad,v-rad))+pt((u+rad,v+rad)),255)
        line((x,y),(u,v),125,.69)
    ellipse(x,y,size*.23,size*.24,42,202,.58)


def forest():
    global redpen
    layer(71)
    light=np.exp(-((X-1040)/561)**2-((Y-229)/531)**2)
    air=71+129*light+12*p.fog+17*p.clouds
    p.page.paste(p.field(air).resize(PAPER,CUBIC),(0,0))
    for j in range(46):
        u=r(-16,2021)
        if abs(u-1079)<148 and ri(0,3):
            continue
        w=r(4,32)
        wood([(u,924),(u+24,493),(u+r(-52,73),189),(u+r(-119,119),-157)],w,r(39,119),7)
    veil(clip(.37+.44*light+p.fog*.061),222)
    for k in range(59):
        x=r(-63,2031)
        y=r(351,799)
        if 813<x<1137 and y<662:
            continue
        crown(x,y,r(71,197),r(41,112),r(49,107),118,81)
    for x,y in [(101,264),(345,307),(538,111),(711,211),(1298,62),(1471,225),(1819,100)]:
        wood([(x,917),(x-73,616),(x+48,y),(x+13,-116)],r(21,64),r(26,64),21)
        for _ in range(3):
            h=r(63,518)
            wood([(x,h+121),(x-21,h+103),(x-169,h-11),(x-197,h-91)],17,38,9,True)
    veil(clip(.18+.32*light+.14*p.fog),207)
    for _ in range(21):
        x=r(0,1976)
        y=r(-84,241)
        if abs(x-1097)<166:
            continue
        crown(x,y,r(106,296),r(73,212),r(17,67),327)
    # Columns of light splay from a small gap in the canopy.
    d=(X-1149)+Y*.42
    f=.5+.5*np.sin((d+8*p.clouds)/(Y*.033+11))
    veil(clip(light*.32+.61*np.exp(-(d/(104+Y*.26))**2)*(.51+.49*f)),244)
    for _ in range(129):
        x=r(984,1283)
        y=r(7,105)
        width=r(-21,21)
        line((x,y),(x-279+width,813),r(196,255),r(.34,.79))
    p.save(0)
    layer()
    # The soil has peeled away from an ancient floor.
    mosaic(737,57,.91)
    # Thin soil and pebbles break through the retaining grid. A central
    # tongue of undisturbed concrete survives between the trees.
    for s in (-1,1):
        for i in range(437):
            x=998+s*r(126,768)
            y=r(729,947)
            if abs(x-998)<223+(y-713)*.61+47*sin(.073*y):
                continue
            q=r(2,24)
            ellipse(x,y,q,q*r(.22,.67),r(21,63),12,1)
            line((x-q*.71,y-2),(x+q*.51,y-4),r(53,98),.92)
    for j in range(183):
        x=r(580,1380)
        if abs(x-980)<21:
            continue
        y=738+r(-4,7)
        leaf(x,y,r(-2.84,-.08),r(4,21),r(41,93))
    for j in range(28):
        x=r(619,1297)
        y=r(749,947)
        path(serrate([(x,y),(x+21,y+12),(x+67,y+17)],3.91,6),18,.96)
    for x,s in [(427,1),(1553,-1)]:
        wood([(x,773),(x+s*42,456),(x+s*34,275),(x+s*126,-163)],161,26,91)
        for k in range(8):
            v=r(41,451)
            u=x+s*r(-391,393)
            wood([(x,v+149),(x+s*46,v+11),(u-s*96,v+77),(u,v-168)],r(23,64),21,21,True)
            crown(u,v-147,r(91,193),r(49,117),24,157)
        for k in range(12):
            u=x+s*r(-268,263)
            ivy((u,r(-101,146)),(u+r(-31,64),r(143,663)),r(-52,109),2.7,12)
    for k in range(35):
        u=r(-14,2022)
        v=r(661,777)
        if abs(u-958)>200:
            crown(u,v,r(58,127),r(28,74),r(17,47),109)
    for side in (-1,1):
        x=933+side*524
        for k in range(14):
            target=x-side*r(24,417)
            wood([(x,511),(x-side*46,768),(target+side*67,688),(target,r(761,936))],
                 r(14,47),r(22,54),17,True)
    for _ in range(159):
        x=r(-24,2011)
        if abs(x-986)<203:
            continue
        y=r(669,882)
        leaf(x,y,r(-pi,-.01),r(7,36),r(14,71))
    for _ in range(47):
        x=r(329,1651)
        y=r(672,771)
        if abs(x-962)>204:
            flower(x,y,r(2.7,6.91))
    p.save(1)
    layer()
    red=Image.new('L',PAPER)
    redpen=ImageDraw.Draw(red)
    for x,sgn in [(106,1),(1866,-1)]:
        wood([(x,941),(x+sgn*181,603),(x+sgn*179,196),(x+sgn*76,-219)],307,17,117)
        wood([(x+sgn*49,541),(x+sgn*83,303),(x+sgn*449,251),(x+sgn*587,-26)],129,12,76,True)
        for k in range(15):
            u=x+sgn*r(94,438)
            ivy((u,r(-106,33)),(u+sgn*r(12,232),r(99,666)),r(-162,117),r(1.84,5.1),22)
        for k in range(13):
            u=x+sgn*r(211,767)
            wood([(x+sgn*33,r(542,746)),(x+sgn*159,917),
                  (u-sgn*152,r(705,967)),(u,r(843,1091))],r(22,122),r(13,36),33,True)
        for _ in range(42):
            u=x+sgn*r(-147,529)
            ivy((u,701+r(-168,144)),(u+sgn*r(-90,80),1018),66,1.8,19)
        for _ in range(26):
            x1=x+sgn*r(92,584)
            v=r(724,947)
            for k in range(13):
                leaf(x1,v,r(-pi,-.02),r(11,59),r(14,81))
            if ri(0,2):
                flower(x1,v-31,r(4,8))
    for k in range(14):
        u=r(130,1901)
        if abs(u-1196)>272:
            crown(u,r(-44,78),r(112,264),r(57,176),r(13,32),225)
    for x,y,size in [(521,749,10.5),(544,767,6.4),(1463,819,8.5)]:
        flower(x,y,size,True)
    for x in (360,1610):
        side=1 if x<800 else -1
        for k in range(5):
            sx=x+r(-84,83)
            u=sx+side*r(181,342)
            v=r(867,1024)
            wood([(sx,743),(sx+side*123,912),(u-side*94,v-193),(u,v)],
                 r(14,52),r(24,59),31,True)
    for j in range(41):
        x=1001+r(-11,8)
        v=r(16,123)
        line((x,787),(x+v*.38+r(-3,3),787+v),r(29,69),r(.4,1.1))
    p.traveler(1001,787,113,'post')
    ink=p.bite(2)
    alpha=ink.getchannel('A')
    # An isolated touch of madder on three corollas. The rest is silver ink.
    color=ImageOps.colorize(ink.convert('L'),(41,12,14),(208,103,82)).convert('RGBA')
    ink=Image.composite(color,ink,red.resize(p.SIZE,LANCZOS))
    ink.putalpha(alpha)
    ink.save(p.OUT/'plate-34-2.webp',quality=89,method=4,alpha_quality=93)


def render(n):
    global X,Y,r,ri
    p.prepare(n)
    X,Y,r,ri=p.X,p.Y,p.rr,p.ri
    [wall,forest][n-33]()
    scene=Image.open(p.OUT/f'plate-{n}-0.webp').convert('RGBA')
    for j in (1,2):
        plane=Image.open(p.OUT/f'plate-{n}-{j}.webp')
        assert plane.size==scene.size==p.SIZE
        assert plane.mode=='RGBA' and plane.getchannel('A').getextrema()==(0,255)
        scene.alpha_composite(plane)
    scene.resize((1400,700),LANCZOS).save(p.PROOFS/f'ciel-{n}.png')


if __name__=='__main__':
    tasks=[int(a) for a in sys.argv[1:] if not a.startswith('-')] or [33,34]
    if not set(tasks)<={33,34}:
        raise SystemExit('Choose plate 33 or 34')
    p.PROOFS.mkdir(parents=True,exist_ok=True)
    p.OUT.mkdir(parents=True,exist_ok=True)
    if len(tasks)==1:
        render(tasks[0])
    else:
        with ProcessPoolExecutor(2) as pool:
            list(pool.map(render,tasks))

