"""XXXIX · 脚心. The steel strip that holds up two people.

One impression. The banks, the clock's chapter ring and the steel ribbon are
drawn in the same 2000 x 1000 coordinates as the opening cycle.
"""
from math import sin, cos, pi, hypot, exp
import sys
import numpy as np
from PIL import Image
import plates as p
from plates import (cubic, line, stroke, path, ellipse, poly, mid, mix, spire,
                    wire, veil, clip, add, mul, sub, unit, lozenge, district)
import undertow as u
import remains as m


def clouds():
    # A pale vertical rift between the two shores. Cut through the storm with
    # elliptical strokes, then interrupt them with light and cloud.
    halo = np.exp(-((X-1001)/532)**2-((Y-500)/372)**2)
    u.background(38+192*halo+19*p.fog-21*p.clouds)
    p.thunder(-349,-173,1150,1287,7,172,2)
    p.cloudbank(1194,-187,1044,1395,8,187,1)
    veil(halo*.78,229)
    for i in range(1350):
        a=r(0,2*pi)
        rad=r(120,1200)
        h=r(.55,.96)
        def q(t):
            return (998+rad*cos(t),500+rad*h*sin(t))
        arc=r(.013,.37)
        col=r(135,248) if i%3 else r(36,83)
        stroke([q(a+j*arc/18) for j in range(19)],col,r(.29,1.21))
    veil((.19+.62*halo)*clip(.91+.15*p.fog),240)
    u.stars(104,956)
    # The land above is facing the land below. Do not mirror the same print.
    for rev in [False,True]:
        prev=p.page
        p.layer()
        district(lambda x:891-226*abs((x-944)/1030)**1.36,93 if rev else 72,48,80)
        for _ in range(16):
            x=r(0,710)+(1290 if ri(0,1) else 0)
            y=902-196*abs((x-958)/1030)**1.2
            w=r(17,91)
            spire(x,y-r(31,139),w,497,r(37,83),2,67)
        for x in [37,327,443,589,1397,1574,1754]:
            y=874-181*abs((x-954)/1030)
            wire((x,y),(x+212,y-27),r(35,116),43,1.2,6)
            line((x,y-48),(x,y+195),r(42,79),r(1.2,2.83))
        shore=p.page.transpose(Image.Transpose.ROTATE_180) if rev else p.page
        p.use(Image.composite(shore,prev,shore.getchannel('A')))
    veil(clip(.26+.43*halo+.136*p.fog),202)
    for i in range(1150):
        a=r(-pi,pi)
        rr=r(78,1019)
        t=r(.1,.61)
        def pt(d):
            return 1003+cos(a)*d,505+sin(a)*d
        line(pt(rr),pt(rr+r(97,547)),r(105,246),t)
    veil(.65*halo,235)


def belt():
    # Draw in depth order. The lateral veining crosses the line of sight
    # twice, but the passenger sees a single continuous edge.
    sections=240
    def spot(a,v,s=0):
        radius=708+v*134*cos(.5*a+.45)
        x,z=radius*cos(a),radius*sin(a)
        y=v*163*sin(.5*a+.45)+s
        h=1/(1.08-z/3570)
        return (1000+h*(x*.989-y*.14),503+h*(x*.133+y*.98-z*.46))
    for n in sorted(range(sections),key=lambda j:sin((j+.5)*2*pi/sections)):
        a=2*pi*n/sections
        def q(u,v=0,w=0):
            return spot(a+u*2*pi/sections,v,w)
        c=91+41*sin(a*.5)+43*cos(4*a-1.)+r(-8,9)
        poly([q(0,-1),q(1.05,-1),q(1.05,1),q(0,1)],c,28,.69)
        for i in range(19):
            v=i/9.-1.
            line(q(0,v),q(1.07,v),c+r(-23,42),1.08 if i%3==0 else .45)
        for s in [-1,1]:
            for j in range(3):
                x=r(0,1)
                line(q(x,s*r(.64,.89)),q(x,s*r(.2,.56)),c+r(-52,27),.61)
            v=s*(.977 if n%8 else 1.)
            base=c-48 if n%8 else 22
            m.iron(q(-.027,v),q(1.076,v),9.71,base,bolts=2)
            for y in [-12,13]:
                line(q(0,v,y),q(1.03,v,y),c-42,1.88)
                line(q(0,v),q(1.03,v,y),c-52,1.37)
            if n%3:continue
            hi=s*(78+6*sin(3*a))
            m.iron(q(0,v),q(0,v,hi),3.8,c-47,1.86)
            for j in [1,.82]:
                wire(q(0,v,j*hi),q(3,v,j*hi),9*s,c-52,1.37)
    veil(clip(.17+.13*p.fog+.61*np.exp(-((X-950)/353)**2-((Y-494)/418)**2)),220)
    # Widely spaced hairlines and steel teeth hold the great dial.
    for radius,w,c in [(397,1,127),(405,4,138),(423,1.54,77),(441,13,102),(463,2.7,101),(469,.8,145)]:
        ellipse(1000,500,radius,radius,None,c,w)
    for n in range(288):
        a=pi*n/144
        def point(rho,inc=0):
            return 1000+rho*sin(a+inc),500-rho*cos(a+inc)
        if n%12==0:
            poly([point(363),point(442,.018),point(475),point(442,-.018)],63,32,1.24)
            ellipse(*point(441),6,6,178,40,1.6)
            line(point(348),point(482),22,1)
        else:
            w=3.3 if n%6==0 else 1.38
            line(point(407 if n%3 else 393),point(426),45,w)
            line(point(431),point(452),34,.94)
            if n%2==0:line(point(452),point(465),84,1.7)
    haze=np.exp(-((X-1000)/266)**2-((Y-503)/308)**2)
    veil(clip(.071+.119*p.fog+.7*haze),246)


def foreground():
    # Riveted iron, pulled almost to a straight hair at the centre. The two
    # sets of abutments have different spans, damage and hanging hardware.
    for s in [-1,1]:
        def q(x,y):
            return 1000+s*x,500+y
        for j in [-1,1]:
            a=q(1174,435*j)
            b=q(715,41*j)
            c=q(376,28*j)
            d=q(58,1*j)
            def rail(x):
                return mid(mid(mid(a,b,x),mid(b,c,x),x),mid(mid(b,c,x),mid(c,d,x),x),x)
            for k in range(36):
                t=k/36
                pos=rail(t)
                lo=mid(pos,q(abs(pos[0]-1000),0),.964)
                w=7.8*(1-t)**2+.4
                if k<22:
                    m.iron(pos,lo,w,22,w*.63)
                    m.iron(lo,rail((k+1)/36),w*.62,43)
                if not k%4 and k<24:
                    tip=add(pos,(0,j*(24+29*(1-t))))
                    m.iron(pos,tip,w*.73,22,w*.39)
                    wire(tip,rail((k+7)/36),j*46,29,1.12)
                for offset in [0,.19,.44,.83]:
                    width=1.+13*(1.-t)**3
                    m.iron(mid(pos,lo,offset),mid(rail((k+1)/36),q(abs(rail((k+1)/36)[0]-1000),0),.964*offset),
                           width,18+offset*62+r(-8,29),width*.94,1)
            for x in [601,764,828,858,987]:
                if j*s<0 and x==601:continue
                top=q(x,j*r(248,578))
                foot=q(x,0)
                w=9.9 if x<770 else 18
                m.iron(foot,top,w,20,w*.27,17)
                for i in range(12):
                    y=i/12
                    v=mid(foot,top,y)
                    width=mix(w*2,w*.69,y)
                    line(add(v,(-width,0)),add(v,(width,0)),22,w*.47)
                    line(add(v,(-width,2)),add(v,(width,2)),99,.86)
                for dx in [-46,38]:
                    wire(top,add(foot,(dx,0)),r(22,70)*j,15,1.32)
                    wire(top,q(x-419,0),j*r(48,186),30,r(.66,1.97))
                if x>680:
                    wire(q(x+12,j*700),q(x-387,0),164*j,14,2.04,5)
            # Ends of a severed chain caught in the castings.
            if j*s>0:
                for k in range(25):
                    t=k/25
                    x=511-71*t+36*t*t
                    y=j*(3+181*t)
                    ellipse(*q(x,y),2.24 if k%2 else 5.1,7.7,None,26,1.93)
        for n in range(46):
            x=n*22.3
            w=2.48+47*(x/1000)**2.18
            c=26+r(-9,26)
            poly([q(x,-w),q(x+22.9,-w-1),q(x+22.9,w+1),q(x,w)],c,8,.81)
            for k in range(10):
                y=r(-w,w)
                line(q(x,y),q(x+r(4,23),y),c+r(-32,33),r(.22,.78))
            for j in [-1,1]:
                line(q(x,-w*j),q(x+22.84,(-w-1)*j),143 if j>0 else 28,.94)
                if x>181:ellipse(*q(x+4,w*j*.61),1.76,1.76,123,8,.72)
    # Two incomplete halos touch the same kind of iron at their outer edge.
    for j,h in [(1,296),(-1,241)]:
        for rr in [61,66,69]:
            ellipse(1000,500-j*h*.912,rr,rr,None,136,.83)
        for a in range(40):
            t=pi*a/20
            line((1000+69*sin(t),500-j*h*.912+69*cos(t)),
                 (1000+sin(t)*r(71,86),500-j*h*.912+cos(t)*r(71,86)),151,1.11)
    p.traveler(1001,498.6,296,'give',1)
    old=p.page
    p.layer()
    p.traveler(997,498,241,'listen',1)
    other=p.page.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    p.use(Image.composite(other,old,other.getchannel('A')))


def render():
    global r,ri,X,Y
    p.prepare(38)
    r,ri,X,Y=p.rr,p.ri,p.X,p.Y
    u.r,u.rand,u.X,u.Y=r,ri,X,Y
    m.r,m.ri,m.X,m.Y=r,ri,X,Y
    clouds()
    belt()
    foreground()
    veil(clip((abs(X-1000)-610)/483+p.fog*.033)*.68,11)
    assert p.page.getchannel('A').getextrema()==(255,255)
    ink=p.bite(0)
    dest=p.ROOT/'build'/'arc' if '--draft' in sys.argv else p.ROOT/'assets'
    dest.mkdir(parents=True,exist_ok=True)
    f=dest/'plate-38-0.webp'
    ink.save(f,quality=84,method=5)
    p.PROOFS.mkdir(exist_ok=True,parents=True)
    with Image.open(f) as view:
        view.convert('L').resize((1440,720),p.LANCZOS).save(p.PROOFS/'scene-38-1440.png')
    print(f,f.stat().st_size//1024,'KiB')


if __name__=='__main__':
    render()
