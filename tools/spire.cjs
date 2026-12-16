// A camera study of the playable architecture. Render each frame on the
// live WebGL canvas, then mix the same bells and wind used by Ascent.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {once}=require('node:events'),{spawn,spawnSync}=require('node:child_process');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
process.chdir(root);
const ffmpeg=process.env.FFMPEG||'ffmpeg',fps=30,width=1920,height=1080;
const folder='预览/象牙巨塔',output=folder+'/象牙巨塔-建筑巡礼.mp4';
const scenes=[
    // Floor, frames, first and last camera key (x,y,z,yaw,pitch,vertical fov), sound.
    [0,171,[0,1.74,730,0,.335,70],[0,1.74,699,0,.797,77],'ascent',1],
    [0, 93,[-3.1,1.75,541,.07,.356,67],[.38,1.75,521,-.03,.602,70],'bell',.75],
    [1, 85,[0,1.9,134,0,.16,74],[0,2.6,74,0,.38,78],'tune',.75],
    [1, 87,[-9,3.69,-69,.191,.235,71],[4.1,4.1,-87,-.138,.446,74],'tune',1],
    [2, 68,[-36,24,112,.31,.067,72],[2,36,94,.037,.13,77],'tune',1.25],
    [3, 66,[-5,2.1,128,.09,.156,71],[-5,4.1,66,.014,.308,72],'bell',1.2],
    [4, 85,[31,8,125,-.236,.468,79],[-19,10,94,.21,.777,75],'ascent',1.33],
    [5, 69,[-13,8,112,-.123,.28,70],[9,11,72,-.407,.415,72],'tune',1],
    [6, 78,[3.2,7,152,.079,.174,74],[-5,12,71,.147,.302,70],'bell',.79],
    [7, 96,[6.2,15,107,-.052,.128,67],[-1,23,40,.02,.212,66],'tune',.75],
    [8, 76,[-5,2.87,-32,.09,.21,65],[2,3.37,-57,-.069,.32,69],'bell',1.2],
    [0,145,[0,1.7,707,0,.563,75],[0,1.72,690,0,.905,79],'ascent',1]
];
const frames=scenes.reduce((n,s)=>n+s[1],0);
async function prepare({fps,frames,scenes}){
    app.running=false;
    const r=app.renderer,options={quality:2,resolution:1,grain:false};
    let clock=0,actor;
    const audio=new (class extends OfflineAudioContext{
        get currentTime(){return clock}
        get state(){return 'running'}
    })(2,48000*frames/fps,48000);
    const real=window.AudioContext;
    window.AudioContext=function(){return audio};
    const music=new Resonance({...DEFAULT_OPTS,volume:.8,music:.96});
    music.enable();window.AudioContext=real;
    if(!music.ready)throw Error('Offline audio could not start');
    music.scene('active');
    window.takeIvory=({shot,first,i})=>{
        const [level,count,a,b,cue,pitch]=scenes[shot];
        clock=(first+i)/fps;
        if(i===0){
            W.setTower(level);W.start(1709,0,2,...a.slice(0,3));
            actor={tower:{level},player:{p:a.slice(0,3),v:O}};
            r.dirty=true;r.prev=null;
            music.play(cue,level?.39:.72,pitch);
        }
        if((first+i)%4===0)music.tick(actor);
        const t=i/(count-1),k=mix(t,smooth(0,1,t),.43);
        const pos=lerp3(a,b,k),cam=frame(pos,mix(a[3],b[3],k),mix(a[4],b[4],k),mix(a[5],b[5],k),16/9);
        const fade=smooth(0,.57,clock)*smooth(frames/fps,frames/fps-1.22,clock);
        for(let j=0;j<(i?1:8);j++){
            r.begin();r.render(cam,30+clock,options,{tower:level+1,season:[0,0,1,2,0,3,0,3,0][level],fade});
        }
        if(r.gl.getError()||W.capacityErrors())throw Error('Render failure at '+clock);
        return app.canvas.toDataURL('image/jpeg',.968).split(',')[1];
    };
    window.ivoryAudio=async()=>{
        const rendered=await audio.startRendering();
        const data=new Int16Array(2*rendered.length);
        for(let k=0;k<2;k++){
            const samples=rendered.getChannelData(k);
            for(let i=0;i<samples.length;i++)data[2*i+k]=round(32767*clamp(samples[i],-1,1));
        }
        return base64bytes(new Uint8Array(data.buffer));
    };
}
(async()=>{
    fs.mkdirSync(folder,{recursive:true});fs.mkdirSync('build',{recursive:true});
    const browser=await chromium.launch({channel:'msedge',headless:true,args:['--force-device-scale-factor=1']});
    let pipe;
    const video='build/spire-video.mp4',sound='build/spire.pcm';
    try{
        const p=await browser.newPage({viewport:{width,height}});
        p.on('pageerror',e=>console.error(e.message));
        await p.goto(pathToFileURL(path.resolve('index.html')).href);
        await p.waitForFunction(()=>app.running&&app.screen==='home'&&$('loading').hidden);
        await p.evaluate(prepare,{fps,frames,scenes});
        const base=['-y','-hide_banner','-loglevel','error'];
        pipe=spawn(ffmpeg,[...base,'-f','image2pipe','-vcodec','mjpeg','-framerate',String(fps),'-i','pipe:0',
            '-vf','scale=out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709',
            '-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','16','-threads','6',video],
            {windowsHide:true,stdio:['pipe','ignore','inherit']});
        const done=once(pipe,'close');
        let first=0;
        for(let shot=0;shot<scenes.length;shot++){
            for(let i=0;i<scenes[shot][1];i++){
                const src=await p.evaluate(opts=>takeIvory(opts),{shot,first,i});
                const img=Buffer.from(src,'base64');
                if(!pipe.stdin.write(img))await once(pipe.stdin,'drain');
                if(i===Math.floor(scenes[shot][1]/2))fs.writeFileSync('build/spire-frame-'+shot+'.jpg',img);
            }
            first+=scenes[shot][1];console.log('Rendered',first,'/',frames);
        }
        pipe.stdin.end();assert.equal((await done)[0],0);
        const pcm=Buffer.from(await p.evaluate(()=>ivoryAudio()),'base64');
        assert.equal(pcm.length,48000*4*frames/fps);fs.writeFileSync(sound,pcm);
        let peak=0;
        for(let j=0;j<pcm.length;j+=2)peak=Math.max(peak,Math.abs(pcm.readInt16LE(j)));
        assert(peak>1024);
        const final=spawnSync(ffmpeg,[...base,'-i',video,'-f','s16le','-ar','48000','-ac','2','-i',sound,
            '-c:v','copy','-c:a','aac','-b:a','192k','-af','volume='+Math.min(3,29600/peak)+',afade=t=out:st='+(frames/fps-1.51)+':d=1.51',
            '-movflags','+faststart','-metadata','title=隙城 · 象牙巨塔',output],{windowsHide:true,stdio:'inherit'});
        assert.equal(final.status,0);console.log(output,fs.statSync(output).size);
    }finally{
        if(pipe&&!pipe.stdin.writableEnded)pipe.stdin.end();
        await browser.close();
    }
})().catch(e=>{console.error(e);process.exitCode=1});
