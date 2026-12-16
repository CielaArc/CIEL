// Verify every caption, key and page number in both pointer modes.
const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('url'),fs=require('fs');
const pairs=[[320,568],[320,640],[375,667],[390,844],[412,915],[540,720],[600,800],[768,1024],[1024,1366],[850,850],[860,842],[568,320],[640,360],[667,375],[760,360],[844,390],[856,456],[916,565],[976,605],[1010,650],[1024,768],[1152,864],[1170,720],[1280,720],[1366,768],[1920,1080],[2560,1080],[3840,2160]];
(async()=>{
  const browser=await chromium.launch({headless:true,channel:'msedge'});
  const problems=[];
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720}});
    page.on('pageerror',err=>problems.push(err.message));
    await page.goto(pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);
    await page.waitForFunction(()=>app.running&&$('loading').hidden);
    await page.evaluate(async()=>{
      app.running=false;app.o.motion=false;app.guide.open();
      await app.guide.show(0);await document.fonts.ready;
    });
    fs.mkdirSync('shots/leaves',{recursive:true});
    for(const [width,height] of pairs){
      await page.setViewportSize({width,height});
      const faults=await page.evaluate(()=>{
        const bounds=q=>document.querySelector(q).getBoundingClientRect();
        const g=app.guide,issue=new Map();
        const record=(what,x,y,state)=>{
          const prev=issue.get(what);if(!prev||prev[0]+prev[1]<x+y)issue.set(what,[x,y,state]);
        };
        for(const touch of [true,false]){
          app.touch=touch;
          document.body.classList.toggle('coarse',touch);
          g.root.querySelector('[data-act="allKeys"]').textContent=touch?'触屏总览':'键位总览';
          for(let i=0;i<WAYFARER.length;i++){
            g.show(i);
            const state=(touch?'T':'K')+i;
            for(const q of ['#guideBody','#guideSpread','.guideBar','#guidePages','#guideMoves','#guideIndex']){
              const a=document.querySelector(q),x=a.scrollWidth-a.clientWidth,y=a.scrollHeight-a.clientHeight;
              if(x>2||y>2)record(q,x,y,state);
            }
            const r=bounds('#guideSpread'),frame=bounds('#guideFrame'),prev=bounds('.guideBar'),next=bounds('#guidePages');
            const outside=(name,t)=>{
              const x=Math.ceil(Math.max(0,r.left-t.left,t.right-r.right));
              const y=Math.ceil(Math.max(0,prev.bottom-t.top,t.bottom-next.top));
              if(x>1||y>1)record(name,x,y,state);
            };
            outside('art',frame);
            for(let j=0;j<g.moves.length;j++){
              const row=g.rows.children[j],label=row.querySelector('span').getBoundingClientRect();
              const key=row.querySelector('kbd').getBoundingClientRect(),box=row.getBoundingClientRect();
              if(key.right>=label.left)record('key gap '+j,Math.round(key.right-label.left),0,state);
              if(label.height>box.height+1)record('wrapping '+j,0,Math.ceil(label.height-box.height),state);
              outside('label',label);
            }
            for(const b of $('guide').querySelectorAll('button')){
               const z=b.getBoundingClientRect();if(!z.width)continue;
               if(!b.contains(document.elementFromPoint(z.x+z.width*.5,z.y+z.height*.5)))record('covered '+b.innerText,1,1,state);
            }
            for(let j=0;j<g.moves.length;j++){
              g.trace(j);
              const d=bounds('#guideLine'),x=$('guideSpread').scrollWidth-r.width,y=$('guideSpread').scrollHeight-r.height;
              outside('caption',d);
              if(x>2||y>2)record('action',Math.round(x),Math.round(y),state+'.'+j);
            }
          }
          g.enlarge();
          const big=bounds('#guideFrame'),back=bounds('#guideSpread');
          if(big.width>back.width+1||big.height>back.height+1)record('enlarged',Math.round(big.width-back.width),Math.round(big.height-back.height),'full');
          g.enlarge();
        }
        return Object.fromEntries(issue);
      });
      if(Object.keys(faults).length){problems.push({width,height,faults});console.log(width,height,JSON.stringify(faults))}
      if(process.argv.includes('--shots')&&[320,390,540,568,667,860,916,1024,1170,1280].includes(width)){
        await page.evaluate(async()=>{app.touch=innerWidth<900;app.guide.open();await app.guide.show(7);app.guide.trace(2)});
        await page.screenshot({path:'shots/leaves/leaf-'+width+'.png'});
      }
    }
    assert.equal(problems.length,0);
    console.log('All 8 leaves and explanations fit '+pairs.length+' sizes, touch and keyboard.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
