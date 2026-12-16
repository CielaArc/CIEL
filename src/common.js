'use strict';
const $=id=>document.getElementById(id);
const PI=Math.PI,TAU=PI*2,DEG=PI/180;
const {sin,cos,sqrt,abs,min,max,floor,round,pow,exp,hypot,atan2}=Math;
const clamp=(x,a=0,b=1)=>max(a,min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const chase=(a,b,dt,s)=>mix(a,b,1-exp(-dt*s));
const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a)); return t*t*(3-2*t)};
const mod=(x,n)=>((x%n)+n)%n;
const pad=(n,l=2)=>String(n).padStart(l,'0');
const hash=n=>{n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0};
const random=s=>()=>hash(s+=0x9e3779b9)/4294967296;
const O=[0,0,0],X=[1,0,0],Y=[0,1,0],Z=[0,0,1],ID=[0,0,0,1];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t];
const plus=(a,b,t)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>sqrt(dot(a,a)),norm=a=>mul(a,1/max(1e-10,len(a))),dist=(a,b)=>len(sub(a,b));
const lerp3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const ax=(v,t)=>[v[0]*sin(t*.5),v[1]*sin(t*.5),v[2]*sin(t*.5),cos(t*.5)];
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]+a[1]*b[3]+a[2]*b[0]-a[0]*b[2],a[3]*b[2]+a[2]*b[3]+a[0]*b[1]-a[1]*b[0],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const rotate=(q,v)=>plus(v,cross(q,plus(cross(q,v),v,q[3])),2);
const qxyz=(a,b,c)=>qm(ax(Z,c),qm(ax(Y,b),ax(X,a)));
const alignY=d=>{if(d[1]<-.99999)return [1,0,0,0];const w=sqrt(.5+.5*d[1]);return [d[2]/(w*2),0,-d[0]/(w*2),w]};
const forward=(yaw,pitch)=>[sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch)];
const frame=(eye,yaw,pitch,fov,aspect,tilt=0)=>{
    const f=forward(yaw,pitch),rv=[cos(yaw),0,sin(yaw)],r=plus(mul(rv,cos(tilt)),cross(rv,f),sin(tilt)),u=cross(r,f),ty=Math.tan(.5*fov*DEG);
    return {eye,yaw,pitch,tilt,f,r,u,tx:ty*aspect,ty};
};
// Test an enclosing sphere against the rolled view, with extra room for
// halos, dangling joints and wide-FOV corners. Skip assembly only, never AI.
function offscreen(cam,pos,r){
    const x=pos[0]-cam.eye[0],y=pos[1]-cam.eye[1],z=pos[2]-cam.eye[2];
    const f=cam.f,d=f[0]*x+f[1]*y+f[2]*z;
    if(d< -r)return true;
    const a=cam.r,b=cam.u;
    return abs(a[0]*x+a[1]*y+a[2]*z)>d*cam.tx+r*sqrt(1+cam.tx*cam.tx)||
        abs(b[0]*x+b[1]*y+b[2]*z)>d*cam.ty+r*sqrt(1+cam.ty*cam.ty);
}
function project(cam,pos){
    const v=sub(pos,cam.eye),d=dot(v,cam.f);
    if(d<.04)return null;
    return [.5+dot(v,cam.r)/(2*cam.tx*d),.5-dot(v,cam.u)/(2*cam.ty*d),d];
}
const randomDir=r=>{const a=r()*TAU,y=r()*2-1,h=sqrt(1-y*y);return [h*sin(a),y,h*cos(a)]};
const spawnPos=[0,.04,74];
const TIDE_ZERO=3456,TIDE_SPAN=600,STRAIT=324;
const strandOrigin=[0,TIDE_ZERO+.067,162];
const seaLevel=up=>up>0?TIDE_ZERO-2.6:TIDE_ZERO+TIDE_SPAN+2.6;
const seaPoint=([x,j,z],a=0,b=0,c=0)=>[x*STRAIT+(j?-a:a),TIDE_ZERO+TIDE_SPAN*j+(j?-b:b),z*STRAIT+c];
function seaFires(eye,side){
    const x=round(eye[0]/STRAIT),j=side<0?1:0,z=round(eye[2]/STRAIT),spots=[];
    for(let i=x-1;i<=x+1;i++)for(let k=z-1;k<=z+1;k++){
        const cell=[i,j,k],kind=W.station(...cell);
        if(kind>=6)continue;
        const h=hash(W.cellKey(...cell)^0x263fe3a);
        if((i||k)&&kind!==5&&(h%3))continue;
        const p=seaPoint(cell,(h&16)?-31:31,-2.63,kind===5?13:123);
        if(dist(eye,p)<610)spots.push({cell,p,size:kind===5?13.6:7.9});
    }
    return spots;
}
const M={stone:0,pale:1,basalt:2,iron:3,gold:4,red:5,white:6,fire:7,mint:8,flag:9,seal:10,grate:11,road:12,engrave:13,wire:14,plate:15,halo:16,slate:17,rune:18,mist:19,black:20,bone:21,cloth:22,wrap:23,light:24,glass:25,steel:26,hull:27,rust:28,cinder:29,loam:30,bark:31,leaf:32,vine:33,flower:34,redPetal:35,flax:36,scarlet:37,stem:38,fern:39,timber:40,window:41};
let W,wasmResults,wasmBoxes,wasmCuts,wasmLoose,wasmBlockers;
function loadWorld(binary,parallel=false){
    const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(binary):Uint8Array.from(atob(binary),n=>n.charCodeAt(0));
    if(parallel)return WebAssembly.instantiate(bytes,{math:Math}).then(result=>attachWorld(result.instance));
    attachWorld(new WebAssembly.Instance(new WebAssembly.Module(bytes),{math:Math}));
}
function attachWorld(instance){
    W=instance.exports;
    W.__wasm_call_ctors();
    wasmResults=new Float32Array(W.memory.buffer,W.result(),32);
    wasmBoxes=new Float32Array(W.memory.buffer,W.output(),310000*12);
    wasmBlockers=new Float32Array(W.memory.buffer,W.blockerData(),3072*12);
    wasmCuts=new Float32Array(W.memory.buffer,W.damageData(),65536*4);
    wasmLoose=new Float32Array(W.memory.buffer,W.looseBoxes(),192*12);
    if(typeof LEAF_MASK!=='undefined'){
        // No GPU readback while entering the forest. Restore the one-bit
        // threshold into the existing CPU collider's byte field.
        const bits=atob(LEAF_MASK),alpha=new Uint8Array(W.memory.buffer,W.plantAlpha(),65536);
        for(let i=0;i<bits.length;i++){
            const mask=bits.charCodeAt(i);
            for(let j=0;j<8;j++)alpha[8*i+j]=(mask>>j&1)*255;
        }
    }
}
function ray(o,d,distance=180,r=0,flora=false){
    const t=(flora?W.surfaceRay:W.ray)(...o,...d,distance,r);
    if(t<0)return null;
    const v=wasmResults;
    return {p:[v[0],v[1],v[2]],t,n:[v[4],v[5],v[6]],mat:v[7]};
}
// A user may enter a world or the illustrated guide before file:// has
// finished parsing its tail. Never give a partially read data URL to Image.
async function assetSource(name){
    const source=FILES[name];
    if(source!==null||document.readyState!=='loading')return source;
    // The next element marks a completed data node. Wake up with that
    // element even if another 70 MB of unrelated pictures are still coming.
    return new Promise(done=>{
        const check=()=>{
            const data=FILES[name];
            if(data===null&&document.readyState==='loading')return;
            observer.disconnect();
            document.removeEventListener('DOMContentLoaded',check);
            done(data);
        };
        const observer=new MutationObserver(check);
        const parent=document.getElementById('assetData');
        observer.observe(parent||document,{childList:true,subtree:!parent});
        document.addEventListener('DOMContentLoaded',check,{once:true});
    });
}
// With native embedded resources WebView2 supplies a Blob directly.
// A standalone document can hand its bytes to the same decoder without
// reparsing a multi-megabyte URL or keeping the encoded source in JS.
async function surfaceImage(name,premultiplyAlpha='none'){
    const source=await assetSource(name);
    const inline=source.startsWith('data:');
    if(typeof createImageBitmap==='function'&&(!inline||Uint8Array.fromBase64)){
        try{
            let blob;
            if(inline){
                const type=source.slice(5,source.indexOf(';'));
                blob=new Blob([Uint8Array.fromBase64(source.slice(source.indexOf(',')+1))],{type});
            }else{
                const request=await fetch(source);
                if(!request.ok)throw Error(name);
                blob=await request.blob();
            }
            return await createImageBitmap(blob,{premultiplyAlpha});
        }catch{
            // Some older WebViews advertise ImageBitmap but cannot decode WebP
            // with unpremultiplied alpha. Use the regular image path there.
        }
    }
    const img=new Image();img.decoding='async';img.src=source;
    try{await img.decode()}catch(e){
        if(!img.complete||!img.naturalWidth)throw e;
    }
    return img;
}
function base64bytes(bytes){
    if(bytes.toBase64)return bytes.toBase64();
    let str='';
    for(let i=0;i<bytes.length;i+=24576)str+=String.fromCharCode(...bytes.subarray(i,i+24576));
    return btoa(str);
}
// Instancing batches for moving relics, articulated hands and loose debris.
class Batch{
    constructor(n=16000){this.buf=new Float32Array(12*n);this.n=0;this.o=O;this.rot=ID;this.scale=1}
    reset(){this.n=0;this.at()}
    at(p=O,q=ID,k=1){this.o=p;this.rot=q;this.scale=k;return this}
    // Transform a cached set of parts once per joint. No temporary arrays
    // per instance and no changes to the enclosing placement.
    stamp(source,p=O,q=ID,k=1){
        const count=source.n;
        if(!count)return this;
        const a=source.buf,start=this.n*12,end=(this.n+count)*12;
        if(end>this.buf.length){
            const next=new Float32Array(max(end,this.buf.length*2));
            next.set(this.buf);this.buf=next;
        }
        const b=this.buf,scale=this.scale;
        if(this.rot!==ID){
            if(p!==O)p=rotate(this.rot,p);
            q=q===ID?this.rot:qm(this.rot,q);
        }
        const tx=this.o[0]+p[0]*scale,ty=this.o[1]+p[1]*scale,tz=this.o[2]+p[2]*scale;
        k*=scale;
        const x=q[0],y=q[1],z=q[2],w=q[3];
        const a00=(1-2*(y*y+z*z))*k,a01=2*(x*y-z*w)*k,a02=2*(x*z+y*w)*k;
        const a10=2*(x*y+z*w)*k,a11=(1-2*(x*x+z*z))*k,a12=2*(y*z-x*w)*k;
        const a20=2*(x*z-y*w)*k,a21=2*(y*z+x*w)*k,a22=(1-2*(x*x+y*y))*k;
        for(let i=0,j=start;j<end;i+=12,j+=12){
            const u=a[i],v=a[i+1],r=a[i+2];
            b[j]=tx+a00*u+a01*v+a02*r;
            b[j+1]=ty+a10*u+a11*v+a12*r;
            b[j+2]=tz+a20*u+a21*v+a22*r;b[j+3]=a[i+3];
            b[j+4]=a[i+4]*k;b[j+5]=a[i+5]*k;b[j+6]=a[i+6]*k;b[j+7]=a[i+7];
            const f=a[i+8],g=a[i+9],h=a[i+10],s=a[i+11];
            b[j+8]=w*f+x*s+y*h-z*g;b[j+9]=w*g+y*s+z*f-x*h;
            b[j+10]=w*h+z*s+x*g-y*f;b[j+11]=w*s-x*f-y*g-z*h;
        }
        this.n+=count;
        return this;
    }
    box(p,d,m=0,q=ID,t=1){
        let s=this.scale,k=12*this.n++;
        // Rare close groups can contain several highly detailed articulated
        // figures. Grow only on overflow and keep the allocation across frames.
        if(k+12>this.buf.length){
            const expanded=new Float32Array(max(k+12,this.buf.length*2));
            expanded.set(this.buf);this.buf=expanded;
        }
        let b=this.buf;
        if(this.rot!==ID){p=rotate(this.rot,p);q=qm(this.rot,q)}
        b[k]=this.o[0]+p[0]*s;b[k+1]=this.o[1]+p[1]*s;b[k+2]=this.o[2]+p[2]*s;b[k+3]=m;
        b[k+4]=d[0]*.5*s;b[k+5]=d[1]*.5*s;b[k+6]=d[2]*.5*s;b[k+7]=t;
        b[k+8]=q[0];b[k+9]=q[1];b[k+10]=q[2];b[k+11]=q[3];
    }
    beam(p,d,w,m=3,h=w,t=1){
        let v=sub(d,p),l=len(v);
        if(l>.00001)this.box(lerp3(p,d,.5),[w,l,h],m,alignY(mul(v,1/l)),t);
    }
    ring(p,r,w,m=4,n=24,q=ID,fill=.98,depth=w,offset=0){
        const l=2*r*Math.tan(PI/n)*fill;
        for(let i=0;i<n;i++){
            let a=TAU*i/n+offset;
            this.box(add(p,rotate(q,[-sin(a)*r,cos(a)*r,0])),[l,w,depth],m,qm(q,ax(Z,a)));
        }
    }
}
