const fs=require('fs'),assert=require('node:assert/strict');
const lib=['common','render','content','models','game','combat'].map(name=>fs.readFileSync('src/'+name+'.js','utf8')).join('\n');
const test=()=>{
    globalThis.innerWidth=1600;globalThis.innerHeight=900;
    globalThis.localStorage={data:{},setItem(key,s){this.data[key]=s},getItem(key){return this.data[key]}};
    loadWorld(fs.readFileSync('build/world.wasm').toString('base64'));
    const newGame=(s=freshSave())=>new CityGame(s,{...DEFAULT_OPTS,peace:true},{climate:structuredClone(CLIMATES[0])},()=>{});
    const frames=(g,n)=>{for(let k=0;k<n;k++)g.tick(1/90)};
    const angle=(g,p)=>{const dir=norm(sub(p,g.eye));g.player.yaw=atan2(dir[0],-dir[2]);g.player.pitch=Math.asin(dir[1]);g.dir=dir;g.focus()};
    const fmt=p=>p.map(n=>n.toFixed(2)).join(' ');
    let g=newGame(),cellList=[];
    for(let x=0;x<100&&cellList.filter(Boolean).length<7;x++){
        let c=[x,0,0];cellList[areaAt(c)]??=c;
    }
    frames(g,4);
    // Carve two independent openings, then restore exactly one.
    const floorAt=(x,y,z)=>W.ray(x,y,z,0,-1,0,6,0);
    assert(W.carve(0,-.25,69,2.51)>0);
    assert(W.carve(0,-.25,33,2.87)>0);
    assert(floorAt(0,1.64,69)>3||floorAt(0,1.64,69)===-1);
    assert(floorAt(0,1.64,33)>3||floorAt(0,1.64,33)===-1);
    angle(g,[0,-.25,69]);g.press('KeyB');frames(g,30);
    assert(g.motion.stitch>.3&&g.motion.stitch<.5,'repair stroke');
    g.release('KeyB');frames(g,30);
    assert(g.motion.stitch<.02,'release the hand after cancelling');
    assert.equal(W.damageCount(),2);
    g.press('KeyB');frames(g,78);g.release('KeyB');assert.equal(W.damageCount(),1);
    let s=g.state();assert(checkSave(s));g=newGame(s);
    assert.equal(W.damageCount(),1);assert(floorAt(0,1.64,69)>1.55&&floorAt(0,1.64,69)<1.7);
    assert(floorAt(0,1.64,33)>3||floorAt(0,1.64,33)===-1);
    assert(W.carve(-8.86,5.95,9.265,1.61)>0);assert(!g.checkPortal());
    angle(g,[-8.86,5.95,9.265]);g.press('KeyB');frames(g,81);g.release('KeyB');assert(g.checkPortal());
    console.log('Local restoration and cancellation verified.');
    // Stress pages use many distant groups of exact binary coordinates.
    const groups=460,n=groups*320,data=new Float32Array(n*4);
    for(let k=0;k<groups;k++)for(let i=0;i<320;i++){
        const j=(320*k+i)*4;
        data[j]=(k+1)*1620+(i%20-10)*1.621;
        data[j+1]=-.71;data[j+2]=floor(i/20)*2.21;
        data[j+3]=.542+(i%5)*.097;
    }
    const history=g.history;history.capture();let old=history.size;
    history.append(data);s=g.state();assert(checkSave(s));
    assert.equal(history.size,n+old);let bytes=JSON.stringify(s);
    console.log('Total',history.size,'cuts, JSON',bytes.length,'bytes,',s.sheets.length+1,'pages.');
    assert(history.size>65536);g=newGame(JSON.parse(bytes));
    assert.equal(g.history.size,history.size);assert(W.damageCount()<600);
    for(let i of [1,2,70,333,groups,1,0]){
        const p=[i*1620,0,0];
        console.log('stream',i);
        g.history.stream(g.s.seed,p,1);
        assert(W.damageCount()<700);assert.equal(W.capacityErrors(),0);
        if(i)assert(W.damageCount()>=320);
        if(i===70){assert(W.carve(i*1620,0,60,4)>0);g.store()}
        if(i===0)assert(floorAt(0,1.64,33)>3||floorAt(0,1.64,33)===-1);
    }
    s=g.state();assert(checkSave(s));assert.equal(g.history.size,n+old+1);
    g=newGame(JSON.parse(JSON.stringify(s)));g.history.stream(g.s.seed,[70*1620,0,0],1);
    assert(floorAt(70*1620,1.64,60)>3||floorAt(70*1620,1.64,60)===-1);
    const chopped=g.history.mend([70*1620,0,60],8);assert.equal(chopped,1);
    g.history.start(g.s.seed,[70*1620,0,0],1);assert(floorAt(70*1620,1.64,60)>1.48&&floorAt(70*1620,1.64,60)<1.72);
    assert.equal(g.history.size,n+old);console.log('After distant edits, restoration and reload all probes agree.');

};
new Function('fs','assert',lib+'\n('+test.toString()+')()')(fs,assert);
