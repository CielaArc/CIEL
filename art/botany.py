"""Offline textures for the grove. Run with numpy, scipy and Pillow.

python art/botany.py                  # seamless bark and moss
python art/botany.py --finishes DIR   # also pack three CIEL Materials bakes
"""
from pathlib import Path
import argparse
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

ASSETS = Path(__file__).resolve().parents[1] / 'assets'


def smooth(a, b, x):
    f = np.clip((x-a)/(b-a), 0, 1)
    return f*f*(3-2*f)


def rind():
    """A seamless cylinder wrap. R relief, G lichen rosettes, B moss cover."""
    rng = np.random.default_rng(71276)
    n = 1024
    y, x = np.indices((n, n), dtype='f') / n

    def band(u, v, width, height):
        grid = rng.standard_normal((height, width), dtype='f')
        data = map_coordinates(grid, [v*height, u*width], order=3, mode='grid-wrap')
        return (data-data.mean())/data.std()

    def noise(w, h, layers, gain=.63):
        data = np.zeros((n, n), dtype='f')
        for i in range(layers):
            data += gain**i*band(x, y, w << i, h << i)
        return (data-data.mean())/data.std()

    damp = noise(7, 6, 7)
    fleck = noise(37, 46, 6, .80)
    dust = rng.standard_normal((n, n), dtype='f')
    # Flat plates of different widths are separated by meandering furrows.
    x += .017*noise(5, 3, 6, .48)+.0025*noise(43, 17, 5, .58)
    y += .019*noise(8, 9, 5, .50)
    for _ in range(6):
        dx = (x-rng.random()+.5) % 1-.5
        dy = (y-rng.random()+.5) % 1-.5
        r = np.hypot(dx, .47*dy)
        x += dx*.72*np.exp(-(r/.032)**2)
    plate = noise(24, 5, 5, .53)
    fibre = noise(139, 13, 4, .72)
    detritus = noise(48, 43, 5, .76)
    # Branching fissures. Vary the erosion along and across the grain.
    crease = np.abs(plate+.063*fibre)
    deep = smooth(.33, .014, crease)
    fissure = smooth(.19, .02, abs(noise(53, 8, 4, .54)))*smooth(-1.1, .94, detritus)
    chip = smooth(.81, 1.33, detritus+.31*fibre)*smooth(-.6, .29, plate)
    lip = np.exp(-((crease-.41)/.124)**2)
    height = (.59+.069*fibre+.035*fleck+.035*dust+.069*np.tanh(plate*1.6)
              -.335*deep-.226*fissure+.053*lip-.126*chip)
    colony = .75*damp+.44*noise(14, 15, 5)+.34*fleck+.083*dust
    crust = smooth(1., 1.23, colony)
    crust *= .59+.37*np.exp(-((colony-1.24)/.19)**2)+.11*fleck-.12*deep
    cushion = smooth(.21, 1.29, -.86*damp+.41*detritus+.31*fleck-.23*deep)
    cushion = np.clip(cushion*(.89+.11*dust), 0, 1)
    height += .107*crust + cushion*(.146+.061*dust)
    relief = .71*height+.29*gaussian_filter(height, .84, mode='wrap')
    return np.stack([relief, crust, cushion], axis=-1)


def pack_finishes(source):
    """Retain short-range detail without changing the old world-scale masks."""
    channels = []
    for name in ('concrete', 'steel', 'leather'):
        a = np.array(Image.open(source/name/'height.png'), dtype='f')/65535.
        if a.shape != (1024, 1024):
            raise ValueError('Expected a 1024 px material bake')
        detail = a-gaussian_filter(a, 14, mode='wrap')
        if name == 'steel':
            rust = np.asarray(Image.open(source/'steel/corrosion.webp'), dtype='f')[..., 1]/255
            detail += .12*(rust-.24)
        channels.append(.5+detail*1.58)
    return np.stack(channels, axis=-1)


def write(name, a):
    target = ASSETS/(name+'.webp')
    rgb = (np.clip(a, 0, 1)*255+.5).astype('uint8')
    Image.fromarray(rgb).save(target, lossless=True, method=5)
    decoded = np.asarray(Image.open(target), dtype='f')
    assert np.array_equal(rgb, decoded)
    print(name, target.stat().st_size, 'bytes', 'seam/step',
          [np.round(abs(v[0]-v[-1]).mean(0)/abs(np.diff(v, axis=0)).mean((0, 1)), 2)
           for v in (decoded, decoded.swapaxes(0, 1))])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--finishes', type=Path)
    args = parser.parse_args()
    write('rind', rind())
    if args.finishes:
        write('finish', pack_finishes(args.finishes))
