"""Print the 18 archival leaves and the six night scenes of Lacuna.

    python art/nocturnes.py [--proof] [0 1 ... 23]

The index on the command line is the leaf number, starting at zero. In the
player they follow the six plates with moving separations (art/plates.py).
"""
from importlib import import_module
from math import cos, sin, sqrt
import sys

import numpy as np
from PIL import Image

import plates as p


def star(x, y, size, c=252):
    """A cut through the black followed by two transverse hairlines."""
    p.ellipse(x, y, size, size, c)
    if size > 1.6:
        for length, width, a in [(6, .31, 0), (10, .27, 1.571),
                                 (2.7, .15, .78), (3.7, .18, 2.35)]:
            dx, dy = size*cos(a), size*sin(a)
            p.poly([(x-length*dx, y-length*dy), (x-width*dy, y+width*dx),
                    (x+length*dx, y+length*dy), (x+width*dy, y-width*dx)], c)


def night(x=1000, y=550, light=145, spread=500, base=16, stars=2300):
    p.layer(0)
    d = np.hypot(p.X-x, p.Y-y)
    axis = p.Y-452+.41*(p.X-1000)+42*p.clouds
    mist = np.exp(-(axis/184)**2)
    light_field = light*np.exp(-(d/spread)**1.52)
    vapour = p.fog*.34+p.clouds*.59
    val = base + light_field + (5+light_field*.06)*vapour
    val += mist*(17+18*abs(vapour)+9*p.fog) + 8*np.exp(-(axis/27)**2)
    p.page.paste(p.field(val).resize(p.PAPER, p.CUBIC), (0, 0))
    for j in range(stars):
        u = p.rr(0, 2000)
        v = p.rnd.gauss(452-.41*(u-1000), 122) if j%3 == 1 else p.rr(0, 1000)
        r = .28 + 1.59*p.rr(0, 1)**6
        if j % 147 == 0:
            r = p.rr(2.3, 4.7)
        star(u, v, r, p.rr(127, 256) if r < 1.4 else 248)


def moon(x, y, r, phase=-.35, angle=-.6, dark=21, light=228):
    """Spherical terminator with crater rims struck on the sunward side."""
    n = max(32, min(2048, round(2*r*p.S)))
    t = (np.arange(n, dtype='f')+.5)*(2/n)-1
    X, Y = t[None, :], t[:, None]
    z = np.sqrt(p.clip(1-X*X-Y*Y))
    a, b = cos(angle), sin(angle)
    relief = p.noise((n, n), 9, 11, 6, .68)
    slope = p.noise((n, n), 36, 39, 5, .82)
    for k in range(int(min(650, r*1.7+35))):
        u, v = p.rr(-.98, .98), p.rr(-.98, .98)
        if u*u+v*v > .97:
            continue
        radius = .005+.096*p.rr(0, 1)**4
        i, j = round((1+u)*n/2), round((1+v)*n/2)
        m = int(radius*n*.73)+1
        box = (slice(max(0, j-m), j+m), slice(max(0, i-m), i+m))
        dx, dy = (X[:, box[1]]-u)/radius, (Y[box[0], :]-v)/radius
        rho = np.hypot(dx, dy)
        rim = np.exp(-((rho-1)*7)**2)
        slope[box] += (a*dx+b*dy)*(5*rim-4*np.exp(-((rho-.77)*4)**2))
        relief[box] += rim*.64 - .7*p.clip((.91-rho)*4)
    incidence = sqrt(max(0, 1-phase**2))*(a*X+b*Y)+phase*z
    sun = p.clip(incidence+.064*relief+.045*slope)**.48
    value = dark + 6*relief + 3*slope + 23*(1-z)**3
    value += sun*(light-dark+relief*18+slope*13)
    size = (round(2*r*p.S),)*2
    mask = p.field(p.clip(z*50)*255).resize(size, p.LANCZOS)
    p.page.paste(p.field(value).resize(size, p.LANCZOS), p.pt((x-r, y-r)), mask)
    p.ellipse(x, y, r, r, None, light*.78, 1.12)


def render(i):
    if not 0 <= i < 24:
        raise ValueError('Leaf index must be in 0..23')
    module = ('thresholds', 'interiors', 'echoes', 'firmament')[i//6]
    p.prepare(6+i)
    import_module(module).draw(i)
    if p.page.getchannel('A').getextrema()[0] != 255:
        raise ValueError(f'Unprinted area on leaf {i}')
    result = p.bite(0)
    dest = p.OUT / f'plate-{i+6}-0.webp'
    result.save(dest, quality=80, method=4)
    with Image.open(dest) as print_:
        proof = print_.convert('L').resize((1280, 640), Image.Resampling.LANCZOS)
        proof.save(p.PROOFS / f'leaf-{i}.png')
    print(f'{i:2d}   {dest.name}   {dest.stat().st_size//1024} KiB', flush=True)


if __name__ == '__main__':
    p.PROOFS.mkdir(parents=True, exist_ok=True)
    p.OUT.mkdir(parents=True, exist_ok=True)
    indices = [int(i) for i in sys.argv[1:] if not i.startswith('-')] or range(24)
    for index in indices:
        render(index)
