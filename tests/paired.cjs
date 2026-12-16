// Re-test each camera in immediate succession. No overlapping GPU jobs:
// every measurement ends in a synchronous readback, including warm-up.
// Alternate the starting file at each site, and again on the next sweep.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {sites,openGame,measure}=require('./frames.cjs');
(async()=>{
    const [baseline,current='index.html',rounds='6',frames='56']=process.argv.slice(2);
    assert(baseline&&+rounds>=2&&+frames>0&&+rounds%2===0);
    const files=[baseline,current],digest=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
    const sha=files.map(digest),results=[],errors=[];
    const browser=await chromium.launch({channel:'msedge',headless:true});
    try{
        const tabs=[];
        for(const file of files)tabs.push(await openGame(browser,file,errors));
        assert.equal(tabs[0].gpu,tabs[1].gpu);
        // Every scene in both tabs gets one completely discarded pass to
        // avoid shader translation, one-off streaming and lazy model upload.
        for(const [j,site] of sites.entries())for(const i of [j%2,1-j%2])await measure(tabs[i].p,site,3);
        for(let k=0;k<+rounds;k++){
            const samples=[[],[]];
            for(const [j,site] of sites.entries()){
                const first=(j+k)%2;
                for(const i of [first,1-first]){
                    const row=await measure(tabs[i].p,site,+frames);
                    assert.equal(row.samples.length,+frames);
                    samples[i].push(row);
                }
            }
            results.push(samples);console.log(k+1,JSON.stringify(samples.map(rows=>rows.map(row=>row.frame))));
        }
        assert.deepEqual(errors,[]);assert.deepEqual(sha,files.map(digest));
        const out=path.resolve('build/results/paired.json');
        fs.mkdirSync(path.dirname(out),{recursive:true});
        const data={sha,edge:'Edge '+browser.version(),gpu:tabs[0].gpu,results};
        fs.writeFileSync(out,JSON.stringify(data));
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
