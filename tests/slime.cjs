// Exercise the procedural surfaces and the gameplay hit volumes without WebGL.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=['common','render','content','models','game','combat','bestiary','monuments','slime']
    .map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n');
function check(){
    const eye=[17,2,19];
    let hits=0,poses=0,gaps=0;
    for(let i=0;i<=KEEPER;i++){
        const lod=[];
        for(let detail=0;detail<3;detail++){
            const {data,indices}=gelMesh(i,detail);
            assert(data instanceof Float32Array&&indices instanceof Uint32Array);
            assert.equal(data.length%6,0);
            assert.equal(indices.length%3,0);
            assert(data.every(Number.isFinite));
            for(let j=0;j<data.length;j+=6){
                assert(hypot(data[j],data[j+1],data[j+2])<=GEL_BOUNDS[i],'escaped capture volume '+i);
                assert(abs(hypot(data[j+3],data[j+4],data[j+5])-1)<.0001);
            }
            assert(indices.every(n=>n<data.length/6));
            assert(indices.length/3>(lod.at(-1)||0));
            lod.push(indices.length/3);
        }
        console.log(foeName(i,GEL_FORM),lod.join(' / '),'triangles');
        const a=makeFoe('sample',i,[4,6,-8],.31);
        a.seen=eye;a.face=norm([.41,0,.91]);a.side=-1;a.previous='sweep';
        const remains=new Batch(144);
        function verify(time){
            const m=gelPose(a,eye,time),v=rotate(m.rotation,Z);
            assert(Object.values(m).flat().every(Number.isFinite));
            assert(m.scale.every(s=>s>0)&&abs(m.scale.reduce((n,s)=>n*s,1)-1)<1e-6);
            remains.reset();entombed(remains,a,m,0);
            assert(remains.n>=10&&remains.n<=288,'inclusion budget '+[i,remains.n]);
            assert(remains.buf.subarray(0,remains.n*12).every(Number.isFinite));
            assert.equal(remains.scale,1);
            const origin=r=>plus(a.pos,rotate(m.rotation,gelCenter(m,r)),a.radius);
            const shoot=r=>foeHit(plus(origin(r),v,30),mul(v,-1),a,0,time,eye,GEL_FORM);
            for(const r of GEL_MASSES[i]){
                const h=shoot(r);
                assert(h>=0&&h<30,'missed lobe at '+[i,time,...r]);
                assert.equal(foeHit(origin(r),v,a,0,time,eye,GEL_FORM),0);
                hits++;
            }
            if(i===SCRIBE){
                assert.equal(shoot([1.46,.018,.06]),Infinity,'blocked aperture');
                gaps++;
            }
            poses++;
        }
        for(const f of [0,.3,.65,1]){
            if(i===KEEPER){
                for(const [move,m] of Object.entries(CLOCK_MOVES)){
                    a.move=move;a.act=['split','tide','rest'].includes(move)?2:1;
                    a.clock=(m.time+(m.active||0))*f;
                    verify(4+a.clock);
                }
            }else{
                for(const state of ['patrol','windup','release','recover']){
                    a.charge=state==='windup'?max(.00001,ENEMIES[i].wind*(1-f)):0;
                    a.flips=+(state==='release'||state==='recover');
                    a.dash=i===SHUTTLE&&state==='release'?{dir:a.face}:null;
                    a.recover=state==='recover'?.55*(1-f):0;
                    a.flash=state==='recover'?.105*(1-f):0;
                    verify(3+f*PI);
                }
            }
        }
    }
    console.log(poses,'poses,',hits,'lobe hits and',gaps,'clear apertures passed.');
}
new Function('assert',src+'\n('+check.toString()+')()')(assert);
