// Runs the real Wasm and gameplay model without the renderer or browser.
const fs=require('fs'),assert=require('node:assert/strict');
const lib=['common','render','content','models','game','combat'].map(name=>fs.readFileSync('src/'+name+'.js','utf8')).join('\n');
const simulate=()=>{
    globalThis.innerWidth=1600;globalThis.innerHeight=900;
    globalThis.localStorage={data:{},setItem(key,s){this.data[key]=s},getItem(key){return this.data[key]}};
    loadWorld(fs.readFileSync('build/world.wasm').toString('base64'));
    const newGame=(opts={},s=freshSave())=>{
        s.luck=371;
        return new CityGame(s,{...DEFAULT_OPTS,...opts},{climate:structuredClone(CLIMATES[0])},()=>{});
    };
    const frames=(g,n)=>{for(let k=0;k<n;k++)g.tick(1/90)};
    const near=(a,b,tol)=>assert.ok(Math.abs(a-b)<tol, a+' not within '+tol+' of '+b);
    let g=newGame({peace:true});
    console.log('World',W.blockCount(),'blocks,',g.items.length,'objects,',g.enemies.length,'sentinels.');
    assert(W.blockCount()>30000);assert.equal(W.capacityErrors(),0);
    frames(g,45);assert(g.player.ground);near(g.player.p[1],0,.05);
    g.press('KeyW');frames(g,46);g.release('KeyW');frames(g,10);
    console.log('Approach',g.player.p,g.near);
    assert.equal(g.near?.kind,'weapon');g.interact();assert.equal(g.s.gear.length,2);
    g.press('KeyW');frames(g,139);g.release('KeyW');frames(g,8);console.log('First memory',g.player.p,g.near);
    assert.equal(g.near?.kind,'lore');g.interact();assert(g.s.notes.length===1);
    g.press('KeyW');g.press('ShiftLeft');frames(g,360);g.release('KeyW');frames(g,6);
    console.log('Bridge',g.player.p,'visited',g.s.visited,g.s.points);
    assert(g.player.p[2]<17);assert(g.visited.has('0,0,0'));assert(g.s.points>0);
    g.upgrade(1);assert(g.power>1);
    g.store();const saved=loadStore(SAVE_KEY);assert(checkSave(saved));
    g=newGame({peace:true},saved);
    assert(g.s.gear.length===2);assert(g.s.notes.length===1);assert(g.power>1);
    g.press('Space');frames(g,21);g.release('Space');let y=g.player.p[1];
    assert(y>.85);g.press('Space');frames(g,25);g.release('Space');assert(g.player.p[1]>y+.5);frames(g,136);
    assert(g.player.ground);console.log('Double jump and landing OK.');
    g.press('Space');frames(g,65);
    assert(!g.player.ground&&g.motion.glide>.73,'arms open during descent');
    g.release('Space');frames(g,105);
    assert(g.player.ground&&g.motion.glide<.02,'arms settle on landing');
    g=newGame({peace:true});frames(g,2);
    const before=ray(g.eye,[0,-1,0]),origin=g.eye.slice();
    g.player.pitch=-1.54;frames(g,2);g.shock();frames(g,12);
    console.log('Shatter',W.damageCount(),'cuts at spawn',g.player.p,'next surface',ray(origin,[0,-1,0])?.t);
    assert(W.damageCount()>0);assert(g.player.p[1]<-.07);
    const after=ray(origin,[0,-1,0]);assert(!after||after.t>before.t+1);
    g.store();let save=loadStore(SAVE_KEY);assert(checkSave(save));assert(save.scars.length);
    let n=W.damageCount();g=newGame({peace:true},save);
    assert.equal(W.damageCount(),n);
    near(ray(origin,[0,-1,0])?.t??999,after?.t??999,.01);
    g.recall();frames(g,190);assert(g.player.ground);console.log('Recall after losing the spawn floor',g.player.p);
    g=newGame({peace:true});g.player.pitch=.388;frames(g,2);
    g.startTether();assert(g.player.tether);frames(g,93);
    console.log('Grapple',g.player.p,g.player.en);assert(g.player.p[1]>6&&g.player.p[2]<53);
    g.endTether();g.recall();frames(g,180);
    for(let i of [1,-1]){
        let next=g.nextFloor([0,0,0],i);
        g.jumpTo(next);frames(g,168);
        console.log('Fold',next,g.player.p,'settled',g.player.ground);
        assert.equal(g.cellId,idOf(...next));assert(g.player.ground);
    }
    g=newGame({peace:false});g.player.p=[0,0,19];frames(g,12);
    const a=g.enemies.find(a=>a.id==='0,0,0:watch');
    g.fire=true;
    for(let i=0;i<324&&a.hp>0;i++){
        const dir=norm(sub(a.pos,g.eye));g.player.yaw=atan2(dir[0],-dir[2]);g.player.pitch=Math.asin(dir[1]);frames(g,1);
    }
    assert(a.hp<=0);assert.equal(g.s.kills,1);assert(g.s.drops.length);
    g.fire=false;console.log('Sentinel defeated, random drop',g.s.drops[0].type);
    g=newGame({peace:false});g.player.p=[0,0,20];frames(g,600);
    console.log('Enemy attack',g.player.hp);assert(g.player.hp<100);
    g.player.hp=1;g.player.invulnerable=0;g.hitPlayer(10);frames(g,286);assert(g.s.revivals===1&&g.player.hp===100);
    for(let id=0;id<24;id++){
        g=newGame({peace:true});g.s.gear=RELICS.map((x,i)=>i);g.equip(id);
        g.player.pitch=-.265;g.fire=true;frames(g,155);g.fire=false;frames(g,41);
        assert(W.damageCount()>0,'No damage from '+relic(id).name);
        assert(Number.isFinite(g.player.p[0]));assert(g.state().scars.length);
    }
    console.log('All 24 relics break solids.');
    for(let n=0;n<16;n++){
        const seed=hash(n*178);
        g=newGame({quality:n%3,peace:true},freshSave(seed));frames(g,21);
        assert(g.player.ground&&W.capacityErrors()===0);
        g.jumpTo([n*3,0,n*2]);frames(g,155);
        assert(g.player.ground&&W.capacityErrors()===0);
        assert(checkSave(g.state()));
    }
    console.log('16 seeds and remote landings passed.');
};
new Function('fs','assert',lib+'\n('+simulate.toString()+')()')(fs,assert);
