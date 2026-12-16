"""Rebuild the cover, gallery proof and full-size game views from local captures."""
from pathlib import Path
from io import BytesIO
import json
import subprocess
from zipfile import ZipFile, ZipInfo
from PIL import Image, ImageOps, ImageDraw, ImageFont
from fontTools.ttLib import TTFont

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'预览'
ASSETS=ROOT/'assets'
OUT.mkdir(exist_ok=True)
SHOT=OUT/'实景'
SHOT.mkdir(exist_ok=True)
FILTER=Image.Resampling.LANCZOS
INK='#071119'
PAPER='#e7e2d2'
COPPER='#c5ab7e'


def font(file,size):
    face=TTFont(ASSETS/(file+'.woff2'))
    face.flavor=None
    stream=BytesIO()
    face.save(stream)
    return ImageFont.truetype(BytesIO(stream.getvalue()),size)


def asset(name):
    return Image.open(ASSETS/f'ink-{name}.webp').convert('RGBA')


def paste(dst,src,x,y,w,alpha=1,centre=False):
    img=src.resize((int(w),round(src.height*w/src.width)),FILTER)
    if centre:x,y=x-img.width//2,y-img.height//2
    mask=img.getchannel('A')
    if alpha<1:mask=mask.point(lambda v:int(v*alpha))
    dst.paste(img,(int(x),int(y)),mask)


def snap(key):
    folder='release' if key[0].isdigit() or '-' in key else 'plates'
    return Image.open(ROOT/'shots'/folder/(key+'.png')).convert('RGB')


def page(w,h):
    out=Image.new('RGB',(w,h),INK)
    grain=asset('fibre').convert('RGB')
    field=Image.new('RGB',(w,h))
    for i in range(0,w,grain.width):
        for j in range(0,h,grain.height):field.paste(grain,(i,j))
    return Image.blend(out,field,.083)


def frame(out,pad=18,corners=127):
    d=ImageDraw.Draw(out)
    d.rectangle((pad,pad,out.width-pad,out.height-pad),outline='#666d6f',width=1)
    c=asset('corner')
    for i in [0,1]:
        for j in [0,1]:
            a=ImageOps.mirror(c) if i else c
            if j:a=ImageOps.flip(a)
            paste(out,a,out.width-pad-corners if i else pad,
                  out.height-pad-round(corners*a.height/a.width) if j else pad,corners,.81)


def small(dst,source,x,y,w,h):
    img=ImageOps.fit(source,(w,h),FILTER)
    dst.paste(img,(x,y))
    d=ImageDraw.Draw(dst)
    d.rectangle((x-1,y-1,x+w,y+h),outline='#657174',width=1)


def export_views():
    names=[
       ('walker','行城'),('s03-shore','无岸海'),('bowl','覆杯城'),('steps','白阶'),
       ('trains','天轨'),('crane','断港'),('torn','断桥'),('wall','高墙'),
       ('garden','偶尔的红花'),('canopy','灰蓝色的天'),('meal','第零日'),
       ('chamber','墙中'),('unbounded','上下两片海'),('pendulumAbove','衔尾廊'),
       ('r06-falling','脚心'),('atrium','无声中庭'),('face','无相者'),
       ('paradox','水中的火'),('ferry','无人渡'),('ship','泊星海')]
    for n,(key,title) in enumerate(names,1):
        img=snap(key)
        assert img.size==(1920,1080),key
        img.save(SHOT/f'{n:02d}-{title}.jpg',quality=95,subsampling=0,optimize=True)


def cover():
    w=1984
    hero=ImageOps.fit(snap('walker'),(w,885),FILTER,centering=(.5,.51))
    m=Image.new('L',(w,1))
    m.putdata([round(255*.91*(1-min(1,x/990))**1.5) for x in range(w)])
    hero.paste(Image.new('RGB',hero.size,'#040c13'),(0,0),m.resize(hero.size))
    out=page(w,1664)
    out.paste(hero,(0,0))
    draw=ImageDraw.Draw(out)
    paste(out,asset('watcher'),382,243,500,1,True)
    paste(out,asset('title'),376,435,386,1,True)
    draw.text((382,605),'C  I  E  L',font=font('cinzel',46),anchor='mm',fill=PAPER)
    for x in [146,524]:
        draw.line((x,605,x+97,605),fill='#b1a387',width=2)
        a=x if x==524 else x+97
        draw.polygon([(a,600),(a+5,605),(a,610),(a-5,605)],fill=PAPER)
    draw.line((28,881,w-28,881),fill='#bdb39f',width=1)
    for i,key in enumerate(['trains','pendulumAbove','crane','garden','r08-soles','ship']):
        small(out,snap(key),33+(i%3)*643,900+(i//3)*371,632,355)
    frame(out,16,119)
    out.save(OUT/'隙城-图览.jpg',quality=94,subsampling=0,optimize=True)


def interface():
    keys=['s01-title','s03-shore','63-fullset','10-map','89-gauntlets','h08-book','r07-life','r08-soles']
    w,h=2632,3028
    out=page(w,h)
    for i,key in enumerate(keys):
        small(out,snap(key),29+1294*(i%2),33+746*(i//2),1280,720)
    frame(out,13,87)
    out.save(OUT/'隙城-操作界面.jpg',quality=94,subsampling=0,optimize=True)


def proof_header(out, title, latin):
    """Use the same paper, border stamps and capitals as the in-game folio."""
    w=out.width
    pen=ImageDraw.Draw(out)
    pen.line((140,89,w//2-510,89),fill='#656d70',width=2)
    pen.line((w//2+510,89,w-140,89),fill='#656d70',width=2)
    pen.text((w//2,72),title,font=font('city',52),fill=PAPER,anchor='mm')
    pen.text((w//2,125),latin,font=font('cinzel',25),fill=COPPER,anchor='mm')


def capture(key, group='release'):
    with Image.open(ROOT/'shots'/group/(key+'.png')) as shot:
        return shot.convert('RGB')


def wayfarer():
    # A complete spread per capture, including each of the three bell prints.
    keys=['guide-0','guide-tether','guide-2','guide-repair','guide-4',
          'guide-5','guide-heart','guide-sun','guide-bell-reef','guide-bell-city']
    out=page(2666,3910)
    proof_header(out,'隙  城    ·    行  旅  图  解','C I E L    /    T A B U L A E')
    for i,key in enumerate(keys):
        im=capture(key)
        assert im.size==(1920,1080),key
        small(out,im,44+(i%2)*1298,177+(i//2)*741,1280,720)
    frame(out,16,111)
    out.save(OUT/'隙城-行旅图解.jpg',quality=94,subsampling=0,optimize=True)


def portraits():
    # The figure studies are lit by the renderer. The last row is gameplay.
    w=2530
    out=page(w,4730)
    proof_header(out,'隙  城    ·    行  旅  者','C I E L    /    F I G U R A E')
    pen=ImageDraw.Draw(out)
    title=font('city',36)
    count=font('cinzel',27)

    def tile(key, group, label, number, x, y, width, height):
        small(out,capture(key,group),x,y,width,height)
        pen.text((x+22,y+height+36),f'{number:02}',font=count,fill=COPPER,anchor='lm')
        pen.line((x+81,y+height+22,x+81,y+height+48),fill='#787360',width=2)
        pen.text((x+107,y+height+33),label,font=title,fill=PAPER,anchor='lm')

    for i,(key,label) in enumerate([('scan','扫描'),('feet','脚心'),('hook','牵引'),
                                    ('mend','复原'),('glide','滑翔'),('cast','施放')]):
        tile(key,'effigies',label,i+1,50+(i%3)*816,182+(i//3)*530,798,449)
    for i,label in enumerate(['垒墙人','送信人','钟童','渡船匠','守空者','描像师']):
        tile('voice-'+str(i),'effigies',label,i+7,50+(i%3)*816,1260+(i//3)*980,798,898)
    for i,(key,label) in enumerate([('keeper','黑潮'),('same-clock-reef','溟冠'),('same-clock-city','空钟')]):
        tile(key,'release',label,i+13,50+i*816,3241,798,449)
    # One last strip lets all twenty-four instruments be read together.
    relics=capture('relics','effigies')
    small(out,relics,50,3770,2430,911)
    frame(out,16,118)
    out.save(OUT/'隙城-行旅者.jpg',quality=94,subsampling=0,optimize=True)


def printbook():
    # Use the exact "原幅" order. Expose the separate, uncropped prints too.
    command="""const fs=require('fs');const src=['common','content','cinema'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\\n');
    process.stdout.write(JSON.stringify(new Function(src+'\\nreturn PLATE_NAMES.map((v,i)=>[ROMANS[i],v]);')()));"""
    titles=json.loads(subprocess.check_output(['node','-e',command],cwd=ROOT))
    size=754
    cn,latin=font('city',26),font('cinzel',21)
    def portfolio(ids,title,file,archive):
        w,h=2392,179+441*((len(ids)+2)//3)
        out=page(w,h)
        pen=ImageDraw.Draw(out)
        pen.rectangle((17,17,w-18,h-18),outline='#697073')
        pen.text((w//2,78),title,font=font('city',44),fill=PAPER,anchor='mm')
        for j,i in enumerate(ids):
            number,name=titles[i]
            im=Image.new('RGB',(2500,1250),'#070b0f')
            paths=sorted(ASSETS.glob(f'plate-{i}-*.webp'))
            assert len(paths)==(3 if i<6 or 30<=i<35 else 1)
            for src in paths:
                layer=Image.open(src).convert('RGBA')
                im.paste(layer,(0,0),layer)
            # Keep single impressions byte-for-byte. Flatten moving planes
            # exactly once, with no additional lossy compression.
            if len(paths)==1:
                data=paths[0].read_bytes()
            else:
                buf=BytesIO()
                im.save(buf,'WEBP',lossless=True,method=2)
                data=buf.getvalue()
            archive.writestr(ZipInfo(f'{i+1:02d} {name}.webp',(2026,12,15,0,0,0)),data)
            x,y=47+(j%3)*772,137+(j//3)*441
            small(out,im,x,y,size,size//2)
            pen.text((x+size//2,y+404),name,font=cn,fill=PAPER,anchor='mm')
            pen.text((x+10,y+405),number,font=latin,fill=COPPER,anchor='lm')
        out.save(OUT/file,quality=95,subsampling=0,optimize=True)
    with ZipFile(OUT/'隙城-铜版原幅.zip','w',allowZip64=True) as archive:
        portfolio(range(len(titles)),'隙  城    ·    铜  版  画  廊','隙城-铜版图录.jpg',archive)
    with ZipFile(OUT/'隙城-余梦原幅.zip','w') as archive:
        portfolio(range(39,54),'隙  城    ·    余  梦','隙城-余梦.jpg',archive)


if __name__=='__main__':
    (ROOT/'shots'/'iv').mkdir(parents=True,exist_ok=True)
    export_views()
    cover()
    interface()
    wayfarer()
    portraits()
    printbook()
    for f in OUT.glob('*.jpg'):
        img=Image.open(f)
        img.thumbnail((1050,960),FILTER)
        img.save(ROOT/'shots'/'iv'/(f.stem+'.jpg'),quality=94)
        print(f.name.encode('ascii','backslashreplace').decode('ascii'),f.stat().st_size)
