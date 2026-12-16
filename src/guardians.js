// A neutral cyclorama needs no world generation, terrain, water or save slot.
(async function browseGuardians(){
    W={isSea:()=>false,shadows:()=>0,orientedView:()=>0};
    // No terrain casts shadows here. A one-texel, cleared depth target
    // still gives the shared material shaders an unoccluded sky.
    const scenery=new Set(['basilica.vert','grove.vert','water.vert','seam.vert','pyre.vert']);
    class Studio extends Renderer{
        target(w,h,depth,shadow){
            return shadow?super.target(1,1,true,true):super.target(w,h,depth,shadow);
        }
        program(vs,fs,slot){
            if(scenery.has(vs)||fs==='dust.frag')return slot;
            return super.program(vs,fs,slot);
        }
        texture(field,file){
            // Only the specialised tower program samples this material.
            if(field==='alabaster')return;
            return super.texture(field,file);
        }
    }
    const stage=$('stage'),g=new Studio(stage);
    const loading=g.load(true);
    const PEOPLE=3,meshes=g.meshes;
    function prime(kind,form){
        if(!meshes||meshes.disabled||form===CITY_FORM||form===PEOPLE)return;
        const gel=form===GEL_FORM,base=3*kind+(gel?GEL_OFFSET:0);
        if(gel)meshes.queue(GEL_DENSITY,121);
        meshes.queue(base,113);meshes.queue(base+2,89);meshes.pump();
    }
    prime(0,GEL_FORM);
    await Promise.all([loading,g.prepareWorld(false,false)]);
    g.climate[4]=.15;g.aquarium=true;
    let form=GEL_FORM,remember=null,voice=0;
    const base=[0,1570,0],sitter={eye:plus(base,Z,6)};
    const voices=[
        '浇到今天，回来一看，第一段墙已经是一片森林。',
        '每上一层楼，我就年轻一天。',
        '隔着这点儿空处，那一声怎么走了这么多年呢。',
        '我在上面那片海里划船，下面那片海里也有一条船。',
        'CIEL。以前我们用这几个字母写“空”。',
        '上次你走了以后，我把画翻过来，背面坐着一个人在画我。'
    ];
    const seaNotes=[
        '螺壳下的触腕张开时，它已经盯上了你。躲到立柱后可以打断蓄力。',
        '沿鳐翼前缘亮起的光点能帮你看清它的转向。留意侧面。',
        '两只螯足向前探出时会齐射。胸口和两侧的眼睛都能击中。',
        '鲸背托着珊瑚礁。鲸须亮起时，瞄准正面或鳍根的双眼。',
        '三片帆鳍旋转收拢，随后沿直线突进。向侧面闪避，等它停顿再反击。',
        '灯海月收起伞裙时会用青光修复同伴。瞄准伞下的发光核心。',
        '蝶翼翻转，脚下随即落印。离开红圈，或凿掉印记下的地面。',
        '半血后鳃冠展开。瞄准胸口、骨面或双肩的眼睛。两圈潮汐要分两次跳过。'
    ];
    const gelNotes=[
        '断拱下垂着一枚铅锤。胶质摊平，铅锤亮起时，退到柱后。',
        '它身体里的桥从中间断了。薄边抬起时，避开它横掠的方向。',
        '两枚封印隔着一层紫水，相向转动。两端同时鼓胀后，会射出三束光弹。',
        '一段有窗的墙还在下沉。石泥抬高时，向侧面移动避开扇形齐射。',
        '一根晷针在蓝色的水里翻转。看见细长的尾迹时，闪到两条红线外。',
        '墙后长出的白花，在水里迟迟不谢。悬滴上缩时会修复同伴，瞄准花所在的胶囊。',
        '一头是旋梯，另一头是空。瞄准旋梯所在的厚部，脚下出现印记时离开红圈。',
        '浪腹里，一口碎钟正在倒走。半血后分两次跳过波环，等黑潮塌落时反击。'
    ];
    const notes=[
        '断桥两端抬起，眼睑随之张开。借石柱遮住它的视线。',
        '翼骨由桁架相连，外层长羽随振翅收拢。留意绕到侧面的鸦翼。',
        '两扇铁门打开时会射出三束光弹。门上的双印也能击中。',
        '两肩托着高塔和吊臂。瞄准胸口或桥面前的两枚肩轮。',
        '三臂合拢后沿直线突进。横移避开，趁它停顿时反击。',
        '青色吊灯升起时会修复同伴。迎着灯光寻找中央镜片。',
        '漏斗倒转时脚下会出现印记。移出红圈，或凿掉印记下的地面。',
        '半血后双塔展开，连续两次跳跃躲开光环。胸口、面具和两侧钟盘都能击中。'
    ];
    // Full width, full height and visual centre measured in local units.
    const bounds=[[6.6,4.66,.12],[10.3,5.69,.58],[5.32,5.49,.51],[8.67,5.56,.59],
        [7.6,7.57,0],[6,5.96,.21],[6.79,6.76,0],[10.85,7.61,1.21]];
    const pointers=new Map(),nav=$('roster'),actions=$('actions'),scrub=$('scrub');
    // Keep the original gaze angle at a fixed close distance. Zooming out
    // should never switch an exhibited object to a distant world mesh.
    const virtualEye=add(base,[0,-1,10.5]);
    let kind=0,actor,yaw=0,pitch=0,zoom=1,cursor=0,total=0,sequence,playing=true;
    let fresh=0,stamp=performance.now(),selected=-1,completed=0,composition;
    const warm=()=>{fresh=8};
    const zoomTo=n=>{zoom=clamp(n,.48,3.45);$('size').textContent=round(100*zoom)+'%';warm()};
    function portraitView(index){
        if(index>=0){yaw=[0,-PI*.5,PI][index];pitch=-.023;g.prev=null}
        if(selected!==index){
            selected=index;
            Array.from(actions.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
        }
        warm();
    }
    function reset(){
        yaw=[-.115,.142,-.22,.185,-.143,.18,-.125,.031][kind];pitch=.104;
        if(form===REEF_FORM){
            yaw=[-.32,.289,-.245,.59,-.396,.26,-.16,.069][kind];
            pitch=[-.211,-.33,-.067,-.17,.114,.046,-.045,.027][kind];
        }else if(form===GEL_FORM){
            yaw=[-.298,.263,-.276,.396,-.881,.281,-.112,.076][kind];
            pitch=[-.185,-.593,-.137,-.19,-.039,-.038,-.108,-.076][kind];
        }
        if(form===PEOPLE)portraitView(0);
        zoomTo(1);g.prev=null;
    }
    function play(wanted){
        playing=wanted;$('toggle').textContent=playing?'暂停':'播放';warm();
    }
    function label(){
        composition=null;
        const entry=form===PEOPLE?RESIDENTS[kind]:null;
        $('name').textContent=entry?entry.name+' · '+entry.alias:foeName(kind,form);
        $('desc').textContent=entry?voices[kind]:[notes,seaNotes,gelNotes][form][kind];
        $('no').textContent=ROMANS[(entry?24:[16,8,0][form])+kind];
        $('people').setAttribute('aria-pressed',!!entry);
        $('gel').setAttribute('aria-pressed',form===GEL_FORM);
        $('reef').setAttribute('aria-pressed',form===REEF_FORM);
        $('city').setAttribute('aria-pressed',form===CITY_FORM);
        Array.from(nav.children).forEach((b,i)=>{
            b.hidden=!!entry&&i>=RESIDENTS.length;
            if(!b.hidden)b.lastChild.textContent=entry?RESIDENTS[i].name:i===KEEPER?'司辰者':foeName(i,form);
        });
    }
    function style(value){
        if(form===value)return;
        if(value===PEOPLE){
            remember={kind,cursor,zoom,pitch,yaw};form=value;select(voice);return;
        }
        if(form===PEOPLE){
            voice=kind;form=value;select(remember.kind);
            ({cursor,pitch,yaw}=remember);zoomTo(remember.zoom);return;
        }
        form=value;label();g.prev=null;warm();prime(kind,form);
        nav.children[kind].scrollIntoView({block:'nearest',inline:'nearest'});
    }
    $('people').onclick=()=>style(PEOPLE);
    $('gel').onclick=()=>style(GEL_FORM);
    $('reef').onclick=()=>style(REEF_FORM);
    $('city').onclick=()=>style(CITY_FORM);
    function select(i){
        const visiting=form===PEOPLE;
        kind=mod(i,visiting?RESIDENTS.length:ENEMIES.length);
        const e=ENEMIES[kind],boss=kind===KEEPER;
        prime(kind,form);
        if(!visiting){
            actor=makeFoe('display',kind,base,.67);actor.seen=virtualEye;
            actor.face=Z;actor.act=1;
        }
        label();
        Array.from(nav.children).forEach((el,j)=>el.setAttribute('aria-current',j===kind));
        nav.children[kind].scrollIntoView({block:'nearest',inline:'nearest'});
        total=cursor=0;selected=-1;actions.replaceChildren();
        const set=visiting?[['正面',4],['侧面',4],['背面',4]]:boss?['wake','fan','sweep','toll','split','tide','rest'].map(m=>{
            const a=CLOCK_MOVES[m];
            return [a.name,a.time+(a.active||0),m];
        }):[['巡行',2.63],['蓄力',e.wind],[['注视','掠击','齐射','列阵','突进','修复','落印'][kind],kind===SHUTTLE?.57:.3],['收势',kind===SHUTTLE?1.1:.61]];
        sequence=set.map(([label,span,move],index)=>{
            const start=total;total+=span;
            const b=document.createElement('button');b.textContent=label;
            b.onclick=()=>{
                if(visiting)return portraitView(index);
                cursor=start+span*(playing?.02:.7);
                warm();
            };
            actions.append(b);return {start,span,move,index};
        });
        scrub.max=total;
        reset();
    }
    function pose(t){
        const step=sequence.find(m=>cursor<m.start+m.span)||sequence.at(-1);
        const {index,start,span,move}=step,dt=cursor-start,f=clamp(dt/span);
        if(form!==PEOPLE&&selected!==index){
            selected=index;
            Array.from(actions.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
            actions.children[index].scrollIntoView({block:'nearest',inline:'nearest'});
        }
        const clock=v=>pad(floor(v/60))+':'+pad(floor(v%60));
        const value=clock(cursor)+' / '+clock(total);
        if($('time').textContent!==value)$('time').textContent=value;
        scrub.value=cursor;
        g.begin();
        if(form===PEOPLE){
            resident(g.props,g.sparks,{type:kind,p:base},t,sitter,false);
            g.light(add(base,[2.1,2.85,2]),[.94,.842,.69],6);
            g.light(add(base,[-2.26,.16,1.26]),[.372,.581,.856],5.7);
            g.light(add(base,[0,1.125,-2.18]),[.73,.811,1.16],6);
            return;
        }
        const a=actor,unit=ENEMIES[kind];
        if(kind===KEEPER){
            a.move=move;a.clock=dt;a.act=index>=4?2:1;a.previous='tide';
            a.side=-1;
        }else{
            a.charge=index===1?max(.0001,span-dt):0;
            a.target=index===1?virtualEye:null;
            a.mode=['patrol','windup',kind===SHUTTLE?'dash':'recover','recover'][index];
            a.recover=index>1?(index===2?1:1-f)*(kind===1?.24:kind===SHUTTLE?1.1:.55):0;
            a.flash=form!==GEL_FORM&&index===2&&f<.25?.104*(1-4*f):0;
            a.dash=kind===SHUTTLE&&index===2?{dir:norm(sub(virtualEye,base))}:null;
            a.flips=index<2?0:1;
            a.turns=index<2?0:3.3+(index===2?dt:.57)*12;
            a.ally=kind===LANTERN&&index>0&&index<3;
        }

        if(form===GEL_FORM)queueGel(g,a,virtualEye,t,false);
        else if(form===REEF_FORM)queuePelagic(g,a,virtualEye,t,false);
        else{
            drawDistrict(g.world,a,virtualEye,t,false);
            if(kind===KEEPER)keeperModel(g.props,g.sparks,a,t);
            else if(kind>=SHUTTLE)lesserMachine(g.props,g.sparks,a,virtualEye,t,false);
            else sentinel(g.props,g.sparks,a,virtualEye,t,false);
        }
        const k=unit.rad;
        g.light(add(base,[2.12*k,2.81*k,3.83*k]),[1.19,1.02,.818],8.64*k);
        g.light(add(base,[-3.13*k,-k,1.74*k]),[.43,.65,.91],6.4*k);
        g.light(add(base,[k,k,-k*3.3]),[1.04,.868,.61],6.71*k);
    }
    function compose(){
        const ratio=innerWidth/innerHeight,wide=innerHeight<=600&&ratio>1;
        const compact=!wide&&(innerWidth<=850||innerHeight<=600);
        const [w,h,rise]=form===PEOPLE?[3.91,4.12,.05]:form===GEL_FORM?GELS[kind][4]:
            form===REEF_FORM?PELAGIC[kind][5]:bounds[kind];
        let y=wide?.462:.438,height=wide?.648:.678;
        if(compact){
            // Reserve the measured legend, including an extra line for names
            // on narrow phones. Do not query layout in the animation loop.
            const top=nav.getBoundingClientRect().bottom+5;
            const bottom=$('title').getBoundingClientRect().top-6;
            y=(top+bottom)*.5/innerHeight;
            height=clamp((bottom-top)/innerHeight,.22,.71);
        }
        const x=compact?.5:wide?.59:.57;
        return {ratio,x,y,rise,extent:max(h/height,w/(ratio*(compact?.932:.742)))};
    }
    const reframe=()=>{composition=null;warm()};
    function draw(){
        const {ratio,x,y,rise,extent}=composition??=compose(),k=form===PEOPLE?1:actor.radius;
        const focus=form===PEOPLE?rise+smooth(1.14,3.35,zoom)*(kind===4?.49:.361):rise;
        const distance=k*(extent/(2*Math.tan(23*DEG))+.73)/zoom;
        const cam=frame(O,yaw,pitch,46,ratio);
        cam.eye=plus(plus(plus(plus(base,Y,focus*k),cam.f,-distance),cam.r,(1-2*x)*cam.tx*distance),cam.u,(2*y-1)*cam.ty*distance);
        pose(5.4+cursor);
        g.render(cam,5.4+cursor,{quality:2,resolution:1,grain:true});
    }
    function animate(now){
        const dt=clamp((now-stamp)*.001,0,.08);stamp=now;
        if(playing)cursor=mod(cursor+dt,total);
        if(meshes&&completed!==meshes.completed){
            completed=meshes.completed;g.prev=null;warm();
        }
        if(playing||fresh>0){draw();fresh--}
        requestAnimationFrame(animate);
    }
    ENEMIES.forEach((e,i)=>{
        const b=document.createElement('button'),n=document.createElement('i');
        n.textContent=pad(i+1);b.append(n,i===KEEPER?'司辰者':e.name);
        b.onclick=()=>select(i);nav.append(b);
    });
    $('plus').onclick=()=>zoomTo(zoom*1.21);
    $('minus').onclick=()=>zoomTo(zoom/1.21);
    $('home').onclick=stage.ondblclick=reset;
    $('toggle').onclick=()=>play(!playing);
    scrub.oninput=()=>{play(false);cursor=Number(scrub.value)};
    stage.onwheel=event=>{event.preventDefault();zoomTo(zoom*exp(-event.deltaY*.0012))};
    stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])};
    stage.onpointermove=e=>{
        const prev=pointers.get(e.pointerId);if(!prev)return;
        const point=[e.clientX,e.clientY];
        if(pointers.size===2){
            const other=Array.from(pointers.values()).find(p=>p!==prev);
            const gap=p=>hypot(p[0]-other[0],p[1]-other[1]);
            zoomTo(zoom*gap(point)/max(1,gap(prev)));
        }else{
            if(form===PEOPLE&&(point[0]!==prev[0]||point[1]!==prev[1]))portraitView(-1);
            yaw-=(point[0]-prev[0])*.008;pitch=clamp(pitch+(point[1]-prev[1])*.007,-1.44,1.44);warm();
        }
        pointers.set(e.pointerId,point);
    };
    stage.onlostpointercapture=stage.onpointercancel=stage.onpointerup=e=>pointers.delete(e.pointerId);
    window.addEventListener('resize',reframe);
    document.fonts.ready.then(reframe);
    window.addEventListener('keydown',e=>{
        if(e.ctrlKey||e.metaKey||e.altKey)return;
        if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();play(!playing)}
        if(e.target===scrub&&e.key.startsWith('Arrow'))return;
        if(e.key==='ArrowRight'||e.key==='ArrowLeft')select(kind+(e.key==='ArrowRight'?1:-1));
        if(/^[1-8]$/.test(e.key)&&(form!==PEOPLE||+e.key<=RESIDENTS.length))select(+e.key-1);
        if(e.key==='0')reset();
    });
    select(0);play(!matchMedia('(prefers-reduced-motion: reduce)').matches);
    draw();$('load').hidden=true;requestAnimationFrame(animate);
})().catch(error=>{$('load').textContent=error.message||'图鉴加载失败';console.error(error)});
