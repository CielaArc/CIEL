"""Two alternative impressions of The Bell. A live game's chosen keeper is
engraved on the same ground, beneath the same bell, pilgrim and tide rings.
No rendered screenshot, external model or generated bitmap is used here.
"""
from math import sin, cos, pi, exp, sqrt, hypot

from plates import line, path, poly, stroke, ellipse, cubic, mid, add, mul, sub, lozenge
from remains import arc

TAU=pi*2


def pearl(w,x,y,d,clear=False):
    """A hollow drop or the little calcified pearls on the edges of a fin."""
    if d<2:
        ellipse(x,y,d,d,213,48,.48)
        return
    ellipse(x,y,d,d,None if clear else 67,8,.051*d+.5)
    for j in range(9):
        k=j/9
        s=d*(.931-.023*j)
        stroke(arc(x,y,s,s,2.62+.043*j,5.54-.09*j,27),234-152*k, .055*d+.67)
    for k in range(3):
        s=d*(.887-k*.046)
        stroke(arc(x,y,s,s,.077,1.451+.093*k,19),137-k*19,.06*d+.32)
    ellipse(x-d*.314,y-d*.444,.137*d,.098*d,248)
    ellipse(x-d*.565,y-d*.119,.039*d,.051*d,240)


def band(w,top,base,shade=38,lights=134,lines=30,ease=0):
    """Burnish along the vein between two cubic boundaries."""
    r=w.r
    assert len(top)==len(base)
    poly(top+base[::-1],shade,12,2.43)
    n=len(top)
    for j in range(lines):
        f=(j+.5)/lines
        g=shade+lights*(.773*exp(-((f-.247)/.163)**2)+.391*exp(-((f-.91)/.071)**2))
        a=[mid(p,q,f) for p,q in zip(top,base)]
        path(a,g+r(-19,19),r(1.15,3.41))
        if j%3==0:stroke(a,g*.396,1.)
        if j%2:
            at=w.ri(0,n//2)
            stroke(a[at:at+w.ri(n//7,n//2)],g+r(11,72),r(.46,1.49))
    path(top,13,2.243)
    path(base,12,2.4)
    edge=[mid(p,q,.048) for p,q in zip(top,base)]
    stroke(edge,226,1.87)
    if ease:
        for i in range(1,ease):
            f=i/ease
            step=min(n-2,round((n-1)*f))
            q=top[step]
            p=base[max(0,step-3)]
            a=mid(p,q,r(.071,.52))
            d=mid(p,q,r(.54,.94))
            stroke(cubic(a,mid(p,q,.71),mid(a,d,.65),d,9),r(7,39),.82)


def plume(w,o,d,half,curve=0,ray=False):
    """The two counter-curved webs of a barbed feather."""
    vx,vy=sub(d,o)
    span=hypot(vx,vy)
    normal=vy/span,-vx/span
    def pt(t,k=0):
        y=sin(pi*t)*curve+k*half*max(0,sin(t*pi))**.786*(1.138-.421*t)
        return add(mid(o,d,t),mul(normal,y))
    rachis=[pt(j/57) for j in range(58)]
    for s in [-1,1]:
        border=[pt(j/57,s) for j in range(58)]
        band(w,border,rachis,26 if s<0 else 39,103 if ray else 73,18)
        for j in range(69):
            v=(j+1)/74
            m=min(1,v+.16*sin(pi*v))
            k=j/69
            a,b=pt(v),pt(m,s)
            stroke(cubic(a,pt(k+.024,.471*s),mid(a,b,.749),b,8),w.r(8,55),w.r(.54,1.68))
        stroke([pt(j/47,.919*s) for j in range(48)],172,1.16)
    path(rachis,18,4.1)
    stroke(rachis,203,1.61)
    if span>110:
        pearl(w,*pt(.71),.256*half)
        lozenge(*pt(.71),.043*half,.153*half,4)
    stroke([pt(.951),d,add(d,mul(sub(d,pt(.951)),1.36))],4,2.29)


def aperture(w,x,y,radius,angle):
    """Radial hatching around a long, narrow pupil and three raised rims."""
    q=radius
    def at(u,v):
        return (x+q*(u*cos(angle)-v*sin(angle)),y+q*(u*sin(angle)+v*cos(angle)))
    def ring(size):
        return [at(.983*size*cos(j*pi/81),.887*size*sin(j*pi/81)) for j in range(163)]
    for a,c in [(1.36,9),(1.29,72),(1.176,17),(1.135,171),(1.069,14),(.983,129)]:
        poly(ring(a),c,6,1.53)
    for t in range(0,96,2):
        k=TAU*t/96
        line(at(1.169*cos(k),1.066*sin(k)),at(1.274*cos(k),1.141*sin(k)),w.r(56,198),1.47)
    for j in range(363):
        a=j*TAU/363
        d=cos(a);s=sin(a)
        c,d2=w.r(.119,.431),w.r(.613,.96)
        z=at(.978*d*d2,.876*s*d2)
        p=at(.782*d*c,.941*s*c)
        stroke(cubic(p,at(.441*d+.025,.461*s),at(.57*d-.034,s*.551),z,12),
               w.r(27,252)-27*sin(a),w.r(.495,2.41))
    for j in range(74):
        b=j/73
        u=b*.448-.212
        k=.688*sqrt(max(.0,1.-(u/.249)**2))
        line(at(u,-k),at(u,k),236,1.32)
    poly([at(.159*sin(t*pi/37),.72*cos(t*pi/37)) for t in range(74)],4,11,1.1)
    for j in range(15):
        a=w.r(.06,.62)
        stroke(cubic(at(-.119,a),at(-.096,.4),at(-.112,.121),at(.012,-.57),17),w.r(6,53),.88)
    pearl(w,*at(-.171,-.356),q*.069)


def crown(w):
    """鳃冠. Barbs behind the two shoulders frame the third, lower aperture."""
    r=w.r
    for s in [-1,1]:
        def f(a,b):return 873+a*s,b
        # A receding rail of fins behind the proboscis.
        for j,(x,y,l) in enumerate([(531,452,65),(552,356,54),(519,284,62),
                (479,166,68),(437,114,84),(356,177,77),(305,67,79),
                (223,118,78),(164,32,75),(76,43,62)]):
            plume(w,f(32+7*j,427),f(x,y),l,(-49+5*j)*s)
        # The two hands curl out of the water, carried by chains of pearls.
        arm=cubic(f(61,399),f(277,521),f(326,653),f(462,473),84)
        border=cubic(f(63,425),f(233,596),f(394,732),f(480,487),84)
        band(w,arm,border,29,151,43,36)
        for k,q in enumerate(border[4:-6:3]):
            pearl(w,*q,15-k*.287)
            if k%3==1:
                p=add(q,(s*(17+k),27))
                stroke(cubic(q,add(q,(s*24,51)),p,add(p,(s*14,17)),23),25,6)
        branch=cubic(f(415,523),f(474,449),f(526,477),f(617,523),45)
        path(branch,9,11);stroke(branch,159,6)
        for j in range(6):
            a,b=branch[j*9],branch[max(0,j*9-6)]
            tip=add(a,(s*(-7+j*7),-r(57,113)))
            q=mid(a,tip,.632)
            stroke(cubic(add(a,(-s*16,5)),b,q,tip),16,11)
            stroke(cubic(a,mid(a,b,.21),add(q,(s*9,-23)),tip),141,5)
            pearl(w,*a,10)
        for j in range(6):
            x=83+62*j
            a=f(x,365-j*7);d=f(x+61,109+j*21)
            b=f(x+89,364);c=f(x+133,167)
            q=f(x-126,303)
            band(w,cubic(a,b,c,d,39),cubic(a,q,mid(q,d,.61),d,39),37,168,23)
            pearl(w,*d,8.4)
    # The central mantle and luminous third-eye scar.
    band(w,cubic((667,365),(690,223),(961,154),(1106,367),86),
         cubic((667,365),(711,532),(930,604),(1106,367),86),36,181,63,50)
    for s in [-1,1]:
        def f(a,b):return 873+a*s,b
        for j in range(10):
            k=j/9
            plume(w,f(44,419),f(454-291*k,403-182*k),44-k*16,.69*s*(101*k-39),True)
        aperture(w,*f(264,355),68,-.579*s)
        for j in range(4):
            a=f(129-j*7,354+j*14);d=f(107+j*24,602+j*9)
            v=f(148+j*13,451);u=f(174+j*17,521)
            band(w,cubic(a,v,u,d,41),cubic(a,f(65,449),mid(d,v,.74),d,41),35,173,14,27)
        a=f(89,370);d=f(41,609)
        band(w,cubic(a,f(151,421),f(123,523),d,58),
             cubic(a,f(101,433),f(95,503),d,58),37,181,25)
        for j in range(4):
            p=f(42+j*7,372)
            b=f(68+j*7,322+3*j)
            stroke(cubic(p,f(64,357),f(78,339),b),8,7.5)
            stroke(cubic(p,f(64,357),f(78,339),b),201,2.1)
    aperture(w,873,436,74,0)
    aperture(w,873,260,28,pi*.5)
    for j in range(129):
        a=r(0,TAU)
        x,y=873+r(462,653)*cos(a),323+293*sin(a)
        pearl(w,x,y,r(1,4.9))

def breaker(w,p,q,depth,light,number=5):
    """A translucent curling volume traced with long parallel counter-cuts."""
    r=w.r
    n=len(p)
    band(w,p,q,depth,light,110)
    # Engrave the folds with raised grey ridges and short engraved barbs.
    for j in range(number):
        start=r(.07,.9)
        k=r(0,TAU)
        def fold(v,d=0):
            i=int(v*(n-1))
            f=start+.044*sin(k+v*9.)+.089*cos(k-v*5.)+d
            return mid(p[i],q[i],max(.03,min(.979,f)))
        for m in range(12):
            a=[fold(i/(n-1),.0033*m) for i in range(n)]
            stroke(a,21 if m<4 else 122+47*sin(m*.83),1.15)
        for i in range(11,n-6,2):
            t=i/n;f=fold(t)
            line(f,add(f,(r(-6,1),r(-11,-2))),r(8,44),r(.69,1.23))
    for j in range(53):
        a=w.ri(5,n-6);f=r(.07,.91)
        pos=mid(p[a],q[a],f)
        d=min(r(2,16),hypot(*sub(p[a],q[a]))*.081)
        pearl(w,*pos,d,True)
    for j in range(160):
        a=w.ri(0,n-1)
        x,y=mid(p[a],q[a],r(.02,.63))
        d=r(.41,1.38)
        ellipse(x,y,d,d,r(121,242))


def drowned_dial(x,y):
    """The same missing quarter and two axles as the clock within the crest."""
    def at(a,r):
        u,v=cos(a)*r,sin(a)*r
        # Compress the face into the water and let two currents cut across it.
        return (x+.97*u+.137*v+1.95*sin(.063*v+.011*u),y+.931*v-.137*u+1.27*cos(.048*u+.038*v))
    def rim(radius,start,end,c,width):
        stroke([at(start+(end-start)*j/96,radius) for j in range(97)],c,width)
    gap=1.88
    for k in range(6):
        a=k*TAU/6-.142
        for j in range(2):
            b=a+.053*j
            line(at(b,19),at(b,78),9,5.2)
            line(at(b,19),at(b,78),126+56*j,1.31)
    for r,u,v,c,b in [(114,gap,gap+5.44,6,12.6),(119,gap,gap+5.44,183,1.9),
                       (114,gap,gap+5.44,127,3.1),(109,gap,gap+5.44,232,1.43),
                       (82,0,TAU,11,10.3),(86,0,TAU,191,2.63),(80,0,TAU,143,2.21),
                       (71,-1.48,3.17,156,1.53),(48,-2.7,1.55,6,4.6),
                       (47,-2.7,1.55,168,1.36),(36,.19,TAU+1,122,1.22)]:
        rim(r,u,v,c,b)
    for j in range(60):
        a=j*TAU/60
        if 1.04<a<gap:continue
        major=j%5==0
        m=89 if major else 99
        line(at(a,m),at(a,110),7,8 if major else 3.3)
        line(at(a,m),at(a,110),222 if major else 153,4.17 if major else 1.42)
        if major:
            ellipse(*at(a,81),3.8,3.6,27,189,1.21)
    for a,l in [(-2.13,102),(.164,66)]:
        s,t=at(a+pi*.5,8),at(a-pi*.5,8)
        head=at(a,l)
        poly([at(a,-31),s,head,t],28,8,5.1)
        poly([at(a,-31),s,head,t],71,183,1.47)
        line(at(a,-31),head,225,2.01)
    for k,c in [(19,8),(16,183),(14,12),(10,137),(8,22),(4,232)]:
        ellipse(x,y,k,.952*k,c)
    # Higher lines cross the dial only in broken pieces, as on the breakers.
    for k in range(9):
        a=k*13.58-27
        p=cubic((x-133,y+a+32),(x-15,y+a-24),(x+21,y+a+7),(x+123,y+a-52),63)
        stroke(p,11,3.74 if k%2 else 2.57)
        stroke(p,118 if k%3 else 172,1.17)


def black_tide(w):
    """黑潮. Two breakers hang in the void. A drop rises toward each crest."""
    r=w.r
    def c(a,b,v,d):return cubic(a,b,v,d,97)
    def drip(o,s):
        x,y=o
        a,b=(x,y),(x+s*.31,y+s*4.38)
        side=c(a,(x+s*.7,y+s*.71),(x-s*1.07,y+s*2.62),b)
        edge=c(a,(x+s*.51,y+s*1.121),(x+s*.58,y+s*2.742),b)
        band(w,side,edge,54,141,18)
        pearl(w,*b,.423*s)
    # Long runs of pale spray about the broken right-hand crest.
    for i in range(126):
        side=-1 if i%3==1 else 1
        t=r(.131,1.21);s=r(333,641)
        x=874+side*s*cos(.493*t);y=409-r(197,433)*sin(t)
        pearl(w,x,y,15*r(.016,1.)**3,True)
    for x,y,s in [(1228,178,23),(1291,167,39),(695,138,19),(825,228,38),(492,341,15),(1264,388,21)]:
        drip((x,y),s*.83)
    # Raise an almost solid, black belly, with the elder wave behind it.
    p=c((391,455),(573,241),(1209,192),(1343,436))
    q=c((391,455),(485,695),(1215,789),(1343,436))
    breaker(w,p,q,10,67,9)
    p=c((685,532),(948,416),(1184,-41),(1358,179))
    q=c((685,532),(1083,717),(1124,157),(1358,179))
    breaker(w,p,q,16,127)
    p=c((867,343),(1094,396),(1164,136),(1341,431))
    q=c((867,343),(899,737),(1341,658),(1341,431))
    breaker(w,p,q,12,96)
    # The left breaker turns in upon itself above the submerged eye.
    p=c((467,548),(378,231),(419,-128),(868,214))
    q=c((467,548),(859,499),(506,137),(868,214))
    breaker(w,p,q,21,152,7)
    p=c((438,337),(344,136),(512,48),(664,37))
    q=c((438,337),(421,197),(501,67),(664,37))
    breaker(w,p,q,36,177,2)
    for a,b,s in [(693,42,21),(733,49,9),(451,74,13),(864,231,23),(890,226,8),
                  (742,94,17),(408,366,23),(1371,365,18),(1367,182,8),(984,88,14)]:
        pearl(w,a,b,s)
    p=c((424,473),(576,142),(673,398),(926,208))
    q=c((424,473),(576,711),(947,356),(926,208))
    breaker(w,p,q,21,144,5)
    for j in range(6):
        x=1202+j*21
        a=x,429
        d=x+53+8*j,364-16*j
        z=(x+67,366)
        band(w,cubic(a,(x+97,467),z,d,44),cubic(a,(x+129,477),(x+63,359),d,44),27,139,28)
    p=c((398,409),(531,329),(835,621),(1165,302))+c((1165,302),(1246,236),(1312,489),(1419,343))
    q=c((398,409),(416,543),(786,794),(1165,562))+c((1165,562),(1266,539),(1390,461),(1419,343))
    breaker(w,p,q,13,107,10)
    # The lip almost rims the resonant cavity.
    p=c((520,509),(691,415),(676,301),(949,324))
    q=c((520,509),(621,591),(937,448),(949,324))
    breaker(w,p,q,14,114,4)
    p=c((362,393),(427,546),(571,517),(662,581))
    q=c((362,393),(311,603),(523,668),(662,581))
    breaker(w,p,q,18,142,4)
    drowned_dial(876,404)
    for j in range(5):
        a=(872,447)
        b=(a[0]+r(-116,114),a[1]+r(-48,94))
        pearl(w,*b,r(9,32),True)
    for j in range(31):
        x,y=r(399,1343),r(587,634)
        pearl(w,x,y,r(1,8),True)
