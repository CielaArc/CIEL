// Offline 1080p capture. All frames come from the shipped game's renderer.
// The edit alternates regular control input and isolated architectural camera moves.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{spawn,spawnSync}=require('node:child_process');
const {once}=require('node:events');
const pathInRoot=p=>path.resolve(__dirname,'..',p);
process.chdir(pathInRoot('.'));
const proof=process.argv.includes('--proof'),fps=30;
const width=proof?928:1920,height=proof?522:1080;
const plan=[['print',4.74],['outside',4.62],['shore',4.38],['bowl',4.2],['steps',3.6],
    ['rail',3.95],['wreck',4.25],['wall',3.57],['grove',3.64],['woods',4.9],
    ['knock',3.5],['meal',4.22],['mother',4.27],['names',4.1],['wake',5.67],['bridge',4.56],
    ['break',4.9],['sigil',2.25],['collapse',3.63],['seam',3.5],['stone',3.41],
    ['roll',4.58],['skyline',3.35],['pendulum',4.34],['ribbon',5.77],['soles',4.8],
    ['embers',3.95],['burn',3.54],['night',4.4],['isle',6.21],['wordmark',4.85]];
const frameCount=plan.map(d=>Math.round(d[1]*fps)).reduce((a,b)=>a+b);
const duration=frameCount/fps,ffmpeg=process.env.FFMPEG||'ffmpeg';
function configure({width,height,fps,duration}){
    app.running=false;
    const seed=random(32526);Math.random=seed;
    const out=document.createElement('canvas');out.width=width;out.height=height;
    const ctx=out.getContext('2d',{alpha:false});
    const artwork=document.createElement('canvas');
    artwork.style.cssText='position:absolute;z-index:-2;left:0;top:0;width:100vw;height:88vh;pointer-events:none;';
    document.body.appendChild(artwork);
    const audioRate=48000;
    let clock=0;
    const offline=new (class extends OfflineAudioContext{
        get currentTime(){return clock}
        get state(){return 'running'}
        resume(){return Promise.resolve()}
    })(2,Math.ceil(duration*audioRate),audioRate);
    const Audio=window.AudioContext;
    window.AudioContext=function(){return offline};
    const score=new Resonance({...DEFAULT_OPTS,volume:.87,music:.94});score.enable();
    window.AudioContext=Audio;
    if(!score.ready)throw Error('Audio failed');
    const cue=(sound,vol=1,pitch=1)=>score.play(sound,vol,pitch);
    const opts={...DEFAULT_OPTS,quality:2,resolution:1,autoResolution:false,peace:true,tips:false};
    const renderer=app.renderer;
    const crest=new Image(),logo=new Image();
    const art=name=>getComputedStyle(document.documentElement).getPropertyValue(name).trim().slice(4,-1).replace(/["']/g,'');
    crest.src=art('--watcher');logo.src=art('--logotype');
    const prints={print:[30,SEA_INTRO[1][1]],wall:[33,'没有尽头才是高墙的意义。'],
        grove:[34,'绕过高墙，我看见偶尔一朵红花。'],mother:DREAMS[7].shots[3],names:DREAMS[7].shots[4],
        soles:DREAMS[10].shots[2],burn:DREAMS[0].shots[0],hands:[5,INTRO[3][1]]};
    let g,scene,elapsed,globalStart,sec,prize,foe,info;
    const openHouse=()=>{
        const h=ray([324,3457.69,-40],[0,0,-1],15);
        if(!h||!W.carve(...h.p,1.71))throw Error('The wall did not open');
        renderer.dirty=true;
    };
    const moveCamera=(eye,yaw,pitch,fov)=>{
        let p=g.player;
        p.p=plus(eye,Y,-1.64);g.eye=eye;p.yaw=yaw;p.pitch=pitch;
        p.ground=false;g.dir=forward(yaw,pitch);g.opts.fov=fov;
        if(W.stream(...p.p,2))renderer.dirty=true;
        g.repopulate();g.focus();
    };
    const startGame=(position,yaw,pitch,id=0,fov=68,sea=false)=>{
        const state=freshSave(1709,sea);
        state.luck=sea?371:3905;state.pos=position;state.yaw=yaw;state.pitch=pitch;
        state.gear=RELICS.map((_,i)=>i);state.active=id;
        g=new CityGame(state,{...opts,fov},renderer,(event,val)=>{
            if(event==='sound')score.play(val.sound,val.vol,val.pitch,val.pan);
        });
        g.store=()=>true;
        g.t=12;g.timer.grace=0;g.player.ground=true;g.motion.walk=0;
        g.focus();info={};
    };
    const aim=(target)=>{let d=norm(sub(target,g.eye));g.player.yaw=atan2(d[0],-d[2]);g.player.pitch=Math.asin(d[1]);g.dir=d;g.focus()};
    window.take=async(id,origin,seconds)=>{
        globalStart=origin;clock=origin;scene=id;sec=seconds;elapsed=0;g=null;foe=null;
        score.scene(prints[id]||id==='wordmark'?'cinema':'active');
        renderer.prev=null;
        if(prints[id]){
            let plate=loadPlate(prints[id][0]);await plate.ready;
            if(plate.failed)throw Error('Print unavailable');
            cue('plate',.96,id==='grove'?1.24:.93);return;
        }
        switch(id){
        case 'outside':startGame([124,3467,214],-.46,.14,8,52,true);g.clean=true;cue('wind',.3,.51);break;
        case 'shore':startGame(strandOrigin.slice(),0,.197,0,69,true);cue('discover',.55,.96);break;
        case 'bowl':startGame([-106,3513,275],-.68,.17,1,46,true);g.clean=true;cue('bell',.32,.61);break;
        case 'steps':startGame([526,3526,600],-.638,.047,11,45,true);g.clean=true;break;
        case 'rail':startGame([0,3456.1,-202],0,.262,7,74,true);g.clean=true;cue('ironStep',.56,.59);break;
        case 'wreck':startGame([-8,3465,396],.297,.254,18,71,true);g.clean=true;cue('bell',.26,.48);break;
        case 'woods':startGame([372.67,3456.06,53.5],-.079,.183,21,68,true);g.garden=1;g.press('KeyW');break;
        case 'knock':startGame([324,3456.07,-40],0,-.051,0,69,true);g.garden=.826;break;
        case 'meal':
            startGame([324,3456.12,-54.17],0,.102,0,71,true);
            openHouse();g.press('KeyW');g.garden=.5;break;
        case 'wake':
            startGame([324,3456.09,-66.26],0,-.021,0,66,true);
            openHouse();g.clean=true;g.focus();g.interact();
            if(!g.flags.has('dream7'))throw Error('Missed the flower');
            break;
        case 'pendulum':startGame([-555,3699,431],-.739,.384,6,66,true);g.clean=true;cue('bell',.41,.67);break;
        case 'ribbon':{
            const data={x:-2,z:1,a:PI*.709,offset:0},b=beltFrame(data);
            startGame(plus(b.c,b.u,.49),0,.083,8,73,true);
            if(!g.enterBelt(data))throw Error('Belt entry');
            g.press('KeyW');g.press('ShiftLeft');break;
        }
        case 'isle':startGame([11,3454,2300],-.346,.14,7,54,true);g.clean=true;cue('wash',.44,.76);break;
        case 'roll':startGame(strandOrigin.slice(),0,.179,18,72,true);break;
        case 'skyline':startGame([99,3660,190],-.52,.138,16,72,true);g.clean=true;break;
        case 'embers':{
            const f=seaFires(strandOrigin,1).find(a=>a.cell.every(n=>n===0));
            startGame(plus(f.p,Z,26),0,.153,17,68,true);g.clean=true;g.press('KeyW');break;
        }
        case 'night':startGame([0,3456.05,2272.2],0,.204,8,64,true);g.clean=true;cue('seam',.31,.72);break;
        case 'bridge':startGame([0,.01,74],0,.168,0,69);prize=g.items.find(a=>a.id==='0,0,0:first');
            g.s.gear=[0];cue('discover',.65,1.02);break;
        case 'soar':startGame([0,.011,40.01],0,.294,18,74);cue('wind',.49,.84);break;
        case 'infinite':startGame([-173,31,45],.17,.61,5,70);cue('level',.40,.75);break;
        case 'break':startGame([-5.2,.01,56],-PI/2,.144,0,68);break;
        case 'sigil':startGame([-15.55,0,56],-PI/2,.14,0,67);g.press('KeyW');break;
        case 'collapse':startGame([0,.04,69],0,-.05,12,72);g.s.sigil=0;g.s.sigils[0]=1;break;
        case 'passage':startGame([81,42.2,-19],PI,-.151,16,72);cue('wind',.41,.61);break;
        case 'defend':startGame([0,.02,25],0,.07,11,69);g.opts.peace=false;
            foe=g.enemies.find(e=>e.id==='0,0,0:watch');break;
        case 'seam':startGame([-8.86,.027,17.6],0,.17,15,71);break;
        case 'temple':startGame([4,24,-96],-.07,.19,1,64);cue('discover',.53,.75);break;
        case 'memory':startGame([81,22,67.7],PI,.24,16,68);g.press('KeyW');cue('plate',.44,1.58);break;
        case 'stone':startGame([-7,25,-275],.128,.432,5,63);cue('bell',.63,.61);break;
        case 'hands':cue('plate',.81,1.24);break;
        case 'wordmark':startGame([124,3464,223],-.784,.186,0,62,true);cue('discover',.76,1.04);cue('bell',.57,1.5);break;
        }
    };
    const step=j=>{
        let t=j/90,u=t/sec;clock=globalStart+t;
        const p=g?.player;
        let real=!prints[scene];
        switch(scene){
        case 'outside':
            real=false;moveCamera([130-52*u,3464+11*u,222-20*u],-.517+.164*u,.159+.021*u,57);break;
        case 'shore':
            if(j===21)g.press('KeyW');
            if(j===89)g.interact();
            if(j===195)g.press('ShiftLeft');
            p.pitch=.192-.27*smooth(.22,.87,t)+.431*smooth(.98,3.93,t);
            p.yaw=-.184*smooth(.19,.94,t)+.184*smooth(1.14,2.41,t);break;
        case 'bowl':
            real=false;moveCamera([-115-34*u,3489+26*u,316-12*u],-.586+.08*u,.24-.061*u,51);break;
        case 'steps':
            real=false;moveCamera([552-34*u,3534-15*u,607+14*u],-.678+.113*u,.023+.046*u,46);break;
        case 'rail':
            real=false;
            moveCamera([.9-.7*u,3457.76+.07*u,-201-35*u],-.012,.274+.183*sin(u*PI*.83),76);
            break;
        case 'wreck':
            real=false;
            moveCamera([-7-10*u,3463+10.5*u,395-26*u],.269+.155*u,.351-.206*u,73);
            break;
        case 'woods':
            if(j===150)g.release('KeyW');
            p.yaw=-.079-.04*smooth(.86,1.92,t)-.217*smooth(2.22,4.77,t);
            p.pitch=.183-.559*smooth(.21,1.79,t)+1.371*smooth(2.55,4.93,t);
            break;
        case 'knock':
            if(j===48)g.beginFire();
            if(j===55)g.fire=false;
            if(j===110)g.press('KeyW');
            if(j===260)g.release('KeyW');
            p.pitch=-.051+.173*smooth(1.37,3.5,t);
            break;
        case 'meal':
            if(j===156)g.release('KeyW');
            p.pitch=.102-.167*smooth(.17,2.23,t)+.035*smooth(2.84,4.56,t);
            break;
        case 'wake':
            p.pitch=-.021+1.168*smooth(.14,5.34,t);
            p.yaw=.61*smooth(.91,5.58,t);
            break;
        case 'pendulum':
            real=false;
            moveCamera([-552-32*u,3685+40*u,436+11*u],-.73+.261*u,.419-.244*u,69);
            break;
        case 'ribbon':
            p.yaw=.022*sin(u*2*PI);p.pitch=.071+.163*sin(PI*u)-.138*smooth(.76,.99,u);
            if(j===494)g.release('KeyW');
            break;
        case 'isle':
            real=false;moveCamera([10+3*u,3454.84+.49*u,2297+7*u],-.334-.019*u,.126+.021*u,54);
            break;
        case 'roll':
            if(j===58)g.turnWorld();
            if(j>120)p.pitch=-.159-.42*smooth(1.57,4.4,t);
            break;
        case 'skyline':
            real=false;moveCamera([97+18*u,3640+95*u,192+21*u],-.635+.197*u,.081+.032*u,87);break;
        case 'embers':
            if(j===146)g.release('KeyW');p.pitch=.167-.105*u;break;
        case 'night':
            real=false;moveCamera([0,3457.84+.667*u,2273-3.5*u],-.045+.168*u,.132+.231*u,68);break;
        case 'bridge':
            if(j===24)g.press('KeyW');
            if(j===72)g.release('KeyW');
            if(j===118)g.interact();
            if(j===153)g.press('KeyW');
            if(j===200)g.press('ShiftLeft');
            p.pitch=.168-.295*smooth(.05,1.18,t)+.424*smooth(1.47,3.85,t);
            p.yaw=-.184*smooth(.16,1.02,t)+.184*smooth(1.46,2.32,t);
            break;
        case 'soar':
            if(t<.72)p.pitch=mix(.294,.962,smooth(0,.68,t));
            if(j===64){aim(wayPoint([0,0,0],1));g.startTether()}
            if(j>322&&p.ground)p.pitch=chase(p.pitch,.053,1/90,4);
            break;
        case 'infinite':
            real=false;moveCamera([-173+10.2*u,32.7+19.4*u,45.2-5.6*u],.231-.213*u,.568-.409*u,69);
            break;
        case 'break':
            if(j<92)p.pitch=.137-.178*smooth(.14,.91,t);
            if(j===96){aim([-11.9,1.42,56]);g.beginFire()}
            if(j===100)g.fire=false;
            if(j===174)g.press('KeyW');
            if(j===323)g.release('KeyW');
            if(j>112)p.pitch=-.033+.22*smooth(1.6,4.85,t);
            break;
        case 'sigil':
            if(j===43)g.release('KeyW');
            if(j===84)g.interact();
            p.pitch=.145-.115*smooth(1.12,1.97,t);break;
        case 'collapse':
            p.pitch=-.05-.09*smooth(.0,.52,t)-.497*smooth(1.09,3.29,t);
            if(j===49)g.shock();
            if(j===115)g.press('KeyW');
            if(j===166)g.release('KeyW');
            break;
        case 'passage':
            real=false;
            moveCamera([81,43.84-19.96*u,-19+86.7*u],PI,-.14+.309*smooth(.29,1,u),72);
            break;
        case 'defend':
            if(foe?.hp>0)aim(foe.pos);
            if(j===24)g.press('KeyW');
            if(j===82)g.beginFire();
            if(foe?.hp<=0){g.fire=false;p.pitch=chase(p.pitch,.169,1/90,1.5)}
            if(j===184)g.release('KeyW');break;
        case 'seam':
            if(j===40)g.press('KeyW');
            if(j===237)g.release('KeyW');
            if(j===189)g.press('KeyL');
            p.pitch=.169-.103*smooth(.24,1.68,t)+.235*smooth(2.09,3.4,t);
            p.yaw=.67*smooth(1.54,3.29,t);
            break;
        case 'temple':
            real=false;moveCamera([6-6*u,21.7+11.5*u,-95-12*u],-.086+.086*u,.251-.084*u,62);break;
        case 'memory':
            if(j===111)g.release('KeyW');
            p.pitch=.224-.085*smooth(.21,1.51,t);
            if(j===165)cue('find',.41,.75);
            break;
        case 'stone':
            real=false;moveCamera([-8+12*u,26+14.5*u,-272-9*u],.149-.237*u,.457-.219*u,63);break;
        case 'wordmark':case 'hands':case 'print':real=false;break;
        }
        if(g){if(real)g.tick(1/90);else g.t+=1/90}
        if(scene==='ribbon'&&!g.ribbon)throw Error('Belt lost');
        if(j%12===0)score.tick(g);
    };
    const label=(text,font,x,y,color,space)=>{
        ctx.save();ctx.fillStyle=color;ctx.font=font;
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.letterSpacing=space+'px';
        ctx.fillText(text,x+space*.5,y);ctx.restore();
    };
    const film=(t,u)=>{
        let [n,words]=prints[scene];
        printPlate(artwork,n,t,1,{position:.18+.64*u});
        ctx.drawImage(artwork,0,.06*height,width,.88*height);
        ctx.save();ctx.scale(width/1920,height/1080);
        let sh=ctx.createLinearGradient(0,750,0,1020);sh.addColorStop(0,'#06080c00');sh.addColorStop(1,'#05080be8');
        ctx.fillStyle=sh;ctx.fillRect(0,750,1920,270);
        ctx.globalAlpha=smooth(.3,1.05,t)*smooth(sec-.12,sec-.68,t);
        ctx.shadowColor='black';ctx.shadowBlur=9;
        label(words,'35px CitySerif',960,913,'#fff7e3',5);
        label(ROMANS[n]+'   /   '+PLATE_NAMES[n],'20px CitySerif',960,971,'#e7c998',4);
        ctx.restore();
    };
    const card=(t,u)=>{
        ctx.save();ctx.scale(width/1920,height/1080);
        const fog=ctx.createLinearGradient(0,0,1590,0);fog.addColorStop(0,'#030910f5');fog.addColorStop(.32,'#060e13ac');fog.addColorStop(1,'#060c1000');
        ctx.fillStyle=fog;ctx.fillRect(0,0,1920,1080);
        ctx.globalAlpha=smooth(.09,1,t);ctx.shadowColor='#0008';ctx.shadowBlur=22;
        ctx.drawImage(crest,219,248,499,499*crest.height/crest.width);
        ctx.drawImage(logo,278,416,381,381*logo.height/logo.width);
        label('CIEL','38px Cinzel',464,666,'#dedfd4',21);
        ctx.fillStyle='#d2cfb8';ctx.fillRect(255,666,106,1);ctx.fillRect(572,666,106,1);
        for(let x of [361,572]){ctx.save();ctx.translate(x,666);ctx.rotate(PI/4);ctx.fillRect(-3,-3,6,6);ctx.restore()}
        ctx.restore();
    };
    window.capture=(frame,draw=true)=>{
        let t=frame/fps,u=t/sec;
        while(elapsed<=frame*3)step(elapsed++);
        if(!draw)return;
        ctx.fillStyle='#060a0d';ctx.fillRect(0,0,width,height);
        if(prints[scene])film(t,u);
        else{
            if(scene==='wordmark'){app.homeT=t+1;app.o.quality=2;app.drawHome()}
            else g.render();
            ctx.drawImage(app.canvas,0,0,width,height);
            if(scene==='wordmark')card(t,u);
        }
        const cut=!!prints[scene];
        let blend=smooth(0,cut?.44:scene==='wordmark'?.52:.135,t)*smooth(sec,sec-(scene==='wordmark'?.94:cut?.31:.144),t);
        if(blend<.999){ctx.fillStyle='rgba(5,9,11,'+(1-blend)+')';ctx.fillRect(0,0,width,height)}
        if(renderer.gl.getError()!==0)throw Error('GL error in '+scene);
        return out.toDataURL('image/jpeg',.96).split(',')[1];
    };
    window.stats=()=>[scene,g?.player.p.map(v=>v.toFixed(2)),g?.activeId,g?.s.sigil,g?.s.folds,g?.s.kills,g?.near?.kind,!!g?.player.ground];
    window.mixdown=async()=>{
        const audio=await offline.startRendering(),n=audio.length;
        const pcm=new Int16Array(2*n);
        for(let ch=0;ch<2;ch++){
            const d=audio.getChannelData(ch);
            for(let j=0;j<n;j++)pcm[2*j+ch]=round(32767*clamp(d[j],-1,1));
        }
        return base64bytes(new Uint8Array(pcm.buffer));
    };
    return Promise.all([renderer.prepareWorld(true),crest.decode(),logo.decode(),document.fonts.ready]).then(()=>true);
}

(async()=>{
    fs.mkdirSync('build',{recursive:true});fs.mkdirSync('shots',{recursive:true});
    const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-timer-throttling','--force-device-scale-factor=1']});
    const video='build/frames.mp4',sound='build/soundtrack.pcm';
    let pipe=null,done=null;
    try{
        let p=await browser.newPage({viewport:{width,height}});
        p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,160))});
        await p.goto(pathToFileURL(pathInRoot('index.html')).href);
        await p.waitForFunction(()=>app.running&&app.screen==='home'&&$('loading').hidden);
        await p.evaluate(configure,{width,height,fps,duration});
        if(!proof){
            pipe=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-an','-vf','scale=out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','17','-threads','6',video],{stdio:['pipe','ignore','inherit'],windowsHide:true});
            done=once(pipe,'close');
        }
        let cursor=0;
        for(let [chapter,seconds] of plan){
            let length=Math.round(seconds*fps);
            await p.evaluate(([chapter,cursor,d])=>take(chapter,cursor,d),[chapter,cursor/fps,length/fps]);
            const samples=[.09,.31,.51,.71,.91].map(f=>Math.floor(length*f));
            for(let i=0;i<length;i++){
                const sample=samples.indexOf(i);
                if(proof&&sample<0&&i<length-1)continue;
                let raw=await p.evaluate(([i,draw])=>capture(i,draw),[i,!proof||sample>=0]);
                if(!raw)continue;
                const img=Buffer.from(raw,'base64');
                if(sample>=0)fs.writeFileSync('shots/film-'+chapter+sample+'.jpg',img);
                if(!proof&&!pipe.stdin.write(img))await once(pipe.stdin,'drain');
            }
            let result=await p.evaluate(()=>stats());console.log(JSON.stringify(result));
            cursor+=length;
        }
        assert.equal(cursor,frameCount);
        if(!proof)pipe.stdin.end();
        let pcm=Buffer.from(await p.evaluate(()=>mixdown()),'base64');
        fs.writeFileSync(sound,pcm);
        assert(Math.abs(pcm.length-48000*4*duration)<8);
        let peak=0;for(let n=0;n<pcm.length;n+=2)peak=Math.max(peak,Math.abs(pcm.readInt16LE(n)));
        console.log('Sound peak',peak,'time',duration,'frames',frameCount);
        assert(peak>2000);
        if(!proof){
            assert.equal((await done)[0],0);
            fs.mkdirSync('预览',{recursive:true});
            const output=spawnSync(ffmpeg,['-y','-hide_banner','-loglevel','error','-i',video,'-f','s16le','-ar','48000','-ac','2','-i',sound,
                '-c:v','copy','-af','volume='+Math.min(3.3,29600/peak).toFixed(4)+',afade=t=out:st='+(duration-1.35).toFixed(3)+':d=1.35','-c:a','aac','-b:a','192k','-movflags','+faststart','-metadata','title=隙城 · CIEL ｜引擎实景','预览/隙城-实机预览.mp4'],{stdio:'inherit',windowsHide:true});
            assert.equal(output.status,0);
        }
    }finally{if(pipe&&!pipe.stdin.writableEnded)pipe.stdin.end();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
