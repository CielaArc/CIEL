// Model integrity checks. Optional --shots uses the same Chromium harness as render.cjs.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8');
const sources=['common','render','botany','content','models'].map(f=>read('src/'+f+'.js')).join('\n');
const run=new Function('assert','innerWidth','innerHeight',sources+'\nreturn ('+function check(){
    const b=new Batch(3500),fx=new Dots(),cam=frame([3,2,4],0,0,68,16/9);
    const limits={hand:0,inventory:0,item:0,foe:0,far:0};
    function validate(key,cap){
        assert(b.n>0&&b.n<=cap,key+' count '+b.n);
        assert.equal(b.scale,1);assert.equal(b.o,O);assert.equal(b.rot,ID);
        for(let i=0;i<b.n*12;i+=12){
            const a=b.buf;
            assert(a[i+3]>=0&&a[i+3]<PALETTE.length);
            assert(a[i+4]>0&&a[i+5]>0&&a[i+6]>0);
            assert(a[i+7]>-6&&a[i+7]<2);
            assert(abs(hypot(a[i+8],a[i+9],a[i+10],a[i+11])-1)<.0001);
            assert(isFinite(a[i]+a[i+1]+a[i+2]));
        }
        limits[key]=max(limits[key],b.n);
        b.reset();fx.n=0;
    }
    // Cached articulated parts must be pixel-equivalent to direct placement,
    // including nested scales, reversed axes, material and profile bits.
    const cache=new Batch(0),stamped=new Batch(0),direct=new Batch(0);
    const parts=[
        [[1.5,-.27,0],[.45,.03,.074],M.iron,ax(Y,.38),-1.34],
        [[0,.3,2],[.06,1.8,.53],M.cloth,qxyz(-.3,.11,.77),-2.88],
        [[-2.54,.6,0],[.76,.06,.83],M.bone,ID,1.17]
    ];
    for(const part of parts)cache.box(...part);
    const original=cache.buf.slice();
    for(const rot of [ID,ax(X,PI),qxyz(.36,.18,.63)]){
        const p=[3,-10,1.7],joint=[.7,.2,-.9],spin=qxyz(.62,.88,.21);
        stamped.at(p,rot,2.1).stamp(new Batch(0)).stamp(cache,joint,spin,.57);
        direct.at(plus(p,rotate(rot,joint),2.1),qm(rot,spin),2.1*.57);
        for(const part of parts)direct.box(...part);
        assert.equal(stamped.o,p);assert.equal(stamped.rot,rot);assert.equal(stamped.scale,2.1);
    }
    assert.equal(stamped.n,9);assert.equal(direct.n,stamped.n);assert.deepEqual(original,cache.buf);
    for(let j=0;j<stamped.n*12;j++)assert(abs(stamped.buf[j]-direct.buf[j])<.000003,'placement '+j);
    const convex=cubeMesh(0,true),soft=cubeMesh(.32);
    assert.equal(convex.indices.length,18);
    assert.equal(soft.data.length,98*6);
    for(const body of [convex,soft]){
        for(const i of body.indices)assert(i<body.data.length/6);
        for(const x of body.data)assert(isFinite(x));
    }
    for(const roll of [0,PI*.5,-.8,PI]){
        const c=frame([7,4,-3],.177,-.42,74,innerWidth/innerHeight,roll);
        const target=plus(c.eye,c.f,33);
        assert(!offscreen(c,target,1));
        assert(offscreen(c,plus(c.eye,c.f,-18),2));
        for(const [axis,field] of [[c.r,c.tx],[c.u,c.ty]])for(const sign of [-1,1]){
            const edge=plus(target,axis,sign*33*field);
            assert(!offscreen(c,plus(edge,axis,sign*1.6),2),'silhouette');
            assert(offscreen(c,plus(edge,axis,sign*19),2),'beyond plane');
        }
    }
    for(let level=0;level<=2;level++){
        const {x,y,indices}=loomGrid(level);
        const count=(x+1)*(y+1);
        assert.equal(indices.length,x*y*6);
        assert(count<65536);
        for(let j=0;j<indices.length;j+=3){
            const a=indices[j],c=indices[j+1],d=indices[j+2];
            assert(a<count&&c<count&&d<count&&a!==c&&a!==d&&c!==d);
            const col=x+1;
            assert(Math.abs(a%col-c%col)<=1&&Math.abs(c%col-d%col)<=1);
        }
    }
    const voices=new Set();
    b.robes=[];
    for(let type=0;type<RESIDENTS.length;type++){
        const [shape,dye,thread]=ROBE_PATTERNS[type];
        assert(shape.length===4&&dye.length===4&&thread.length===3);
        voices.add(JSON.stringify(shape));
        for(let level=0;level<3;level++){
            const eye=[0,1.5,[59,19,5][level]];
            resident(b,fx,{type,p:O},2,{eye},level===0);
            const cloth=b.robes.pop();
            assert.equal(cloth.n,type);assert.equal(cloth.detail,level);
            assert(cloth.spot.every(isFinite)&&cloth.turn.every(isFinite));
            validate('item',480);
        }
    }
    assert.equal(voices.size,6);
    const forms=new Set();
    for(let id=0;id<24;id++){
        device(b,id,O,ID,1,2.1);
        const points=[];
        for(let i=0;i<b.n*12;i+=12)points.push(...b.buf.slice(i,i+3));
        forms.add(points.join(','));
        validate('inventory',560);
        for(let pose=0;pose<8;pose++){
            const t=.57*pose+id*.513;
            const player={ground:pose!==1&&pose!==5,pitch:pose<2?-.2:-1.51};
            const motion={walk:pose===0?0:1,stride:t,swayX:.02*sin(t),swayY:.01*cos(t),recoil:pose===2?1.4:0,
                slash:pose===1?1:0,draw:pose===4?.88:0,tether:pose===3?1:0,glide:+(pose===5),stitch:pose===6?.96:0};
            const s={sigil:pose? id%6:-1,sigils:[3,3,3,3,3,3]};
            limbs(b,{activeId:id,s,player,motion,timer:{scan:pose===7?5.29:0},scanTime:5.5},t);
            validate('hand',3500);
        }
    }
    assert.equal(forms.size,24);
    for(let id=0;id<6;id++){
        sigilModel(b,id,O,ID,1,3.2);validate('inventory',500);
    }
    for(const far of [true,false]){
        for(const kind of ['sigil','peak','weapon','lore','lift','voice']){
            for(let type=0;type<(kind==='weapon'?24:6);type++){
                drawFind(b,fx,{kind,type,phase:.12,p:O},3,far?frame([0,0,78],0,0,68,16/9):cam,far);
                validate(far?'far':'item',480);
            }
        }
        for(let kind=0;kind<4;kind++)for(const charge of [0,1]){
            sentinel(b,fx,{kind,pos:O,phase:1.9,radius:ENEMIES[kind].rad,charge,flash:0},cam.eye,4,far);
            validate(far?'far':'foe',480);
        }
    }
    return limits;
}.toString()+')()');
for(const [w,h] of [[1280,720],[390,844]])console.log(w,h,run(assert,w,h));
async function takeShots(){
    const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
    const browser=await chromium.launch({channel:'msedge',headless:true});
    try{
        const encode=p=>fs.readFileSync(p).toString('base64'),shaders={},assets={};
        fs.mkdirSync('build/models',{recursive:true});fs.mkdirSync('shots/effigies',{recursive:true});
        for(const f of fs.readdirSync('src/glsl'))shaders[f]=read('src/glsl/'+f);
        for(const f of ['insignia.png','mineral.webp','vault.webp','starless.webp','grove.webp','duff.webp','corrosion.webp','rind.webp','finish.webp','alabaster.webp'])assets[f]='data:image/'+f.split('.')[1]+';base64,'+encode('assets/'+f);
        const wasm=encode('build/world.wasm');
        const head='const SHADERS='+JSON.stringify(shaders)+',FILES='+JSON.stringify(assets)+',WASM="'+wasm+'";\n';
        const html='<meta charset="utf-8"><canvas id="game"></canvas><script>"use strict";'+head+sources+'\n'+['game','combat','bestiary','monuments','pelagic','slime','tower','basilica','demo'].map(f=>read('src/'+f+'.js')).join('\n')+'</script>';
        fs.writeFileSync('build/models/stage.html',html);
        const page=await browser.newPage();
        page.on('console',m=>{if(m.type()==='error')console.error(m.text())});
        page.on('pageerror',e=>console.error(e.stack));
        await page.goto(pathToFileURL('build/models/stage.html').href);
        await page.waitForFunction(()=>window.ready||window.failed,null,{timeout:12000});
        assert(!await page.evaluate(()=>window.failed));
        const selected=process.argv.slice(3);
        const roster=Array.from({length:8},(_,i)=>'guardian-'+i);
        const voices=Array.from({length:6},(_,i)=>'voice-'+i);
        for(const name of ['idle','feet','seal','cast','hook','scan','mend','glide','portrait','relics','sentinels','shrine','inventory',...voices,...roster]){
            if(selected.length&&!selected.includes(name))continue;
            const [width,height]=name.startsWith('voice-')?[960,1080]:name==='relics'?[2048,768]:name==='portrait'?[390,844]:[1440,810];
            await page.setViewportSize({width,height});
            const r=await page.evaluate(({name,slime,reef})=>{
                const g=renderer,b=g.props,t=6.9;
                if(name.startsWith('voice-')||name==='inventory'){
                    const group=name==='inventory',eye=[0,1570,0],cam=frame(eye,0,0,41,innerWidth/innerHeight);
                    g.begin();
                    g.aquarium=true;
                    for(const type of group?[0,1,2,3,4,5]:[Number(name.at(-1))]){
                        const anchor=group?[(type%3-1)*4.81,type<3?2.45:-2.26,-13]:
                            [type===1?.119:0,.105,-6.14];
                        resident(b,g.sparks,{p:add(eye,anchor),type},t,cam,false);
                    }
                    const z=group?-13:-6.14,r=group?14:6;
                    g.light(add(eye,[r*.323,r*.475,z+2]),[.94,.842,.69],r);
                    g.light(add(eye,[-r*.371,.16,z+1.261]),[.372,.581,.856],r*.94);
                    g.light(add(eye,[0,1.125,z-2.175]),[.73,.811,1.16],r);
                    g.prev=null;
                    for(let pass=0;pass<8;pass++)g.render(cam,t,{quality:2,grain:true,resolution:1});
                }else if(name.startsWith('guardian-')){
                    const i=Number(name.slice(-1)),k=ENEMIES[i].rad;
                    const range=(slime?[5.34,6.74,6.43,7.4,5.29,7.81,5.95,10.16]:reef?[6.64,7.94,6.72,7.99,8.73,7.4,8.14,10.5]:[5.97,6.57,6.71,6.71,8.05,7.23,8.32,8.65])[i]*k;
                    const height=(slime?GELS[i][4][2]:reef?PELAGIC[i][5][2]:[0,.04,.41,.58,0,.262,.04,1.18][i])*k;
                    const eye=[0,1570,0],cam=frame(eye,0,slime?[-.185,-.593,-.137,-.19,-.039,-.038,-.108,-.076][i]:reef?[-.141,-.216,-.109,-.129,.084,.131,-.035,.037][i]:.127,47,innerWidth/innerHeight);
                    const a=makeFoe('portrait',i,plus(plus(eye,cam.f,range),Y,-height),.67);
                    const angle=(slime?[.298,-.263,.276,-.396,.881,-.281,.112,-.076]:reef?[.308,-.233,.258,-.353,.259,-.324,.186,-.07]:[.147,-.114,.224,-.133,.174,-.193,.194,-.07])[i];
                    a.seen=add(a.pos,[range*sin(angle),-range*.116,range*cos(angle)]);
                    if(i===KEEPER)Object.assign(a,{act:2,face:Z,move:'split',clock:1.66});
                    g.begin();
                    if(slime){
                        g.aquarium=true;g.climate[4]=.15;
                        if(i===4)a.pos[0]+=.572*k;
                        queueGel(g,a,eye,t,false);
                    }else if(reef){
                        g.aquarium=true;g.climate[4]=.15;
                        if(i===1||i===3)a.pos[0]-=.41*k;
                        if(i===1)a.pos[1]-=.298*k;
                        if(i===4)a.pos[1]-=.179*k;
                        queuePelagic(g,a,eye,t,false);
                    }else{
                        drawDistrict(g.world,a,eye,t,false);
                        if(i===KEEPER)keeperModel(b,g.sparks,a,t);
                        else if(i>=SHUTTLE)lesserMachine(b,g.sparks,a,eye,t,false);
                        else sentinel(b,g.sparks,a,a.seen,t,false);
                    }
                    g.light(add(a.pos,[k*2.1,k*2.72,k*3.8]),[1.33,1.051,.79],k*8.6);
                    g.light(add(a.pos,[-k*3.19,-k,k*1.7]),[.46,.684,.98],k*6);
                    g.prev=null;
                    for(let pass=0;pass<6;pass++)g.render(cam,t,{quality:2,grain:true,resolution:1});
                }else if(['relics','sentinels','shrine'].includes(name)){
                    const eye=[0,1570,0],cam=frame(eye,0,0,50,innerWidth/innerHeight);
                    g.begin();g.aquarium=true;
                    g.light(add(eye,[2,2,-1.33]),[.923,.871,.768],6);
                    g.light(add(eye,[-3,.672,-1.548]),[.395,.572,.823],6.7);
                    g.light(add(eye,[0,1.1,-6.53]),[.705,.827,.97],7.8);
                    if(name==='relics'){
                        for(let i=0;i<24;i++)device(b,i,add(eye,[(i%8-3.5)*1.22,(1-floor(i/8))*1.22,-3.94]),qxyz(.17,.32,-.04),1,t);
                    }else if(name==='sentinels'){
                        for(let i=0;i<4;i++)sentinel(b,g.sparks,{kind:i,pos:add(eye,[(i-1.5)*4.3,0,-10.6]),phase:i,radius:.88,charge:i===2?.71:0,flash:0},eye,t,false);
                    }else{
                        ['peak','sigil','lore','lift','weapon'].forEach((kind,i)=>drawFind(b,g.sparks,{kind,type:4,p:add(eye,[(i-2)*2.8,i===3?-1.4:0,-8.7]),phase:i},t,cam,false));
                    }
                    g.prev=null;
                    for(let pass=0;pass<8;pass++)g.render(cam,t,{quality:2,grain:true,resolution:1});
                }else{
                    game.s.sigil=-1;
                    const mark=({seal:0,cast:0,feet:0,scan:4,mend:1,glide:3})[name];
                    if(mark!==undefined){game.s.sigil=mark;game.s.sigils[mark]=3}
                    Object.assign(game.motion,{walk:0,recoil:name==='cast'?.95:0,tether:name==='hook'?1:0,slash:name==='cast'?.63:0,
                        glide:+(name==='glide'),stitch:name==='mend'?.89:0});
                    game.timer.scan=name==='scan'?game.scanTime-.22:0;
                    shot([0,1.72,74],0,name==='feet'?-1.46:.14,68,t,2,({seal:10,cast:22,hook:5,glide:13,mend:8,scan:21,portrait:3})[name]||0);
                }
                return {hands:g.hands.n,props:b.n,gl:g.gl.getError(),img:document.querySelector('canvas').toDataURL().split(',')[1]};
            },{name,slime:process.env.SLIME!=='0'&&process.env.REEF===undefined,reef:process.env.REEF==='1'});
            assert.equal(r.gl,0);console.log(name,r.hands,r.props);
            fs.writeFileSync('shots/effigies/'+name+'.png',Buffer.from(r.img,'base64'));
        }
    }finally{await browser.close()}
}
if(process.argv.includes('--shots'))takeShots().catch(e=>{console.error(e);process.exitCode=1});
