"""Repeatable CIEL checks. Each browser process gets a temporary, offline profile."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[1]
LOG = ROOT / 'build/results'
SIMULATIONS = 'simulation encounter pelagic slime sigils models damage progression stairs architecture placement peaks seams stress sea botany rail ribbon journey ascent canticle'.split()
DESKTOP = 'walk guide encounter reef gel vault peaks seams sigils break cinema ending world archive fallback gallery sea house ribbon rail ascent canticle tower-return'.split()
SIZES = '844x390 390x844 760x360 375x812 412x915 1280x720 667x375'.split()


def check(label, *argv, **env):
    ctx = os.environ.copy()
    for key in ('GAME_FILE', 'WIDTH', 'HEIGHT', 'SCALE', 'TOUCH', 'BENCH', 'NOLOCK',
                'NOSHOTS', 'PREFIX', 'FRAMES', 'REEF', 'SLIME'):
        ctx.pop(key, None)
    ctx.update(env, PYTHONIOENCODING='utf-8')
    file = LOG / (label + '.log')
    start = time.perf_counter()
    print(f'{label:<28}', end='', flush=True)
    with file.open('wb') as f:
        result = subprocess.run(argv, cwd=ROOT, env=ctx, stdout=f, stderr=subprocess.STDOUT,
                                creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))
    if result.returncode:
        print('failed')
        print(file.read_text(encoding='utf8', errors='replace')[-1500:])
        raise SystemExit(f'{label} failed. See {file}.')
    print(f'OK   {time.perf_counter() - start:6.2f}s', flush=True)


def desktop(flow):
    opts = ('walk',) if flow == 'walk' else ('extra', 'tests/' + flow + '.steps')
    (ROOT / 'shots/release').mkdir(exist_ok=True, parents=True)
    check(flow + '.browser', 'node', 'tests/browser.cjs', *opts, PREFIX='release/',
          WIDTH='1920', HEIGHT='1080', NOLOCK='1' if flow == 'fallback' else '')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--desktop', action='store_true', help='Check desktop play and prints in Edge')
    parser.add_argument('--touch', action='store_true', help='Check emulated touch samples in Edge')
    parser.add_argument('--windows', action='store_true', help='Check embedded resources, saves and .exe')
    parser.add_argument('--views', action='store_true', help='Render the screenshots and catalogues')
    parser.add_argument('--boot', type=int, metavar='N', help='Repeat the standalone start check N times')
    args = parser.parse_args()
    LOG.mkdir(parents=True, exist_ok=True)
    if not (ROOT / 'build/world.wasm').is_file():
        raise SystemExit('Build world.wasm with python tools/build.py first.')
    for name in SIMULATIONS:
        check(name, 'node', 'tests/' + name + '.cjs')
    if args.desktop:
        check('guide', sys.executable, 'tools/manual.py')
        check('manual', 'node', 'tests/manual.cjs')
        check('leaves', 'node', 'tests/leaves.cjs')
        check('copperplates', 'node', 'tests/copperplates.cjs')
        check('renderer', 'node', 'tests/renderer.cjs')
        check('refraction', 'node', 'tests/refraction.cjs')
        check('stream', 'node', 'tests/stream.cjs')
        check('firstpage', 'node', 'tests/firstpage.cjs')
        for flow in DESKTOP:
            desktop(flow)
    if args.touch:
        for pair in SIZES:
            folder = 'mobile/' + pair + '/'
            (ROOT / 'shots' / folder).mkdir(exist_ok=True, parents=True)
            width, height = pair.split('x')
            check(pair + '.touch', 'node', 'tests/browser.cjs', 'extra', 'tests/touch.steps',
                  WIDTH=width, HEIGHT=height, TOUCH='1', PREFIX=folder)
    if args.windows:
        if os.name != 'nt':
            parser.error('--windows needs Windows x64 with WebView2')
        check('native', 'node', 'tests/native.cjs')
        check('webview', str(ROOT / 'Lacuna.exe'), '--verify')
    if args.boot:
        if args.boot < 1:
            parser.error('Expected a positive number of launches')
        check('release-boot', 'node', 'tests/boot.cjs', 'index.html', str(args.boot))
    if args.views:
        if not args.desktop:
            for flow in ('walk', 'guide', 'encounter', 'break', 'sigils', 'sea', 'house', 'ribbon'):
                desktop(flow)
        (ROOT / 'shots/plates').mkdir(exist_ok=True, parents=True)
        check('demo', sys.executable, 'tools/build.py', '--skip', '--demo')
        views = json.loads((ROOT / 'tools/views.json').read_text(encoding='utf8'))
        check('views', 'node', 'tests/render.cjs', json.dumps(views), WIDTH='1920', HEIGHT='1080', FRAMES='10')
        check('portraits', 'node', 'tests/models.cjs', '--shots')
        check('roster', sys.executable, 'tools/roster.py')
        check('contact', sys.executable, 'tools/contact.py')
    print('Checks passed. Logs are in build/results.')


if __name__ == '__main__':
    main()
