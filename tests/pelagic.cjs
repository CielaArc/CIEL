const fs=require('node:fs'),assert=require('node:assert/strict');
const src=['common','render','content','models','game','combat','bestiary','monuments','pelagic']
    .map(name=>fs.readFileSync('src/'+name+'.js','utf8')).join('\n');
function test(){
    const out=new Float32Array(384);
    const near=(a,b)=>assert(Math.abs(a-b)<.0001,a+' != '+b);
    let samples=0,bytes=0;
    for(let i=0;i<8;i++){
        const poses=i===KEEPER?Object.keys(CLOCK_MOVES):['patrol','wind','recover'];
        const a=makeFoe('check',i,[4,6,-8],.31);
        const eye=[17,2,19],face=norm([.41,0,.91]);
        const lod=[];
        for(let l=0;l<3;l++){
            const {data,indices,joints}=growMantle(i,l);
            const n=data.length/12;
            bytes+=data.byteLength+indices.byteLength;
            assert(data.every(Number.isFinite));
            assert(joints.length<=48);
            assert(indices.length%3===0&&indices.every(x=>x<n));
            for(let v=0;v<data.length;v+=12){
                near(Math.hypot(data[v+3],data[v+4],data[v+5]),1);
                assert(data[v+9]<joints.length);
            }
            if(l)assert(indices.length>lod[l-1]*3);
            lod.push(indices.length/3);
            for(const move of poses)for(const progress of [0,.39,.81,1]){
                if(i===KEEPER){
                    const spec=CLOCK_MOVES[move];
                    Object.assign(a,{face,move,act:['split','tide','rest'].includes(move)?2:1,
                        previous:'sweep',clock:progress*(spec.time+(spec.active||0))});
                }else{
                    a.charge=move==='wind'?max(.0001,ENEMIES[i].wind*(1-progress)):0;
                    a.recover=move==='recover'?1-progress:0;a.target=eye;
                }
                const now=progress*2.142;
                const pose=poseMantle(a,eye,now,0);
                out.fill(NaN);mantleUniforms(joints,pose,out);
                assert(out.subarray(0,8*joints.length).every(Number.isFinite));
                for(let p=0;p<joints.length*8;p+=8){
                    near(Math.hypot(...out.subarray(p+4,p+8)),1);
                    assert(out[p+3]>0);
                }
                const checkLens=(socket,r,q=ID,offset=O)=>{
                    const local=add(offset,rotate(q,plus(socket,Z,.612*r)));
                    const center=plus(a.pos,rotate(pose.rotation,local),a.radius);
                    for(const dir of [norm([1,.25,1]),Y,Z]){
                        const origin=plus(center,dir,24);
                        assert(foeHit(origin,mul(dir,-1),a,0,now,eye,REEF_FORM)<24);
                    }
                };
                checkLens(...REEF_LENSES[i]);
                if(i===KEEPER){
                    checkLens(REEF_BROW,.243);
                    for(const s of [-1,1]){
                        const {p,q}=keeperWing(a,s);
                        checkLens([s*2.522,.541,.029],.793,q,p);
                    }
                }
                if([2,3,6].includes(i))for(const s of [-1,1]){
                    const {p,q,pin,r}=districtHinge(i,s,pose);
                    checkLens(pin,r,q,p);
                }
                samples++;
            }
        }
        console.log(shoalName(i,{pelagic:true}),lod.join(' / '),'triangles');
    }
    console.log('Validated',samples,'poses across 24 meshes. Total geometry',(bytes/1048576).toFixed(2),'MiB');
}
new Function('assert',src+'\n('+test.toString()+')()')(assert);
