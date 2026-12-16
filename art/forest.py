"""CIEL leaf atlas. RGB encodes lightness, fold and warmth, A is coverage.

The four tiles are read in the same order by the grove shader, shadow pass
and the 256px proxy used by the world's surface queries. Paint each tile in
isolation to prevent neighbouring silhouettes from bleeding into the mip chain.
"""
import math as m
from pathlib import Path
import random
from PIL import Image, ImageDraw

rand = random.Random(677)
u = rand.uniform
A = 1024
SS = 2
atlas = Image.new('RGBA', (2*A, 2*A))


def xy(p):
    return (round(p[0]*SS), round(p[1]*SS))


def to(p, a, t):
    return (p[0]+t*m.cos(a), p[1]+t*m.sin(a))


def ink(v, g, b):
    return tuple(int(max(0, min(255, a))) for a in (v, g, b))+(255,)


def line(p, q, v, w=1, g=99, b=112):
    pen.line((xy(p), xy(q)), ink(v, g, b), max(1, round(w*SS)))


def leaf(p, a, length, width, value, style='blade'):
    warm = u(39, 219)
    bend = u(-.159, .159)
    def mid(t):
        return to(to(p, a, length*t), a+m.pi/2, bend*length*m.sin(m.pi*t))

    def edge(t):
        s = max(0., m.sin(m.pi*t))
        if style == 'ivy':
            return s**.46*(1.44-.98*t)*(.97+.195*m.sin(14*t))
        if style == 'petal':
            return s**.48*(.53+.9*t)
        return s**.79*(1.13-.24*t)

    fold = u(-1, 1)
    n = 18 if length > 45 else 10
    axis = [mid(i/n) for i in range(n+1)]
    for side in [-1, 1]:
        rim = []
        for i, o in enumerate(axis):
            w = width*edge(i/n)*(1 if i%2 else .9)
            rim.append(to(o, a+side*1.56, w))
        bright = value*(.91+side*fold*.181)
        g = 131+fold*21+side*57
        pen.polygon([xy(v) for v in rim+axis[::-1]], ink(bright, g, warm+side*26))
        if length > 44 and style != 'petal':
            for i in range(4, n, 3):
                line(axis[i-3], rim[i], bright+24, .67, g+23, warm+13)
    for i in range(1, n+1):
        line(axis[i-1], axis[i], value+29, max(.62, width*.099), 208, warm+23)


def branch(p, angle, length, width, depth):
    # Sparse side sprays grow from points on a continuous tapered bough.
    curve = u(-.35, .35)
    prev = p
    for j in range(1, 6):
        a = angle+curve*j*.2
        q = to(prev, a, length*.2)
        if not (53 < q[0] < 971 and 53 < q[1] < 971):
            break
        line(prev, q, u(43, 71), width*(1-.078*j))
        if depth and j in (2, 4):
            sign = -1 if j == 2 else 1
            branch(q, a+sign*u(.42, 1.03), length*u(.52, .84), width*.59, depth-1)
        if depth < 2 and j in (2, 4, 5):
            for sign in (-1, 1):
                theta = a+sign*u(.45, 1.32)
                base = to(q, theta, u(1, 7))
                line(q, base, 70, 1.7)
                size = u(25, 49)
                leaf(base, theta, size, size*u(.185, .315), u(112, 242))
        prev = q
    if depth:
        branch(prev, angle+curve, length*.68, width*.57, depth-1)
    else:
        leaf(prev, angle+curve, 42, 11, u(149, 228))


def crown():
    # Keep sky gaps between neighbouring twigs when the two fans overlap.
    for j in range(7):
        angle = m.tau*j/7+u(-.26, .26)
        branch((512, 512), angle, u(142, 238), u(10, 17), 3)
    for j in range(3):
        branch((512, 512), m.tau*j/3, u(72, 126), 8, 2)


def vine():
    for j in range(8):
        x = 159+j*98+u(-35, 36)
        phase = u(-2, 2)
        prev = (x, 16)
        for k in range(1, rand.randint(13, 26)):
            q = (x+43*m.sin(k*.49+phase), k*38)
            line(prev, q, 73, 5.6-.12*k)
            for side in (-1, 1):
                a = 1.57+side*u(.63, 1.63)
                end = to(prev, a, u(18, 46))
                line(prev, end, 104, 2.3)
                length = u(45, 84)
                leaf(end, a*.74+.41, length, length*.429, u(125, 234), 'ivy')
            prev = q


def blossoms():
    for j in range(8):
        p = (u(353, 676), 1007)
        a = (u(124, 891), u(78, 654))
        prev = p
        for k in range(1, 19):
            t = k/18
            q = (p[0]*(1-t)+t*a[0]+m.sin(t*m.pi)*54, p[1]*(1-t)+t*a[1])
            line(prev, q, 83, 6-3*t)
            if k < 14 and k%3 == 0:
                leaf(q, u(-2.97, -.23), u(54, 131), u(9, 21), u(64, 109))
            prev = q
        for k in range(8):
            leaf(a, k*m.tau/8+.23*j, u(31, 43), u(12, 17), u(221, 255), 'petal')
        x,y = a
        pen.ellipse((xy((x-9,y-9)), xy((x+9,y+9))), ink(161, 119, 205))


def fern():
    for j in [0, 9, 2, 6, 4, 1, 8, 3, 7, 5, 10]:
        edge = (j-5)*.2
        x0, y0 = 512+u(-47, 47), u(938, 984)
        rise = u(.76, 1.07)*(1-abs(edge)*.39)
        def frond(t):
            return (x0+edge*403*t+28*m.sin(3*t), y0-rise*(1343*t-(511+abs(edge)*356)*t*t))
        for i in range(1, 34):
            t = i/34
            x, y = frond(t)
            x2, y2 = frond(t+.02)
            along = m.atan2(y2-y, x2-x)
            line(frond(t-1/34), (x,y), u(109, 153), 7-5*t)
            distance = (12+111*(1-t)**.86)*u(.84, 1.18)
            for side in (-1, 1):
                c = u(114, 199)+19*side
                leaf((x,y), along+side*u(.73, 1.14), distance, min(13, distance*u(.11, .154)), c)


for index, draw in enumerate([crown, vine, blossoms, fern]):
    tile = Image.new('RGBA', (A*SS, A*SS), (103, 113, 108, 0))
    pen = ImageDraw.Draw(tile)
    draw()
    tile = tile.resize((A, A), Image.Resampling.LANCZOS)
    # Reserve a transparent gutter on all four sides.
    atlas.paste(tile.crop((6, 6, A-6, A-6)), (index%2*A+6, index//2*A+6))

atlas.save(Path(__file__).resolve().parents[1]/'assets/grove.webp', quality=88, method=6)
