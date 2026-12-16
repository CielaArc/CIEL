"""Create deterministic, verified CIEL release archives from already built files."""
import argparse
import hashlib
import os
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED, ZIP_STORED

import manual

ROOT = manual.ROOT
WIN = '隙城-CIEL-Windows.zip'
SRC = '隙城-CIEL-源码.zip'
PHOTOS = '预览/隙城-实景图集.zip'
PRINTS = ['预览/隙城-' + name + '.jpg' for name in ('图览', '操作界面', '铜版图录')]
STUDIES = ['预览/隙城-' + name + '.jpg' for name in ('行旅图解', '行旅者', '余梦')]
HASHES = 'SHA256SUMS.txt'
TOOLS = {'art': ('.py',), 'assets': ('.ico', '.png', '.webp', '.svg', '.woff2', '.mask'),
         'src': ('.hpp', '.cpp', '.js', '.css', '.html', '.vert', '.frag', '.glsl'),
         'tools': ('.cjs', '.py', '.json'), 'native': ('.rc', '.cpp', '.h', '.manifest'),
         'tests': ('.cjs', '.steps')}
DOCS = ['README.md', manual.NAME, 'CIEL.md', 'CIEL.html']
APP = ['Lacuna.exe', 'WebView2Loader.dll']
# Distribute the assets and code, never the build caches, user data or browser profiles.
SKIP = {'__pycache__', 'out', 'node_modules', 'build', 'shots'}
STAMP = (2026, 12, 15, 0, 0, 0)


def files(folder, suffixes):
    start = ROOT / folder
    for f in sorted(start.rglob('*')):
        parts = f.relative_to(ROOT).parts
        if any(p in SKIP or p.startswith('.') for p in parts):
            continue
        if f.is_file() and f.suffix in suffixes:
            if f.resolve() != f.absolute():
                raise ValueError('Unexpected link ' + str(f))
            yield f.relative_to(ROOT).as_posix()


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def verify(file, entries):
    with ZipFile(file) as z:
        if sorted(entries) != sorted(z.namelist()):
            raise ValueError('Bad file list: ' + file.name)
        failed = z.testzip()
        if failed:
            raise ValueError('CRC mismatch: ' + failed)
        for item in entries:
            with z.open(item) as src:
                if hashlib.file_digest(src, 'sha256').hexdigest() != digest(ROOT / item):
                    raise ValueError('Hash mismatch: ' + item)


def archive(name, entries):
    if len(set(n.casefold() for n in entries)) != len(entries):
        raise ValueError('Duplicate zip member')
    dest = ROOT / name
    dest.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=dest.parent, prefix='.cielfiles-') as tmp:
        file = Path(tmp) / dest.name
        with ZipFile(file, 'w') as z:
            for entry in entries:
                f = ROOT / entry
                if not f.is_file() or f.resolve() != f.absolute() or f.stat().st_size == 0:
                    raise ValueError('Invalid or missing input ' + entry)
                store = f.suffix in {'.woff2', '.jpg', '.png', '.ico', '.webp'}
                info = ZipInfo(entry, STAMP)
                info.create_system = 0
                info.external_attr = 0x20
                z.writestr(info, f.read_bytes(), ZIP_STORED if store else ZIP_DEFLATED, compresslevel=6)
        verify(file, entries)
        os.replace(file, dest)
    print(f'{len(entries):3d} files, {dest.stat().st_size / 1048576:6.2f} MiB, verified {name}')


def main():
    if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(errors='backslashreplace')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--photos', action='store_true', help='Package the optional photo portfolio too')
    args = parser.parse_args()
    manual.generate()
    docs = DOCS + list(files('licenses', ('.md', '.txt')))
    sources = [item for k, v in TOOLS.items() for item in files(k, v)]
    required = APP + ['build/world.wasm', 'index.html']
    if not all((ROOT / name).is_file() for name in required):
        raise SystemExit('Build the game first with tools/build.py and tools/windows.py.')
    if len(list((ROOT / 'assets').glob('plate-*-*.webp'))) != 76:
        raise SystemExit('Expected 76 plate layers')
    viewer = '预览/隙城-巡界者图鉴.html'
    extras = [viewer] if (ROOT / viewer).is_file() else []
    spire = '预览/象牙巨塔/'
    extras.extend(spire + name + '.jpg' for name in ('云上无顶', '八重试炼')
                  if (ROOT / (spire + name + '.jpg')).is_file())
    archive(WIN, APP + docs + extras)
    archive(SRC, docs + ['.gitignore', 'build/world.wasm'] + sources)
    release = [WIN, SRC, *APP, 'index.html', *docs, *extras]
    release.extend(n for n in files(spire, ('.jpg', '.mp4')) if n not in extras)
    release.extend(n for n in ('预览/隙城-冷凝总览.jpg', '预览/隙城-司辰者实战.mp4', '预览/隙城-行旅实录.mp4',
                               '预览/隙城-余梦原幅.zip', '预览/隙城-铜版原幅.zip')
                   if (ROOT / n).is_file())
    if args.photos:
        shots = list(files('预览/实景', ('.jpg',)))
        if len(shots) != 20:
            raise SystemExit('Expected 20 views. Run tools/verify.py --views first.')
        prints = PRINTS + [n for n in STUDIES if (ROOT / n).is_file()]
        archive(PHOTOS, prints + shots + [n for n in docs if n.startswith('licenses/')])
        release.extend([PHOTOS, *prints])
        report = '预览/隙城-运行实测.md'
        if (ROOT / report).is_file() and digest(ROOT / 'index.html') in (ROOT / report).read_text(encoding='utf8'):
            release.append(report)
    (ROOT / HASHES).write_text(''.join(f'{digest(ROOT / name)}  {name}\n' for name in release),
                               encoding='utf8', newline='\n')
    print(HASHES)


if __name__ == '__main__':
    main()
