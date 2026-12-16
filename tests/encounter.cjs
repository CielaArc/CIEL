// Replays use the real city, its destructible cover, and the fixed game tick.
const fs=require('node:fs'),assert=require('node:assert/strict');
const lib=['common','render','content','models','game','combat','bestiary','monuments']
    .map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n');
function check(){
    globalThis.innerWidth=1600;globalThis.innerHeight=900;
    globalThis.localStorage={data:{},setItem(k,v){this.data[k]=v},getItem(k){return this.data[k]}};
    loadWorld(fs.readFileSync('build/world.wasm').toString('base64'));
    function create(s=freshSave()){
        s.luck=371;
        const g=new CityGame(s,{...DEFAULT_OPTS},{},()=>{});
        g.player.p=[0,.04,14];g.player.v=O.slice();g.player.invulnerable=0;
        g.timer.grace=0;g.tick(1/90);return g;
    }
    const frames=(g,n)=>{for(let i=0;i<n;i++)g.tick(1/90)};
    const near=(a,b,e=.002)=>assert(abs(a-b)<e,a+' != '+b);
    const fighter=(kind,pos=[0,2.5,2])=>makeFoe('test:'+kind,kind,pos,.2);
    let g=create();
    const r=W.bodyRadius(),h=BODY_HEIGHT;
    for(const axis of [Y,mul(Y,-1),X]){
        const d=axis===X?Y:X,v=cross(axis,d);
        for(const height of [r,.58,.91,1.25,h-r]){
            const pt=plus(mul(axis,height),d,-3);
            near(bodyHit(pt,d,O,axis),3-r);
            assert(!isFinite(bodyHit(plus(pt,v,r+.003),d,O,axis)));
        }
        near(bodyHit(mul(axis,-3),axis,O,axis,.14),2.86);
        assert(!isFinite(bodyHit(plus(mul(axis,h+.01),d,-2),d,O,axis)));
        assert.equal(bodyHit(mul(axis,h/2),axis,O,axis),0);
    }
    assert(W.bodyClear(0,.02,14,h)&&W.bodyClear(0,h+.02,14,-h));
    assert(!W.bodyClear(0,-.13,14,h));
    W.moveBody(0,1,14,0,-69,0,1/30,h);
    near(wasmResults[1],0);
    const bolt=offset=>({p:[offset,.65,11],dir:Z,speed:120,age:0,body:.17,dist:0,damage:10,enemy:true});
    g.shots=[bolt(r+.18)];g.updateShots(.04);assert.equal(g.player.hp,100);
    g.shots=[bolt(r+.16)];g.updateShots(.04);assert.equal(g.player.hp,90);
    console.log('Capsule, inverted caps, high speed, grazing hit and miss passed.');

    const kinds=new Set(g.enemies.map(a=>a.kind));assert.equal(kinds.size,7);
    for(const [id,kind] of [['-1,0,0:east',SHUTTLE],['0,0,-1:south',SCRIBE],['1,0,0:wing',LANTERN]]){
        assert.equal(g.enemies.find(a=>a.id===id)?.kind,kind);
    }
    for(const [from,to] of [[[0,3,12],[12,3,12]],[[12,3,13],[22,3,13]],[[0,3,13],[22,3,13]]]){
        const a=fighter(SHUTTLE,from);
        assert(!visiblePath(from,to,ENEMIES[SHUTTLE].core));
        for(let i=0;i<790;i++){
            flyTo(a,to,6,1/90);
            assert(W.ray(...a.pos,...Y,.01,.81)<0,'penetrated the pier');
        }
        assert(dist(a.pos,to)<.08,'stuck at '+a.pos);
    }
    g=create();
    const first=fighter(0),second=fighter(1,[1,2.5,2]);
    first.cool=second.cool=0;g.enemies=[first,second];frames(g,20);
    assert(first.charge>0&&second.charge===0);
    const memory=first.seen;
    g.player.p=[20,0,13];g.updateFoes(.01);
    assert.equal(first.charge,0);assert.equal(first.mode,'investigate');assert.equal(first.seen,memory);
    g.player.p=[0,0,80];g.updateFoes(.01);assert(!first.alert&&!first.target);
    g=create();
    let a=fighter(SHUTTLE);g.enemies=[a];a.cool=0;
    frames(g,150);assert.equal(g.player.hp,84);assert.equal(a.mode,'recover');
    const before=a.hp;g.strike(a,10,0);assert.equal(before-a.hp,13);
    g=create();a=fighter(SHUTTLE);g.enemies=[a];a.cool=0;
    frames(g,10);g.player.p=[5,.04,14];frames(g,146);assert.equal(g.player.hp,100);
    a.pos=[12,3,13];a.dash={dir:X,left:20};g.dashStep(a,.33);
    assert(!a.dash&&a.pos[0]<13.11);assert.equal(g.player.hp,100);
    g=create();a=fighter(LANTERN);
    const partner=fighter(2,[3,3,2]);partner.hp-=52;partner.cool=10;
    g.enemies=[a,partner];a.cool=0;frames(g,3);assert.equal(a.ally,partner);
    frames(g,99);assert(partner.hp>partner.max-52&&partner.hp<=partner.max);
    a.cool=a.recover=g.nextWindup=0;g.windUp(a,g.eye);partner.hp=0;
    frames(g,98);assert.equal(partner.hp,0);
    for(const dodge of ['stay','leave','carve']){
        g=create();a=fighter(SCRIBE);g.enemies=[a];a.cool=0;frames(g,2);
        assert(a.marks?.length===1);
        if(dodge==='leave')g.player.p=[5,.04,14];
        if(dodge==='carve')W.carve(...a.marks[0].p,2.5);
        frames(g,132);assert.equal(g.player.hp,dodge==='stay'?86:100);
    }
    console.log('Sight, memory, spacing, pier navigation, dash, repair and delayed marks passed.');
    function approach(g){
        g.player.p=[0,.04,10.1];g.player.pitch=0;g.player.yaw=0;
        frames(g,2);assert.equal(g.near?.kind,'bell');g.press('KeyE');g.release('KeyE');
    }
    g=create();g.opts.peace=true;approach(g);assert(!g.boss);
    const guard=g.enemies.find(e=>e.id==='0,0,0:watch');
    guard.hp=41;
    g.opts.peace=false;approach(g);
    assert(g.boss&&!g.near);const boss=g.boss;
    assert.equal(g.bellGuard,guard);assert(!g.enemies.includes(guard));
    frames(g,170);assert(boss.pos[1]>4.7);assert.equal(boss.move,'fan');
    frames(g,111);assert.equal(g.shots.filter(s=>s.boss).length,7);
    frames(g,107);assert(abs(boss.pos[0])>2);assert.equal(boss.move,'sweep');
    frames(g,256);assert.equal(g.player.hp,67);
    frames(g,108);assert.equal(boss.move,'toll');assert.equal(boss.marks.length,1);
    frames(g,150);assert.equal(g.player.hp,44);
    assert.equal(boss.move,'rest');
    g.strike(boss,20,0);assert.equal(boss.max-boss.hp,29);
    g.strike(boss,boss.hp-boss.max*.48,0);frames(g,1);
    assert.equal(boss.move,'split');assert.equal(boss.act,2);assert(!boss.marks);
    g.player.hp=100;frames(g,170);assert.equal(boss.move,'tide');
    frames(g,450);assert.equal(g.player.hp,64);
    frames(g,107);assert.equal(boss.move,'toll');assert.equal(boss.marks.length,3);
    g.repopulate(true);assert.equal(g.boss,boss);assert.equal(g.enemies.filter(x=>x.kind===KEEPER).length,1);
    assert(!g.enemies.some(x=>x.id===guard.id));
    g.strike(boss,9999,0);assert(!g.boss&&g.fallen&&!boss.marks);
    frames(g,133);assert.equal(g.enemies.filter(x=>x.id===guard.id).length,1);assert.equal(guard.hp,41);
    const saved=loadStore(SAVE_KEY);assert(checkSave(saved)&&saved.slain.includes(KEEPER_ID));
    assert.equal(saved.gear.length,2);
    const xp=saved.xp,rank=saved.rank;
    g=create(saved);assert(!g.boss);approach(g);assert(g.boss);
    g.strike(g.boss,9999,0);
    assert.equal(g.s.gear.length,2);assert.equal(g.s.xp,xp);assert.equal(g.s.rank,rank);
    for(const end of ['recall','peace','leash','death','cross']){
        g=create();approach(g);frames(g,280);
        if(end==='recall')g.recall();
        if(end==='death')g.hitPlayer(999);
        if(end==='peace')g.opts.peace=true;
        if(end==='leash')g.player.p=[0,0,67];
        if(end==='cross')g.crossWorld();
        frames(g,1);
        assert(!g.boss&&!g.fallen&&!g.shots.some(s=>s.boss),end);
        assert(!g.slain.has(KEEPER_ID)&&!g.enemies.some(x=>x.kind===KEEPER),end);
    }
    g=create();approach(g);
    const skip=g.boss;
    g.startMove(skip,'sweep',plus(g.player.p,Y,1));
    g.player.p[1]=1.38;
    for(let i=0;i<256;i++)g.updateFoes(1/90);
    assert.equal(g.player.hp,100);
    console.log('Boss entry, motion, four attacks, evasion, phase change, retreat, rewards, reload and rematch passed.');

    const renderer={world:new Batch(),props:new Batch(),sparks:new Dots(),light(){}};
    function validate(){
        for(const b of [renderer.world,renderer.props]){
            assert.equal(b.o,O);assert.equal(b.rot,ID);assert.equal(b.scale,1);
            for(let j=0;j<b.n*12;j+=12){
                const v=b.buf.subarray(j,j+12);
                assert(v.every(Number.isFinite)&&min(...v.slice(4,7))>0);
                assert(v[3]>=0&&v[3]<PALETTE.length);
                if(b===renderer.world)assert(v[7]>0&&v[7]<2);
                near(hypot(...v.slice(8,12)),1,.0001);
            }
            b.reset();
        }
        renderer.sparks.n=0;
    }
    for(const move of Object.keys(CLOCK_MOVES)){
        g.startMove(skip,move,plus(g.player.p,Y,1));
        for(const f of [0,.35,.99,1.24]){
            skip.clock=CLOCK_MOVES[move].time*f;
            drawFoe(renderer,skip,g.eye,2,false);assert(renderer.props.n>100);validate();
        }
    }
    for(let kind=0;kind<=KEEPER;kind++){
        a=kind===KEEPER?skip:fighter(kind);
        let last=0;
        for(const range of [140,23,9]){
            const eye=plus(a.pos,Z,range*a.radius);
            drawDistrict(renderer.world,a,eye,.61,range>69);
            const count=renderer.world.n;
            assert(count>last&&count<=(kind===KEEPER?7400:3500));
            last=count;validate();
            if(kind===KEEPER)g.startMove(a,'fan',eye);
            else{g.windUp(a,eye);a.charge*=.41}
            drawFoe(renderer,a,eye,.87,range>69);validate();
        }
        if(kind!==KEEPER){
            const wreck={actor:a,eye:g.eye,time:2.1,age:.14};
            drawWreckage(renderer.world,wreck);assert(wreck.shards.length>=3);validate();
            wreck.age=.951;drawWreckage(renderer.world,wreck);assert.equal(renderer.world.n,0);
        }
    }
    assert.equal(districtRigs.size,24);
    for(const kind of [2,3,SCRIBE])for(const f of [0,.4,.84,1]){
        const a=fighter(kind),eye=add(a.pos,[4,-2,21]);
        a.target=eye;a.charge=ENEMIES[kind].wind*(1-f);
        const pose=districtPose(a,eye,.97);
        for(const s of [-1,1]){
            const {p,q,pin}=districtHinge(kind,s,pose);
            const center=plus(a.pos,rotate(pose.rotation,add(p,rotate(q,pin))),a.radius);
            const forward=rotate(pose.rotation,Z);
            const from=plus(center,forward,15);
            assert(foeHit(from,mul(forward,-1),a,0,.97,eye)<15);
        }
    }
    for(const act of [1,2])for(const angle of [-2.1,0,.73]){
        skip.act=act;skip.face=rotate(ax(Y,angle),Z);
        skip.move=act===1?'wake':'split';skip.clock=1.34;
        for(const s of [-1,1]){
            const p=plus(skip.pos,rotate(ax(Y,angle),keeperWing(skip,s).dial),skip.radius);
            near(foeHit(plus(p,skip.face,-12),skip.face,skip),12-.785*skip.radius);
        }
        const gap=plus(skip.pos,rotate(ax(Y,angle),X),skip.radius*1.36);
        assert(!isFinite(foeHit(plus(gap,skip.face,-12),skip.face,skip)));
    }
    console.log('Articulated models, telegraphs and joint transforms passed.');

    // Entire encounter from the original spawn with the starting relic.
    // No teleport, health override or direct strike in this run.
    const save=freshSave();save.luck=371;
    g=new CityGame(save,{...DEFAULT_OPTS},{},()=>{});
    const tap=code=>{g.press(code);g.release(code)};
    g.press('KeyW');g.press('ShiftLeft');
    while(g.player.p[2]>10.5&&g.t<9)frames(g,1);
    g.release('KeyW');g.release('ShiftLeft');frames(g,21);
    assert.equal(g.near?.kind,'bell');tap('KeyE');
    assert(g.boss);g.fire=true;
    const moves=new Set();
    for(let i=0;i<3800&&g.boss&&!g.travel;i++){
        const b=g.boss,p=g.player,dir=norm(sub(b.pos,g.eye));
        p.yaw=atan2(dir[0],-dir[2]);p.pitch=Math.asin(dir[1]);moves.add(b.move);
        const t=b.clock-CLOCK_MOVES[b.move].time;
        if(p.ground&&(b.move==='toll'&&t>-.28||b.move==='sweep'&&t>.36&&t<.49||
            b.move==='tide'&&[0,1].some(i=>abs(waveRadius(t,i)-moving(sub(p.p,b.pivot))+5)<.12)))tap('Space');
        frames(g,1);
    }
    assert(!g.travel&&g.slain.has(KEEPER_ID)&&g.s.gear.length===2&&checkSave(g.state()));
    assert.deepEqual(moves,new Set(Object.keys(CLOCK_MOVES)));
    console.log('From spawn to first victory with the starting relic:',g.t.toFixed(2),'s');
}
new Function('fs','assert',lib+'\n('+check.toString()+')()')(fs,assert);
