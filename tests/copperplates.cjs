// Headless, standalone coverage for all 54 plates. Does not rebuild the game.
// NODE_PATH must include Playwright. Images are written under shots/etch.
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const url=name=>'data:image/webp;base64,'+fs.readFileSync(path.join(root,'assets',name)).toString('base64');
const out=path.join(root,'shots','etch');
fs.mkdirSync(out,{recursive:true});
const files={};
const count=54;
for(let i=0;i<count;i++)for(let j=0;j<(i<6||i>=30&&i<35?3:1);j++){
    const name='plate-'+i+'-'+j+'.webp';files[name]=url(name);
}
(async()=>{
    const browser=await chromium.launch({headless:true,channel:process.env.BROWSER||'msedge'});
    try{
        const page=await browser.newPage({viewport:{width:1440,height:720}});
        const errors=[];
        page.on('pageerror',e=>errors.push(e.message));
        page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
        const html='<style>*{margin:0;padding:0}canvas{display:block;width:100vw;height:100vh}</style>'+
            '<canvas id="movie"></canvas><div id="plateNo" hidden></div><div id="cineline" hidden></div><div id="cineprogress" hidden></div>';
        await page.setContent(html);
        await page.addScriptTag({content:'const FILES='+JSON.stringify(files)+';\n'+
            ['common','content','cinema'].map(name=>read('src/'+name+'.js')).join('\n')});
        await page.evaluate(async count=>{
            if(PLATE_NAMES.length!==count||plateShots.length!==count||ROMANS.length!==count)throw Error('Plate catalogue');
            const used=new Set(DREAMS.flatMap(d=>d.shots.map(s=>s[0])));
            for(let n=39;n<count;n++)if(!used.has(n))throw Error('Unused dream plate '+n);
            for(let n=0;n<PLATE_NAMES.length;n++){
                const p=loadPlate(n);await p.ready;
                if(!p.loaded||p.arr.some(im=>im.width!==2500||im.height!==1250))throw Error('Failed to load plate '+n);
                if(plates.size>4||[...plates.values()].reduce((sum,plate)=>sum+plate.arr.length,0)>8)
                    throw Error('Unbounded decoded cache');
            }
        },count);
        for(const [w,h] of [[1440,720],[548,707],[1260,425]]){
            await page.setViewportSize({width:w,height:h});
            for(let id=0;id<count;id++){
                if(w!==1440&&id>6&&id<30&&id!==17&&id!==29)continue;
                const result=await page.evaluate(async n=>{
                    await loadPlate(n).ready;
                    const canvas=$('movie');
                    const valid=printPlate(canvas,n,2.7,1,{position:.49,returning:n===3||n===2});
                    return valid&&canvas.width>0&&canvas.height>0;
                },id);
                assert(result);
                await page.screenshot({path:path.join(out,'scene-'+id+'-'+w+'.png')});
            }
        }
        await page.setViewportSize({width:1080,height:540});
        const report=await page.evaluate(async()=>{
            const canvas=$('movie');
            const rows=[];
            let count=0;
            const src=()=>canvas.toDataURL('image/jpeg',.53);
            for(let n=0;n<PLATE_NAMES.length;n++){
                await loadPlate(n).ready;
                printPlate(canvas,n,0,0);let a=src();
                printPlate(canvas,n,3,0);let b=src();
                if(a!==b)throw Error('Motion off still animated on plate '+n);
                printPlate(canvas,n,.1,1,{position:.02});a=src();
                printPlate(canvas,n,5,1,{position:.97});b=src();
                if(a===b)throw Error('Motion missing on plate '+n);
            }
            const stories=[INTRO,SEA_INTRO,EPILOGUE,...DREAMS.map(d=>d.shots)];
            for(const story of stories){
                const sounds=[];
                const scene=new CutScene(canvas,{play:k=>sounds.push(k),o:{motion:true}});
                scene.start(()=>count++,story);
                const ids=[];
                for(let guard=0;guard<100&&scene.running;guard++){
                    await loadPlate(scene.id).ready;
                    if(scene.t===0)ids.push(scene.id);
                    scene.tick(.75);
                    if(scene.waiting&&scene.t!==0)throw Error('Unexpected waiting state');
                }
                scene.finish();
                if(scene.running||sounds.length!==story.length)throw Error('Bad scene transitions');
                if(ids.join()!==story.map(s=>s[0]).join())throw Error('Wrong plate order');
                rows.push({ids,sounds});
            }
            const early=new CutScene(canvas,{play(){},o:{motion:false}});
            early.start(()=>count++);
            early.next();early.tick(.1);early.finish();early.finish();
            if(count!==stories.length+1||early.running)throw Error('Completion callback count is '+count);
            return rows;
        });
        assert.deepEqual(errors,[]);
        console.log('Plate dimensions, crop previews, motion, story order and skips passed.',report);
    }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

