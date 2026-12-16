"""Periodic linear masks for the tower. R clouding, G calcite seams, B growth bands."""
from pathlib import Path
import numpy as np
from PIL import Image

N = 1024
rng = np.random.default_rng(8817)
y, x = np.mgrid[0:N, 0:N] / N
tau = 2 * np.pi


def field(width, height):
    """Cubic interpolation across a wrapped lattice, sampled at texel centres."""
    a = rng.normal(size=(height, width))
    f = Image.fromarray(a.astype('float32'))
    sample = Image.fromarray(np.tile(np.array(f), (3, 3)))
    return np.asarray(sample.resize((N, N), Image.Resampling.BICUBIC,
                                    box=(width, height, width * 2, height * 2)))


def plume(size):
    return sum(field(size * 2**j, size * 2**j) * .49**j for j in range(6))


wind = plume(4)
smoke = plume(7)
cloud = .5 + .116 * wind + .084 * smoke + .012 * field(301, 301)
main = np.sin(tau * (x - y + .16 * wind + .056 * smoke))
branch = np.sin(tau * (x + 2 * y + .21 * smoke + .082 * wind))
thread = np.exp(-14 * abs(main)) * .82 + .31 * np.exp(-5 * abs(branch))
thread *= np.clip(.69 + .25 * plume(6), .15, 1.)
layer = y * 6 + x * 2 + .17 * wind + .033 * field(7, 89)
bands = .5 + .17 * np.sin(tau * layer) + .10 * np.sin(tau * layer * 4) + .075 * field(23, 272)
data = np.stack((cloud, thread, bands), -1)
path = Path(__file__).resolve().parents[1] / 'assets' / 'alabaster.webp'
Image.fromarray(np.uint8(np.clip(data, 0, 1) * 255 + .5)).save(path, lossless=True)
print(path.name, path.stat().st_size, 'bytes')
