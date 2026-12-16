const fs=require('fs'),assert=require('node:assert/strict');
const W=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync('build/world.wasm')),{math:Math}).exports;
W.__wasm_call_ctors();
const v=new Float32Array(W.memory.buffer,W.result(),10);
let seed=56719;
const r=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
const steps=Number(process.argv[2]||2200);
const times=[],streams=[],baselines=[];
W.start(1709,0,1,0,0,74);
const near=([x,y,z])=>W.ray(x,y,z,0,-1,0,89,0);
function probe(i,n){
    const p=[i*162,3,9];return [near(p),W.ray(p[0],2,11,0,0,-1,51,0),W.ray(p[0]-4,5,4,0,-1,0,61,0)];
}
for(let i=0;i<steps;i++){
    const area=process.argv.includes('--local')?0:Math.floor(i/160),q=162*area;
    const o=[q,13,40],dx=r()*84-42,dy=(r()-.76)*85,dz=r()*104-52,L=Math.hypot(dx,dy,dz);
    const t=performance.now();
    if(i%160===0){
        W.stream(q,0,40,1);streams.push(performance.now()-t);
    }
    if(W.ray(...o,dx/L,dy/L,dz/L,137,.035)>=0){
        const rad=.71+r()*3.09;
        W.carve(v[0]+.2*rad*dx/L,v[1]+.2*rad*dy/L,v[2]+.2*rad*dz/L,rad);
    }
    times.push(performance.now()-t);
    assert.equal(W.capacityErrors(),0);
    if(i%160===159)baselines.push(probe(area));
}
console.log('blocks',W.blockCount(),'cuts',W.damageCount(),'last sector',streams.length);
console.log('cuts ms avg: '+(times.reduce((a,b)=>a+b,0)/times.length).toFixed(4)+' max: '+Math.max(...times).toFixed(4));
console.log('streams',streams.map(v=>v.toFixed(2)).join(' '));
let reload=performance.now();
W.start(1709,W.damageCount(),1,0,0,74);
console.log('reload ms', (performance.now()-reload).toFixed(2),'blocks',W.blockCount(),'errors',W.capacityErrors());
if(!process.argv.includes('--local')){
    for(let i=0;i<baselines.length;i++){
        W.stream(162*i,0,40,1);let now=probe(i);
        for(let j=0;j<now.length;j++)assert.ok(Math.abs(now[j]-baselines[i][j])<.032, 'Mismatch after reload sector '+i+' point '+j+': '+now[j]+' vs '+baselines[i][j]);
    }
    console.log('Return probes OK',baselines.length);
}
