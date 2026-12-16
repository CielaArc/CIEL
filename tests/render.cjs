const {chromium}=require('playwright');
const {pathToFileURL}=require('url');
const path=require('path');
const fs=require('fs');
(async()=>{
    const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-timer-throttling','--force-device-scale-factor=1']});
    try{
        let p=await browser.newPage({viewport:{width:+process.env.WIDTH||1440,height:+process.env.HEIGHT||810}});
        p.on('console',e=>console.log(e.type(),e.text().substring(0,2000)));
        p.on('pageerror',e=>console.log('ERROR',e.stack));
        await p.goto(pathToFileURL(path.resolve('build/demo.html')).href);
        await p.waitForFunction(()=>window.ready||window.failed,null,{timeout:12000});
        if(await p.evaluate(()=>window.failed))throw Error('Renderer error');
        const shots=process.argv[2]?JSON.parse(process.argv[2]):{'arrival':[],'title':[[-8,4.2,80],-.225,.183,61],'under':[[47,-17,6],-1.46,.15,68],'gate':[[1,1.8,29],0,.48,72]};
        for(let [name,args] of Object.entries(shots)){
            let r=await p.evaluate(([args,frames])=>{let stats;const view=args[0]==='tower'?(args.shift(),spireShot):shot;for(let i=0;i<frames;i++)stats=view(...args);return {stats,img:document.querySelector('canvas').toDataURL('image/png').split(',')[1]}},[args,+process.env.FRAMES||1]);
            console.log(name,r.stats);
            fs.writeFileSync('shots/'+name+'.png',Buffer.from(r.img,'base64'));
        }
        if(process.env.BENCH){
            console.log(await p.evaluate(async()=>{let t=performance.now();for(let i=0;i<120;i++){await new Promise(requestAnimationFrame);shot([0,1.72,74-i*.1],i*.003,.15,68,11+i/60,1)}return (120000/(performance.now()-t)).toFixed(2)}));
        }
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
