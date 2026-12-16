// A field guide in motion. The 3-D sequences are the game's own models
// and renderer, at 90 simulation steps per second. Only selection of the
// viewpoint and cuts between field/portrait plates belong to this script.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{once}=require('node:events');
const {spawn,spawnSync}=require('node:child_process');
process.chdir(path.resolve(__dirname,'..'));
const fps=30,proof=process.argv.includes('--proof'),encoder=process.env.FFMPEG||'ffmpeg';
const scenes=[['title',2.4],['leaf0',3.2],['hands',4.5],['leaf2',3.0],['scan',3.6],
              ['leaf1',3.2],['glide',4.4],['first',3.6],['last',3.6],['glass',4.2],
              ['leaf6',3.4],['ring',8.2],['silent',4.6]];
const duration=scenes.reduce((sum,s)=>sum+Math.round(s[1]*fps),0)/fps;

async function prepare({duration}){
    app.running=false;app.lock=()=>{};
    const r=app.renderer,rate=48000,opts={...DEFAULT_OPTS,autoResolution:false,quality:2,resolution:1};
    await r.prepareWorld(true);
    Object.assign(app.o,opts);
    let time=0,stepNo=0;
    const offline=new (class extends OfflineAudioContext{
        get currentTime(){return time}
        get state(){return 'running'}
        resume(){return Promise.resolve()}
    })(2,Math.ceil((duration+1)*rate),rate);
    const oldAudio=window.AudioContext;
    window.AudioContext=function(){return offline};
    Math.random=random(17199);
    const score=app.sound=new Resonance({...opts,volume:.74,music:.83});score.enable();
    window.AudioContext=oldAudio;
    if(!score.ready)throw Error('No sound');
    score.scene('home');
    let g,p,crew,scene,local,total;
    const home=[0,1570,0],animations=new WeakMap();
    const tap=k=>{g.press(k);g.release(k)};
    const held=(k,on)=>{if(g.keys.has(k)!==on){if(on)g.press(k);else g.release(k)}};
    const flags={sweep:0,glide:0,acquired:0,bell:0,clock:0};
    function world(bell=false){
        const s=freshSave(1709);s.intro=true;s.luck=371;
        if(bell)s.pos=[0,.04,10.44];
        g=app.game=new CityGame(s,{...opts,peace:!bell},r,(ev,data)=>app.signal(ev,data));
        g.t=bell?18:11;p=g.player;p.yaw=0;p.pitch=bell?-.023:.14;
        g.tick(1/90);r.meshes?.prime(g);
        app.set('active');app.ui.queued.length=0;app.ui.lastToast=-.3;app.ui.bannerTime=-60;
        app.ui.lastWep=-1;app.ui.gainEnd=0;$('mouseHint').hidden=true;
    }
    for(const i of [0,2,1,6])await assetSource('guide-'+(i===6?'6-tide':i)+'.webp');
    window.sceneOpen=async (name,count)=>{
        scene=name;local=0;total=count*3;r.prev=null;r.aquarium=false;
        if(app.screen==='guide')app.guide.close();
        if(name.startsWith('leaf')){
            const id=Number(name.at(-1));
            if(id===6)world(true);
            app.guide.open();
            await app.guide.show(id);
            if(!$('guideArt').firstElementChild?.naturalWidth)throw Error('Missing plate');
            score.play('page',.52);
        }else if(name==='hands')world();
        else if(name==='glide'||name==='scan'||name==='ring'){
            app.set('active');$('mouseHint').hidden=true;
            if(name==='ring'&&g.near?.kind!=='bell')throw Error('Lost the bell');
        }else if(['first','last','glass'].includes(name)){
            g.resetControls();r.aquarium=true;$('hud').hidden=true;
            if(name==='glass'){
                crew=[1,5,6].map((k,j)=>{
                    const a=makeFoe('specimen'+j,k,O,j+.18);
                    a.seen=home;a.flips=0;
                    return a;
                });
                score.play('discover',.51,.852);
            }
        }else if(name==='silent'){
            $('hud').hidden=true;score.scene('home');
            const c=[0,3457.77,162];W.setSea(1);W.start(1709,0,2,...c);r.dirty=true;
        }
        return scene;
    };
    function step(){
        time=stepNo/90;
        const z=local/90;
        if(stepNo%12===0)score.tick(g);
        if(scene.startsWith('leaf')){
            if(local===66){
                const key={leaf0:1,leaf2:0,leaf1:2,leaf6:3}[scene];
                app.guide.trace(key,scene==='leaf1');
                clearTimeout(app.guide.returnTimer);
                clearTimeout(app.guide.heldTimer);
            }
            if(scene==='leaf1'&&local===100){
                app.guide.holding.classList.replace('holding','pressed');
                score.play('discover',.26,1.24);
            }
        }else if(scene==='hands'){
            p.pitch=.129-1.587*smooth(.26,1.82,z)+1.549*smooth(2.37,4.31,z);
            p.yaw=-.072*sin(PI*z/4.5);
            held('KeyW',local>=292&&local<339);
            g.tick(1/90);
        }else if(scene==='scan'){
            p.pitch=.091-.238*smooth(0,1.57,z)+.228*smooth(2.79,3.6,z);
            p.yaw=-.537*smooth(.32,1.47,z)+.537*smooth(2.19,3.55,z);
            if(local===26)tap('KeyF');
            if(local===142){
                if(g.near?.kind!=='weapon')throw Error('Lost the relic '+p.p+' '+g.near?.kind);
                tap('KeyE');flags.acquired=g.s.gear.length;
            }
            g.tick(1/90);
            flags.sweep=Math.max(flags.sweep,g.timer.scan);
        }else if(scene==='glide'){
            held('KeyW',local<363);held('ShiftLeft',local<310);
            if(local===37)tap('Space');
            held('Space',local>=82&&local<286);
            p.pitch=.08-.415*smooth(.82,2.137,z)+.593*smooth(2.15,4.27,z);
            if(local===302)tap('Digit1');
            g.tick(1/90);
            flags.glide=max(flags.glide,g.motion.glide);
        }else if(scene==='ring'){
            if(local===48){tap('KeyE');flags.bell=+(!!g.boss)}
            if(g.boss){
                const a=g.boss,v=sub(a.pos,g.eye);
                p.yaw=chase(p.yaw,atan2(v[0],-v[2]),1/90,12);
                p.pitch=chase(p.pitch,Math.asin(norm(v)[1]),1/90,9);
                held('KeyS',local<190);
                const dodge=a.move==='fan'&&a.clock>.46;
                held('KeyD',dodge&&a.side<0);held('KeyA',dodge&&a.side>0);
                if(a.move==='sweep'&&p.ground&&a.clock-CLOCK_MOVES.sweep.time>.35)tap('Space');
                g.fire=(local>387&&local<429)||(local>592&&local<648);
                flags.clock+=1;
            }
            g.tick(1/90);
            if(g.travel)throw Error('Left arena');
        }
        stepNo++;local++;
    }
    function study(){
        const group=scene!=='glass',a=local/total,t=8+local/90;
        const radius=group?9.65:14.53;
        const eye=add(home,[mix(-.7,.7,a),.14*cos(PI*a),radius-.721*a]);
        const c=frame(eye,atan2(-eye[0],eye[2]),-.008,group?35:36,innerWidth/innerHeight);
        r.begin();r.climate=CLIMATES[0].map(x=>Array.isArray(x)?x.slice():x);r.climate[4]=.15;
        if(group){
            for(let j=0;j<3;j++){
                const type=j+(scene==='first'?0:3);
                resident(r.props,r.sparks,{type,p:add(home,[(j-1)*2.916,.02,0])},t,c,false);
            }
        }else for(let j=0;j<3;j++){
            const b=crew[j];b.radius=[.718,1.237,.797][j];
            b.pos=add(home,[(j-1)*4.723,.177*sin(t*1.36+j)-.131,0]);
            b.seen=plus(b.pos,[.28*sin(t*.87+j*PI*.71),-.061,1],12);
            b.charge=0;queueGel(r,b,eye,t,false);
        }
        r.light(add(home,[3,4.1,2]),[.918,.84,.727],10);
        r.light(add(home,[-4,.51,1.22]),[.31,.565,.917],10);
        r.light(add(home,[0,1.35,-2.152]),[.792,.867,1.091],10);
        r.render(c,t,opts);
    }
    window.advance=()=>{
        step();step();step();
        if(scene==='title'){app.homeT=18+local/90;app.drawHome()}
        else if(scene==='silent'){
            const z=local/total;
            const c=frame([0,3457.77+.36*z,162-4.6*z],-.034+.069*z,.131+.122*z,66,innerWidth/innerHeight);
            r.begin();r.render(c,18+local/90,opts);
        }else if(['first','last','glass'].includes(scene))study();
        else if(!scene.startsWith('leaf')){
            const c=g.render(opts);app.ui.hud(c);
        }
        for(const anim of document.getAnimations()){
            if(!animations.has(anim))animations.set(anim,time);
            anim.pause();anim.currentTime=1000*(time-animations.get(anim));
        }
        if(r.gl.getError())throw Error('GL '+scene);
        return flags;
    };
    window.finishScore=async()=>{
        const buffer=await offline.startRendering(),n=Math.round(stepNo*rate/90);
        const pcm=new Int16Array(n*2);
        for(let ch=0;ch<2;ch++){
            const source=buffer.getChannelData(ch);
            for(let i=0;i<n;i++)pcm[2*i+ch]=round(clamp(source[i],-1,1)*32767);
        }
        return base64bytes(new Uint8Array(pcm.buffer));
    };
}

(async()=>{
    const browser=await chromium.launch({channel:'msedge',headless:true});
    const viewport=proof?{width:1024,height:576}:{width:1920,height:1080};
    const video='build/pilgrim.mp4',audio='build/pilgrim.pcm',out='预览/隙城-行旅实录.mp4';
    const errors=[],url=pathToFileURL(path.resolve('index.html')).href;
    let pipe;
    try{
        const page=await browser.newPage({viewport});
        page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
        await page.goto(url);
        await page.waitForFunction(()=>app.running&&app.screen==='home'&&$('loading').hidden);
        await page.evaluate(prepare,{duration});
        let end;
        fs.mkdirSync('build/pilgrim-proof',{recursive:true});fs.mkdirSync('预览',{recursive:true});
        if(!proof){
            const fade='fade=t=in:d=0.54,fade=t=out:st='+(duration-1.21).toFixed(2)+':d=1.21';
            pipe=spawn(encoder,['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0',
                '-vf',fade+',scale=out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
                '-c:v','libx264','-preset','fast','-crf','16','-threads','5',video],{windowsHide:true,stdio:['pipe','ignore','inherit']});
            end=once(pipe,'close');
        }
        let flags;
        for(const [name,seconds] of scenes){
            const count=Math.round(fps*seconds);
            console.log('Frame sequence',name,count);
            await page.evaluate(({name,count})=>sceneOpen(name,count),{name,count});
            for(let i=0;i<count;i++){
                flags=await page.evaluate(()=>advance());
                if(proof){
                    if(i===3||i%23===14||i===count-1)
                        await page.screenshot({path:'build/pilgrim-proof/'+name+'-'+i+'.jpg',type:'jpeg',quality:95});
                }else{
                    const jpg=await page.screenshot({type:'jpeg',quality:95});
                    if(!pipe.stdin.write(jpg))await once(pipe.stdin,'drain');
                }
            }
        }
        console.log(flags);
        assert(flags.bell&&flags.clock>483&&flags.glide>.85&&flags.sweep>3&&flags.acquired>1);
        assert.deepEqual(errors,[]);
        if(proof)return;
        pipe.stdin.end();assert.equal((await end)[0],0);
        const pcm=Buffer.from(await page.evaluate(()=>finishScore()),'base64');
        fs.writeFileSync(audio,pcm);
        let peak=0;
        for(let i=0;i<pcm.length;i+=2)peak=Math.max(peak,Math.abs(pcm.readInt16LE(i)));
        assert(peak>2000);
        const mix=spawnSync(encoder,['-y','-loglevel','error','-i',video,'-f','s16le','-ar','48000','-ac','2','-i',audio,
            '-vf','hqdn3d=1.5:1.1:2.3:1.7','-c:v','libx264','-preset','medium','-threads','5',
            '-crf','19','-maxrate','11M','-bufsize','16M','-color_primaries','bt709','-color_trc','bt709',
            '-af','volume='+(28500/peak).toFixed(4)+',afade=t=out:st='+(duration-1.5).toFixed(2)+':d=1.5',
            '-c:a','aac','-b:a','192k','-movflags','+faststart','-metadata','title=隙城 · 行旅实录',out],
            {stdio:'inherit',windowsHide:true});
        assert.equal(mix.status,0);console.log(out,duration,peak);
    }finally{if(pipe&&!pipe.stdin.writableEnded)pipe.stdin.end();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
