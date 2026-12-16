// Walk, cast and jump against the real 90 Hz controller and the Wasm proxies.
const fs=require('node:fs'),assert=require('node:assert/strict');
const lib=['common','render','content','models','game','combat','bestiary','monuments','pelagic','slime','tower','basilica','canticle']
    .map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n');
function test(){
    globalThis.innerWidth=1440;globalThis.innerHeight=810;
    globalThis.localStorage={data:{},getItem(k){return this.data[k]},setItem(k,v){this.data[k]=v}};
    loadWorld(fs.readFileSync('build/world.wasm').toString('base64'));
    const save=freshSave();save.intro=true;
    const main=new CityGame(save,{...DEFAULT_OPTS},{},()=>{});
    main.store();const before=localStorage.getItem(SAVE_KEY);
    let g;
    const start=(a,peace=false)=>{g=new Ascent(a,{...DEFAULT_OPTS,peace,motion:false},{},()=>{});step(24)};
    const step=(n=1)=>{for(let i=0;i<n;i++)g.tick(1/90)};
    const go=(x,z,run=true)=>{
        let p=g.player;
        const range=()=>hypot(x-p.p[0],z-p.p[2]);
        if(run)g.press('ShiftLeft');
        g.press('KeyW');
        for(let i=0;i<2600&&range()>(run&&g.level?1.56:.69)&&!g.ended&&!g.travel;i++){
            p.yaw=atan2(x-p.p[0],p.p[2]-z);step();
        }
        g.release('KeyW');g.release('ShiftLeft');step(35);
        assert(range()<1.45&&p.ground,'floor '+g.level+' failed to walk to '+[x,z]+' at '+p.p);
    };
    const interact=()=>{assert(g.near,'missing interaction on '+g.level+' at '+g.player.p);g.press('KeyE');g.release('KeyE')};
    const fight=(duration=40)=>{
        g.beginFire();
        for(let i=0;i<duration*90&&!g.ended&&!g.ready;i++){
            const a=g.living.sort((a,b)=>dist(g.eye,a.pos)-dist(g.eye,b.pos))[0];
            if(a){
                const d=norm(sub(a.pos,g.eye));g.player.yaw=atan2(d[0],-d[2]);g.player.pitch=Math.asin(d[1]);
                if(g.timer.echo<=0&&g.player.en>50)g.shock();
                if(a.kind===KEEPER&&a.move==='sweep'&&a.clock>CLOCK_MOVES.sweep.time-.12)g.press('Space');
                else if(a.kind===KEEPER&&a.move==='tide'&&a.clock>1.4&&i%89<13)g.press('Space');
                else g.release('Space');
            }
            step();
        }
        g.release('Space');g.fire=false;step(101);
        assert(g.ready&&!g.ended,'combat '+g.level+' at '+g.player.hp+' foes '+g.living.map(a=>a.hp));
    };
    const progress=()=>{
        const floor=g.level;
        go(0,g.exit[2]);interact();
        if([2,5,7].includes(floor)){
            assert(g.reading&&!g.choosing);
            const r=g.riddle;
            const count=floor===7?3:2;
            for(let i=0;i<count;i++){
                for(const id of r.sequence)r.input(String(1+r.tiles.indexOf(id)));
                assert.equal(r.input('Seal'),i===count-1?'solve':'pass');
            }
            g.reading=false;g.inscribed=true;interact();
        }
        if(floor>0&&floor<8){
            assert(g.choosing);
            assert.equal(new Set(g.offers).size,3);
            assert.deepEqual(g.offers,g.draft());
            assert(g.offers.every(i=>!g.grace(i)));
            const best=[0,2,1,4,3].find(id=>g.offers.includes(id));
            assert(g.choose(max(0,g.offers.indexOf(best))));
            assert(!g.choose(1));
        }
        if(floor<8){
            assert.equal(towerRecord().run.level,floor+1);
            step(96);
            assert.equal(g.level,floor+1);
            assert(g.player.ground);
            assert.equal(W.capacityErrors(),0);assert.equal(W.damageCount(),0);
            console.log('Floor',g.level,g.title,'HP',g.player.hp,'blessings',g.tower.boons);
        }
    };
    start(newAscent(1709));
    progress();fight();progress();
    const ref=towerRecord().run;
    assert.equal(ref.boons.length,1);
    start(ref);
    const first=g.nodes[0][0];go(first,0);interact();assert(!g.ready);
    go(0,24*NAVE);go(-first,0);interact();assert(g.ready);
    progress();
    for(const [x,y,z] of g.nodes){go(x,z);interact()}
    assert(g.ready);progress();go(0,0);
    g.beginFire();
    for(let i=0;i<15*90;i++){
        const a=g.living[0];
        if(a){const d=norm(sub(a.pos,g.eye));g.player.yaw=atan2(d[0],-d[2]);g.player.pitch=Math.asin(d[1])}
        step();
    }
    g.fire=false;assert(g.ready);progress();
    go(12*NAVE,0);interact();assert.equal(g.s.gear.length,3);g.equip(0);progress();
    fight();assert.equal(g.wave,2);progress();
    go(0,19.19*NAVE,false);
    for(let z of [12,4,-4,-12].map(z=>z*NAVE)){
        const p=g.player; p.yaw=0;
        g.press('KeyW');g.press('ShiftLeft');
        let jumped=false;
        for(let i=0;i<200;i++){
            if(!jumped&&p.p[2]<z+29.7&&p.ground){g.press('Space');jumped=true}
            if(p.p[2]<z+8)g.release('Space');
            step();if(p.p[2]<z+1.62)break;
        }
        g.release('KeyW');g.release('ShiftLeft');g.release('Space');
        step(70);
        console.log('Jump to',z,p.p,g.home);
        assert(p.ground&&abs(p.p[2]-z)<2.46);
    }
    progress();assert(g.boss);fight(64);progress();
    assert.equal(g.ended,'won');assert.equal(towerRecord().run,null);
    assert.equal(towerRecord().wins,1);assert.equal(towerRecord().best,8);
    // Walk all the way under the entrance arch without taking the shortcut.
    start(newAscent(289));go(0,600);assert.equal(g.exit[2],487);
    go(0,487);assert(g.near);g.press('KeyW');step(235);g.release('KeyW');
    assert.equal(g.level,1);assert(g.player.ground);
    start(newAscent(973));progress();g.player.invulnerable=0;g.hitPlayer(200);
    assert.equal(g.ended,'lost');assert.equal(towerRecord().run,null);assert.equal(towerRecord().wins,1);
    start({...newAscent(818),level:8,boons:[0,2,1,3,4,5,6]},true);
    assert(!g.boss&&g.ready);progress();assert.equal(towerRecord().wins,1);
    for(let k=0;k<16;k++){
        const seed=hash(k*173);
        const a=newAscent(seed);a.level=5;a.boons=[1,4,6,7];start(a);
        go(-12*NAVE,0);interact();assert.equal(g.floorGift,1);progress();
        assert.equal(g.maxHp,175);assert.equal(towerRecord().run.gift,1);
    }
    assert.equal(localStorage.getItem(SAVE_KEY),before);
    const old=new CityGame(JSON.parse(before),{...DEFAULT_OPTS},{},()=>{});
    step(1);assert(W.blockCount()>30000);assert(!old.tower);
    console.log('Ascent, resumed floor, defeat, peaceful route, gifts and original city passed.');
}
new Function('fs','assert',lib+'\n('+test.toString()+')()')(fs,assert);
