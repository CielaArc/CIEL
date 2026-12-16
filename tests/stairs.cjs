const fs=require('fs'),assert=require('node:assert/strict');
const m=new WebAssembly.Module(fs.readFileSync('build/world.wasm'));
const W=new WebAssembly.Instance(m,{math:Math}).exports;
W.__wasm_call_ctors();
const out=new Float32Array(W.memory.buffer,W.result(),8);
const dir=(a,b)=>[b[0]-a[0],b[1]-a[1]];
const to=(arr)=>arr.map(n=>n.toFixed(2)).join(' ');
function climb(seed,speed,verbose=true){
    W.start(seed,0,1,0,0,74);
    let p=[74.1,0,0],vy=0;
    const targets=[[74.1,19.1,5.5],[78.62,19.1,5.5],[78.62,4.05,11],[83.14,4.05,11],[83.14,19.18,16.5],[87.66,19.18,16.5],[87.66,3.8,22],[92.2,3.81,22],[92.2,49.8,22],[81,49.8,22],[81,81,22]];
    let n=0;
    for(let [x,z,height] of targets){
        let j=0;
        for(;j<1900;j++){
            let dx=x-p[0],dz=z-p[2],d=Math.hypot(dx,dz);
            if(d<.145)break;
            vy-=23.67/90;
            W.moveBody(...p,speed*dx/d,vy,speed*dz/d,1/90,1.82);
            p=Array.from(out.slice(0,3));vy=out[4];
            W.stream(...p,1);
        }
        let ok=j<1900&&Math.abs(p[1]-height)<.52;
        if(!ok||verbose)console.log(seed,speed,n++,to(p),j,ok);
        if(!ok)return false;
    }
    return true;
}
let passed=0;
for(let seed of [1709,0,237,65,7,2391258089,8853252,28,64812])for(let speed of [6.84,11.64])
    if(climb(seed,speed,seed===1709))passed++;
console.log(passed,'passed');assert.equal(passed,18);
