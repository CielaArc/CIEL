"""A vertical counterpart to the frontispiece, cut in silver on basalt.
The y coordinate of the iris is registered to the suspended lozenges
of the two threshold piers. Weathering is applied in world space.
"""
from math import tau,pi,cos,sin
from PIL import Image, ImageFilter, ImageChops
import frontispiece as etch
from frontispiece import (begin,line,path,curve,diamond,dot,oval,poly,star,pt,
    polar,shift,lerp,quill,eye,glass,mirror,laurel,ASSETS,rng,R)
def seraph():
    rng.seed(791)
    begin(768,1536)
    cx=384
    p=(384,572)
    # The two deep margins and the suspended rule.
    for x,w in [(14,3.1),(22,1.2),(43,4),(51,1.1)]:
        line((x,27),(x,1508),228,w)
    for y,sg in [(27,1),(1508,-1)]:
        for k,w in [(0,4),(6,1),(17,2)]:
            line((13,y+k*sg),(386,y+k*sg),230,w)
        path([(76,y),(76,y+42*sg),(48,y+75*sg),(16,y+49*sg),(16,y+17*sg)],246,2)
    for n in range(25):
        v=(32,91+56*n)
        diamond(v,8,21,5,211,1.4)
        diamond(v,3,7,232)
    for n in range(10):
        k=n*132+150
        line((63,k-54),(63,k+41),140,1)
        diamond((64,k),6,15,236)
    for x,y,h in [(97,114,1112),(126,142,1102),(148,136,864),(237,95,1268),(316,151,1210)]:
        line((x,y),(x,y+h),164,1)
        line((x+5,y+44),(x+5,y+h-12),198,1.4)
        star((x,y),10)
        diamond((x,y+h),4,13)
        for j in range(11):dot((x+5,y+64+94*j),R(1,2.4),215)
    # Votive astrolabe. The long lancet unites three tiers.
    for i in range(120):
        a=pi/2+pi*i/119
        r=274+R(-14,23)
        line(polar(p,152,a),polar(p,r,a),R(110,238),R(.7,1.86))
        if not i%6:
            star(polar(p,r+8,a),R(4,9))
    for i,w in [(301,1.3),(291,3.5),(280,1.),(221,3.)]:
        oval(p,i,211,w)
    for n in range(60):
        a=pi/2+pi*n/60
        line(polar(p,269,a),polar(p,282,a),225,1.6)
        if n%4==0:dot(polar(p,259,a),2.7,238)
    for r in [151,112,94]:
        oval((cx,180),r,213,1.4,h=r*.44)
    for i in range(92):
        a=pi/2+pi*i/91
        u,v=cos(a),sin(a)
        line((cx+u*149,180+v*68),(cx+u*R(158,188),180+v*R(73,105)),R(155,241),R(.78,2.1))
    diamond((cx,233),54,169,10,249,4)
    diamond((cx,240),41,150,17,234,1.4)
    for j in range(4):path([(cx-5-j*5,150+j*20),(cx-4-j*3,305),(cx,343)],197,1.61)
    for n in range(8):
        dot((cx-102,221+n*13),2.31 if n%2 else 1.32,220)
    # Two pairs of pinions enfolding the medallion. Begin each quill at
    # its root and allow the longer primaries to fall under its neighbours.
    for j in range(13):
        u=j/12
        q=(166+106*u,524-43*u)
        end=(82+198*u,72+209*u)
        quill(q,(111+90*u,451-98*u),(93+153*u,265+37*u),end,29-13*u,1.24)
    for j in range(11):
        u=j/10
        quill((172+91*u,556-13*u),(90+137*u,506-69*u),(92+119*u,405-92*u),(78+131*u,298+3*u),24-9*u,1.35)
    for j in range(14):
        u=j/13
        quill((155+95*u,591+33*u),(51+137*u,756+218*u),(66+99*u,954+221*u),(98+224*u,1371-265*u),33-10*u,1.28)
    for j in range(14):
        u=j/13
        quill((142+107*u,558+62*u),(102+92*u,636+15*u),(58+105*u,861+87*u),(100+209*u,1071-95*u),32-11*u,1.43)
    for j in range(12):
        u=j/11
        quill((147+123*u,526+38*u),(94+107*u,601+25*u),(56+116*u,687+74*u),(105+165*u,803+14*u),28-11*u,1.54)
    # Descending central pin and its ring.
    path([(cx,1308),(237,754),(cx,464)],246,3.5)
    for n in range(4):
        dx=17*n
        path([(cx,1436-dx*3),(251+dx,799),(278+dx,712)],233,1.9)
    diamond((cx,1030),96,421,5,252,3.4)
    diamond((cx,1064),69,362,7,219,2.2)
    for i in range(18):
        x=cx-3*i
        path([(x,803+14*i),(x,1062),(cx,1387-13*i)],R(110,228),1.47)
    line((cx-5,1321),(cx-5,1466),238,2.7)
    for i in range(7):diamond((cx-25,1335-i*33),3,6,8,233,1.2)
    for r in [81,73,45]:oval((cx,1042),r,224,2.,fill=7 if r==81 else None)
    for i in range(51):
        a=pi/2+i*pi/50
        line(polar((cx,1042),54,a),polar((cx,1042),69,a),R(132,233),2.)
    laurel((359,1444),(288,1445),(161,1399),(114,1333),11,32)
    diamond((85,1431),24,51,8,230,3)
    star((86,1432),16)
    for i in range(9):diamond((173+i*22,1483),3.3,6.7)
    glass(p,208)
    mirror()
    # Engraved lines and stars always cross the seam.
    eye(p,154)
    diamond((384,1042),17,41,237)
    diamond((384,1042),11,30,9)
    star((384,1042),15)
    for y,r in [(180,34),(1442,26)]:
        star((cx,y),r,8,246,.45)
        star((cx,y),r*.6,8,10,.38)
        diamond((cx,y),r*.16,r*.34)
    # A slight shoulder gives the etching a clear silhouette in distant mips.
    image=etch.im.resize((1024,2048),Image.Resampling.LANCZOS)
    image=Image.blend(image,image.filter(ImageFilter.MaxFilter(3)),.235)
    image.save(ASSETS/'insignia.png',optimize=True)
if __name__=='__main__':seraph()
