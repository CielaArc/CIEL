const fs=require('fs'),assert=require('node:assert/strict');
const lib=['common','render','content','models','game','combat'].map(name=>fs.readFileSync('src/'+name+'.js','utf8')).join('\n');
const inspect=()=>{
    loadWorld(fs.readFileSync('build/world.wasm').toString('base64'));
    let g=new CityGame(freshSave(1709),{...DEFAULT_OPTS},{climate:structuredClone(CLIMATES[0])},()=>{});
    let examples={},problems={},totals={},examined=new Set(),clearance=0;
    for(let y of [0,-1,1])for(let z=-3;z<=3;z+=2)for(let x=-3;x<4;x+=2){
        const origin=cellCenter(x,y,z);
        g.player.p=origin;W.stream(...origin,1);g.repopulate(true);
        for(let a of [...g.items,...g.enemies]){
            let o=a.p||a.pos,tag=a.id.split(':')[1],uid=(a.pos?'foe:':'item:')+a.id;
            if(examined.has(uid)||dist(o,origin)>205)continue;
            examined.add(uid);
            if(a.pos)tag='enemy-'+tag;
            if(a.kind==='lift')o=plus(o,Y,1.41);
            totals[tag]=(totals[tag]||0)+1;
            let hit=ray(o,Y,.11,a.pos?ENEMIES[a.kind].core:.07);
            if(hit){
                if(!examples[tag])examples[tag]=[];
                if(examples[tag].length<4)examples[tag].push([a.id,areaAt(xyzOf(a.id.split(':')[0])),hit.mat]);
                problems[tag]=(problems[tag]||0)+1;
            }
        }
        const info=W.cellInfo(x,y,z);
        if(info&1){
            const h=ray(plus(origin,Y,1.63),[0,0,1],20,.27);
            const q=ray(plus(origin,Y,1.63),[0,0,-1],20,.27);
            if(h||q){clearance++;console.log('Blocked',x,y,z,info>>4,h,q)}
        }
    }
    console.log(JSON.stringify({problems,examples,totals,clearance},null,2));
    assert.equal(clearance,0);assert.deepEqual(problems,{});
    for(const kind of ['peak','lift','voice','archive','east','note','square'])assert(totals[kind]>0,kind);
};
new Function('fs','assert',lib+'\n('+inspect.toString()+')()')(fs,assert);
