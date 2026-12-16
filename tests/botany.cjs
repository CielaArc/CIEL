// Run with node tests/botany.cjs [path/to/world.wasm].
// Exercise the actual renderer meshes against the engine's instance ranges.
const fs=require('node:fs'),assert=require('node:assert/strict');
const code=['common','botany'].map(file=>fs.readFileSync('src/'+file+'.js','utf8')).join('\n');
const {meshes,M}=new Function(code+'\nreturn {M,meshes:groveMeshes({cube:null,mesh:m=>m})}')();
const binary=fs.readFileSync(process.argv[2]||'build/world.wasm');
const w=new WebAssembly.Instance(new WebAssembly.Module(binary),{math:Math}).exports;
w.__wasm_call_ctors();
const seen=new Set();
const allowed=[[],[M.bark,M.stem],[M.bark],[M.flax],[M.flax],
    [M.flax,M.scarlet],[M.flax,M.scarlet],[M.stem],[M.stem],[M.leaf],
    [M.vine,M.fern,M.flower,M.redPetal],[M.stem],[M.flower,M.redPetal],[M.fern],
    ...Array.from({length:8},()=>[M.stem])];
assert.equal(meshes.length,allowed.length);
for(const {data,indices} of meshes.slice(1)){
    assert(data.every(Number.isFinite));
    assert.equal(data.length%9,0);
    assert.equal(indices.length%3,0);
    assert(indices.every(x=>x<data.length/9));
    for(let i=0;i<data.length;i+=9){
        const length=Math.hypot(...data.subarray(i+3,i+6));
        assert(length>.95&&length<1.05,'degenerate leaf or stem normal');
    }
}
const group=(count,eye,quality)=>new Int32Array(w.memory.buffer,w.plantGroups(count,...eye,quality),meshes.length);
assert(group(0,[0,0,0],0).every(v=>v===0));
function check(eye,quality,shadow=false){
    const collect=()=>shadow?w.shadows(...eye,.41,.87,-.29,51,.065):w.view(...eye,0,0,-1,1.56,.91,580,.00072);
    const count=collect(),bytes=Buffer.from(w.memory.buffer,w.output(),count*48);
    const original=Buffer.from(bytes),boxes=new Float32Array(w.memory.buffer,w.output(),count*12);
    const key=(buffer,i)=>buffer.toString('base64',i*48,i*48+48);
    const remaining=new Map();
    let first=0;
    const ends=group(count,eye,shadow?0:quality);
    assert.equal(ends.at(-1),count);
    for(let j=0;j<ends.length;j++){
        assert(first<=ends[j]&&ends[j]<=count);
        if(first<ends[j])seen.add(j);
        for(let i=first;i<ends[j];i++){
            const m=boxes[12*i+3],tone=boxes[12*i+7];
            if(j===0){
                assert(m<M.bark||m>M.fern||tone>=2);
            }else{
                assert(allowed[j].includes(m)&&tone<2,'unexpected material '+m+' in mesh '+j);
                if(j>=14){
                    assert(tone<.5&&Math.floor(8*tone)===((j-14)>>1),'wrong understory species');
                    if(shadow)assert.equal(j%2,1,'high-detail shadow');
                }else if(m===M.stem)assert(tone>=.5,'clump allocated as a stalk');
                const k=key(bytes,i);
                remaining.set(k,(remaining.get(k)||0)+1);
            }
        }
        first=ends[j];
    }
    if(shadow)for(const j of [2,3,5,7,11,12,13])assert.equal(ends[j],ends[j-1]);
    let next=0;
    for(let i=0;i<count;i++){
        const m=original.readFloatLE(i*48+12),tone=original.readFloatLE(i*48+28);
        if(m<M.bark||m>M.fern||tone>=2){
            assert.equal(key(original,i),key(bytes,next++),'solid order changed');
        }else{
            const k=key(original,i),n=remaining.get(k);
            assert(n,'lost or mutated plant instance');
            if(n===1)remaining.delete(k);else remaining.set(k,n-1);
        }
    }
    assert.equal(next,ends[0]);
    assert.equal(remaining.size,0);
    assert.equal(collect(),count);
    assert(bytes.equals(original),'sorting affected the collision world');
    assert.equal(w.capacityErrors(),0);
}
w.setSea(1);
for(const seed of [1709,73,89031])for(const q of [0,1,2]){
    const eye=[371.8,3457.46,43],scale=[.29,.62,1][q];
    w.start(seed,0,q,...eye);
    check(eye,scale);
    check(eye,scale,true);
    check([324.2,3457.74,-68.47],scale);
    assert(w.carve(371.475,3456.83,39.76,.31)>3);
    check(eye,scale);
}
assert.equal(seen.size,meshes.length);
console.log('Grove meshes, instance order, distance levels, shadows and cuts passed for three seeds and qualities.');
