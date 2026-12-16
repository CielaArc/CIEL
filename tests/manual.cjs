// Check the printed guide in fresh desktop and phone-sized pages, with no network.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
    const root=path.resolve(process.argv[2]||'.');
    fs.mkdirSync('shots/guide',{recursive:true});
    const browser=await chromium.launch({channel:'msedge',headless:true});
    try{
        for(const [width,height] of [[1440,850],[390,844],[320,650]]){
            const page=await browser.newPage({viewport:{width,height}});
            const unexpected=[];
            page.on('request',req=>{if(/^https?:/.test(req.url()))unexpected.push(req.url())});
            page.on('pageerror',err=>unexpected.push(err.message));
            await page.goto(pathToFileURL(path.join(root,'隙城手册.html')).href);
            await page.evaluate(async()=>{await document.fonts.ready});
            assert.equal(await page.locator('details[open]').count(),0);
            assert.equal(await page.locator('tbody tr').count(),13);
            const shot=name=>page.screenshot({path:'shots/guide/'+width+name+'.jpg',quality:92});
            await shot('-title');
            for(let n=0;n<8;n++){
                await page.locator('label[for=leaf'+n+']').click();
                const leaf=page.locator('figure.leaf'+n);
                assert(await leaf.isVisible());
                if(n===6){
                    for(const name of ['黑潮','溟冠','空钟']){
                        await leaf.getByText(name,{exact:true}).click();
                        const print=leaf.locator('img:visible');
                        assert.equal(await print.count(),1);
                        assert((await print.getAttribute('alt')).includes(name));
                        assert(await print.evaluate(x=>x.naturalWidth===1600&&x.naturalHeight===1000));
                        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
                    }
                }
                assert(await leaf.locator('img:visible').evaluate(x=>x.naturalWidth===1600&&x.naturalHeight===1000));
                assert(await leaf.locator('dt').count()>=3);
                assert.equal(await page.locator('.teaching figure:visible').count(),1);
                assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
                if(n===1){
                    await page.evaluate(()=>document.querySelector('.teaching').scrollIntoView());
                    await shot('-teaching');
                }
            }
            await page.locator('nav a').last().click();
            await page.locator('summary').click();
            await page.evaluate(()=>document.querySelector('h2#shores').scrollIntoView());
            await shot('-map');
            assert.equal(await page.locator('svg a').count(),7);
            assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
            for(const node of await page.locator('svg a').all()){
                await node.click();
                const title=await node.locator('text').first().textContent();
                assert.equal(await page.locator('p:target strong').textContent(),title);
            }
            assert.deepEqual(unexpected,[]);
            await page.locator('article a[href="CIEL.html"]').click();
            assert.equal(await page.locator('h1').textContent(),'CIEL · 世界观');
            await page.close();
            console.log(width,height,'OK');
        }
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
