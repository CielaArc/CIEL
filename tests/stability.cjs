// Sub-pixel stability on the articulated silhouette and camera-fixed metal.
// Freeze body, water and particles. Leave temporal reconstruction turned on.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
    const browser=await chromium.launch({channel:'msedge',headless:true});
    try{
        fs.mkdirSync('shots/stable',{recursive:true});
        for(const file of process.argv.length>2?process.argv.slice(2):['index.html']){
            const p=await browser.newPage({viewport:{width:1600,height:900}});
            const issues=[];p.on('pageerror',err=>issues.push(err.message));
            await p.goto(pathToFileURL(path.resolve(file)).href);
            await p.waitForFunction(()=>app.running&&app.screen==='home'&&$('loading').hidden);
            const data=await p.evaluate(async()=>{
                app.running=false;
                const r=app.renderer;
                await r.prepareWorld(true);
                const g=new CityGame(freshSave(1709,true),{...DEFAULT_OPTS,autoResolution:false,peace:true,grain:false},r,()=>{});
                const gl=r.gl;
                for(let j=0;j<40;j++)g.tick(1/90);
                g.t=17;
                const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
                const shot=()=>{const a=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);return a};
                let last,avg=[0,0],sharp=[0,0],n=[0,0];
                for(let i=-12;i<=12;i++){
                    g.render();
                    if(i<0)continue;
                    const next=shot();
                    if(last)for(let y=0;y<h;y++)for(let x=2;x<w;x++){
                        const band=y<251&&x<510||y<378&&x>1098?1:0;
                        const j=4*(y*w+x);
                        const change=Math.abs(next[j+1]-last[j+1]);
                        avg[band]+=change;sharp[band]+=change>18?1:0;n[band]++;
                    }
                    last=next;
                }
                const encode=()=>r.canvas.toDataURL('image/png').split(',')[1];
                const view=encode();
                g.activeId=18;g.player.pitch=-.23;g.motion.swayX=.027;
                for(let j=0;j<10;j++){g.look(-83,1);g.tick(1/90);g.render()}
                return {view,swing:encode(),mean:avg.map((v,i)=>v/n[i]),sharp:sharp.map((v,i)=>v/n[i]),gl:gl.getError()};
            });
            for(const k of ['view','swing']){
                fs.writeFileSync('shots/stable/'+path.basename(file,'.html')+'-'+k+'.png',Buffer.from(data[k],'base64'));
                delete data[k];
            }
            console.log(file,JSON.stringify(data));assert.equal(data.gl,0);assert.deepEqual(issues,[]);
            await p.close();
        }
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
