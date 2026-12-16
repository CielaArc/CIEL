// Repeatable file:// cold navigation in a fresh, isolated profile. The warm
// GPU driver cache is kept between runs, and the first result is reported, too.
const {chromium}=require('playwright');
const path=require('path'),{pathToFileURL}=require('url');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',headless:true});
  const url=pathToFileURL(path.resolve(process.argv[2]||'index.html')).href;
  const n=+process.argv[3]||5,results=[];
  console.log('Edge',browser.version());
  try{
    for(let i=0;i<n;i++){
      const ctx=await browser.newContext({viewport:{width:1600,height:900}});
      try{
        const p=await ctx.newPage(),errors=[];
        p.on('pageerror',e=>errors.push(e.message));p.on('request',req=>{if(/^http/.test(req.url()))errors.push(req.url())});
        // A streamed single file may be interactive while the parser is
        // still scanning the optional plates. Time the game's actual handoff
        // as well as the more conservative post-load browser check.
        await p.addInitScript(()=>{
            const watch=new MutationObserver(()=>{
                const cover=document.getElementById('loading');
                if(!cover)return;
                watch.disconnect();
                const mark=()=>{
                    if((cover.style.pointerEvents==='none'||cover.hidden)&&!window.handoff)
                        window.handoff=Math.round(performance.now());
                    if(cover.hidden){window.uncovered=Math.round(performance.now());later.disconnect()}
                };
                const later=new MutationObserver(mark);
                later.observe(cover,{attributes:true,attributeFilter:['style','hidden']});
                mark();
            });
            watch.observe(document,{subtree:true,childList:true});
        });
        await p.goto(url);
        await p.waitForFunction(()=>app.running&&app.screen==='home'&&$('loading').hidden);
        const result=await p.evaluate(()=>{
            const nav=performance.getEntriesByType('navigation')[0];
            const bits=performance.getEntriesByType('paint').find(x=>x.name==='first-contentful-paint');
            return [Math.round(app.startupMs),Math.round(nav.domInteractive),Math.round(performance.now()),Math.round(bits?.startTime||0),Math.round((performance.memory?.usedJSHeapSize||0)/1048576)];
        });
        const scene=await p.evaluate(async()=>{
          let t=performance.now();app.start(1709,false,true);
          const first=performance.now()-t;
          await loadPlate(29).ready;
          const print=performance.now()-t;
          app.cine.finish();app.game.tick(1/90);app.game.render();
          const gl=app.renderer.gl;
          gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
          return [Number(first.toFixed(2)),Math.round(print),W.blockCount(),gl.getError(),Math.round(performance.now()-t),Math.round(performance.now())];
        });
        assert.deepEqual(errors,[]);assert(scene[2]>1000);assert.equal(scene[3],0);
        const stamps=await p.evaluate(()=>[window.handoff,window.uncovered]);
        assert(stamps[0]>0&&stamps[1]>=stamps[0]);
        results.push(result.concat(scene.slice(0,2),stamps,scene[4],scene[5]));
      }finally{await ctx.close()}
    }
    console.log('Boot / DOM / overlay gone / first paint (ms) / JS heap (MiB) / character creation / first plate decoded (ms) / accepts input / overlay hidden (ms) / first world frame with readback (ms) / navigation to first world frame (ms)');
    for(const s of results)console.log(s.join(' '));
    console.log('Median',results[0].map((_,i)=>results.map(x=>x[i]).sort((a,b)=>a-b)[Math.floor(n/2)]).join(' '));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
