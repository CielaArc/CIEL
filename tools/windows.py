"""Package the offline Windows host with individually addressable embedded assets."""
import argparse
import hashlib
import os
import re
import shutil
import subprocess
import sys
import uuid
import zipfile
from pathlib import Path
from urllib.request import urlretrieve

import build

ROOT = build.ROOT
SDK = ROOT / '.tools/wv2'
PACKAGE = ROOT / '.tools/webview2.zip'
VERSION = '1.0.2903.40'
DIGEST = 'ef128016dd1e51c59178c827ed5b8aa3322c57afa8675d930f8109505542ad74'


def callback_ids(out):
    if not PACKAGE.exists():
        PACKAGE.parent.mkdir(exist_ok=True, parents=True)
        urlretrieve('https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/' +
                    VERSION + '/microsoft.web.webview2.' + VERSION + '.nupkg', PACKAGE)
    if hashlib.sha256(PACKAGE.read_bytes()).hexdigest() != DIGEST:
        raise ValueError('WebView2 SDK checksum mismatch')
    headers = SDK / 'build/native/include'
    if not (headers / 'WebView2.h').exists():
        with zipfile.ZipFile(PACKAGE) as archive:
            archive.extractall(SDK)
    sdk_text = (headers / 'WebView2.h').read_text(encoding='utf8')
    ids = ['#pragma once', 'template<typename T>struct InterfaceId;']
    pattern = r'MIDL_INTERFACE\("([a-f0-9-]+)"\)\s+(ICoreWebView2\w+Handler) : public IUnknown'
    for guid, name in re.findall(pattern, sdk_text, re.I):
        fields = guid.split('-')[:3] + [f'{b:02x}' for b in uuid.UUID(guid).bytes[8:]]
        ids.append('template<>struct InterfaceId<' + name + '>{static constexpr GUID value{' +
                   ','.join('0x' + v for v in fields) + '};};')
    (out / 'callbacks.inc').write_text('\n'.join(ids), encoding='ascii')
    return headers


def embedded_files(out):
    document = out / 'native.html'
    wasm = out / 'world.wasm'
    sources = [ROOT / 'src/world.cpp', *(ROOT / 'src').glob('*.hpp')]
    if not wasm.exists() or any(f.stat().st_mtime_ns > wasm.stat().st_mtime_ns for f in sources):
        build.compile_wasm(wasm)
    files = build.pack(native=True, output=document, wasm=wasm)
    # RC and the exact-match table are derived in one pass. There is no
    # conversion from a runtime URL into a path in the user's filesystem.
    entries = [(20, 'index.html', document, 'text/html; charset=utf-8')]
    for number, (name, file) in enumerate(sorted(files.items()), 100):
        entries.append((number, 'assets/' + name, file, build.MIME[file.suffix]))
    resources = []
    manifest = ['static constexpr EmbeddedResource embedded[] = {']
    for number, route, file, mime in entries:
        # RC runs with ROOT as its working directory.
        try:
            file = file.relative_to(ROOT)
        except ValueError:
            pass
        resources.append(f'{number} RCDATA "{file.as_posix()}"')
        manifest.append(f'    {{L"{build.ORIGIN}{route}", {number}, L"Content-Type: {mime}\\r\\n"}},')
    manifest.append('};')
    (out / 'resources.inc').write_text('\n'.join(manifest) + '\n', encoding='ascii')
    template = (ROOT / 'native/lacuna.rc').read_text(encoding='utf8')
    (out / 'resources.rc').write_text(template + '\n' + '\n'.join(resources) + '\n', encoding='utf8')
    print('Embedded assets', len(files), 'files,', sum(f.stat().st_size for f in files.values()), 'bytes')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output-dir', type=Path, default=ROOT, help='Destination game folder')
    args = parser.parse_args()
    folder = args.output_dir.resolve()
    out = folder / 'build'
    out.mkdir(exist_ok=True, parents=True)
    headers = callback_ids(out)
    embedded_files(out)
    (folder / 'licenses').mkdir(exist_ok=True)
    for f in ['LICENSE', 'NOTICE']:
        shutil.copyfile(SDK / (f + '.txt'), folder / 'licenses' / ('WebView2-' + f + '.txt'))
    shutil.copyfile(SDK / 'build/native/x64/WebView2Loader.dll', folder / 'WebView2Loader.dll')
    if not (ROOT / 'assets/lacuna.ico').exists():
        subprocess.run([sys.executable, 'art/icon.py'], check=True, cwd=ROOT)
    zig = os.environ.get('ZIG') or shutil.which('zig') or str(ROOT / '.tools/ziglang/zig.exe')
    exe = folder / 'Lacuna.exe'
    args = [zig, 'cc', '-target', 'x86_64-windows-gnu', '-O2', '-std=c++20',
            '-fno-exceptions', '-fno-rtti', '-fno-threadsafe-statics',
            '-DNDEBUG', '-DUNICODE', '-D_UNICODE', '-Inative',
            '-I' + str(out), '-I' + str(headers),
            '-municode', '-Wl,--subsystem,windows', 'native/host.cpp', str(out / 'resources.rc'),
            '-luser32', '-lgdi32', '-lshell32', '-lshlwapi', '-lole32', '-luuid',
            '-s', '-o', str(exe)]
    subprocess.run(args, check=True, cwd=ROOT)
    print('Built', exe, exe.stat().st_size)


if __name__ == '__main__':
    main()
