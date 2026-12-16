// Compare the optimized passes against the same views rendered with all
// six faces, a full reflection target, no occlusion fill and explicit
// water fragment depth. Include the upper ocean and a sideways camera.
const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const file=path.resolve(process.argv[2]||'index.html');
const photos=process.argv.includes('--photos');
const output=path.resolve('shots','renderer');
(async()=>{
    const browser=await chromium.launch({channel:'msedge',headless:true});
    const errors=[];
    if(photos)fs.mkdirSync(output,{recursive:true});
    try{
        const page=await browser.newPage({viewport:{width:1168,height:656}});
        page.on('pageerror',e=>errors.push(e.message));
        await page.goto(pathToFileURL(file).href);
        await page.waitForFunction(()=>app.running&&app.screen==='home'&&$('loading').hidden);
        await page.evaluate(async()=>{
            app.running=false;
            const r=app.renderer;
            await r.prepareWorld(true);
            const frag=SHADERS['water.frag'];
            SHADERS['water.frag']=frag.replace('float vanish=',[
                'if(r<=0.)discard;',
                'float z=clipA+clipB/(r*dot(rd,uFront));',
                'if(z>1.)discard;',
                'gl_FragDepth=.5+.5*z;',
                'float vanish='
            ].join('\n'));
            r.refWater=r.program('screen.vert','water.frag');
            SHADERS['water.frag']=frag;
        });
        for(const view of [
            ['court',[0,1.74,74],0,.154,0,2],
            ['flag',[4,9.2,24],.127,.39,0,1],
            ['cut',[0,1.79,66],.34,-.42,0,2],
            ['sunken',[3,3457.74,165],0,.16,0,2],
            ['fire',[18,3456.2,131],1.05,.05,0,1],
            ['waterline',[59,3454.94,146],-.39,-.047,0,2],
            ['turn',[47,3492,158],-.32,-.22,1.57,1],
            ['above',[37,4054.41,162],.12,-.13,Math.PI,2],
            ['high',[88,3660,177],-.65,-.79,.26,1],
            ['roof',[-24,3480.68,336],.32,.197,0,2],
            ['garden',[372,3457.65,42.3],-.21,-.23,0,2],
            ['woods',[370,3457.73,45],.023,.08,0,2],
            ['root',[368.4,3458.03,37],.13,-.82,.017,2],
            ['trench',[370,3457.75,45],0,-1.27,0,2],
            ['bank',[371,3461.52,129],1.72,-.311,.412,2],
            ['chamber',[324.1,3457.7,-61],-.066,.226,0,1],
            ['night',[0,3457.75,2272],.035,.133,0,0]
        ]){
            const report=await page.evaluate(({view,photos})=>{
                const [name,eye,yaw,pitch,roll,quality]=view;
                const sea=eye[1]>3000,c=frame(eye,yaw,pitch,69,innerWidth/innerHeight,roll);
                const r=app.renderer,gl=r.gl,realW=W,realWater=r.tide;
                const clip=gl.scissor,realRigid=r.rigid,realArchitecture=r.architecture;
                W.setSea(+sea);W.start(1709,0,quality,...eye);
                if(name==='cut')W.carve(0,-.5,63,3.8);
                if(name==='trench'){
                    if(W.waterSlope(...eye,1)>.024)throw Error('No occluding land');
                    W.carve(370,3454.99,45,5.9);
                    if(W.waterSlope(...eye,1)<.99)throw Error('Mirror not restored through breach');
                }
                const paint=mode=>{
                    const reference=mode!==0;
                    r.frame=7;r.prev=null;r.dirty=true;r.begin();
                    r.climate=CLIMATES[0].map(x=>Array.isArray(x)?x.slice():x);
                    r.render(c,11.53,{quality,resolution:1,grain:false},{garden:name==='garden'?1:0});
                    const data=new Uint8Array(r.w*r.h*4);
                    gl.readPixels(0,0,r.w,r.h,gl.RGBA,gl.UNSIGNED_BYTE,data);
                    if(gl.isEnabled(gl.SCISSOR_TEST)||gl.getError())throw Error('Incorrect GL state');
                    return {data,image:photos&&!reference?r.canvas.toDataURL('image/jpeg',.94).split(',')[1]:undefined};
                };
                const current=paint(0);
                r.architecture=function(n){this.draw(this.cube,wasmBoxes,n)};
                r.rigid=r.cube;
                const paired=paint(1);
                r.tide=r.refWater;
                gl.scissor=()=>clip.call(gl,0,0,r.mirror.w,r.mirror.h);
                W={...realW,waterSlope:()=>1,blockersForView:()=>0,orientedView:(...args)=>realW.orientedView(...args.slice(0,13),0)};
                const full=paint(2);
                W=realW;gl.scissor=clip;r.rigid=realRigid;r.architecture=realArchitecture;r.tide=realWater;
                const delta=(a,b)=>{
                    let changed=0,total=0,large=0,peak=0;
                    for(let i=0;i<a.length;i+=4){
                        const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
                        if(d>2)changed++;if(d>32)large++;
                        total+=d;peak=Math.max(d,peak);
                    }
                    return {mean:+(total*4/a.length).toFixed(5),changed,large,peak};
                };
                return {face:delta(current.data,paired.data),all:delta(current.data,full.data),image:current.image};
            },{view,photos});
            const {image,...stats}=report;
            console.log(view[0],JSON.stringify(stats));
            if(image)fs.writeFileSync(path.join(output,view[0]+'.jpg'),Buffer.from(image,'base64'));
            assert(stats.face.mean<.44&&stats.face.large<840,view[0]+' paired side mismatch');
            assert(stats.all.mean<1.35&&stats.all.large<7100,view[0]+' surface mismatch');
        }
        assert.deepEqual(errors,[]);
    }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
