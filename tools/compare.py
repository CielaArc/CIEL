"""Compare two standalone builds offline using identical input, camera and GPU fences."""
import argparse
import hashlib
import json
import math
import os
import statistics
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITES = {'city': '无声中庭', 'harbour': '行城码头', 'forest': '高墙森林', 'pier': '断港',
         'house': '墙中旧居', 'boat': '泊星海'}
METRICS = [(7, '菜单开始接受输入'), (8, '启动遮罩完全隐藏'), (2, '页面与主菜单均已就绪'),
           (0, '引擎初始化'), (5, '建立角色与世界'), (6, '进入序幕至首张图版解码完成'),
           (9, '进入序幕至跳过并读回第一帧'), (10, '从打开文件至读回无岸海首帧')]


def run(script, version, n):
    command = ['node', 'tests/' + script + '.cjs', str(version), str(n)]
    env = dict(os.environ, WIDTH='1600', HEIGHT='900', CIEL_SAMPLES='1')
    r = subprocess.run(command, cwd=ROOT, env=env, encoding='utf8', stdout=subprocess.PIPE, check=True)
    return r.stdout.strip().splitlines()


def values(values):
    s = sorted(values)
    return statistics.median(s), s[math.ceil(.90*len(s))-1]


def change(x, y):
    return f'{100*(y-x)/x:+.1f}%' if x else '—'


def duration(n):
    return f'{n:g}'


def row(title, a, b):
    x, xp = values(a)
    y, yp = values(b)
    return '| ' + ' | '.join((title, duration(x), duration(y), change(x, y), duration(xp), duration(yp))) + ' |'


def fingerprint(file):
    with file.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def paired_table(data, paired, header):
    assert all(data[k] == paired[k] for k in ('sha', 'edge', 'gpu'))
    result = paired['results']
    n, count = len(result), len(result[0][0][0]['samples'])
    assert n > 1 and n % 2 == 0
    rows = ['', '## 同一机位交替复测', '',
            f'另开两个本地页面，先让两个版本逐个走遍全部机位，舍弃这一轮。然后同一机位紧接着测两个版本，每轮和每个机位都交换先后次序。共 {n} 轮，每次先预热 5 帧再取 {count} 帧，每版每处共 {n*count} 帧。使用与上表相同的相机和 GPU 读回方式。', '',
            '两次测试期间系统负载会波动。对个别场景，若两张表的变化方向不同，请按结果不稳定看待。', '', *header]
    pools = [[], []]
    for i,(key, name) in enumerate(SITES.items()):
        samples = [[], []]
        for record in result:
            for j, edition in enumerate(record):
                scene = edition[i]
                assert scene['name'] == key and len(scene['samples']) == count and not scene['gl']
                pools[j].extend(scene['samples'])
                samples[j].extend(scene['samples'])
        rows.append(row(name, *samples))
    rows += [row('六处等量取样', *pools), '',
             f'复测命令为 `node tests/paired.cjs 原版.html 本版.html {n} {count}`。使用 `python tools/compare.py 原版.html 本版.html --report-only --paired` 合并同一对文件两次测试。']
    return rows


def report(data, output, paired=None):
    series = data['runs']
    groups = [[r for r in series if r['version'] == j] for j in (0, 1)]
    n = len(groups[0])
    loads = [[m for r in g for m in r['boot']] for g in groups]
    count = sum(len(r['scenes'][0]['samples']) for r in groups[0])
    header = ['| 项目 | 原版中位数 | 本版中位数 | 中位数变化 | 原版 P90 | 本版 P90 |',
              '| --- | ---: | ---: | ---: | ---: | ---: |']
    lines = ['# 隙城 · 同机运行实测', '',
             f'{data["edge"]}，1600 × 900，{data["gpu"]}。', '',
             f'使用本地单文件，两个版本交替先后顺序，各 {n} 轮。以下单位均为毫秒，越短越好。P90 表示 90% 的样本在这一时间内完成。','',
             '## 启动与首幅铜版画', '',
             f'每版 {len(loads[0])} 次。每轮重启浏览器，每次打开使用独立的临时配置。保留每轮第一次测量，系统文件和显卡驱动缓存可能复用。',
             '从本地导航开始，分别记录遮罩放开输入、淡出隐藏，以及文档加载完成并确认主菜单可用的时刻。后两项与引擎初始化存在重叠。进入序幕的计时包含角色创建。首图解码后立刻跳过序幕并等 GPU 读回无岸海的第一帧。', '', *header]
    for i, name in METRICS:
        lines.append(row(name, *[[m[i] for m in ls] for ls in loads]))
    if len(loads[0]) > n:
        lines += ['', '## 浏览器进程首次打开与后续打开', '',
                  f'每版包含 {n} 次新进程首开和 {len(loads[0])-n} 次同进程新配置打开。首次打开包含该进程首次编译着色器的影响，未清除系统磁盘缓存。', '', *header]
        for label, section in [('新进程', slice(0, 1)), ('同进程', slice(1, None))]:
            for i, name in (METRICS[0], METRICS[-1]):
                lines.append(row(label + ' · ' + name, *[[m[i] for r in g for m in r['boot'][section]] for g in groups]))
    lines += ['', '## 走动与转向', '',
              f'固定世界种子 1709，使用默认画质，关闭动态分辨率并停战。每个机位每轮预热 5 帧，每版每个机位计入 {count} 帧。',
              '每帧转动视角，更新两次模拟，绘制场景并同步读回一个像素。该时间包含 CPU、GPU 和同步等待，不能直接换算为屏幕帧率。', '', *header]
    all_samples = [[], []]
    for key, name in SITES.items():
        samples = [[ms for r in g for scene in r['scenes'] if scene['name'] == key for ms in scene['samples']] for g in groups]
        for pool, group in zip(all_samples, samples):
            assert len(group) == count
            pool.extend(group)
        lines.append(row(name, *samples))
    lines.append(row('六处等量取样', *all_samples))
    if paired:
        lines += paired_table(data, paired, header)
    lines += ['', '## 核验', '',
              '原版单文件 SHA-256 为 `' + data['sha'][0] + '`。',
              '本版单文件 SHA-256 为 `' + data['sha'][1] + '`。', '',
              f'在源码目录运行 `python tools/compare.py 原版.html 本版.html --rounds {n} --starts {len(loads[0])//n} --frames {count//n}` 可按上述方法重测。结果会随系统负载、显示器与显卡驱动而变化。']
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text('\n'.join(lines)+'\n', encoding='utf8')
    print('\n'.join(lines))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('baseline', type=Path)
    parser.add_argument('current', type=Path, nargs='?', default=Path('index.html'))
    parser.add_argument('--rounds', type=int, default=4)
    parser.add_argument('--starts', type=int, default=7)
    parser.add_argument('--frames', type=int, default=60)
    parser.add_argument('--output', type=Path, default=ROOT/'预览/隙城-运行实测.md')
    parser.add_argument('--report-only', action='store_true', help='Reuse existing measurements if both file hashes match')
    parser.add_argument('--paired', action='store_true', help='Add the results of tests/paired.cjs')
    args = parser.parse_args()
    if min(args.rounds, args.starts, args.frames) < 1:
        parser.error('Counts must be positive')
    files = [p.resolve(strict=True) for p in [args.baseline, args.current]]
    result = {'sha': [fingerprint(f) for f in files], 'runs': []}
    log = ROOT/'build/results/comparison.json'
    paired = json.loads(log.with_name('paired.json').read_text(encoding='utf8')) if args.paired else None
    if args.report_only:
        saved = json.loads(log.read_text(encoding='utf8'))
        if result['sha'] != saved['sha']:
            parser.error('Measurement hashes differ from these HTML files.')
        report(saved, args.output, paired)
        return
    for r in range(args.rounds):
        for version in ((0, 1) if r % 2 == 0 else (1, 0)):
            print(f'Round {r+1}, version {version}', flush=True)
            boot = run('boot', files[version], args.starts)
            frames = run('frames', files[version], args.frames)
            assert boot[0].startswith('Edge ') and boot[-1].startswith('Median ')
            assert result.setdefault('edge', boot[0]) == boot[0]
            gpu = frames[0].split(' ', 2)[2]
            assert result.setdefault('gpu', gpu) == gpu
            table = [list(map(float, line.split())) for line in boot[2:-1]]
            scenes = [json.loads(row) for row in frames[1:]]
            assert len(table) == args.starts and all(len(row)==11 for row in table)
            assert [s['name'] for s in scenes] == list(SITES)
            assert all(s['gl']==0 and len(s['samples']) == args.frames for s in scenes)
            result['runs'].append(dict(version=version, boot=table, scenes=scenes))
            print(boot[-1], [s['frame'] for s in scenes], flush=True)
    assert result['sha'] == [fingerprint(f) for f in files]
    log.parent.mkdir(parents=True, exist_ok=True)
    log.write_text(json.dumps(result, indent=1), encoding='utf8')
    report(result, args.output, paired)


if __name__ == '__main__':
    main()
