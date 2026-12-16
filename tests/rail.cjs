// Traverse the harbour approaches with the actual game step and controls.
const fs=require('fs'),assert=require('node:assert/strict');
const lib=['common','render','content','models','game','combat'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
const test=()=>{
    globalThis.innerWidth=1600;globalThis.innerHeight=900;
    globalThis.localStorage={setItem(){},getItem(){}};
    loadWorld(fs.readFileSync('build/world.wasm').toString('base64'));
    let n=0,peakTime=0,peak=0;
    function route(c,steps,q,seed,run){
        const s=freshSave(seed,true);s.wharf=c;s.up=c[1]?-1:1;
        const sign=s.up;
        const [x,h,z]=steps[0];
        s.pos=s.shorePos=seaPoint(c,x,h+.067,z);
        const g=new CityGame(s,{...DEFAULT_OPTS,quality:q,peace:true},{},()=>{});
        g.store=()=>true;const p=g.player;
        for(let j=0;j<25;j++)g.tick(1/90);
        for(const [x,h,z,note] of steps.slice(1)){
            const target=seaPoint(c,x,h,z);g.press('KeyW');if(run)g.press('ShiftLeft');
            const from=p.p,t0=g.t;
            for(let i=0;i<4950;i++){
                let dx=target[0]-p.p[0],dz=target[2]-p.p[2];
                if(hypot(dx,dz)<(run?.71:.475))break;
                p.yaw=atan2(dx,-dz);g.tick(1/90);
                if(process.env.DEBUG&&i%315===0)console.log(i/90,p.p,p.v,p.ground);
            }
            g.release('KeyW');g.release('ShiftLeft');p.yaw=0;
            for(let i=0;i<59;i++)g.tick(1/90);
            const time=g.t-t0-.6556;
            if(process.env.DEBUG)console.log('Travelled',+time.toFixed(2),dist(from,p.p)/time,p.p);
            peakTime=max(peakTime,time);
            const at=JSON.stringify({seed,q,c,run,from,target,pos:p.p,time});
            assert(dist(p.p,target)<.729,at);assert(p.ground,at);
            if(note)assert.equal(g.near?.type,note,at);
            assert.equal(W.capacityErrors(),0);peak=max(peak,W.blockCount());
            n++;
        }
    }
    for(const seed of [1709,97163])for(const kind of [3,4]){
        W.start(seed,0,1,0,3456,0);
        let other;
        for(let i=0;i<100;i++){
            const cell=[round(sin(i*14)*6),1,round(cos(i)*5)];
            if(W.station(...cell)===kind){other=cell;break;}
        }
        assert(other);
        for(const c of [[0,0,kind===3?-1:1],other])for(const q of [2,1,0])for(const fast of [false,true]){
            const points=[[0,0,157],[0,0,34.6],[-1.6,0,34.6],[0,0,34.6],[0,0,-31.4],[1.63,0,-31.4],[0,0,-31.4],[0,0,-141]];
            if(kind===3){
                for(const side of [1,-1]){
                    route(c,[[0,0,154],[0,0,138],[side*10,0,138],[side*10,28,76],[0,28,76,8],
                        [side*21,28,76],[side*21,68,-21],[0,68,-21]],q,seed,fast);
                }
            }else route(c,[[0,0,152],[0,0,67],[-24,0,67],[-24,23,12,9]],q,seed,fast);
            if(!fast)route(c,points,q,seed,fast);
        }
    }
    console.log(n+' destinations, longest walk '+peakTime.toFixed(2)+'s, peak '+peak+' boxes.');
};
new Function('fs','assert',lib+'\n('+test.toString()+')()')(fs,assert);
