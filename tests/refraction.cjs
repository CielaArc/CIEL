// Compare partial scene copies with complete ones, then mask out the
// internal sculpture to verify all three settings draw the real mesh.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
    const browser=await chromium.launch({channel:'msedge',headless:true});
    const errors=[];
    try{
        const page=await browser.newPage({viewport:{width:960,height:540}});
        page.on('pageerror',e=>errors.push(e.message));
        page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
        await page.goto(pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);
        await page.waitForFunction(()=>app.running&&app.screen==='home'&&$('loading').hidden);
        const results=await page.evaluate(async()=>{
            app.running=false;
            const r=app.renderer,gl=r.gl;
            await r.prepareWorld(true);
            r.meshes?.stop();r.meshes=null;
            W.setSea(0);W.start(1709,0,2,0,0,74);
            const cap=gelCapture,remains=drawSediment;
            const report={count:0,part:0,delta:0,coated:[0,0,0],inside:[0,0,0]};
            for(const quality of [2,1,0])for(let i=0;i<8;i++){
                const eye=[0,1570,0],cam=frame(eye,0,.037,65,16/9,i*.57);
                const face=add(eye,[1,2,0]),a=makeFoe('inclusion',i,O,.67);
                a.seen=face;
                if(i===KEEPER)Object.assign(a,{act:2,face:Z,move:'split',clock:1.66});
                const pitch=i===KEEPER?1:-.1;
                const t=4.17+.143*i;
                const paint=(range,col,mode)=>{
                    // A vivid backdrop makes accidental reads outside the copy visible.
                    if(r.backdrop){
                        r.bind(r.backdrop);gl.clearColor(1.,0.,.77,1.);gl.clear(gl.COLOR_BUFFER_BIT);
                    }
                    r.begin();r.frame=7;r.prev=null;r.aquarium=true;
                    a.pos=plus(plus(plus(eye,cam.f,range*a.radius),cam.r,range*a.radius*col),cam.u,-pitch*a.radius);
                    queueGel(r,a,eye,t,false);
                    gelCapture=mode===1?()=>[0,0,r.w,r.h]:cap;
                    drawSediment=mode===2?()=>null:remains;
                    r.render(cam,t,{quality,resolution:1,grain:false});
                    if(gl.getError()||gl.isEnabled(gl.SCISSOR_TEST))throw Error('incorrect GL state '+quality);
                    const bytes=new Uint8Array(r.w*r.h*4);
                    gl.readPixels(0,0,r.w,r.h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
                    return bytes;
                };
                const difference=(a,b)=>{
                    let pixels=0,peak=0;
                    for(let p=0;p<a.length;p+=4){
                        const d=Math.max(Math.abs(a[p]-b[p]),Math.abs(a[p+1]-b[p+1]),Math.abs(a[p+2]-b[p+2]));
                        if(d>3)pixels++;
                        peak=Math.max(peak,d);
                    }
                    return {pixels,peak};
                };
                const near=i===KEEPER?9.4:6.6;
                const result=paint(near,0,0),n=r.sediment.n;
                const bare=paint(near,0,2),diff=difference(result,bare);
                report.coated[quality]+=diff.pixels;report.inside[quality]+=n;
                if(diff.pixels<15||n<10)throw Error('missing submerged structure '+[i,quality,n,diff.pixels]);
                if(quality>0)for(const x of [-.98,.42,1.12]){
                    const part=paint(44,x,0);
                    const [,,w,h]=cap(r,cam);
                    if(w*h<.8*r.w*r.h)report.part++;
                    const ref=paint(44,x,1),d=difference(part,ref);
                    report.delta=Math.max(d.peak,report.delta);report.count++;
                    if(d.pixels>2)throw Error('missing refraction '+[quality,i,x,d.pixels]);
                }
            }
            gelCapture=cap;drawSediment=remains;
            return report;
        });
        console.log('Glass',results);
        assert.equal(results.count,48);assert(results.part>=32);assert.deepEqual(errors,[]);
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
