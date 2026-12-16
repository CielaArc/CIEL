# 《隙城》过场版画来源

## 五十四幅图版

《白夜筑城》《掏空者》《无归之梯》《倒悬海》《停钟之日》《无相者》由 [art/plates.py](../art/plates.py) 绘制。每幅画有三张 2500 × 1250 的 WebP 分层图，游戏内由 [src/cinema.js](../src/cinema.js) 合成。

第 7 至 24 幅各自对应一篇拓片，第 25 至 30 幅呈现中庭、长桥、星体、树木、面孔与孤船。它们以 [art/nocturnes.py](../art/nocturnes.py) 为入口，分别调用 `thresholds.py`、`interiors.py`、`echoes.py` 和 `firmament.py`。每幅保存为一张完整的印样。

第 31 至 33 幅《行城》《两片海》《水中的火》由 [art/undertow.py](../art/undertow.py) 绘制。第 34 与 35 幅《高墙》《墙后》由 [art/ciel.py](../art/ciel.py) 根据《CIEL · 世界观》绘制。五幅均为三层。

第 36 幅《第零日》由 [art/zeroday.py](../art/zeroday.py) 绘制，第 37 与 38 幅《天轨》《断港》由 [art/remains.py](../art/remains.py) 绘制。第 39 幅《脚心》由 [art/soles.py](../art/soles.py) 绘制。四幅都是单张印样。

第 40 至 54 幅收录在「余梦」，由 [art/reverie.py](../art/reverie.py) 绘制。它们依次对应《根下》《未落的一步》《第二个我》《最后一户》《无人渡》《第零日》《末班车》《起锚》八段梦境。每幅为一张无字印样，沿用本作的绘图程序与下列历史版画的云层局部。

全册共 76 张图层，单层分辨率为 2500 × 1250。画廊可查阅完整印样。游戏中的双序、梦境和尾声按各自的叙事顺序调取图版。

标题、装帧与翼眼纹章的绘制代码见 `art/frontispiece.py`、`art/seraph.py` 和 `art/icon.py`。用于空间渲染的星空、草木图集、锈蚀钢板和枯叶层见 `art/nightfall.py`、`art/forest.py` 与 `art/weathering.py`。玩家提供的建筑参考图仅作设计参考，未作为贴图或插画打包发布。

城体、桥梁、递归镂空的方石、盘梯、钟、渡船、行旅者、衣纹与关节手套均为本作绘制。远景云气和岩面使用了下列四张历史版画的局部。绘图脚本用多边形抠取无人物的细节，裁切、调节明暗后与新的地形和天空叠合，再施加曲线排线及交叉刻痕。

独立的《行旅图解》由 [art/wayfarer.py](../art/wayfarer.py) 、[art/sanctum.py](../art/sanctum.py) 和 [art/apparitions.py](../art/apparitions.py) 绘制，按《初醒》《越隙》《拾遗》《凿壁》《倒悬》《归返》《叩钟》《登塔》编为八幅 1600 × 1000 的无字图版。《叩钟》在同一桥面和悬钟前另刻黑潮与溟冠，共有三个印本。行旅者、手套、遗器、建筑与刻线由程序绘制。部分云纹取用下列 `16-32.jpg` 与 `21-28.jpg` 的局部，《凿壁》未取样。图中的操作轨迹与键位在游戏中另行叠印。

## 公有领域素材

古斯塔夫·多雷（Gustave Doré，1832–1883）为但丁《神曲》绘制的十九世纪插画。原刊采用木口木刻。游戏的仿铜版画效果来自本作的数字排线与明暗处理。

底图取自 [The Divine Comedy, Illustrated by Gustave Doré](https://www.gutenberg.org/ebooks/8800) 的公有领域插画扫描件。以下链接指向使用的原始文件。

| 图版 | 取用部位 |
| --- | --- |
| [01-49.jpg](https://www.gutenberg.org/files/8800/8800-h/images/01-49.jpg) | 底部地面纹理 |
| [04-31.jpg](https://www.gutenberg.org/files/8800/8800-h/images/04-31.jpg) | 右下角的岩石剖面 |
| [16-32.jpg](https://www.gutenberg.org/files/8800/8800-h/images/16-32.jpg) | 上沿和两侧的涡状烟云 |
| [21-28.jpg](https://www.gutenberg.org/files/8800/8800-h/images/21-28.jpg) | 左侧云墙的曲线刀纹 |

《神曲》三道祭坛谜题另用同版多雷插图 [01-002.jpg](https://www.gutenberg.org/files/8800/8800-h/images/01-002.jpg)（迷林）、[13-55.jpg](https://www.gutenberg.org/files/8800/8800-h/images/13-55.jpg)（嫉妒者）、[28-80.jpg](https://www.gutenberg.org/files/8800/8800-h/images/28-80.jpg)（九重天使）。由 art/canticle.py 裁切、叠刻交叉排线并套印暖纸色，保留画中人物。题面及中文提示为本作重述。

这些历史插画在美国已进入公有领域。其他国家或地区的再利用请依当地著作权规定判断。公有领域说明只适用于上述历史插画。

## 重绘与校验

运行游戏时无需联网或安装 Python。若要重绘，可使用装有 Pillow、NumPy 与 SciPy 的 Python 3.12 依次运行 `python art/plates.py`、`python art/nocturnes.py`、`python art/undertow.py`、`python art/ciel.py`、`python art/zeroday.py`、`python art/remains.py` 、`python art/soles.py` 和 `python art/wayfarer.py`。脚本从 `.tools/prints` 读取扫描件，首次缺图时下载，并按文件校验 SHA-256。原始素材的裁切边界保留在脚本的 `thunder`、`cloudbank` 和 `promontory` 函数中。

运行 `python art/plates.py --proof 0` 可单独打样第一幅图，预览存入 `shots/etch`，临时分层存入 `build/etch`。运行 `node tests/copperplates.cjs` 可在安装了 Playwright 和 Edge 的机器上检查镜头、宽窄画幅、跳过和减少动态效果。
