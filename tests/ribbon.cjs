// Test a full double cover, real input at both terminals, and the cut mesh.
const fs=require('fs'),assert=require('node:assert/strict');
const lib=['common','render','content','models','game','combat'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
const test=()=>{
    globalThis.innerWidth=1600;globalThis.innerHeight=900;
    globalThis.localStorage={data:{},setItem(k,v){this.data[k]=v},getItem(k){return this.data[k]}};
    loadWorld(fs.readFileSync('build/world.wasm').toString('base64'));
    let g;
    const events=[],log=(name,p)=>events.push([name,p]);
    const game=s=>new CityGame(s,{...DEFAULT_OPTS,peace:true},{},log);
    const advance=t=>{for(let n=0;n<round(t*90);n++)g.tick(1/90)};
    const press=k=>{g.press(k);g.release(k)};
    function start(upper){
        const s=freshSave(1709,true),c=[-2,+upper,1];
        s.wharf=c;s.pos=s.shorePos=pierOf(c);s.up=upper?-1:1;
        g=game(s);advance(.52);assert.equal(g.area,16);
        assert(g.harbors.has(idOf(...c)));assert(g.player.ground);
        g.press('KeyW');advance(6.7);g.release('KeyW');advance(.41);
        console.log('Terminal',g.player.p,g.near?.kind);
        assert.equal(g.near?.kind,'belt');assert(g.present(g.near));
        press('KeyE');advance(2.16);
        assert(g.ribbon);assert(g.player.ground);
        assert.equal(g.near?.kind,'belt');assert.equal(g.near.cell[1],+upper);
        assert.equal(g.up,upper?-1:1);
        assert(len(g.player.v)<.001);
    }
    function runTo(theta){
        g.press('KeyW');g.press('ShiftLeft');
        let delta=mod(theta-g.ribbon.a,2*TAU),count=0;
        while(delta>.011){
            const q=g.camera();
            for(let d of [q.f,q.u,q.r])assert(abs(len(d)-1)<1.e-5);
            assert(abs(dot(q.f,q.r))<.0001);
            assert(dot(q.f,g.dir)>.9998);
            assert(g.player.ground,'Lost surface '+g.ribbon?.a);
            const a=g.ribbon.a;
            advance(1/90);
            assert(++count<11500);
            delta-=mod(g.ribbon.a-a,2*TAU);
        }
        g.release('KeyW');g.release('ShiftLeft');advance(.64);
        assert(abs(mod(g.ribbon.a-theta+TAU,2*TAU)-TAU)<.016);
        assert(g.player.ground);assert.equal(W.capacityErrors(),0);
        console.log('Angle, up, item',round(g.ribbon.a/DEG),g.camera().u.map(v=>v.toFixed(3)),g.near?.kind,g.near?.type);
    }
    start(false);
    const first=g.player.p.slice();
    runTo(.5*PI);
    press('Space');advance(.25);assert(!g.player.ground&&g.ribbon.height>1.6);advance(1);assert(g.player.ground);
    g.press('KeyD');advance(.29);g.release('KeyD');advance(.64);assert(g.ribbon.offset>1.63);
    const s=structuredClone(g.state());assert(checkSave(s));
    const savedPos=g.player.p.slice(),look=g.dir.slice();
    const forged=structuredClone(s);forged.arc.offset=29;assert(!checkSave(forged));
    g=game(s);advance(.32);assert(g.ribbon);assert(dist(g.player.p,savedPos)<.01);assert(dot(look,g.dir)>.99999);
    press('KeyT');advance(2.01);assert(!g.ribbon&&!g.sea);
    const other=structuredClone(g.state());assert(checkSave(other));assert(other.arc);
    g=game(other);advance(.35);press('KeyT');advance(2.1);assert(g.ribbon&&g.sea);assert(dist(g.player.p,savedPos)<.03);
    g.press('KeyA');advance(.29);g.release('KeyA');advance(.64);assert(abs(g.ribbon.offset)<.12);
    runTo(PI);assert.equal(g.near?.type,10);assert.equal(g.near.kind,'dream');
    press('KeyE');assert(g.flags.has('dream10'));assert(events.some(([n,i])=>n==='dream'&&i===10));
    runTo(TAU);assert(g.camera().u[1]<-.995);assert.equal(g.up,-1);
    assert(dist(first,g.player.p)<1.68);assert(g.player.p[1]<first[1]-.93);
    assert.equal(g.near.kind,'belt');assert.equal(g.near.cell[1],1);
    runTo(3*PI);assert.equal(g.near?.kind,'weapon');press('KeyE');assert.equal(g.s.gear.length,2);
    runTo(TAU*2);assert(dist(first,g.player.p)<.84);assert.equal(g.up,1);
    assert.equal(g.near.cell[1],0);press('KeyE');advance(2.25);
    assert(!g.ribbon);assert.equal(g.up,1);assert.deepEqual(g.s.wharf,[-2,0,1]);
    start(true);runTo(3*PI);runTo(2*TAU);
    press('KeyE');advance(2.2);assert(!g.ribbon);assert.deepEqual(g.s.wharf,[-2,0,1]);
    start(false);runTo(PI*.75);
    const before=structuredClone(g.state());
    assert(W.carve(...g.player.p,2.82)>0);advance(.43);
    assert(!g.ribbon);assert(!g.player.ground);
    console.log('Cut underfoot',g.player.p);
    g=game(before);advance(.25);assert(g.ribbon);
    press('KeyG');assert(!g.ribbon);assert(g.up<0);advance(.22);
    g=game(before);advance(.25);g.startTether();assert(!g.ribbon);
    g=game(before);advance(.25);g.press('KeyR');advance(3.1);
    assert(!g.ribbon);assert.equal(g.up,1);assert(g.player.ground);
    assert(checkSave(g.state()));
    console.log('Two laps, both portals, translated gravity, dream, pickup, severance, tether and restore passed.');
};
new Function('fs','assert',lib+'\n('+test.toString()+')()')(fs,assert);
