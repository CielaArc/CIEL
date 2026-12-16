// Ensure the terrain can stream while a camera is moving. Each measured
// frame waits for an actual GPU readback, so this is not a display FPS test.
const path=require('path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const w=+(process.env.WIDTH||1600),h=+(process.env.HEIGHT||900);
const sites=[
        ['city',false,[0,.05,74],0,.251,0],
        ['harbour',true,[0,3456.1,162],0,.192,0],
        ['forest',true,[370,3456.1,45],0,.08,1],
        ['pier',true,[-24,3479.11,336],.357,.152,0],
        ['house',true,[324,3456.08,-64],.017,.233,0],
        ['boat',true,[0,3456.07,2272],0,.181,0]];
async function openGame(browser,file,errors){
    const p=await browser.newPage({viewport:{width:w,height:h}});
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL(path.resolve(file)).href);
    await p.waitForFunction(()=>app.running&&app.screen==='home'&&$('loading').hidden);
    const gpu=await p.evaluate(async()=>{
        app.running=false;
        await app.renderer.prepareWorld(true);
        const gl=app.renderer.gl,info=gl.getExtension('WEBGL_debug_renderer_info');
        return info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unspecified';
    });
    return {p,gpu};
}
async function measure(p,site,count,raw=true){
    const row=await p.evaluate(([site,count,raw])=>{
        const r=app.renderer,gl=r.gl,px=new Uint8Array(4);
        const [name,sea,pos,yaw,pitch,garden]=site;
        const save=freshSave(1709,sea);
        save.pos=pos.slice();save.yaw=yaw;save.pitch=pitch;
        let t=performance.now();
        let g=new CityGame(save,{...DEFAULT_OPTS,autoResolution:false,peace:true},r,()=>{});
        g.t=11;g.garden=garden;
        const build=performance.now()-t;
        const frames=[],cpu=[];
        for(let i=-5;i<count;i++){
            t=performance.now();
            g.player.yaw=yaw+sin(i*.069)*.091;
            g.tick(1/90);g.tick(1/90);
            g.render();
            const cost=performance.now()-t;
            gl.readPixels(3,3,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
            if(i>=0){frames.push(performance.now()-t);cpu.push(cost)}
        }
        const order=a=>a.sort((x,y)=>x-y);
        const ms=v=>Math.round(v*100)/100;
        const mid=a=>ms(order(a)[Math.floor(a.length*.5)]);
        return {name,ms:ms(build),boxes:W.blockCount(),visible:r.objects,cpu:mid(cpu),
          frame:mid(frames),p90:ms(frames[Math.floor(.9*frames.length)]),gl:gl.getError(),
          ...(raw?{samples:frames.map(ms)}:{})};
    },[site,count,raw]);
    assert.equal(row.gl,0);assert(row.visible>200);
    return row;
}
module.exports={sites,openGame,measure};
if(require.main===module)(async()=>{
    const file=process.argv[2]||'index.html',n=+(process.argv[3]||24);
    const browser=await chromium.launch({channel:'msedge',headless:true});
    try{
        const errors=[],{p,gpu}=await openGame(browser,file,errors);
        console.log(w,h,gpu);
        for(const site of sites)console.log(JSON.stringify(await measure(p,site,n,process.env.CIEL_SAMPLES==='1')));
        assert.deepEqual(errors,[]);
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
