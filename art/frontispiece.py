"""Original winter engravings for the title leaf, illuminated book and brass HUD.
Run with Python 3.12, Pillow, NumPy and SciPy. All plates are seeded, with only
the logotype depending on the same OFL face as tools/subset.py.
"""
import math, random, sys
from math import pi, cos, sin, atan2, hypot, tau
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
from scipy.ndimage import gaussian_filter, distance_transform_edt, zoom
ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'assets'
rng=random.Random(27691)
R=rng.uniform
S=3
def norm(a):return (a-a.mean())/a.std()
def begin(w,h):
    global im,d
    im=Image.new('L',(w*S,h*S),0)
    d=ImageDraw.Draw(im)
def pt(p):return tuple(round(a*S) for a in p)
def lerp(a,b,t):return a+(b-a)*t
def mix(a,b,t):return (lerp(a[0],b[0],t),lerp(a[1],b[1],t))
def dis(p,q):return hypot(q[0]-p[0],q[1]-p[1])
def polar(p,r,a):return (p[0]+r*cos(a),p[1]+r*sin(a))
def shift(p,x,y):return (p[0]+x,p[1]+y)
def bez(p,q,r,s,t):return mix(mix(mix(p,q,t),mix(q,r,t),t),mix(mix(q,r,t),mix(r,s,t),t),t)
def path(ps,g=248,w=1):d.line([pt(p) for p in ps],int(g),max(1,round(w*S)),joint="curve")
def line(a,b,g=248,w=1):path([a,b],g,w)
def curve(p,q,r,s,g=248,w=1):path([bez(p,q,r,s,i/49) for i in range(50)],g,w)
def poly(ps,g=255,c=None,w=1):
    d.polygon([pt(p) for p in ps],fill=int(g))
    if c is not None:path(ps+[ps[0]],c,w)
def oval(p,r,g=255,w=1,h=None,fill=None):
    h=h if h is not None else r
    d.ellipse((pt(shift(p,-r,-h)),pt(shift(p,r,h))),fill=None if fill is None else int(fill),outline=int(g),width=max(1,round(S*w)))
def dot(p,r,g=255):oval(p,r,g,fill=g)
def diamond(p,w,h,g=255,c=None,l=1):poly([shift(p,0,-h),shift(p,w,0),shift(p,0,h),shift(p,-w,0)],g,c,l)
def star(p,r,n=4,g=251,ratio=.18,angle=0):
    poly([polar(p,r*(1. if i%2==0 else ratio),angle+pi*i/n) for i in range(n*2)],g)
def mirror():
    half=im.crop((0,0,im.width//2,im.height))
    im.paste(ImageOps.mirror(half),(im.width//2,0))
def save(name,scale=1.4,distress=.082):
    n=np.random.default_rng(2195)
    w,h=im.size
    a=im.resize((round(w/S*scale),round(h/S*scale)),Image.Resampling.LANCZOS)
    arr=np.asarray(a,dtype='f')
    y,x=np.indices(arr.shape,dtype='f')
    wear=np.clip(1.-distress*n.normal(.15,.8,arr.shape)-.022*np.sin(x*.43+y*1.572),.39,1.29)
    out=Image.new('RGBA',a.size,(232,232,220,255))
    out.putalpha(Image.fromarray(np.uint8(np.clip(arr*wear,0,255))))
    out.save(ASSETS/('ink-'+name+'.webp'),lossless=True,method=6)
    return out

# A quill is cut as a tapered envelope about a cubic rachis, with staggered
# curved strokes on both sides. Erased barbs give individual feathers a split.
def quill(p,q,r,s,w,glow=1.0,leaf=False):
    length=dis(p,s)
    def point(t,u):
        base=bez(p,q,r,s,t)
        a,b=bez(p,q,r,s,t-.001),bez(p,q,r,s,t+.001)
        angle=atan2(b[1]-a[1],b[0]-a[0])+pi*.5
        profile=(max(0.,sin(pi*t))**(.69 if leaf else .58))*(1.25-t*.60)
        return polar(base,u*profile*w,angle)
    l=max(20,round(length/3))
    outline=[point(i/l,1.) for i in range(l+1)]+[point(i/l,-.83) for i in range(l-1,-1,-1)]
    poly(outline,0,min(242,194*glow),1.6)
    for side in (-.83,1.):
        n=int(length/R(2.23,2.88))
        for i in range(n):
            a=(i+.05)/n
            delta=(.05+.11*sin(a*pi))*(.57 if leaf else 1.18)
            b=min(.99,a+delta)
            brightness=(124+87*abs(sin(a*3.82)))*glow*R(.56,1.21)
            if side<0:brightness*=.84
            end=side*R(.73,1.01)
            if rng.random()<.061:end*=.51
            path([point(a,side*.057),point(a+delta*.22,side*.5),point(b,end)],min(255,brightness),R(.47,1.27))
        for j in (.155,.21):
            path([point(i/32,side*j) for i in range(33)],4,1.2)
        path([point(i/45,side*.98) for i in range(46)],min(255,219*glow),1.05)
    path([point(i/38,0.) for i in range(39)],min(254,239*glow),1.8)
    path([point(i/38,.057) for i in range(35)],21,.88)

def laurel(p,q,r,s,amount,width=22):
    curve(p,q,r,s,223,2.2)
    for j in range(amount):
        t=.085+.84*j/amount
        a=bez(p,q,r,s,t);b=bez(p,q,r,s,t+.04)
        theta=atan2(b[1]-a[1],b[0]-a[0])
        for k in (-1,1):
            ang=theta+k*R(.51,1.28)
            length=R(.87,1.65)*width*(1.-.43*t)
            end=polar(a,length,ang)
            quill(a,polar(a,.44*length,ang+k*.49),polar(end,.36*length,ang+pi+k*.52),end,.176*length,1.14,True)
            if j%2==0:dot(polar(a,length*.69,theta+k*1.63),R(1.3,2.5),239)
    dot(s,2.1);oval(s,5.5,201,1)
def glass(p,r,detail=1.):
    for i in range(90):
        theta=pi*i/45.
        a=polar(p,r,theta);b=polar(p,r*(1.16+R(-.04,.08)),theta)
        line(a,b,R(117,242),.87)
    for a,w,g in [(1.01,2,246),(.979,.94,184),(.942,3.2,227),(.822,1.1,243),(.793,1.3,168)]:
        oval(p,r*a,g,w,fill=5 if a>1 else None)
    for i in range(96):
        angle=i*pi/48
        a=polar(p,.916*r,angle)
        b=polar(p,(.928 if i%4==0 else .882)*r,angle+.027)
        line(a,b,227,2.8 if i%4==0 else .91)
        if i%4==0:dot(polar(p,.856*r,angle),1.39,238)
    for i in range(12):
        a=i*pi/6.
        line(polar(p,.80*r,a),polar(p,.80*r,a+5*pi/6.),177,.88)
        dot(polar(p,.803*r,a),2.31)
    for i in range(4):
        a=i*pi/2.
        star(polar(p,.905*r,a),.167*r,4,247,.221)
    oval(p,.59*r,241,1.38,fill=4)
    oval(p,.554*r,187,1)
    for i in range(84):
        a=i*tau/84
        line(polar(p,.543*r,a),polar(p,.497*r,a),218,.94)
def eye(p,r):
    def lid(t,f):
        return (p[0]+(2*t-1)*r,p[1]+f*r*sin(pi*t)**.84)
    poly([lid(i/65,-.444) for i in range(66)]+[lid(i/65,.414) for i in range(65,-1,-1)],22,255,2.35)
    for i in range(1,69):
        t=i/70
        if i%2:
            line(lid(t,-.464),lid(t,-R(.49,.59)),230,R(.56,2.13))
        u=abs(t-.5)
        if u<.188:continue
        line(lid(t,-.308),lid(t,.236+u*.3),R(165,240),1.23)
        line(lid(t,.271),lid(t,.48),246,.68)
    for f,c,w in [(-.608,187,1.36),(-.399,241,2.1),(.507,204,1.18),(.448,251,1.83)]:
        path([lid(i/66,f) for i in range(67)],c,w)
    oval(p,r*.407,255,2.2,fill=11)
    for i in range(92):
        a=i*tau/92
        line(polar(p,r*R(.193,.289),a),polar(p,r*R(.31,.406),a+R(-.06,.06)),R(96,255),R(.66,1.42))
    oval(p,r*.207,215,.86,fill=0)
    diamond(p,r*.066,r*.181,253)
    dot(shift(p,-r*.151,-r*.139),r*.055)
    dot(shift(p,r*.147,r*.148),r*.028)

def wings():
    begin(1000,312)
    p=(500,161)
    for j in range(170):
        a=tau*(j+.5)/170
        end=(R(108,139)+sin(j*.93)*6) if j%5 else 143
        line(polar(p,R(90,97),a),polar(p,end,a),R(105,217),R(.57,1.43))
    for j in range(26):
        a=(j+.5)*pi/26
        v=polar(p,124,a-pi/2)
        if v[0]>=500:continue
        dot(v,1.5,196)
    # The outer flight feathers descend towards the eye, with two shorter rows
    # catching the rim light. The folded top edge is interrupted at the primaries.
    for i in reversed(range(13)):
        t=i/12
        tip=(8+270*t**1.29,17+219*t**.87)
        root=(413-74*t,155+36*t)
        quill(root,(292-101*t,71+114*t),(142+69*t,150+104*t),tip,18.2-5*t,.89+.16*cos(i*.9))
    for i in reversed(range(13)):
        t=i/12
        tip=(124+216*t**1.32,51+195*t)
        quill((421,164),(372,139+62*t),(227+39*t,154+66*t),tip,R(10.,15.4),1.12)
    for i in reversed(range(10)):
        t=i/9
        tip=(212+171*t**1.13,87+145*t)
        quill((422,162),(352,97+101*t),(269+51*t,147+49*t),tip,R(9.,14.),1.06)
    for j in range(3):
        for i in range(6):
            end=(289+R(-9,4)+32*j+8*i,109+19*i+R(-4,5))
            quill((417,164),(387,153),(319+24*j,139+i*14),end,10-j,1.22)
    for i in range(4):
        curve((406,130+i*4),(273,29+i*5),(194,139+i*2),(60+i*56,5+i*17),197-i*24,1.5-i*.21)
    laurel((432,195),(394,254),(303,293),(206,242),12,24)
    for i in range(7):
        a=polar(p,146,pi*1.11+.129*i)
        if a[0]<417:star(a,6.2 if i%3==0 else 3.2,4,222)
    mirror()
    glass(p,87)
    for s in [-1,1]:
        for t in [-1,1]:
            a=shift(p,t*63,s*56)
            b=shift(p,t*158,s*61)
            c=shift(p,t*172,s*59)
            curve(a,shift(a,t*22,s*49),c,b,212,1.43)
            dot(b,3.3)
        diamond(shift(p,0,s*102),7,31,2,241,1.67)
        diamond(shift(p,0,s*106),2.6,24,219)
        star(shift(p,0,s*142),10,4,240,.128)
    eye(p,54)
    return save('watcher',1.48)

def medal():
    begin(324,342);p=(162,168)
    for i in range(126):
        a=i*tau/126
        line(polar(p,118,a),polar(p,R(122,155) if i%3 else 151,a),R(147,251),R(.93,2.12))
    laurel((161,280),(9,259),(2,61),(116,41),14,32)
    mirror()
    for i in range(8):
        a=i*pi/4
        poly([polar(p,149,a),polar(p,116,a+.079),polar(p,94,a),polar(p,116,a-.079)],6,237,1.85)
        dot(polar(p,115,a),4.1)
    glass(p,107)
    oval(p,80,253,1.8,fill=0)
    oval(p,75,141,1.)
    for s in [-1,1]:
        for j in [0,1]:
            diamond(shift(p,0,s*(112+23*j)),10-6*j,20-9*j,7,242,2.5)
        star(shift(p,0,s*151),12,4,225)
    return save('medal',1.32)
def corner():
    begin(312,278)
    for i in [7,15,22]:
        g=209 if i!=15 else 133
        path([(305 if i==15 else 233,i),(i,i),(i,268 if i==15 else 202)],g,1.7 if i==15 else 1.2)
    for i in range(17):
        r=153+i*8.4
        diamond((r,15),2.6,1.9,213)
        if i<12:diamond((15,r),1.9,2.6,213)
    def refl(p,k):return p if k==1 else p[::-1]
    for sign in [-1,1]:
        P=lambda *a:refl(tuple(a),sign)
        path([P(31,123),P(31,66),P(47,51),P(104,51),P(119,33),P(197,33)],175,1.)
        for n in [31,72,117]:
            star(P(n,32),5,4)
        star(P(193,15),11,4)
        laurel(P(76,53),P(114,111),P(153,8),P(224,35),10,17)
        quill(P(79,77),P(103,97),P(136,103),P(174,67),10,1.27,True)
        quill(P(92,89),P(119,91),P(132,135),P(179,113),7,1.06,True)
        curve(P(92,87),P(197,80),P(203,152),P(127,120),191,1.23)
        star(P(124,119),5.9,4)
        for j in range(5):
            a=179-j*11
            dot(P(a,56+j*3),1.4,186)
        quill(P(59,47),P(87,26),P(105,14),P(139,38),8,1.12,True)
        quill(P(152,39),P(187,30),P(211,68),P(258,20),5.2,1.17,True)
    p=(62,62)
    diamond(p,46,46,0,250,2.13)
    diamond(p,36,36,0,190,1.0)
    for a in range(8):
        theta=a*pi/4
        poly([polar(p,32,theta),polar(p,8,theta+.29),p,polar(p,7,theta-.29)],230)
    oval(p,11,249,1,fill=11)
    star(p,8,4,255)
    star((15,15),12,4)
    return save('corner',1.35)

def flourish():
    begin(488,102)
    for x,s in [(13,7.9),(32,7),(42,3.5),(188,4.),(236,6),(465,7.61)]:
        star((x,51),s,4,238,.23)
    for y,v in [(51,1.4),(47,1.),(55,.94)]:
        poly([(24,y),(196,y-v),(461,y),(215,y+v)],199)
    oval((80,51),13,247,1.26)
    diamond((80,51),28,16,11,233,1.38)
    diamond((80,51),19,11,180,241,1.38)
    diamond((80,51),7,9,1)
    for k in [-1,1]:
        quill((99,51),(154,42),(158,51+k*49),(238,51+11*k),6.2,1.19,True)
        quill((136,51+8*k),(171,51+39*k),(209,51+k*53),(251,51+17*k),4.5,1.19,True)
        curve((86,51+9*k),(121,51+42*k),(217,51+14*k),(242,51+4*k),216,1.07)
        curve((202,51+9*k),(224,51+12*k),(297,51+46*k),(349,51),176,1.17)
        for i in range(12):
            dot((235+i*8.12,51+k*(5.+.76*sin(i*.68))),1.2 if i%3 else 1.8,210)
    return save('flourish',1.3)
def mark():
    # The type is carved in three depths, with a cold bevel and hatching
    # parallel to the foot of each character. Cutouts survive downsampling.
    random=np.random.default_rng(4197)
    nameplate=Image.new('L',(1696,808))
    brush=ImageDraw.Draw(nameplate)
    f=ImageFont.truetype(str(ROOT/'.tools/NotoSerifSC.ttf'),756)
    for i,c in enumerate('隙城'):
        brush.text((25+902*i,-188),c,font=f,fill=255)
    arr=np.array(nameplate)
    x0,y0,x1,y1=nameplate.getbbox()
    arr=arr[y0-21:y1+21,x0-21:x1+21]
    h,w=arr.shape
    y,x=np.indices((h,w),dtype='f')
    outside=distance_transform_edt(arr<128)
    inside=distance_transform_edt(arr>127)
    g=gaussian_filter(random.normal(0.,1.,(h,w)),1.71)
    grain=random.normal(0.,1.,(h,w))
    scratch=norm(gaussian_filter(grain,(2.,4.)))
    d=inside+g*4.29+grain*.45
    vy,vx=np.gradient(gaussian_filter(inside,2.74))
    shades=.74*vx+.98*vy
    shading=235+scratch*7+grain*7+shades*18.-14*y/h
    hatch=np.sin(.96*y-.54*x+g*1.22+1.41*np.sin(x*.022))
    cross=np.sin(.74*x+.42*y+.19*scratch)
    shading-=np.clip((-shades+.09)*.8+y/h*.74,0,1)*np.clip((hatch-.49)*1.91,0,1)*117
    shading-=np.clip((cross-.65)*3.,0,1)*np.clip(y/h-.51,0,1)*112
    shading=np.where(d<6,212+shades*59.,shading)
    shading=np.where((d>7)&(d<9.1)&(scratch>-.6),108+32*shades,shading)
    shading=np.where((d>10)&(d<13.),245.,shading)
    freckles=gaussian_filter(grain,.78)
    shading-=np.clip((freckles-.54)*5,0,1)*98.
    a=np.where((d>1.)&(inside>0.),shading,0)
    a=np.where((outside>5)&(outside<7.)&(scratch>-.42),109.,a)
    a=np.where((arr>0)&(inside<2.),249.,a)
    # Sporadic lost ink beside the edges, not a repeating noise filter.
    a=np.where((g<-.265)&(outside>1.)&(outside<15.),127.+grain*36.,a)
    out=Image.new('RGBA',(w,h),(240,241,233,255))
    out.putalpha(Image.fromarray(np.uint8(np.clip(a*1.089,0,255))))
    out=out.resize((1132,round(h/w*1132)),Image.Resampling.LANCZOS)
    out.save(ASSETS/'ink-title.webp',lossless=True,method=6)

def paper():
    # Felt marks, compressed fibre and a fine laid wire texture, tileable in
    # both directions. The same paper is used in positive and negative.
    gen=np.random.default_rng(262)
    m=1024
    def field(h,w):
        u=gen.standard_normal((h,w)).astype('f')
        return norm(zoom(u,(m/h,m/w),mode="grid-wrap",grid_mode=True))
    band=field(7,7)*14+field(25,25)*10+field(117,38)*6+field(74,236)*5
    grit=field(m,m)
    flecks=np.clip((norm(gaussian_filter(grit,.97,mode='wrap'))-1.66)*1.1,0,1)
    v=174+grit*22+band+field(27,645)*4+field(550,60)*5-flecks*47
    v[:,4::8]-=10
    v[::128]-=15
    Image.fromarray(np.uint8(np.clip(v,0,255))).save(ASSETS/'ink-fibre.webp',quality=84,method=6)

def armillary():
    begin(848,848);p=(424,424)
    for i in range(384):
        a=tau*i/384
        line(polar(p,338,a),polar(p,401 if i%24==0 else R(351,389),a),R(92,198),R(.51,1.49))
    for r,w,g in [(404,1.,202),(396,.86,182),(392,1.7,247),(384,.56,137),(343,1.5,245),(319,2.5,197),(313,.65,199),(290,1.7,221),(284,3.8,224),(275,1.25,188),(246,.85,187),(194,.84,213)]:
        oval(p,r,g,w)
    for i in range(96):
        a=tau*i/96.
        line(polar(p,319,a),polar(p,340 if i%2==0 else 332,a),225,1.66)
        if i%4==0:diamond(polar(p,331,a),3,3,254)
        if i%8==0:
            line(polar(p,277,a),polar(p,277,a+tau/3.),227,1.63)
            line(polar(p,278,a),polar(p,278,a+pi/2),171,.87)
            oval(polar(p,367,a),20,247,2.31,fill=0)
            oval(polar(p,367,a),14,217,1.16)
            star(polar(p,367,a),11,4)
    for a in [0,pi/4,pi/2,-pi/4]:
        line(polar(p,417,a),polar(p,417,a+pi),197,1.61)
        for j in [0,pi]:
            diamond(polar(p,398,a+j),7,7,3,250,2.5)
    for i in range(6):
        oval(polar(p,137,tau*i/6),137,180,.95)
    for j in [-1,1]:
        for i in range(5):
            a=pi/12*(i+1)
            dot(polar(p,300,j*a),2)
            dot(polar(p,300,j*a+pi),2)
    return save('armillary',1.2)

if __name__=='__main__':
    for f in [wings,corner,medal,flourish,mark,paper,armillary]:
        if len(sys.argv)==1 or f.__name__ in sys.argv:f()
