// Follow the printed route continuously from a fresh arrival. No teleports or edits to the player position.
const fs=require('node:fs'),assert=require('node:assert/strict');
const lib=['common','render','content','models','game','combat'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
const test=()=>{
    globalThis.innerWidth=1600;globalThis.innerHeight=900;
    globalThis.localStorage={setItem(){},getItem(){}};
    loadWorld(fs.readFileSync('build/world.wasm').toString('base64'));
    function explore(seed,quality,run,route){
        const g=new CityGame(freshSave(seed,true),{...DEFAULT_OPTS,quality,peace:true},{},()=>{});
        const p=g.player;
        const elapsed=n=>{for(let i=0;i<n;i++)g.tick(1/90)};
        const walk=(x,z,limit=1.36,approach=run)=>{
            const from=p.p,t0=g.t;
            const distance=()=>hypot(x-p.p[0],z-p.p[2]);
            const duration=distance()*.23+1.6;
            g.press('KeyW');if(approach)g.press('ShiftLeft');
            for(let step=0;step<duration*90;step++){
                if(distance()<(approach ? .71 : .48))break;
                p.yaw=atan2(x-p.p[0],p.p[2]-z);
                g.tick(1/90);
            }
            g.release('KeyW');g.release('ShiftLeft');p.yaw=0;elapsed(47);
            const route=JSON.stringify({seed,quality,run,from,to:[x,z],at:p.p,time:+(g.t-t0).toFixed(2)});
            if(process.env.DEBUG)console.log(route);
            assert(distance()<limit&&p.ground,route);
            assert.equal(W.capacityErrors(),0);
        };
        const dream=n=>{
            g.press('KeyE');g.release('KeyE');elapsed(61);
            assert(g.flags.has('dream'+n),'dream '+n+' at '+p.p);
        };
        elapsed(32);
        route({g,p,walk,dream,elapsed});
        assert(checkSave(structuredClone(g.state())));
        assert.equal(W.capacityErrors(),0);
        return g.t;
    }
    const trips={
        forest({g,p,walk,dream,elapsed}){
            walk(0,160.05);walk(324,160.05);
            assert(g.harbors.has('1,0,0'));
            walk(324,74);walk(372,74);
            walk(372,40);dream(1);
            walk(372,6);walk(324,6);walk(324,0);dream(2);
            walk(324,-40);p.pitch=-.042;elapsed(10);
            g.beginFire();g.fire=false;elapsed(30);
            walk(324,-66,1.2,false);dream(7);
            assert(g.inHouse&&g.wakeAge>0);
        },
        crown({g,walk,dream}){
            walk(0,-162);assert(g.harbors.has('0,0,-1'));
            walk(0,-186);walk(10,-186);walk(10,-248);walk(0,-248);
            dream(8);
        },
        wreck({g,walk,dream}){
            walk(0,486);assert(g.harbors.has('0,0,1'));
            walk(0,391);walk(-24,391);walk(-24,336);dream(9);
        },
        chalice({g,walk}){
            walk(0,160.05);walk(-324,160.05);
            assert(g.harbors.has('-1,0,0'));
        },
        tenement({g,walk}){
            walk(0,486);walk(0,484.05);walk(324,484.05);
            assert(g.harbors.has('1,0,1'));
        },
        seaFire({g,walk,dream}){
            walk(31,123);assert(g.onWater);dream(0);
        },
        belt({g,walk,elapsed}){
            walk(0,486);walk(0,484.05);walk(-648,484.05);walk(-648,441.6,1.79,false);
            assert(g.harbors.has('-2,0,1'));assert.equal(g.near?.kind,'belt');
            g.press('KeyE');g.release('KeyE');elapsed(219);assert(g.ribbon);
        }
    };
    for(const [key,route] of Object.entries(trips)){
        let times=[];
        for(const quality of [2,1,0])for(const run of [true,false]){
            times.push(explore(1709,quality,run,route).toFixed(1));
        }
        console.log('PASS',key,times.join(' / '));
    }
};
new Function('fs','assert',lib+'\n('+test.toString()+')()')(fs,assert);
