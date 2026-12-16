const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
const url=pathToFileURL(path.resolve(process.env.GAME_FILE||'index.html')).href;
const s=Number(process.env.SCALE)||1;
(async()=>{
    const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--autoplay-policy=no-user-gesture-required']});
    const errors=[];
    try{
        const ctx=await browser.newContext({viewport:{width:+process.env.WIDTH||1440,height:+process.env.HEIGHT||810},deviceScaleFactor:s,acceptDownloads:true,hasTouch:!!process.env.TOUCH,isMobile:!!process.env.TOUCH});
        if(process.env.NOLOCK)await ctx.addInitScript(()=>{Object.defineProperty(HTMLCanvasElement.prototype,'requestPointerLock',{value:undefined})});
        const p=await ctx.newPage();
        p.setDefaultTimeout(6200);
        p.on('pageerror',e=>{errors.push(e.message);console.error('pageError',e.stack)});
        p.on('console',e=>{if(e.type()==='error')errors.push(e.text());if(e.type()!=='debug')console.log(e.type(),e.text().slice(0,1300))});
        p.on('request',r=>{if(/^http/.test(r.url()))errors.push('External request '+r.url())});
        const wait=ms=>p.waitForTimeout(ms);
        const snap=async(name,delay=300)=>{
            if(process.env.NOSHOTS)return;
            await wait(delay);
            const what=await state();
            console.log(name,what);assert.equal(what.gl,0);assert(what.go);
            await p.screenshot({path:'shots/'+(process.env.PREFIX||'')+name+'.png',timeout:5000});
        };
        const evaljs=code=>p.evaluate(code);
        const key=code=>p.keyboard.press(code);
        const state=()=>evaljs('({screen:app.screen,go:app.running,locked:!!document.pointerLockElement,t:app.game?.t?.toFixed(1),gl:app.renderer.gl.getError()})');
        const waitScreen=async screen=>{await p.waitForFunction(mode=>app.screen===mode&&app.running,screen)};
        const click=async act=>{await p.locator('[data-act="'+act+'"]:visible').first().click({timeout:4400});await wait(114)};
        const init=async()=>{
            await p.goto(url);await waitScreen('home');await p.waitForFunction(()=>$('loading').hidden);await p.evaluate('document.fonts.ready.then(()=>true)');
        };
        await init();
        const mode=process.argv[2]||'walk';
        if(mode==='walk'){
            await snap('01-title');
            await click('help');await snap('02-help');await key('Escape');await click('settings');await snap('03-settings');
            await key('Escape');await click('start');await waitScreen('cinema');await snap('04-intro',1450);
            await key('Space');await waitScreen('active');await snap('05-spawn',1046);
            console.log('before move',await evaljs('[app.game.player.p,app.game.eye,app.game.activeId,app.game.opts]'));
            await p.keyboard.down('w');await p.waitForFunction(()=>app.game.player.p[2]<71.97);await p.keyboard.up('w');await snap('06-find');
            console.log('item',await evaljs('app.game.near'));
            await key('e');await wait(160);await key('f');await snap('07-scan',1010);
            assert(await evaljs('app.game.s.gear.length')>1);
            await key('Tab');await waitScreen('journal');await snap('08-inventory');
            await click('tab1');await snap('09-skills');await click('tab2');await snap('10-map');await click('tab3');await snap('11-records');
            await key('Tab');await waitScreen('active');
            await p.keyboard.down('w');await p.waitForFunction(()=>app.game.player.p[2]<60.2);await p.keyboard.up('w');
            await wait(231);console.log('memory near',await evaljs('app.game.near'));
            await key('e');await waitScreen('record');await snap('12-leaf',744);
            await key('e');await waitScreen('active');
            await p.keyboard.down('w');await p.keyboard.down('Shift');await p.waitForFunction(()=>app.game.player.p[2]<17.3);await p.keyboard.up('w');await p.keyboard.up('Shift');await wait(208);
            console.log('bridge',await evaljs('[app.game.s.rank,app.game.player.p,app.game.visited.size,app.game.s.notes,app.fps]'));
            await snap('13-gate');
            await key('m');await click('tab1');await click('upgrade1');
            await key('Tab');await waitScreen('active');await key('p');await snap('14-pause');
            await click('home');await waitScreen('home');await snap('15-continue');
            await click('storage');await snap('16-save');
            let [download]=await Promise.all([p.waitForEvent('download'),click('export')]);
            await download.saveAs('build/test-save.json');
            let save=JSON.parse(fs.readFileSync('build/test-save.json','utf8'));assert(save.notes.length&&save.gear.length===2&&save.skills[1]===1);
            await key('Escape');await click('start');await waitScreen('active');await wait(380);
            await evaljs('app.game.player.pitch=-1.454');await snap('17-feet');
            await key('q');await snap('18-shatter',124);
            await p.keyboard.down('r');await wait(1090);await p.keyboard.up('r');await wait(1640);
            console.log('recall',await evaljs('[app.game.player.p, app.game.player.ground, W.damageCount(),app.fps]'));
            await key('p');await click('home');
            await p.reload();await waitScreen('home');await click('start');await waitScreen('active');
            console.log('loaded',await evaljs('[app.game.s.gear,app.game.s.notes,W.damageCount(),app.game.s.skills]'));
            assert(await evaljs('W.damageCount()')>0);
        }else if(mode==='quick'){
            await snap('title');
            await click('seaStart');await waitScreen('cinema');await key('Space');await waitScreen('active');await snap('game',980);
            await key('Tab');await snap('bag');await click('tab1');await snap('growth');
            await click('tab2');await snap('atlas');await click('tab3');await snap('memo');
        }else if(mode==='home')await snap('title');
        else if(mode==='extra'){
            const f=new Function('p','wait','snap','evaljs','click','key','waitScreen','assert','ctx','return (async()=>{'+fs.readFileSync(process.argv[3],'utf8')+'})()');
            await f(p,wait,snap,evaljs,click,key,waitScreen,assert,ctx);
        }
        const last=await state();assert.equal(last.gl,0);assert(last.go);
        assert(!errors.length,errors.join(' '));
        console.log('Browser test passed');
    }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
