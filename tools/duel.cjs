// Render a complete fight at the normal 90 Hz timestep, including the
// in-game HUD and the same procedural soundtrack as the standalone game.
const {chromium}=require('playwright');
const {once}=require('node:events'),{spawn,spawnSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
process.chdir(path.resolve(__dirname,'..'));
const encoder=process.env.FFMPEG||'ffmpeg';
function prepare(){
    app.running=false;
    const rate=48000;let clock=0,frame=0,finish=0;
    const offline=new (class extends OfflineAudioContext{
        get currentTime(){return clock}
        get state(){return 'running'}
        resume(){return Promise.resolve()}
    })(2,rate*42,rate);
    const Audio=window.AudioContext;
    window.AudioContext=function(){return offline};
    const score=new Resonance({...DEFAULT_OPTS,volume:.78,music:.81});score.enable();
    window.AudioContext=Audio;score.scene('active');
    if(!score.ready)throw Error('No audio');
    Math.random=random(1988);
    const g=app.game,p=g.player;
    g.opts.autoResolution=false;g.opts.resolution=1;g.opts.quality=2;
    p.p=[0,.04,10.44];p.v=O.slice();p.pitch=-.026;p.yaw=0;g.t=18;
    g.s.luck=371;
    // Ringing recalls the starting sentinel for the duration of the duel.
    g.tick(1/90);app.ui.queued.length=0;app.ui.lastToast=0;app.ui.bannerTime=-50;
    $('mouseHint').hidden=true;
    const signal=g.signal;
    g.signal=(ev,val)=>ev==='sound'?score.play(val.sound,val.vol,val.pitch,val.pan):signal(ev,val);
    const tap=k=>{g.press(k);g.release(k)};
    const held=(key,on)=>on?g.keys.add(key):g.keys.delete(key);
    function step(){
        clock=frame/90;
        if(frame===94){
            if(g.near?.kind!=='bell')throw Error('No bell');
            tap('KeyE');
        }
        const a=g.boss;
        if(a){
            const v=sub(a.pos,g.eye),theta=atan2(v[0],-v[2]),pitch=Math.asin(norm(v)[1]);
            p.yaw=chase(p.yaw,theta,1/90,17);p.pitch=chase(p.pitch,pitch,1/90,13);
            held('KeyS',frame<205);
            const dodge=a.move==='fan'&&a.clock>.46;
            held('KeyD',dodge&&a.side<0);held('KeyA',dodge&&a.side>0);
            g.fire=frame>=226&&a.move!=='split';
            const time=a.clock-CLOCK_MOVES[a.move].time;
            if(p.ground&&((a.move==='toll'&&time>-.29)||(a.move==='sweep'&&time>.36&&time<.48)||
                (a.move==='tide'&&[0,1].some(i=>abs(waveRadius(time,i)-moving(sub(p.p,a.pivot))+5)<.155))))tap('Space');
        }else{
            g.fire=false;held('KeyD',false);held('KeyA',false);
            if(g.slain.has(KEEPER_ID)){
                if(!finish)finish=frame;
                p.yaw=chase(p.yaw,0,1/90,2);p.pitch=chase(p.pitch,.081,1/90,2);
            }
        }
        if(frame%12===0)score.tick(g);
        g.tick(1/90);frame++;
        if(g.travel)throw Error('Lost duel');
    }
    window.captureFrame=()=>{
        for(let i=0;i<3;i++)step();
        const cam=g.render();app.ui.hud(cam);
        if(app.renderer.gl.getError())throw Error('Render error');
        return [clock,g.boss?.move,p.hp,g.boss?.hp,finish&&frame-finish>=226];
    };
    window.duelAudio=async()=>{
        const data=await offline.startRendering(),n=Math.round(frame/90*rate);
        const pcm=new Int16Array(n*2);
        for(let ch=0;ch<2;ch++){
            const src=data.getChannelData(ch);
            for(let i=0;i<n;i++)pcm[2*i+ch]=round(32767*clamp(src[i],-1,1));
        }
        return base64bytes(new Uint8Array(pcm.buffer));
    };
}
(async()=>{
    const browser=await chromium.launch({channel:'msedge',headless:true});
    const video='build/duel.mp4',audio='build/duel.pcm',out='预览/隙城-司辰者实战.mp4';
    let pipe;
    try{
        const page=await browser.newPage({viewport:{width:1280,height:720}});
        page.on('pageerror',e=>console.error(e.message));
        await page.goto(pathToFileURL(path.resolve('index.html')).href);
        await page.waitForFunction(()=>app.running&&app.screen==='home'&&$('loading').hidden);
        await page.locator('[data-act="start"]:visible').first().click();
        await page.waitForFunction(()=>app.screen==='cinema');
        await page.keyboard.press('Space');
        await page.waitForFunction(()=>app.screen==='active');
        await page.evaluate(prepare);
        const opts={windowsHide:true,stdio:['pipe','ignore','inherit']};
        pipe=spawn(encoder,['-y','-loglevel','error','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-vf','scale=out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','17','-threads','5',video],opts);
        const closed=once(pipe,'close');
        let duration=0,last='';
        for(let i=1;i<=1200;i++){
            const [t,move,hp,enemy,end]=await page.evaluate(()=>captureFrame());
            if(move!==last){console.log(t.toFixed(2),move,hp,enemy);last=move}
            const jpg=await page.screenshot({type:'jpeg',quality:93});
            if(!pipe.stdin.write(jpg))await once(pipe.stdin,'drain');
            if(end){duration=i/30;break}
        }
        assert(duration>0);pipe.stdin.end();assert.equal((await closed)[0],0);
        const pcm=Buffer.from(await page.evaluate(()=>duelAudio()),'base64');
        fs.writeFileSync(audio,pcm);
        let peak=0;
        for(let i=0;i<pcm.length;i+=2)peak=Math.max(peak,Math.abs(pcm.readInt16LE(i)));
        assert(peak>2000);
        fs.mkdirSync('预览',{recursive:true});
        const mix=spawnSync(encoder,['-y','-loglevel','error','-i',video,'-f','s16le','-ar','48000','-ac','2','-i',audio,
            '-c:v','copy','-af','volume='+(29200/peak).toFixed(4)+',afade=t=out:st='+(duration-1.3)+':d=1.3',
            '-c:a','aac','-b:a','192k','-movflags','+faststart','-metadata','title=隙城 · 司辰者实战',out],
            {stdio:'inherit',windowsHide:true});
        assert.equal(mix.status,0);console.log(out,duration,peak);
    }finally{if(pipe&&!pipe.stdin.writableEnded)pipe.stdin.end();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
