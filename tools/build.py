"""Build the standalone HTML and the offline WebView2 document from the same sources."""
import argparse
import base64
import hashlib
import json
import os
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://lacuna.invalid/'
MIME = {
    '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png',
    '.svg': 'image/svg+xml', '.ogg': 'audio/ogg',
}
DEMO_FILES = {'insignia.png', 'mineral.webp', 'vault.webp', 'grove.webp', 'alabaster.webp',
              'corrosion.webp', 'duff.webp', 'starless.webp', 'rind.webp', 'finish.webp'}
STUDIO_FILES = {'mineral.webp', 'vault.webp', 'insignia.png', 'finish.webp', 'corrosion.webp'}
CSS_ASSET = re.compile(r'@asset\(([a-zA-Z0-9.-]+)\)')


def text(path):
    return (ROOT / path).read_text(encoding='utf8')


def enc(path):
    return base64.b64encode((ROOT / path).read_bytes()).decode('ascii')


def compile_wasm(path=None):
    path = Path(path) if path else ROOT / 'build/world.wasm'
    zig = os.environ.get('ZIG') or shutil.which('zig') or str(
        ROOT / '.tools/ziglang' / ('zig.exe' if os.name == 'nt' else 'zig'))
    path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([zig, 'c++', '-std=c++20', '-target', 'wasm32-freestanding',
                    '-O3', '-fno-rtti', '-fno-exceptions', '-mbulk-memory',
                    '-msimd128', '-nostdlib', '-Wl,--no-entry',
                    '-Wl,--export=__wasm_call_ctors', '-Wl,--export-dynamic',
                    '-Wl,--strip-all', '-o', str(path.resolve()), 'src/world.cpp'],
                   cwd=ROOT, check=True)
    return path


def url(file):
    return 'data:' + MIME[file.suffix] + ';base64,' + enc(file)


def pack(demo=False, *, native=False, output=None, wasm=None, guardians=False):
    """Emit one document and return precisely the asset files named by it."""
    if demo and native:
        raise ValueError('The renderer demo is a standalone page.')
    code = ['common', 'render', 'botany', 'content'] + ([] if demo else ['sound'])
    code += ['models', 'game', 'combat', 'bestiary', 'monuments', 'pelagic', 'slime', 'tower', 'basilica']
    code += ['guardians' if guardians else 'demo'] if demo else ['cinema', 'atlas', 'ui', 'guide', 'canticle', 'main']
    assets = {}

    def ref(name):
        if not re.fullmatch(r'[a-zA-Z0-9_.-]+', name):
            raise ValueError('Invalid game asset name: ' + name)
        file = ROOT / 'assets' / name
        if file.suffix not in MIME or not file.is_file():
            raise ValueError('Unknown game asset: ' + name)
        assets[name] = file
        return ORIGIN + 'assets/' + name if native else url(file)

    # Only game images/audio belong in FILES. Stylesheet images and fonts
    # are resolved separately from the HTML template, never loaded eagerly.
    used = STUDIO_FILES if guardians else DEMO_FILES
    files = {f.name: ref(f.name) for f in sorted((ROOT / 'assets').iterdir())
             if f.is_file() and f.suffix in ('.webp', '.png', '.ogg')
             and not f.name.startswith('ink-') and (not demo or f.name in used)}
    # file:// is a real single file. Parse only the title materials
    # as JS. Hidden text is much cheaper to scan than dozens of script bodies.
    # Store likely first clicks first, so they work during a streamed parse.
    deferred = {}
    if not native and not demo:
        first = ['plate-29-0.webp', 'guide-0.webp', 'plate-0-0.webp',
                 'plate-0-1.webp', 'plate-0-2.webp', 'insignia.png',
                 'corrosion.webp', 'grove.webp', 'duff.webp', 'starless.webp', 'rind.webp', 'finish.webp']
        for name in first + list(files):
            if name in files and (name in first or name.startswith(('plate-', 'guide-'))):
                deferred[name] = files.pop(name)
    shaders = {f.name: text(f) for f in sorted((ROOT / 'src/glsl').glob('*')) if f.is_file()}
    binary = '' if guardians else enc(wasm or 'build/world.wasm')
    head = ('const WASM="' + binary + '";\n'
            'const SHADERS=' + json.dumps(shaders) + ';\n'
            'const FILES=' + json.dumps(files) + ';\n')
    # Embed the one-bit collision atlas only while it matches the visible
    # leaves. Custom/rebuilt atlases work without a baking step, too.
    mask = ROOT / 'assets/grove.mask'
    if not guardians and mask.is_file():
        packet = mask.read_bytes()
        atlas = ROOT / 'assets/grove.webp'
        if len(packet) == 8224 and hashlib.sha256(atlas.read_bytes()).digest() == packet[:32]:
            head += 'const LEAF_MASK="' + base64.b64encode(packet[32:]).decode('ascii') + '";\n'
    if deferred:
        head += ('for(const k of ' + json.dumps(list(deferred)) + ')'
                 'Object.defineProperty(FILES,k,{enumerable:true,get(){'
                 'const el=document.getElementById("data-"+k);'
                 'return el?.nextElementSibling?el.textContent:null}});\n')
    if not demo or guardians:
        # Field play and the turntable share the offline builder. The
        # deterministic still image renderer uses synchronous meshes.
        worker = '\n'.join(text('src/' + key + '.js')
                           for key in ('common', 'botany', 'pelagic', 'slime', 'mesh-worker'))
        head += 'const MESH_SOURCE=' + json.dumps(worker) + ';\n'
        code.insert(code.index('guardians' if guardians else 'main'), 'meshstream')
    source = head + '\n'.join(text('src/' + k + '.js') for k in code)
    if guardians:
        html = CSS_ASSET.sub(lambda m: ref(m[1]), text('src/guardians.html'))
    elif demo:
        html = ('<!doctype html><html lang="zh"><meta charset="UTF-8">'
                '<style>body{margin:0;background:black;overflow:hidden}'
                'canvas{width:100vw;height:100vh;display:block}</style>'
                '<canvas id="game"></canvas><script>@script</script></html>')
    else:
        css = '\n'.join(text('src/' + k + '.css') for k in ('style', 'folio', 'compact', 'guide', 'canticle'))
        html = text('src/index.html').replace('@style', css)
        html = CSS_ASSET.sub(lambda m: ref(m[1]), html)
    result = html.replace('@script', "'use strict';\n" + source.replace('</script', '<\\/script'))
    default = 'build/demo.html' if demo else 'build/native.html' if native else 'index.html'
    path = Path(output) if output else ROOT / default
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open('w', encoding='utf8', newline='\n') as doc:
        if deferred:
            front, closing, tail = result.rpartition('</body>')
            if not closing:
                raise ValueError('Missing document body')
            doc.write(front)
            result = closing + tail
            doc.write('<div hidden id="assetData" aria-hidden="true">\n')
            for name, data in deferred.items():
                doc.write(f'<div id="data-{name}">')
                doc.write(data)
                doc.write('</div>\n')
            # The following element also proves the last data node is complete.
            doc.write('<i></i></div>\n')
        doc.write(result)
    print(f'{path}  {path.stat().st_size / 1048576:.2f} MB')
    return assets


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--demo', action='store_true', help='Only build the renderer demo')
    mode.add_argument('--guardians', action='store_true', help='Build the interactive creature and resident viewer')
    mode.add_argument('--native', action='store_true', help='Only build the WebView2 document')
    parser.add_argument('--skip', action='store_true', help='Reuse the compiled world.wasm')
    parser.add_argument('--output-dir', type=Path, default=ROOT, help='Destination game folder')
    args = parser.parse_args()
    folder = args.output_dir.resolve()
    wasm = folder / 'build/world.wasm'
    if not args.skip and not args.guardians:
        compile_wasm(wasm)
    if args.guardians:
        target = folder / '预览/隙城-巡界者图鉴.html'
        pack(True, output=target, wasm=wasm, guardians=True)
    elif args.demo:
        pack(True, output=folder / 'build/demo.html', wasm=wasm)
    else:
        if not args.native:
            pack(output=folder / 'index.html', wasm=wasm)
        pack(native=True, output=folder / 'build/native.html', wasm=wasm)


if __name__ == '__main__':
    main()
