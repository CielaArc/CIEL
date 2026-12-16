"""Arrange live WebGL captures without recolouring or compositing the creatures."""
from PIL import Image, ImageDraw
from contact import OUT, ROOT, font


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    names = ['寒沥', '薄汐', '紫髓', '石泥', '飞沫', '雾滴', '空蚀', '司辰者 · 黑潮']
    w, h, margin, gutter, top, base = 1120, 630, 54, 18, 163, 87
    width, height = w * 2 + gutter + 2 * margin, top + 4 * (h + base) + 14
    sheet = Image.new('RGB', (width, height), '#060f19')
    pen = ImageDraw.Draw(sheet)
    ink, ice, line = '#e1f4ff', '#79e6fb', '#284355'
    cn, num = font('city', 40), font('cinzel', 29)
    pen.text((margin, 78), '冷 凝 图 鉴', font=font('city', 58), fill=ink, anchor='lm')
    pen.text((width - margin, 82), 'C  I  E  L', font=font('cinzel', 42), fill=ice, anchor='rm')
    pen.line((margin+385, 82, width-margin-235, 82), fill=line, width=2)
    for i, name in enumerate(names):
        x, y = margin + (i % 2) * (w + gutter), top + (i // 2) * (h + base)
        with Image.open(ROOT / 'shots/effigies' / f'guardian-{i}.png') as shot:
            sheet.paste(shot.convert('RGB').resize((w, h), Image.Resampling.LANCZOS), (x, y))
        pen.text((x + 24, y + h + 42), f'{i+1:02}', font=num, fill=ice, anchor='lm')
        pen.line((x + 85, y + h + 29, x + 85, y + h + 56), fill=line, width=2)
        pen.text((x + 115, y + h + 39), name, font=cn, fill=ink, anchor='lm')
    sheet.save(OUT / '隙城-冷凝总览.jpg', quality=95, subsampling=0, optimize=True)


if __name__ == '__main__':
    main()
