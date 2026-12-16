// Coordinates are on the etched plates, in their original 1600 by 1000 space.
// A stroke, a registration mark and a key respond together. The reader never
// calls game.press(), starts a simulation or writes the player's archive.
const WAYFARER=[
    {title:'初醒',line:'我沿着墙走。走到天黑，墙上的那条缝还在我身旁。',
     alt:'无面人立在石阶上，抬手望向远处的光。',
     moves:[
        ['W A S D','左摇杆','行走','沿桥前行。向左右平移，能看清墙后的路。','KeyW KeyA KeyS KeyD',710,801,'M418 821 Q585 839 710 801'],
        ['鼠标','滑动空白处','环顾','抬头看高处的断桥，低头能看见自己的脚。','Look ArrowUp ArrowDown',702,410,'M588 404 Q638 363 702 410'],
        ['Shift','推满摇杆','奔跑','移动时加速，踏上断阶的边缘再起跳。','ShiftLeft ShiftRight',1050,525,'M714 812 Q949 681 1050 525'],
        ['L','照明','点亮手灯','再按一次熄灯。远处的光会重新显出来。','KeyL',180,702,'M497 512 Q291 526 180 702']
    ]},
    {title:'越隙',line:'脚下的桥断了。我的影子，先我一步走到对岸。',
     alt:'断桥正在坠落，跃起的行旅者用光丝牵住对岸。',
     moves:[
        ['空格','跃','起跳','在桥缘起跳，方向仍可改变。','Space',395,699,'M212 793 Q306 708 395 699'],
        ['再按空格','再按跃','空中再跃','离地后松开，再按一次，可以在空中借力。','Again',775,397,'M395 699 Q496 412 775 397'],
        ['按住空格','按住跃','下落时滑翔','下落时按住，减缓坠落。松开就会收势。','Glide',748,795,'M375 665 Q598 718 748 795',370],
        ['右键 / V','牵引','按住牵引','对准墙或梁按住，松开即脱离。朝空处按下可突进。','KeyV Right',1192,221,'M993 332 Q1110 274 1192 221']
    ]},
    {title:'拾遗',line:'它记得我的掌纹。我还没有手的时候，它就记得了。',
     alt:'一枚刻有菱形纹章的遗器悬在张开的掌心。',
     moves:[
        ['F','扫描','寻找遗物','扫描会标出附近的遗器、记录和巡界者。','KeyF',753,299,'M573 504 Q577 358 753 299'],
        ['E','交互','拾取与交谈','走近光点。拾起遗器，读拓片，或听一段旧日的声音。','KeyE',971,312,'M870 643 Q862 452 971 312'],
        ['滚轮 / 1–8','切换','换用遗器','滚轮依次轮换。数字键可以直接选取前八件。','Wheel Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8',1183,579,'M1031 472 Q1156 458 1183 579'],
        ['Tab','行囊','查阅行囊','在「成长」分配点数，在「刻印」佩戴已收集的印记。','Tab',861,843,'M507 796 Q675 732 861 843']
    ]},
    {title:'凿壁',line:'石屑落了很久。最后落下来的是一朵白花。',
     alt:'掌中迸出光芒，凿开的墙后生长着一片森林。',
     moves:[
        ['左键 / X','施放','以遗器破壁','对准一面墙施放。碎块脱落后，试着穿过缺口。','KeyX Left',812,548,'M545 620 Q686 542 812 548'],
        ['Q','共振','震碎周围结构','共振会消耗 35 点能量。脚下的路也会裂开。','KeyQ',1161,382,'M810 550 Q980 397 1161 382'],
        ['按住 B','按住复原','修补裂口','瞄准凿出的裂口，保持按住，直到墙面合拢。','KeyB',1320,219,'M1409 441 Q1333 367 1320 219',820]
    ]},
    {title:'倒悬',line:'我落向天上那片海。水里的火，仍旧朝我脚下烧。',
     alt:'倒置的行旅者穿过海面，天与地在水中相接。',
     moves:[
        ['G','倒转','颠倒重力','只在无岸海生效。站在开阔处，向头顶的海落下。','KeyG',795,287,'M788 768 C1100 751 1114 271 795 287'],
        ['T','地图 · 往返','往返海与深城','回到另一边上次停下的地方。两地各自保留你的足迹。','KeyT',1180,462,'M557 550 Q828 431 1180 462'],
        ['M','行囊 · 地图','展开立体地图','拖动地图转向，选择一处地点，放下路标。','KeyM',446,472,'M654 273 Q454 314 446 472'],
        ['PgUp / PgDn','地图 · ＋ −','切换地图高度','在海域查看两面海，在深城逐层寻找落脚点。','PageUp PageDown',1033,208,'M984 792 Q1332 470 1033 208']
    ]},
    {title:'归返',line:'我回到第一次醒来的地方。桥上只有一行来时的脚印。',
     alt:'一人穿过层层拱门，循着桥灯返回最初的泊处。',
     moves:[
        ['按住 R','按住归返','回到落脚点','迷路或失足时按住。归返会结束正在进行的叩钟挑战。','KeyR',813,395,'M766 853 Q996 653 813 395',770],
        ['Esc / P','Ⅱ','暂停与保存','暂停时自动保存。可在设置中开启「静观模式 · 停战」。','KeyP',1118,766,'M930 538 Q1106 572 1118 766'],
        ['H',null,'收起双手和界面','再按一次恢复。可以站在原地，等海静下来。','KeyH',915,744,'M796 785 Q871 799 915 744'],
        ['I','暂停 · 图解','重读图解','旅途中随时可以翻回这里，合上书，仍在原处。','KeyI',573,645,'M756 801 Q599 803 573 645']
    ]},
    {title:'叩钟',line:'我敲了一下。城里所有的钟，都在等第二下。',
     alt:'悬钟之后，司辰者睁开巨眼。两圈光沿着桥面逐次漫开。',
     moves:[
        ['E','交互','唤醒司辰者','从深城沿桥直行，在中庭的悬钟前叩钟。也可以绕过去。','KeyE',238,492,'M587 651 Q302 713 238 492'],
        ['A / D','左右推杆','避开列星','星光散开时向左右移动。脚下出现圆印时，离开圆心。','KeyA KeyD',576,699,'M1171 761 Q886 681 576 699'],
        ['空格','跃','跃过光环','等光环靠近再跳。第二道会晚些到，落地后再起跳。','Space',1012,813,'M1344 834 Q1150 544 1012 813'],
        ['左键 / X','施放','瞄准核心','趁收势反击。黑潮瞄准浪腹，溟冠瞄准双眼，空钟瞄准钟盘。','KeyX Left',872,383,'M1077 410 L872 383']
    ]},
    {title:'登塔',line:'塔上没有人。我上了一层，桥下又多了一片天。',
     alt:'云中拱廊层叠而上，行旅者越过石桥，日轮上悬着三枚印。',
     moves:[
        ['E','交互','触碰日轮','从云桥直行，触碰日轮入塔。第二、五、七层在祭坛解读《神曲》。','KeyE',1058,502,'M634 673 Q838 651 1058 502'],
        ['1 / 2 / 3','点选一项','选一份馈赠','通过一层后，触碰出口的日轮。在三份馈赠中任选一份。','Digit1 Digit2 Digit3',1058,241,'M891 305 Q968 249 1058 241'],
        ['Tab / M','行囊','查阅登塔记录','每次进入新楼层都会留下记录。登塔和自由探索分开保存。','Tab KeyM',726,193,'M700 414 C615 369 655 242 726 193'],
        ['按住 R','按住归返','回到本层落脚点','失足时可以回到本层落脚点。塔内承重的石桥不能凿穿。','KeyR',508,853,'M1011 695 Q784 714 508 853',770]
    ]}
];
// Print states follow the three keeper forms. Also read verbatim by the
// script-free field manual. The middle coordinate is the default mark.
const BELL_CUTS=[
    ["空钟","6","空钟的钟盘从高墙间升起。两圈光沿桥面逐次漫开。","瞄准钟盘","等空钟收势。瞄准胸前的巨眼，或两侧的钟盘。",[[539,345],[872,383],[1205,345]]],
    ["溟冠","6-reef","溟冠展开背鳍，肩头和胸前的眼睛望向桥上的人。","瞄准眼睛","等溟冠收起鳃冠。胸前、骨面和两肩的眼睛都能击中。",[[609,355],[873,436],[1137,355],[873,260]]],
    ["黑潮","6-tide","黑潮漫过断桥，一口残钟沉在浪腹，水滴却向上升。","瞄准浪腹","等黑潮塌落，朝残钟所在的浪腹施放。两侧厚实的水体也能击中。",[[683,419],[876,404],[1117,414]]]
];
class IllustratedGuide{
    constructor(app){
        this.app=app;this.page=0;this.ticket=0;this.focus=-1;
        this.bookmarks=new Map();
        this.root=$('guide');this.frame=$('guideFrame');
        this.index=$('guideIndex');this.rows=$('guideMoves');
        this.index.innerHTML=WAYFARER.map(({title},i)=>btn(ROMANS[i],'guide'+i,'','aria-label="'+title+'"')).join('');
        this.bind();
    }
    open(){
        this.returnTo=this.app.screen;
        const game=this.app.game;
        this.context=game?.tower?7:game?.boss||game?.near?.kind==='bell'?6:0;
        this.root.querySelector('[data-act="prologue"]').hidden=this.returnTo==='cinema'||!!game?.tower;
        this.root.querySelector('[data-act="allKeys"]').textContent=this.app.touch?'触屏总览':'键位总览';
        this.root.classList.toggle('still',!this.app.o.motion);
        this.app.set('guide');
        this.show(this.bookmarks.get(this.context)??this.context);
    }
    close(){
        if(this.root.classList.contains('expanded')){this.enlarge();return}
        this.dismiss();
        if(this.returnTo==='active')this.app.play();else this.app.set(this.returnTo);
    }
    dismiss(){
        this.clear();
        this.ticket++;
        $('guideArt').replaceChildren();
        this.root.classList.remove('expanded');
    }
    clear(){
        this.drag=null;this.lastJump=0;this.focus=-1;this.stopHold();
        clearTimeout(this.returnTimer);
        this.rows.querySelector('.inked')?.classList.remove('inked');
        $('guideTrace').classList.remove('show');
        $('guideLine').classList.remove('explain');
        $('guideLine').textContent=WAYFARER[this.page].line;
    }
    enlarge(){
        this.clear();
        const big=this.root.classList.toggle('expanded');
        $('guideFull').setAttribute('aria-label',big?'缩回图版':'放大图版');
        $('guideFull').innerHTML=icon(big?'less':'full');
    }
    async show(n){
        const id=this.page=mod(n,WAYFARER.length),leaf=WAYFARER[id],ticket=++this.ticket;
        this.bookmarks.set(this.context,id);
        this.clear();
        this.root.dataset.page=id;
        this.root.setAttribute('aria-busy','true');
        const cut=this.cut=id===6?BELL_CUTS[this.app.o.form]:null;
        this.moves=leaf.moves.filter(x=>!this.app.touch||x[1]);
        if(cut){
            const [key,touch,,,keys]=this.moves[3];
            const [x,y]=cut[5][1];
            this.moves[3]=[key,touch,cut[3],cut[4],keys,x,y];
        }
        $('guideTitle').textContent=leaf.title;
        $('guideNumber').textContent='Tabula　'+ROMANS[id];
        this.rows.innerHTML=this.moves.map(([key,touch,title],i)=>{
            const label=this.app.touch?touch:key;
            return '<button data-rehearse="'+i+'">'+kbd(label)+'<span>'+title+'</span><i></i></button>';
        }).join('');
        [...this.index.children].forEach((button,k)=>button.setAttribute('aria-current',k===id?'page':'false'));
        $('guideSpread').scrollTop=0;
        const art=$('guideArt'),im=new Image();
        im.alt=cut?cut[2]:leaf.alt;im.decoding='async';im.draggable=false;
        try{
            const source=await assetSource('guide-'+(cut?cut[1]:id)+'.webp');
            if(ticket!==this.ticket)return;
            if(!source)throw Error('Missing print');
            im.src=source;
            await im.decode();
        }catch{
            if(ticket!==this.ticket)return;
            if(!im.naturalWidth){art.textContent='图版暂缺';this.root.setAttribute('aria-busy','false');return}
        }
        if(ticket!==this.ticket)return;
        art.replaceChildren(im);
        this.root.setAttribute('aria-busy','false');
    }
    turn(n){
        if(n===this.page)return;
        this.app.sound.play('page',.59);
        this.show(n);
    }
    action(act){
        if(act==='guideFull')this.enlarge();
        else if(act==='guidePrev')this.turn(this.page-1);
        else if(act==='guideNext')this.turn(this.page+1);
        else if(/^guide[0-7]$/.test(act))this.turn(+act.slice(5));
    }
    trace(i,held=false,choice=1){
        if(!this.moves[i]||this.app.screen!=='guide'||this.root.classList.contains('expanded'))return;
        this.stopHold();this.focus=i;
        const row=this.rows.children[i],m=this.moves[i],trace=$('guideTrace');
        this.rows.querySelector('.inked')?.classList.remove('inked');
        row.classList.add('inked');
        $('guideLine').classList.add('explain');
        $('guideLine').textContent=this.app.touch&&this.page===2&&i===2?'每点一次，换用行囊里的下一件遗器。':m[3];
        let [x,y,d]=m.slice(5,8);
        if(this.cut&&i===3){
            [x,y]=this.cut[5][choice];
            d='M1078 409 L'+x+' '+y;
        }else if(this.page===7&&i===1){
            x=1058+(choice-1)*169;y=241+64*abs(choice-1);
            d='M1058 448 Q'+x+' 388 '+x+' '+y;
        }
        $('tracePath').setAttribute('d',d);
        $('traceSeal').setAttribute('transform','translate('+x+' '+y+')');
        trace.classList.remove('show');
        void trace.getBoundingClientRect();
        trace.classList.add('show');
        this.app.sound.play('tick',.42,1+i*.085);
        clearTimeout(this.returnTimer);
        this.returnTimer=setTimeout(()=>this.clear(),5600);
        if(held&&m[8]){
            this.holding=row;
            row.style.setProperty('--hold',m[8]+'ms');
            row.classList.add('holding');
            this.heldTimer=setTimeout(()=>{
                row.classList.replace('holding','pressed');
                this.app.sound.play('discover',.29,1.29);
            },m[8]);
        }
    }
    stopHold(){
        if(this.holding)this.holding.classList.remove('holding','pressed');
        this.holding=null;
        clearTimeout(this.heldTimer);clearTimeout(this.glideTimer);
    }
    practise(code,held=false){
        let i=this.moves.findIndex(x=>x[4].split(' ').includes(code));
        if(i<0)return;
        if(code==='Space'&&this.page===1){
            const t=performance.now();
            if(this.lastJump&&t-this.lastJump<940){i=1;this.lastJump=0}else this.lastJump=t;
            this.trace(i);
            this.glideTimer=setTimeout(()=>this.trace(2,true),360);
        }else this.trace(i,held,this.page===7&&i===1?Number(code.at(-1))-1:1);
    }
    key(e){
        const code=e.code;
        if(code==='Escape'||code==='KeyI'){e.preventDefault();if(!e.repeat)this.close();return}
        if(code==='ArrowLeft'||code==='ArrowRight'){
            e.preventDefault();if(!e.repeat)this.turn(this.page+(code==='ArrowLeft'?-1:1));return;
        }
        if(e.repeat)return;
        if(code==='Enter'&&!e.target.closest('button')){e.preventDefault();this.turn(this.page+1);return}
        // Keep native Tab navigation. The jumping plate needs Space for practice.
        if(code==='Space'&&this.page!==1&&this.page!==6&&e.target.matches('button:focus-visible'))return;
        if(code!=='Tab'&&this.moves.some(x=>x[4].split(' ').includes(code)))e.preventDefault();
        this.practise(code,true);
    }
    bind(){
        this.rows.addEventListener('pointerdown',e=>{
            const row=e.target.closest('[data-rehearse]');
            if(!row||e.button!==0)return;
            row.setPointerCapture(e.pointerId);
            this.trace(+row.dataset.rehearse,true);
        });
        this.rows.addEventListener('click',e=>{
            const b=e.target.closest('[data-rehearse]');
            if(b&&e.detail===0)this.trace(+b.dataset.rehearse);
        });
        this.frame.addEventListener('pointerdown',e=>{
            if(e.target.closest('button'))return;
            this.drag={id:e.pointerId,x:e.clientX,y:e.clientY};
            this.frame.setPointerCapture(e.pointerId);
            if(e.pointerType==='mouse')this.practise(e.button===2?'Right':'Left');
        });
        this.frame.addEventListener('pointermove',e=>{
            const p=this.drag;if(!p||p.id!==e.pointerId||p.look)return;
            if(abs(e.clientX-p.x)+abs(e.clientY-p.y)>12){
                if(e.pointerType==='mouse'||abs(e.clientX-p.x)<abs(e.clientY-p.y))this.practise('Look');
                p.look=true;
            }
        });
        this.frame.addEventListener('wheel',e=>{
            if(this.page===2){e.preventDefault();this.practise('Wheel')}
        },{passive:false});
        const release=e=>{
            const p=this.drag;
            this.stopHold();this.drag=null;
            if(e.type!=='pointerup'||!p||p.id!==e.pointerId)return;
            const x=e.clientX-p.x,y=e.clientY-p.y;
            if(e.pointerType!=='mouse'&&abs(x)>max(42,abs(y)*1.35)){
                this.turn(this.page+(x<0?1:-1));return;
            }
            if(p.look||e.button!==0||this.root.getAttribute('aria-busy')==='true')return;
            const rect=this.frame.getBoundingClientRect();
            const u=1600*(e.clientX-rect.left)/rect.width,v=1000*(e.clientY-rect.top)/rect.height;
            let reach=145,hit=-1,choice=1;
            for(let i=0;i<this.moves.length;i++){
                const mark=this.moves[i];
                const test=(a,b,n)=>{
                    const d=hypot(u-a,v-b);
                    if(d<reach){reach=d;hit=i;choice=n}
                };
                test(mark[5],mark[6],1);
                if(this.cut&&i===3)this.cut[5].forEach(([a,b],n)=>test(a,b,n));
                if(this.page===7&&i===1){test(889,305,0);test(1227,305,2)}
            }
            if(hit>=0)this.trace(hit,false,choice);
        };
        for(const name of ['pointerup','pointercancel'])this.root.addEventListener(name,release);
        window.addEventListener('blur',()=>{this.drag=null;this.stopHold()});
    }
}
