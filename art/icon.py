"""Engrave the eclipse eye. Build the vector favicon and optical-size Windows
icons from one set of contours with Pillow, including separate 16 and 24 px cuts.
"""
from math import cos, sin, pi, tau
from pathlib import Path
from PIL import Image, ImageDraw

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
SIZES = (16, 24, 32, 48, 64, 96, 128, 256)
BLACK = '#07121c'
BLUE = '#203b4f'
DEEP = '#0e2234'
STEEL = '#6e95ad'
COPPER = '#bd8865'
PALE = '#dfc1a0'
ICE = '#a8c8d6'
SILVER = '#e4eee9'
WHITE = '#fff9e8'


class Engraving:
    """Draw on a 256-unit plate. Only the largest cut is emitted to SVG."""
    def __init__(self, size):
        self.size = size
        self.scale = 4
        self.canvas = Image.new('RGBA', (256 * self.scale,) * 2)
        self.ink = ImageDraw.Draw(self.canvas)
        self.vector = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">',
                       '<title>Lacuna</title>']

    def points(self, pts):
        return [(round(x * self.scale), round(y * self.scale)) for x, y in pts]

    def rounded(self, p, r, fill):
        w = 256 - 2 * p
        self.ink.rounded_rectangle(self.points([(p, p), (256-p, 256-p)]), r*self.scale, fill)
        self.vector.append(f'<rect x="{p}" y="{p}" width="{w}" height="{w}" rx="{r}" fill="{fill}"/>')

    def circle(self, r, fill, x=128, y=128):
        self.ink.ellipse(self.points([(x-r, y-r), (x+r, y+r)]), fill)
        self.vector.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" fill="{fill}"/>')

    def stroke(self, pts, fill, width):
        self.ink.line(self.points(pts), fill, max(1, round(width*self.scale)), joint='curve')
        path = ' '.join(f'{x:.2f},{y:.2f}' for x, y in pts)
        self.vector.append(f'<polyline points="{path}" fill="none" stroke="{fill}" stroke-width="{width}" stroke-linejoin="round"/>')

    def polygon(self, pts, fill):
        self.ink.polygon(self.points(pts), fill)
        path = ' '.join(f'{x:.2f},{y:.2f}' for x, y in pts)
        self.vector.append(f'<polygon points="{path}" fill="{fill}"/>')

    def star(self, x, y, w, h, pinch, fill):
        self.polygon([(x, y-h), (x+pinch, y-pinch), (x+w, y), (x+pinch, y+pinch),
                      (x, y+h), (x-pinch, y+pinch), (x-w, y), (x-pinch, y-pinch)], fill)

    def lid(self, sx, sy, h, color):
        # Cosine shoulders keep the canthi sharp even at small optical sizes.
        pts = [(128+sx*f, 128+h*sin(pi*(f+1)/2)**.85*sy) for f in (i/24 for i in range(-24, 25))]
        self.polygon(pts, color)

    def render(self):
        tiny = self.size < 32
        medium = self.size >= 48
        fine = self.size >= 96
        # Dark-blue polished edge, unlit centre, warm fine inner keyline.
        self.rounded(2, 48, STEEL if tiny else COPPER)
        self.rounded(7 if tiny else 6, 43, BLACK)
        if medium:
            self.rounded(10, 40, BLUE)
            self.rounded(12, 38, BLACK)
        self.circle(98 if tiny else 96, PALE)
        self.circle(84 if tiny else 89, DEEP)
        if medium:
            self.circle(83, STEEL)
            self.circle(81, BLACK)
        if fine:
            for n in range(96):
                a = n*tau/96
                p, q = (85, 99) if n%4 == 0 else (89, 93)
                self.stroke([(128+r*cos(a), 128+r*sin(a)) for r in (p, q)],
                            SILVER if n%4 == 0 else BLACK, 1.66 if n%4 == 0 else 1.12)
        if medium:
            for n in range(32):
                a = n*tau/32
                if abs(sin(a)) < .66:
                    continue
                p, q = (65, 78) if n%2 == 0 else (71, 78)
                self.stroke([(128+r*cos(a), 128+r*sin(a)) for r in (p, q)],
                            ICE if n%2 == 0 else COPPER, 2.8 if n%2 == 0 else 1.7)
        # Pair of four-point stars are aligned with the heavy pupil.
        for side in (-1, 1):
            self.star(128, 128+side*91, 18, 30 if tiny else 26, 4.5, SILVER)
            if fine:
                self.star(128, 128+side*91, 8, 15, 2.4, COPPER)
            for m in (-1, 1):
                if medium:
                    self.star(128+side*86, 128+m*86, 6.5, 9, 2, PALE)
        # Three flight feathers on each side, reduced to two at 16 pixels.
        for s in (-1, 1):
            def wing(coords, fill):
                self.polygon([(128+s*x, 128+y) for x, y in coords], fill)

            wing([(38,-25),(69,-50),(116,-72),(100,-22),
                  (110,9),(78,53),(48,23)], BLACK)
            wing([(39,-28),(72,-44),(112,-63),(99,-41),(76,-27),(57,-24)], SILVER)
            wing([(67,-20),(107,-35),(97,-17),(85,-10)], ICE)
            if not tiny:
                wing([(54,34),(106,13),(94,31),(72,41),(59,42)], ICE)
                wing([(66,46),(97,36),(82,49),(57,54)], STEEL)
            if fine:
                for j in range(7):
                    x, y = 67+j*4, -41-j*2
                    self.stroke([(128+s*x,128+y),(128+s*(x+7),128+y+8)], BLUE, 1.04)
        for s in (-1, 1):
            self.lid(111, s, 57 if not tiny else 64, BLACK)
            self.lid(103, s, 51 if not tiny else 58, SILVER if s < 0 or tiny else ICE)
        if medium:
            for n in (-1, 1):
                for i in range(6):
                    x = n*(57+i*6)
                    y = 14.5*(1-i/6)
                    self.stroke([(128+x-2*n,128-y*1.39),(128+x+2*n,128+y)], STEEL, 1.68)
        # A copper iris set inside a silver eye. The highlight has enough
        # negative space around it to survive the Windows notification tray.
        self.circle(50 if tiny else 46, BLACK)
        self.circle(40 if tiny else 39, COPPER)
        if medium:
            self.circle(35, BLUE)
            if fine:
                for n in range(44):
                    a = n*tau/44
                    self.stroke([(128+r*cos(a),128+r*sin(a)) for r in (25,34)],
                                SILVER if n%3 == 0 else ICE, 1.44)
        self.circle(32 if tiny else 26, BLACK)
        self.star(128, 128, 22 if tiny else 15, 31 if tiny else 23, 8.5 if tiny else 5.5, WHITE)
        if fine:
            self.circle(3.2, WHITE, 112, 114)
            self.circle(1.9, PALE, 145, 140)
        self.vector.append('</svg>')
        return self.canvas.resize((self.size, self.size), Image.Resampling.LANCZOS)


def main():
    cuts = []
    for dimension in SIZES:
        plate = Engraving(dimension)
        cuts.append(plate.render())
    cuts[-1].save(ASSETS/'lacuna.ico', append_images=cuts[:-1], sizes=[im.size for im in cuts])
    (ASSETS/'icon.svg').write_text('\n'.join(plate.vector)+'\n', encoding='utf8')


if __name__ == '__main__':
    main()
