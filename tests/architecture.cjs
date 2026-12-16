// Usage: node tests/architecture.cjs [path/to/world.wasm]
const fs=require('node:fs'),assert=require('node:assert/strict');
const binary=fs.readFileSync(process.argv[2]||'build/world.wasm');
const w=new WebAssembly.Instance(new WebAssembly.Module(binary),{math:Math}).exports;
w.__wasm_call_ctors();
const out=new Float32Array(w.memory.buffer,w.result(),8);
const cast=(point,dir,length,sweep=0)=>w.ray(...point,...dir,length,sweep);
const around=(a,b)=>assert.ok(Math.abs(a-b)<.035,a+' vs '+b);
w.start(1709,0,2,0,0,74);
assert.ok(w.cellInfo(0,0,0)&8);
assert.ok(w.cellInfo(0,0,-1)&8);
// In the lower NW secondary cube, all three tertiary passages intersect.
// Shift the ray into a corner and there must still be a load-bearing wall.
for(const [start,dir] of [
    [[28,28,33],[1,0,0]],[[33,23,33],[0,1,0]],[[33,28,28],[0,0,1]]
]){
    assert.equal(cast(start,dir,33,.72),-1,'closed Menger passage at '+start);
}
around(cast([33,28,33],[Math.SQRT1_2,Math.SQRT1_2,0],9),Math.SQRT2*2);
const down=[0,-1,0],north=[0,0,-1];
const probe=()=>[
    cast([73.6,30,0],down,32),
    cast([67.55,30,0],down,32),
    cast([0,33,15],north,30),
    cast([8.62,6.61,48],north,16),
    cast([81,3,0],down,4)
];
const before=probe();
around(before[0],3.2);
around(before[1],8);
assert.ok(before[2]>0&&before[3]>0);
around(before[4],3);
// Independently breach the two crossing decks, the eclipse and an inlay.
for(const [x,y,z,r] of [[73.6,26,0,2.8],[67.55,21,0,2.5],[0,33,-7,5],[8.62,6.61,42.4,2.4]]){
    assert.ok(w.carve(x,y,z,r)>0);
    assert.ok(w.looseCount()>0);
}
const after=probe();
for(let i=0;i<4;i++)assert.ok(after[i]<0||after[i]>before[i]+1);
around(after[4],before[4]);
for(const q of [0,1,2]){
    w.stream(-15390,216,1296,q);
    w.stream(0,0,74,q);
    probe().forEach((d,i)=>around(d,after[i]));
    assert.equal(w.capacityErrors(),0);
}
w.start(1709,w.damageCount(),2,0,0,74);
probe().forEach((d,i)=>around(d,after[i]));
console.log('Three Menger axes, two crossing galleries, meridian, inlay, streaming and reload passed.');
