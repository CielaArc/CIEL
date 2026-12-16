const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
    const browser=await chromium.launch({channel:'msedge',headless:true});
    const file=path.resolve(process.argv[2]||'预览/隙城-巡界者图鉴.html');
    const out='shots/effigies/';
    fs.mkdirSync(out,{recursive:true});
    try{
        for(const [width,height] of [[1536,864],[390,844],[844,390],[320,650],[1024,768],[1280,720],[568,320]]){
            const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000});
            const errors=[],workers=[];
            const fallback=width===568;
            page.on('worker',w=>workers.push(w.url().slice(0,5)));
            await page.addInitScript(disable=>{
                if(disable)Object.defineProperty(window,'Worker',{value:undefined});
                window.worldCalls=0;
                for(const fn of ['instantiate','instantiateStreaming','compile','compileStreaming','Module']){
                    WebAssembly[fn]=new Proxy(WebAssembly[fn],{
                        apply(t,ctx,args){window.worldCalls++;return Reflect.apply(t,ctx,args)},
                        construct(t,args){window.worldCalls++;return Reflect.construct(t,args)}
                    });
                }
            },fallback);
            page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
            page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}});
            page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
            await page.goto(pathToFileURL(file).href);
            await page.locator('#load').waitFor({state:'hidden',timeout:12000});
            await page.waitForTimeout(315);
            const snap=key=>page.screenshot({path:out+'album-'+width+'-'+key+'.jpg',quality:94});
            await snap('start');
            const toggle=page.locator('#toggle');
            await toggle.click();assert.equal(await toggle.innerText(),'播放');
            const count=await page.locator('#roster button').count();assert.equal(count,8);
            for(let i=0;i<count;i++){
                await page.keyboard.press(''+(i+1));
                await page.locator('#actions button').nth(1).click();
                const active=page.locator('#actions button[aria-pressed=true]');
                await page.locator('#actions button:nth-child(2)[aria-pressed=true]').waitFor({timeout:3000});
                const turn=await active.innerText();
                assert.equal(turn,i===7?'列星':'蓄力');
            }
            await page.locator('#actions button').nth(5).click();
            await page.waitForTimeout(256);await snap('boss');
            const time=await page.locator('#scrub').inputValue();
            assert.equal(await page.locator('#name').textContent(),'司辰者 · 黑潮');
            await page.locator('#city').click();
            assert.equal(await page.locator('#name').textContent(),'司辰者 · 空钟');
            await page.waitForTimeout(180);await snap('alternate');
            await page.locator('#reef').click();
            assert.equal(await page.locator('#name').textContent(),'司辰者 · 溟冠');
            await page.waitForTimeout(150);await snap('reef');
            await page.locator('#gel').click();
            assert.equal(await page.locator('#name').textContent(),'司辰者 · 黑潮');
            assert.equal(await page.locator('#scrub').inputValue(),time);
            await page.mouse.move(width*.59,height*.43);await page.mouse.down();
            await page.mouse.move(width*.4,height*.38,{steps:6});await page.mouse.up();
            await page.locator('#plus').click();await page.waitForTimeout(194);await snap('turn');
            assert.equal(await page.locator('#size').textContent(),'121%');
            const hit=selector=>width<1000?page.locator(selector).tap():page.locator(selector).click();
            const shots=width===1536||width===390;
            await hit('#people');
            assert.equal(await page.locator('#roster button:visible').count(),6);
            assert.deepEqual(await page.locator('#actions button').allTextContents(),['正面','侧面','背面']);
            const chosen=page.locator('#actions button[aria-pressed=true]');
            const layout=async()=>{
                const bad=await page.evaluate(()=>{
                    const box=id=>document.querySelector(id).getBoundingClientRect(),bad=[];
                    for(const id of ['header','nav','#title','footer','#tools','#switch','#scrub']){
                        const r=box(id);
                        if(r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)bad.push([id,r.toJSON()]);
                    }
                    if(box('#switch').right>box('#tools').left)bad.push('header');
                    if(box('#title').bottom>box('footer').top)bad.push('footer');
                    if(box('#title').left<box('nav').right-1&&box('nav').bottom>box('#title').top)bad.push('roster');
                    return bad;
                });
                assert.deepEqual(bad,[],width+'×'+height+': '+JSON.stringify(bad));
            };
            for(let i=0;i<6;i++){
                await page.keyboard.press(''+(i+1));
                const label=await page.locator('#name').textContent(),note=await page.locator('#desc').textContent();
                assert.equal(label,['垒墙人 · 祁石','送信人 · 第七人','钟童 · 卯','渡船匠 · 无岸','守空者 · 绒','描像师 · 寂白'][i]);
                assert.ok(note.length>=11&&note.endsWith('。'),note);
                assert.equal(await chosen.textContent(),'正面');
                await layout();
                if(shots||i===5){await page.waitForTimeout(150);await snap('voice-'+i)}
                if(shots||i===0||i===5){
                    for(const [side,title] of [[2,'侧面'],[3,'背面']]){
                        await hit('#actions button:nth-child('+side+')');
                        assert.equal(await chosen.textContent(),title);
                        if(shots){await page.waitForTimeout(135);await snap('voice-'+i+'-'+side)}
                    }
                    await hit('#home');assert.equal(await chosen.textContent(),'正面');
                }
            }
            await page.keyboard.press('8');assert.equal(await page.locator('#no').textContent(),'XXX');
            await page.mouse.move(width*.59,height*.43);await page.mouse.down();
            await page.mouse.move(width*.45,height*.35,{steps:5});await page.mouse.up();
            assert.equal(await chosen.count(),0);
            await hit('#home');
            assert.equal(await chosen.textContent(),'正面');
            for(let j=0;j<6;j++)await hit('#plus');
            assert.equal(await page.locator('#size').textContent(),'314%');
            await page.waitForTimeout(185);await snap('face');
            await hit('#home');
            await hit('#gel');
            assert.equal(await page.locator('#roster button:visible').count(),8);
            assert.equal(await page.locator('#name').textContent(),'司辰者 · 黑潮');
            assert.equal(await page.locator('#size').textContent(),'121%');
            await page.locator('#actions button:nth-child(6)[aria-pressed=true]').waitFor({timeout:3000});
            assert.equal(await page.locator('#scrub').inputValue(),time);
            await layout();
            await page.locator('#home').click();await toggle.click();
            assert.equal(await page.evaluate(()=>window.worldCalls),0);
            if(fallback)assert.equal(workers.length,0);
            else assert.ok(workers.length&&workers.every(url=>url==='blob:'),workers);
            assert.equal(await page.locator('#size').textContent(),'100%');
            assert.equal(await page.evaluate(()=>document.getElementById('stage').getContext('webgl2').getError()),0);
            assert.equal(await page.evaluate(()=>localStorage.length),0);
            assert.deepEqual(errors,[]);
            await page.close();console.log('Catalogue OK',width,height);
        }
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
