"""Subset the SIL OFL face used by the logotype, inscriptions and article titles."""
import os,re,sys,urllib.request
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
root=Path(__file__).resolve().parents[1]
os.chdir(root)
src=Path('.tools/NotoSerifSC.ttf')
if not src.exists():
    src.parent.mkdir(exist_ok=True)
    urllib.request.urlretrieve('https://fonts.gstatic.com/s/notoserifsc/v36/H4cyBXePl9DZ0Xe7gG9cyOj7uK2-n-D2rd4FY7RcrCWv.ttf',src)
text=''.join(p.read_text(encoding='utf8') for p in Path('src').glob('*') if p.suffix in ('.html','.js'))
chars=set(re.findall('[\u3000-\u9fff\uff00-\uffef]',text))
# Include short measurements, punctuation and signs as well. Without these
# the system's bitmap SimSun fallback can interrupt an otherwise smooth line.
chars.update(map(chr,range(32,127)))
chars.update('·°±×—–“”‘’…−↑↓←→Ⅱ')
opt=subset.Options()
opt.hinting=False
opt.layout_features=[]
font=TTFont(src,recalcTimestamp=False)
obj=subset.Subsetter(options=opt)
obj.populate(text=''.join(sorted(chars)))
obj.subset(font)
font.flavor='woff2'
font.save('assets/city.woff2')
print(len(chars),'characters',Path('assets/city.woff2').stat().st_size,'bytes')
