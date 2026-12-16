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
    let g=newGame(),record=[];
    const ids=new Set(),samples=[0,0,0,0,0,0];
    for(let x=0;x<440&&samples.some(i=>i<4);x++){
        const cell=[x,0,0],id=idOf(...cell),n=W.inscription(...cell);
        if(n<0||samples[n]>=4)continue;
        const origin=cellCenter(...cell),seal=id+':sigil',p=g.player,pos=(dx,dy,dz)=>add(origin,[dx,dy,dz]);
        p.p=pos(0,.042,56+[0,.38,-.42,0][samples[n]]);p.v=[0,0,0];p.fallStart=0;p.ground=false;p.yaw=-PI/2;p.pitch=0;
        g.opts.quality=samples[n]%3;
        W.stream(...p.p,g.opts.quality);g.repopulate(true);frames(g,13);
        assert.equal(g.area,areaAt(cell));assert(g.items.some(a=>a.id===seal));
        assert(p.ground);assert.equal(g.activeId,0);
        if(g.s.sigil>=0)g.wearSigil(g.s.sigil);
        g.mark(cell,4);assert.deepEqual(g.marker,pos(-21.32,1.87,56));
        g.press('KeyW');frames(g,185);g.release('KeyW');frames(g,18);
        assert(p.p[0]-origin[0]<-11.14,'Blocked walk '+id+' '+fmt(p.p));
        assert(p.p[0]-origin[0]>-12.18,'Open before unsealing');
        assert.equal(g.near,null);
        g.press('KeyS');frames(g,64);g.release('KeyS');frames(g,22);
        angle(g,pos(-11.89,1.41,56));
        let before=W.damageCount();g.beginFire();frames(g,23);g.fire=false;frames(g,27);
        assert(W.damageCount()>before&&g.chips.length>0,'Wall did not break');
        g.player.pitch=0;g.press('KeyW');frames(g,154);g.release('KeyW');frames(g,25);
        assert(g.player.ground,'Fell '+id);assert.equal(g.near?.id,seal,'Did not enter '+id+' '+fmt(p.p));
        assert.equal(g.atlasPosition.type,4);assert(!g.s.mark);
        let last=g.s.sigils[n];g.interact();assert.equal(g.s.sigils[n],min(3,last+1));
        if(ids.size===0)assert.equal(g.s.sigil,n);
        if(g.s.sigil!==n)g.wearSigil(n);
        assert.equal(g.engraving(n),min(last+1,3));
        if(n===0)assert(g.radiusBonus>1.14);
        if(n===1)assert(g.intervalBonus<.9);
        if(n===2){p.en=0;g.siphon();assert(g.player.en>=3);const was=p.en;g.siphon();assert.equal(was,p.en)}
        if(n===3){
            const hits=[];g.player.pitch=1.23;
            for(let j=0;j<6-g.engraving(n);j++){g.attack();hits.push(g.shots.at(-1).damage)}
            assert.equal(hits.at(-1),2*hits[0]);g.shots=[];
        }
        if(n===4)assert(g.relicPower>1.14&&g.radiusBonus===.5);
        if(n===5)assert(g.reachBonus>1.14);
        g.store();let saved=loadStore(SAVE_KEY);assert(checkSave(saved));
        g=newGame(saved);assert(g.picked.has(seal)&&!g.items.find(i=>i.id===seal));assert.equal(g.s.sigil,n);
        assert.equal(g.atlasPosition.type,4);
        const t=W.ray(...pos(-6,1.5,56),-1,0,0,11,.2);
        assert(t<0,'Sealed again after save '+id+' '+t);assert.equal(W.capacityErrors(),0);
        ids.add(n);samples[n]++;record.push([id,n]);
    }
    assert.equal(ids.size,6);assert.deepEqual(samples,[4,4,4,4,4,4]);assert(g.s.sigils.every(n=>n===3));
    let s=g.state();
    for(let data of [{sigils:[-1,1,2,3,4,5]},{sigil:6},{sigils:{}},{sigil:0,sigils:[0,0,0,0,0,0]}])assert(!checkSave({...s,...data}));
    delete s.sigils;delete s.sigil;assert(checkSave(s));assert.equal(s.sigil,-1);
    console.log('Entered',record.length,'houses. All six seals, ranks, perks, geometry, saves and backward compatibility passed.');

};
new Function('fs','assert',lib+'\n('+test.toString()+')()')(fs,assert);