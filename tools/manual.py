"""Typeset README.md into an illustrated, offline field guide. No build dependencies."""
import base64
from html import escape
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
NAME = '隙城手册.html'
TITLES = ('进入世界', '操作', '行走与记忆', '保存与画面', '墙后的路')
SECTIONS = ('entry', 'controls', 'memory', 'save', 'shores')
NUMBERS = ('I', 'II', 'III', 'IV', 'V')


def url(name):
    file = ROOT / 'assets' / name
    media = 'font/woff2' if name.endswith('.woff2') else 'image/webp'
    return 'data:' + media + ';base64,' + base64.b64encode(file.read_bytes()).decode('ascii')


def inline(text):
    text = escape(text)
    text = text.replace('[《CIEL》](CIEL.md)', '<a href="CIEL.html">《CIEL》</a>')
    text = text.replace('[三维图鉴](预览/隙城-巡界者图鉴.html)', '<a href="预览/隙城-巡界者图鉴.html">三维图鉴</a>')
    text = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', text)
    return re.sub(r'`([^`]+)`', r'<code>\1</code>', text)


def chart(rows):
    """A folded chart of the seven places mentioned in the guide. North is up."""
    centers = [(360, 146), (230, 146), (490, 252), (490, 146), (360, 40), (360, 252), (100, 252)]
    assert len(rows) == len(centers)
    body = ['<svg class="chart" viewBox="0 0 582 304" role="group" aria-label="海图，北向上，选择泊处可查看下方记录">',
            '<defs><pattern id="grid" patternUnits="userSpaceOnUse" width="32.5" height="26.5" x="2.5" y="13.5">'
            '<path d="M0 0H32.5V26.5" fill="none" stroke="#647680" stroke-width="1"/></pattern></defs>',
            '<rect width="582" height="304" fill="url(#grid)" opacity=".23"/>',
            '<g stroke="#a69c82" stroke-width="1.3" fill="none" opacity=".8">'
            '<path d="M230 146H490V252H100M360 40V252"/>'
            '<circle cx="100" cy="74" r="25"/><circle cx="100" cy="74" r="20" stroke-dasharray="1 4"/>'
            '<path d="M100 40V108M66 74H134M100 50L94 74 100 99 106 74Z"/><path d="M100 50L94 74H106Z" fill="#cbb793"/></g>',
            '<text class="north" x="100" y="32">N</text>']
    for (x, y), (point, title, _) in zip(centers, rows):
        body.append(f'<a href="#station{x}-{y}" aria-label="{title}　{point}"><g transform="translate({x} {y})">'
                    f'<path d="M-52 -24H52L59 -17V17L52 24H-52L-59 17V-17Z"/>'
                    f'<text y="1">{title}</text><text y="18" class="coord">{point.replace("，"," / ")}</text></g></a>')
    body.append('</svg>')
    for (x, y), (point, title, note) in zip(centers, rows):
        body.append(f'<p class="stop" id="station{x}-{y}" tabindex="-1"><strong>{title}</strong><span>{point}</span>{note}</p>')
    return ''.join(body)


def guidebook():
    """An offline, script-free copy of the eight actual teaching plates."""
    source = (ROOT / 'src/guide.js').read_text(encoding='utf8').split('class IllustratedGuide')[0]
    leaves = re.findall(r"\{title:'([^']+)',line:'([^']+)',\s*alt:'([^']+)',\s*moves:\[(.*?)\n    \]\}", source, re.S)
    if len(leaves) != 8:
        raise ValueError('Missing leaf in the travel guide')
    pages, tabs = [], []
    for n, (title, line, alt, moves) in enumerate(leaves):
        radio = f'leaf{n}'
        checked = ' checked' if not n else ''
        tabs.append(f'<input id="{radio}" type="radio" name="plates"{checked}><label for="{radio}">{escape(title)}</label>')
        rows = re.findall(r"\['([^']+)',(?:null|'[^']+'),'([^']+)'", moves)
        if len(rows) < 3:
            raise ValueError('Missing controls for ' + title)
        keys = ''.join(f'<dt>{escape(k)}</dt><dd>{escape(action)}</dd>' for k, action in rows)
        def impression(plate, description):
            path = url('guide-' + str(plate) + '.webp')
            return f'<img width="1600" height="1000" alt="{escape(description)}" src="{path}">'
        if n == 6:
            cuts = json.loads(source.split('const BELL_CUTS=')[1].split(';', 1)[0])
            switches = []
            for form in (2, 1, 0):
                name, number, description, _, note, _ = cuts[form]
                mark = ' checked' if form == 2 else ''
                switches.append(f'<input id="cut{form}" type="radio" name="keeper"{mark}>'
                                f'<label for="cut{form}">{escape(name)}</label>'
                                f'<div>{impression(number, description)}<p>{escape(note)}</p></div>')
            art = '<div class="impressions">' + ''.join(switches) + '</div>'
        else:
            art = impression(n, alt)
        pages.append(f'<figure class="{radio}">{art}<dl>{keys}</dl>'
                     f'<figcaption>{escape(line)}</figcaption></figure>')
    return '<section class="teaching" aria-label="行旅图解"><div>' + ''.join(tabs) + '</div>' + ''.join(pages) + '</section>'


def article():
    text = (ROOT / 'README.md').read_text(encoding='utf8').split('## 制作与重建')[0]
    blocks = text.strip().split('\n\n')
    parts = ['<blockquote>' + '<br>'.join(inline(line[2:].strip()) for line in blocks[1].splitlines()) + '</blockquote>']
    for block in blocks[2:]:
        if block.startswith('随附的 [行旅手册]'):
            continue
        if block.startswith('## '):
            title = block[3:].strip()
            n = TITLES.index(title)
            parts.append(f'<h2 id="{SECTIONS[n]}"><i>{NUMBERS[n]}</i>{title}</h2>')
        elif block.startswith('- '):
            parts.extend('<p>' + inline(s[2:]) + '</p>' for s in block.splitlines())
        elif block.startswith('|'):
            rows = [[inline(v.strip()) for v in row.strip('|').split('|')] for row in block.splitlines()]
            if len(rows[0]) == 2:
                parts.append(guidebook())
                parts.append('<table><thead><tr><th>操作</th><th>键鼠</th></tr></thead><tbody>')
                parts.extend(f'<tr><td>{s}</td><td>{k}</td></tr>' for s, k in rows[2:])
                parts.append('</tbody></table>')
            else:
                parts.append(chart(rows[2:]))
        elif block.startswith('<details>'):
            parts.append('<details><summary>展开海图与隐秘地点　·　含剧透</summary>')
        elif block == '</details>':
            parts.append(block)
        else:
            parts.append('<p>' + inline(block) + '</p>')
    return ''.join(parts)


PAGE = """<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>隙城 · 行旅手册</title>
<style>
@font-face{font-family:City;src:url(@city.woff2)}
@font-face{font-family:Cinzel;src:url(@cinzel.woff2)}
:root{color-scheme:dark;--silver:#e5e2d7;--ink:#c4cfd2;--dim:#96a4ac;--brass:#d2b98d;--line:#61809355}
*{box-sizing:border-box}
html{background:#071018;color:var(--ink);font:17px/1.95 City,"Songti SC","Microsoft YaHei",sans-serif}
body{margin:0 auto;background:linear-gradient(#07131cef,#091218f2),url(@ink-fibre.webp);min-height:100vh}
header{position:relative;background:linear-gradient(90deg,#080f16f7 0%,#0a141b96 33%,#0a141b10 79%),
linear-gradient(0deg,#07121df3,transparent 41%),url(@plate-36-0.webp) center 48% /cover;
height:clamp(294px,34vw,434px);box-shadow:inset 0 0 0 10px #06121c45}
header:after{content:"";inset:12px;position:absolute;border:1px solid #dac29677;pointer-events:none}
header:before{content:"";position:absolute;inset:12px;background:url(@ink-corner.webp) no-repeat left top/min(10vw,126px) auto;opacity:.7}
h1{position:absolute;left:clamp(48px,calc(50% - 465px),32%);margin:0;top:50%;transform:translateY(-50%);
display:flex;flex-direction:column;align-items:center;width:clamp(138px,21vw,236px);gap:12px}
h1 img{width:100%}h1 b{display:block;width:77%;height:clamp(67px,8.9vw,110px);font-size:0;background:url(@ink-title.webp) no-repeat center /contain}
h1 span{font:500 clamp(15px,1.45vw,18px) City,serif;letter-spacing:.31em;margin-left:.31em;color:var(--silver);white-space:nowrap}
nav{text-align:center;border-block:1px solid var(--line);background:#07131c80;padding:.65rem 1rem;display:flex;flex-wrap:wrap;justify-content:center;gap:.35rem clamp(15px,4vw,58px)}
a{color:var(--brass);text-underline-offset:.3em}nav a{text-decoration:none;letter-spacing:.12em;color:var(--silver);font-size:.94rem}
a:hover,a:focus-visible,summary:hover{color:#fff0ce}
article{margin:0 auto;max-width:865px;padding:0 2.15rem 4rem}
blockquote{margin:2.55em 0 2.1em;text-align:center;font-size:1.08rem;line-height:2.06;letter-spacing:.07em;color:var(--silver);text-wrap:balance}
blockquote:after{content:"";display:block;background:url(@ink-flourish.webp) center/contain no-repeat;height:25px;margin:1.2em auto 0;width:175px}
p{margin:1.2em 0}strong{color:var(--silver);font-weight:600}code{font:.92em Consolas,monospace;color:var(--brass);overflow-wrap:anywhere}
h2{font-size:1.44rem;color:var(--silver);font-weight:500;letter-spacing:.12em;display:flex;align-items:center;gap:1em;margin:2.4em 0 1em;scroll-margin-top:1em}
h2:after{content:"";flex:1;border-bottom:1px solid var(--line)}
i{font:500 .84em Cinzel,serif;color:var(--brass)}
table{width:100%;border-collapse:collapse;text-align:left;table-layout:fixed}
th,td{border-bottom:1px solid var(--line);padding:.62em .75em}th{color:var(--brass);font-weight:400;letter-spacing:.15em;text-align:left}
th:first-child{width:42%}tr:nth-child(even){background:#7793a00a}td+td{color:var(--silver)}
.teaching{padding:0 0 .54rem;margin:1.95rem auto 1.34rem;border-block:1px solid var(--line)}
.teaching>div{display:grid;grid-template-columns:repeat(8,1fr);margin:.34rem auto 1.45rem;gap:3px;position:relative}
.teaching input{position:absolute;width:1px;height:1px;opacity:0}
.teaching label{text-align:center;padding:.37em 0;cursor:pointer;color:var(--ink);font-size:.95rem}
.teaching input:checked+label{color:#f9deb2;border-bottom:1px solid var(--brass);background:#c0ac8a10}
.teaching label:hover,.teaching input:focus-visible+label{color:#fff6d4;outline:1px solid var(--line)}
.teaching figure{margin:0;display:none;align-items:center;grid-template-columns:56% 1fr;gap:1em 4%}
.teaching img{display:block;width:100%;height:auto;outline:1px solid #d4c29f9c;outline-offset:3px;filter:sepia(.115)}
.impressions{display:grid;grid-template-columns:repeat(3,1fr);gap:.8rem .25rem}
.impressions>div{display:none;grid-area:1/1/2/-1}
.impressions input:checked+label+div{display:block}
.impressions p{color:var(--silver);font-size:.9rem;line-height:1.71;text-align:center;text-wrap:balance;margin:.86rem 0 .12rem}
.teaching figcaption{grid-column:1/-1;color:var(--silver);font-size:.94em;letter-spacing:.035em;text-align:center;text-wrap:balance}
.teaching dl{font-size:.91rem;display:grid;grid-template-columns:auto 1fr;align-items:center;gap:.62rem .95rem;margin:0}
.teaching dt,.teaching dd{margin:0}.teaching dt{color:var(--brass);text-align:center;border:1px solid var(--line);background:#131f2640;padding:.06em .29em}
.teaching:has(#leaf0:checked) .leaf0,.teaching:has(#leaf1:checked) .leaf1,.teaching:has(#leaf2:checked) .leaf2,
.teaching:has(#leaf3:checked) .leaf3,.teaching:has(#leaf4:checked) .leaf4,.teaching:has(#leaf5:checked) .leaf5,
.teaching:has(#leaf6:checked) .leaf6,.teaching:has(#leaf7:checked) .leaf7{display:grid}
@media(max-width:580px){.teaching>div{grid-template-columns:repeat(4,1fr)}}
@media(max-width:780px){.teaching figure{grid-template-columns:1fr}.teaching dl{grid-template-columns:1fr 1.2fr;max-width:20rem;width:100%;margin:auto}.teaching img{max-width:450px;margin:auto}}
@media print{.teaching>div{display:none}.teaching figure{display:grid;break-inside:avoid;margin-block:1.5em}.teaching dt,.teaching figcaption{color:black}}
summary{cursor:pointer;color:var(--brass);padding:.8rem .74rem;border-block:1px solid var(--line);text-align:center}
.chart{width:100%;margin:1rem auto 1.65rem;display:block;max-width:660px;border:1px solid var(--line)}
.chart a{cursor:pointer}.chart text{text-anchor:middle;fill:var(--silver);font-size:22px;letter-spacing:.08em}
.chart a path{fill:#0a1822;stroke:#778892}.chart a:hover path,.chart a:focus path{fill:#1c303b;stroke:var(--brass);stroke-width:2}
.chart .coord,.chart .north{font:16px Cinzel,serif;fill:var(--brass);letter-spacing:.02em}
.stop{margin:0;border-bottom:1px solid var(--line);padding:1em .45rem;scroll-margin-top:30vh}
.stop:target{background:#74613a38}.stop strong{margin-right:.9em;display:inline-block;min-width:3em}.stop span{display:inline-block;min-width:4.9em;color:var(--brass)}
footer{margin:3.6em auto 0;text-align:center}footer a{letter-spacing:.3em;text-decoration:none;font:16px Cinzel,serif}
@media(max-width:590px){html{font-size:15px}article{padding:0 1.3rem 3rem}h1{left:13%}header{background-position:49% center}header:after{background:linear-gradient(90deg,#040d18b0,transparent 87%)}h1{z-index:1;text-shadow:0 2px 5px #020609}blockquote{font-size:1rem;letter-spacing:.02em}
nav{gap:.26em 1.25rem}td,th{padding:.59em .3em}h2{font-size:1.35rem}td{vertical-align:top}
.chart{width:calc(100% + 1.3rem);margin-inline:-.65rem}.chart .coord{font-size:18px}.stop span{margin-right:.8rem;min-width:0}}
@media print{html,body,summary,i,a,strong,h2,td+td,th,blockquote,code,.stop span{color:black;background:white}nav,footer,header:before,header:after,h1 img{display:none}
header{height:52px;background:none}h1{left:0;width:100%;display:flex;flex-direction:row;gap:20px;margin:0}h1 b,h1 span{background:none;color:black;width:auto;height:auto;font-size:24px}
h2{break-after:avoid}tr,p,.chart{break-inside:avoid}html{font-size:12pt}.chart{print-color-adjust:exact;background:#07121c}}
</style><body id="top">
<header><h1><img alt="" src="@ink-watcher.webp"><b>隙城</b><span>CIEL　行旅手册</span></h1></header>
<nav aria-label="目录">@@links</nav>
<article>@@text<footer><a href="#top" aria-label="返回页首">◇　C I E L　◇</a></footer></article>
</body></html>"""


def generate():
    doc = re.sub(r'@([a-z0-9-]+\.(?:webp|woff2))', lambda m: url(m[1]), PAGE)
    links = ''.join(f'<a href="#{key}">{title}</a>' for key, title in zip(SECTIONS, TITLES))
    doc = doc.replace('@@links', links).replace('@@text', article())
    (ROOT / NAME).write_text(doc, encoding='utf8', newline='\n')


if __name__ == '__main__':
    generate()
