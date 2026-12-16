// Run after tools/build.py and tools/windows.py, optionally with their --output-dir.
// Two fresh profiles exercise save exchange between the single-file edition
// and the same origin/asset layout as the Windows host. No HTTP server needed.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),game=path.resolve(process.argv[2]||root);
const build=path.join(game,'build'),origin='https://lacuna.invalid/index.html';
const manifest=fs.readFileSync(path.join(build,'resources.inc'),'utf8');
const html=fs.readFileSync(path.join(build,'native.html'),'utf8');
const entries=new Map([...manifest.matchAll(/\{L"([^"]+)", (\d+), L"Content-Type: ([^\\]+)\\r\\n"\}/g)]
    .map(([,url,id,mime])=>[url,{id:+id,mime,file:url===origin?path.join(build,'native.html'):path.join(root,'assets',path.basename(url))}]));
assert.equal(entries.get(origin)?.id,20);
assert.equal(entries.get(new URL('assets/city.woff2',origin).href)?.mime,'font/woff2');
assert.ok(!html.includes(';base64,')&&!html.includes('@asset('));
// Catch stale resource compiler output as well as omissions from the package.
const binary=fs.readFileSync(path.join(game,'Lacuna.exe'));
for(const [url,{file}] of entries){
    if(url!==origin)assert.ok(html.includes(url),'unreferenced '+url);
    assert.ok(binary.includes(fs.readFileSync(file)),url+' missing or outdated in Lacuna.exe');
}
const headers=fs.readFileSync(path.join(root,'native/host.cpp'),'utf8');
const csp=headers.match(/L"Content-Security-Policy: ([^;]+;[\s\S]*?)\\r\\n"\);/)[1].replace(/"\s*L"/g,'');
async function exercise(browser,native,restore){
    const ctx=await browser.newContext({viewport:{width:1200,height:720},acceptDownloads:true});
    const p=await ctx.newPage(),errors=[],fetched=new Set();
    p.setDefaultTimeout(18000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
    await ctx.route(/^https?:\/\//,async route=>{
        const req=route.request(),url=req.url(),asset=native&&entries.get(url);
        if(!asset||req.method()!=='GET'){
            errors.push('Unexpected request '+url);await route.abort();return;
        }
        fetched.add(url);
        await route.fulfill({path:asset.file,contentType:asset.mime,
            headers:url===origin?{'Content-Security-Policy':csp}:{}});
    });
    const url=native?origin:pathToFileURL(path.join(game,'index.html')).href;
    const started=Date.now();
    await p.goto(url);
    const ready=async()=>{
        try{await p.waitForFunction(()=>app.running&&app.screen==='home'&&document.getElementById('loading').hidden)}
        catch(e){console.error(errors,await p.locator('#loadText').textContent());throw e}
    };
    await ready();
    const cold=Date.now()-started;
    const boot=await p.evaluate(()=>{
        const nav=performance.getEntriesByType('navigation')[0];
        return {
            interactiveMs:Math.round(nav.domInteractive),
            gameBootMs:Math.round(app.startupMs),
            heapMiB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,
            inertPlates:document.querySelectorAll('#assetData [id^="data-plate-"]').length,
            inertGuides:document.querySelectorAll('#assetData [id^="data-guide-"]').length,
            requestsBeforePlay:performance.getEntriesByType('resource').length
        };
    });
    const plateCount=[...entries.keys()].filter(u=>u.includes('/plate-')).length;
    assert.ok(plateCount>=18);
    assert.equal(boot.inertPlates,native?0:plateCount);
    assert.equal(boot.inertGuides,native?0:10);
    if(native){
        assert.ok([...fetched].some(url=>url.endsWith('mineral.webp')));
        assert.ok(![...fetched].some(url=>url.includes('/plate-')),'Plates were eagerly decoded');
        assert.ok(![...fetched].some(url=>url.includes('/guide-')),'Illustrations were eagerly decoded');
        if(!restore)for(const file of ['starless.webp','insignia.png','duff.webp','rind.webp','finish.webp','corrosion.webp','grove.webp'])
            assert.ok(![...fetched].some(url=>url.endsWith(file)),'Title requested '+file);
    }
    await p.evaluate(()=>app.action('help'));
    for(let i=0;i<8;i++){
        await p.evaluate(i=>app.guide.turn(i),i);
        await p.waitForFunction(i=>app.guide.page===i&&$('guide').getAttribute('aria-busy')==='false'&&$('guideArt').firstElementChild?.naturalWidth===1600,i);
    }
    if(native)assert.equal([...fetched].filter(u=>u.includes('/guide-')).length,8);
    await p.evaluate(async()=>{
        const form=app.o.form;
        for(let i=0;i<3;i++){
            app.o.form=i;await app.guide.show(6);
            if(!$('guideArt').firstElementChild?.alt.startsWith(BELL_CUTS[i][0]))throw Error('Incomplete variant '+i);
        }
        app.o.form=form;
    });
    if(native)assert.equal([...fetched].filter(u=>u.includes('/guide-')).length,10);
    await p.evaluate(()=>app.back());await ready();
    let save;
    if(!restore){
        await p.evaluate('app.start(1709,false)');
        await p.waitForFunction(()=>app.screen==='cinema'&&app.cine.running);
        assert.ok(await p.evaluate(async()=>{const d=loadPlate(0);await d.ready;return d.loaded}));
        await p.evaluate('app.cine.finish();app.game.player.pitch=-1.52; app.game.tick(1/90); app.game.shock();app.pause();app.action("home");');
        assert.ok(await p.evaluate('W.damageCount()>0||app.saved.scars.length>0||app.saved.sheets.length>0'));
    }else{
        await p.evaluate('app.action("storage")');
        await p.setInputFiles('#importFile',{name:'transfer.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(restore))});
        await p.waitForFunction(()=>!!app.restoreCandidate);
        await p.evaluate('app.action("restore")');
        await p.reload();await ready();
        assert.ok(await p.evaluate('app.saved&&checkSave(app.saved)'));
    }
    const download=p.waitForEvent('download');
    await p.evaluate('app.exportSave()');
    save=JSON.parse(fs.readFileSync(await (await download).path(),'utf8'));
    if(restore){
        if(restore.sea===undefined){
            // A version-one file predates the two tide faces and the ferry.
            for(const [key,value] of Object.entries(restore))assert.deepEqual(save[key],value,key);
            assert.equal(save.sea,false);
            assert.deepEqual(save.cityPos,restore.pos);
            assert.equal(save.up,1);
        }else assert.deepEqual(save,restore);
    }
    assert.ok(await p.evaluate(async()=>{
        for(const n of [0,6,24,30,34,35,36,37,38]){
            const plate=loadPlate(n);
            await plate.ready;
            if(!plate.loaded)return false;
        }
        return true;
    }));
    assert.ok(await p.evaluate(async()=>{
        await app.renderer.prepareWorld(true);
        const names=Object.keys(FILES).filter(x=>x.startsWith('plate-'));
        const plate=new Image();plate.src=FILES[names.at(-1)];
        await plate.decode();
        return !!plate.naturalWidth&&app.renderer.gl.getError()===0;
    }));
    await p.waitForFunction(()=>app.renderer.meshes.disabled||app.renderer.meshes.completed>0);
    assert(await p.evaluate(()=>!app.renderer.meshes.disabled&&app.renderer.meshes.completed>0),'worker unavailable');
    assert.deepEqual(errors,[]);
    console.log('Cold start '+JSON.stringify({edition:native?'native':'standalone',loadingHiddenMs:cold,...boot}));
    await ctx.close();
    return save;
}
(async()=>{
    const browser=await chromium.launch({channel:'msedge',headless:true});
    try{
        const saved=await exercise(browser,true);
        const roundtrip=await exercise(browser,false,saved);
        await exercise(browser,true,roundtrip);
        const legacy=structuredClone(saved);
        for(const key of ['sea','harbors','wharf','up','turns','shorePages','buoy','shorePos','cityPos','dock','arc'])
            delete legacy[key];
        await exercise(browser,false,legacy);
        console.log('Save import, export, reload, WebGL, deferred images, and offline asset routes passed.');
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
