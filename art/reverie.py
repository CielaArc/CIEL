"""Additional impressions for the dreams of CIEL (plate IDs 39 through 53).

    python art/reverie.py [--proof] [39 40 ... 53]

Each scene is drawn in the same 2:1 field as plates.py. A proof never
replaces the final file. The small prints are made from the encoded WebP.
"""
import sys
from math import cos, exp, hypot, pi, sin, sqrt, tau

import numpy as np
from PIL import Image, ImageDraw

import ciel as grove
import interiors
import nocturnes as sky
import plates as p
import remains as port
import undertow as sea
import zeroday as home
from plates import (PAPER, add, bowed, clip, cubic, curve, ellipse,
                    line, loft, mid, mix, path, poly, serrate, stroke,
                    sub, unit, veil)


def mist(x, y, rx, ry, strength, c=242):
    veil(strength*np.exp(-((X-x)/rx)**2-((Y-y)/ry)**2), c)


def ground(field):
    p.layer(0)
    p.page.paste(p.field(field).resize(PAPER, p.CUBIC), (0,0))


def overlay(original, mask=None):
    fresh = p.page
    p.use(original)
    original.paste(fresh.getchannel('L').convert('LA'), (0,0), mask or fresh.getchannel('A'))


def terrace(a,b,h,tone,posts=0):
    """A concrete slab with shuttering grain, tie holes and a steel railing."""
    x,y=a
    end=lambda t,u: add(mid(a,b,t),(0,u))
    p.face([a,b,end(1,h),end(0,h)],tone,51,2)
    for v,w,g in [(0,5,4),(1,1.3,113),(h-4,4,-23),(h,1,47)]:
        line(end(0,v),end(1,v),tone+g,w)
    if posts:
        for k in range(posts+1):
            line(end(k/posts,0),end(k/posts,-h*.93),tone-31,1.6)
        for m in [.5,.93]:
            line(end(0,-h*m),end(1,-h*m),tone-29,1.63)


def ledge(x,y,w,gray):
    """The broken end of a floating island, undercut from below."""
    for j in range(3):
        ridge=[]
        for k in range(119):
            u=k/59-1
            radius=max(0,1-u*u)**.58
            ridge.append((x+w*u*.5, y+w*(.061+.088*j)*radius*r(.72,1.04)))
        poly([(x-w*.5,y),(x+w*.5,y),*ridge[::-1]],gray-8*j,12,1.17)
        for u,v in ridge:
            line((u,y),(u,v),gray+r(-39,23),r(.7,3))
    terrace((x-w*.5,y-14),(x+w*.5,y-14),22,gray+8)


def roots():
    # A fault takes one through the thickness of the forest floor. The
    # lower roots have struck shuttering concrete and followed its surface.
    p.sky(1240,198,102,577,.37,413)
    for j in range(68):
        x=r(-55,2072)
        grove.wood([(x,378),(x+53,232),(x,113),(x-28,-51)],r(8,33),r(81,155),9)
    mist(1191,167,813,368,.69)
    for x in [53,336,719,1570,1891]:
        w=256 if x==719 else r(67,139)
        grove.wood([(x,387),(x+54,232),(x+11,145),(x+73,-218)],w,32,87)
        for j in range(13):
            t=r(-199,242)
            grove.wood([(x+28,135),(x+.34*t,371),(x+.55*t,306),(x+t,363)],
                       r(16,73),r(21,76),21,True)
    for j in range(31):
        u=r(-50,2040)
        grove.crown(u,r(314,353),r(66,177),r(23,65),r(17,76),85,98)
    for _ in range(97):
        u=r(752,1465)
        grove.flower(u,r(301,356),r(1.7,6))
    edge=serrate([(-23,351),(355,331),(736,346),(904,322),(1150,356),
                  (1430,361),(1566,343),(2024,367)],9,5)
    poly(edge+[(2022,1036),(-22,1036)],44)
    earth=p.noise((1000,2000),83,129,5,.84)
    veil(clip((Y-371)/22),42+earth*15+p.clouds*18+p.fog*7)
    for _ in range(3923):
        u,v=r(-15,2024),r(368,796)
        w=r(1,12)
        ellipse(u,v,w,w*r(.33,.82),r(5,81),r(6,67),.92)
        line((u-w,v-2),(u+.4*w,v-4),r(14,127),.7)
    for j in range(-1,6):
        x=j*435
        p.face([(x,778),(x+435,778),(x+435,1040),(x,1040)],ri(63,105),55,2)
        for u in [x+48,x+212,x+393]:
            for v in (835,965):
                ellipse(u,v+3,6,6,155)
                ellipse(u,v,6,6,24)
    for v,c,h in [(771,11,17),(778,176,5),(795,39,2)]:
        line((0,v),(2000,v),c,h)
    for k in range(28):
        x=r(-10,2010)
        path(serrate([(x,778),(x+17,828),(x-4,835),(x+r(23,118),930)],5,6),15,r(.4,2.7))
    mist(1063,621,558,263,.64)
    for j in range(52):
        x=r(-30,2039)
        end=x+r(-297,321)
        y=r(361,659)
        grove.wood([(x,344),(x+r(-143,143),444),(end-151,y-103),(end,y)],
                   r(8,37),r(22,61),8,True)
        for _ in range(2):
            t=r(68,191)
            curve([(end,y-2),(end+r(-36,75),y+66),(end-74,y+43),
                   (end+r(-59,127),y+t)],24,r(.66,2.1))
    for s in (-1,1):
        for j in range(6):
            u=756+s*r(21,418)
            x=885+s*r(175,820)
            rail=[(u,338),(u+153*s,433),(x-243*s,650),(x,700+r(-62,62))]
            grove.wood(rail,r(37,116),r(12,47),51,True)
    a=[(735,306),(677,536),(898,423),(801,610)]
    b=[(804,589),(728,786),(1094,741),(1002,777)]
    grove.wood(a,171,29,116)
    grove.wood(b,97,23,76,True)
    for i in range(21):
        x=824+r(-32,132)
        grove.wood([(x,727),(x+94,760),(x+65,771),(x+r(59,157),776)],
                   r(3,11),ri(19,85),6,True)
    veil(.7*clip((398-Y+18*p.fog)/62)*clip((Y-260)/47),18+earth*13)
    for k in range(2300):
        u,v=r(0,2000),r(315,379)
        w=r(1,7)
        ellipse(u,v,w,w*.68,r(4,81),11,.7)
    for x in [53,336,719,1570,1891]:
        grove.wood([(x+18,226),(x+3,332),(x+28,303),(x+46,434)],
                   139 if x==719 else 58,27,48,True)
        for k in range(6):
            d=r(-147,151)
            grove.wood([(x+17,300),(x-1,347),(x+d,345),(x+d,400)],
                       r(19,61),26,23,True)
    mist(1142,726,149,103,.5)
    p.traveler(1138,777,133,'give',-1)
    for _ in range(870):
        u=r(0,2000)
        v=r(766,779)
        ellipse(u,v,r(1,9),r(1,3),r(14,98))
    veil(.56*clip((abs(X-994)-461)/522+p.clouds*.08),9)


def one_winter():
    # An isolated courtyard above a city that has outlived an entire tree.
    p.sky(885,349,103,817,.13,536)
    for n in range(3):
        p.district(lambda u:474+151*n-.32*abs(1074-u),134-32*n,19+19*n,226,2)
        p.bridge((-177,523+151*n),(2103,444+163*n),26-6*n,113-28*n,.6,True)
        veil(.68*clip(.38+(Y-269-n*77)/374+p.fog*.23),214)
    for s in [-1,1]:
        for j in range(5):
            u=1014+s*(562+j*116)
            p.spire(u,194-111*j,122,1417,77-j*12,2)
            p.wire((u,-71),(u-s*187,456),41+j*21,29,1.3,14)
    mist(872,381,576,537,.85)
    p.bridge((-125,829),(844,732),9,49,.52,True)
    ledge(1039,737,697,42)
    for i in range(11):
        px,py=r(709,1321),r(722,808)
        p.wire((px,py),(px+r(-21,39),py+r(56,247)),4,21,r(.4,2.11))
    grove.wood([(982,724),(1053,588),(907,592),(1010,395)],96,24,65,True)
    for j in range(9):
        u=r(800,1192)
        grove.wood([(998,640),(969,695),(u+13,699),(u,726)],r(12,44),16,23,True)
    for j in range(13):
        start=ri(380,628)
        t=-1.57+1.37*sin(j*4)
        p.tree(980+19*sin(j),start,r(61,153),t,r(7,26),6)
    for j in range(342):
        u,v=r(1053,1666),r(223,851)
        if abs(v-(u*.46-64))>r(81,238):
            continue
        grove.leaf(u,v,r(-2,2.5),r(3,16),r(17,135))
    p.traveler(1213,718,76,'idle',-1)
    veil(clip((Y-826)/231+.09*p.clouds)*.71,25)
    p.crag([(-32,724),(192,808),(260,931),(724,1032)],17,74,-1)


def floorboards(top, vp):
    for j in range(-1,20):
        a,b=(j*103,top),((j+1)*103,top)
        f=lambda q,t: mid(vp,q,1+t*.86)
        p.face([a,b,f(b,1),f(a,1)],ri(43,78),53,2)
        for k in range(56):
            q=mid(a,b,r(0,1))
            t=r(0,.86)
            line(f(q,t),f(q,t+r(.05,.51)),r(21,106),r(.4,1.43))


def berth(x,y,w,h,light):
    """Unmade narrow bed, high iron headrest, folded ticking and linen."""
    at=lambda a,b: (x+w*a,y+h*b)
    def rail(a,b,t=9):
        line(at(*a),at(*b),11,t)
        line(add(at(*a),(-1,1)),add(at(*b),(-1,1)),141,t*.22)
    for a in [.07,.965]:
        rail((a,-.21),(a,.61),15)
    for a in [0,.98]:
        b=-.85 if a==0 else -.39
        for j in range(8):
            t=j/7
            u=a+.09*(1-t)
            rail((u,0),(u,b-.17*sin(t*pi)-.19*(1-t)),4)
        path(cubic(at(a,b),at(a,b-.19),at(a+.09,b-.39),at(a+.09,b-.19)),14,9)
        rail((a,b),(a,.85),16)
        ellipse(*at(a,b-.01),10,10,39,142,1.5)
    poly([at(0,0),at(.08,-.21),at(1.07,-.21),at(.98,.05),at(.98,.17),at(0,.17)],44,9,3)
    rail((0,.18),(.98,.18),13)
    loft(at,[(.04,-.29),(.08,-.74),(.36,-.51),(.39,-.24)],
         [(.01,-.14),(.07,-.02),(.24,-.06),(.34,-.09)],
         [87,163,211,167,105,34],82,.74,112)
    folds=[]
    for j in range(23):
        u=.236+j*.034
        v=-.34+.038*sin(j*1.29)-.23*exp(-((j-5)/3.2)**2)
        bottom=.49+.09*cos(j*.65)+.06*cos(j*1.08)
        folds.append([(u+.07,v),(u-.04+.044*sin(.94*j),-.21),
                      (u+.013+.05*sin(j*.82),.06),(u-.026+.027*sin(.39*j),bottom)])
    for j,(a,b) in enumerate(zip(folds,folds[1:])):
        c=149+59*sin(j*1.32)
        loft(at,a,b,[c-42,c,min(light,c+24),c-7,c-55],23,.38,17)
        curve([at(*t) for t in a],c-19,1.3)
    for j in range(8):
        t=.01*j
        seam=[at(u+t*.48,v+t) for u,v in (q[0] for q in folds)]
        path(seam,light-13*j,3.6)
    for a in [.89,.95]:
        path([cubic(*[at(*v) for v in q],40)[round(40*a)] for q in folds],66,2.1)
    rail((.98,-.38),(.98,.85),12)


def knee():
    # A distant leg moves through the porthole of a room in the left knee.
    ground(26+9*p.clouds+p.fog*5)
    for j in range(15):
        u=j*168
        p.face([(u,-45),(u+168,-45),(u+168,847),(u,847)],ri(19,53),43,2)
        port.iron((u,-10),(u,820),27,22,29,23)
    floorboards(782,(953,447))
    x,y,R=1094,393,333
    mist(x,y,687,608,.22)
    old=p.page
    p.sky(963,343,104,595,.05,495)
    sea.sea(532,1040,173,33,347)
    sea.leg((1528,-145),(1265,191),(1239,573),True)
    sea.leg((955,-117),(859,161),(873,545),False)
    sea.truss((762,146),(1371,236),37,24,5,45)
    for i in range(8):
        p.wire((849,136+i*5),(1267,191),r(19,179),r(15,81),r(1,4))
    mist(991,341,233,251,.33)
    sea.surf_rings(1244,574,133)
    cut=Image.new('L',PAPER)
    ImageDraw.Draw(cut).ellipse(p.pt((x-R,y-R))+p.pt((x+R,y+R)),255)
    overlay(old,cut)
    for rad,c,w in [(378,14,47),(376,113,4),(349,92,7),(346,13,5),(337,174,2)]:
        ellipse(x,y,rad,rad,None,c,w)
    for j in range(26):
        t=tau*j/26
        sea.pin((x+361*cos(t),y+361*sin(t)),6,53)
    for j in range(4):
        u=1773+j*43
        sea.beam((u,-27),(u,824),42,41,0,True)
        p.wire((u,139),(1477,74),48+56*j,13,3)
    for k in range(2):
        p.chain((414+83*k,-26),(414+83*k,552),11,11)
    mist(913,536,278,361,.31)
    berth(414,736,756,218,205)
    interiors.chair(1452,876,.68,1)
    veil(.49*clip((abs(X-954)-525)/501+.11*p.clouds),8)


def turning():
    port.atmosphere(1235,493,589,527)
    p.district(lambda x:777-.21*abs(x-1085),88,51,256,2)
    p.bridge((-7,680),(1997,625),29,78)
    veil(.85*clip(.41+(Y-313)/367+p.fog*.26),211)
    for k in range(7):
        x=188+236*k
        sea.truss((x,-113),(x+390,492),46,18,6,47)
        sea.truss((x+308,-93),(x,342),62,17,5,19)
        p.wire((x,11),(x+493,103),r(75,362),21,r(2,6),6)
    sea.sea(712,1310,173,19,475)
    mist(1177,548,548,365,.51)
    for u in (239,496,1463,1822):
        sea.beam((u-119,-67),(u,756),97,133,-7,True)
    for j in range(4):
        a,b=(93,-32+j*97),(984,309+j*41)
        sea.beam(a,b,67,46,-1,True)
    for s in (-1,1):
        for k in range(3):
            x=838+s*(348+k*137)
            p.chain((x,-10),(x+s*47,794+k*122),16+3*k,18)
    port.gear(1450,97,271,.24,39,8,21,.51)
    port.gear(815,332,409,.19,53,11,13,.1)
    mist(1030,699,560,153,.32)
    terrace((-62,831),(2055,749),51,27,58)
    p.traveler(1265,776,101,'idle',-1)
    for x in [5,209,1773,1983]:
        port.iron((x-204,-6),(x+29,1071),105,14,137,27)
    for j in range(7):
        p.wire((-17,745+j*33),(2043,821+j*14),r(65,311),16,r(3,9))


def across():
    # Two occupied cells face one another. Every other room is dark.
    p.sky(1010,466,28,369,.19,609)
    for j in range(3):
        p.district(lambda x: 611+62*j-abs(987-x)*.39,106-16*j,33,251,2)
        veil(.51*clip((Y-342)/265+.21*p.fog),174)
    sea.sea(675,1010,164,14,356)
    for s in (-1,1):
        for j in range(6):
            u=1000+s*(434+101*j)
            p.block(u,244-71*j,187,481+77*j,78-9*j,57,2)
            p.bridge((u,381+j*36),(u+337*s,333+j*37),9,28,1.2,True)
        for j in range(10):
            x=1000+s*(472+17*j)
            p.wire((x,200),(x-s*132,675),r(0,169),33,r(.4,1.31))
    mist(1040,479,438,417,.62,199)
    # The tide has climbed to the footings.
    for s in (-1,1):
        x=1000+s*384
        for j in range(8):
            u=x+s*(87*j-53)
            v=ri(697,829)
            p.block(u,554,113,v-554,38,44,2)
            sea.surf_rings(u,v,68,74)
        for i in range(9):
            u=x+s*78*i
            a=lambda q,v:(u+s*q,v)
            for k in range(9):
                v=-68+k*86
                light=(k==5 and i==0)
                c=ri(12,49)
                p.face([a(0,v),a(78,v),a(78,v+86),a(0,v+86)],c,43,2)
                poly([a(12,v+5),a(58,v+5),a(58,v+76),a(12,v+76)],
                     242 if light else ri(4,23),c+13,2.8)
                for q in [25,48]:
                    line(a(q,v+6),a(q,v+76),11,1.9)
                line(a(11,v+27),a(58,v+27),17,3.2)
                if light:
                    terrace(a(-57,v+77),a(81,v+77),13,15,10)
                    p.traveler(*a(-25,v+76),59,'idle',-s)
                else:
                    line(a(9,v+77),a(62,v+77),c+36,1.5)
            port.iron(a(73,-5),a(73,706),13,24,19,16)
        for y in [16,94,182,271,523,609,690]:
            terrace((x-s*19,y),(x+s*692,y),18,22,35)
        for y in [7,516]:
            p.wire((x,y),(x+s*737,y+122),r(66,174),15,4)
        for q in [9,103,225,551]:
            u=x+s*q
            p.chain((u,697),(u,927),12 if q<129 else 22,22)
        mist(x+18*s,399,109,132,.25)
        mist(x-s*171,706,254,88,.27)
        terrace((x+s*156,865),(x+s*691,865),51,17,22)
        p.face([(x+s*156,917),(x+s*691,917),(x+s*691,1070),(x+s*156,1070)],23,36,1)
    for x in [585,1421]:
        for i in range(208):
            y=r(819,1000)
            u=x+p.rnd.gauss(0,15+.39*(y-819))
            line((u,y),(u+r(1,53),y),r(53,219),r(.48,2.3))
    p.ship(935,724,.27,1,False)
    sea.surf_rings(935,732,81,149)
    for i in range(170):
        x,y=r(878,999),r(731,782)
        line((x,y),(x+r(1,15),y),r(23,119)+(y-730)*1.5,r(.6,1.76))
    veil(.56*clip((abs(X-1003)-553)/406+.1*p.clouds),7)


def sleeper():
    # A sleeping profile is level with the roofs. The waking figure is the
    # one small black mark against the light below the cheek.
    p.sky(841,607,54,565,.39,544)
    p.district(lambda u:826-.34*abs(u-1028),93,44,274,2)
    mist(970,529,718,419,.68)
    # The pillow is folded under the head, then lost to cloud.
    old=p.page
    p.layer()
    at=lambda x,y:(x,y)
    loft(at,[(114,357),(589,241),(872,708),(1763,390)],
         [(93,581),(538,626),(1106,759),(1809,556)],
         [78,136,199,157,104,76,143,221,141],255,.92,681)
    # A robe with broad arcing creases.
    creases=[[(931,420),(1074,370),(1140,145),(1521,159)],
             [(943,459),(1103,303),(1427,72),(1776,218)],
             [(1007,493),(1273,491),(1447,82),(2091,202)],
             [(1139,604),(1547,454),(1660,199),(2063,303)],
             [(1384,638),(1640,560),(1792,311),(2084,479)],
             [(1373,714),(1644,757),(1715,519),(2127,653)]]
    for j,(a,b) in enumerate(zip(creases,creases[1:])):
        g=[145,179,106,156,97][j]
        loft(at,a,b,[40,g,g-39,g-89,34],105,.96,231)
    face=[[(559,385),(592,273),(709,211),(818,246)],
          [(818,246),(850,255),(866,265),(898,248)],
          [(898,248),(915,239),(949,189),(966,216)],
          [(966,216),(976,224),(963,253),(974,269)],
          [(974,269),(982,272),(1002,245),(1012,263)],
          [(1012,263),(1020,250),(1031,260),(1036,273)],
          [(1036,273),(1052,299),(1093,260),(1115,298)],
          [(1115,298),(1146,343),(1052,413),(1015,464)]]
    silhouette=sum([cubic(*a) for a in face],[])
    poly(silhouette+[(923,518),(735,478)],147,14,1.6)
    # Parallel swelling cuts model the brow, the lid, the nose and the chin.
    for i in range(435):
        u=ri(1,len(silhouette)-2)
        a=silhouette[u]
        x,y=a
        curve([a,(x-42,y+59),(x-58,437),(x-117,493)],
              r(113,183),r(.32,1.36))
    for i in range(39):
        t=i/39
        path([add(a,(-24*t,45*t)) for a in silhouette[13:-28]],
             223-81*t+r(-28,24),r(.91,2.1))
    for i in range(193):
        t=r(0,1)
        q=cubic((1094,285),(1179,326),(1030,413),(919,478))
        stroke([add(a,(-t*t*80,-t*29)) for a in q],
               97+t*67+r(-25,22),r(.48,1.37))
    path(silhouette,69,2.3)
    path(silhouette[22:-13],235,3)
    loft(at,[(827,255),(831,278),(827,335),(859,369)],
         [(847,258),(858,295),(849,312),(863,353)],
         [107,24,43,147],53,.79)
    loft(at,[(856,278),(899,302),(908,331),(880,370)],
         [(873,276),(915,311),(910,328),(882,370)],
         [231,157,111,42,13],43,.88)
    for i in range(22):
        a=cubic((874,275),(912,306),(904,340),(878,367))[i]
        bowed(a,add(a,(r(6,21),6)),(6,1),32,1.16)
    for i in range(32):
        y=r(277,299)
        curve([(958,246),(940,281),(945,301),(969,y)],r(89,212),1.31)
    stroke(cubic((955,267),(960,278),(954,283),(954,291)),29,7)
    stroke(cubic((1011,260),(1005,279),(1002,277),(997,307)),42,4)
    stroke(cubic((1017,265),(1034,284),(1004,289),(1002,304)),194,9)
    for i in range(45):
        t=i/44
        curve([(794,384),(778,339+27*t),(700,402+64*t),(771,435)],
              138+80*cos(8*t),1.87)
    # Hair streams horizontally into the cloud bank.
    for i in range(915):
        t=r(0,1)
        a=(819-46*t+11*sin(4*t)-r(1,24),244+207*t)
        b=(732-123*t,86+426*t)
        c=(471,236+352*t)
        end=(r(41,593),393+149*t+51*cos(t*12))
        curve([a,b,c,end],r(14,65) if ri(0,6) else r(77,191),r(.62,3.76))
    alpha=np.asarray(p.page.resize((2000,1000)).getchannel('A'),dtype='f')
    alpha*=clip((713-Y)/211+p.clouds*.23)*clip((1024-abs(X-963))/515+.14*p.fog)
    overlay(old,p.field(alpha).resize(PAPER,p.CUBIC))
    veil(clip((Y-403)/270+.21*p.clouds)*.61,213+12*p.fog)
    mist(1054,610,262,165,.68)
    for j in range(4):
        p.district(lambda u:920+j*61-.34*abs(u-1000),83-18*j,28+21*j,292,2)
        veil(.31*clip((Y-680)/212+.16*p.clouds),183)
    p.bridge((1241,786),(2074,728),14,37,1.5,True)
    p.block(1184,764,277,566,37,48,2)
    terrace((1029,743),(1285,743),19,22,12)
    p.traveler(1071,742,114,'idle',-1)
    veil(clip((Y-817)/171)*.55,12)


def board(a,b,width,c,side=1):
    ux,uy=unit(sub(b,a))
    def at(t,d):
        return add(mid(a,b,t),(-uy*d*side,ux*d*side))
    poly([a,b,at(1,width),at(0,width)],c,7,2)
    for j in range(round(width*2.2)):
        t=r(.01,.97)
        h=r(1,width)
        z=r(.025,.58)
        bowed(at(t,h),at(min(t+z,1),h+r(-1,1)),(2,1),c+r(-17,31),r(.31,1.45))
    for d,w,g in [(0,3,78),(5,6,9),(.21*width,2,c+21),(.9*width,5,11),(width,2,122)]:
        line(at(0,d),at(1,d),g,w)


def pots(x,y,w,profile):
    def at(theta,height,width):
        return x+w*width*sin(theta),y-w*(height-.19*width*cos(theta))
    for j in range(270):
        a=pi*(j/270-.5)
        b=a+pi/270
        g=25+77*max(0,cos(a+.86))**4+101*exp(-((a+1.32)/.13)**2)+r(-9,14)
        for (h,d),(k,e) in zip(profile,profile[1:]):
            poly([at(a,h,d),at(a,k,e),at(b,k,e),at(b,h,d)],g+67*(d-e)/hypot(d-e,h-k))
    for j in [0,1,-2,-1]:
        h,d=profile[j]
        path(home.arc(x,y-w*h,w*d,w*d*.19,0,pi,64),14,2.6)
        path(home.arc(x,y-w*h+2,w*d,w*d*.19,0,pi,64),93,1.2)
    h,d=profile[-1]
    ellipse(x,y-h*w,w*d,w*d*.19,18,132,2.4)
    path(home.arc(x,y-h*w+1,w*d*.95,w*d*.17,pi,tau,60),186,1.9)


def half_pane():
    sky.night(927,376,86,358,8,3921)
    mist(929,396,491,432,.17)
    sky.moon(670,270,494,.31,.22,12,255)
    for i in range(775):
        x=r(113,1902)
        y=r(0,802)
        line((x,y),(x+r(-2,1),y+r(1,84)),r(53,142),r(.16,.66))
    for j in range(61):
        x,y=r(286,1713),r(23,647)
        rad=r(1.25,4.1)
        ellipse(x,y,rad,rad*1.29,34,166,.77)
        ellipse(x-.5,y+1,rad*.39,rad*.24,247)
        line((x,y),(x+r(-2,2),y-r(18,77)),91,.58)
    for x,w in [(276,98),(815,39),(1368,39),(1774,117)]:
        board((x,928),(x,-62),w,34)
    for j in range(2):
        board((200,128+30*j),(1840,128+30*j),28,21)
    for u,v in [(-110,271),(1886,2135)]:
        p.face([(u,-5),(v,-5),(v,856),(u,856)],17,37,2)
    board((0,786),(2000,786),71,32)
    board((0,852),(2000,852),224,17)
    # Perspective of the sill with two mullions casting long shadows.
    for j in range(6):
        y=724+j*24
        c=167-19*j
        board((-36,y),(2038,y),24,c)
    for j in range(187):
        x=r(33,1970)
        y=r(721,851)
        ellipse(x,y,r(2,7),r(.6,2),ri(14,109))
    for x,w in [(246,137),(808,49),(1363,63),(1751,186)]:
        poly([(x,723),(x+w,723),(x*1.24+w-148,869),(x*1.24-148,869)],19)
    # The abandoned cup has a little lip, a hollow handle and a ring of tea.
    ellipse(797,814,242,29,21)
    ellipse(717,802,143,24,132,8,4)
    ellipse(718,801,128,19,72,32,2)
    for i in range(19):
        ellipse(796,725,62-i,43-.79*i,None,38+63*sin(i*.26),1.92)
    pots(693,802,83,[(0,.59),(.04,.61),(.08,.65),(.13,.7),(.27,.76),
                     (.56,.87),(1.24,.98),(1.3,.99)])
    # Dried stems form an irregular silhouette against the moon.
    ellipse(1435,794,338,35,15)
    pots(1253,791,95,[(0,.63),(.07,.68),(.39,.84),(.94,1),(1.33,.94),
                      (1.61,.57),(1.82,.26),(2.15,.24),(2.25,.33),(2.34,.32)])
    for j,(x,y) in enumerate([(951,496),(1029,388),(1154,337),(1198,425),(1488,435),(1436,345)]):
        rail=[(1254+r(-12,12),570),(1241,492),(x+34,265+39*j), (x,y)]
        pts=cubic(*rail,90)
        path(pts,13,4)
        path([add(a,(-1,0)) for a in pts],152 if x>1350 else 105,1.5)
        for k in range(9):
            n=ri(15,78)
            u,v=unit(sub(pts[n+1],pts[n]))
            a=np.arctan2(v,u)+r(.64,1.4)*(-1 if k%2 else 1)
            grove.leaf(*pts[n],a,r(13,43),r(12,59))
        for k in range(18):
            t=k*tau/18
            d=r(.74,1.24)
            leaf=lambda u,v:(x+(sin(t)*u+cos(t)*v)*d,y+u*.76+cos(t)*u*.39-v*sin(t))
            loft(leaf,[(0,0),(4,8),(22,12),(36,2)],[(0,1),(1,-12),(24,-6),(36,2)],
                 [13,152,77,30,10],9)
        ellipse(x,y,11,7,17,164,1.4)
    for i in range(17):
        grove.leaf(r(921,1310),r(801,847),r(-.37,.11),r(17,46),r(12,88))
    veil(.71*clip((abs(X-991)-564)/486+.12*p.fog),7)


def last_light():
    sky.night(1104,502,102,304,6,7011)
    for i in range(4065):
        u=r(-100,2154)
        t=r(0,1)
        y=595-.36*(u-860)+85*sin(u*.0032)+p.rnd.gauss(0,79+32*t)
        d=r(.22,1.16)
        ellipse(u,y,d,d,r(63,240))
    for x,y,rad in [(346,240,43),(1551,765,16),(1606,798,5)]:
        sky.moon(x,y,rad,-.54,-.76,11,191)
    mist(993,501,269,225,.54)
    # Last inhabitable slab with a missing bridge, trailing cables and roots.
    for j in range(16):
        u,v=r(868,1261),r(584,647)
        x=u+r(-125,90)
        path(serrate([(u,v),(u,655),(x,r(689,817)),(x+r(-87,29),r(823,991))],5,6),
             r(11,69),r(.62,2.08))
    ledge(1048,594,569,27)
    for j in range(44):
        u=r(823,1242)
        v=r(639,811)
        p.block(u,591,r(9,52),v-591,ri(16,46),53,2)
    for i in range(6):
        x=1040+34*i
        p.wire((x,658),(x+76,635),r(57,172),23,r(2,4))
    for s in (-1,1):
        a=(1050+s*278,579)
        b=add(a,(s*133,0))
        terrace(a,b,13,26,10)
        p.wire(a,add(b,(s*56,88)),79,24,2)
    for j in range(123):
        x,y=r(764,1320),r(566,583)
        grove.crown(x,y,r(2,29),r(6,16),r(13,53),17)
    for x,y,h in [(866,573,49),(1182,577,57),(1217,575,31)]:
        p.tree(x,y,h,-1.51,7,5)
    p.block(1084,407,201,172,39,54,2,False,.72)
    p.block(1053,296,32,83,31,61,2,False)
    terrace((1030,293),(1069,293),8,53)
    for i in range(21):
        u=i/20
        poly([(918,414+9*u),(1018,331+9*u),(1103,411+9*u),
              (1160,396+9*u),(1082,320+9*u),(1018,331+9*u)],
             49+27*sin(i*1.7),15,.95)
    poly([(939,409),(1018,349),(1086,409)],42,12,2)
    for i in range(65):
        x=945+2.14*i
        line((x,409),(x,347+.76*abs(1015-x)),r(11,77),1.2)
    for i in range(14):
        t=i/13
        line((1018+84*t,337+78*t),(1082+82*t,324+77*t),r(31,94),1.44)
    for i in range(3):
        line((924+i,425),(1018+i,344),21+46*(i==2),2.5)
        line((1018+i,344),(1099+i,423),23+53*(i==2),2.5)
    poly([(965,452),(1017,452),(1017,577),(965,577)],14,49,2)
    poly([(1101,451),(1132,449),(1132,507),(1101,516)],9,71,1.6)
    for i in range(11):
        line((967+i*4,456),(967+i*4,567),r(11,42),1.2)
    ellipse(1008,516,2.5,2.5,191)
    for k in range(5):
        terrace((955-4*k,556+k*5),(1019+4*k,556+k*5),6,45)
    # Only a small rectangle on the dark side of the building is occupied.
    mist(1057,471,74,86,.39,253)
    poly([(1030,446),(1077,446),(1077,508),(1030,508)],251,18,3.5)
    line((1053,446),(1053,508),54,3.4)
    line((1030,465),(1077,465),51,3.1)
    line((1023,511),(1084,511),161,2.7)
    for i in range(40):
        u=r(1031,1076)
        line((u,508),(u+2,560),r(57,120),.8)
    veil(.72*clip((Y-643)/282+.17*p.fog),11)


def depths(x,y,width,slant):
    # Downwelling light broken by small surface waves.
    d=X-x-(Y-y)*slant
    v=clip(1-(Y-y)/1350)
    caustic=p.noise((1000,2000),11,141,6,.69)
    band=np.exp(-(d/(width+.31*Y))**2)
    ripple=p.noise((1000,2000),193,3,4,.62)
    cols=np.round(999+d/(1+Y*.00061)).clip(0,1999).astype(int)
    ground(8+(44+159*band)*v**1.79+6*p.clouds+5*p.fog+
           (12*p.fog+41*caustic)*np.exp(-abs(Y-y)/133)+
           6.2*ripple[0][cols]*v*(band+.57))
    for _ in range(182):
        u=p.rnd.gauss(0,width*.61)
        v=r(256,1140)
        z=u*(1+v*.00061)+v*slant
        stroke([(x+u,0),(x+.33*u+.67*z,.67*v),(x+z,v)],r(59,218),r(.16,.84))
    for i in range(730):
        x,y=r(0,2000),r(-31,245)
        bowed((x,y),(x+r(3,181),y+r(-9,8)),(4,r(-6,5)),r(51,241)*exp(-y/314),r(.49,1.71))


def motes(x,y,rx,ry,N,size):
    for i in range(N):
        u,v=x+rx*p.rnd.gauss(0,.61),y+ry*p.rnd.gauss(0,.63)
        w=.48+size*r(0,1)**4
        h=w*r(.71,1.03)
        if w<2.14:
            ellipse(u,v,w,h,r(87,223))
        else:
            ellipse(u,v,w,h,None,27,1.24)
            path(home.arc(u,v,w,h,-3.07,-.47,13),241,1.3)
            path(home.arc(u,v,w*.82,h*.83,.22,2.1,13),151,1.1)
            ellipse(u-.43*w,v-.43*h,.23*w,.17*h,252)


def shoal(x,y,w,h,N,L,direction=1):
    for i in range(N):
        u=x+w*r(-1,1)
        v=y+.16*(x-u)+h*p.rnd.gauss(0,.61)*(.81+.32*cos((x-u)/w*pi))
        angle=r(-.39,.16)
        length=L*r(.43,1.52)
        c=ri(7,57)
        def at(a,b):
            return u+length*(direction*a*cos(angle)-b*sin(angle)),v+length*(direction*a*sin(angle)+b*cos(angle))
        t=at(.01,0)
        b=at(.96,.01)
        poly([t,at(-.22,-.17),at(-.16,.0),at(-.25,.18)],c)
        poly([*cubic(t,at(.28,-.06),at(.72,-.33),b,9),
              *cubic(b,at(.74,.27),at(.46,.08),t,9)],c)
        poly([at(.35,-.08),at(.49,-.21),at(.61,-.14)],c)
        stroke(cubic(t,at(.28,-.06),at(.72,-.33),b,9),c+47,.8)
        if length>27:
            ellipse(*at(.8,-.04),1.59,1.34,91)


def hull():
    depths(1190,120,648,-.26)
    mist(1583,189,299,259,.62)
    shoal(509,526,572,117,118,18)
    # The port oar is farther from us than the waterline.
    def oar(a,b,w):
        for t,c in [(1,11),(.83,54),(.76,29),(.42,15),(.31,47)]:
            line(a,b,c,t*w)
        tx,ty=unit(sub(b,a))
        def pos(u,v):
            return add(b,((tx*u-ty*v)*w,(ty*u+tx*v)*w))
        edge=[(-.63,0),(-.29,-.67),(.7,-1.34),(5.9,-1.65)]
        loft(pos,edge,[(u,-v) for u,v in edge],[64,17,51,12,8,43],51,.81,53)
        line(pos(5.9,-1.65),pos(5.9,1.65),67,2)
    oar((861,229),(139,389),27)
    # Project the strakes around a curved keel. Their many old cuts have
    # softened at the edges after a lifetime below the waterline.
    def panel(t,v):
        f=max(.0,sin(pi*t))**.81
        return 179+1462*t+v*(71+108*t)*f,118+268*t+f*(244*(1-v*v)+206*v)
    for row in list(range(-12,4))+list(range(11,3,-1)):
        a,b=row/12,(row+1)/12
        g=max(7,38+31*abs(a)-34*cos(5*a)+r(-11,5))
        outer=[panel(k/89,a) for k in range(90)]
        inner=[panel(k/89,b) for k in range(90)]
        poly(outer+inner[::-1],g,7,2.2)
        for k in range(67):
            u=r(.01,.89)
            v=r(a,b)
            d=r(.032,.42)
            stroke([panel(min(.991,u+d*i/29),v+.004*sin(k+i*.71)) for i in range(30)],
                   g+r(-49,36),r(.43,1.81))
        for j in range(9):
            t=(j+.49)/9
            line(panel(t,a),panel(t,b),g-21,1.12)
            for v in [a+.017,b-.014]:
                ellipse(*panel(t+.006,v),2.1,1.65,17,101,.81)
        for _ in range(122):
            t,v=r(.03,.97),r(a,b)
            d=r(.003,.019)
            h=r(.011,.045)
            line(panel(t,v),panel(t+d,v-h),9,r(.8,2.2))
            line(panel(t+.0008,v+.003),panel(t+d+.001,v-h+.002),
                 g+r(22,102),r(.41,1.48))
        path(outer,11,2.3)
        path([panel(k/89,a+.004) for k in range(90)],g+64,1.26)
    for u,v,c in [(-1,-.955,56),(.025,.089,101),(.93,1,60)]:
        for j in range(25):
            a=mix(u,v,j/24)
            path([panel(k/119,a) for k in range(120)],c*abs(cos(j*.17)),1.8)
    for i in range(33):
        x,y=panel(r(.09,.94),r(.18,.66))
        curve([(x,y),(x-13,y+32),(x+25,y+54),(x-34,y+r(65,174))],
              r(8,54),r(.52,1.91))
    oar((1305,468),(1645,736),32)
    motes(1212,567,441,462,413,3)
    motes(1419,688,103,469,121,9)
    motes(647,750,162,171,95,6)
    shoal(750,852,597,67,29,51,-1)
    veil(clip((Y-714)/389+.1*p.clouds)*.83,9)


def mother():
    # Short domestic interlude seen from the child's place. Backlit hair
    # and apron, the door ajar and two chopsticks beside an untouched bowl.
    p.sky(965,298,156,420,.19,461)
    for j in range(115):
        u=r(427,1324)
        grove.wood([(u,739),(u,681),(u+34,219),(u-71,-74)],r(3,26),r(76,162),3)
    for j in range(27):
        grove.crown(r(426,1366),r(-32,546),r(48,213),r(42,84),r(38,142),82)
    mist(907,377,336,535,.84)
    for u,v in [(-57,549),(1235,2091)]:
        p.face([(u,-61),(v,-61),(v,733),(u,733)],42,62,2)
        for k in range(10):
            x=u+k*94
            if x+98<v:
                board((x,712),(x,-31),95,ri(22,51))
        for k in range(3):
            board((u,63+260*k),(v,63+260*k),42,19)
    board((1203,794),(1203,-18),61,25)
    board((549,794),(549,-18),46,22)
    # Half-open plank door.
    p.face([(573,-30),(853,-128),(853,804),(573,657)],23,47,2)
    for j in range(7):
        x=579+j*37
        board((x,647+j*21),(x,-11),37,r(23,42))
    for y in [131,485]:
        port.iron((592,y),(791,1.27*y-46),18,21,13,6)
    ellipse(800,385,15,16,18,153,1.4)
    mist(1067,542,191,257,.31)
    def at(u,v):
        return 1074+u,252+v
    # Looking over her left shoulder, her hand resting on the jamb.
    profile=[(32,5),(-21,0),(-39,16),(-42,34),(-53,48),(-45,51),
             (-43,58),(-45,62),(-37,72),(-14,73),(-21,99),(23,92)]
    poly([at(*a) for a in profile],32,11,2)
    path([at(*a) for a in profile[2:10]],134,1.74)
    ellipse(*at(5,20),45,47,18)
    ellipse(*at(47,24),21,23,13)
    for j in range(66):
        t=r(0,1)
        stroke(cubic(at(-42,14+14*t),at(-29,59*t-56),at(48,54*t-43),
                     at(40,21+22*t)),r(12,62),r(.4,1.6))
    for j in range(10):
        t=r(-6,6)
        curve([at(-11+t,34),at(-44,60),at(-23+t,74),at(-34+t,87)],17,1.22)
    bends=[[(-30,86),(-58,151),(-57,213),(-101,478)],
           [(-12,77),(-18,131),(-66,301),(-38,459)],
           [(21,76),(33,151),(71,292),(47,475)],
           [(52,89),(66,173),(46,281),(112,443)]]
    for a,b in zip(bends,bends[1:]):
        loft(at,a,b,[119,53,36,11,43,15],46,.68,74)
    loft(at,[(16,96),(73,87),(34,173),(104,106)],[(33,167),(69,191),(84,207),(115,117)],
         [129,74,23,45,11],48,.72,65)
    poly([at(100,114),at(125,88),at(137,75),at(139,98),at(109,127)],42,11,1.3)
    for i in range(4):
        line(at(118,110-5*i),at(142-i,96-6*i),91+13*i,3.2)
    loft(at,[(-32,99),(-42,152),(-65,266),(-97,404)],
         [(-14,77),(-33,154),(35,267),(54,401)],[168,103,143,79,41,107],102,.37,141)
    mist(976,441,233,293,.17)
    # Near furniture in the penumbra.
    interiors.chair(478,951,1.16,1)
    for j in range(11):
        board((-14,631+j*36),(2026,631+j*36),37,106+r(-33,31)-4*j)
    for j in range(364):
        y=632+j
        x=903-j*2.46+r(-8,9)
        line((x,y),(x+518+r(-6,6),y),r(134,227),r(.6,2.6))
    for j in range(59):
        ellipse(835-j*3,829+j,321-j*2.7,63-j*.69,ri(12,38))
    for j in range(2):
        a,b=(1283+j*34,799),(951+j*65,932)
        line(add(a,(0,11)),add(b,(2,18)),18,16)
        port.iron(a,b,9,73,21)
    pots(898,845,191,[(0,.5),(.069,.53),(.084,.55),(.11,.56),(.24,.73),
                      (.48,.89),(.69,.97),(.81,1),(.84,1.015)])
    ellipse(898,687,182,28,103,41,1.25)
    for j in range(128):
        a,b=r(.21,.89),r(0,tau)
        stroke(home.arc(898,687,178*a,28*a,b,b+r(.1,.93)),r(23,213),r(.71,1.79))
    for j in range(92):
        t=r(-1,1)
        q=cubic((908+72*t,680),(778+14*t,592),(1062+61*t,611),(956+95*t,483))
        q+=cubic(q[-1],(825-106*t,402),(948+151*t,334),(915+101*t,285))
        stroke(q[ri(0,14):ri(25,49)],r(140,249),r(.37,2.12))
    mist(896,632,119,158,.24)
    for j in range(3):
        pots(1547,728-33*j,122,[(0,.46),(.08,.52),(.31,.79),(.58,.92),(.64,.94)])
    veil(.78*clip((abs(X-986)-559)/436+.13*p.clouds),11)


def upstairs():
    # Look vertically through a light well. Each storey gets closer to
    # the same patch of sky. The sills and railings are seen from below.
    p.sky(1060,392,138,462,.08,441)
    vp=(1094,435)
    corners=[(-305,-614),(2684,-421),(2094,1465),(-706,1267)]
    for j in range(27,0,-1):
        z=1/(.49+.29*j)
        f=1/(.49+.29*(j+1))
        c=ri(18,45)+3.25*j
        for k,a in enumerate(corners):
            b=corners[(k+1)%4]
            bays=13 if k%2==0 else 9
            def q(t,h,m=1):
                return mid(vp,mid(a,b,t/bays),mix(z,f,h)*m)
            def tile(t,h,w,d,c,edge=None,n=1):
                poly([q(t,h),q(t+w,h),q(t+w,h+d),q(t,h+d)],c,edge,n)
            tile(0,-.01,bays,1.03,c,12,1)
            for i in range(bays):
                dot=ri(0,10)
                lit=r(156,244) if dot<4 else r(6,47)
                g=c+r(-17,18)
                tile(i+.01,.02,.98,.85,g,8,.81)
                tile(i+.13,.11,.71,.69,g-29,8,z*2.1)
                tile(i+.18,.17,.6,.57,lit,21,1)
                for h in [.24,.61]:
                    line(q(i+.19,h),q(i+.79,h),g-24,z*3.8)
                for t in [.21,.48,.74]:
                    line(q(i+t,.13),q(i+t,.78),19,z*4.1)
                for t in range(6):
                    u=r(.2,.77)
                    line(q(i+u,.17),q(i+u,r(.22,.69)),lit+r(-62,28),z*r(1,5))
                if dot in [0,1]:
                    # A head and shoulders just above the rail.
                    u=i+r(.29,.74)
                    ellipse(*q(u,.422),8*z,9*z,13)
                    poly([q(u-.03,.381),q(u+.042,.383),q(u+.089,.34),
                          q(u+.11,.161),q(u-.096,.161),q(u-.08,.34)],18)
                for h in [.019,.83]:
                    line(q(i,h),q(i+.94,h),g+41,2.8*z)
                if i%3==1:
                    port.iron(q(i+.98,-.05),q(i+.98,1),14*z,24,14*f,3)
            for a1,b1,g in [(.998,.98,63),(.98,.956,17),(.956,.951,109)]:
                poly([q(0,0,a1),q(bays,0,a1),q(bays,0,b1),q(0,0,b1)],g)
            line(q(0,.22,.965),q(bays,.22,.965),13,4.8*z)
            line(q(0,.23,.965),q(bays,.23,.965),118,1.3*z)
            for n in range(bays*7):
                line(q(n/7,0,.965),q(n/7,.22,.965),21,1.86*z)
            if j in [5,11,18]:
                for n in (0,1):
                    p.wire(q(1,.5),q(bays-1,.5),r(42,104)*z,26,2*z)
        if j in [5,10,14,18,22,26]:
            mist(*vp,1122*z,821*z,.41)
    for u,v,d in [((221,-22),(1750,277),165),((0,663),(2047,339),298),
                  ((281,1036),(1716,746),42)]:
        p.wire(u,v,d,11,3.4,28)
        p.wire(add(u,(5,-7)),add(v,(7,1)),d*.87,18,1.45)
    mist(*vp,403,336,.29)
    for j in range(11):
        x,y=r(968,1206),r(351,504)
        size=r(5,17)
        path([(x-size,y+5),(x-size*.51,y),(x,y+3),(x+size*.61,y-3),(x+size,y-3)],33,1.87)
    veil(.62*clip((abs(X-1034)-680)/423+.14*p.clouds),11)


def boot(x,y,s,tilt,side):
    # From below. The heel catches the light crosswise. Both the counter
    # and the rounded toe have a narrow row of stitches along the welt.
    def at(u,v):
        return (x+s*(side*u*cos(tilt)-v*sin(tilt)),y+s*(v*cos(tilt)+side*u*sin(tilt)))
    a=[(-59,-445),(-121,-222),(-5,-171),(-38,12)]
    b=[(91,-445),(84,-201),(64,-82),(63,0)]
    loft(at,a,b,[13,36,16,43,95,35,8,36,8],122,.92,239)
    for j in range(24):
        h=-260+j*8
        curve([at(-48,h),at(7,h+21),at(38,h+14),at(73,h-5)],
              r(13,84),r(1.21,4.31)*s)
    loft(at,[(-44,-163),(-52,-9),(-85,42),(-76,86)],[(69,-157),(45,-61),(96,-2),(62,99)],
         [97,26,67,17,40,8,91,37,8],121,.66,142)
    edges=[[(-28,-126),(-66,-125),(-52,-54),(-55,-27)],
           [(-55,-27),(-60,12),(-98,61),(-76,109)],
           [(-76,109),(-49,166),(32,161),(59,110)],
           [(59,110),(84,66),(48,18),(54,-28)],
           [(54,-28),(55,-105),(61,-128),(-28,-126)]]
    boundary=sum([cubic(*a,n=41) for a in edges],[])
    def oval(h,z):
        return [at(u*z,v*z+h) for u,v in boundary]
    for j in range(23):
        poly(oval(j-36,1.09),39+21*sin(j*.6),9,1.21*s)
    for j in range(8):
        poly(oval(j-16,1.06),23+j*3,118 if j==0 else 11,1.4*s)
    path(oval(-7,.97),76,1.84*s)
    path(oval(-7,.95),9,2*s)
    edge=oval(-7,1)
    for j in range(0,200,4):
        line(edge[j],edge[j+2],r(57,183),1.74*s)
    for j in range(135):
        u=r(-45,43)
        v=r(-79,67)
        line(at(u,v),at(u+r(-17,11),v+r(6,63)),r(17,72),r(.7,2.3)*s)
    heel=[(-40,-44),(-42,-103),(-27,-122),(31,-119),(44,-105),(44,-43)]
    for j in range(12):
        poly([at(u,v+j) for u,v in heel],14+7*sin(j*.76),117 if j==0 else 8,1.37*s)
    for j in range(12):
        v=-85+j*4
        line(at(-40,v),at(41,v+2),r(26,84),r(1,3)*s)
    for j in range(10):
        v=20+j*11
        h=57-14*abs(j/10-.49)
        bowed(at(-h,v),at(h,v),(0,7*s),r(16,81),r(1.17,4.8)*s)
    for j in range(89):
        u,v=r(-53,49),r(-8,117)
        stroke([at(u,v),at(u+r(-16,17),v+r(-14,15))],r(12,97),r(1,2)*s)


def soles():
    port.atmosphere(909,565,616,457)
    for j in range(22):
        x=1034-1602/(1+.49*j)
        y=614-264/(1+.49*j)
        port.iron((x,y),(x,890),61/(1+.49*j),26,74/(1+.49*j),6)
        sea.truss((x,y),(2066,y-52),32/(1+j*.25),27,2,42)
    sea.truss((1803,243),(1803,978),162,13,11,17)
    p.bridge((0,674),(2093,630),36,59,1.3,True)
    mist(969,555,457,278,.74)
    port.railbed()
    for v in [.18,.27,.43,.66,1,1.74]:
        port.lamp(1039-532*v,645-249*v,v,14)
    # Underside of the car. A row of swinging boots, suddenly still.
    for x in [0,1462]:
        for j in range(3):
            u=x+j*189
            h=254+(.072*(u-1000))
            p.face([(u,-52),(u+189,-52),(u+189,h+14),(u,h)],41,48,2)
            poly([(u+21,-41),(u+165,-41),(u+165,h-62),(u+21,h-70)],ri(74,133),9,7)
            for v in [31,103,156]:
                port.iron((u+v,-25),(u+v,h-67),9,16)
            for v in [-59,-44,-12]:
                port.iron((u,h+v),(u+189,h+v+14),13,28,13,6)
    for x in [567,1458]:
        port.iron((x,-101),(x,313),44,17,59,11)
    for j in range(5):
        port.iron((-37,139+j*11),(2044,296+j*11),19,ri(8,64),22,47)
    for j in range(8):
        x=578+j*126
        boot(x,141+30*sin(j),.55,r(-.31,.33),1 if j%2 else -1)
    for x,y,s,t in [(442,186,.63,.17),(576,284,.69,-.06),(1401,346,.96,-.11),(1579,393,.87,.31),
                    (745,305,.68,-.13),(850,243,.67,.09)]:
        boot(x,y,s,t,-1 if x>1450 else 1)
    boot(1190,337,1.17,-.11,-1)
    boot(941,401,1.18,.23,1)
    mist(898,638,248,121,.32)
    port.passenger()
    veil(.59*clip((abs(X-971)-554)/452+.13*p.clouds),9)


def scrap(x,y,angle,width):
    def at(u,v):
        return x+width*(u*cos(angle)-v*sin(angle)),y+width*(u*sin(angle)+v*cos(angle))
    k=r(-.16,.19)
    a=[(-.6,.08),(-.04,.18+k),(.18,-.32),(.57,-.04)]
    b=[(-.56,.58+k),(-.19,.81),(.29,-.12+k),(.69,.35)]
    loft(at,a,b,[231,173,218,144,86],17,.57)
    curve([at(*a) for a in a],27,1.47)
    curve([at(*a) for a in b],34,1.12)


def drifting():
    p.sky(1156,399,71,601,.28,486)
    for j in range(3):
        p.district(lambda u:732+j*63-.32*abs(916-u),113-25*j,27+18*j,209,2)
        p.bridge((0,578+j*73),(2007,456+143*j),27-j*6,91-j*18,1.1,True)
        veil(.64*clip((Y-243)/437+.17*p.fog),228)
    mist(1164,404,536,516,.73)
    # Empty rails and the opening left by the train.
    for j in range(8):
        y=472-669/(1+j*.44)
        sea.truss((-67,y),(610,y+124),32,19,3,73)
    for j in range(36):
        x=1029-1561/(1+.13*j)
        p.wire((x,-85),(x+311,-17),r(68,252),41,r(.86,2.16))
    for j in range(4):
        x=1037-1582/(1+.29*j)
        sea.truss((x,-136),(877,378),37,43,4,28)
    mist(856,341,387,325,.66)
    for j in range(16):
        u=1741+82*j
        p.block(u,359-49*j,114,1146,ri(13,62),74,2)
        sea.beam((u+97,139-124*j),(u-54,836),36,137,1,True)
    p.bridge((1389,723),(2325,429),11,37,1.71,True)
    p.block(1587,657,217,507,38,54,2)
    for i in range(38):
        x=982-1200/(1+.12*i)
        p.wire((x,754),(x-773,1001),33,12,r(2,9))
    p.block(505,766,838,654,26,48,2)
    port.iron((920,749),(556,1108),29,16,51,19)
    for k in range(6):
        port.iron((58+124*k,759),(62+123*k,1108),24,23,44,6)
    terrace((-125,696),(904,748),62,24)
    port.iron((-47,724),(894,768),27,26,22,32)
    for k in range(6):
        scale=1.43-k*.19
        x=883-474*scale
        port.lamp(x,736-436*scale,scale,22)
    # Reprint only the passenger, keeping the hat and case seen on arrival.
    original=p.page
    p.layer()
    port.passenger()
    cut=p.page.crop((*p.pt((789,611)),*p.pt((985,776))))
    cut=cut.resize(p.pt((288,243)),p.LANCZOS).rotate(-24,Image.Resampling.BICUBIC,expand=True)
    p.use(original)
    original.paste(cut.getchannel('L').convert('LA'),p.pt((896,245)),cut.getchannel('A'))
    for k in range(213):
        u,v=r(-54,1746),r(-173,210)
        y=1012-u*.47+v
        if abs(y-383)<149 and abs(u-1094)<164:
            continue
        length=r(19,248)
        stroke(cubic((u,y),(u+length*.33,y+v*.04),(u+length*.67,y-77),(u+length,y-109)),
               r(51,192),r(.28,1.33))
    for j in range(58):
        u=r(240,1638)
        y=1121-.61*u+161*sin(u*.011)+r(-154,139)
        if abs(y-383)<132 and abs(u-1090)<196:
            continue
        scrap(u,y,r(-1.16,.72),r(8,38))
    for a,b,t,w in [(803,655,.39,94),(977,622,-.73,76),(945,436,.76,49),
                    (1315,284,-.28,112),(1348,488,-.79,63),(1216,184,-.52,61)]:
        scrap(a,b,t,w)
    veil(.71*clip((Y-745)/311+.11*p.fog),9)


def link(x,y,size,axis,side,narrow,order):
    # Two half sweeps close around the preceding link. Wear falls away
    # wherever the successive rings bear against each other.
    length=size*.8
    breadth=size*(.17 if narrow else .59)
    ux,uy=axis
    def at(a,d):
        b=length*cos(a)
        f=breadth*sin(a)
        aa,bb=unit((breadth*cos(a),length*sin(a)))
        return x+ux*(b+d*aa)-uy*(f+d*bb),y+uy*(b+d*aa)+ux*(f+d*bb)
    a0=side*pi
    rail=[at(a0+k*pi/57,0) for k in range(58)]
    path(rail,9,.34*size)
    for j in range(62):
        t=j/61
        d=(t-.5)*size*.31
        pts=[at(a0+k*pi/56,d) for k in range(57)]
        for k in range(56):
            dx,dy=unit(sub(pts[k+1],pts[k]))
            lighting=max(0,(dx-1.19*dy)*(t-.5))
            g=17+lighting*78+13*sin(t*4*pi)+r(-11,11)
            g+=105*exp(-((t-.26)/.063)**2)*max(0,dy*.29-dx)
            g+=123*exp(-((t-.81)/.071)**2)*max(0,dx-.29*dy)
            g+=39*exp(-((order-12)/5)**2)
            line(pts[k],pts[k+1],g,max(.71,.011*size))
    for j in range(round(size*1.47)):
        a=a0+r(.01,pi-.01)
        d=size*r(-.129,.084)
        line(at(a,d),at(a+r(-.023,.023),d+size*r(.018,.063)),ri(11,79),r(.41,1.56))


def slack():
    depths(1346,55,519,-.36)
    mist(1306,329,447,247,.38)
    shoal(496,282,402,104,121,22)
    shoal(1374,310,223,73,84,14)
    # An old whale gives the chain its scale.
    def q(x,y):
        return 1324+.93*x,289+1.09*y-.23*x
    top=[(-316,3),(-238,-121),(138,-66),(256,-4)]
    belly=[(-316,3),(-255,142),(131,23),(256,13)]
    loft(q,top,belly,[76,14,12,28,14,37,103,111],67,.36,71)
    for j in range(13):
        t=j*3
        curve([q(-309+t,16),q(-269,61+t),q(-159,69-t*.55),q(-42,42-t)],23,.87)
    loft(q,[(38,-45),(84,-55),(96,-62),(104,-66)],
         [(38,-37),(83,-34),(134,-46),(104,-66)],[88,19,14,37],14)
    stroke(cubic(q(-315,2),q(-297,26),q(-255,14),q(-209,13)),8,3.9)
    for i in range(85):
        a,b=r(-271,5),r(-30,12)
        ellipse(*q(a,b),r(.5,3),r(.6,1.4),ri(17,70))
    for sign in [-1,1]:
        loft(q,[(217,-7),(270,-19),(268,8),(349,44*sign)],
             [(205,7),(283,12),(284,69*sign),(349,44*sign)],
             [74,23,13,29,76],38)
    loft(q,[(-168,29),(-127,36),(-68,91),(11,106)],
         [(-179,38),(-164,77),(-113,113),(11,106)],
         [81,21,11,26,57],28)
    ellipse(*q(-236,9),3,2,11,82,1.3)
    mist(1313,288,294,161,.17,190)
    # Resample a catenary in arc length. The pitch diminishes with depth.
    rail=cubic((384,-252),(337,879),(912,804),(1217,610),530)
    rail+=cubic((1217,610),(1670,312),(1978,498),(1672,1031),440)[1:]
    links=[]
    u=0
    while u<len(rail)-1:
        size=167*exp(-u*.00303)+11
        k=u+1
        while k<len(rail)-1 and hypot(*sub(rail[k],rail[u]))<size*1.28:
            k+=1
        if k==len(rail)-1:
            break
        links.append((*mid(rail[u],rail[k]),size,unit(sub(rail[k],rail[u]))))
        u=k
    for j in reversed(range(len(links))):
        link(*links[j],0,j%2,j)
    for j,a in enumerate(links):
        link(*a,1,j%2,j)
    motes(764,648,677,409,590,3.4)
    motes(649,488,87,546,162,8)
    veil(.65*clip((X-1310)/642+.19*p.clouds),34+36*clip((864-Y)/632))
    veil(.72*clip((Y-601)/389+.085*p.clouds),11)
    for j in range(3):
        shoal(942+289*j,761+37*j,348,76,41,32+7*j,-1)


def leaning(x,y,d,s):
    # Kneeling at the edge. One arm disappears below the lip of the slab.
    def q(u,v):
        return x+s*d*u,y+s*v
    loft(q,[(-151,-11),(-134,-35),(-126,-36),(-91,-20)],
         [(-144,-1),(-116,-3),(-98,-4),(-49,2)],[29,59,12,32,9],41)
    loft(q,[(-106,-22),(-91,-48),(-73,-108),(-9,-74)],
         [(-128,-4),(-89,11),(-24,-19),(0,-48)],[67,21,37,7,47,15],59,.68,18)
    for j in range(4):
        a=(-25,-78+4*j)
        loft(q,[a,(-61,-78),(-138,-43),(-161-j*12,-8)],
             [(-19,-66),(-33,-42),(-136,-29),(-144-9*j,-3)],[97-j*13,37,9,25],18)
    ellipse(*q(4,-58),s*22,s*23,13)
    poly([q(6,-72),q(23,-60),q(27,-43),q(22,-44),q(15,-37),q(4,-34)],27,13,1)
    for j in range(35):
        t=j/35
        curve([q(-19,-53),q(-26+t*34,-86),q(19,-98+t*43),q(26,-51)],r(8,71),1.6*s)
    loft(q,[(-21,-63),(-3,-47),(-22,-17),(9,-4)],
         [(-38,-51),(-42,-26),(-44,10),(-3,2)],[107,17,41,14,11],26)
    line(q(-7,-1),q(19,4),16,11*s)
    line(q(19,4),q(21,16),23,8*s)


def hoist():
    # A cut through the waterline. Past the two cranes one can still see
    # the old horizon and, much farther down, the roofs of a second horizon.
    depths(909,323,809,.11)
    for j in range(3):
        p.district(lambda u:686+141*j-.13*abs(1092-u),99-26*j,32+12*j,215,2)
        for i in range(23):
            x=i*92+r(-41,31)
            y=624+173*j-.16*abs(957-x)+r(-36,127)
            port.crown(x,y,ri(31,84),9,66-j*23,ri(0,1))
        p.bridge((-44,635+166*j),(2070,526+134*j),24-j*5,66-j*22,1.42,True)
        veil(.49*clip((Y-241-j*97)/541+.16*p.clouds),141-21*j)
    for j in range(713):
        x,y=r(4,1988),r(305,954)
        line((x,y),(x+r(-43,101),y),r(42,145),r(.28,.84))
    veil(.6*clip((Y-732)/219+.11*p.clouds),13)
    sky_sheet=p.page
    p.sky(1046,227,44,518,.27,294)
    sea.sea(303,1068,173,8,592,900)
    for i in range(47):
        x,y=r(-141,2094),r(271,301)
        p.block(x,y,r(9,19),303-y,65,61,1)
    mist(1027,289,997,51,.43)
    overlay(sky_sheet,p.field(255*clip((384-Y)/49)).resize(PAPER,p.CUBIC))
    # Droplets beneath the free edge.
    for i in range(540):
        x,y=r(429,1520),r(336,386)
        bowed((x,y),(x+r(2,93),y+r(-6,6)),(6,-5),r(57,217),r(.61,2.51))
    for s in (-1,1):
        u=1012+s*719
        x=u-432*s
        port.crane(u,750,1.155,-s,17)
        for y,c,v in [(751,32,1),(779,9,2)]:
            terrace((u-239,y),(u+229,y+6),52,c,14 if v==1 else 0)
        for k in range(5):
            p.block(u-156+88*k,833,r(87,121),413,ri(17,44),52,2)
        # Fall and return lines carry the stone up from beneath the sea.
        for i in [-6,6]:
            line((x+i,252),(x+i,389),11,4.4)
            line((x+i-1,251),(x+i-1,383),129,1.04)
        sea.pin((x,388),17,58)
        p.chain((x,477),(x-104*s,377),12,13)
        for i in range(46):
            a,b=x+r(-132,113),r(352,393)
            line((a,b),(a+r(-29,25),b+r(17,151)),r(49,192),r(.43,1.5))
    ledge(1012,349,533,32)
    for i in range(126):
        u,v=r(736,1284),r(344,391)
        line((u,v),(u+r(-9,9),v+r(33,163)),r(61,217),r(.43,1.44))
    terrace((724,338),(1299,338),31,34)
    for i in range(5):
        line((724,337+i*3),(1301,337+i*3),[204,31,132,68,17][i],2.6)
    for i in range(132):
        x=r(765,1272)
        grove.crown(x,337,r(5,24),r(2,13),ri(16,39),9)
    mist(1027,263,173,144,.52)
    leaning(969,337,1,1.06)
    leaning(1062,337,-1,.67)
    for i in range(49):
        x=r(721,1296)
        ellipse(x,337,r(1,11),r(1,3),r(4,51))
    shoal(841,595,451,81,83,22,1)
    motes(1276,623,312,415,239,5)
    motes(517,809,445,224,164,6)
    veil(clip((Y-621)/356+.088*p.fog)*.75,7)
    for i in range(7):
        u,v=r(0,2000),r(746,1021)
        port.crown(u,v,r(73,142),5,12,ri(0,1))
    veil(clip((Y-733)/216+.06*p.fog)*.66,8)


def render(n):
    global X,Y,r,ri
    p.prepare(n)
    X,Y,r,ri=p.X,p.Y,p.rr,p.ri
    # The engravers use the same sheet and seeded source of variation.
    for atelier in (grove,port,home,sea):
        atelier.X,atelier.Y,atelier.r,atelier.ri=X,Y,r,ri
    sea.rand=ri
    SCENES[n-39]()
    if p.page.getchannel('A').getextrema() != (255,255):
        raise ValueError(f'Unprinted area in plate {n}')
    dest=p.OUT/f'plate-{n}-0.webp'
    p.bite(0).save(dest,quality=82,method=4)
    with Image.open(dest) as view:
        view.convert('L').resize((1280,640),p.LANCZOS).save(p.PROOFS/f'dream-{n}.png')
    print(dest.name, dest.stat().st_size//1024, 'KiB', flush=True)


SCENES=[roots, one_winter, knee, turning, across, sleeper, half_pane, last_light, hull, mother, upstairs, soles, drifting, slack, hoist]

if __name__=='__main__':
    p.PROOFS.mkdir(parents=True,exist_ok=True)
    p.OUT.mkdir(parents=True,exist_ok=True)
    indices=[int(v) for v in sys.argv[1:] if not v.startswith('-')] or range(39,39+len(SCENES))
    for i in indices:
        if not 39 <= i < 39+len(SCENES):
            raise ValueError(f'Unknown dream plate {i}')
        render(i)
