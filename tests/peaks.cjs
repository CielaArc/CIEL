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
    const launch=[[0,0,74],[0,0,40],[60,0,0],[0,0,40],[0,0,60],[0,0,60],[0,0,24]];
    for(const cell of cellList){
        const id=idOf(...cell),start=add(cellCenter(...cell),launch[areaAt(cell)]),top=summitOf(cell);
        g.travel=null;g.player.p=start;g.player.v=[0,0,0];g.player.fallStart=start[1];g.player.en=100;g.player.boost=0;
        W.stream(...start,1);g.repopulate(true);frames(g,3);assert(g.player.ground);
        g.mark(cell,1);let dest=g.marker;assert.equal(dist(dest,plus(top,Y,1.78)),0);
        angle(g,dest);assert.equal(g.hookTarget?.id,id+':peak');
        g.startTether();let i=0;
        while(g.player.tether&&i++<650)g.tick(1/90);
        frames(g,95);
        assert(g.player.ground&&i<650);assert.equal(g.near?.id,id+':peak');
        assert(!g.marker);assert.equal(g.cellId,id);assert.equal(g.atlasPosition.type,1);
        let before=g.s.gear.length;
        g.interact();assert.equal(g.s.gear.length,before+1);assert(g.peaks.has(id));
        assert(!g.items.find(a=>a.id===id+':peak'));assert(checkSave(g.state()));
        g=newGame(loadStore(SAVE_KEY));assert(g.peaks.has(id));assert.equal(g.s.gear.length,before+1);
        g.recall();frames(g,176);g.jumpToPeak(cell);frames(g,176);
        assert(g.player.ground&&dist(top,g.player.p)<4.12);assert.equal(g.cellId,id);
        console.log(id,'sector',areaAt(cell),'flight',(i/90).toFixed(1)+'s, arrival',fmt(g.player.p),'gear',g.s.gear.length);
    }
    const s=g.state();
    for(let x of ['broken','0,3','1,2,','x,3,1',{},1])assert(!checkSave({...s,peaks:[x]}));
    for(let x of [true,'xxx',{cell:[1,1,1],type:-1},{cell:[10000000,0,0],type:2}])assert(!checkSave({...s,mark:x}));
    g.mark([0,0,0],2);g=newGame(loadStore(SAVE_KEY));assert.deepEqual(g.marker,[81,24.23,81]);
    g.player.p=[81.3,22,81.4];g.player.v=[0,0,0];W.stream(...g.player.p,1);frames(g,8);
    assert.equal(g.cellId,'0,0,0');assert.equal(g.atlasPosition.type,2);assert.equal(g.marker,null);
    console.log('Seven ascents, loot, fast travel, map, saved rooftop and chamber coordinates passed.');

};
new Function('fs','assert',lib+'\n('+test.toString()+')()')(fs,assert);