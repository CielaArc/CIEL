const icon=(name,cl='ic')=>'<svg class="'+cl+'" aria-hidden="true"><use href="#'+name+'"/></svg>';
const btn=(label,act,style='ghostButton',extra='')=>'<button class="'+style+'" data-act="'+act+'" '+extra+'>'+label+'</button>';
const kbd=s=>'<kbd>'+s+'</kbd>';
const stampTime=t=>pad(floor(t/3600))+' h　'+pad(floor(t/60)%60)+' m';
const signed=(v,m=false)=>v===0?(m?'±':'')+'0':v>0?'+'+v:'−'+abs(v);
const stageName=c=>AREAS[areaAt(c)][0];
function worldSeed(v){
    const t=v.trim();
    if(!t)return crypto.getRandomValues(new Uint32Array(1))[0];
    if(/^\d+$/.test(t))return Number(t)>>>0;
    let n=2166136261;for(const ch of t)n=Math.imul(n^ch.codePointAt(0),16777619);return n>>>0;
}
function glyph(type){
    let forms=[
        '<path d="M32 3 38 36 32 61 26 36ZM13 32h38M32 3v58"/><circle cx="32" cy="32" r="17"/><circle cx="32" cy="32" r="11" stroke-dasharray="2 3"/>',
        '<circle cx="32" cy="32" r="21"/><circle cx="32" cy="32" r="17"/><circle cx="32" cy="32" r="8"/><path d="M32 11 42 3M47 17l13 1M53 32l8 9M47 47l-1 13M32 53 22 61M17 47 4 46M11 32 3 22M17 17 18 4"/>',
        '<path d="m32 5 22 13v28L32 59 10 46V18Zm0 0v54M10 18l44 28M10 46l44-28M32 15l14 9v16L32 49l-14-9V24Z"/>',
        '<circle cx="32" cy="32" r="20"/><circle cx="32" cy="32" r="15"/><path d="M32 2v10m0 40v10M2 32h10m40 0h10M11 11l7 7m28 28 7 7m-42 0 7-7m28-28 7-7M32 19l5 13-5 13-5-13Z"/>',
        '<path d="M22 7h20v50H22ZM17 12h30M17 51h30M32 19l6 13-6 13-6-13ZM11 16v27m42-22v27M7 31h8m34 0h8"/>',
        '<path d="M32 59V43C7 40 5 20 5 20s10 .2 17 8M32 43c25-3 27-23 27-23s-10 .2-17 8M32 43C12 24 18 10 18 10l9 7M32 43C52 24 46 10 46 10l-9 7M32 4S47 24 32 43C17 24 32 4 32 4ZM23 52h18"/>',
        '<path d="M18 3Q63 31 18 61Q43 31 18 3ZM20 15v34m-7-17h35m-5-6 7 6-7 6"/>',
        '<path d="M17 25a15 15 0 1 1 30 0q0 14 8 19H9q8-5 8-19ZM23 26v11m18-11v11M9 49h46m-28 0a5 6 0 0 0 10 0M32 16v18M28 10a4 4 0 1 1 8 0"/>'
    ];
    return '<svg class="relicGlyph" viewBox="0 0 64 64">'+forms[type]+'</svg>';
}
function menuHtml(items){
    return items.map(([s,a],i)=>'<button data-act="'+a+'" class="choice '+(i===0?'selected':'')+'"><span class="choiceText">'+s+'</span></button>').join('');
}
function slider(k,label,options,a,b,step,unit='%'){
    const v=options[k];
    return '<div class="settingRow"><label for="set-'+k+'">'+label+'</label><div><input type="range" id="set-'+k+'" data-opt="'+k+'" min="'+a+'" max="'+b+'" step="'+step+'" value="'+v+'"><output>'+round(unit==='%'?v*100:v)+unit+'</output></div></div>';
}
function toggle(k,label,o){
    return '<div class="settingRow"><label for="set-'+k+'">'+label+'</label><label class="switch"><input type="checkbox" id="set-'+k+'" data-opt="'+k+'"'+(o[k]?' checked':'')+'></label></div>';
}
function picker(k,label,o,choices){
    return '<div class="settingRow"><label for="set-'+k+'">'+label+'</label><select id="set-'+k+'" data-opt="'+k+'">'+choices.map((s,i)=>'<option value="'+i+'"'+(i===o[k]?' selected':'')+'>'+s+'</option>').join('')+'</select></div>';
}
function showAlert(message,ms=3100){
    const a=$('alert');a.textContent=message;a.hidden=false;
    clearTimeout(showAlert.timer);showAlert.timer=setTimeout(()=>a.hidden=true,ms);
}
class Interface{
    constructor(app){
        this.app=app;this.tab=0;this.selectedNote=0;this.dreamBook=false;this.selectedDream=-1;this.selectedRelic=0;this.actionTime=0;
        this.menuIndex=0;this.queued=[];this.lastToast=0;this.bannerTime=-10;this.gainEnd=0;this.saveEnd=0;
        this.drag=null;this.spin=0;this.tilt=.24;this.angle=-.68;this.mapTilt=.47;this.lastWep=-1;this.zoom=1;
        this.pointing=[];this.mouse=[-1,-1];this.inRecord=false;
        this.bind();
    }
    get game(){return this.app.game}
    bind(){
        document.addEventListener('click',e=>{
            let el=e.target.closest?.('[data-act]');
            if(!el||el.disabled||el.closest('[hidden]'))return;
            e.preventDefault();e.stopPropagation();this.app.action(el.dataset.act);
        });
        document.addEventListener('pointermove',e=>{
            const el=e.target.closest?.('.choice');
            if(el&&!el.classList.contains('selected')&&e.pointerType!=='touch'){
                this.choose([...el.parentElement.children].indexOf(el));this.app.sound.play('tick',.54);
            }
        });
        document.addEventListener('focusin',e=>{
            if(e.target.matches?.('.choice'))this.choose([...e.target.parentElement.children].indexOf(e.target));
        });
        $('panel').addEventListener('input',e=>{
            const el=e.target,k=el.dataset.opt;if(!k)return;
            const v=el.type==='checkbox'?el.checked:Number(el.value);
            if(el.type==='range')el.nextElementSibling.textContent=k==='fov'?v+'°':round(v*100)+'%';
            this.app.o[k]=v;
            if(k==='resolution')this.app.o.autoResolution=false;
            if(k==='autoResolution'||k==='resolution')this.app.scaleFactor=1;
            if(k==='resolution')$('set-autoResolution').checked=false;
            if(k==='volume'||k==='music'){
                this.app.sound.muted=false;this.app.sound.enable();this.app.sound.set();this.syncTools();
            }
            if(k==='quality')this.app.renderer.dirty=true;
            this.app.optionsChanged();
        });
        $('modal').addEventListener('click',e=>{if(e.target===$('modal'))this.app.back()});
        document.addEventListener('fullscreenchange',()=>this.syncTools());
        document.addEventListener('pointerdown',e=>{
            if(!['modelStage','atlas'].includes(e.target.id))return;
            if(e.target.id==='atlas'&&this.drag?.kind==='atlas'&&this.drag.id!==e.pointerId){
                const a=this.drag;
                a.other={id:e.pointerId,x:e.clientX,y:e.clientY};
                a.move=9;a.distance=max(8,hypot(a.x-e.clientX,a.y-e.clientY));a.zoom=this.zoom;
                e.target.setPointerCapture(e.pointerId);return;
            }
            this.drag={x:e.clientX,y:e.clientY,kind:e.target.id,id:e.pointerId,move:0};e.target.setPointerCapture(e.pointerId);
        });
        document.addEventListener('pointermove',e=>{
            this.mouse=[e.clientX,e.clientY];let a=this.drag;
            if(!a)return;
            if(a.other){
                const point=e.pointerId===a.id?a:e.pointerId===a.other.id?a.other:null;
                if(!point)return;
                point.x=e.clientX;point.y=e.clientY;
                this.zoom=clamp(a.zoom*hypot(a.x-a.other.x,a.y-a.other.y)/a.distance,.57,2.51);return;
            }
            if(e.pointerId!==a.id)return;
            let dx=e.clientX-a.x,dy=e.clientY-a.y;
            if(a.kind==='atlas'){
                this.angle+=dx*.006;this.mapTilt=clamp(this.mapTilt+dy*.003,.12,.97);
            }else{this.spin+=dx*.011;this.tilt=clamp(this.tilt+dy*.009,-1.21,1.21)}
            a.x=e.clientX;a.y=e.clientY;a.move+=abs(dx)+abs(dy);
        });
        document.addEventListener('pointerup',e=>{
            if(!this.drag)return;
            if(e.pointerId===this.drag.other?.id){this.drag.other=null;return}
            if(e.pointerId!==this.drag.id)return;
            if(this.drag.other){Object.assign(this.drag,this.drag.other,{other:null});return}
            if(this.drag.kind==='atlas'&&this.drag.move<8&&this.app.screen==='journal'){
                let closest=Infinity,el=null;
                for(let h of this.pointing){let d=hypot(e.clientX-h.x,e.clientY-h.y);if(d<closest&&d<=h.r+(e.pointerType==='touch'?6:0)){closest=d;el=h}}
                if(el){this.mapSelected=el.cell;this.mapType=el.type;this.mapInfo();this.app.sound.play('tick')}
            }
            this.drag=null;
        });
        document.addEventListener('pointercancel',()=>this.drag=null);
        window.addEventListener('blur',()=>this.drag=null);
        document.addEventListener('wheel',e=>{
            if(e.target.id==='atlas'){
                e.preventDefault();this.zoom=clamp(this.zoom*exp(-e.deltaY*.001),.57,2.51);
            }
        },{passive:false});
    }
    syncTools(){
        const muted=this.app.sound.muted||this.app.o.volume===0;
        document.querySelector('[data-act="mute"]').innerHTML=icon(muted?'mute':'sound');
        document.querySelector('[data-act="full"]').innerHTML=icon(document.fullscreenElement?'less':'full');
    }
    home(){
        const saved=this.app.saved;
        const tower=['象牙巨塔','tower'];
        $('homeMenu').innerHTML=menuHtml([...(saved?[['继续探索','start'],tower,['新的世界','new']]:
            [tower,['无岸海','seaStart'],['深城','start']]),['铜版画廊','gallery'],['操作图解','help'],['设置','settings'],['存档管理','storage']]);
        this.menuIndex=0;this.syncTools();
    }
    pause(){
        if(this.game.tower){
            $('pauseMenu').innerHTML=menuHtml([['继续登塔','resume'],['登塔记录','towerLog'],['重新登塔','restartTower'],['操作图解','help'],['设置','settings'],['保存并回到标题','home']]);
            $('pauseDetail').innerHTML='<span>'+this.game.title+'</span><em>'+towerTime(this.game.s.time)+'</em>';
            this.menuIndex=0;return;
        }
        $('pauseMenu').innerHTML=menuHtml([['继续探索','resume'],['行囊与地图','inventory'],[this.game.sea?'沉入深城':'前往无岸海','cross'],['象牙巨塔','tower'],['操作图解','help'],['设置','settings'],['保存并回到标题','home']]);
        const s=this.game.s;
        $('pauseDetail').innerHTML='<span>'+AREAS[this.game.area][0]+'</span><em>'+stampTime(s.time)+'</em>';
        this.menuIndex=0;
    }
    choose(n){
        const choices=[...$(this.app.screen==='home'?'homeMenu':'pauseMenu').children];
        this.menuIndex=mod(n,choices.length);
        choices.forEach((el,i)=>el.classList.toggle('selected',i===this.menuIndex));
        if(document.activeElement?.matches('.choice:focus-visible,#utility button:focus-visible'))choices[this.menuIndex]?.focus({preventScroll:true});
    }
    enter(){
        let b=$(this.app.screen==='home'?'homeMenu':'pauseMenu').children[this.menuIndex];
        if(b)this.app.action(b.dataset.act);
    }
    panel(title,en,html){
        $('panel').innerHTML='<div class="panelTitle"><em>'+en+'</em><h2 id="panelName">'+title+'</h2></div>'+html;
        $('panel').scrollTop=0;
    }
    landing(){
        const g=this.game,b=$('areaBanner');
        b.children[0].textContent='ASCENT　'+pad(g.level)+' / 08';
        b.children[1].textContent=g.title;b.children[2].hidden=true;
        this.bannerTime=g.t;
    }
    spire(kind){
        const g=this.game;
        const record=towerRecord();
        const strip=(level,done=false)=>'<div class="climbRoute">'+SPIRE.slice(1).map(([name],i)=>
            '<i class="'+(done||i+1<level?'passed':i+1===level?'here':'')+'" title="'+name+'">'+pad(i+1)+'</i>').join('')+'</div>';
        const row=html=>'<p class="climbLine">'+html+'</p>';
        const buttons=html=>'<div class="panelButtons">'+html+'</div>';
        const tally=r=>'已过 '+r.best+' 层　·　通关 '+r.wins+' 次'+(r.fastest?'　·　最快 '+towerTime(r.fastest):'');
        if(kind==='resume'||kind==='restart'){
            const resume=kind==='resume',a=resume?record.run:g.tower;
            this.panel(resume?'续登巨塔':'重新登塔','The ivory tower',strip(a.level)+
                row('第 '+pad(a.level)+' 层　·　'+SPIRE[a.level][0]+'　·　赐福 '+a.boons.length+' 项')+
                row(resume?'从本层入口继续。重新登塔会替换这次挑战。':'将重置本次挑战的赐福和楼层，保留最佳记录。')+
                buttons(btn(resume?'重新登塔':'取消',resume?'newTower':'back')+btn(resume?'继续登塔':'开始新一局',resume?'continueTower':'newTower','accentButton')));
            return;
        }
        if(kind==='draft'){
            this.panel('选取赐福','Ascent　'+pad(g.level)+' / 08',
                row(g.title+'　已通过　·　下一层　'+SPIRE[g.level+1][0])+
                '<div class="graceDeck">'+g.offers.map((id,i)=>{
                    const [name,desc,shape]=GRACES[id];
                    return '<button data-act="grace'+i+'"><em>'+pad(i+1)+'</em><span>'+glyph(shape)+'</span><strong>'+name+'</strong><small>'+desc+'</small></button>';
                }).join('')+'</div>'+row((this.app.touch?'点选一项':'按 1、2、3 或点选一项')+'　·　本局持续生效'));
            return;
        }
        const a=g.tower;
        const list=a.boons.map(id=>GRACES[id][0]).join('　·　')||'尚无赐福';
        if(kind==='end'){
            const won=g.ended==='won';
            this.panel(won?'日冕重明':'坠入云海',won?'Crown of light':'The fallen',
                strip(g.level,won)+row(won?'八重试炼已过。云上还有钟声。':'止步于第 '+pad(g.level)+' 层　·　'+g.title)+
                row('用时 '+towerTime(g.s.time)+'　·　击溃 '+g.s.kills+' 位守卫')+
                row(list)+row(a.peace?'静观之旅不计入登塔记录。':tally(g.record))+
                buttons(btn('回到标题','home')+btn('同种重试','retryTower')+btn('新一局','newTower','accentButton')));
            return;
        }
        const controls=this.app.touch?'交互触碰日轮，切换轮换遗器和近战。':'E 触碰日轮　·　Z 十字剑　·　C 双手刀　·　数字键换回遗器';
        const reason=['守卫的光弹飞行速度提高 28%。','守卫的生命提高 26%。','守卫造成的伤害提高 25%。'][g.waveMod];
        this.panel('登塔记录','Ivory tower　/　'+pad(g.level),
            '<div id="spireLog">'+strip(g.level)+row(g.title+'　·　'+SPIRE[g.level][5])+
            (!a.peace&&[1,6].includes(g.level)?row(g.rite+'　·　'+reason):'')+
            row(controls)+row('十字剑 · 圣痕消耗 24，短暂无敌，命中回复 12 生命。')+
            row('双手刀 · 月蚀消耗 38，震退周围守卫，清除近处光弹。')+
            row(this.app.touch?'点技能名释放，长按挥击连招。':'按住左键或 X 连击，Q 释放技能，按住 R 归返。')+
            row(g.s.gear.map((id,i)=>(i+1)+'　'+RELICS[id]).join('　 /　 '))+
            '<div class="graceList">'+a.boons.map(id=>'<div><b>'+GRACES[id][0]+'</b>'+GRACES[id][1]+'</div>').join('')+'</div>'+
            row(a.peace?'静观模式不计入最佳记录。':tally(g.record))+
            row('种子 '+a.seed+'　·　'+towerTime(g.s.time)+'　·　退出后从本层入口继续')+
            row('挑战失败会失去本局赐福。主世界的存档保持独立。')+
            buttons(btn('返回','back','accentButton'))+'</div>');
    }
    settings(){
        let o=this.app.o;
        this.panel('设置','Settings',
            '<div class="settingGrids"><div><h3>画面</h3>'+
            picker('quality','画质',o,['流畅','均衡','精细'])+
            slider('resolution','渲染比例',o,.5,1.5,.05)+toggle('autoResolution','动态分辨率',o)+
            slider('fov','视野',o,56,100,1,'°')+slider('exposure','亮度',o,.69,1.48,.01)+
            toggle('grain','胶片颗粒',o)+toggle('motion','动态效果',o)+
            picker('form','巡界者形态',o,['城塞','溟海','黏液'])+
            picker('hands','手部外观',o,['原手甲','绷带手','黑色手套'])+
            '</div><div><h3>声音与操作</h3>'+
            slider('volume','主音量',o,0,1,.01)+slider('music','音乐',o,0,1,.01)+
            slider('sensitivity','鼠标灵敏度',o,.25,2.6,.05)+toggle('invert','反转垂直视角',o)+
            toggle('compass','显示罗盘',o)+toggle('showRelic','常显遗器名',o)+toggle('peace','静观模式 · 停战',o)+'</div></div>'+
            '<div class="panelButtons">'+btn('恢复默认','defaults')+btn('完成','back','accentButton')+'</div>');
    }
    allKeys(){
        this.panel(this.app.touch?'触屏总览':'键位总览','Conspectus',
            '<div class="helpGrid">'+(this.app.touch?TOUCH_HELP:HELP).map(([k,v])=>'<div>'+kbd(k)+'<span>'+v+'</span></div>').join('')+'</div>'+
            '<div class="panelButtons">'+btn('返回图解','back','accentButton')+'</div>');
    }
    storage(){
        const s=this.app.saved;
        let text=s?'<div class="saveTile">'+icon('geo')+'<div><strong>世界 '+s.seed+'　·　共鸣 '+pad(s.rank)+'</strong><p>'+s.gear.length+' 件遗器　'+s.notes.length+' 张拓片　'+stampTime(s.time)+'</p></div>'+btn('导出存档','export','lineButton')+'</div>':
        '<p class="panelText">尚无本地记录。</p>';
        this.panel('存档管理','Archive',text+
            '<p class="panelText">收集、成长、落脚点与破坏痕迹自动保存在本机。更换设备或浏览器前请先导出存档。</p>'+
            '<div class="panelButtons">'+btn('导入存档','import')+btn('指定世界种子','new','lineButton')+btn('完成','back','accentButton')+'</div>');
    }
    newWorld(){
        const s=this.app.saved;
        this.panel('新的世界','New world',
            '<p class="panelText">世界种子</p>'+
            '<input type="text" id="seedText" maxlength="32" spellcheck="false" placeholder="随机种子" aria-label="世界种子">'+
            (s?'<p class="panelText warnText">进入后会替换本机当前存档。可在下方先导出旧世界。</p>':'')+
            '<div class="panelButtons">'+(s?btn('导出当前存档','export'):'')+btn('取消','back')+btn(s?'替换并进入':'开始探索','create','accentButton')+'</div>');
    }
    confirmImport(s){
        this.panel('导入存档','Restore', '<p class="panelText">世界 '+s.seed+'　／　共鸣 '+pad(s.rank)+'　／　'+s.notes.length+' 张拓片</p>'+
            (this.app.saved?'<p class="panelText warnText">确认后会替换当前世界的本地存档。</p>':'')+
            '<div class="panelButtons">'+(this.app.saved?btn('备份当前存档','export'):'')+btn('取消','back')+btn('确认导入','restore','accentButton')+'</div>');
    }
    lift(cell){
        this.liftTarget=[this.game.nextFloor(cell,1),this.game.nextFloor(cell,-1)];
        this.panel('折梯','The folded stair','<div class="liftOptions">'+this.liftTarget.map((pos,i)=>
            btn(icon('anchor')+'<span><strong>'+(i?'下行':'上行')+'　·　'+stageName(pos)+'</strong><small>区块　'+pos.join(' / ')+'</small></span><i>'+signed(pos[1]*108,true)+' m</i>','fold'+i,'ghostButton')).join('')+'</div><div class="panelButtons">'+btn('留在此层','back')+'</div>');
    }
    voice(n,reply=false){
        const g=this.game,s=g.s,who=RESIDENTS[n];this.speaker=n;
        const data=who.choices[s.answers[n]];
        const statement=reply?data[1]:who.voice;
        let html='<div class="voiceLayout"><div class="voicePhoto"><canvas id="voiceArt"></canvas></div><div class="voiceCopy"><small>回声室　／　'+ROMANS[n]+'　·　'+who.alias+'</small><p>'+statement+'</p></div></div>';
        if(!reply){
            html+='<div class="replyList">'+who.choices.map(([line,answer,ability,effect],id)=>
            btn('<b>'+line+'</b><span>'+ability+'　·　'+effect+'</span>','reply'+id,'lineButton')).join('')+'</div>';
        }else{
            html+='<div class="imprint"><b>'+data[2]+'</b><span>'+data[3]+'</span></div><div class="panelButtons">'+btn('继续探索','back','accentButton')+'</div>';
        }
        this.panel(who.name,'Voice of the void',html);loadPlate(who.plate);
    }
    journal(tab){
        this.drag=null;this.tab=tab;
        const s=this.game.s;
        $('pages').innerHTML=['遗器','成长','地图','拓片','刻印'].map((label,i)=>btn(icon(['resonance','piece','geo','folio','pin'][i])+label+(i===1&&s.points?'<sup>'+s.points+'</sup>':''),'tab'+i,tab===i?'selected':'')).join('');
        $('levelTop').innerHTML='共鸣　<em>'+pad(s.rank)+'</em>';
        $('bookContent').dataset.leaf=String(tab);
        if(tab===0)this.armory();
        else if(tab===1)this.growth();
        else if(tab===2)this.map();
        else if(tab===3)this.archive();
        else this.sealPage();
        $('bookContent').scrollTop=0;
    }
    armory(){
        let g=this.game,s=g.s;
        if(!s.gear.includes(this.selectedRelic))this.selectedRelic=g.activeId;
        const r=relic(this.selectedRelic);
        let rack='<div class="rackHead"><span></span>'+TONES.map(a=>'<span>'+a.name+'</span>').join('')+'</div>';
        rack+=FAMILIES.map((family,type)=>'<div class="rackRow"><div class="family">'+glyph(type)+'<span>'+family.name+'</span></div>'+
            TONES.map((tone,tier)=>{
                const id=type+tier*8,owned=s.gear.includes(id),a=relic(id),eq=g.activeId===id,index=s.gear.indexOf(id);
                const extra='style="--hue:'+a.tone.ink+'" '+(owned?'aria-label="'+a.name+'"':'disabled aria-label="未发现的'+a.tone.name+family.name+'"');
                const name=owned?'<span>'+a.name+'</span>':'<i class="latent"></i>';
                return btn(name+(owned&&index<8?'<small>'+(1+index)+'</small>':'')+(eq?'<i class="worn"></i>':''),'gear'+id,'slot'+(owned?' owned':'')+(id===this.selectedRelic?' selected':''),extra);
            }).join('')+'</div>').join('');
        let shot=r.shots>1?' × '+r.shots:'';
        let stats=[['威力',round(r.damage*g.relicPower)+shot],['施放间隔',(r.period*g.intervalBonus).toFixed(2)+' s'],['破坏半径',(r.radius*g.radiusBonus).toFixed(1)+' m'],['距离',+(r.reach*g.reachBonus).toFixed(1)+' m']];
        $('bookContent').innerHTML='<div class="bookColumn"><div class="bookTitle"><h2>遗器集录</h2><span><em>'+pad(s.gear.length)+'</em> / 24</span></div><div class="rack">'+rack+'</div></div>'+
        '<div class="bookColumn right"><div class="exhibit"><canvas id="modelStage" aria-label="遗器模型"></canvas></div>'+
        '<div class="artifactTitle"><h2 class="bigHeader">'+r.name+'</h2><span>'+r.tone.name+'　／　'+r.mode+'</span></div>'+
        '<div class="stats">'+stats.map(([label,v])=>'<span>'+label+'<b>'+v+'</b></span>').join('')+'</div>'+
        '<div class="summary">'+r.desc+'</div><p class="mini">'+r.tone.effect+'　·　'+r.tone.text+'</p>'+
        btn(g.activeId===r.id?'已装备':'装备遗器','equip','lineButton signButton',g.activeId===r.id?'disabled':'')+'</div>';
        this.prepareExhibit();this.spin=.44;this.tilt=.13;
    }
    sealPage(){
        const s=this.game.s,levels=s.sigils;
        const count=levels.filter(Boolean).length;
        if(!levels[this.selectedSigil]&&count)this.selectedSigil=levels.findIndex(Boolean);
        const n=this.selectedSigil,seal=SIGILS[n],grade=levels[n],active=n===s.sigil;
        const symbols=SIGILS.map((a,i)=>{
            const rank=levels[i],style='style="--sig:'+a.ink+'" ';
            return btn((rank?icon('pin'):icon('locked'))+'<b>'+(rank?a.name:'未显影')+'</b><em>'+(rank?ROMANS[rank-1]:'')+'</em>'+
                (s.sigil===i?'<small>佩戴中</small>':''),'sigil'+i,'sealSlot'+(i===n&&rank?' selected':''),style+(rank?'':'disabled'));
        }).join('');
        $('bookContent').innerHTML='<div class="bookColumn seals"><div class="bookTitle"><h2>墙中刻印</h2><span><em>'+pad(count)+'</em> / 06</span></div>'+
            '<div class="sealGrid">'+symbols+'</div></div>'+
            '<div class="bookColumn right seals"><div class="exhibit"><canvas id="modelStage" aria-label="刻印模型" class="'+(grade?'':'faintSeal')+'"></canvas></div>'+
            '<div class="artifactTitle"><h2 class="bigHeader">'+(grade?seal.name:'未显影')+'</h2><span>'+
            (grade?seal.tone+'　／　'+ROMANS[grade-1]:'藏印室')+'</span></div>'+
            '<p class="summary">'+(grade?seal.story:'凿工的手掌曾在这里停留。墙体浇筑完毕时，掌纹已深及整座城市。')+'</p>'+
            '<p class="mini">'+(grade?seal.text(grade):'无声中庭　·　封墙之后')+'</p>'+
            (grade?btn(active?'取下刻印':'佩戴刻印','wear','lineButton signButton'):btn('查看地图','tab2','lineButton signButton'))+'</div>';
        this.prepareExhibit();this.spin=-.13;this.tilt=.07;
    }
    growth(){
        const g=this.game,s=g.s,maxed=s.skills.every(i=>i>=10);
        $('bookContent').innerHTML='<div class="talentPage"><div class="talentLeft"><div class="watcher"></div>'+
        '<div class="bookTitle"><h2>共鸣 '+pad(s.rank)+'</h2><span>可用点数　<em>'+pad(s.points)+'</em></span></div><div class="growLine"><i style="width:'+100*s.xp/nextLevel(s.rank)+'%"></i></div><p class="mini">回响　'+s.xp+' / '+nextLevel(s.rank)+'</p><p class="summary">'+(maxed?'所有能力都已达到上限。':'最高处　'+signed(round(s.highest),true)+' m　　最深处　'+signed(round(s.deepest),true)+' m')+'</p>'+this.voices()+'</div>'+
        '<div class="talents">'+SKILLS.map(([name,desc],i)=>'<div class="talent"><h3>'+name+'<em>'+pad(s.skills[i])+' / 10</em></h3><p>'+desc+'</p><div class="ticks">'+Array.from({length:10},(_,k)=>'<i class="'+(k<s.skills[i]?'on':'')+'"></i>').join('')+'</div>'+btn('＋','upgrade'+i,'','aria-label="提升'+name+'" '+(s.points<1||s.skills[i]>=10?'disabled':''))+'</div>').join('')+'</div></div>';
    }
    voices(){
        const s=this.game.s,selected=s.memory;
        const active=selected>=0?RESIDENTS[selected].choices[s.answers[selected]]:null;
        return '<div class="voices"><div class="imprintRow">'+RESIDENTS.map((who,n)=>{
            const unlocked=s.answers[n]!==-1;
            return btn(unlocked?ROMANS[n]:icon('locked'),'carry'+n,n===selected?'live':'',unlocked?'title="'+who.name+' · '+who.choices[s.answers[n]][2]+'"':'disabled');
        }).join('')+'</div><p class="mini">'+(active?'<b>'+active[2]+'</b>　'+active[3]:'住民回声　'+pad(s.answers.filter(v=>v!==-1).length)+' / 06')+'</p></div>';
    }
    locate(){
        const here=this.game.atlasPosition;
        this.mapSelected=here.cell;this.mapType=here.type;
    }
    map(){
        const g=this.game;
        if(!this.mapSelected)this.locate();
        $('bookContent').innerHTML='<div class="mapPane"><div id="mapHolder"><canvas id="atlas" aria-label="立体地图"></canvas><div id="layerTools">'+
            btn('−','lower','', 'aria-label="查看下层"')+'<b id="mapLevel"></b>'+btn('＋','higher','','aria-label="查看上层"')+btn('定位','locate')+btn('路标','toMark','','id="wayTool"')+'</div><div class="mapLegend"><span><i class="legendDot" style="color:#90e4d6"></i>所在位置</span><span><i class="legendDot" style="color:#f1c887"></i>落脚点</span><span><i class="legendDot" style="color:#bcb6a5;border-radius:50%;outline:1px solid currentColor;background:transparent"></i>藏印室</span><span><i class="legendDot" style="color:#d1aff4"></i>回声室</span></div></div><div class="mapInfo" id="mapInfo"></div></div>';
        if(g.sea)document.querySelector('.mapLegend').innerHTML='<span><i class="legendDot" style="color:#90e4d6"></i>所在位置</span><span><i class="legendDot" style="color:#f1c887"></i>已抵达</span>';
        this.mapInfo();
    }
    shoreInfo(){
        const g=this.game,c=this.mapSelected,name=idOf(...c),lit=g.harbors.has(name);
        const selected=g.s.buoy&&idOf(...g.s.buoy)===name;
        const level=c[1]?'天海':'下海';
        this.mapType=0;
        $('mapLevel').textContent=level;
        $('wayTool').hidden=!g.s.buoy;
        for(const a of ['lower','higher'])document.querySelector('#layerTools [data-act="'+a+'"]').disabled=c[1]===+(a==='higher');
        this.anchors=[...g.harbors].reverse();
        const list=this.anchors.map((key,i)=>{
            const a=xyzOf(key);
            return btn(shoreName(a)+'<i>'+(a[1]?'天':'海')+'　'+a[0]+' / '+a[2]+'</i>','node'+i,key===name?'selected':'');
        }).join('');
        const target=round(dist(g.eye,pierOf(c)));
        const travel=(lit?btn('抵达站台','goNode','lineButton'):btn('归返站台','recall','lineButton'))+btn('沉入深城','cross','lineButton');
        $('mapInfo').innerHTML='<div class="bookTitle"><h2>'+shoreName(c)+'</h2><span>'+level+'</span></div>'+
        '<div class="coords">X '+c[0]+'　Z '+c[2]+'</div><p class="summary">'+AREAS[7+W.station(...c)][2]+'</p>'+
        '<div class="mapTravel">'+btn(icon('pin')+(selected?'收起路标':'放置路标')+'　'+target+' m',selected?'unmark':'mark','lineButton markSet'+(selected?' marked':''))+btn('倒转','turn','lineButton')+'</div>'+
        '<h3>泊处　'+pad(this.anchors.length)+'</h3><div id="anchors">'+list+'</div><div class="mapTravel">'+travel+'</div>';
    }
    mapInfo(){
        if(this.game.sea)return this.shoreInfo();
        const g=this.game,s=g.s,c=this.mapSelected,name=idOf(...c),visited=g.visited.has(name);
        const info=W.cellInfo(...c),peak=g.peaks.has(name),mark=s.mark;
        const jump=W.foldPair(...c),mate=[c[0],c[1]+jump,c[2]];
        const available=[!!(info&1),!!(info&1),!!(info&8),!!jump,W.inscription(...c)>=0];
        if(!available[this.mapType])this.mapType=available.indexOf(true);
        const type=this.mapType,valid=type>=0,dest=valid?wayPoint(c,type):null;
        const selected=mark&&idOf(...mark.cell)===name&&mark.type===type;
        $('mapLevel').textContent=signed(c[1]*108,true)+' m';
        $('wayTool').hidden=!mark;
        let options=['广场','天穹台','回声室','折隙门','藏印室'].map((t,i)=>available[i]?btn(t,'site'+i,type===i?'selected':''):'').join('');
        let text=type===4?(g.picked.has(name+':sigil')?'墙上只剩一道空印。':'封墙后的藏印室，埋着凿工最后的印记。'):
            type===3?(g.portal&&name===g.cellId&&dist(g.player.p,g.portal.a)<72&&!g.checkPortal()?'晶石已碎，两地不再相通。':'通往 '+stageName(mate)+'　'+signed(mate[1]*108,true)+' m'):
            type===2?'混凝土深处仍留有住民的声音。':
            type===1?(peak?'塔顶的灯还亮着。':'天穹台上有一件无人认领的遗器。'):
            type===0&&name==='0,0,0'?'广场金环南缘悬着一口钟。叩钟可挑战司辰者。':
            type===0?AREAS[areaAt(c)][2]:'这一层只剩空处。';
        const targetLabel=valid?signed(round(dest[1]-(type===1?1.78:type===2?2.23:type===3?2.41:type===4?1.87:1.64)),true)+' m':'';
        let setting=valid?btn(icon('pin')+(selected?'收起路标':'放置路标')+'　'+round(dist(g.eye,dest))+' m',selected?'unmark':'mark','lineButton markSet'+(selected?' marked':'')):'';
        let travel=(peak?btn('前往天穹台','goPeak','lineButton'):'')+btn(visited?'前往广场':'归返',visited?'goNode':'recall','lineButton')+btn('无岸海','cross','lineButton');
        const all=[...new Set([...g.visited,...g.peaks])].reverse();
        this.anchors=all;
        let list=all.map((n,i)=>{let a=xyzOf(n);return btn((g.peaks.has(n)?'◇ ':'')+stageName(a)+'<i>'+a.join(' / ')+'</i>','node'+i,n===name?'selected':'')}).join('');
        if(!list)list='<p class="mini">尚无落脚点</p>';
        $('mapInfo').innerHTML='<div class="bookTitle"><h2>'+stageName(c)+'</h2><span>'+targetLabel+'</span></div><div class="coords">X '+c[0]+'　Y '+c[1]+'　Z '+c[2]+'</div>'+
        (options?'<div class="mapSites">'+options+'</div>':'')+'<p class="summary">'+text+'</p>'+setting+
        '<h3>落脚点　'+pad(all.length)+'</h3><div id="anchors">'+list+'</div>'+
        '<div class="mapTravel">'+travel+'</div><p class="mini">世界种子　'+s.seed+'</p>';
    }
    archive(){
        const g=this.game,s=g.s,active=this.dreamBook;
        const found=DREAMS.map((_,i)=>g.flags.has('dream'+i));
        const page=(title,n,total,id,on)=>btn(title+'<span><em>'+pad(n)+'</em> / '+pad(total)+'</span>',id,on?'open':'','aria-pressed="'+on+'"');
        let left='<div class="archiveTabs">'+page('失落拓片',s.notes.length,LORE.length,'rubbings',!active)+
            page('梦录',found.filter(Boolean).length,DREAMS.length,'dreambook',active)+'</div>';
        let art,title,line,source,actions;
        if(active){
            const n=this.selectedDream;
            const dream=found[n]?DREAMS[n]:null;
            const sea=n===-2||!dream&&n!==-3&&g.sea;
            this.remember=dream?dream.shots:sea?SEA_INTRO:INTRO;
            art=dream?dream.shots[dream.cover??0][0]:sea?29:0;
            title=dream?dream.title:sea?'无岸海':'深城';
            line=this.remember[0][1];
            source=(dream?'梦录　'+ROMANS[n]:'序幕')+'　·　'+PLATE_NAMES[art];
            actions=btn('重温','remember','lineButton')+btn('画廊','gallery');
            const prefix=(name,id,on)=>btn('<em>序</em>'+name,id,on?'selected':'');
            left+='<div class="records dreams">'+
                DREAMS.map(({title},i)=>btn('<em>'+ROMANS[i]+'</em>'+(found[i]?title:'—'),'dream'+i,i===n?'selected':'',found[i]?'':'disabled')).join('')+
                '</div><div class="bookPreambles">'+prefix('无岸海','seaPrelude',!dream&&sea)+prefix('深城','deepPrelude',!dream&&!sea)+'</div>';
        }else{
            if(!s.notes.includes(this.selectedNote))this.selectedNote=s.notes.at(-1)??-1;
            const n=this.selectedNote,info=LORE[n];
            left+='<div class="records">'+LORE.map(([title],i)=>btn('<em>'+ROMANS[i]+'</em>'+(s.notes.includes(i)?title:'—'),'leaf'+i,i===n?'selected':'',s.notes.includes(i)?'':'disabled')).join('')+'</div>';
            art=info?.[2]??(g.sea?30:0);
            title=info?info[0]:'城中的记忆';
            line=info?info[3].split('。')[0]+'。':'没有尽头才是高墙的意义。';
            source=info?'摘自　'+info[1]:'CIEL　·　残页';
            actions=(info?btn('阅读拓片','read','lineButton'):'')+btn('画廊','gallery')+btn('序幕','prologue')+
                (s.notes.length===LORE.length?btn('回声终章','epilogue','lineButton'):'');
        }
        this.preview=art;
        $('bookContent').innerHTML='<div class="bookColumn">'+left+'</div><div class="bookColumn right">'+
            '<canvas id="galleryPreview" aria-label="'+PLATE_NAMES[art]+'"></canvas><h2 class="bigHeader">'+title+'</h2>'+
            '<p class="summary">'+line+'</p><p class="mini">'+source+'</p><div class="archiveActions">'+actions+'</div></div>';
        loadPlate(art);
    }
    record(n,isNew){
        this.selectedNote=n;this.dreamBook=false;
        const [title,source,plate,content]=LORE[n];
        loadPlate(plate);$('recordIndex').textContent=(isNew?'拓片已收录':'失落拓片')+'　／　'+ROMANS[n]+'　·　'+PLATE_NAMES[plate];
        $('recordTitle').textContent=title;$('recordBody').textContent=content;
        $('recordSource').textContent='—— '+source;
        $('closeRecord').textContent=this.app.parent==='journal'?'返回集录':'继续探索';
    }

    prepareExhibit(){
        const placeholder=$('modelStage');
        this.batch??=new Batch(640);
        if(!this.exhibit){
            const canvas=document.createElement('canvas');
            this.exhibit=new Renderer(canvas,true);
        }
        // Keep one inspection context while turning pages and equipping items.
        const canvas=this.exhibit.canvas;
        canvas.id='modelStage';canvas.className=placeholder.className;
        canvas.setAttribute('aria-label',placeholder.getAttribute('aria-label'));
        placeholder.replaceWith(canvas);
        this.app.redraw=true;
    }
    modelDraw(time){
        if(!this.exhibit||!this.exhibit.canvas.isConnected)return;
        const t=this.app.o.motion?time:2.56,b=this.batch;
        const pose=qxyz(this.tilt,this.spin+.26*sin(t*.61),.103);
        b.reset();
        if(this.tab===4)sigilModel(b,this.selectedSigil,[0,0,-3.85],pose,1,t);
        else device(b,this.selectedRelic,[0,0,-3.85],pose,1,t);
        this.exhibit.illustrate(b,t);
    }
    special(t){
        const screen=this.app.screen;
        if(screen==='journal'){
            if(this.tab===0||this.tab===4)this.modelDraw(t);
            if(this.tab===2)drawAtlas(this);
            if(this.tab===3)printPlate($('galleryPreview'),this.preview,t,this.app.o.motion?.45:0);
        }else if(screen==='modal'&&$('voiceArt')){
            printPlate($('voiceArt'),RESIDENTS[this.speaker].plate,t,this.app.o.motion?.573:0);
        }else if(screen==='record'){
            printPlate($('recordArt'),LORE[this.selectedNote][2],t,this.app.o.motion?.71:0);
        }
    }
    toast(data){
        if(this.queued.length<4)this.queued.push(data);
    }
    area(info){
        const b=$('areaBanner'),a=AREAS[info.id];
        b.children[0].textContent=a[1];b.children[1].textContent=a[0];b.children[2].hidden=true;
        this.bannerTime=this.game.t;
    }
    gain(n){
        this.gainEnd=this.game.t+2.6;$('gain').textContent='+'+n+' 回响';
    }
    compass(cam){
        const canvas=$('dial'),[w,h]=fitCanvas(canvas,2.5);
        if(!w||!h)return;
        if(w===this.dialW&&h===this.dialH&&this.dialUp===this.game.up&&abs(cam.yaw-this.dialYaw)<.00014)return;
        this.dialW=w;this.dialH=h;this.dialUp=this.game.up;this.dialYaw=cam.yaw;
        const ctx=canvas.getContext('2d'),d=h/44;
        ctx.clearRect(0,0,w,h);ctx.save();ctx.scale(d,d);
        const span=w/d,mid=span/2,step=span/115;
        const heading=mod(cam.yaw/DEG,360);
        ctx.textAlign='center';ctx.font='12.5px Cinzel,Georgia';ctx.lineWidth=max(.62,1/d);
        ctx.strokeStyle='#fff8e6ba';ctx.fillStyle='#fff9e9';
        for(let a=floor((heading-60)/5)*5;a<=heading+60;a+=5){
            const x=mid+(a-heading)*step*this.game.up;
            ctx.globalAlpha=clamp(1.3-abs(x-mid)/mid*1.35);
            let h=a%15===0?7:3;
            if(a%45===0)ctx.fillText(['N','NE','E','SE','S','SW','W','NW'][mod(a/45,8)],x,13);
            const ix=(floor(x*d)+.5)/d;
            ctx.beginPath();ctx.moveTo(ix,24-h);ctx.lineTo(ix,24);ctx.stroke();
        }
        ctx.globalAlpha=.62;
        let grad=ctx.createLinearGradient(0,0,span,0);
        grad.addColorStop(0,'transparent');grad.addColorStop(.5,'#ffefca');grad.addColorStop(1,'transparent');ctx.strokeStyle=grad;
        ctx.beginPath();ctx.moveTo(0,24.5);ctx.lineTo(span,24.5);ctx.stroke();ctx.restore();
    }
    markers(cam){
        const g=this.game,visible=!!(g.floats.length||g.timer.scan>0||g.player.tether||g.marker||g.hookTarget||g.mendPoint);
        // Avoid allocating or clearing a full-resolution overlay on a quiet walk.
        if(!visible&&!this.drewMarkers)return;
        const canvas=$('marks'),[w,h]=fitCanvas(canvas),ctx=canvas.getContext('2d');
        if(this.drewMarkers)ctx.clearRect(0,0,w,h);
        this.drewMarkers=visible;
        if(!visible)return;
        const ratio=clamp(canvas.clientWidth/1420,.93,1.72)*w/max(canvas.clientWidth,1),labels=[];
        const tag=(text,x,y,col)=>{
            ctx.save();ctx.translate(x,y);ctx.shadowBlur=0;
            ctx.font='13.4px CitySerif,SimSun,serif';ctx.textBaseline='middle';
            const half=ctx.measureText(text).width/2+11;
            ctx.beginPath();ctx.moveTo(-half-7,0);ctx.lineTo(-half,-11);ctx.lineTo(half,-11);ctx.lineTo(half+7,0);ctx.lineTo(half,11);ctx.lineTo(-half,11);ctx.closePath();
            ctx.fillStyle='#07121ce0';ctx.fill();ctx.strokeStyle=col+'83';ctx.lineWidth=.75;ctx.stroke();
            ctx.fillStyle=col;ctx.fillText(text,0,-.6);
            for(let i of [-1,1]){ctx.save();ctx.translate(i*(half-2),0);ctx.rotate(PI/4);ctx.fillRect(-1.1,-1.1,2.2,2.2);ctx.restore()}
            ctx.restore();
        };
        ctx.save();ctx.textAlign='center';ctx.shadowColor='#061014';ctx.shadowBlur=5;
        if(g.mendPoint){
            const q=project(cam,g.mendPoint),size=27*ratio;
            const x=q?clamp(q[0],.1,.9)*w:w*.5,y=q?clamp(q[1],.12,.75)*h:h*.57;
            ctx.save();ctx.translate(x,y);
            ctx.beginPath();ctx.arc(0,0,size,0,TAU);ctx.strokeStyle='#9bddc65d';ctx.lineWidth=4;ctx.stroke();
            ctx.beginPath();ctx.arc(0,0,size,-PI/2,-PI/2+TAU*clamp(g.timer.mend/.82));
            ctx.strokeStyle='#9bfce9';ctx.lineWidth=3;ctx.stroke();
            ctx.fillStyle='#c8f9e8';ctx.font=(14*ratio)+'px CitySerif,serif';
            ctx.fillText('复原',0,size+24*ratio);ctx.restore();
        }
        const mark=g.activeMark;
        if(g.marker&&!(g.hookTarget&&dist(g.marker,g.hookTarget.p)<2.1&&g.timer.scan<=0&&!g.player.tether)){
            const q=project(cam,g.marker),d=dist(g.eye,g.marker),dy=g.marker[1]-g.eye[1];
            const heading=atan2(g.marker[0]-g.eye[0],g.eye[2]-g.marker[2]);
            const relative=g.ribbon?atan2(dot(sub(g.marker,g.eye),cam.r),dot(sub(g.marker,g.eye),cam.f)):(mod(heading-cam.yaw+PI,TAU)-PI)*g.up;
            const inView=q&&q[0]>.087&&q[0]<.913&&q[1]>.15&&q[1]<.82;
            const edge=relative<0?-1:1,above=dy*g.up>0;
            let x=inView?q[0]:q&&abs(relative)<.42?clamp(q[0],.14,.86):.5+edge*.42;
            let y=inView?q[1]:q&&q[1]<.15?.168:q&&q[1]>.82?.8:.46;
            const ink=g.tower?'#fff2cf':'#ffbf96';
            ctx.save();ctx.translate(x*w,y*h);ctx.scale(ratio,ratio);
            ctx.lineWidth=1.53;ctx.strokeStyle=ink;ctx.fillStyle='#251d1ad9';
            ctx.beginPath();
            if(inView){
                ctx.moveTo(0,9);ctx.lineTo(6.5,0);ctx.lineTo(0,-9);ctx.lineTo(-6.5,0);
            }else{
                let a=abs(relative)<.42?(above?-PI/2:PI/2):edge===-1?PI:0;
                ctx.rotate(a);ctx.moveTo(8,0);ctx.lineTo(-6,-6);ctx.lineTo(-3,0);ctx.lineTo(-6,6);
                ctx.rotate(-a);
            }
            ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=ink;ctx.fillRect(-1.4,-1.4,2.8,2.8);
            const label=g.tower?g.markerTitle:g.sea?shoreName(mark.cell):wayTitle(mark.cell,mark.type),delta=abs(dy)>6?(above?' ↑':' ↓'):'';
            const labelX=clamp(x*w,77*ratio,w-77*ratio)/ratio-x*w/ratio;
            if(!g.tower||!inView||g.level>0)tag(label+' · '+round(d)+' m'+delta,labelX,-26,ink);
            ctx.restore();
        }
        if(g.hookTarget&&!g.player.tether&&g.timer.scan<=0){
            const q=project(cam,g.hookTarget.p);
            if(q){
                let x=q[0]*w,y=q[1]*h;
                ctx.save();ctx.translate(x,y);ctx.scale(ratio,ratio);
                ctx.lineWidth=1.4;ctx.strokeStyle='#a0ffec';
                for(let s of [-1,1]){
                    ctx.beginPath();ctx.moveTo(s*16,-11);ctx.lineTo(s*23,0);ctx.lineTo(s*16,11);ctx.stroke();
                }
                tag('天穹台 · '+round(dist(g.eye,g.hookTarget.p))+' m',0,-32,'#c4fff2');
                ctx.restore();
            }
        }
        if(g.timer.scan>0){
            const swept=clamp((g.scanTime-g.timer.scan)/1.45)*g.scanDistance;
            if(g.checkPortal()&&(!g.marker||dist(g.portal.a,g.marker)>3.1)){
                let pos=plus(g.portal.a,Y,5.86),where=project(cam,pos),d=dist(pos,g.eye);
                if(d<swept&&where&&where[0]>.06&&where[0]<.94&&where[1]>.11&&where[1]<.82)
                    labels.push({x:where[0]*w,y:where[1]*h,col:'#edb5ff',d,s:'折隙门'});
            }
            for(let item of g.items){
                if(!g.present(item))continue;
                const d=dist(item.p,g.eye);
                if(d>swept||g.near===item||g.marker&&dist(g.marker,item.p)<2.1)continue;
                let p=project(cam,plus(item.p,item.axis||[0,item.up||1,0],item.kind==='lift'||item.kind==='wharf'?2.7:1.12));
                if(!p||p[0]<.047||p[0]>.952||p[1]<.093||p[1]>.909)continue;
                if(item.kind==='bell'){
                    labels.push({x:p[0]*w,y:p[1]*h,col:'#ffc18e',d,s:'悬钟 · 司辰者'});continue;
                }
                let col=item.kind==='weapon'?relic(item.type).tone.ink:item.kind==='sigil'?SIGILS[item.type].ink:item.kind==='lore'?'#ffdc99':item.kind==='voice'?'#d5bbff':item.kind==='peak'?'#ffe5a0':'#86efe2';
                labels.push({x:p[0]*w,y:p[1]*h,col,d,s:item.kind==='belt'?beltTitle(item):item.kind==='passage'?'返航':item.kind==='dream'?DREAMS[item.type].title:item.kind==='wharf'?'泊处':item.kind==='weapon'?relic(item.type).name:item.kind==='sigil'?'藏印室':item.kind==='lift'?'折梯':item.kind==='voice'?'回声室':item.kind==='peak'?'天穹台':'拓片'});
            }
            labels.sort((a,b)=>a.d-b.d);
            let done=[];
            for(let {x,y,s,col,d} of labels){
                x=clamp(x,67*ratio,w-67*ratio);y=max(y,43*ratio);
                if(done.length>=8||done.some(p=>abs(p[0]-x)<132*ratio&&abs(p[1]-y)<49*ratio))continue;
                if(this.app.touch&&(y>h*.59&&x<w*.29||y>h*.63&&x>w*.71))continue;
                done.push([x,y]);
                ctx.save();ctx.globalAlpha=clamp(g.timer.scan*2);
                ctx.translate(x,y);ctx.scale(ratio,ratio);ctx.lineWidth=1.3;ctx.strokeStyle=col;ctx.fillStyle='#10171ccc';
                ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(6,0);ctx.lineTo(0,7);ctx.lineTo(-6,0);ctx.closePath();ctx.fill();ctx.stroke();
                ctx.fillStyle=col;ctx.fillRect(-1.5,-1.5,3,3);
                tag(s+' · '+round(d)+' m',0,-24,col);ctx.restore();
            }
            for(let a of g.enemies){
                if(a.hp<=0||dist(a.pos,g.eye)>swept)continue;
                let p=project(cam,plus(a.pos,Y,a.radius*1.37));if(!p)continue;
                let x=p[0]*w,y=p[1]*h;
                ctx.strokeStyle='#ff8867';ctx.beginPath();ctx.moveTo(x-5,y-4);ctx.lineTo(x,y+2);ctx.lineTo(x+5,y-4);ctx.stroke();
                if(a.kind!==KEEPER&&dist(a.pos,g.eye)<57){
                    ctx.save();ctx.translate(x,y);ctx.scale(ratio,ratio);
                    tag(a.title||foeName(a.kind,g.opts.form),0,-19,'#ffb798');ctx.restore();
                }
            }
        }
        for(let f of g.floats){
            let q=project(cam,f.p);if(!q)continue;
            ctx.fillStyle=f.ink;ctx.font=round(17*ratio)+'px Cinzel';ctx.globalAlpha=clamp(f.life*3);
            ctx.fillText(f.text,q[0]*w,q[1]*h-(.71-f.life)*63*ratio);
        }
        if(g.player.tether){
            let q=project(cam,g.player.tether.p);
            if(q){
                ctx.strokeStyle='#a2f7de';ctx.beginPath();ctx.arc(q[0]*w,q[1]*h,9*ratio,0,TAU);ctx.stroke();
            }
        }
        ctx.restore();
    }
    hud(cam){
        const g=this.game,p=g.player,s=g.s,k=g.timer;
        if(this.app.touch){
            document.querySelector('[data-input="turn"]').hidden=!g.sea;
            document.querySelector('[data-input="mend"]').hidden=!!g.tower;
            for(const [key,label] of [['fire',g.blade?'挥击':'施放'],['burst',BLADES[g.blade]?.skill||'共振']]){
                const el=document.querySelector('[data-input="'+key+'"]');if(el.textContent!==label)el.textContent=label;
            }
        }
        $('hud').hidden=g.clean&&!g.travel;
        if($('hud').hidden)return;
        const renderText=(key,v)=>{const el=$(key);if(el.textContent!==String(v))el.textContent=v};
        const html=(key,v)=>{const el=$(key);if(el.dataset.current!==v){el.innerHTML=v;el.dataset.current=v}};
        const boss=g.boss;
        $('compass').hidden=!!boss||!!g.tower||!this.app.o.compass;
        if(!$('compass').hidden)this.compass(cam);
        this.markers(cam);
        $('hud').classList.toggle('climbing',!!g.tower);
        $('spireTask').hidden=!g.tower||!!boss||!!g.travel;
        if(g.tower){
            renderText('placeName',g.title+(g.level?' · '+SEASONS[g.season]:''));renderText('altitude',g.altitude+' m');
            renderText('spireTask',(g.tower.peace?'静观　·　':'')+g.objective);
        }else{
            renderText('placeName',g.inHouse?'墙中':g.garden>.7?'墙后':g.room?'回声室':g.atlasPosition.type===4?'藏印室':AREAS[g.area][0]);
            renderText('altitude',g.ribbon?pad(round(mod(g.ribbon.a,TAU*2)/TAU*360)%720,3)+'°':g.sea?(g.cell[1]?'天':'海')+' '+signed(round((p.p[1]-seaLevel(g.cell[1]?-1:1))*(g.cell[1]?-1:1)),true)+' m':signed(round(p.p[1]),true)+' m');
        }
        $('upDot').hidden=!s.points;
        renderText('level',g.tower?pad(g.level):pad(s.rank));renderText('hpNum',Math.ceil(p.hp));renderText('hpMax','/ '+g.maxHp);
        $('hpBar').style.width=100*p.hp/g.maxHp+'%';$('enBar').style.width=100*p.en/g.maxEnergy+'%';$('xpBar').style.width=(g.tower?g.level*12.5:100*s.xp/nextLevel(s.rank))+'%';
        $('gain').style.opacity=g.t<this.gainEnd?'1':'0';
        const blade=BLADES[g.blade];
        const a=blade?{...blade,id:30+g.blade,type:g.blade===1?0:6,tone:{ink:'#ffdfa1'}}:g.equipped;
        if(this.lastWep!==a.id){
            this.relicUntil=g.t+3.5;this.lastWep=a.id;renderText('wepName',a.name);$('wepIcon').innerHTML=glyph(a.type);
            $('wepIcon').style.color=a.tone.ink;
        }
        $('weapon').classList.toggle('faded',!blade&&!this.app.o.showRelic&&g.t>this.relicUntil&&k.echo<=.01);
        renderText('wepDesc',blade?(this.app.touch?'':'Q　')+blade.skill+'　'+(k.echo>.01?k.echo.toFixed(1)+' s':blade.cost+' 能量'):
            k.echo>.01?'共振　'+k.echo.toFixed(1)+' s':g.tower&&!this.app.touch?'Z 十字剑　C 双手刀':'');
        const crosshair=(g.aimed?'target ':'')+(g.timer.hit>0?'hit ':'')+(p.tether||g.hookTarget?'pull':'');
        if($('cross').className!==crosshair)$('cross').className=crosshair;
        let foe=g.aimed||g.lastHit?.a;
        $('foe').hidden=!!boss||!foe||foe.hp<=0||dist(foe.pos,g.eye)>142;
        if(!$('foe').hidden){
            renderText('foeName',(foe.title||foeName(foe.kind,g.opts.form))+(foe.stagger>0?' · 虚弱':foe.ringing?' · 祷告':''));$('foeBar').style.width=clamp(foe.hp/foe.max)*100+'%';
        }
        $('keeper').hidden=!boss;
        if(boss){
            const spec=CLOCK_MOVES[boss.move],active=boss.clock>=spec.time&&spec.active;
            $('keeper').classList.toggle('second',boss.act===2);
            $('keeper').classList.toggle('rest',boss.move==='rest');
            renderText('keeperName',foeName(KEEPER,g.opts.form)+'　'+(boss.act===1?'I':'II'));
            $('keeperHp').style.width=clamp(boss.hp/boss.max)*100+'%';
            renderText('moveName',spec.name);
            const hint=g.opts.form===GEL_FORM&&(boss.move==='wake'?'瞄准浪腹':boss.move==='rest'?'趁退潮反击':'');
            renderText('moveHint',hint||spec.hint);
            const time=active?(boss.clock-spec.time)/spec.active:boss.clock/spec.time;
            $('moveTime').style.width=(1-clamp(time))*100+'%';
        }
        const threat=g.enemies.find(a=>a.hp>0&&a.marks?.some(m=>moving(sub(m.p,p.p))<m.radius+W.bodyRadius()&&abs(m.p[1]-p.p[1])<1));
        $('hazard').hidden=!threat;
        if(threat){
            const remaining=threat.kind===KEEPER?CLOCK_MOVES.toll.time-threat.clock:threat.order?threat.ringing:threat.charge;
            const rate=frostRate(threat),seconds=remaining+min(threat.frost,remaining/rate)*(1-rate);
            renderText('hazard','脚下有印　·　'+(Math.ceil(seconds*10)/10).toFixed(1)+' s');
        }
        const n=g.near;
        $('interact').hidden=!n;
        if(n){
            const action=n.kind==='sun'?g.prompt:n.kind==='bell'?(g.slain.has(KEEPER_ID)?'再战　·　司辰者':'叩钟挑战　·　司辰者'):
                n.kind==='belt'?beltTitle(n):n.kind==='passage'?'返航':n.kind==='dream'&&!n.type?'水中的火　·　渡海':n.kind==='dream'?DREAMS[n.type].title:n.kind==='wharf'?'泊处　·　航图':n.kind==='sigil'?'刻印　·　'+SIGILS[n.type].name:n.kind==='peak'?'天穹台':n.kind==='voice'?'聆听　·　'+RESIDENTS[n.type].name:n.kind==='lore'?'拓片　·　'+LORE[g.noteAt(n.type)][0]:n.kind==='lift'?'折梯':(s.gear.includes(n.type)?'同调':'拾取')+'　·　'+relic(n.type).name;
            html('interact',(this.app.touch?'':kbd('E'))+'<b>'+action+'</b>');
        }
        if(this.queued.length&&g.t>this.lastToast&&!boss){
            let data=this.queued.shift(),toast=$('toast');
            toast.children[0].innerHTML=icon(({rank:'resonance',peak:'anchor',weapon:'piece',sigil:'pin'})[data.key]||'oculus');
            toast.children[1].textContent=data.title;toast.children[2].textContent=data.line;
            toast.hidden=false;this.lastToast=g.t+2.86;
        }
        if(g.t>this.lastToast-.19)$('toast').hidden=true;
        const notice=!$('toast').hidden&&(innerWidth<=920||innerWidth<innerHeight);
        $('areaBanner').style.opacity=g.t-this.bannerTime<(g.tower?2.15:3.5)&&!boss&&!notice&&!g.inHouse&&!g.aimed&&!g.seamInSight&&!g.hookTarget&&!g.player.tether?1:0;
        $('saving').hidden=this.saveEnd<=g.t;
        $('recalling').hidden=k.recall<.08;
        if(k.recall>0)$('recalling').querySelector('i').style.width=clamp(k.recall/.76)*100+'%';
        $('travelMsg').hidden=!g.travel;
        if(g.travel){
            renderText('travelMsg',g.travel.title);
            const f=g.travel.time/g.travel.duration;$('travelMsg').style.opacity=smooth(0,.31,f)*smooth(1,.71,f);
        }
    }
}
