function validatedOptions(){
    const saved=loadStore(OPT_KEY),out={...DEFAULT_OPTS};
    if(!saved)return out;
    for(let k in out)if(typeof out[k]===typeof saved[k])out[k]=saved[k];
    // Keep an explicit city preference from the old two-form setting.
    if(saved.form===undefined&&(saved.slime===false||saved.slime===undefined&&saved.pelagic===false))out.form=CITY_FORM;
    out.form=clamp(round(out.form),CITY_FORM,GEL_FORM);
    out.hands=clamp(round(out.hands),0,2);
    out.quality=clamp(round(out.quality),0,2);
    out.fov=clamp(out.fov,56,100);out.volume=clamp(out.volume);out.music=clamp(out.music);
    out.sensitivity=clamp(out.sensitivity,.25,2.6);out.resolution=clamp(out.resolution,.5,1.5);
    out.exposure=clamp(out.exposure,.69,1.48);return out;
}
class Lacuna{
    constructor(){
        this.o=validatedOptions();this.sfxClock=0;this.clock=0;this.homeT=0;this.screen='boot';this.game=null;
        this.canvas=$('game');this.sound=new Resonance(this.o);this.ui=new Interface(this);
        this.cine=new CutScene($('movie'),this.sound);
        this.guide=new IllustratedGuide(this);
        this.saved=null;
        this.touch=matchMedia('(pointer:coarse)').matches;
        this.running=false;this.last=0;this.acc=0;this.redraw=true;this.scaleFactor=1;
        this.perfElapsed=0;this.frames=0;this.fps=0;this.lastDraw=0;this.gesture=false;this.dragLook=false;
        this.touchMap=new Map();this.holdTouches=new Set();this.fallback=false;this.waitLock=0;
    }
    async boot(){
        const starting=performance.now();
        const fonts=[document.fonts.load('600 72px CitySerif','隙城'),document.fonts.load('18px Cinzel','CIEL')];
        const worldReady=loadWorld(WASM,true);
        this.renderer=new Renderer(this.canvas);
        const renderReady=this.renderer.load(true,worldReady);
        saveVault.onBusy=busy=>$('archiveBusy').hidden=!busy;
        try{this.saved=await saveVault.read()}catch{this.corrupt=true}
        await Promise.all([renderReady,...fonts]);
        if(this.saved&&!checkSave(this.saved)){this.saved=null;this.corrupt=true}
        this.bind();this.home();this.running=true;this.loop(performance.now());
        this.startupMs=performance.now()-starting;
        $('loading').style.opacity=0;$('loading').style.pointerEvents='none';
        setTimeout(()=>$('loading').hidden=true,112);
        // Browsers without asynchronous shader links still show the title first.
        if(!this.renderer.parallel)requestAnimationFrame(()=>this.renderer.primePlay());
        // The title never needs the remote, 4K star field. A saved voyage
        // does. Prime only that exception, after the first paint has landed.
        if(this.saved?.sea&&W.quietSea(this.saved.pos[0],this.saved.pos[2])<6.12)
            requestAnimationFrame(()=>this.renderer.warmSky());
        if(this.corrupt)showAlert('本地记录无法读取，可从存档管理导入备份。',5100);
    }
    home(){
        this.game=null;this.lastDraw=0;this.titleSamples=0;
        this.renderer.climate=CLIMATES[0].map(x=>Array.isArray(x)?x.slice():x);
        W.setTower(0);W.start(1709,0,this.o.quality,-181,97,1190);this.renderer.dirty=true;
        this.renderer.prev=null;
        this.set('home');
        // The title is drawn from its own mesh. Use the free terrain buffer
        // for the default shore, or a returning player's uncut world only.
        // Never change a live world or install any save data from this callback.
        const saved=this.saved;
        if(saved?.scars||saved?.sheets?.length)return;
        const ticket=this.homeTicket={};
        const prime=()=>{
            if(this.homeTicket!==ticket||!this.running||this.game||this.screen!=='home'||this.saved!==saved)return;
            W.setSea(saved?+!!saved.sea:1);
            W.start(saved?.seed??1709,0,this.o.quality,...(saved?.pos||strandOrigin));
        };
        if(window.requestIdleCallback)requestIdleCallback(prime,{timeout:180});
        else setTimeout(prime,68);
    }
    drawHome(){
        const t=this.homeT,d=this.o.motion?sin(t*.103):0;
        const width=innerWidth/innerHeight;
        let pos=[-48+6.6*d,14+2.2*d,932+6.8*d];
        let yaw=.062-Math.atan(width*.204)-.003*d,pitch=.411-.005*d,fov=61;
        if(width<1.06){yaw=.062-Math.atan(width*.19);pitch=.434;fov=73}
        const c=frame(pos,yaw,pitch,fov,width);
        this.renderer.begin();
        this.renderer.render(c,t+18,this.visualOptions(),{tower:1});
    }
    climb(run){
        this.ui.lastToast=this.ui.gainEnd=this.ui.saveEnd=0;this.ui.queued=[];
        this.ui.lastWep=-1;this.ui.bannerTime=-10;$('toast').hidden=true;
        this.renderer.prepareWorld(false,false).catch(()=>showAlert('部分材质无法读取。'));
        this.game=new Ascent(run,this.o,this.renderer,(name,p)=>this.signal(name,p));
        this.renderer.meshes?.prime(this.game);
        this.play();this.sound.play('ascent',.77);
        if(run.level)this.ui.landing();
        this.ui.relicUntil=this.game.t+8;
    }
    towerPanel(kind){
        this.parent=this.screen;this.set('modal');
        if(kind==='canto')this.game.riddle.show();
        else this.ui.spire(kind);
    }
    start(seed,useSave,sea=false){
        const s=useSave&&this.saved?structuredClone(this.saved):freshSave(seed,sea);
        const story=s.sea?SEA_INTRO:INTRO;
        // Start this impression before the remaining surface maps so a
        // first-time player sees the sea as early as possible.
        if(!s.intro)loadPlate(story[0][0]);
        const finishTextures=()=>this.renderer.prepareWorld(s.sea&&W.quietSea(s.pos[0],s.pos[2])<6.12,s.sea)
            .catch(()=>showAlert('部分材质无法读取。'));
        this.ui.lastToast=0;this.ui.bannerTime=-10;this.ui.gainEnd=0;this.ui.queued=[];this.ui.lastWep=-1;
        this.ui.dreamBook=false;this.ui.selectedDream=-1;this.ui.selectedNote=-1;
        this.ui.saveEnd=0;this.ui.mapSelected=null;this.ui.selectedRelic=s.active;this.ui.selectedSigil=max(0,s.sigil);
        this.game=new CityGame(s,this.o,this.renderer,(name,p)=>this.signal(name,p));
        this.renderer.meshes?.prime(this.game);
        if(s.intro){finishTextures();this.play();this.sound.play('discover',.56);return}
        this.movie('active',true,story);
        loadPlate(story[0][0]).ready.then(finishTextures);
    }
    gallery(at=30){
        this.printParent=this.screen;$('cineGuide').hidden=true;
        this.set('cinema');
        $('cinema').classList.add('gallery');
        $('galleryChapters').hidden=$('galleryTools').hidden=false;
        $('cineSkip').setAttribute('aria-label','退出画廊');$('cineSkip').innerHTML=icon('close');
        this.prints=new PrintRoom($('movie'),this.sound,at);
    }
    leaveGallery(){
        if(!this.prints)return;
        this.prints=null;trimPlates(1);
        $('galleryChapters').hidden=$('galleryTools').hidden=true;
        $('movie').classList.remove('zoomed');
        $('cinema').classList.remove('gallery');
        this.set(this.printParent);
    }
    movie(returnTo,first=false,story=INTRO,onReturn=null){
        $('cineSkip').setAttribute('aria-label',story===EPILOGUE?'跳过终章':story===INTRO||story===SEA_INTRO?'跳过序幕':'跳过梦境');
        $('cineSkip').innerHTML=icon('skipMark');
        $('cineGuide').hidden=!first;
        this.set('cinema');
        this.cine.start(()=>{
            if(first&&this.game){
                this.game.s.intro=true;this.game.store();
                this.play();this.sound.play('discover',.64);
            }else if(returnTo==='home')this.home();
            else if(returnTo==='active'){this.play();onReturn?.()}
            else this.set(returnTo);
        },story);
    }
    signal(name,p){
        if(name==='ascent'){
            if(p==='arrival')this.ui.landing();
            else this.towerPanel(p);
            return;
        }
        if(name==='towerWarning'){showAlert('无法保存登塔进度，本次仍可继续。');return}
        if(name==='sound'){this.sound.play(p.sound,p.vol,p.pitch,p.pan);return}
        if(name==='toast')this.ui.toast(p);
        if(name==='xp')this.ui.gain(p);
        if(name==='saved'){
            if(!p){showAlert('浏览器未能写入存档。请通过存档管理导出备份。',4800);return}
            this.ui.saveEnd=this.game.t+1.24;
        }
        if(name==='area')this.ui.area(p);
        if(name==='transit'&&p){
            this.ui.queued=[];this.ui.lastToast=0;this.ui.gainEnd=0;this.ui.bannerTime=-10;
            $('toast').hidden=true;
        }
        if(name==='dream'){if(!p)this.renderer.warmSky();this.ui.selectedDream=p;this.movie('active',false,DREAMS[p].shots,p===0?()=>this.game.sailOut():null)}
        if(name==='harbor'){this.openBook(2)}
        if(name==='voice'){this.parent='active';this.set('modal');this.ui.voice(p)}
        if(name==='lift'){this.parent='active';this.set('modal');this.ui.lift(p)}
        if(name==='record'){
            this.parent='active';this.set('record');this.ui.record(p.note,p.newly);this.sound.play('page');
        }
    }
    set(mode){
        // Chromium can keep the seed field focused until the next layout. Release
        // it synchronously so that an immediate Space reaches the next screen.
        if(mode!==this.screen&&document.activeElement instanceof HTMLElement)document.activeElement.blur();
        if(this.game&&mode!=='active')this.game.resetControls();
        document.body.classList.toggle('coarse',this.touch);
        this.touchMap.clear();this.holdTouches.clear();this.dragLook=false;
        if(mode==='active'&&this.game)this.renderer.meshes?.prime(this.game);
        $('stick').firstElementChild.style.transform='';
        this.screen=mode;
        for(let key of ['home','hud','pause','modal','journal','record','cinema','guide'])$(key).hidden=key!==(mode==='active'?'hud':mode);
        $('touch').hidden=!this.touch||mode!=='active';
        $('mouseHint').hidden=true;
        if(mode!=='active'&&document.pointerLockElement)document.exitPointerLock();
        this.sound.scene(mode);
        this.acc=0;this.redraw=true;
        this.last=performance.now();
        if(mode==='active'){
            this.canvas.focus({preventScroll:true});this.game.resetControls();
            $('mouseHint').hidden=this.touch||!!document.pointerLockElement;
        }
        if(mode==='pause')this.ui.pause();
        if(mode==='home')this.ui.home();
    }
    async lock(){
        if(this.touch||this.screen!=='active'||document.pointerLockElement===this.canvas||this.waitLock)return;
        let ticket=this.waitLock=performance.now()||1;
        try{
            if(!this.canvas.requestPointerLock)throw Error('Pointer capture not supported');
            await this.canvas.requestPointerLock();
        }catch(e){this.freeLook()}
        finally{
            setTimeout(()=>{if(this.waitLock===ticket)this.waitLock=0},110);
        }
    }
    freeLook(){
        if(this.screen!=='active'||this.touch||document.pointerLockElement)return;
        this.fallback=true;$('mouseHint').hidden=false;
        $('mouseHint').setAttribute('aria-label','自由视角');
        clearTimeout(this.hintTimer);this.hintTimer=setTimeout(()=>$('mouseHint').hidden=true,2400);
    }
    play(){
        if(!this.game)return;
        this.set('active');this.lock();
    }
    pause(){
        if(!this.game||this.screen!=='active')return;
        this.set('pause');this.game.store(true);
    }
    prepareClose(){
        if(this.game?.s.intro){
            if(this.screen==='active')this.pause();
            else this.game.store(true);
        }
        return !saveVault.active;
    }
    openBook(tab){
        if(!this.game)return;
        if(this.game.tower){this.towerPanel('log');return}
        this.bookReturn=this.screen==='pause'?'pause':'active';this.set('journal');
        this.ui.selectedRelic=this.game.activeId;this.ui.locate();
        this.ui.journal(tab);this.sound.play('page',.63);
    }
    back(){
        const mode=this.screen;
        if(mode==='modal'&&this.game?.tower){
            if(this.game.ended){this.home();return}
            this.game.choosing=false;
            this.game.reading=false;
        }
        if(mode==='guide'){this.guide.close();return}
        if(this.prints){this.leaveGallery();return}
        if(mode==='cinema'){this.cine.finish();return}
        if(mode==='home')return;
        if(mode==='active'){this.pause();return}
        if(mode==='pause'){this.play();return}
        if(mode==='journal'){
            if(this.bookReturn==='pause')this.set('pause');else this.play();
            return;
        }
        const target=this.parent;
        if(target==='active')this.play();
        else if(target==='journal'){this.set('journal');this.ui.journal(3)}
        else this.set(target||'home');
    }
    optionsChanged(){
        putStore(OPT_KEY,this.o);this.redraw=true;
        if(this.game){W.stream(...this.game.player.p,this.o.quality);this.renderer.dirty=true}
        else this.renderer.dirty=true;
    }
    exportSave(){
        let s=this.saved;
        if(!s)return;
        let blob=new Blob([JSON.stringify(s)],{type:'application/json'});
        let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Lacuna-'+String(s.seed)+'-Lv'+s.rank+'.json';
        document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    }
    async importSave(){
        let input=$('importFile'),file=input.files?.[0];if(!file)return;
        try{
            if(file.size>ARCHIVE_LIMIT+16777216)throw Error('size');
            const save=JSON.parse(await file.text());
            if(!checkSave(save))throw Error('data');
            this.restoreCandidate=save;this.ui.confirmImport(save);
        }catch{showAlert('存档无法读取，请选择由《隙城》导出的 JSON 文件。',5400)}
        input.value='';
    }
    async fullscreen(){
        try{
            if(!document.fullscreenElement)await document.documentElement.requestFullscreen();
            else await document.exitFullscreen();
        }catch{showAlert('当前窗口不支持全屏，可以在浏览器中按 F11。')}
    }
    action(act){
        let ui=this.ui,g=this.game;
        if(g?.reading&&act.startsWith('ink')){
            const result=g.riddle.input(act.slice(3));
            if(result==='solve'){
                g.reading=false;g.inscribed=true;g.track();g.say('ascent');
                g.burst(g.exit,SHINE,4,.75,ID,M.halo);
                this.play();g.msg('封印已解','再触碰日轮，选择赐福。');return;
            }
            g.say(result==='fail'?'warn':result==='pass'?'bell':'page',.58);
            g.riddle.show();return;
        }
        if(this.screen==='guide'&&act.startsWith('guide')){this.guide.action(act);return}
        if(act!=='mute'){this.sound.enable();this.sound.play('select',.48)}
        if(act==='help'){this.guide.open();return}
        if(['settings','allKeys','storage','new'].includes(act)){
            if(this.screen!=='modal')this.parent=this.screen;
            this.set('modal');
            if(act==='new')ui.newWorld();else ui[act]();
            return;
        }
        if(this.prints){
            const b=this.prints;
            if(act.startsWith('chapter'))b.show(+act.slice(7));
            if(act==='skip')this.leaveGallery();
            if(act==='previous')b.show(b.id-1);
            if(act==='following')b.show(b.id+1);
            if(act==='runPrint'){b.t=0;b.autoplay=!b.autoplay;b.sync()}
            if(act==='rawPrint')b.toggleRaw();
            if(act==='detailIn'||act==='detailOut')b.zoom(act==='detailIn'?1.4:1/1.4);
            return;
        }
        switch(act){
            case 'tower':{
                if(g&&!g.tower){g.store();this.saved=structuredClone(g.state())}
                const run=towerRecord().run;
                if(run)this.towerPanel('resume');
                else this.climb(newAscent());
                break;
            }
            case 'continueTower':this.climb(towerRecord().run||newAscent());break;
            case 'newTower':this.climb(newAscent());break;
            case 'retryTower':this.climb(newAscent(g.tower.seed));break;
            case 'towerLog':this.towerPanel('log');break;
            case 'restartTower':this.towerPanel('restart');break;
            case 'full':this.fullscreen();break;
            case 'mute':{
                if(!this.sound.ready)this.sound.enable();
                this.sound.muted=!this.sound.muted;
                if(this.o.volume===0){this.o.volume=.52;this.sound.muted=false}
                this.sound.set();ui.syncTools();if(!this.sound.muted)this.sound.play('select');break;
            }
            case 'seaStart':this.start(1709,true,true);break;
            case 'turn':if(g?.sea){this.play();g.turnWorld()}break;
            case 'cross':if(g){this.play();g.crossWorld()}break;
            case 'gallery':this.gallery(this.screen==='journal'?(ui.preview??30):30);break;
            case 'start':this.start(1709,true);break;
            case 'resume':this.play();break;
            case 'home':
                if(g){g.store(true);if(!g.tower)this.saved=structuredClone(g.state())}
                this.home();break;
            case 'back':this.back();break;
            case 'create':this.start(worldSeed($('seedText').value),false,true);break;
            case 'defaults':Object.assign(this.o,DEFAULT_OPTS);this.scaleFactor=1;this.optionsChanged();this.sound.set();ui.settings();break;
            case 'inventory':this.openBook(0);break;
            case 'skip':this.cine.finish();break;
            case 'epilogue':if(g&&g.s.notes.length===LORE.length)this.movie('journal',false,EPILOGUE);break;
            case 'prologue':{
                const back=this.screen==='guide'?this.guide.returnTo:this.screen==='journal'?'journal':this.parent;
                if(this.screen==='guide')this.guide.dismiss();
                this.movie(back,false,g?.sea?SEA_INTRO:INTRO);break;
            }
            case 'rubbings':case 'dreambook':
                ui.dreamBook=act==='dreambook';ui.archive();$('bookContent').scrollTop=0;this.sound.play('page',.4);break;
            case 'seaPrelude':case 'deepPrelude':
                ui.selectedDream=act==='seaPrelude'?-2:-3;ui.archive();break;
            case 'remember':
                if(ui.dreamBook&&ui.remember)this.movie('journal',false,ui.remember);
                break;
            case 'import':$('importFile').click();break;
            case 'export':this.exportSave();break;
            case 'restore':{
                if(!this.restoreCandidate)return;
                this.saved=this.restoreCandidate;
                const stored=saveVault.write(this.saved);this.restoreCandidate=null;
                this.home();showAlert(stored?'存档已导入，选择“继续探索”进入。':'存档已载入内存。浏览器不允许写入本地记录。');break;
            }
            case 'equip':g.equip(ui.selectedRelic);g.store();ui.armory();break;
            case 'wear':g.wearSigil(ui.selectedSigil);ui.sealPage();break;
            case 'locate':ui.locate();ui.zoom=1;ui.angle=-.68;ui.mapTilt=.47;ui.mapInfo();break;
            case 'mark':g.mark(ui.mapSelected,ui.mapType);ui.mapInfo();this.sound.play('scan',.45);break;
            case 'unmark':g.mark(null);ui.mapInfo();break;
            case 'toMark':if(g.activeMark){ui.mapSelected=g.activeMark.cell.slice();ui.mapType=g.activeMark.type;ui.mapInfo()}break;
            case 'lower':case 'higher':ui.mapSelected[1]=clamp(ui.mapSelected[1]+(act==='lower'?-1:1),g.sea?0:-22999,g.sea?1:22999);ui.mapType=0;ui.mapInfo();break;
            case 'goPeak':if(g.peaks.has(idOf(...ui.mapSelected))){this.play();g.jumpToPeak(ui.mapSelected.slice())}break;
            case 'goNode':if(g.sea){this.play();g.sail(ui.mapSelected.slice())}else if(g.visited.has(idOf(...ui.mapSelected))){this.play();g.jumpTo(ui.mapSelected.slice())}break;
            case 'recall':this.play();g.recall();break;
            case 'read':this.parent='journal';this.set('record');ui.record(ui.selectedNote,false);this.sound.play('page');break;
            default:{
                const match=act.match(/^([a-z]+)(\d+)$/);if(!match)break;
                const n=Number(match[2]);
                switch(match[1]){
                    case 'grace':if(g.choose(n))this.play();break;
                    case 'tab':ui.journal(n);this.sound.play('page',.33);break;
                    case 'gear':if(g.s.gear.includes(n)){ui.selectedRelic=n;ui.armory()}break;
                    case 'leaf':ui.selectedNote=n;ui.archive();break;
                    case 'dream':if(g.flags.has('dream'+n)){ui.selectedDream=n;ui.archive()}break;
                    case 'sigil':ui.selectedSigil=n;ui.sealPage();break;
                    case 'upgrade':g.upgrade(n);ui.journal(1);break;
                    case 'node':ui.mapSelected=xyzOf(ui.anchors[n]);ui.mapType=!g.sea&&g.peaks.has(ui.anchors[n])&&!g.visited.has(ui.anchors[n])?1:0;ui.mapInfo();break;
                    case 'site':ui.mapType=n;ui.mapInfo();break;
                    case 'reply':g.answer(ui.speaker,n);ui.voice(ui.speaker,true);break;
                    case 'carry':g.carry(n);ui.growth();break;
                    case 'fold':this.play();g.jumpTo(ui.liftTarget[n],n?'折梯 · 下行':'折梯 · 上行');break;
                }
            }
        }
    }
    key(e){
        const code=e.code,mode=this.screen,g=this.game;
        if(mode==='boot'||e.ctrlKey||e.metaKey||e.altKey)return;
        if(mode==='modal'&&g?.tower){
            if(g.reading&&code!=='Escape'){
                const key=/^Digit[1-9]$/.test(code)?code[5]:{Enter:'Seal',KeyF:'Hint',Backspace:'Undo',KeyR:'Reset'}[code];
                if(key){e.preventDefault();if(!e.repeat)this.action('ink'+key)}
                return;
            }
            if(g.choosing&&/^Digit[123]$/.test(code)){
                e.preventDefault();if(!e.repeat)this.action('grace'+(Number(code[5])-1));return;
            }
            if((code==='Tab'||code==='KeyM')&&$('spireLog')){
                e.preventDefault();if(!e.repeat)this.back();return;
            }
        }
        if(mode==='guide'){this.guide.key(e);return}
        if(code==='KeyI'&&(['home','active','pause'].includes(mode)||mode==='cinema'&&!$('cineGuide').hidden)){
            e.preventDefault();if(!e.repeat)this.action('help');return;
        }
        if(mode==='modal'&&e.target.tagName==='INPUT'&&e.target.type==='text'){
            if(code==='Enter')this.action('create');
            else if(code==='Escape')this.back();
            return;
        }
        if(code==='Escape'||code==='KeyP'&&['active','pause'].includes(mode)){
            e.preventDefault();if(!e.repeat)this.back();return;
        }
        if(mode==='active'){
            if(code==='Tab'||code==='KeyM'){
                e.preventDefault();if(!e.repeat)this.openBook(code==='KeyM'?2:0);return;
            }
            if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space'].includes(code))e.preventDefault();
            if(!e.repeat){
                this.sound.enable();
                if(code==='KeyV')g.startTether();
                else if(code==='KeyX')g.beginFire();
                else g.press(code);
            }
        }else if(mode==='home'||mode==='pause'){
            if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(code)){
                e.preventDefault();this.ui.choose(this.ui.menuIndex+(['ArrowUp','KeyW'].includes(code)?-1:1));
                this.sound.play('tick',.51);return;
            }
            if((code==='Enter'||code==='Space')&&!e.repeat){
                e.preventDefault();
                if(e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')&&!e.target.classList.contains('choice'))e.target.click();
                else this.ui.enter();
            }
        }else if(mode==='cinema'){
            if(this.prints){
                const act={ArrowLeft:'previous',ArrowRight:'following',KeyE:'following',Space:'runPrint',Enter:'rawPrint',Minus:'detailOut',Equal:'detailIn'}[code];
                if(act){e.preventDefault();if(!e.repeat)this.action(act)}
                return;
            }
            if(['Enter','Space','KeyE'].includes(code)){
                e.preventDefault();if(!e.repeat){if(code==='KeyE')this.cine.next();else this.cine.finish()}
            }
        }else if(mode==='journal'){
            if(this.ui.tab===2&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','Home','Equal','Minus'].includes(code)){
                e.preventDefault();
                if(code==='Home')this.action('locate');
                else if(code.startsWith('Page'))this.action(code==='PageUp'?'higher':'lower');
                else if(code==='Equal'||code==='Minus')this.ui.zoom=clamp(this.ui.zoom*(code==='Equal'?1.12:1/1.12),.57,2.51);
                else{
                    const axis=['ArrowUp','ArrowDown'].includes(code)?2:0;
                    const step=['ArrowUp','ArrowLeft'].includes(code)?-1:1;
                    const limit=g.sea?12342:22999;
                    this.ui.mapSelected[axis]=clamp(this.ui.mapSelected[axis]+step,-limit,limit);this.ui.mapImage=null;
                    this.ui.mapType=0;this.ui.mapInfo();
                }
                return;
            }
            if(['Tab','KeyM','KeyQ','KeyE'].includes(code)){
                e.preventDefault();if(e.repeat)return;
                if(code==='Tab'||code==='KeyM'&&this.ui.tab===2)this.back();
                else if(code==='KeyM')this.ui.journal(2);
                else this.action('tab'+mod(this.ui.tab+(code==='KeyE'?1:-1),5));
            }
        }else if(mode==='record'&&['KeyE','Space','Enter'].includes(code)){
            e.preventDefault();if(!e.repeat)this.back();
        }else if(mode==='modal'&&code==='KeyE'&&this.parent==='active'&&!e.repeat){this.back()}
    }
    bind(){
        const canvas=this.canvas;
        const sheet=$('movie');
        sheet.addEventListener('wheel',e=>{if(this.prints){e.preventDefault();this.prints.zoom(exp(-e.deltaY*.001))}},{passive:false});
        sheet.addEventListener('pointerdown',e=>this.prints?.grab(e));
        sheet.addEventListener('pointermove',e=>this.prints?.move(e));
        for(const k of ['pointerup','pointercancel','lostpointercapture'])sheet.addEventListener(k,()=>{if(this.prints)this.prints.drag=null});
        document.addEventListener('keydown',e=>this.key(e));
        document.addEventListener('keyup',e=>{
            if(this.screen==='guide'){this.guide.stopHold();return}
            let g=this.game;if(!g||this.screen!=='active')return;
            g.release(e.code);
            if(e.code==='KeyV')g.endTether();if(e.code==='KeyX')g.fire=false;
        });
        document.addEventListener('contextmenu',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()});
        canvas.addEventListener('mousedown',e=>{
            if(this.screen!=='active'||this.touch||e.sourceCapabilities?.firesTouchEvents)return;
            e.preventDefault();this.sound.enable();
            if(document.pointerLockElement!==canvas){
                if(e.button===1){this.dragLook=true;return}
                this.lock();
                if(!this.fallback)return;
            }
            if(e.button===0)this.game.beginFire();
            if(e.button===2)this.game.startTether();
        });
        document.addEventListener('mouseup',e=>{
            this.dragLook=false;if(!this.game||this.screen!=='active'||e.sourceCapabilities?.firesTouchEvents)return;
            if(e.button===0)this.game.fire=false;
            if(e.button===2)this.game.endTether();
        });
        document.addEventListener('mousemove',e=>{
            if(this.screen!=='active'||e.sourceCapabilities?.firesTouchEvents)return;
            if(document.pointerLockElement===canvas||this.dragLook)this.game.look(e.movementX,e.movementY);
        });
        canvas.addEventListener('wheel',e=>{
            if(this.screen==='active'){e.preventDefault();this.game.cycle(Math.sign(e.deltaY))}
        },{passive:false});
        document.addEventListener('pointerlockchange',()=>{
            if(document.pointerLockElement===canvas){
                this.waitLock=0;this.fallback=false;$('mouseHint').hidden=true;
                if(this.screen!=='active')document.exitPointerLock();
            }else if(this.screen==='active'&&!this.touch)this.pause();
        });
        document.addEventListener('pointerlockerror',()=>{this.waitLock=0;this.freeLook()});
        document.addEventListener('visibilitychange',()=>{
            if(document.hidden){if(this.screen==='active')this.pause();this.sound.ctx?.suspend().catch(()=>{})}
            else if(this.sound.ready)this.sound.ctx.resume().catch(()=>{});
            this.last=performance.now();
        });
        window.addEventListener('blur',()=>{if(this.screen==='active')this.pause()});
        window.addEventListener('resize',()=>this.redraw=true);
        window.addEventListener('pagehide',()=>{if(this.game?.s.intro)this.game.store(true)});
        $('movie').addEventListener('click',()=>{if(this.screen==='cinema'&&!this.cine.waiting)this.cine.next()});
        $('importFile').addEventListener('change',()=>this.importSave());
        canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(this.game)this.game.store();this.pause();showAlert('图形设备连接已中断，正在恢复。',12000)});
        canvas.addEventListener('webglcontextrestored',()=>location.reload());
        this.bindTouch();
    }
    bindTouch(){
        // A control may replace its own screen on pointerdown. Chromium can
        // retarget the subsequent tap to a newly revealed button. Suppress only
        // that touch, and release the guard at the start of the next gesture.
        let consumed=0;
        document.addEventListener('click',e=>{
            if(!consumed||performance.now()-consumed>790||!(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents))return;
            consumed=0;e.preventDefault();e.stopImmediatePropagation();
        },true);
        const touch=e=>{
            if(e.pointerType==='touch')consumed=0;
            if(e.pointerType!=='touch'||this.screen!=='active')return;
            const key=e.target.closest('#interact')?'use':e.target.closest('[data-input]')?.dataset.input;
            if(!key&&!e.target.closest('#stick')&&e.target!==this.canvas)return;
            consumed=performance.now();e.preventDefault();this.touch=true;
            document.body.classList.add('coarse');$('touch').hidden=false;$('mouseHint').hidden=true;
            this.sound.enable();let act=key||(e.target.closest('#stick')?'stick':'look');
            if(act==='pause'){this.pause();return}
            if(act==='bag'){this.openBook(0);return}
            if(act==='swap'){this.game.cycle(1,true);return}
            const point={act,x:e.clientX,y:e.clientY};
            if(act==='stick'){
                let r=$('stick').getBoundingClientRect();point.x=r.left+r.width/2;point.y=r.top+r.height/2;
            }
            this.touchMap.set(e.pointerId,point);e.target.setPointerCapture?.(e.pointerId);
            const codes={turn:'KeyG',jump:'Space',scan:'KeyF',use:'KeyE',burst:'KeyQ',recall:'KeyR',mend:'KeyB',lamp:'KeyL'};
            if(act==='fire')this.game.beginFire();
            if(act==='pull')this.game.startTether();
            if(codes[act]){point.code=codes[act];this.game.press(point.code)}
            if(act==='stick')drag(e);
        };
        const drag=e=>{
            const a=this.touchMap.get(e.pointerId);if(!a||this.screen!=='active')return;
            let dx=e.clientX-a.x,dy=e.clientY-a.y;
            if(a.act==='look'){
                this.game.look(dx*2.12,dy*2.12);a.x=e.clientX;a.y=e.clientY;
            }else if(a.act==='stick'){
                let l=max(1,hypot(dx,dy)/38);dx/=l;dy/=l;
                $('stick').firstElementChild.style.transform='translate('+dx+'px,'+dy+'px)';
                for(const [k,on] of [['KeyW',dy<-11],['KeyS',dy>11],['KeyA',dx<-11],['KeyD',dx>11],['ShiftLeft',Math.hypot(dx,dy)>31]]){
                    if(on)this.game.keys.add(k);else this.game.keys.delete(k);
                }
            }
        };
        const end=e=>{
            const a=this.touchMap.get(e.pointerId);if(!a)return;
            if(a.act==='stick'){
                for(let k of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])this.game.release(k);
                $('stick').firstElementChild.style.transform='';
            }
            if(a.act==='fire')this.game.fire=false;
            if(a.act==='pull')this.game.endTether();
            if(a.code)this.game.release(a.code);
            this.touchMap.delete(e.pointerId);
        };
        document.addEventListener('pointerdown',touch,{passive:false});
        document.addEventListener('pointermove',drag);
        for(const key of ['pointerup','pointercancel'])document.addEventListener(key,end);
    }
    visualOptions(){
        return {...this.o,resolution:this.o.resolution*(this.o.autoResolution?this.scaleFactor:1)};
    }
    sample(dt){
        this.perfElapsed+=dt;this.frames++;
        if(this.perfElapsed>2.24){
            this.fps=this.frames/this.perfElapsed;this.perfElapsed=0;this.frames=0;
            if(this.o.autoResolution){
                if(this.fps<42)this.scaleFactor=max(this.o.quality===2?.72:.61,this.scaleFactor-.08);
                else if(this.fps>57&&this.scaleFactor<1)this.scaleFactor=min(1,this.scaleFactor+.04);
            }
        }
    }
    loop(now){
        if(!this.running)return;
        const delta=(now-this.last)*.001,dt=clamp(delta,0,.106);
        this.last=now;this.clock+=dt;
        if(this.clock-this.sfxClock>.13){this.sound.tick(this.game);this.sfxClock=this.clock}
        const mode=this.screen,g=this.game;
        if(mode==='home'){
            if(this.redraw)this.titleSamples=0;
            // Motion-off needs only enough static samples to resolve the fine
            // ironwork. A resize or an options change starts a fresh sequence.
            if(this.redraw||(now-this.lastDraw>32&&(this.o.motion||this.titleSamples<(this.o.quality===2?8:1)))){
                if(this.o.motion)this.homeT+=min(.125,max(0,now-this.lastDraw)*.001);
                this.drawHome();this.lastDraw=now;this.titleSamples++;
            }
        }else if(mode==='cinema'){
            if(this.prints)this.prints.tick(dt);else this.cine.tick(dt);
        }else if(mode==='active'&&g){
            this.sample(delta);
            this.acc+=dt;
            const step=1/90;
            while(this.acc>=step&&this.screen==='active'){
                this.acc-=step;g.tick(step);
            }
            const c=g.render(this.visualOptions());this.ui.hud(c);
        }else if(mode!=='guide'){
            if(this.redraw){
                if(g)g.render(this.visualOptions());else this.drawHome();
            }
            if(now-this.lastDraw>30||this.redraw){this.ui.special(this.clock);this.lastDraw=now}
        }
        this.redraw=false;
        requestAnimationFrame(this.boundLoop);
    }
}
function fatal(err){
    console.error(err?.stack||err);
    $('loading').hidden=false;$('loading').style.pointerEvents='auto';$('loading').style.opacity=1;
    $('loadText').textContent='启动失败　'+String(err?.message||err).slice(0,308);
}
const app=new Lacuna();
app.boundLoop=t=>{try{app.loop(t)}catch(e){app.running=false;fatal(e)}};
app.boot().catch(fatal);
