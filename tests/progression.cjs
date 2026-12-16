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
    const endStates=[];
    for(const seed of [1709,0,840281,0xffffffff]){
        const start=freshSave(seed);start.luck=hash(seed+201);
        let g=newGame(start);frames(g,4);
        const allVoices=new Set(),districts=new Set();
        let events=[];
        const reload=()=>{
            g.store();
            const state=loadStore(SAVE_KEY);assert(checkSave(state),'Invalid save at '+g.cellId);
            let before=JSON.stringify(state);
            g=newGame(state);assert.equal(JSON.stringify(g.state()),before,'Unexpected state change after load');
            g.signal=(name,value)=>events.push({name,value});
        };
        g.signal=(name,value)=>events.push({name,value});
        // Skip long walks only. The game generates all collectibles. Use the
        // normal collision, focus, interaction, upgrades and reload paths.
        const approach=(pos,tag)=>{
            g.resetControls();
            g.player.v=[0,0,0];g.player.p=plus(pos,Y,.064);
            g.player.fallStart=pos[1];g.player.boost=0;
            W.stream(...pos,1);g.repopulate(true);frames(g,12);
            assert(g.player.ground,'No floor '+tag+' at '+fmt(pos));
            if(!tag)return;
            const item=g.items.find(a=>a.id===tag);assert(item,'Missing '+tag);
            angle(g,item.p);
            assert.equal(g.near?.id,tag,'Cannot focus on '+tag+' from '+fmt(g.eye));
            events=[];
            g.press('KeyE');g.release('KeyE');
            if(item.kind==='voice'){
                assert(events.some(e=>e.name==='voice'&&e.value===item.type));
                for(let reply of [0,1]){
                    g.answer(item.type,reply);
                    assert(g.has(item.type,reply));
                    g.carry(item.type);assert.equal(g.s.memory,-1);g.carry(item.type);
                    assert(g.has(item.type,reply));
                }
                allVoices.add(item.type);
            }else if(item.kind==='lore'){
                assert(events.some(e=>e.name==='record'&&g.s.notes.includes(e.value.note)));
            }else if(item.kind==='weapon')assert(g.s.gear.includes(item.type));
            else assert(g.peaks.has(tag.split(':')[0]));
            assert(W.capacityErrors()===0);
        };
        let count=0;
        for(let x=0;x<260;x++){
            let cell=[x,0,0],id=idOf(...cell),origin=cellCenter(...cell);
            let info=W.cellInfo(...cell);
            const needVoice=(info&8)&&!allVoices.has(x===0?0:hash((W.cellKey(...cell)>>>0)^0x3312)%6);
            if(g.s.gear.length===24&&g.s.notes.length===18&&!needVoice&&districts.has(areaAt(cell))){
                if(allVoices.size===6&&districts.size===7)break;
                continue;
            }
            districts.add(areaAt(cell));count++;
            approach(add(origin,[0,0,14]));assert(g.visited.has(id));
            if(g.s.notes.length<18){
                approach(add(origin,[-6,0,10.85]),id+':note');
                approach(add(origin,[32.4,0,-.4]),id+':east');
            }
            if(g.s.gear.length<24){
                approach(add(origin,[7.42,0,-8.25]),id+':square');
                const before=g.s.gear.length;
                approach(plus(summitOf(cell),Z,2.25),id+':peak');
                assert.equal(g.s.gear.length,Math.min(24,before+1));
            }
            if(needVoice)approach(add(origin,[81,22,79]),id+':voice');
            while(g.s.points>0){let sk=g.s.skills.indexOf(Math.min(...g.s.skills));g.upgrade(sk)}
            if(count%3===0)reload();
        }
        g.s.intro=true;reload();
        assert.equal(g.s.gear.length,24);assert.equal(g.s.notes.length,18);
        assert.equal(new Set(g.s.notes).size,LORE.length);
        assert.equal(g.s.memory>=0,true);assert(g.s.answers.every(n=>n>=0));
        assert.equal(allVoices.size,6);assert.equal(districts.size,7);
        assert(g.s.skills.every(i=>i>0));assert.equal(g.s.kills,0);
        console.log('Seed',seed,'plazas',count,'rank',g.s.rank,'items',g.s.gear.length,'notes',g.s.notes.length,'voices',allVoices.size,'tiers',g.s.skills);
        const state=g.state();endStates.push(state);
        for(const batch of [{notes:[1,1]},{gear:[0,0],active:0},{drops:[null]},{rank:1.5},{points:48},{health:-1},{energy:401},{seed:-1},{luck:1e11},{visited:['0,0,999999']},{levelled:'x'},{intro:1},{scars:'broken!'},{scars:'YWJjZA=='},{sheets:[{}]},{sheets:['x'.repeat(1500000)]}]){
            assert(!checkSave({...state,...batch}),'Unexpectedly accepted '+Object.keys(batch)[0]);
        }
    }
    assert.notDeepEqual(endStates[0].gear,endStates[1].gear);
    fs.writeFileSync('build/collected.json',JSON.stringify(endStates[0]));
    console.log('All collectibles, 12 conversation choices, four abilities, peaceful progression and invalid save checks passed.');

};
new Function('fs','assert',lib+'\n('+test.toString()+')()')(fs,assert);