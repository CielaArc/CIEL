// All checks use the live controller and Wasm world without a browser profile.
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=['common','render','content','models','game','combat','bestiary','monuments','pelagic','slime','tower','basilica','canticle']
    .map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
function check(){
    globalThis.localStorage={data:{},setItem(k,v){this.data[k]=v},getItem(k){return this.data[k]}};
    globalThis.innerWidth=1440;globalThis.innerHeight=810;
    loadWorld(fs.readFileSync('build/world.wasm').toString('base64'));
    const count=[0,0,0,0];
    for(let seed=0;seed<10000;seed++)for(let f=1;f<=8;f++)count[towerSeason(seed,f)]++;
    for(const [i,n] of count.entries())assert(abs(n/80000-[.6,.1,.1,.2][i])<.008);
    console.log('80,000 seeded halls',count);
    for(let n=0;n<1500;n++)for(const f of [2,5,7]){
        const a=new Canticle(f,n);
        assert.deepEqual(a,new Canticle(f,n));
        assert.notDeepEqual(a.tiles,a.route);
        for(let i=0;i<(f===7?3:2);i++){
            assert.equal(new Set(a.sequence).size,a.sequence.length);
            if(i===2){
                assert.equal(a.teeth.length,5);
                for(let k=0;k<5;k++){
                    const [p,h]=a.locks[k];
                    let turn=p+1;
                    for(let j=0;j<=h;j++)turn=turn===9?1:turn+1;
                    assert.equal(turn,a.sequence[k]+1);
                }
            }
            assert.equal(a.input('Seal'),'fail');
            for(const j of a.sequence)a.input(String(1+a.tiles.indexOf(j)));
            assert.equal(a.input('Seal'),i===(f===7?2:1)?'solve':'pass');
        }
    }
    console.log('4,500 manuscripts, three-canticle dial and retries passed');
    const start=(level,seed=1709)=>new Ascent({...newAscent(seed),level,boons:[0,1,2,3,4,5,6].slice(0,level-1)},
        {...DEFAULT_OPTS,motion:false},{},()=>{});
    let g=start(1);
    const step=(n=1)=>{for(let i=0;i<n;i++)g.tick(1/90)};
    assert(W.ray(0,1.6,0,1,0,0,220,0)>0);
    assert(W.ray(0,1.55,g.exit[2],0,0,-1,12,0)>4);
    assert(W.ray(0,1,176,0,-1,0,3,0)>0&&W.ray(0,1,181,0,-1,0,3,0)<0);
    for(let kind=0;kind<=KEEPER;kind++){
        const a=makeFoe('fluid',kind,[0,11,8],.64);
        if(kind===KEEPER)Object.assign(a,{face:Z,move:'split',act:2,clock:1.24});
        settleGel(a,0);
        assert(a.sole&&abs(a.sole.y)<.002);
        for(const time of [1,3,5,8]){
            const pose=gelPose(a,g.eye,time),q=pose.rotation;
            const up=rotate([-q[0],-q[1],-q[2],q[3]],Y);
            let minY=Infinity;
            for(const mass of GEL_MASSES[kind]){
                const c=gelCenter(pose,mass);
                const low=dot(up,c)-hypot(...up.map((v,i)=>mass[i+3]*v*pose.scale[i]));
                const pos=plus(plus(a.pos,Y,a.radius*pose.anchor),rotate(q,c),a.radius);
                assert.equal(foeHit(pos,Z,a,0,time,g.eye,GEL_FORM),0);
                minY=min(minY,a.pos[1]+a.radius*(pose.anchor+low));
            }
            assert(minY<=0&&minY>=-a.radius*.21,'unseated gel '+kind);
        }
    }
    console.log('Eight supported shapes, contact and targeting passed');
    const choir=g.living.find(a=>a.order==='choir'),ward=g.living[0];
    g.timer.grace=0;choir.cool=0;g.chant(choir,.2,g.eye,false);
    assert(choir.ringing>0&&choir.aegis===ward&&choir.marks);
    const before=ward.hp;g.strike(ward,30,0);assert(before-ward.hp<7);
    g.strike(choir,8,0);assert(!choir.aegis&&!choir.ringing&&!choir.marks&&choir.stagger>0);
    g=start(6);
    const monk=g.living.find(a=>a.order==='vesper');
    g.enemies=[monk];monk.cool=0;g.timer.grace=0;step(171);
    assert.equal(g.rings.length,1);
    g.player.invulnerable=0;g.player.hp=67;
    while(g.rings.length&&!g.rings[0].hit){
        if(moving(sub(g.rings[0].p,g.player.p))-g.rings[0].r<6.3)g.press('Space');
        step();
    }
    assert(monk.stagger>0&&g.player.hp===73);
    console.log('Channel, shield, break, bell jump and recovery passed');
    for(const weapon of [1,2]){
        g=start(1);const b=BLADES[weapon],z=g.player.p[2];
        const a=makeFoe('near',0,[0,2,z-3],1,80),away=makeFoe('away',0,[0,2,z+4],1,80);
        g.enemies=[a,away];g.press(weapon===1?'KeyZ':'KeyC');
        step(25);assert.equal(g.blade,weapon);
        g.beginFire();step(3);g.fire=false;assert.equal(a.hp,a.max);
        step(80);assert.equal(a.hp,a.max-b.damage[0]);assert.equal(away.hp,away.max);
        g.player.hp=49;g.player.invulnerable=0;
        g.player.yaw=atan2(a.pos[0],z-a.pos[2]);
        g.shots=[{enemy:true,p:[0,1,z-1],speed:0,dist:0,dir:X,age:0,damage:6,body:.05}];
        g.press('KeyQ');assert.equal(g.player.en,100-b.cost);step(60);
        assert(g.timer.echo>0);
        if(weapon===1)assert(g.player.hp>=61&&g.player.invulnerable>0);
        else assert(away.hp<away.max&&!g.shots.length);
        g.store();assert.equal(towerRecord().run.blade,weapon);
        g.equip(0);assert.equal(g.blade,0);assert(!g.swing);
        const mesh=bladeMesh(weapon===2);
        assert(mesh.data.every(Number.isFinite)&&mesh.indices.every(i=>i<mesh.data.length/6));
    }
    console.log('Melee wind-up, coverage, abilities, energy, cooldown, saving and meshes passed');
    g=start(1);g.press('KeyC');step(24);g.beginFire();step(8);g.press('KeyQ');
    assert(g.pendingSkill);step(62);assert(g.swing?.skill&&g.timer.echo>0);
    g.release('KeyQ');g.wield(1);assert(!g.swing&&!g.pendingSkill);
}
new Function('fs','assert',source+'\n('+check.toString()+')()')(fs,assert);
