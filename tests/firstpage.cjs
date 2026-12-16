// Emulate a slow, partially parsed local file without a server. Feed the
// real document to the HTML parser in three chunks, holding back the last
// dozens of plates for the entire test. The first print must be usable.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
    const browser=await chromium.launch({channel:'msedge',headless:true});
    try{
        const page=await browser.newPage({viewport:{width:1280,height:720}});
        page.setDefaultTimeout(9000);
        const errors=[];
        page.on('pageerror',e=>errors.push(e.message));
        const url='https://lacuna.invalid/print-test';
        await page.route('**/*',route=>{
            if(route.request().url()===url)return route.fulfill({contentType:'text/html',body:'<!doctype html>'});
            errors.push(route.request().url());return route.abort();
        });
        await page.goto(url);
        const text=fs.readFileSync(process.argv[2]||'index.html','utf8');
        const first=text.indexOf('<div id="data-guide-0.webp">');
        const next=text.indexOf('<div id="data-plate-0-0.webp">');
        assert(first>0&&next>first);
        await page.evaluate(front=>{document.open();document.write(front)},text.slice(0,first+211));
        await page.waitForFunction(()=>typeof app!=='undefined'&&app.running&&app.screen==='home');
        await page.evaluate(()=>app.action('help'));
        const state=()=>page.evaluate(()=>[document.readyState,$('guide').getAttribute('aria-busy'),!!$('guideArt').firstElementChild]);
        assert.deepEqual(await state(),['loading','true',false]);
        await page.evaluate(chunk=>document.write(chunk),text.slice(first+211,next+83));
        await page.waitForFunction(()=>$('guideArt').firstElementChild?.naturalWidth===1600);
        assert.deepEqual(await state(),['loading','false',true]);
        await page.evaluate(()=>{app.guide.turn(1);app.guide.turn(0)});
        await page.waitForFunction(()=>$('guide').getAttribute('aria-busy')==='false');
        await page.evaluate(()=>document.close());
        await page.waitForFunction(()=>document.readyState==='complete');
        assert.equal(await page.evaluate(()=>$('guideArt').firstElementChild.alt),await page.evaluate(()=>WAYFARER[0].alt));
        assert.deepEqual(errors,[]);console.log('First complete print available before the end of the document.');
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
