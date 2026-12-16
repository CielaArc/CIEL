// One continuous surface per creature. Marching the whole field every
// frame is unnecessary: only the fluid motion changes after extraction.
// Names, absorption tint, scattered light, sediment, portrait dimensions.
const GELS=[
    ['寒沥',0x03171d,0x096e73,0x16ffd4,[4.88,3.32,-.301]],
    ['薄汐',0x032134,0x3c9bb9,0x51dfff,[8.14,4.29,.274]],
    ['紫髓',0x120e2d,0x4c3278,0xaf74ff,[5.31,4.72,.141]],
    ['石泥',0x090f17,0x384656,0x52d8ff,[6.98,5.25,.329]],
    ['飞沫',0x08112a,0x2249b1,0x51bcff,[5.29,4.03,.328]],
    ['雾滴',0x15465b,0x66b2b7,0x6effdf,[3.45,5.92,-.078]],
    ['空蚀',0x0e0c27,0x453d88,0x8390ff,[6.07,4.56,-.091]],
    ['司辰者 · 黑潮',0x020b14,0x0d3442,0x12e7ff,[11.46,7.48,1.51]]
];
const gelColors=GELS.map(row=>new Float32Array(row.slice(1,4).flatMap(c=>[c>>16,c>>8&255,c&255].map(x=>x/255))));
// Stream IDs 0..23 are reserved for pelagic surfaces and 24 for foliage.
const GEL_OFFSET=25,GEL_DENSITY=GEL_OFFSET+24;
// Slumped margins, short drips and thin necks sculpted between the
// load-bearing masses. The tiny suspended beads are separate isosurfaces.
function wetEdges(kind){
    const nodes=[];
    const bead=(x,y,z,r,stretch=1)=>nodes.push([x,y,z,r,r*stretch,r]);
    function run(a,b,c,r,end=.045,grain=.089){
        const steps=Math.ceil((dist(a,b)+dist(b,c))/grain);
        for(let j=0;j<=steps;j++){
            const t=j/steps;
            const p=lerp3(lerp3(a,b,t),lerp3(b,c,t),t);
            bead(...p,mix(r,end,t*(2-t)));
        }
    }
    const drip=(x,y,z,h,r,flow=.122)=>{
        run([x,y,z],[x+flow,y-h*.31,z],[x+flow*.87,y-h,z+.07],r*1.53,r*.346,r*.61);
        bead(x+flow*.87,y-h,z+.07,r*.739,1.48);
    };
    if(kind===0){
        // An uneven, thick pooled meniscus below a heavy mobile dome.
        nodes.push([-.684,-.931,-.487,1.92,.306,1.342],[.565,-1.032,.467,1.171,.223,1.21]);
        run([.426,-.88,.677],[1.877,-1.16,1.329],[2.223,-1.098,.76],.297,.094);
        run([-.63,-.816,.457],[-1.615,-1.114,1.621],[-1.837,-1.03,1.02],.293,.111);
        bead(-.961,.272,.373,.371);bead(-1.728,-.459,.297,.314);
        bead(-1.755,-.967,1.343,.119);bead(-1.944,-1.074,1.462,.064);
        bead(.453,-1.022,1.908,.079);bead(1.947,-.967,-.516,.185,.729);
        drip(1.42,-.876,.729,.492,.13);
    }else if(kind===1){
        // A sheared sheet with a rolled leading edge. One corner is
        // pulled back into a long, thin thread by the slipstream.
        run([-2.241,.278,-.313],[-3.643,.563,-.673],[-3.791,.849,-1.904],.333,.074);
        run([2.998,.506,-.342],[3.342,1.801,-.799],[2.421,1.547,-1.453],.412,.067);
        run([.188,.13,.211],[1.735,-.541,.727],[2.857,.291,-.435],.525,.149);
        run([-.738,.13,-1.114],[-.32,.153,-2.078],[-1.769,-.461,-4.057],.442,.043);
        run([-1.962,.139,-.754],[-1.559,-.044,-1.886],[-2.48,.002,-2.837],.271,.064);
        bead(2.137,1.426,-1.589,.103);bead(1.791,1.192,-1.907,.067);
        drip(.589,-.251,.46,.79,.123,-.117);drip(-1.695,.106,.194,.633,.091);
    }else if(kind===2){
        run([-.936,-.369,.141],[-2.369,-1.513,.123],[-2.293,-.064,.224],.476,.117);
        run([-1.272,.28,.121],[-1.118,1.969,-.187],[1.27,1.515,-.19],.334,.068);
        run([-.697,.201,.01],[.35,.077,.281],[1.534,.919,.115],.494,.421);
        drip(1.617,.891,.637,1.011,.122,-.054);
        drip(1.89,.688,-.18,1.499,.18,-.118);
        drip(-.693,-.837,.529,.886,.136);
        bead(1.841,-1.153,-.1,.136,1.157);bead(1.94,-1.531,-.123,.076);
        bead(-2.244,.317,.188,.106);
    }else if(kind===3){
        nodes.push([-.841,-.858,-1.147,1.979,.515,1.282],[1.231,-.472,-1.206,1.493,.917,1.092]);
        bead(.548,1.373,-.367,.638);bead(-2.114,.24,.164,.663);
        run([.076,-.08,1.37],[1.277,1.102,1.795],[1.745,-.38,1.039],.317,.239);
        run([-.43,1.128,-.347],[-1.27,1.814,-1.584],[-1.233,.51,-2.079],.534,.47);
        drip(-2.598,-.517,.198,1.092,.218);
        drip(.209,-.547,1.628,.97,.226,-.276);
    }else if(kind===4){
        run([.15,.567,-.621],[1.447,1.689,-1.684],[1.921,.485,-3.569],.496,.079);
        run([-.053,-.134,.546],[-1.253,-1.18,-1.442],[-2.129,-.42,-3.005],.586,.074);
        run([-.206,.12,-.016],[-1.134,.458,-1.262],[-1.479,1.201,-2.821],.452,.074);
        run([.151,.047,.16],[.812,-.935,-.882],[1.393,-.867,-2.257],.532,.051);
        run([.04,-.317,.28],[.027,-.384,-1.42],[.261,-1.401,-3.676],.461,.058);
        bead(2.042,.347,-3.822,.129);bead(2.188,.109,-4.126,.064);
        bead(-1.898,-.542,-3.433,.084);bead(-1.603,1.394,-3.353,.14);
    }else if(kind===5){
        run([.146,.947,.287],[-.873,.521,.782],[-.748,-.754,.447],.391,.106);
        drip(.673,.542,.413,2.213,.179,.148);
        drip(-.676,.711,-.358,1.928,.152,-.417);
        bead(-.32,-2.527,.09,.116,1.137);
        bead(.832,-2.132,.579,.104,1.297);bead(1.397,2.03,-.282,.2,1.117);
        bead(-.824,1.788,.093,.207);bead(-1.241,1.445,.062,.104);
    }else if(kind===6){
        run([.849,.945,-.159],[2.144,1.852,-.533],[2.311,.289,-.026],.308,.257);
        run([.344,-.391,.079],[.974,-1.335,.37],[1.986,-.589,.164],.413,.334);
        run([-1.689,-.081,.14],[-2.304,-1.63,.989],[-1.293,-1.376,.516],.405,.058);
        drip(-.416,-.562,.159,.705,.119);
        bead(-2.675,-1.165,.118,.116);bead(-2.809,-1.479,.158,.057);
    }else{
        // A single breaking wave. Phase II draws the two banks apart.
        run([-2.606,.72,-.242],[-3.004,3.256,-.612],[-1.118,3.509,-.424],.791,.235);
        run([-1.64,3.146,-.499],[-.418,3.449,-.077],[.234,2.691,.005],.452,.099);
        run([-1.551,2.741,-.481],[-1.037,2.651,.496],[-1.305,1.976,.911],.424,.199);
        run([-.819,.554,.535],[.351,1.923,1.259],[.57,1.969,.441],.695,.279);
        run([-1.99,-.44,.212],[-3.523,-1.206,.485],[-4.142,-.597,.978],.814,.297);
        run([2.187,.471,-.639],[2.791,2.568,-1.636],[3.762,1.468,-1.15],.854,.168);
        run([2.149,-.493,.561],[3.619,-1.399,.688],[4.511,.151,-.086],.689,.138);
        run([1.041,-.911,.263],[2.787,-1.485,1.811],[3.29,-.33,1.421],.458,.147);
        run([-1.134,2.98,-.8],[-.671,3.792,-1.176],[.429,3.321,-1.386],.281,.074);
        run([-2.768,2.273,-.318],[-3.031,3.307,.488],[-1.519,3.73,1.066],.636,.073);
        run([-2.57,2.029,-.168],[-3.651,3.076,-.523],[-3.913,1.68,-1.016],.443,.093);
        run([2.145,1.014,-.647],[3.147,2.852,.346],[4.093,1.942,.374],.398,.112);
        drip(3.695,1.991,.35,.988,.152,-.042);
        bead(-1.08,3.722,1.21,.161);bead(-.738,3.584,1.439,.092);
        drip(2.927,1.832,-1.592,.92,.267);drip(-.58,3.097,-.241,.89,.164);
        drip(-3.034,.117,.311,1.432,.147);drip(.8,.454,1.369,1.214,.148);
        bead(-3.26,2.801,-.741,.271);bead(-3.418,3.074,-.475,.127);
        bead(.451,2.426,-.137,.149,1.281);bead(.502,2.046,-.129,.067);
        bead(-4.327,.098,1.139,.187);bead(4.537,.505,-.114,.134);
        bead(2.207,2.68,-1.602,.148);
    }
    return nodes;
}
// Surface nets. Stamp the soft union only within each lobe's support.
// A vertex is shared by all crossing faces, including narrow liquid necks.
function gelMesh(kind,detail){
    const s=([.142,.078,.041][detail])*(kind===KEEPER?1.48:1);
    const masses=GEL_MASSES[kind],extras=wetEdges(kind);
    const lobes=masses.concat(extras);
    const lo=[9,9,9],hi=[-9,-9,-9];
    for(const e of lobes)for(let j=0;j<3;j++){
        lo[j]=min(lo[j],e[j]-e[j+3]);hi[j]=max(hi[j],e[j]+e[j+3]);
    }
    const dims=hi.map((v,j)=>Math.ceil((v-lo[j]+1.18)/s)+6);
    const start=lo.map(x=>x-.59-3*s);
    const [w,h,d]=dims,layer=w*h,steps=[1,w,layer];
    const field=new Float32Array(layer*d).fill(4);
    // Keep the support interval of each row, including the little detached
    // drops. Most of the enclosing grid is air, especially around long tips.
    const starts=new Int32Array(h*d).fill(w),ends=new Int32Array(h*d);
    for(let j=0;j<lobes.length;j++){
        const e=lobes[j],r=min(e[3],e[4],e[5]);
        if(r<s*.52)continue;
        const k=j<masses.length?min(.72,r*.637):min(r*.53,.21);
        const pad=1+(k*.76+s*1.4)/r;
        const a=[0,1,2].map(i=>max(0,floor((e[i]-e[i+3]*pad-start[i])/s)));
        const b=[0,1,2].map(i=>min(dims[i]-1,Math.ceil((e[i]+e[i+3]*pad-start[i])/s)));
        const ix=1/e[3],iy=1/e[4],iz=1/e[5];
        for(let z=a[2];z<=b[2];z++)for(let y=a[1];y<=b[1];y++){
            const v=(start[1]+s*y-e[1])*iy,u=(start[2]+s*z-e[2])*iz;
            const yz=u*u+v*v;
            if(yz>pad*pad)continue;
            const row=z*h+y;
            starts[row]=min(starts[row],a[0]);ends[row]=max(ends[row],b[0]);
            let index=row*w+a[0];
            for(let x=a[0];x<=b[0];x++,index++){
                const t=(start[0]+s*x-e[0])*ix;
                const f=(sqrt(yz+t*t)-1)*r;
                const q=field[index],over=max(k-abs(f-q),0);
                field[index]=min(f,q)-over*over/(4*k);
            }
        }
    }
    // Every quad only reaches one slice back. The preceding three
    // cells of a sign-changing edge must also be surface cells.
    const map=new Uint32Array(2*layer);
    const corners=[0,1,w,1+w,layer,layer+1,layer+w,layer+1+w];
    const nrm=new Float32Array(3),v=new Float32Array(8);
    // Surface area, not volume, sets the first allocation. Typed storage
    // avoids millions of boxed doubles and a GC pause on the big crests.
    let xyz=new Float32Array(6*(w*h+h*d+w*d)),tri=new Uint32Array(xyz.length);
    let nv=0,nt=0;
    const connect=(i,j,k,flip)=>{
        const a=map[i],b=map[i-j],c=map[i-k-j],d=map[i-k];
        if(nt+6>tri.length){
            const bigger=new Uint32Array(tri.length*2);bigger.set(tri);tri=bigger;
        }
        tri[nt++]=a;tri[nt++]=flip?d:b;tri[nt++]=c;
        tri[nt++]=a;tri[nt++]=c;tri[nt++]=flip?b:d;
    };
    for(let z=1;z<d-2;z++)for(let y=1;y<h-2;y++){
        const row=z*h+y,base=(z&1)*layer+y*w;
        const previous=(z&1)?layer:-layer;
        // A surface cell has at least one negative corner in these four
        // rows. Include one predecessor along X for the far corners.
        const loX=max(1,min(starts[row],starts[row+1],starts[row+h],starts[row+h+1])-1);
        const hiX=min(w-3,max(ends[row],ends[row+1],ends[row+h],ends[row+h+1]));
        for(let x=loX;x<=hiX;x++){
            const idx=x+row*w,inside=field[idx]<0;
            if((field[idx+1]<0)===inside&&(field[idx+w]<0)===inside&&(field[idx+layer]<0)===inside&&
               (field[idx+w+1]<0)===inside&&(field[idx+layer+1]<0)===inside&&
               (field[idx+layer+w]<0)===inside&&(field[idx+layer+w+1]<0)===inside)continue;
            let px=0,py=0,pz=0,count=0;
            nrm.fill(0);
            for(let n=0;n<8;n++){
                const l=idx+corners[n];v[n]=field[l];
                for(let k=0;k<3;k++)nrm[k]+=field[l+steps[k]]-field[l-steps[k]];
            }
            for(let n=0;n<7;n++)for(let k=0;k<3;k++){
                if(n&(1<<k))continue;
                const va=v[n],vb=v[n+(1<<k)];
                if((va<0)===(vb<0))continue;
                const t=va/(va-vb);
                px+=(n&1)+(k===0?t:0);py+=((n>>1)&1)+(k===1?t:0);pz+=(n>>2)+(k===2?t:0);
                count++;
            }
            const m=max(.000001,hypot(nrm[0],nrm[1],nrm[2]));
            if(nv+6>xyz.length){
                const bigger=new Float32Array(xyz.length*2);bigger.set(xyz);xyz=bigger;
            }
            const cell=base+x;
            map[cell]=nv/6;
            xyz[nv++]=start[0]+s*(x+px/count);xyz[nv++]=start[1]+s*(y+py/count);xyz[nv++]=start[2]+s*(z+pz/count);
            xyz[nv++]=nrm[0]/m;xyz[nv++]=nrm[1]/m;xyz[nv++]=nrm[2]/m;
            if((v[1]<0)!==inside)connect(cell,w,previous,!inside);
            if((v[2]<0)!==inside)connect(cell,previous,1,!inside);
            if((v[4]<0)!==inside)connect(cell,1,w,!inside);
        }
    }
    return {data:xyz.slice(0,nv),indices:tri.slice(0,nt)};
}

// Four independent channels: volume density, suspended air, micrograin,
// and turbulent flow. Periodic boundaries keep samples continuous.
function gelDensity(){
    const size=64,rng=random(3887),data=new Uint8Array(size**3*4);
    for(let i=0;i<data.length;i+=4){
        data[i]=rng()*256;data[i+2]=rng()*256;data[i+3]=rng()*256;
    }
    for(let n=0;n<184;n++){
        const cx=rng()*64,cy=rng()*64,cz=rng()*64,r=.583+pow(rng(),6)*2.71;
        for(let z=floor(cz-r-1);z<cz+r+1;z++)for(let y=floor(cy-r-1);y<cy+r+1;y++)
            for(let x=floor(cx-r-1);x<cx+r+1;x++){
                const i=4*((x&63)+64*((y&63)+64*(z&63)))+1;
                data[i]=max(data[i],255*clamp(.56+.438*(r-hypot(x-cx,y-cy,z-cz))));
            }
    }
    return data;
}
function gelVolume(gl,data=gelDensity()){
    const size=64;
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,tex);
    gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,size,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
    gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_3D);return tex;
}
function gelVao(g,kind,level){
    const key=kind*3+level;
    if(g.gelBuffers.has(key))return g.gelBuffers.get(key);
    const gl=g.gl;
    const stream=g.meshes,pending=stream?.take(GEL_OFFSET+key);
    if(!pending&&level&&stream&&!stream.disabled){
        stream.request(GEL_OFFSET+key,80+level);
        if(!stream.disabled){
            // Keep the best available surface while the worker extracts
            // a finer one. Both lens passes always see the same mesh.
            for(let d=level-1;d>0;d--){
                const id=kind*3+d;
                if(g.gelBuffers.has(id)||stream.ready.has(GEL_OFFSET+id))return gelVao(g,kind,d);
            }
            return gelVao(g,kind,0);
        }
    }
    const {data,indices}=pending?{data:pending.vertices,indices:pending.indices}:gelMesh(kind,level);
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    for(let i=0;i<2;i++){
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    const shape={vao,count:indices.length,index:key};
    g.gelBuffers.set(key,shape);
    return shape;
}
function queueGel(g,a,eye,t,far,fall=0){
    const pose=gelPose(a,eye,t);
    if(a.sole){
        pose.anchor*=1-fall;
        if(!fall&&!far){
            const r=a.radius,foot=[a.pos[0],a.sole.y+.016,a.pos[2]];
            const w=[2.85,2.47,2,3.36,1.28,1.13,2.08,4.07][a.kind]*r;
            g.props.box(foot,[w,.049,w*.82],M.slate,ID,-1);
        }
    }
    const detail=far?0:dist(a.pos,eye)<a.radius*18?2:1;
    g.gels.push({a,pose,detail,fall});
}
// Higher settings can reuse the spare temporal buffer. The lower settings
// borrow the small bloom scratch texture. Neither holds final colour yet.
// Keep the depth of the main world and the previous frame untouched.
function drawSediment(g,c,t,target){
    const gl=g.gl,b=g.sediment??=new Batch(288);
    b.reset();
    const range=g.quality===2?40:g.quality===1?28:19;
    for(const {a,pose,fall} of g.gels){
        if(fall>=.58||dist(c.eye,a.pos)>a.radius*range)continue;
        entombed(b,pose.anchor?{...a,pos:plus(a.pos,Y,pose.anchor*a.radius)}:a,pose,fall);
    }
    if(!b.n)return null;
    const layer=g.accum||g.temp;
    if(g.accum){
        g.bind(g.backdrop);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,layer.color,0);
    }else{
        g.bind(layer);
        if(!layer.z){
            layer.z=g.makeTex(layer.w,layer.h,true);
            gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,layer.z,0);
        }
    }
    gl.clearColor(0,0,0,0);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
    gl.cullFace(gl.BACK);
    const p=g.use(g.handSurface,c,t);
    gl.uniform1i(p.uPass,3);
    g.tex(0,g.mineral,p.uTex);g.tex(1,g.insignia,p.uSeal);
    g.draw(g.smooth,b.buf,b.n);
    if(g.accum)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,g.backdrop.color,0);
    if(!g.quality)g.bind(target);
    return layer.color;
}

// Upper bounds for every rest vertex including detached droplets. The
// test measures all 24 surfaces. Enlarge for pose, impact and deformation,
// then add the largest possible refracted offset in slime.frag. When the
// camera is inside the bound, copy the complete scene conservatively.
const GEL_BOUNDS=[2.9,4.6,3,3.3,4.8,2.8,3.3,4.8];
function gelCapture(g,c){
    const w=g.w,h=g.h;
    let x0=1,x1=0,y0=1,y1=0;
    for(const {a,pose:m,fall} of g.gels){
        const rest=GEL_BOUNDS[a.kind],v=sub(a.pos,c.eye),d=dot(v,c.f);
        const size=rest*(max(...m.scale)+.052)+abs(m.rise)+abs(m.anchor||0)+max(len(m.east),len(m.west))+.32;
        const k=smooth(.012,1,fall),r=(size*(1+.64*k)+1.58*k)*a.radius;
        if(d+r<.06)continue;
        if(d-r<=.065)return [0,0,w,h];
        const near=1/(d-r),far=1/(d+r),pad=3.47*a.radius*near;
        const x=dot(v,c.r),y=dot(v,c.u);
        x0=min(x0,.5+((x-r)*(x<r?near:far)-pad)*.5/c.tx);
        x1=max(x1,.5+((x+r)*(x< -r?far:near)+pad)*.5/c.tx);
        y0=min(y0,.5+((y-r)*(y<r?near:far)-pad)*.5/c.ty);
        y1=max(y1,.5+((y+r)*(y< -r?far:near)+pad)*.5/c.ty);
    }
    const left=max(0,floor((x0-.004)*w)-2),base=max(0,floor((y0-.004)*h)-2);
    return [left,base,max(0,min(w,Math.ceil((x1+.004)*w)+2)-left),
            max(0,min(h,Math.ceil((y1+.004)*h)+2)-base)];
}
// Resolve actual exit depth into a separate buffer before drawing wet
// surfaces. The undistorted scene is copied only when a creature is visible.
function drawGels(g,c,t,fx){
    const gl=g.gl,mirror=g.reflecting,target=mirror?g.mirror:g.main;
    const full=!mirror&&g.quality>0;
    if(!g.gelTexture)g.gelTexture=gelVolume(gl,g.meshes?.take(GEL_DENSITY)?.density);
    if(full){
        if(!g.backdrop||g.backdrop.w!==g.w||g.backdrop.h!==g.h){
            g.free(g.backdrop);g.backdrop=g.target(g.w,g.h,true);g.bind(target);
        }
        gl.bindTexture(gl.TEXTURE_2D,g.backdrop.color);
        const [x,y,w,h]=gelCapture(g,c);
        if(!w||!h)return;
        gl.copyTexSubImage2D(gl.TEXTURE_2D,0,x,y,x,y,w,h);
    }
    gl.depthMask(true);gl.enable(gl.CULL_FACE);gl.depthFunc(gl.LESS);
    const inlay=!mirror&&drawSediment(g,c,t,target);
    function pass(depth){
        const p=g.use(depth?g.gelDepth:g.gelProgram,c,t);
        if(!depth){
            g.tex(0,full?g.backdrop.color:g.vault,p.uScene);
            g.tex(1,full?g.backdrop.z:g.vault,p.uBack);
            gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_3D,g.gelTexture);gl.uniform1i(p.uDensity,2);
            gl.uniform1i(p.uTransmit,+full);
            g.tex(3,inlay||g.vault,p.uRemains);gl.uniform1i(p.uInlaid,+!!inlay);
            gl.uniform1f(p.uScan,fx.scan??-1);gl.uniform3fv(p.uScanOrigin,fx.scanOrigin||O);
            gl.uniform1f(p.uLamp,fx.lamp||0);
        }
        for(const {a,pose:m,detail,fall} of g.gels){
            const {vao,count}=gelVao(g,a.kind,min(detail,mirror?0:g.quality===0?1:2));
            gl.uniform4fv(p.uTurn,m.rotation);
            gl.uniform4f(p.uBody,a.pos[0],a.pos[1]+a.radius*(m.anchor||0),a.pos[2],a.radius);
            gl.uniform4f(p.uStretch,...m.scale,m.rise);
            gl.uniform3fv(p.uWest,m.west);gl.uniform3fv(p.uEast,m.east);
            gl.uniform4f(p.uAction,m.load,m.spread,fall,m.u);
            const hit=a.contact,age=hit?(t-hit.at)/.36:1;
            if(age>=0&&age<1){
                const q=m.rotation,up=rotate([-q[0],-q[1],-q[2],q[3]],Y);
                gl.uniform4f(p.uImpact,...plus(hit.p,up,-(m.anchor||0)),age);
            }
            else gl.uniform4f(p.uImpact,0,0,0,1);
            if(!depth){
                gl.uniform1i(p.uSpecies,a.kind);gl.uniform3fv(p.uGel,gelColors[a.kind]);
                gl.uniform2f(p.uPulse,clamp(a.flash/.105)*(1-smooth(0,.23,fall)),a.move==='rest'?1:0);
            }
            gl.bindVertexArray(vao);
            gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
            if(!depth){g.indices+=count;g.objects++}
        }
    }
    if(full){
        g.bind(g.backdrop);gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.colorMask(false,false,false,false);gl.cullFace(gl.FRONT);
        pass(true);gl.colorMask(true,true,true,true);g.bind(target);
    }
    gl.cullFace(mirror?gl.FRONT:gl.BACK);
    pass(false);
    gl.cullFace(gl.BACK);gl.disable(gl.CULL_FACE);
}
