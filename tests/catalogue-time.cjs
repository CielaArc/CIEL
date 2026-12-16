// Measure the offline catalogue only. The startup overlay is hidden after
// its first render. Read back that same draw before the next animation frame.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
    const [prior,latest='预览/隙城-巡界者图鉴.html',count='10']=process.argv.slice(2);
    assert(prior&&Number.isInteger(+count)&&+count>=2&&+count%2===0,
        'node tests/catalogue-time.cjs prior.html [latest.html] [even sample count]');
    const files=[prior,latest],samples=[[],[]],errors=[];
    const info=file=>({bytes:fs.statSync(file).size,sha:createHash('sha256').update(fs.readFileSync(file)).digest('hex')});
    const versions=files.map(info),viewport={width:1600,height:900};
    const browser=await chromium.launch({channel:'msedge',headless:true});
    try{
        for(let r=-2;r<+count;r++)for(const j of r%2?[1,0]:[0,1]){
            const page=await browser.newPage({viewport,reducedMotion:'reduce'});
            page.on('pageerror',e=>errors.push(e.message));
            page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
            await page.addInitScript(()=>{
                const observer=new MutationObserver(()=>{
                    if(!document.getElementById('load')?.hidden)return;
                    const visible=performance.now(),gl=document.querySelector('canvas').getContext('webgl2');
                    const rgba=new Uint8Array(4);
                    gl.readPixels(910,457,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
                    const read=performance.now();
                    window.specimen={visible,read,world:W.memory?.buffer?.byteLength||0,rgba:[...rgba],error:gl.getError()};
                    observer.disconnect();
                });
                observer.observe(document,{attributes:true,subtree:true,attributeFilter:['hidden']});
            });
            await page.goto(pathToFileURL(path.resolve(files[j])).href);
            await page.waitForFunction(()=>window.specimen,null,{timeout:15000});
            const data=await page.evaluate(()=>window.specimen);
            assert.equal(data.error,0);
            assert.equal(data.rgba[3],255);
            assert.ok(data.rgba[1]>0);
            if(r>=0)samples[j].push(data);
            await page.close();
        }
        assert.deepEqual(errors,[]);assert.deepEqual(versions,files.map(info));
        const median=(s,key)=>{
            const times=s.map(v=>v[key]).sort((a,b)=>a-b),k=times.length/2;
            return +((times[k-1]+times[k])/2).toFixed(2);
        };
        const summary=samples.map(list=>({visible:median(list,'visible'),read:median(list,'read'),world:median(list,'world')}));
        const out='build/results/catalogue.json';
        fs.mkdirSync(path.dirname(out),{recursive:true});
        fs.writeFileSync(out,JSON.stringify({edge:browser.version(),viewport,warmups:2,versions,samples,summary},null,2));
        console.log('First frame (ms), simulation memory (bytes)',summary);
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
