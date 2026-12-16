"""Toned, cross-hatched impressions for the three movable plates."""
from pathlib import Path
from urllib.request import urlretrieve
import numpy as np
from PIL import Image, ImageOps, ImageFilter

root = Path(__file__).resolve().parents[1]
for index, name in enumerate(['01-002', '13-55', '28-80']):
    path = root / '.tools/prints' / (name + '.jpg')
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        urlretrieve('https://www.gutenberg.org/files/8800/8800-h/images/' + path.name, path)
    ink = ImageOps.autocontrast(Image.open(path).convert('L'), cutoff=(1, 2))
    if index == 0:
        ink = ink.crop((6, 7, ink.width - 6, ink.height - 89))
    ink = ImageOps.fit(ink, (924, 1320), method=Image.Resampling.LANCZOS,
                       centering=(.53, .64)).filter(ImageFilter.UnsharpMask(2, 140))
    h, w = ink.height, ink.width
    y, x = np.mgrid[0:h, 0:w]
    tone = np.asarray(ink).astype('f') / 255
    wave = 4 * np.sin(x * .009 + y * .0017) + 3 * np.sin(.014 * y + x * .012)
    a = np.sin(1.42 * (y + x * .29 + wave))
    b = np.sin(1.69 * (x - y * .61 + wave))
    noise = np.random.default_rng(index).normal(0, .02, (h, w))
    cuts = (.44 * (tone > .57 + .36 * a) + .40 * (tone > .32 + .27 * b))
    tone = np.clip(.69 * tone + .349 * cuts + noise, 0, 1)
    rgb = [28, 25, 22] + tone[..., None] * [218, 207, 179]
    Image.fromarray(rgb.astype('uint8')).save(root / 'assets' / f'ink-canto{index}.webp', quality=86)
