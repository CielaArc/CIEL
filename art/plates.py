"""The six moving copperplates of Lacuna.

    python art/plates.py [0 1 ...] [--proof]

Inputs: Pillow, NumPy, SciPy. The four public domain landscape details in
licenses/Art.md are cached on first use. All drawing coordinates are in a
2000 x 1000 field. Paths, volumes and masks are cut at double resolution,
then shaded on a 2500 x 1250 grid. The game only needs the WebP separations.
"""
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from hashlib import sha256
from math import sin, cos, sqrt, pi, hypot, exp
from pathlib import Path
import random
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageOps, ImageFilter, ImageChops
from scipy.ndimage import gaussian_filter, map_coordinates

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / '.tools' / 'prints'
PROOFS = ROOT / 'shots' / 'etch'
PROOF = '--proof' in sys.argv
OUT = ROOT / ('build/etch' if PROOF else 'assets')
W, H, S = 2000, 1000, 2
SIZE = (2000, 1000) if PROOF else (2500, 1250)
PAPER = W*S, H*S
LANCZOS = Image.Resampling.LANCZOS
CUBIC = Image.Resampling.BICUBIC

# All four are details of sky, clouds, earth or rock with no portraits.
SCANS = {
    '16-32': '9edaf992688f5066e76dedc17c9d29d2419b62fb0e538e060bf54116a4098f0b',
    '21-28': 'de4fe09dfbb04a9d9a903978973bbbefa513931f9840798f863b21af30217beb',
    '04-31': 'eb87b19295e243651ed918ddf80c33a0b9b9cb9f8f6dd082552770784852eb76',
    '01-49': '248ed8c7c4d9f552f89f1855bcb1e7289a497832e354f8c04df736093c9b4321'
}


def scan_path(name):
    path = CACHE / (name + '.jpg')
    if not path.exists():
        import urllib.request
        path.parent.mkdir(exist_ok=True, parents=True)
        src = 'https://www.gutenberg.org/files/8800/8800-h/images/' + path.name
        with urllib.request.urlopen(src, timeout=30) as stream:
            data = stream.read()
        if sha256(data).hexdigest() != SCANS[name]:
            raise ValueError('Unexpected edition of ' + src)
        path.write_bytes(data)
    if sha256(path.read_bytes()).hexdigest() != SCANS[name]:
        raise ValueError('Check the scan at ' + str(path))
    return path


@lru_cache(None)
def scan(name):
    return Image.open(scan_path(name)).convert('L')


def mix(a, b, t): return a + (b-a)*t
def mid(a, b, t=.5): return (mix(a[0], b[0], t), mix(a[1], b[1], t))
def add(p, q): return (p[0]+q[0], p[1]+q[1])
def mul(p, t): return (p[0]*t, p[1]*t)
def sub(p, q): return (p[0]-q[0], p[1]-q[1])
def unit(p): return mul(p, 1/max(.001, hypot(*p)))
def clamp(v): return max(0, min(1, v))
def clip(v): return np.clip(v, 0., 1.)
def col(v): return (min(255, max(0, int(v))), 255)
def pt(a): return round(a[0]*S), round(a[1]*S)


def use(src):
    global page, pen
    page = src
    pen = ImageDraw.Draw(page)


def layer(color=None):
    use(Image.new('LA', PAPER, col(color) if color is not None else (18, 0)))


def path(points, c=0, w=1):
    pen.line([pt(p) for p in points], fill=col(c), width=max(1, round(w*S)), joint='curve')


def line(a, b, c=0, w=1):
    pen.line([pt(a), pt(b)], fill=col(c), width=max(1, round(w*S)))


def poly(points, c=0, stroke=None, w=1):
    p = [pt(i) for i in points]
    if c is not None:
        pen.polygon(p, fill=col(c))
    if stroke is not None:
        pen.line(p+[p[0]], fill=col(stroke), width=max(1, round(w*S)), joint='curve')


def ellipse(x, y, rx, ry, c=None, stroke=None, w=1):
    pen.ellipse(pt((x-rx, y-ry))+pt((x+rx, y+ry)), col(c) if c is not None else None,
                col(stroke) if stroke is not None else None, max(1, round(w*S)))


def cubic(a, b, c, d, n=24):
    def sample(t):
        u = 1-t
        return (u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],
                u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1])
    return [sample(i/n) for i in range(n+1)]


def curve(points, c, w=1):
    path(cubic(*points), c, w)


def stroke(points, c, w, tail=.04):
    """Burin mark, deepest in the middle, lifted at both ends."""
    a, b = [], []
    n = len(points)-1
    for i, p in enumerate(points):
        tx, ty = unit(sub(points[min(n, i+1)], points[max(0, i-1)]))
        d = mul((-ty, tx), .5*w*(tail+(1-tail)*max(0,sin(pi*i/n))**.65))
        a.append(add(p, d))
        b.append(sub(p, d))
    poly(a+b[::-1], c)


def bowed(a, b, bow, c, w=1):
    p = add(mid(a, b), bow)
    stroke(cubic(a, p, p, b, 12), c, w)


def lozenge(x, y, r, h, c, edge=None, w=1):
    poly([(x-r,y),(x,y-h),(x+r,y),(x,y+h)], c, edge, w)


def serrate(points, amp=2, width=4):
    pts = [points[0]]
    for a, b in zip(points, points[1:]):
        d = hypot(*sub(a, b))
        n = max(1, int(d/width))
        for i in range(1, n):
            pts.append(add(mid(a,b,i/n), (rr(-amp,amp),rr(-amp,amp))))
        pts.append(b)
    return pts


def noise(shape, gx, gy, steps=5, persistence=.6):
    h, w = shape
    v = np.zeros(shape, dtype='f')
    for j in range(steps):
        r = rng.standard_normal((min(h, gy<<j), min(w, gx<<j)), dtype='f')
        a = Image.fromarray(r).resize((w,h), CUBIC)
        v += np.asarray(a)*(persistence**j)
    return (v-v.mean())/v.std()


def mask_copy(source, mask, at=(0,0)):
    page.paste(source, pt(at), mask.resize(source.size if hasattr(source, 'size') else PAPER, CUBIC))


def veil(alpha, tone=225):
    """Fog in front of the previous distance plane."""
    if isinstance(tone, np.ndarray):
        tone = Image.fromarray(np.uint8(np.clip(tone,0,255))).resize(PAPER, CUBIC)
    mask_copy(tone if hasattr(tone, 'size') else col(tone),
              Image.fromarray(np.uint8(clip(alpha)*255)))


def field(v):
    return Image.fromarray(np.uint8(np.clip(v,0,255)))


def prepare(n):
    global number, rr, ri, rnd, rng, X, Y, clouds, fog, stone, fiber, Xp, Yp
    number = n
    rnd = random.Random(91238 + 17*n)
    rr, ri = rnd.uniform, rnd.randint
    rng = np.random.default_rng(37267 + n*941)
    Y, X = np.mgrid[0:H,0:W].astype('f')
    clouds = noise((H,W), 8, 7, 7, .6)
    fog = noise((H,W), 12, 25, 6, .61)
    # Paper buckling at long wavelengths, splintered ridges at short ones.
    shape = SIZE[::-1]
    Yp, Xp = np.mgrid[0:shape[0],0:shape[1]].astype('f')
    stone = noise(shape, 58, 27, 6, .69)
    fiber = noise(shape, 427, 204, 4, .82)


def bite(plane):
    """Engrave dark-on-white contours, hatch, then wipe the raised edges.

    White dots appear in a dark passage before parallel white cuts merge.
    Oblique counter cuts are confined to the half shadows. Highlights have
    paper grain and the occasional broken stroke.
    """
    reduced = page.resize(SIZE, LANCZOS)
    v = np.asarray(reduced).astype('f')
    grain = rng.standard_normal(Xp.shape, dtype='f')
    dx = stone*.28 + fiber*.18 + grain*.095
    dy = fiber*.16 - stone*.18 + grain*.13
    coord = (Yp+dy, Xp+dx)
    tone = map_coordinates(v[...,0], coord, order=1, mode='nearest')
    edge = tone - gaussian_filter(tone, 1.55)
    wash = tone - gaussian_filter(tone, 6.8)
    u = Xp * (W/SIZE[0])
    v0 = Yp * (H/SIZE[1])
    # Avoid repeating a regular computer screen across the three distances.
    if plane == 0:
        phi = v0*.259 + 2.3*np.sin(u*.010+v0*.002) + 3.2*np.sin(.014*v0+.004*u) + stone*.087
        cross = v0*.162 - u*.129 + .94*np.sin(u*.023)+stone*.108
        strength = .43
    elif plane == 1:
        phi = u*.295 + v0*.068 + .74*np.sin(v0*.021 + u*.003) + stone*.076
        cross = v0*.236 - u*.117 + .67*np.sin(u*.029) - stone*.097
        strength = .54
    else:
        phi = u*.122 + v0*.267 + 1.85*np.sin(v0*.017+u*.008) + stone*.176
        cross = v0*.162 - u*.221 + .53*np.sin(v0*.03)+stone*.113
        strength = .42
    contrast = np.clip(tone/255 + edge*.0015 + wash*.00083 + stone*.027 + fiber*.022 + grain*.021,0,1)
    # The troughs widen continuously as pressure increases, from pinpricks
    # into unbroken black. Smooth each lip by a fraction of a pixel.
    c = contrast + .205*np.cos(phi*(2*pi) + fiber*.174 + grain*.073)
    c += (.14-contrast*.119)*np.cos(cross*(2*pi) + grain*.16)
    cut = clip((c-.465)*2.86+.5)
    # Black passages retain a narrow glint of the burin.
    ink = mix(contrast, cut, strength)
    ink = 6 + ink*242 + edge*.22 + grain*3.1 + fiber*1.8
    chan = field(ink)
    if plane:
        chan = chan.convert('RGBA')
        alpha = map_coordinates(v[...,1], coord, order=1, mode='nearest')
        chan.putalpha(field(alpha))
    return chan


def save(plane):
    result = bite(plane)
    name = f'plate-{number}-{plane}.webp'
    dest = OUT / name
    result.save(dest, quality=83 if not plane else 86, method=4, alpha_quality=91)
    print(name, round(dest.stat().st_size/1024), 'KiB', flush=True)


def detail(name, boundary, pos, size, dark, pale, mirror=False, flip=False, feather=3):
    """Manually isolated fragment of a cliff, bank of vapor or snow."""
    src = scan(name)
    alpha = Image.new('L', src.size)
    ImageDraw.Draw(alpha).polygon(boundary, 255)
    box = alpha.getbbox()
    alpha = alpha.crop(box)
    if feather:
        inset = Image.new('L', alpha.size)
        m = max(1,round(feather*1.84))
        ImageDraw.Draw(inset).rectangle((m,m,alpha.width-m,alpha.height-m),255)
        alpha = ImageChops.darker(alpha,inset).filter(ImageFilter.GaussianBlur(feather))
    a = ImageOps.autocontrast(src.crop(box), cutoff=(2,1), mask=alpha)
    a = a.point([mix(dark,pale,i/255) for i in range(256)])
    if mirror:
        a, alpha = map(ImageOps.mirror, (a, alpha))
    if flip:
        a, alpha = map(ImageOps.flip, (a, alpha))
    mask_copy(a.resize(pt(size), LANCZOS), alpha, pos)


def thunder(x,y,w,h,shadow,paper,orientation=0):
    bank = [(4,5),(865,5),(865,905),(353,905),(366,859),(425,838),
            (446,727),(561,615),(639,578),(640,426),(649,352),
            (585,334),(511,303),(517,310),(443,374),(339,472),(257,611),
            (161,687),(9,745)]
    # Keep an inset around the very dark ridge.
    detail('16-32', bank, (x,y), (w,h), shadow,paper,orientation&1,orientation&2, 9)


def cloudbank(x,y,w,h,dark,light,orientation=0):
    pts = [(6,16),(105,72),(158,231),(167,281),(172,410),(243,596),
           (361,640),(391,694),(348,795),(343,924),(7,924)]
    detail('21-28', pts, (x,y), (w,h), dark,light,orientation&1,orientation&2,13)


def sky(sx, sy, base=100, spread=537, shaft=.12, horizon=650):
    layer(165)
    dx, dy = X-sx, Y-sy
    d = np.hypot(dx,dy)
    q = np.exp(-(d/spread)**1.37)
    glow = np.exp(-((Y-horizon)/242)**2)
    horizon_light = glow*(.55+.45*np.exp(-(dx/669)**2))
    value = base + 137*q + 45*horizon_light
    # Ridges of storm cloud with sunward silver linings.
    relief = clouds + fog*.26 - .83*q
    value -= 54*clip((relief-.1)*1.74) + 7*relief
    value += 20*np.exp(-16*(relief-.09)**2)*q + 9*fog
    page.paste(field(value).resize(PAPER, CUBIC), (0,0))
    if number == 0:
        thunder(-167,-241,1124,978,12,154,0)
        cloudbank(1143,-192,962,1032,10,135,3)
        cloudbank(-133,99,729,855,12,119,0)
    elif number == 1:
        thunder(1317,-213,830,1019,10,169,1)
        cloudbank(145,26,615,861,19,166,2)
    elif number == 2:
        cloudbank(93,-326,824,998,9,156,2)
        thunder(1113,-152,1074,1206,14,172,1)
    elif number == 3:
        cloudbank(-143,321,860,890,17,186,0)
        cloudbank(1452,289,680,869,19,163,1)
    elif number == 4:
        cloudbank(121,-259,794,1010,12,170,2)
        cloudbank(1191,-41,868,1076,8,176,1)
    else:
        thunder(-213,-16,1047,1235,12,187,0)
        cloudbank(1231,-166,844,1124,10,189,3)
    veil(.51*np.exp(-((d/(spread*.55))**2)) + .14*horizon_light, 249)
    light(sx,sy,shaft,1)


def light(x, y, lean, opacity):
    """Converging, broken shafts of light, brightest along the fall line."""
    dx, dy = X-x, Y-y
    d = np.hypot(dx,dy)
    angle = np.arctan2(dx, dy)
    center = np.exp(-((angle-lean)/.47)**2)
    spokes = .34 + .15*np.sin(angle*31) + .1*np.sin(angle*76)
    spokes += .123*np.sin(angle*183)+.059*np.sin(angle*393)
    rays = (.52*spokes*center+.085*spokes)*clip(1.2-d/950)
    veil(opacity*clip(rays + .89*np.exp(-(d/181)**1.8)), 254)


# Masonry --------------------------------------------------------------------

def face(box, gray, sun, level=1, openings=False):
    """Slab with recessed squares and formwork seams on a perspective quad."""
    a,b,c,d = box
    width = hypot(*sub(b,a))
    height = hypot(*sub(d,a))
    if width < .4 or height < .6:
        return

    def p(u,v):
        return mid(mid(a,b,u),mid(d,c,u),v)

    def panel(u,v,du,dv,ink,edge=None):
        poly([p(u,v),p(u+du,v),p(u+du,v+dv),p(u,v+dv)],ink,edge,.36)

    poly(box,gray,gray-18,.68)
    if level == 0:
        line(a,d,gray+sun*.25,.65)
        return
    dark = max(9, gray-.6*sun)
    lit = min(246, gray+sun*.71)
    n = max(1, int(width/rr(12,25)))
    m = max(1, min(41, int(height/rr(14,35))))
    if width > 12:
        for i in range(1,n):
            x = i/n
            line(p(x,0),p(x,1),gray-28,rr(.28,1))
            line(p(x+.98/width,0),p(x+.98/width,1),gray+13,.45)
    if level > 1:
        for i in range(1,m):
            y = i/m
            line(p(0,y),p(1,y),gray-rr(6,34),.51)
        for _ in range(int(width*1.37)):
            u,v = rr(0,1),rr(0,.98)
            q = min(1,v+rr(.01,.41))
            line(p(u,v),p(u+rr(-.21,.21)/width,q),gray+rr(-35,26),rr(.32,1.4))
        for i in range(n):
            for j in range(m):
                if ri(0,2) or n<2:
                    continue
                panel((i+.17)/n,(j+.16)/m,.9/width,1.28/height,gray-51)
                panel((i+.81)/n,(j+.14)/m,.9/width,1.13/height,gray-57)
    if openings and width > 5:
        slots = ri(1,max(2,min(8,int(width/13))))
        # Tall unglazed stairwell cuts alternate with nests of smaller holes.
        if ri(0,4) or width<16 or height<38:
            for j in range(slots):
                x = (j+.4)/slots
                w = rr(.075,.37)/slots
                v = rr(.01,.16)
                panel(x,v,w,.968-v,dark-8)
                panel(x+w*.73,v,w*.27,.968-v,gray-sun*.14)
                if level>1:
                    for k in range(1,m):
                        y = mix(v,.93,k/m)
                        line(p(x,y),p(x+w,y),lit if ri(0,9)==0 else gray-6,rr(.36,1.7))
        else:
            for j in range(slots):
                for k in range(m):
                    if ri(0,5):
                        x,y = (j+.24)/slots,(k+.19)/m
                        panel(x,y,.48/slots,.49/m,dark-16)
                        line(p(x,y+.49/m),p(x+.48/slots,y+.49/m),lit,.8)
    path([d,a,b],gray-39,.83)
    line(a,b,lit,rr(.46,1.45))
    line(b,c,lit,.87)


def block(x,y,w,h,c,brightness=66,level=1,holes=True,turn=.62,horizon=527):
    """A corner, two receding facades, and whichever end is visible."""
    f = min(1.26,max(-1.26,(y-horizon)/427))
    ax = turn*w
    bx = w-ax
    a = (x-ax,y-f*bx*.251)
    b = (x,y)
    d = (x+bx,y-f*ax*.224)
    f2 = min(1.26,max(-1.26,(y+h-horizon)/427))
    aa,bb,dd = (x-ax,y+h-f2*bx*.251),(x,y+h),(x+bx,y+h-f2*ax*.224)
    face([a,b,bb,aa], c, brightness*.79, level,holes)
    face([b,d,dd,bb], c-brightness*.39, brightness*.53, level,holes)
    if f>0:
        poly([a,b,d,add(a,sub(d,b))],c+brightness*.59,c-40,.64)
    if f2<0:
        poly([aa,bb,dd,add(aa,sub(dd,bb))],c-brightness*.52,c-49,1)


def spire(x,y,w,h,c,level=1,light=69):
    # Scale the number of terraces, bands and buttresses to distance.
    turn = rr(.35,.76)
    s = 1 if x<960 else -1
    if number==0 and x>926:
        turn = rr(.52,.75)
    def part(xx,yy,ww,hh,cc=c,detail=level,opening=True):
        block(xx,yy,ww,hh,cc,light,detail,opening,turn)
    if w>18:
        k = rr(.28,.84)
        part(x,y-w*k,w*rr(.44,.7),w*k+.04*w,c+rr(-10,9))
        for _ in range(ri(1,5)):
            u = x + rr(-turn,1-turn)*w*.5
            t = y-k*w
            line((u,t),(u+rr(-1,1),t-rr(.08,.62)*w),c-light*.45,rr(.4,1.52))
    part(x,y,w,h)
    bands = ri(0,2)
    if w>41 and level>1:
        for k in [0,1]:
            u = x + (k-turn)*w*.88
            t = y + rr(.043,.37)*h
            part(u,t,w*rr(.118,.29),y+h-t,c-rr(5,26),1)
            part(u,t,w*.29,w*.048,c-12,0,False)
        for j in range(ri(3,6)):
            u = x + s*rr(.11,.48)*w
            t = rr(.4,.77)*h
            part(u,y+t,w*rr(.23,.47),h-t,c+rr(-31,8),1)
    for i in range(bands+1):
        v = 0 if not i else rr(.21,.93)*h
        t = y+v
        part(x,t,w*1.068,w*.056,c-11,0,False)
        if w>33 and level>1:
            part(x,t-.039*w,w*1.09,w*.021,c+24,0,False)


def district(profile, gray, width, high, level=1):
    x = -width
    while x<W+width:
        w = rr(.32,1.7)*width
        y = profile(x) + rr(-.43,.41)*high
        if y<H+27:
            spire(x,y,w,H+40-y,gray+rr(-15,15),level,min(gray*.57,45))
        x += w*rr(.58,1.16)


def wire(a,b,sag,c,w=.81,knots=0):
    pts = [add(mid(a,b,k/72),(0,sag*4*(1-k/72)*k/72)) for k in range(73)]
    path(pts,c,w)
    if knots:
        for i in range(4,71,knots):
            p = pts[i]
            line(p,add(p,(.1,rr(2,11))),c-5,.81)
            ellipse(*p,w*1.1,w*1.7,c+24)


def arcway(a,b,radius,gray,points=36,detail=False):
    """Bridge pier and voussoirs for one vanishing arch of a viaduct."""
    span = abs(a[0]-b[0])
    def p(u,v):
        return add(mid(a,b,u),(0,v*radius))
    def arch(t, r):
        return p(.5+.435*cos(t)*r,1.13-sin(t)*r)
    lower = [arch(pi*j/points,1) for j in range(points+1)]
    poly([p(-.002,0),p(1.001,0),p(1.001,1.13),*lower,p(-.002,1.13)],gray,gray-16,.81)
    if detail:
        # Shaded inside wall makes the projection read at a distance.
        outer = [add(q,(span*.075,radius*.014)) for q in lower]
        poly(lower+outer[::-1],gray-25)
        for j in range(points):
            q = pi*j/points
            q2 = q+pi/points
            poly([arch(q,.995),arch(q2,.995),arch(q2,1.093),arch(q,1.093)],
                 gray+rr(-19,20),gray-25,.65)
        for t,c in [(.98,-21),(1.024,11),(1.1,35)]:
            path([arch(pi*j/points,t) for j in range(points+1)],gray+c,.96)
        for u in [.18,.84]:
            line(p(u,.09),p(u,.284),gray-25,.72)
    for u in [0,1]:
        x,y = p(u,1.119)
        w = span*.146
        face([(x-w*.5,y),(x+w*.51,y),(x+w*.59,1110),(x-w*.59,1110)],
             gray,39,1 if detail else 0)
        if detail:
            face([(x-w*.51,y),(x-w*.16,y),(x-w*.14,1110),(x-w*.58,1110)],
                 gray-25,41,2)
            for k in [0,1]:
                t = y-w*(.22+.11*k)
                line((x-.63*w,t),(x+.63*w,t),gray-27 if not k else gray+35,w*.091)
    for v,s,c in [(0,.066,gray-18),(-.05,.025,gray+31),(-.078,.014,gray+93)]:
        line(p(0,v),p(1,v),c,radius*s+.24)


def bridge(a,b,count,gray,factor=1,detail=False,people=False):
    # Projectively spaced piers: factor is the ratio of near to far.
    def at(u):
        return mid(a,b,u/(u+(1-u)*factor))

    for j in range(count):
        u,v = at(j/count),at((j+1)/count)
        span = abs(u[0]-v[0])
        radius = span*.552
        if min(u[0],v[0])>2020 or max(u[0],v[0])<-20:
            continue
        arcway(u,v,radius,gray+rr(-6,6),28,detail)
        if detail:
            for k in range(8):
                t = mid(u,v,(k+.05)/8)
                line(t,add(t,(0,-span*.109)),gray-27,span*.009)
            for h in [.11,.079]:
                line(add(u,(0,-span*h)),add(v,(0,-span*h)),gray-29,1.18)
        if people and span>59:
            for k in range(ri(3,14)):
                p = add(mid(u,v,rr(.02,.98)),(0,-radius*.06))
                walker(*p,rr(.059,.14)*span,gray-23)


def walker(x,y,h,c):
    """One of the small figures in the procession, weight over one foot."""
    t = rr(-.111,.113)
    def f(a,b):
        return (x+(a+t*b)*h,y-b*h)
    ellipse(*f(0,.911),h*.073,h*.09,c)
    poly([f(-.065,.86),f(.068,.85),f(.143,.711),f(.081,.44),
          f(rr(.15,.26),.025),f(-.12,0),f(-.089,.33),f(-.143,.68)],c)
    if h>9:
        path([f(-.065,.86),f(-.134,.741),f(-.137,.659),f(-.049,.53),f(-.11,.27)],c+47,h*.032)
        line(f(.079,.69),f(.105,.098),c+23,h*.031)
    # Preserve random sequence across levels and mix poses by position.
    if ri(0,3)==0:
        line(f(.135,.016),f(.175,1.1),c,.028*h)
    if h>32:
        k=int(x*29)%5
        if k<2:
            poly([f(-.117,.69),f(-.167,.325),f(-.31,.079),f(-.127,.05),f(-.027,.74)],c)
            bowed(f(-.098,.686),f(-.30,.097),(.075*h,0),c+35,.021*h)
        elif k==2:
            path([f(-.126,.72),f(-.235,.59),f(-.287,.855)],c,h*.063)
            ellipse(*f(-.284,.87),.035*h,.04*h,c)
        else:
            path([f(.083,.717),f(.196,.638),f(.235,.733)],c,h*.068)
            path([f(.135,.765),f(.226,.839),f(.1,.889)],c+16,h*.024)
        bowed(f(-.043,.979),f(.082,.9),(.026*h,-.055*h),c+78,h*.017)
        for j in range(4):
            bowed(f(.02-j*.023,.788),f(.12-j*.069,.114),(-.046*h,.067*h),c+16+4*j,h*.009)


def keep(x,y,w,gray,light=98):
    """The stepped winter city, one deep open square through the crown."""
    # Carries the massive lintel on two piers with an unobstructed void.
    def slab(u,v,b,h,c=0,holes=True,level=2):
        block(x+w*u,y+w*v,w*b,w*h,gray+c,light,level,holes,.69)

    slab(-.186,.11,.27,.49,-8)
    slab(.165,.091,.28,.5,7)
    slab(.002,.048,.738,.143,9)
    slab(.009,.036,.761,.027,-7,False,1)
    slab(.019,.47,.797,.271,-5)
    slab(.021,.527,.92,.229,-9)
    slab(.037,.69,1.123,1.22,-11)
    for v in [.474,.55,.67,.721,.989,1.34]:
        b = 1.18 if v>.657 else .96 if v>.54 else .86
        slab(.022,v,b,.035,-24,False,1)
        slab(.022,v-.019,b+.051,.016,11,False,1)
    for k in range(8):
        u = rr(-.44,.186)
        h = rr(.02,.107)
        slab(u,.048-h,rr(.03,.125),h,rr(-12,14),True,1)
        if k%2:
            line((x+w*u,y+w*(.07-h)),(x+w*u,y-w*rr(.084,.25)),gray-14,rr(.49,1.66))
    for j,u in enumerate([-.51,-.37,-.193,-.055,.12,.276]):
        v = rr(.62,1.19)
        slab(u,v,.15,2-v,rr(-28,6))
    for j,u in enumerate([-.727,.389,-.571,.148]):
        v = rr(.85,1.57)
        spire(x+w*u,y+w*v,w*rr(.17,.29),w*1.29,gray+rr(-22,6),2,light)


# Drapery, leather and skin ---------------------------------------------------

def loft(f, first, last, tones, count=20, sheen=.46, wear=0):
    """A ruled patch between two cubic rails, cut in the direction of the fold."""
    a = cubic(*(f(x,y) for x,y in first))
    b = cubic(*(f(x,y) for x,y in last))

    def rail(t):
        return [mid(p,q,t) for p,q in zip(a,b)]
    def shade(t):
        t = clamp(t)*(len(tones)-1)
        k = min(len(tones)-2,int(t))
        return mix(tones[k],tones[k+1],t-k)

    p = a
    for k in range(count):
        t = (k+1)/count
        q = rail(t)
        poly(p+q[::-1],shade(t)+rr(-6,6))
        p = q
    for k in range(count):
        t = (k + rr(.07,.95))/count
        r = rail(t)
        length = hypot(*sub(r[0],r[-1]))
        if length<2:
            continue
        j = ri(0,4)
        shadebias = -rr(36,101) if k%3 else rr(42,131)
        stroke(r[j:ri(17,25)],shade(t)+shadebias*sheen,rr(.34,1.22))
    for k in range(wear):
        t = rr(.054,.92)
        r = rail(t)
        i = ri(1,22)
        line(r[i],rail(min(1,t+rr(.05,.39)))[i+1],shade(t)-rr(27,68),rr(.39,.74))


def traveler(x,y,h,pose='staff',direction=1):
    """An original rear three-quarter figure, looking into the city.

    The pilgrim has an over-robe, a high hood and the seal on a leather strap.
    The child's head is bare. Both wear gaiters under the mantle.
    """
    scale = h/300
    young = pose in ('child','listen')
    def f(u,v):
        return (x+direction*u*scale,y+(v-300)*scale)
    def shape(q,c=8,e=None,w=1):
        poly([f(*p) for p in q],c,e,w*scale)
    def ridge(q,c=164,w=1.7):
        stroke(cubic(*(f(*p) for p in q)),c,w*scale)
    def mark(q,c,w):
        path([f(*p) for p in q],c,w*scale)
    def orb(u,v,w,j,c,b=None,l=1):
        ellipse(*f(u,v),w*scale,j*scale,c,b,max(.35,l*scale))
    def patch(a,b,tones,n=16,shine=.56):
        loft(f,a,b,tones,n,shine,8 if n>8 else 0)

    for sign,heel in [(-1,-24),(1,16)]:
        shape([(sign*14-15,188),(sign*14+15,187),(heel+10,251),(heel+8,282),
               (heel+23,290),(heel+23,297),(heel+9,298),(heel-9,299),(heel-11,271)],12,3,1.6)
        for k in range(8):
            u = 249+k*4
            ridge([(heel-10,u+4),(heel-3,u+8),(heel+6,u+3),(heel+10,u-1)],rr(37,81),2)
        ridge([(heel+7,271),(heel+3,292),(heel+21,284),(heel+23,296)],140,2)
        mark([(heel-8,295),(heel+14,295),(heel+22,293)],77,1)
    # Lower robe. Five recurved folds over the leading knee.
    shape([(-35,119),(28,109),(26,159),(42,209),(36,255),(22,271),(-54,263),
           (-72,238),(-49,181)],24)
    folds = [
        [(-32,119),(-28,177),(-74,216),(-70,250)],
        [(-26,126),(-24,168),(-43,212),(-53,259)],
        [(-20,130),(-17,197),(-31,215),(-36,270)],
        [(-6,130),(-17,185),(-3,234),(-15,272)],
        [(4,132),(19,196),(-2,225),(9,273)],
        [(18,126),(23,199),(19,219),(26,268)],
        [(28,116),(16,212),(45,213),(41,259)]]
    for j in range(len(folds)-1):
        patch(folds[j],folds[j+1],[7,18,36+j*13,16,8],14)
        ridge(folds[j+1],77+j*17,1.31)
    # The forward shoulder leads either to a pole or an outstretched hand.
    if pose=='staff':
        shape([(73,310),(88,-31),(91,-36),(94,-32),(79,307)],13,8,1.3)
        mark([(79,306),(93,-29)],137,1.8)
        for k in range(22):
            u = 89-k*.31
            ridge([(u-3,k*4),(u-3,k*4+3),(u,k*4+6),(u+4,k*4+5)],115,2.7)
        orb(91,-19,10,15,8,152,1.4)
        orb(91,-19,6,10,155,28,2.2)
        shape([(91,-48),(95,-31),(91,-25),(87,-31)],119,9,1)
        for k in range(2):
            patch([(87,-3),(35,-31),(29,-61),(-84,-48+k*8)],
                  [(89,3),(24,-16),(10,-61),(-103,-33+k*17)],[107,24,73,5],8)
    if pose in ('give','listen'):
        wrist = (107,123) if pose=='give' else (83,23)
        elbow = (52,121) if pose=='give' else (56,78)
    elif pose=='child':
        wrist, elbow = (86,42),(48,101)
    elif pose=='staff':
        wrist, elbow = (84,94),(54,118)
    elif pose=='ferry':
        wrist, elbow = (66,131),(53,154)
    else:
        wrist, elbow = (43,165),(45,123)
    u,v = wrist
    ex,ey = elbow
    shape([(2,57),(26,53),(ex+4,ey-14),(u-3,v-11),(u+2,v+10),(ex+6,ey+31),
           (ex-7,ey+32),(6,118)],23,6,2.2)
    patch([(15,51),(39,48),(38,ey-17),(ex+5,ey-10)],
          [(6,64),(14,95),(19,ey+32),(ex-1,ey+35)],
          [193,113,40,81,31,11,29,5],26)
    patch([(ex+4,ey-10),(ex+5,ey-15),(u-16,v-4),(u-4,v-9)],
          [(ex-5,ey+36),(ex+16,ey+31),(u-17,v+8),(u+2,v+10)],
          [171,128,47,102,23,8,33],19)
    for i in range(7):
        t = i*3
        ridge([(35,ey-28+t),(23,ey-11+t),(37,ey+9+t),(ex+4,ey+7+t)],rr(42,113),2)
    if pose=='post':
        shape([(u-5,v+4),(u+10,v-1),(u+31,v+16),(u+14,v+29)],171,15,1.24)
        mark([(u+7,v+4),(u+6,v+21),(u+24,v+14)],31,1)
    if pose=='give':
        shape([(u-3,v-8),(u+6,v-8),(u+16,v-12),(u+28,v-10),(u+34,v-12),
               (u+32,v-3),(u+16,v+6),(u+4,v+7),(u-2,v+9)],122,14,1.55)
        for i in range(4):
            ridge([(u+7,v+i),(u+13,v+i-2),(u+24,v+i-2),(u+34,v-10+i)],197,1)
    else:
        orb(u+2,v,8,9,84,19,1.62)
        for i in range(4):
            ridge([(u+1,v-7+i*4),(u+13,v-8+i*4),(u+10,v-3+i*4),(u+8,v+i*4-1)],176,3)
    # Back and belt.
    shape([(-31,48),(-4,38),(23,47),(35,76),(23,127),(29,147),(-31,145),(-57,80)],29,6,1.7)
    patch([(-40,56),(-72,85),(-19,125),(-33,145)],
          [(24,48),(41,73),(17,119),(28,138)],[117,37,7,34,53,16,7,29,109],36)
    for k in range(3):
        t=131+k*5
        curve([f(*p) for p in [(-33,t),(-19,t+4),(14,t),(26,t-6)]],62+32*k,2*scale)

    # Wind lifts the mantle out from the shoulder in a row of long flutes.
    reach = .27 if young else {'post':1.32,'ferry':.68,'staff':1,'give':.63}.get(pose,1.1)
    def flying(p):
        u,v = p
        if pose=='ferry':
            v += min(56,max(0,-u-42)*.36)
        if pose=='give':
            v += min(72,max(0,-u-71)*.58)
        if u<-37:
            u = -37+(u+37)*reach
        return (u,v)

    mantle = [
        [(-20,49),(-104,61),(-67,133),(-217,122)],
        [(-27,54),(-118,110),(-48,137),(-188,143)],
        [(-18,58),(-97,96),(-91,172),(-195,169)],
        [(-19,69),(-94,92),(-83,177),(-160,193)],
        [(-19,62),(-52,148),(-81,178),(-146,209)],
        [(-19,60),(-60,141),(-49,228),(-132,243)],
        [(-14,56),(-35,119),(-68,217),(-100,256)],
        [(-13,59),(-31,181),(-30,213),(-89,273)],
        [(-8,59),(-24,131),(-7,211),(-50,264)],
        [(-5,57),(-11,132),(3,229),(-26,271)],
        [(12,56),(21,159),(-6,194),(-6,250)]]
    mantle = [[flying(p) for p in rail] for rail in mantle]
    for j,(a,b) in enumerate(zip(mantle,mantle[1:])):
        peak = (85,32,21,92,49,18,54,70,23,31)[j]
        patch(a,b,[7,26,peak,peak*.59,14,6],20,.53)
        ridge(a,peak+rr(26,62),rr(.72,1.86))
        if j<7:
            u0,v0 = a[-1]
            u1,v1 = b[-1]
            for _ in range(12):
                uu,vv=mid((u0,v0),(u1,v1),rr(0,1))
                ridge([(uu+8,vv-7),(uu+6,vv),(uu-3,vv-4),(uu-rr(2,19),vv+rr(-6,4))],
                      rr(4,54),rr(.68,1.9))
    for i in range(6):
        d = 8*i
        ridge([(-34,61),(-36,95+d),(-5,102+d),(15,75+d*.7)],rr(23,105),1.57)
    # The mail satchel of the seventh courier.
    if pose=='post':
        mark([(24,49),(-47,131)],14,15)
        mark([(24,49),(-47,131)],118,8)
        shape([(-69,122),(-21,136),(-30,185),(-82,174)],61,11,3)
        shape([(-70,122),(-19,135),(-26,157),(-52,162),(-76,146)],82,8,2)
        orb(-51,155,3,3,189)
    else:
        mark([(-21,56),(13,109),(23,132)],9,12)
        mark([(-21,56),(13,109),(23,132)],97,6.1)
        orb(5,92,13,15,26,111,2.1)
        shape([(5,78),(12,92),(5,105),(-2,92)],26,163,1.46)
        orb(5,92,3,4,176)
    # Hood or windblown hair. A narrow face catches the light on the right.
    shape([(-16,8),(21,11),(26,25),(30,29),(26,31),(25,40),(17,43),(16,56),(-14,54)],
          69,8,1.62)
    ridge([(21,15),(24,17),(25,24),(30,29)],209,2.7)
    ridge([(24,32),(27,35),(26,42),(17,41)],189,2.7)
    if young:
        orb(0,21,24,24,29,7,1.57)
        for _ in range(56):
            u,v=rr(-20,18),rr(-1,39)
            if (u/22)**2+((v-18)/23)**2>1:
                continue
            ridge([(u+7,v-1),(u-14,v+8),(u,v+14),(u-rr(4,21),v+14)],rr(22,106),2.1)
        ridge([(-19,9),(-6,-6),(24,-6),(25,20)],203,3.2)
    else:
        shape([(-28,40),(-23,12),(-10,-1),(6,-4),(23,4),(28,18),(15,14),(8,35),
               (17,49),(28,57),(-6,70),(-47,54)],25,5,1.67)
        patch([(-41,53),(-14,39),(-43,-1),(5,-4)],
              [(8,58),(29,36),(6,33),(29,15)],[7,41,95,52,29,13,8,21,143],26)
        ridge([(-16,4),(-2,-8),(26,0),(28,18)],214,3.16)
        for i in range(5):
            ridge([(-24,34+i*4),(-19,40+i*3),(1,36+i*4),(16,27+i*5)],rr(33,113),1.65)
    patch([(-46,53),(-24,44),(3,48),(22,37)],
          [(-39,68),(-22,64),(8,79),(29,54)],[151,57,23,81,11,9],15)
    ridge([(24,44),(23,66),(-15,48),(-46,61)],174,2.86)
    for i in range(1 if young else 3):
        u,v = -ri(71,98) if young else -ri(129,222),ri(37,92)
        patch([(-24,48),(-74,32+i*8),(-111,104-i*41),(u,v)],
              [(-24,57),(-99,54+i*8),(-124,122-i*41),(u-28,v+rr(-17,8))],
              [131,42,25,9,57],8)


def crag(points,base=25,snow=150,side=-1):
    """Layered schist, lines follow the local dip of the rock."""
    pts = serrate(points,4,10)
    boundary = pts + [(points[-1][0]+side*62,1081),(points[0][0],1104)]
    poly(boundary,base,8,1.74)
    for a,b in zip(pts,pts[1:]):
        e = rr(23,341)
        q = rr(-.53,.23)*side
        p = (q*e,e)
        d = add(a,p)
        c = add(b,p)
        gray = base+rr(-24,29)
        poly([a,b,c,d],gray,base-18,.72)
        for _ in range(6):
            r = rr(0,1)
            x,y = mid(a,b,r)
            bowed((x,y),mid((x,y),mid(d,c,r),rr(.13,1)),(rr(-1,1),-5),
                  gray+rr(-48,39),rr(.34,1.11))
    for a,b in zip(pts,pts[1:]):
        x,y = a
        line(a,b,snow+rr(-84,0),rr(.53,2.54))
        n=ri(3,8)
        for i in range(n):
            p = mid(a,b,rr(0,1))
            w = rr(1,19)
            t = rr(1,8)
            poly(serrate([add(p,(-w,-t*.5)),add(p,(w*.32,-t)),add(p,(w,t*.09)),add(p,(0,t*.52))],1,2),
                 rr(base+13,snow),base-8,.57)
    return boundary


def promontory(x,y,side=-1):
    """A snowy spit projecting into the ravine with a broken lower face."""
    def p(a,b):
        return x-a*side,y+b

    # Local paper from a foreground ledge fitted to the painted silhouette.
    pts = [(-955,79),(-656,41),(-574,55),(-533,61),(-473,47),(-384,19),
           (-346,30),(-302,6),(-188,12),(-133,-7),(-96,-4),(-48,-9),(11,-6),
           (50,-1),(93,0),(115,4),(134,2),(164,14),(139,27),(142,59),
           (113,66),(94,111),(39,134),(16,189),(22,224),(-30,264),(-80,392)]
    ridge = serrate([p(*q) for q in pts],5,7)
    boundary = ridge+[p(-948,430)]
    poly(boundary,26)
    cut = Image.new('L', PAPER)
    ImageDraw.Draw(cut).polygon([pt(q) for q in boundary],255)
    sheet = page
    layer(23)
    left = x-920 if side<0 else x-199
    detail('04-31',[(572,486),(854,456),(850,941),(558,942),(520,728)],
           (left+355,y-74),(624,620),7,96,side>0,False,3)
    detail('01-49',[(5,799),(335,775),(492,790),(596,874),(851,837),
                    (850,947),(19,947)],(left,y-105),(1121,393),7,102,side>0,False,6)
    for i in range(150):
        u,v=rr(-849,163),rr(-17,120)
        q=rr(9,103)
        r=rr(1,10)
        c=rr(31,142)
        poly(serrate([p(u-q,v+r),p(u-q*.31,v),p(u+q*.7,v-r),p(u+q,v),p(u,v+r)],1.57,4),c,rr(6,25),1.2)
        for k in range(3):
            bowed(p(u-q,v+r+k),p(u+q,v+k),(0,-r),c+rr(-53,59),.83)
    sheet.paste(page,(0,0),cut)
    use(sheet)
    path(ridge,7,1.6)
    for u,v in ridge:
        if v>y+57:
            continue
        t = rr(13,83)
        color = rr(96,201)
        bowed((u-t,v+rr(2,17)),(u,v),(0,-3),color,rr(.9,3.04))
        if ri(0,4)==0:
            for j in range(ri(3,9)):
                a,b = u-j*rr(1,5),v+rr(2,9)
                poly([(a-1,b),(a+1,b),(a-.4,b+rr(2,27))],color*.8)
    for i in range(227):
        u=rr(-639,68)
        a,b=p(u,rr(7,109))
        ellipse(a,b,rr(.64,7),rr(.59,2.61),rr(4,61))


def tree(x,y,length,direction,radius,depth):
    """Winterthorn with twisted, grazed branches."""
    p=(x,y)
    points=[p]
    a=direction
    for j in range(7):
        a += rr(-.24,.24)
        p=add(p,mul((cos(a),sin(a)),length/7))
        points.append(p)
    for k in range(7):
        w=radius*(1-k*.086)
        line(points[k],points[k+1],10,w)
        if w>2:
            offset=mul((-sin(a),cos(a)),w*.39)
            line(add(points[k],offset),add(points[k+1],offset),rr(29,67),w*.11)
    if depth==0:
        return
    tree(*p,length*rr(.58,.83),a+rr(-.46,.46),radius*.71,depth-1)
    for sign in [-1,1]:
        if ri(0,6):
            tree(*rnd.choice(points[2:]),length*rr(.34,.68),a+sign*rr(.5,1.21),radius*.46,depth-1)


def city():
    sky(925,269,53,497,-.26,600)
    for _ in range(268):
        u = rr(-.99,.63)
        d = rr(51,282)
        e = rr(326,1001)
        line((925+sin(u)*d,234+cos(u)*d),(925+sin(u)*e,234+cos(u)*e),rr(153,247),.36)
    district(lambda x:472-.19*abs(x-1043),155,18,106,1)
    bridge((-17,526),(2100,417),28,146)
    veil(clip(.15+(Y-409)/420+fog*.145)*.67,227)
    spire(785,388,46,719,147,2)
    spire(693,329,92,741,138,2)
    spire(1314,243,86,853,139,2)
    district(lambda x:638-.19*abs(x-954),123,38,127)
    bridge((177,632),(1811,531),16,115)
    veil(.67*np.exp(-((Y-571-65*clouds)/116)**2),235)
    keep(1345,134,376,85)
    for x,y,w in [(419,248,106),(520,391,61),(1684,217,126),(1681,303,162),(1561,426,74)]:
        spire(x,y,w,1080-y,91,2)
    for k in range(7):
        wire((1342,ri(175,213)),(1652,ri(146,212)),rr(65,184),rr(27,76),rr(.53,1.42),11)
    veil(clip((Y-377)/471+fog*.11)*.78,219)
    district(lambda x:826-.371*abs(x-942),73,62,241,2)
    bridge((728,728),(1782,573),9,80,.55)
    veil(clip(.18+(Y-621)*.0021+fog*.28)*.64,199)
    light(924,234,-.12,.53)
    veil(clip((Y-717)/268+fog*.094)*.78,26)
    save(0)
    layer()

    # A slender diagonal causeway gives the procession a vanishing point.
    bridge((317,631),(2164,861),12,46,2.97,True,True)
    for x,y,w,c in [(1729,306,106,48),(1856,71,154,53),(1964,-87,166,49),
                    (53,-143,217,37),(213,211,117,51),(323,388,81,62)]:
        spire(x,y,w,1112-y,c,2)
    for _ in range(5):
        wire((1914,ri(61,169)),(1610,ri(658,779)),rr(34,189),ri(19,48),rr(.84,2.2),6)
    for k in range(3):
        wire((43,ri(-50,54)),(378,ri(481,518)),rr(114,244),ri(21,58),rr(.74,1.58),9)
    save(1)
    layer()
    crag([(1631,1081),(1643,983),(1701,987),(1784,911),(1847,916),(1933,859),(2027,848)],23,135,1)
    tree(90,857,239,-1.13,33,6)
    tree(302,812,113,-1.07,12,5)
    promontory(645,766)
    traveler(647,765,321,'staff')
    save(2)




def stone_cube(cx,cy,length,levels=2,shade=1,pitch=.38):
    """Recursive cross-cut blocks. Back faces of the open tunnels remain visible."""
    width = 3**levels
    def p(i,j,k):
        i -= width/2
        j -= width/2
        k -= width/2
        return (cx+length*(i*.839-k*.543),
                cy+length*((i*.543+k*.839)*pitch+j*sqrt(1-pitch*pitch)))

    def filled(i,j,k):
        if min(i,j,k)<0 or max(i,j,k)>=width:
            return False
        return all(sum(v//3**m%3==1 for v in (i,j,k))<2 for m in range(levels))

    solids = [(i,j,k) for i in range(width) for j in range(width)
              for k in range(width) if filled(i,j,k)]
    for i,j,k in sorted(solids,key=lambda q:q[0]-q[1]+q[2]):
        faces = []
        if not filled(i,j-1,k):
            faces.append(([(i,j,k),(i+1,j,k),(i+1,j,k+1),(i,j,k+1)],209 if not j else 89))
        if not filled(i+1,j,k):
            faces.append(([(i+1,j,k),(i+1,j,k+1),(i+1,j+1,k+1),(i+1,j+1,k)],
                          58 if i==width-1 else 19))
        if not filled(i,j,k+1):
            faces.append(([(i,j,k+1),(i+1,j,k+1),(i+1,j+1,k+1),(i,j+1,k+1)],
                          128 if k==width-1 else 37))
        for vertices,gray in faces:
            pts = [p(*q) for q in vertices]
            c = gray*shade+rr(-13,16)
            face(pts,c,64,2 if length>18 else 0)
            if length<18:
                line(pts[0],pts[1],c+31,.85)
                continue
            a,b,d,e = pts
            def q(u,v):
                return mid(mid(a,b,u),mid(e,d,u),v)
            if ri(1,4)!=1:
                thickness = rr(.056,.152)
                for j1 in [0,1]:
                    for j2 in [0,1]:
                        u = mix(j1,1-j1,thickness)
                        v = mix(j2,1-j2,thickness)
                        path([q(j1,v),q(u,v),q(u,j2)],c-rr(26,64),.86)
            if ri(0,5)==0:
                # Recessed channels in the surface indicate the next iteration.
                for j1 in range(3):
                    for j2 in range(3):
                        if (j1==1)+(j2==1)!=1:
                            continue
                        poly([q((j1+s)*.267+.111,(j2+t)*.267+.111)
                              for s,t in ((0,0),(.87,0),(.87,.87),(0,.87))],
                             c-37,c+4,.71)
            if ri(0,3)==0:
                path(serrate([q(0,.1),q(.41,.36),q(.55,.84)],1.52,2),c-63,.61)


def chain(a,b,width,tone):
    delta=sub(b,a)
    ux,uy=unit(delta)
    n=max(1,round(hypot(*delta)/(width*1.33)))
    for j in range(n):
        x,y=mid(a,b,(j+.5)/n)
        w=width*(.49 if j%2 else .24)
        def p(t):
            return (x+ux*width*cos(t)-uy*w*sin(t),y+uy*width*cos(t)+ux*w*sin(t))
        path([p(k*pi/10) for k in range(21)],tone,width*.291)
        path([p(k*pi/10) for k in range(8)],tone+81,width*.078)
        line(p(pi/4),p(pi*.81),tone-12,width*.067)


def sponge():
    sky(1328,442,62,649,.3,604)
    district(lambda x:674-.32*abs(x-1129),126,31,168)
    bridge((239,713),(1806,584),19,110,.67)
    veil(clip(.24+(Y-481)/711+.11*fog),219)
    for u,v,b,c in [(304,-839,197,63),(506,-449,111,99),(624,92,84,126),
                    (1567,-216,69,94),(1651,-192,117,86),(1828,-721,218,66)]:
        spire(u,v,b,1150-v,c,2)
        if u<550 or u>1600:
            for k in range(4):
                a = (u,ri(-121,417))
                v1 = rr(975,1315)
                wire(a,(v1,ri(267,500)),rr(62,183),rr(25,84),rr(.41,2.12),8)
    for u in (491,775,1496,1731):
        chain((u,-21),(u-rr(1,12),ri(214,599)),rr(4,11),ri(31,71))
    bridge((188,692),(1714,538),17,99,.65)
    bridge((494,868),(1992,625),14,89,1.86)
    veil(clip(.08+(Y-552)/591+.16*fog)*.92,181)
    light(1134,321,-.78,1)
    # A pool of reflected light between the mason and the child.
    veil(.57*np.exp(-((X-697)/244)**2-((Y-574)/245)**2),244)
    veil(clip((Y-745)/280+.11*fog)*.8,31)
    save(0)
    layer()
    for k in range(9):
        x = rr(946,1443)
        y = rr(347,537)
        for j in range(ri(2,4)):
            xx=x+j*6
            yy=y+rr(34,178)
            line((xx,y-65),(xx,yy),ri(13,43),rr(.6,2.3))
            if ri(0,1):
                stone_cube(xx,yy,ri(4,14),0)
    stone_cube(1166,375,43.2)
    for _ in range(39):
        x,y=rr(875,1492),rr(197,746)
        if abs(x-1166)+abs(y-375)*.86>379:
            stone_cube(x,y,rr(2,12),0,rr(.4,1))
    save(1)
    layer()
    spire(156,-199,247,1327,34,2)
    spire(1991,-416,247,1516,27,2)
    for j in range(3):
        chain((132+j*61,-31),(52+j*32,950),16-j*4,17)
        chain((1758+j*64,-31),(1876+j*38,1050),8+j*3,14)
    for j in range(6):
        wire((176,ri(8,91)),(448,ri(656,816)),rr(76,277),17,rr(1.35,4.71))
    crag([(1249,1044),(1422,986),(1503,896),(1619,899),(1705,811),
          (1763,745),(1934,706),(2016,742)],25,107,1)
    promontory(822,784)
    # Piled fragments from the excavation.
    for _ in range(24):
        stone_cube(rr(129,422),rr(785,886),rr(12,58),0,rr(.26,.57))
    traveler(530,798,352,'give')
    traveler(774,790,245,'child',-1)
    stone_cube(672,550,17,1,1.18)
    save(2)




def stairs():
    sky(861,176,45,482,-.03,527)
    # The courier sees a cylindrical shaft of tiny apertures in mist.
    for i in range(4):
        bridge((-61,287+i*146),(2094,191+i*173),28-i*2,127-i*8)
    district(lambda x:816-.81*abs(x-872),114,59,157,2)
    veil(np.exp(-((X-860)/441)**2)*.71+clip(fog*.13)*.57,218)
    for n in range(11):
        r=76+n*32
        a=(860-r,219+n*48)
        b=(860+r,165+n*47)
        line(a,b,154,5+n*.4)
        for j in range(6):
            u,v=mid(a,b,(j+.5)/6)
            lozenge(u,v-4,n*.49+2,n*1.36+7,ri(102,181))
    for side in [-1,1]:
        for k in range(7):
            x = 877+side*(384+k*113)
            spire(x,-ri(80,242),ri(75,164),1482,86-k*8,2)
            for z in range(3):
                a = (x+ri(6,54),-11)
                q = ri(143,843)
                wire(a,(x-side*ri(93,267),q),rr(121,250),35,rr(.5,1.44),9)
    veil(clip(.15+(Y-471)/1041+fog*.098)*.79,182)
    light(842,166,.11,1.13)
    veil(clip((Y-745)/232+fog*.096)*.76,22)
    save(0)
    layer()
    # A spiral made of discrete cantilevered slabs, not a painted zigzag.
    def position(t,u,lift=0):
        r = 92 + 574*(t**1.37)
        width = .274*r+9
        theta = 2*pi*(.41+t*2.53)
        return (879+(r+u*width)*cos(theta),
                19+862*t**1.29 + (r+u*width)*sin(theta)*.178 + r*lift)
    n=355
    for j in range(n):
        t=j/n
        s=(j+1)/n
        f=.26+t**1.6
        a,b,c,d=position(t,-.57),position(t,.55),position(s,.55),position(s,-.57)
        aa,bb,cc,dd=position(t,-.57,.081),position(t,.55,.081),position(s,.55,.081),position(s,-.57,.081)
        gray=147-119*t+rr(-7,7)
        poly([aa,bb,cc,dd],gray-26,gray-49,1)
        poly([a,d,dd,aa],gray-14,gray-28,1)
        poly([b,c,cc,bb],gray+2,gray-28,1)
        poly([d,c,cc,dd],gray-34,gray-31,.66)
        poly([a,b,c,d],gray+39,gray-9,.8)
        line(a,b,gray+103,f*2.1)
        for k in range(7):
            u=rr(.05,.94)
            line(mid(a,b,u),mid(d,c,u),gray+rr(-6,62),.82)
        for side in [-.55,.55]:
            if j%4==0:
                line(position(t,side),position(t,side,-.136),gray-38,2.7*f)
                ellipse(*position(t,side,-.136),1.7*f,2.1*f,gray+41)
            line(position(t,side,-.129),position(s,side,-.129),gray-34,2.56*f)
        if j%21==0:
            h=position(t,.55)
            for k in range(2):
                p=add(h,(k*4,0))
                line(p,(p[0],-15),gray-21,rr(.43,1.13))
            q=(h[0],h[1]+rr(72,319))
            line(h,q,gray-9,rr(.36,1))
            lozenge(*q,3*f,15*f,gray-45,gray+30,.8)
    save(1)
    layer()
    for i,(x,r) in enumerate([(92,223),(258,141),(1673,169),(1921,313)]):
        spire(x,-371,r,1499,32+i*3,2)
    for u in (254,312,1496,1632,1749):
        chain((u,-11),(u+ri(-9,9),ri(471,991)),rr(6,17),18)
    for j in range(5):
        wire((225,-71+j*31),(1456,207+j*14),rr(57,171),21,rr(.59,2.01))
    promontory(1460,781,1)
    traveler(1458,783,268,'post',-1)
    save(2)


def ship(x,y,s,sign=1,sail=True):
    """A shallow, oared canal ferry with a hollow prow."""
    def f(u,v):
        return x+s*u,y+s*sign*v
    def mark(a,c,w):
        path([f(*v) for v in a],c,w*s)
    def planks(first,last,tones,n=22):
        loft(f,first,last,tones,n,.73,11)

    if sail:
        mark([(0,8),(-2,-291)],16,6.8)
        mark([(2,7),(1,-292)],94,1.5)
        mark([(-1,-259),(137,-226)],16,3)
        planks([(4,-251),(45,-239),(81,-236),(134,-226)],
               [(9,-44),(78,-69),(144,-31),(167,-47)],
               [25,123,51,74,156,82,51,34],45)
        for k in range(7):
            t=k/6
            mark([(mix(4,134,t),mix(-251,-226,t)),(mix(9,167,t),mix(-44,-47,t))],47,1)
        for w in [-182,-57,157,217]:
            mark([(-1,-259),(w,-6)],16,1.7)
        planks([(-4,-249),(-47,-231),(-36,-292),(-146,-262)],
               [(2,-223),(-34,-203),(-71,-273),(-179,-247)],[25,86,16],15)
    for j in range(8):
        x0=-127+j*33
        mark([(x0,-27),(x0,12)],24,6)
        mark([(x0,-24),(x0+32,-25)],35,3)
    poly([f(*p) for p in [(-243,-44),(-143,-19),(0,-12),(143,-24),
                          (213,-63),(154,27),(24,49),(-121,43)]],24)
    rails = [[(-251,-71),(-151,15),(157,9),(232,-104)],
             [(-237,-41),(-128,34),(125,22),(226,-73)],
             [(-206,-21),(-164,48),(126,43),(209,-32)],
             [(-172,14),(-97,61),(108,73),(177,12)]]
    for j in range(3):
        planks(rails[j],rails[j+1],[159-j*33,41,13,26,5],14)
    for i in range(11):
        u=-143+i*27
        mark([(u,-5),(u+19,33)],32,5)
        mark([(u+4,-5),(u+22,29)],101,1)
    for u in [-152,132]:
        mark([(u-18,15),(u+41,138)],12,6)
        mark([(u-16,16),(u+42,135)],98,1.9)
        mark([(u+33,119),(u+48,151)],31,13)
    mark([(197,-44),(229,-103),(235,-127),(245,-118),(230,-81),(194,-22)],17,5)


def tide():
    sky(1138,584,58,553,.03,602)
    district(lambda x:921-.26*abs(1141-x),119,36,176)
    bridge((-67,831),(2051,746),21,94)
    veil(clip(.12+(Y-497)/798+.18*fog)*.85,226)
    # Inverted buildings reflected into the sea on the ceiling.
    use(ImageOps.flip(page))
    district(lambda x:763-.29*abs(1110-x),74,48,137,2)
    use(ImageOps.flip(page))
    veil(np.exp(-((X-1132)/456)**2-((Y-459)/262)**2)*.69,230)
    # The underside of the dark ocean resolves into thousands of strokes.
    sea = noise((H,W), 19,91,6,.7)
    depth = 201+(17+7*clouds)*np.cos((X+27*clouds)*.02) + 36*fog + sea*7
    wave = 23 + .15*Y + 6*clouds + 24*sea + 61*np.exp(-((X-1044)/362)**2)
    veil(clip((depth-Y+32)/51),wave)
    for _ in range(1804):
        x=rr(-22,1988)
        y=rr(3,205)
        length=rr(8,144)
        bowed((x,y),(x+length,y+rr(-3,3)),(rr(-7,7),rr(-3,4)),rr(14,142),rr(.5,2))
    for j in range(4):
        ship(770+j*166,ri(167,213),rr(.121,.231),-1)
    for x,y,w in [(144,211,98),(333,427,121),(1493,506,83),(1618,384,187),(1817,453,152)]:
        spire(x,y,w,1097-y,62,2)
    veil(clip((Y-537)/456+fog*.167)*.54,178)
    cloudbank(823,154,695,478,71,191,3)
    veil(.47*np.exp(-((X-914)/465)**2-((Y-558)/206)**2),226)
    light(1023,336,.21,.49)
    # Fine mist at the foot of the torrents.
    veil(.53*clip(.44+fog*.41)*np.exp(-((Y-876)/126)**2),203)
    veil(clip((Y-833)/151)*.63,41)
    save(0)
    layer()
    ship(1069,226,.77,-1)
    for x,w,y in [(286,121,278),(474,193,341),(1344,79,258),(1609,167,401),(1773,72,222)]:
        block(x,-71,w,y+72,49,71,2,True,.47)
        for j in range(int(w*.97)):
            a=x+rr(-.45,.46)*w
            b=y+rr(-9,36)
            e=rr(541,1142)
            if e<=b:
                continue
            curve([(a,b),(a+3,b+32),(a-rr(4,51),e*.9),(a-rr(12,36),e)],
                  rr(41,192),rr(.37,1.47))
    for k in range(8):
        wire((277,41+k*12),(581,102+12*k),rr(79,281),22,rr(.79,3.83),8)
        wire((1566,91+k*18),(1937,179+14*k),rr(21,141),31,rr(.66,2.6),9)
    save(1)
    layer()
    crag([(-127,222),(169,327),(210,473),(275,517),(291,791),(394,906),(487,1126)],21,91,-1)
    crag([(999,1072),(1433,961),(1650,813),(1732,799),(1889,646),(2081,592)],19,111,1)
    ripples = noise((H,W), 18,162,5,.62)
    reflection = np.exp(-((X-1052)/409)**2)
    veil(clip((Y-746+fog*19)/156), 26 + 108*reflection + 28*ripples - .27*(Y-846))
    traveler(659,804,231,'ferry')
    line((716,569),(687,935),25,5)
    line((718,575),(689,920),144,1.7)
    ship(652,800,1.48,1,False)
    for k in range(1702):
        x=rr(-39,2031)
        y=rr(862,1108)+11*cos(.013*x)
        w=rr(4,142)
        t=rr(-5,6)
        c=rr(54,171)*exp(-max(0,y-813)/174)
        bowed((x,y),(x+w,y+t),(11,rr(-9,3)),c,rr(.73,3.1))
    save(2)




def carillon(cx, bottom, scale=1, base=0):
    """Sections of a bell viewed from below, with an elliptical hollow mouth."""
    def f(u,v):
        return (cx+u*scale,bottom+v*scale)

    def loop(w,h,gray,ink,width=1):
        ellipse(cx,bottom,w*scale,h*scale,gray+base if gray is not None else None,
                ink+base,width*scale)

    def draw(q,c,w):
        path([f(*p) for p in q],c+base,w*scale)
    # Crown and the cast-in canons. The suspension hangs above the frame.
    for k in (-2,-1,0,1,2):
        u=k*45
        ellipse(*f(u,-474),scale*31,scale*49,None,base+17,scale*16)
        ellipse(*f(u,-471),scale*30,scale*49,None,base+119,scale*2)
    for u in [-79,-36,15,72]:
        chain(f(u*.86,-834),f(u,-494),16*scale,base+22)
    for v,c,w in [(-511,17,38),(-523,115,1.8),(-501,64,6),(-493,8,6)]:
        draw([(-149,v),(144,v)],c,w)
    for k in range(-5,6):
        ellipse(*f(k*26,-513),scale*3.7,scale*3.7,base+136,base+9,scale)
    ellipse(*f(0,-424),126*scale,43*scale,base+32,base+2,3*scale)
    for t in range(20):
        v=t*.8-446
        draw([(u,v-14*sqrt(max(0,1-(u/114)**2))) for u in range(-114,116,2)],39+ri(-16,36),.96)

    def radius(v):
        return 112+48*(1-(1-v)**14)+35*v+119*v**5+23*v**21
    def point(a,v,inset=0):
        r=radius(v)
        return ((r+inset)*sin(a),-436+v*436-(.109+.105*v)*r*cos(a))
    def arc(v,c,w,t0=-pi/2,t1=pi/2):
        draw([point(mix(t0,t1,j/104),v) for j in range(105)],c,w)
    def metal(a):
        glint=exp(-((a+.67)/.263)**2)
        edge=exp(-((a-1.27)/.18)**2)
        return 26 + glint*114 + edge*78 + 32*exp(-((a+1.39)/.1)**2)+17*sin(13*a)**6

    # Back lip and clapper.
    loop(338,73,14,5,5)
    for k in range(10):
        loop(338-2*k,73-k,None,rr(36,95),1)
    loop(298,56,8,132,1.5)
    for k in range(56):
        u=k-28
        draw([(u*.71,-40),(u*.61,78)],26+rr(-16,13)+118*exp(-((u+17)/4)**2),2)
    for y1,v,w in [(47,14,9),(56,83,3)]:
        draw([(-21,y1),(21,y1)],v,w)
    for k in range(42):
        ellipse(*f(-k*.3,91-k*.24),scale*(42-k),scale*(51-k*1.19),base+16+1.66*k,base+24+k,1)
    for j in range(27):
        a=-1.41+j*.069
        draw([(37*sin(a)*cos(t*pi/40),88+48*sin(t*pi/40)) for t in range(-16,17)],rr(13,124),.85)
    # All illuminated incisions follow the flared curve of the casting.
    n=513 if scale>.5 else 140
    p=None
    for k in range(n+1):
        a=(k/n-.5)*pi
        q=[f(*point(a,j/61)) for j in range(62)]
        c=metal(a)
        if p:
            poly(p+q[::-1],base+c+rr(-9,7))
            if scale>.5:
                stroke(q,base+c+rr(-49,57),rr(.4,2.14))
        p=q
    if scale>.5:
        for _ in range(1694):
            a=rr(-1.56,1.55)
            v=rr(0,.96)
            end=min(1,v+rr(.012,.29))
            pts=[f(*point(a+.0019*sin(t*.56),mix(v,end,t/12))) for t in range(13)]
            stroke(pts,metal(a)+rr(-54,54),rr(.36,1.13))
        for _ in range(461):
            v=rr(.24,.73)
            a=rr(-1.53,1.3)
            arc(v,metal(a)+rr(-27,37),rr(.26,.98),a,a+rr(.01,.14))
    # Relief panels cast into each waist, following cylindrical perspective.
    for k in range(-8,9):
        a=k*.194
        if scale>.5:
            for v,d,t in [(.212,.034,.031),(.826,.039,.037),(.928,.029,.025)]:
                pts=[point(a-d,v),point(a,v-t),point(a+d,v),point(a,v+t),point(a-d,v)]
                poly([f(*b) for b in pts],metal(a)*.43,13,2)
                draw(pts[:3],metal(a)+71,1.7)
            if abs(k)>2:
                pts=[point(a-.031,.345),point(a,.287),point(a+.031,.345),
                     point(a+.021,.658),point(a,.703),point(a-.022,.658)]
                poly([f(*b) for b in pts],metal(a)*.4,9,2.1)
                draw(pts[:3],metal(a)+78,2.1)
                draw(pts[1:4],metal(a)+32,1.4)
                draw([point(a,.366),point(a,.635)],metal(a)+14,2)
            for j in range(4):
                u=a+j*.044
                draw([point(u,.87),point(u,.909)],metal(a)*.5,2.4)
    for v,w in [(.019,8),(.068,5),(.114,5),(.166,9),(.256,9),(.725,4),(.76,15),
                (.801,5),(.86,8),(.907,5),(.971,19),(.997,6)]:
        arc(v,7,w)
        arc(v-.004,91,1.7)
        arc(v-w*.00118,159,1.7,-1.57,-.24)
        arc(v+w*.00126,9,2.1)
    # Worn mould seams in the bronze casting.
    for v in (.403,.416,.644):
        arc(v,16,2.4)
        arc(v-.005,87,.84)
    if scale>.5:
        # The hairline fracture forks across the rim on the shaded side.
        crack=serrate([f(213,-49),f(156,-104),f(171,-121),f(128,-164),f(141,-188),
                       f(117,-206),f(101,-266)],2.2,5)
        path([add(p,(1.7,-.4)) for p in crack],143,1.42)
        path(crack,5,2.7)
        for i in (12,19,28,43):
            p=crack[i]
            path(serrate([p,add(p,(19,-12)),add(p,(24,-35))],1.53,3),13,1)


def bell():
    sky(879,411,48,598,-.1,542)
    district(lambda x:747-.391*abs(975-x),123,53,137,2)
    for x in [315,665,1335,1691]:
        spire(x,-293,109,1384,108,2)
    bridge((-21,693),(2102,744),18,93)
    veil(clip(.15+(Y-235)/741+.16*fog),218)
    for x,y,s in [(438,475,.29),(1556,357,.33),(735,528,.16),(1341,593,.12)]:
        carillon(x,y,s,52)
        for k in [-1,1]:
            line((x+56*s*k,-45),(x+56*s*k,y-s*512),77,1.7)
    veil(clip(.27+(Y-415)/756+.19*fog),213)
    for x,v in [(191,-204),(311,-454),(575,-121),(1421,-91),(1736,-175),(1877,-399)]:
        spire(x,v,ri(101,128),1314-v,61,2)
    for side in [-1,1]:
        for k in range(9):
            wire((1000+side*651,ri(-68,119)),(1000+side*86,ri(-144,166)),
                 rr(127,548),ri(31,87),rr(.47,2.1),8)
    veil(.17+clip(fog*.11)+.28*np.exp(-((Y-678)/179)**2),201)
    light(721,226,.17,.72)
    veil(clip((Y-787)/268+fog*.071)*.69,37)
    save(0)
    layer()
    carillon(1034,562,.957)
    save(1)
    layer()
    for x in [92,276,1791,1904]:
        spire(x,-312,176,1432,34,2)
    for x in [301,357,1641,1781]:
        chain((x,-83),(x+ri(-51,55),937),rr(13,22),16)
    bridge((-68,826),(2054,826),6,23,1,True)
    for j in range(104):
        x=ri(96,1913)
        if 427<x<802 or 900<x<1223:
            continue
        walker(x,803,rr(38,97),ri(9,37))
    for x,h in [(442,113),(862,113),(892,88),(953,52),(1286,125),(1393,99)]:
        walker(x,804,h,18)
    traveler(628,800,226,'idle')
    traveler(761,803,124,'listen')
    # A strip of black slate masks the road's footings.
    face([(-10,819),(2010,819),(2010,941),(-10,941)],23,55,2,False)
    line((-10,805),(2010,805),11,9)
    line((-10,810),(2010,810),118,3)
    for y,c,w in [(898,58,2),(902,4,6),(932,54,2),(937,71,1)]:
        line((0,y),(2000,y),c,w)
    for u in range(23,1991,52):
        lozenge(u,856,7,21,11,76,1.66)
    save(2)




def glove(x,y,sign,angle,s):
    """A pair of open palms, jointed in the proportions of the in-game gloves."""
    def f(u,v):
        return x+sign*s*(u*cos(angle)-v*sin(angle)),y+s*(u*sin(angle)+v*cos(angle))
    def collar(q,c,w):
        path([f(*p) for p in q],c,w*s)
    def fill(q,c,e=None,w=1):
        poly([f(*p) for p in q],c,e,w*s)
    def stud(u,v,r,b=0):
        for t,c in [(1,12),(.89,68),(.68,24),(.45,93)]:
            ellipse(*f(u,v),s*t*r,s*t*r,c+b)
        ellipse(*f(u+1.5,v-1),s*r*.24,s*r*.23,181)
    def flap(a,b,tones,n=21):
        loft(f,a,b,tones,n,.85,n*2)
    def cuff(v,h,r,b):
        def at(t,z):
            a=t*pi*.5
            d=r+z*h*.067
            return (d*sin(a),v+h*z+33*cos(a)-19*sin(a))
        def rail(z,c,w):
            collar([at(i/58-1,z) for i in range(117)],c,w)
        for j in range(143):
            t=j/71.5-1
            tone=32+57*exp(-((t-.26)/.146)**2)+18*cos(t*29)**8+rr(-6,9)
            fill([at(t,0),at(t,.999),at(t+.016,.999),at(t+.016,0)],tone*b)
            collar([at(t,.02),at(t,rr(.42,.94))],tone*b+rr(-51,37),rr(.37,1.05))
        for z,c,w in [(0,3,4),(.045,117,1.8),(.11,8,3),(.73,59,2),(.88,126,1.7),(.98,7,4)]:
            rail(z,c,w)
        for i in range(18):
            t=i/9-1
            if i%2==0:
                stud(*at(t,.45),5)
    fill([(-74,74),(-96,187),(-144,248),(-158,688),(190,632),(157,257),(89,137),
          (91,59)],21,4,3)
    for k in range(5):
        u=-151+k*53
        v=u+rr(-14,31)
        flap([(u,291),(u+41,325),(v-30,441),(v,662)],
             [(u+52,296),(u+136,311),(v+24,441),(v+96,680)],[6,43,18,8,31,5],24)
    def digit(nodes,diameter,thumb=False):
        for j,(a,b,w) in enumerate(zip(nodes,nodes[1:],diameter)):
            dx,dy=unit(sub(b,a))
            r=w*.5
            l=hypot(*sub(a,b))
            def at(t,u):
                return add(mid(a,b,t),mul((-dy,dx),r*u))
            def d(t,u):
                return f(*at(t,u))
            # Flexion ring between successive articulated segments.
            ellipse(*f(*a),r*s,r*s,22,5,3*s)
            if j==2:
                ellipse(*f(*b),r*s*.762,r*s*.762,76,5,2)
            def rail(u):
                top=.91+.22*sqrt(max(0,1-u*u)) if j<2 else .83+.28*sqrt(max(0,1-u*u))
                return [at(-.057,u*.89),at(.17,u*1.03),at(.71,u*.93),at(top,u*.799)]
            flap(rail(-1),rail(1),[8,35,71,42,87,149,107,34,19],32)
            for u in [-1,-.84,.89,1]:
                path(cubic(*(f(*p) for p in rail(u))),154 if u==.89 else 8,1.38)
            for k in range(12):
                t=rr(.18,.91)
                v=rr(-.84,-.55)
                bowed(d(t,v),d(t+rr(-.162,.072),rr(-.2,.69)),(0,rr(-7,5)),rr(6,64),rr(.64,1.39))
            for t,c,m in [(.057,4,.151),(.086,146,.023),(.167,26,.055),(.23,176,.026),(.29,9,.044)]:
                collar([at(t+.061*cos(z*pi/26),z/13) for z in range(-13,14)],c,m*w)
            if j==2:
                # Engraved oval pad with broken, curved fingerprint ridges.
                def loop(u):
                    return at(.726+.298*cos(u),.68*sin(u))
                fill([loop(k*pi/20) for k in range(40)],109,17,1.55)
                for k in range(11):
                    u=(k+1)/12
                    p=[d(.727+.298*u*cos(q*pi/23),.68*u*sin(q*pi/23)) for q in range(-16,22)]
                    stroke(p,16 if k%2 else 156,1.31)
                collar([loop(k*pi/18) for k in range(-1,7)],219,2.1)
            else:
                stud(*at(.683,-.589),r*.232)
                collar([at(.86,-.712),at(.94,0),at(.87,.71)],21,1.88)
                collar([at(.9,-.61),at(.974,0),at(.9,.61)],126,1.46)
    # The hands are at different stages of opening.
    if sign==1:
        fingers=[
            [(-91,-45),(-156,-99),(-195,-144),(-203,-185)],
            [(-56,-73),(-89,-158),(-102,-222),(-93,-266)],
            [(-10,-81),(-15,-176),(-1,-249),(24,-305)],
            [(45,-79),(74,-168),(111,-216),(151,-247)]]
        thumb=[(65,71),(122,35),(191,-9),(228,-71)]
    else:
        fingers=[
            [(-91,-45),(-146,-99),(-162,-159),(-148,-204)],
            [(-57,-75),(-82,-161),(-79,-229),(-54,-277)],
            [(-6,-81),(4,-187),(29,-252),(66,-289)],
            [(53,-83),(98,-162),(157,-212),(198,-219)]]
        thumb=[(64,71),(138,54),(201,31),(246,-28)]
    for i,nodes in enumerate(fingers):
        digit(nodes,[[48,43,37],[54,47,43],[58,53,47],[57,52,47]][i])

    # The palm is a group of curved leather gussets over flexor tendons.
    fill([(-125,-49),(-110,-74),(-64,-89),(-12,-107),(45,-104),(72,-76),
          (76,-37),(112,-7),(123,62),(91,137),(-73,144),(-111,83)],21,7,2)
    folds=[
        [(-117,-65),(-133,8),(-95,119),(-68,151)],
        [(-83,-77),(-58,-4),(-55,127),(-36,148)],
        [(-45,-86),(-51,-32),(-27,102),(-23,151)],
        [(5,-105),(-7,-12),(8,107),(13,162)],
        [(62,-93),(85,-52),(48,109),(54,150)],
        [(68,-87),(92,-12),(133,69),(76,142)]]
    for k,(a,b) in enumerate(zip(folds,folds[1:])):
        flap(a,b,[13,46,22,84,41,15],27)
    digit(thumb,[81,68,52],True)
    flap([(92,-10),(16,-5),(8,88),(41,132)],
         [(155,-1),(160,42),(116,124),(69,141)],
         [5,37,99,62,32,23,118,41,12],52)
    for k in range(25):
        q=k/24
        a=(mix(148,55,q),mix(-3,117,q))
        b=(mix(124,89,q),mix(55,127,q))
        bowed(f(*a),f(*b),(rr(-12,9),-3),rr(14,118),rr(.47,2.3))
    for k in [-1,1]:
        flap([(k*91,-42),(k*62,1),(k*66,119),(k*89,143)],
             [(k*67,-74),(k*33,7),(k*41,86),(k*67,136)],
             [6,82,29,22,117],18)
    # The leather ripples where the fingers bend. Stitches follow the thumb.
    for q in [[(-88,-38),(-45,-26),(3,-62),(59,-47)],
              [(-80,-3),(-18,-25),(-6,-23),(25,25)],
              [(-75,48),(-32,5),(0,27),(38,82)]]:
        fold=cubic(*(f(*v) for v in q),41)
        stroke(fold,7,5*s)
        stroke([add(v,(1,2*s)) for v in fold],122,1.3*s)
    rail=cubic(f(98,-7),f(40,8),f(19,32),f(55,119),44)
    for k in range(0,42,2):
        line(rail[k],rail[k+1],148,1.38*s)
    for v,h,r,b in [(94,59,102,.91),(134,54,116,1.37),(172,61,129,.81),
                    (222,89,141,.62),(288,53,149,1.27)]:
        cuff(v,h,r,b)
    for k in range(5):
        u=rr(-103,-81)
        flap([(u,110),(u-46,156),(u-122,289),(u-329,254+k*38)],
             [(u+8,134),(u-69,204),(u-104,356),(u-381,216+k*37)],
             [136,61,22,13,7,57],21)


def hands():
    sky(1000,351,50,666,0,510)
    district(lambda x:769-.439*abs(998-x),93,56,256,2)
    bridge((-68,874),(2061,681),16,71,1.3)
    veil(clip(.23+(Y-395)/566+fog*.18),187)
    for u in (137,314,468,1593,1731,1933):
        spire(u,ri(-670,148),ri(126,211),1751,65,2)
        for k in range(4):
            wire((u,ri(0,171)),(1000,ri(491,691)),ri(81,321),31,rr(.46,1.57),12)
    veil(.64*np.exp(-((X-1000)/523)**2)*clip(.89+fog*.16),228)
    # A sun in negative. Clouds and thin rays rotate about an empty center.
    d=np.hypot(X-1000,Y-362)
    a=np.arctan2(Y-362,X-1000)
    burst=.78+.062*np.cos(a*124)+.03*np.cos(a*272)+.052*np.cos(a*37)
    veil(clip((636-d)/410)*burst,252)
    for _ in range(1837):
        t=rr(-pi,pi)
        u=rr(176,419)
        v=u+rr(9,321)*(.7+.3*cos(5*t))
        l=rr(.48,1.53)
        gray=rr(37,210)
        bowed((1000+u*cos(t),362+u*sin(t)),(1000+v*cos(t),362+v*sin(t)),(0,0),gray,l)
    veil(clip((547-d)/334+fog*.068)*.80,251)
    for j in range(285):
        u=rr(-pi,pi)
        r=rr(207,399)
        v=rr(-.26,.26)
        path([(1000+r*cos(u+t*v/14),362+r*sin(u+t*v/14)) for t in range(15)],
             rr(49,216),rr(.42,1.32))
    # The dark centre stays empty, with only a thin rim of light.
    ellipse(1000,362,164,164,9,246,3)
    veil(clip((Y-662)/294+fog*.08)*.84,15)
    save(0)
    layer()
    glove(558,645,1,.297,1.26)
    save(1)
    layer()
    glove(1442,637,-1,.153,1.32)
    save(2)



def render(n):
    prepare(n)
    [city,sponge,stairs,tide,bell,hands][n]()
    composite = Image.open(OUT/f'plate-{n}-0.webp').convert('RGBA')
    for k in (1,2):
        composite.alpha_composite(Image.open(OUT/f'plate-{n}-{k}.webp').convert('RGBA'))
    composite = composite.convert('L')
    composite.save(PROOFS/f'print{n}.png')
    composite.resize((1400,700),LANCZOS).save(PROOFS/f'check{n}.png')


if __name__=='__main__':
    todo = [int(v) for v in sys.argv[1:] if not v.startswith('-')] or list(range(6))
    for source in SCANS:
        scan_path(source)
    PROOFS.mkdir(parents=True,exist_ok=True)
    OUT.mkdir(parents=True,exist_ok=True)
    if len(todo)==1:
        render(todo[0])
    else:
        with ProcessPoolExecutor(min(3,len(todo))) as workers:
            list(workers.map(render,todo))

