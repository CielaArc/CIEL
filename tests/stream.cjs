// Exercise the packaged Worker without network access. Check transferred
// geometry at all 48 detail levels against the synchronous renderer, then
// require matching transforms, a usable intermediate silhouette and recovery.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
    const browser=await chromium.launch({channel:'msedge',headless:true});
    const url=pathToFileURL(path.resolve(process.argv[2]||'index.html')).href;
    try{
        const errors=[];
        const page=await browser.newPage({viewport:{width:1280,height:720}});
        page.on('pageerror',e=>errors.push(e.message));
        page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
        page.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text())});
        await page.goto(url);
        await page.waitForFunction(()=>app.running&&$('loading').hidden);
        const audit=await page.evaluate(async()=>{
            app.running=false;
            const r=app.renderer,s=r.meshes;
            if(s.disabled||s.worker||s.completed)throw Error('Unexpected initial worker state');
            const verify=(cond,message)=>{if(!cond)throw Error(message)};
            const packed=atob(LEAF_MASK),coverage=new Uint8Array(W.memory.buffer,W.plantAlpha(),65536);
            verify(packed.length===8192,'absent coverage');
            for(let i=0;i<coverage.length;i++){
                const expected=(packed.charCodeAt(i>>3)>>(i&7)&1)*255;
                if(coverage[i]!==expected)throw Error('foliage coverage '+i);
            }
            const idle=async()=>{
                for(let retries=0;s.inFlight!==-1||s.pending.size;retries++){
                    if(retries>1100)throw Error('stalled worker');
                    await new Promise(done=>setTimeout(done,7));
                }
                verify(!s.disabled,'worker failed');
            };
            const timings={coarse:[],direct:[],attach:[],gel:[],install:[]};
            const time=(group,job)=>{
                const t=performance.now(),out=job();
                timings[group].push(+(performance.now()-t).toFixed(2));return out;
            };
            const start=performance.now();
            const first=mantleMesh(r,KEEPER,2);
            verify(first.index===KEEPER*3&&first.count>2400,'missing first silhouette');
            for(let id=0;id<GEL_OFFSET+24;id++){
                s.request(id,0);s.request(id,12);s.request(id,5);
            }
            await idle();
            const ms=Math.round(performance.now()-start);
            verify(s.completed===48&&s.ready.size===48,'duplicate or absent transfer '+s.completed);
            const match=(a,b,eps=0)=>{
                verify(a.length===b.length,'length mismatch');
                for(let i=0;i<a.length;i++)if(!(Math.abs(a[i]-b[i])<=eps))throw Error('vertex mismatch '+i+' '+a[i]+' '+b[i]);
            };
            const foliage=s.take(24).shapes,local=groveMeshes({cube:null,mesh:x=>x}).slice(1);
            verify(foliage.length===local.length,'foliage count');
            for(let i=0;i<local.length;i++){
                match(foliage[i].data,local[i].data,1e-6);match(foliage[i].indices,local[i].indices);
            }
            for(let i=0;i<24;i++){
                const kind=Math.floor(i/3),detail=i%3;
                const cpu=time(detail===0?'coarse':'direct',()=>growMantle(kind,detail));
                if(i!==KEEPER*3){
                    const packet=s.ready.get(i);
                    verify(packet.count===cpu.joints.length,'joint count '+i);
                    match(packet.vertices,cpu.data,1e-6);match(packet.indices,cpu.indices);
                }
                const gpu=time('attach',()=>mantleMesh(r,kind,detail));
                verify(gpu.index===i&&gpu.count===cpu.indices.length,'upload '+i);
                const a=makeFoe('rig',kind,[2,3,-9],.417);
                if(kind===KEEPER)Object.assign(a,{face:Z,act:2,clock:1.62,move:'split',side:1});
                for(let j=0;j<4;j++){
                    const pose=poseMantle(a,[3,.23,11],.2+j*.37,0);
                    const left=new Float32Array(cpu.joints.length*8),right=left.slice();
                    mantleUniforms(cpu.joints,pose,left);mantleUniforms(gpu.joints,pose,right);match(left,right);
                }
                verify(gpu===mantleMesh(r,kind,detail),'uncached upload');
            }
            for(let i=0;i<24;i++){
                const kind=Math.floor(i/3),detail=i%3,packet=s.ready.get(GEL_OFFSET+i);
                const cpu=time('gel',()=>gelMesh(kind,detail));
                match(packet.vertices,cpu.data,1e-6);match(packet.indices,cpu.indices);
                const gpu=time('install',()=>gelVao(r,kind,detail));
                verify(gpu===gelVao(r,kind,detail)&&gpu.count===cpu.indices.length,'gel upload '+i);
            }
            verify(r.mantles.size===24&&r.gelBuffers.size===24&&!s.ready.size&&!s.pending.size,'retained transferred geometry');
            verify(!r.gl.getError(),'WebGL failure');
            s.stop();verify(!s.worker,'idle worker');
            // A fresh multi-species encounter dispatches low detail in one
            // message even if the world page is still processing a frame.
            const firstLook=new MeshStream({mantles:new Map(),gelBuffers:new Map()});
            const enemies=Array.from({length:8},(_,i)=>makeFoe('check',i,[0,0,-2-i*3],.13));
            const testGame={sea:false,player:{p:O},opts:{form:GEL_FORM,quality:0},enemies};
            firstLook.prime(testGame);firstLook.prime(testGame);
            verify(firstLook.inFlight===GEL_DENSITY&&firstLook.dispatched.length===8,'coarse priming');
            for(let spins=0;firstLook.completed<9;spins++){
                if(spins>370||firstLook.disabled)throw Error('missing first silhouettes');
                await new Promise(done=>setTimeout(done,4));
            }
            match(firstLook.take(GEL_DENSITY).density,gelDensity());
            for(let i=0;i<8;i++){
                const packet=firstLook.take(GEL_OFFSET+3*i);
                verify(packet?.vertices.length>1200,'silhouette missing');
            }
            firstLook.stop();
            s.request(24);await idle();
            verify(s.take(24)?.shapes.length===local.length,'worker restart');
            s.stop();
            return {ms,foliage:local.length,meshes:r.mantles.size+r.gelBuffers.size,timings};
        });
        console.log('Background meshes',JSON.stringify(audit));
        await page.close();
        const noWorker=await browser.newPage({viewport:{width:1024,height:640}});
        noWorker.on('pageerror',e=>errors.push(e.message));
        await noWorker.addInitScript(()=>{
            Object.defineProperty(window,'Worker',{value:undefined});
            const old=WebGL2RenderingContext.prototype.getExtension;
            WebGL2RenderingContext.prototype.getExtension=function(name){
                if(name==='KHR_parallel_shader_compile')return null;
                return old.call(this,name);
            };
        });
        await noWorker.goto(url);
        await noWorker.waitForFunction(()=>app.running&&$('loading').hidden);
        const direct=await noWorker.evaluate(async()=>{
            app.running=false;const r=app.renderer;
            await r.prepareWorld(true);
            const first=mantleMesh(r,KEEPER,2);
            const gel=gelVao(r,KEEPER,2);
            if(gel.index!==23||gel.count<240000)throw Error('Synchronous slime mesh');
            app.start(1709,false,false);app.cine.finish();app.game.tick(1/90);app.game.render();
            return [r.meshes.disabled,first.index,first.count,r.gl.getError(),!!r.playReady];
        });
        assert(direct[0]&&direct[1]===23&&direct[2]>300000&&direct[3]===0&&direct[4]);
        console.log('No-Worker and no parallel GL fallback',direct);
        assert.deepEqual(errors,[]);
    }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
