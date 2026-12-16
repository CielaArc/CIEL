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
    function checkOpen(cell,sign,quality=1){
        const h=cell[1]*108,go=W.foldPair(...cell),dest=[cell[0],cell[1]+go,cell[2]];
        assert.equal(W.foldPair(...dest),-go);
        let a=seamPos(cell);
        let p=g.player;
        g.opts.quality=quality;g.resetControls();g.travel=null;p.p=add(a,[0,.05,sign*4]);p.v=[0,0,0];p.pitch=0;p.yaw=sign===1?0:PI;p.fallStart=p.p[1];
        W.stream(...p.p,quality);g.repopulate(true);frames(g,13);
        assert.equal(g.cellId,idOf(...cell));assert(g.portal);
        assert(p.ground&&g.checkPortal(),'Closed or no ground at '+cell+' from '+sign+' quality '+quality);
        let n=g.s.folds;
        g.press('KeyW');frames(g,87);g.release('KeyW');frames(g,7);
        assert.equal(g.s.folds,n+1,'No outbound crossing '+cell+' from '+sign+' pos '+p.p);
        assert.equal(g.cellId,idOf(...dest));assert(p.ground&&Math.abs(p.p[1]-h-go*108)<.14);
        g.press('KeyS');frames(g,95);g.release('KeyS');frames(g,15);
        assert.equal(g.s.folds,n+2);assert.equal(g.cellId,idOf(...cell));
        assert(p.ground&&Math.abs(p.p[1]-h)<.14);assert.equal(W.capacityErrors(),0);
    }
    const origin=[0,0,0];
    for(let n=0;n<3;n++)checkOpen(origin,1,n);
    let sampled=0;
    for(let y of [0,-1,1,3,-9,12,-12])for(let z=-1;z<=2&&sampled<48;z++)for(let x=-2;x<=3&&sampled<48;x++){
        let c=[x,y,z];
        if(W.foldPair(...c))checkOpen(c,sampled%2?1:-1,(sampled++)%3);
    }
    console.log('Checked',sampled+3,'pairs and',g.s.folds,'crossings');
    checkOpen(origin,1);
    let q=seamPos(origin);
    assert(W.carve(...add(q,[2.142,2.76,0]),1.3)>0);
    assert(!g.checkPortal());const n=g.s.folds;
    g.press('KeyW');frames(g,136);g.release('KeyW');
    assert.equal(g.s.folds,n);g.store();let saved=loadStore(SAVE_KEY);assert(checkSave(saved));
    g=newGame(saved);assert(!g.checkPortal());
    g.jumpTo([0,-3,0]);frames(g,170);assert(!g.checkPortal());
    assert.equal(g.s.folds,n);
    console.log('Destroyed keystone disabled both doors after save and reload.');

};
new Function('fs','assert',lib+'\n('+test.toString()+')()')(fs,assert);