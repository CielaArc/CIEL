// Bake the cutout coverage once from the finished leaf atlas, using the
// same decoder and scaler as the in-game fallback. No user's profile is used.
const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
(async()=>{
    const browser=await chromium.launch({headless:true,channel:'msedge'});
    try{
        const atlas=fs.readFileSync(path.join(root,'assets/grove.webp'));
        const page=await browser.newPage();
        const bits=await page.evaluate(async encoded=>{
            const bytes=Uint8Array.fromBase64(encoded);
            const img=await createImageBitmap(new Blob([bytes],{type:'image/webp'}),{premultiplyAlpha:'none'});
            const c=document.createElement('canvas');c.width=c.height=256;
            const g=c.getContext('2d',{willReadFrequently:true});
            g.imageSmoothingQuality='high';g.drawImage(img,0,0,256,256);
            const pixels=g.getImageData(0,0,256,256).data;
            img.close();
            // traceSurface samples a binary threshold of 87 from this atlas.
            const field=new Uint8Array(8192);
            for(let i=0;i<65536;i++)if(pixels[4*i+3]>=87)field[i>>3]|=1<<(i&7);
            return Array.from(field);
        },atlas.toString('base64'));
        const mask=Buffer.from(bits);
        assert(mask.some(x=>x!==0)&&mask.some(x=>x!==255));
        const file=path.join(root,'assets/grove.mask');
        const data=Buffer.concat([crypto.createHash('sha256').update(atlas).digest(),mask]);
        if(process.argv.includes('--check'))assert(fs.readFileSync(file).equals(data));
        else fs.writeFileSync(file,data);
        console.log('Atlas coverage verified',data.length,'bytes');
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
