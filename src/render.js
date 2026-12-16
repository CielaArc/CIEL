// Iron, oxidised pewter, black wool and ash. Only the living seals carry colour.
const PALETTE=[
    [.613,.650,.665],[.815,.843,.842],[.268,.300,.327],[.157,.179,.200],[.645,.598,.503],
    [.370,.123,.116],[.79,.886,.937],[.997,.257,.125],[.287,.698,.808],[.098,.124,.158],
    [.241,.275,.288],[.148,.180,.213],[.475,.501,.521],[.194,.225,.252],[.078,.090,.104],
    [.276,.303,.324],[.551,.739,.860],[.411,.455,.484],[.093,.118,.145],[.835,.866,.895],
    [.076,.090,.108],[.802,.813,.785],[.132,.146,.163],[.376,.366,.342],[.367,.566,.905],[.655,.514,.869],
    [.353,.394,.431],[.402,.448,.451],[.269,.345,.352],[.959,.325,.116],
    [.23,.209,.172],[.182,.165,.145],[.176,.288,.213],[.195,.302,.204],[.952,.947,.85],[.974,.089,.039],
    [.894,.87,.762],[.896,.046,.031],[.214,.289,.141],[.217,.317,.18],[.443,.346,.267],[.498,.655,.787],
    [.918,.879,.801],[.85,.799,.715],[.578,.565,.534],[.923,.911,.867],[.829,.796,.735],
    [.842,.82,.795],[1,.965,.841],[.704,.671,.614],[.814,.792,.702]
];
const CLIMATES=[
    // Zenith, horizon, air, direct light, extinction. Districts share a winter sun.
    [[.115,.207,.302],[.873,.924,.957],[.589,.705,.782],[.882,.958,1.],1.07],
    [[.128,.186,.252],[.706,.786,.845],[.472,.550,.635],[.87,.899,.959],1.20],
    [[.137,.285,.356],[.871,.944,.949],[.565,.731,.784],[.799,.946,1.],1.14],
    [[.074,.147,.218],[.711,.815,.85],[.430,.61,.658],[.84,.94,.981],1.25],
    [[.162,.180,.244],[.892,.888,.899],[.614,.653,.723],[.973,.924,.922],1.04],
    [[.214,.291,.347],[.912,.958,.972],[.664,.758,.783],[.921,.971,.997],1.42],
    [[.106,.144,.25],[.779,.823,.898],[.481,.546,.679],[.879,.891,.998],.97]
];
// Pearl-grey mists over a band of deep petrol. Iron stays cold in the light.
const STRAND_AIR=[[.112,.219,.287],[.849,.88,.866],[.593,.704,.723],[.947,.971,.928],1.],
      OTHER_AIR=[[.082,.112,.192],[.666,.708,.742],[.331,.419,.487],[.832,.904,.981],1.07],
      GROVE_AIR=[[.174,.272,.335],[.804,.84,.856],[.525,.592,.593],[.93,.949,.866],1.04];
const NIGHT_AIR=[[.015,.028,.049],[.143,.205,.264],[.12,.162,.211],[.396,.558,.68],1.33];
const LOW_AIR=[[.023,.041,.085],[.147,.239,.333],[.121,.208,.303],[.354,.574,.755]];
const HIGH_AIR=[[.044,.092,.162],[.852,.931,.975],[.593,.693,.757],[.970,.989,1.08]];
const SUN=norm([-.115,.472,-1]);
// A box with optional bevels on all twelve edges. Vertices are in unit space.
function cubeMesh(radius=0,paired=false){
    const data=[],indices=[],seams=new Map();
    for(let k=0;k<3;k++)for(let side of paired?[1]:[-1,1]){
        const st=radius?[-1,-1+radius,0,1-radius,1]:[-1,1],n=st.length;
        const face=[];
        for(let b=0;b<n;b++)for(let a=0;a<n;a++){
            let p=[0,0,0];p[k]=side;p[(k+1)%3]=st[a];p[(k+2)%3]=st[b]*side;
            let normal=[0,0,0];normal[k]=paired?2:side;
            if(radius){
                let core=p.map(x=>clamp(x,radius-1,1-radius));
                normal=norm(sub(p,core));p=plus(core,normal,radius);
            }
            // Share bevels across the six faces. A real cap centre and
            // equator keep rounded joints smooth with only 98 vertices.
            const key=radius?p.join(','):'';
            if(radius&&seams.has(key))face.push(seams.get(key));
            else{
                face.push(data.length/6);
                if(radius)seams.set(key,data.length/6);
                data.push(...p,...normal);
            }
        }
        for(let b=0;b<n-1;b++)for(let a=0;a<n-1;a++){
            const j=b*n+a;
            indices.push(face[j],face[j+1],face[j+n],face[j+n],face[j+1],face[j+n+1]);
        }
    }
    return {data:new Float32Array(data),indices:new Uint16Array(indices)};
}
class Dots{
    constructor(){this.buf=new Float32Array(8*8192);this.n=0}
    glow(p,size,c,alpha=1){
        if(this.n>=8192)return;
        const i=this.n++*8,b=this.buf;
        b[i]=p[0];b[i+1]=p[1];b[i+2]=p[2];b[i+3]=size;
        b[i+4]=c[0];b[i+5]=c[1];b[i+6]=c[2];b[i+7]=alpha;
    }
}
class Renderer{
    constructor(canvas,exhibit=false){
        this.canvas=canvas;
        const gl=this.gl=canvas.getContext('webgl2',{alpha:exhibit,antialias:exhibit,depth:true,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
        if(!gl)throw Error('需要 WebGL 2。请在浏览器中开启图形加速，或使用新版 Edge / Chrome。');
        if(exhibit){
            this.smooth=this.mesh(cubeMesh(.32));
            this.display=this.program('object.vert','exhibit.frag');
            canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
            canvas.addEventListener('webglcontextrestored',()=>{
                this.smooth=this.mesh(cubeMesh(.32));
                this.display=this.program('object.vert','exhibit.frag');
            });
            return;
        }
        this.world=new Batch(14000);
        this.hands=new Batch(1900);
        this.props=new Batch(6000);
        this.props.robes=[];this.looms=[];
        this.sparks=new Dots();this.dustCloud=new Dots();
        this.lights=[];
        this.sun=this.key=SUN;this.climate=CLIMATES[0].map(x=>Array.isArray(x)?x.slice():x);
        // Driver capabilities are synchronous queries. Make them before
        // enqueuing any compiles so they never wait for a pending link.
        this.parallel=gl.getExtension('KHR_parallel_shader_compile');
        this.aniso=gl.getExtension('EXT_texture_filter_anisotropic');
        this.maxAniso=this.aniso?gl.getParameter(this.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1;
        this.pipeline=[];this.stageCache=new Map();
        // The opening shot uses the actual ivory architecture, sky and
        // compositing passes. Its first frame never needs a sea or a hand.
        this.playStages=[];
        const later=(vs,fs)=>{
            const slot={};
            this.playStages.push([vs,fs,slot]);
            return slot;
        };
        this.scene=later('object.vert','object.frag');
        this.pelagicProgram=later('pelagic.vert','pelagic.frag');
        this.school=[];this.mantles=new Map();this.bones=new Float32Array(96*4);
        this.gelProgram=later('slime.vert','slime.frag');
        this.gelDepth=later('slime.vert','block.frag');
        this.gels=[];this.gelBuffers=new Map();
        this.ivory=this.program('basilica.vert','basilica.frag');
        this.ivoryDepth=this.program('basilica.vert','block.frag');
        this.handSurface=later('object.vert','hand.frag');
        this.cloth=later('vestment.vert','vestment.frag');
        this.depthOnly=later('object.vert','block.frag');
        this.shadowProgram=later('object.vert','shadow.frag');
        this.groveSurface=later('grove.vert','grove.frag');
        this.groveDepth=later('grove.vert','shadow.frag');
        this.sky=this.program('screen.vert','sky.frag');
        this.door=later('seam.vert','seam.frag');
        this.blend=this.program('screen.vert','post.frag');
        this.bright=this.program('screen.vert','bright.frag');
        this.blur=this.program('screen.vert','blur.frag');
        this.points=this.program('particles.vert','particles.frag');
        this.dustProgram=later('particles.vert','dust.frag');
        this.atmosphere=this.program('screen.vert','air.frag');
        this.resolve=this.program('screen.vert','resolve.frag');
        this.tide=later('water.vert','water.frag');
        this.pyre=later('pyre.vert','pyre.frag');
        this.pyreData=new Float32Array(4*12);
        this.jitter=[0,0];this.prev=null;
        this.empty=gl.createVertexArray();
        this.cube=this.mesh(cubeMesh());
        this.rigid=this.mesh(cubeMesh(0,true));
        this.smooth=this.mesh(cubeMesh(.32));
        this.pointVao=gl.createVertexArray();
        gl.bindVertexArray(this.pointVao);
        this.dotVbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.dotVbo);
        for(let i=0;i<2;i++){
            gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);
        }
        gl.bindVertexArray(null);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
        this.quality=-1;this.frame=0;this.dirty=true;
        this.indices=0;this.objects=0;this.scale=1;
        this.lpos=new Float32Array(12);this.lcol=new Float32Array(12);this.lrad=new Float32Array(4);
        this.ash=[];const r=random(1113);
        for(let i=0;i<1100;i++)this.ash.push([r()*68,r()*43,r()*68,r(),r()*6.28]);
        this.stats={};
    }
    async load(defer=false,worldReady=null){
        this.worldReady=worldReady;
        if(defer&&typeof MeshStream!=='undefined')this.meshes=new MeshStream(this);
        const gl=this.gl;
        const tasks=[worldReady]; // The play batch links independently below.
        this.textures=new Map();
        for(const [field,rgb] of [['insignia',[0,0,0]],['duff',[113,116,109]],['cosmos',[16,24,37]],
                                   ['bark',[128,0,0]],['finish',[128,128,128]],['grove',[0,0,0]],['patina',[128,0,0]]]){
            const tex=this[field]=gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D,tex);
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([...rgb,255]));
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        }
        for(const [field,file] of [['mineral','mineral.webp'],['vault','vault.webp'],['alabaster','alabaster.webp']])
            tasks.push(this.texture(field,file));
        // Enqueue both batches up front with independent completion fences.
        // The title can be drawn while the more complex world shader links.
        tasks.push(this.finishLinks());
        if(!defer)tasks.push(this.prepareWorld(true));
        else if(this.parallel)this.primePlay();
        await Promise.all(tasks);
    }
    async finishLinks(){
        const gl=this.gl,links=this.pipeline,stages=this.stageCache,pending=this.parallel;
        this.pipeline=this.stageCache=null;
        try{
            gl.flush();
            if(pending)while(links.some(x=>x.shaders&&!gl.getProgramParameter(x.program,pending.COMPLETION_STATUS_KHR))){
                if(gl.isContextLost())throw Error('显卡上下文已中断');
                await new Promise(done=>setTimeout(done,5));
            }
            for(const x of links)if(x.shaders)this.linked(x);
        }finally{
            for(const s of stages.values())gl.deleteShader(s);
        }
    }
    primePlay(){
        if(!this.playReady){
            this.pipeline=[];this.stageCache=new Map();
            for(const [vs,fs,slot] of this.playStages)this.program(vs,fs,slot);
            this.playStages.length=0;
            this.playReady=this.finishLinks();
            this.playReady.catch(err=>console.warn('Shader preparation',err.message));
        }
        return this.playReady;
    }
    prepareWorld(farSea=false,coast=true){
        const tasks=[this.primePlay(),this.texture('insignia','insignia.png'),this.texture('finish','finish.webp'),
                     this.texture('patina','corrosion.webp')];
        if(coast)this.meshes?.request(24,26);
        if(coast)tasks.push(this.texture('grove','grove.webp'),this.texture('bark','rind.webp'),this.texture('duff','duff.webp'));
        if(farSea)tasks.push(this.warmSky());
        return Promise.all(tasks);
    }
    warmSky(){
        return this.texture('cosmos','starless.webp');
    }
    texture(field,file){
        let saved=this.textures.get(field);
        if(saved)return saved;
        const job=this.uploadTexture(field,file);
        this.textures.set(field,job);
        // A texture that was not decoded keeps its neutral swatch until the
        // next attempt. Required textures still reject the boot promise.
        job.catch(err=>{console.warn('Texture '+file,err.message);this.textures.delete(field)});
        return job;
    }
    async uploadTexture(field,file){
        const img=await surfaceImage(file);
        try{
            if(field==='grove'&&this.worldReady)await this.worldReady;
            this.commitTexture(field,img);
        }finally{img.close?.()}
    }
    commitTexture(field,img){
        const gl=this.gl;
        if(gl.isContextLost())throw Error('显卡上下文已中断');
        if(field==='grove'&&typeof LEAF_MASK==='undefined'){
            const proxy=document.createElement('canvas');proxy.width=proxy.height=256;
            const x=proxy.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(img,0,0,256,256);
            const pix=x.getImageData(0,0,256,256).data,mask=new Uint8Array(W.memory.buffer,W.plantAlpha(),65536);
            for(let j=0;j<mask.length;j++)mask[j]=pix[4*j+3];
        }
        const tex=this[field]||gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D,tex);
        // All glyphs sample only red. Keep the one-channel mask one-channel on the GPU.
        if(field==='insignia')gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,img);
        else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        const aniso=this.aniso;
        if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,min(field==='mineral'?8:4,this.maxAniso));
        this[field]=tex;this.prev=null;
        if(field==='grove')this.dirty=true;
    }
    program(vs,fs,u={}){
        const gl=this.gl,program=gl.createProgram();
        const shaders=[];
        for(const [name,kind] of [[vs,gl.VERTEX_SHADER],[fs,gl.FRAGMENT_SHADER]]){
            const saved=this.stageCache?.get(name);
            if(saved){
                shaders.push([name,saved]);gl.attachShader(program,saved);continue;
            }
            const dome=name==='water.frag'||name==='sky.frag'||name==='basilica.frag';
            const common=(dome||name==='object.frag'?SHADERS['astral.glsl']+'\n':'')+
                (dome?SHADERS['firmament.glsl']+'\n':'');
            const stage=SHADERS[name].replace('// @ivory',SHADERS['ivory.glsl']);
            const src='#version 300 es\n'+SHADERS['camera.glsl']+'\n'+common+stage;
            const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);
            shaders.push([name,s]);
            gl.attachShader(program,s);
            if(this.stageCache)this.stageCache.set(name,s);else gl.deleteShader(s);
        }
        gl.linkProgram(program);
        u.program=program;u.shaders=shaders;
        if(this.pipeline)this.pipeline.push(u);else this.linked(u);
        return u;
    }
    linked(u){
        const {program,shaders}=u,gl=this.gl;
        if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
            for(let [name,s] of shaders)if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(name+' '+gl.getShaderInfoLog(s));
            throw Error(gl.getProgramInfoLog(program));
        }
        delete u.shaders;
        gl.useProgram(program);
        for(let i=0,n=gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i<n;i++){
            const info=gl.getActiveUniform(program,i),key=info.name.replace('[0]','');
            u[key]=gl.getUniformLocation(program,key);
        }
        if(u.uPalette)gl.uniform3fv(u.uPalette,new Float32Array(PALETTE.flat()));
        return u;
    }
    mesh(shape){
        const gl=this.gl,vao=gl.createVertexArray();gl.bindVertexArray(vao);
        const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,shape.data,gl.STATIC_DRAW);
        for(let i=0;i<2;i++){
            gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,shape.plant?36:24,i*12);
        }
        if(shape.plant){gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,3,gl.FLOAT,false,36,24)}
        const ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,shape.indices,gl.STATIC_DRAW);
        const instance=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,instance);
        for(let i=0;i<3;i++){
            gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(2+i,1);
        }
        gl.bindVertexArray(null);
        return {vao,instance,count:shape.indices.length};
    }
    draw(mesh,data,count,first=0){
        if(!count)return;
        const gl=this.gl;gl.bindVertexArray(mesh.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER,mesh.instance);
        gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW,first*12,count*12);
        gl.drawElementsInstanced(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0,count);
    }
    architecture(count){
        if(!count)return;
        const n=W.rigidPrefix(count);
        this.draw(this.rigid,wasmBoxes,n);
        if(n<count)this.draw(this.cube,wasmBoxes,count-n,n);
    }
    illustrate(batch,t){
        const canvas=this.canvas,p=this.display,gl=this.gl;
        const ratio=min(2.6,max(1.64,devicePixelRatio),1320/max(1,canvas.clientWidth));
        const w=round(canvas.clientWidth*ratio),h=round(canvas.clientHeight*ratio);
        if(!w||!h||gl.isContextLost())return;
        if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
        gl.viewport(0,0,w,h);gl.useProgram(p.program);
        gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.enable(gl.CULL_FACE);
        gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform1i(p.uPass,2);
        gl.uniform2f(p.uTan,.166*w/min(w,h),.166*h/min(w,h));
        gl.uniform1f(p.uTime,t);
        this.draw(this.smooth,batch.buf,batch.n);
    }
    tex(unit,tex,uniform){
        const gl=this.gl;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(uniform,unit);
    }
    makeTex(w,h,depth=false,shadow=false){
        const g=this.gl,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);
        if(depth)g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,w,h,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);
        else g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);
        g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,!depth||shadow?g.LINEAR:g.NEAREST);
        g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,!depth||shadow?g.LINEAR:g.NEAREST);
        g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
        if(shadow){
            g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);
            g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_FUNC,g.LEQUAL);
        }
        return t;
    }
    target(w,h,depth=false,shadow=false){
        const g=this.gl,fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);
        let color=null,z=null;
        if(!shadow){
            color=this.makeTex(w,h);
            g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,color,0);
        }else{g.drawBuffers([g.NONE]);g.readBuffer(g.NONE)}
        if(depth){
            z=this.makeTex(w,h,true,shadow);
            g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,z,0);
        }
        if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('无法建立渲染缓冲');
        return {w,h,fb,color,z};
    }
    free(t){
        if(!t)return;
        const gl=this.gl;gl.deleteFramebuffer(t.fb);
        if(t.color)gl.deleteTexture(t.color);if(t.z)gl.deleteTexture(t.z);
    }
    bind(t){
        const g=this.gl;g.bindFramebuffer(g.FRAMEBUFFER,t?.fb||null);
        g.viewport(0,0,t?.w||this.w,t?.h||this.h);
    }
    resize(opts){
        const q=opts.quality,k=clamp(opts.resolution||1,.45,1.6);
        const ratio=min(devicePixelRatio,2.25)*k;
        const d=min(ratio,[1536,2560,4096][q]/max(innerWidth,innerHeight),sqrt([1.65e6,4.2e6,8.9e6][q]/(innerWidth*innerHeight)));
        const w=max(2,round(innerWidth*d*.5)*2),h=max(2,round(innerHeight*d*.5)*2);
        if(q!==this.quality){
            this.quality=q;
            if(!q){this.free(this.backdrop);this.backdrop=null}
            this.free(this.sunMap);
            this.ssize=[1024,2048,3072][q];this.extent=[100,121,145][q];
            this.sunMap=this.target(this.ssize,this.ssize,true,true);
            this.dirty=true;
        }
        if(w===this.w&&h===this.h&&!!this.accum===(q===2))return;
        for(let target of [this.main,this.bloom,this.temp,this.mist,this.accum,this.history])this.free(target);
        this.w=this.canvas.width=w;this.h=this.canvas.height=h;
        this.main=this.target(w,h,true);
        this.free(this.nearLayer);this.nearLayer=null;
        this.free(this.beyond);this.beyond=null;
        this.free(this.backdrop);this.backdrop=null;
        this.free(this.mirror);this.mirror=null;
        const sw=max(1,w>>2),sh=max(1,h>>2);
        this.bloom=this.target(sw,sh);
        this.temp=this.target(sw,sh);
        this.mist=this.target(sw,sh);
        this.history=q===2?this.target(w,h):null;
        this.accum=q===2?this.target(w,h):null;
        this.prev=null;
    }
    use(p,c,t){
        // A fast resume or a skipped prologue can reach the world before
        // the idle link pass. Resolve only the program that is needed now.
        if(!p.program)this.primePlay();
        if(p.shaders)this.linked(p);
        const g=this.gl;g.useProgram(p.program);
        if(p.uEye)g.uniform3fv(p.uEye,c.eye);
        if(p.uAquarium)g.uniform1f(p.uAquarium,this.aquarium?1:0);
        if(p.uCoast)g.uniform1f(p.uCoast,this.atSea?1:0);
        if(p.uTower)g.uniform1f(p.uTower,this.tower||0);
        if(p.uSeason)g.uniform1f(p.uSeason,this.season||0);
        if(p.uIvory)this.tex(10,this.alabaster,p.uIvory);
        if(p.uHalf)g.uniform1f(p.uHalf,this.side||1);
        if(p.uGrove)g.uniform1f(p.uGrove,this.garden||0);
        if(p.uReflection)g.uniform1f(p.uReflection,this.reflecting?1:0);
        if(p.uVoid)g.uniform1f(p.uVoid,this.night||0);
        if(p.uQuiet)g.uniform1f(p.uQuiet,this.quiet||0);
        if(p.uHouse)g.uniform4fv(p.uHouse,this.dormitory);
        if(p.uGravity)g.uniform3fv(p.uGravity,this.gravity||Y);
        if(p.uLeaves)this.tex(4,this.grove,p.uLeaves);
        if(p.uCosmos)this.tex(5,this.cosmos,p.uCosmos);
        if(p.uPatina)this.tex(6,this.patina,p.uPatina);
        if(p.uDuff)this.tex(7,this.duff,p.uDuff);
        if(p.uBark)this.tex(8,this.bark,p.uBark);
        if(p.uFinish)this.tex(9,this.finish,p.uFinish);
        if(p.uRight)g.uniform3fv(p.uRight,c.r);
        if(p.uUp)g.uniform3fv(p.uUp,c.u);
        if(p.uFront)g.uniform3fv(p.uFront,c.f);
        if(p.uTan)g.uniform2f(p.uTan,c.tx,c.ty);
        if(p.uJitter)g.uniform2fv(p.uJitter,this.jitter);
        if(p.uSun)g.uniform3fv(p.uSun,this.sun);
        if(p.uKey)g.uniform3fv(p.uKey,this.key);
        if(p.uSC){
            g.uniform3fv(p.uSC,this.sc);g.uniform3fv(p.uSR,this.sr);g.uniform3fv(p.uSU,this.su);
            g.uniform2f(p.uSS,1/this.extent,1/this.ssize);
        }
        if(p.uInvRes)g.uniform2f(p.uInvRes,1/this.w,1/this.h);
        if(p.uTime)g.uniform1f(p.uTime,t);
        if(p.uQuality)g.uniform1i(p.uQuality,this.quality);
        if(p.uZenith||p.uFog||p.uHorizon||p.uLight){
            const air=this.low?LOW_AIR:HIGH_AIR,k=this.low*.98+this.high*.84;
            for(let i=0;i<4;i++){
                const key=['uZenith','uHorizon','uFog','uLight'][i];
                if(p[key])g.uniform3fv(p[key],lerp3(this.climate[i],air[i],k));
            }
        }
        if(p.uAir)g.uniform2f(p.uAir,this.low,this.high);
        if(p.uFogScale)g.uniform1f(p.uFogScale,this.climate[4]*(1+.261*this.low-.262*this.high));
        return p;
    }
    cast(c,t){
        const g=this.gl;
        this.sc=plus(c.eye,c.f,21).map(x=>round(x/6)*6);
        this.sr=norm(cross(this.key,Y));this.su=cross(this.sr,this.key);
        this.bind(this.sunMap);
        g.enable(g.DEPTH_TEST);g.depthMask(true);g.enable(g.CULL_FACE);
        g.cullFace(g.BACK);g.depthFunc(g.LESS);
        g.clear(g.DEPTH_BUFFER_BIT);
        g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1.48,1.6);
        let n=0;
        if(this.tower)n=this.basilica.draw(c,t,1);
        else{
            const p=this.use(this.shadowProgram,c,t);
            g.uniform1i(p.uPass,1);
            n=W.shadows(...this.sc,...this.key,this.extent,this.quality===0?.21:.065);
            drawGrove(this,p,c,t,n,1);
        }
        g.disable(g.POLYGON_OFFSET_FILL);
        this.shadowCount=n;this.dirty=false;
    }
    light(p,c,r){
        if(this.lights.length<4)this.lights.push([p,c,r]);
    }
    begin(){
        this.hands.edge=null;
        this.gels.length=this.school.length=this.props.robes.length=0;
        this.world.reset();this.props.reset();this.hands.reset();this.sparks.n=0;this.dustCloud.n=0;this.lights.length=0;
    }
    dust(c,t){
        const eye=c.eye,n=this.quality===0?400:1100;
        const color=this.tower?[1,.96,.87]:lerp3([.876,.945,.994],this.low?[.384,.721,.938]:[.978,.985,1],this.low+this.high);
        const silence=1.-.81*max(this.night||0,this.quiet||0);
        const rain=clamp(this.low*1.3+this.water*.78),wind=1+this.high*3.4;
        for(let i=0;i<n;i++){
            const a=this.ash[i],h=a[4]+t*.4;
            const v=[mod(a[0]-eye[0]+t*.65*wind+sin(h)+34,68)-34,mod(a[1]-eye[1]-t*(.37+a[3]*.4)*(1+this.high)+cos(h)+21,43)-21,mod(a[2]-eye[2]+t*.22+34,68)-34];
            if(dot(v,c.f)<.1)continue;
            let fade=clamp((33-len(v))*.09);
            if(fade>0)this.sparks.glow(add(eye,v),(.024+a[3]*.085)*(1+this.high*.42),color,silence*fade*(.52+.29*sin(h)));
            if(rain>.002&&i%3===0){
                const y=mod(a[1]-eye[1]+t*(6.4+3.5*a[3])+21,43)-21;
                const drop=[a[0],y,a[2]];
                drop[0]=mod(a[0]-eye[0]+34,68)-34;
                drop[2]=mod(a[2]-eye[2]+34,68)-34;
                let size=.18+.27*a[3];
                if(len(drop)<26&&dot(c.f,drop)>.14)this.sparks.glow(add(eye,drop),-size,[.51,.958,1],rain*.765*clamp((26-len(drop))*.16));
            }
        }
    }
    quad(){this.gl.bindVertexArray(this.empty);this.gl.drawArrays(this.gl.TRIANGLES,0,3)}
    gateView(c,t,gate){
        // Use the same camera projection for the aperture and its remote view.
        // The near side of the destination plane is clipped in the scene shader.
        if(!gate)return null;
        const center=plus(gate.a,Y,2.73),v=sub(center,c.eye);
        let z=dot(v,c.f);
        if(z< -3.6||abs(dot(v,c.r))>max(0,z)*c.tx+5.6||abs(dot(v,c.u))>max(0,z)*c.ty+5.6)return null;
        const gl=this.gl,full=len(v)<42;
        if(!this.beyond){
            const ratio=[.41,.54,.75][this.quality];
            this.beyond=this.target(max(32,round(this.w*ratio)),max(32,round(this.h*ratio)),true);
        }
        if(!full)return {gate,full:false};
        const dest={...c,eye:plus(c.eye,Y,gate.rise)},sign=c.eye[2]<gate.a[2]?1:-1;
        let atmosphere=this.climate,low=this.low,high=this.high;
        this.climate=CLIMATES[areaAt(gate.to)];
        this.low=1-exp(-max(0,-dest.eye[1]-18)/142);
        this.high=1-exp(-max(0,dest.eye[1]-71)/163);
        this.bind(this.beyond);
        gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
        gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.depthFunc(gl.LESS);
        gl.clearColor(.3,.36,.43,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        let p=this.use(this.scene,dest,t);
        gl.uniform1i(p.uPass,0);
        this.tex(0,this.mineral,p.uTex);this.tex(1,this.insignia,p.uSeal);this.tex(2,this.sunMap.z,p.uShadow);
        gl.uniform2f(p.uCut,gate.b[2],sign);
        gl.uniform1f(p.uScan,-1);gl.uniform1f(p.uLamp,0);
        this.lrad.fill(0);gl.uniform1fv(p.uFlashRadius,this.lrad);
        const count=W.view(...dest.eye,...dest.f,dest.tx*1.08,dest.ty*1.08,314,1.82*dest.ty/this.beyond.h);
        this.architecture(count);
        gl.uniform2f(p.uCut,0,0);
        gl.disable(gl.CULL_FACE);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);
        p=this.use(this.sky,dest,t);this.tex(0,this.vault,p.uVault);this.quad();
        this.climate=atmosphere;this.low=low;this.high=high;
        return {gate,full:true};
    }
    drawPyres(c,t){
        if(!this.blazes.length)return;
        const gl=this.gl,p=this.use(this.pyre,c,t);
        this.tex(0,this.vault,p.uVault);
        gl.uniform4fv(p.uPyres,this.pyreData);
        gl.bindVertexArray(this.empty);
        gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.blazes.length);
        gl.disable(gl.BLEND);
    }
    drawReflection(c,t,fx={}){
        const gl=this.gl,level=seaLevel(this.side);
        if((c.eye[1]-level)*this.side<.04||abs(c.eye[1]-level)>293)return false;
        const sx=c.r[1]*this.side*c.tx,sy=c.u[1]*this.side*c.ty;
        const mid=c.f[1]*this.side-2*(sx*this.jitter[0]+sy*this.jitter[1]);
        if(mid-abs(sx)-abs(sy)>.001)return false;
        const span=hypot(1,c.tx,c.ty);
        // For a solid floor, only rays grazing its rim can reach the water.
        // Wide lenses can place the floor inside the near plane at a corner.
        const slope=span<8&&this.night<.96&&W.waterSlope?W.waterSlope(...c.eye,this.side):1;
        const reach=slope*span*1.016+.003;
        if(mid+abs(sx)+abs(sy)<-reach)return false;
        if(!this.mirror){
            const ratio=[.267,.387,.541][this.quality];
            this.mirror=this.target(max(32,round(this.w*ratio)),max(32,round(this.h*ratio)),true);
        }
        const flip=v=>[v[0],-v[1],v[2]];
        const view={...c,f:flip(c.f),r:flip(c.r),u:flip(c.u),eye:[c.eye[0],level*2-c.eye[1],c.eye[2]]};
        this.reflecting=true;
        this.bind(this.mirror);
        gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
        gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);gl.depthFunc(gl.LESS);
        gl.clearColor(.28,.38,.41,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        // Bound the projected ocean even during a roll. The overscan includes
        // wave distortion and a bilinear footprint on either tide face.
        const w=this.mirror.w,h=this.mirror.h;
        // |wave.xy| is bounded by .5*(1+.75+.53) per component plus
        // the wake. Bound both offsets in water.frag before the UV clamp.
        const wave=1.14+abs(fx.splash||0),swell=.33*Math.SQRT2*wave;
        const factor=.84*(.28+.72*slope)*swell;
        const px=min(.089,.126*factor+.006*wave)+2/w;
        const py=min(.165,.397*factor+.031*wave)+2/h;
        const extra=2*(abs(sx)*px+abs(sy)*py);
        let x0=0,y0=0,x1=w,y1=h;
        if(abs(sy)>.0001){
            const a=(1+(abs(sx)-mid)/sy)*.5,b=(1-(reach+abs(sx)+mid)/sy)*.5;
            y0=max(0,floor((min(a,b)-py)*h));y1=min(h,Math.ceil((max(a,b)+py)*h));
        }
        if(abs(sx)>.0001){
            const a=(1+(abs(sy)-mid)/sx)*.5,b=(1-(reach+abs(sy)+mid)/sx)*.5;
            x0=max(0,floor((min(a,b)-px)*w));x1=min(w,Math.ceil((max(a,b)+px)*w));
        }
        gl.enable(gl.SCISSOR_TEST);gl.scissor(x0,y0,max(0,x1-x0),max(0,y1-y0));
        let p=this.use(this.scene,view,t);
        gl.uniform1i(p.uPass,0);
        gl.uniform1i(p.uQuality,0);
        this.tex(0,this.mineral,p.uTex);this.tex(1,this.insignia,p.uSeal);this.tex(2,this.sunMap.z,p.uShadow);
        gl.uniform2f(p.uCut,0,0);
        gl.uniform1f(p.uScan,-1);gl.uniform1f(p.uLamp,0);
        this.lrad.fill(0);gl.uniform1fv(p.uFlashRadius,this.lrad);
        const count=W.orientedView(...view.eye,...view.f,...view.r,c.tx*1.04,c.ty*1.04,
            min(this.seaRange,[642,846,1190][this.quality]),1.64*c.ty/this.mirror.h,this.side,slope<1?reach+extra:0);
        drawGrove(this,p,view,t,count,0);
        if(this.quality>0)this.draw(this.cube,this.world.buf,this.world.n);
        gl.cullFace(gl.BACK);gl.disable(gl.CULL_FACE);
        if(this.quality>0&&this.school.length)drawSchool(this,view,t,fx);
        if(this.quality>0&&this.gels.length)drawGels(this,view,t,fx);
        gl.depthMask(false);gl.depthFunc(gl.LEQUAL);
        p=this.use(this.sky,view,t);this.tex(0,this.vault,p.uVault);this.quad();
        this.drawPyres(view,t);
        gl.disable(gl.SCISSOR_TEST);
        this.reflecting=false;
        return true;
    }
    drawTide(c,t,fx,mirrored){
        const above=(c.eye[1]-seaLevel(this.side))*this.side;
        if(above<.001||above>=291)return;
        const gl=this.gl,p=this.use(this.tide,c,t);
        this.tex(0,this.mineral,p.uTex);this.tex(1,this.vault,p.uVault);
        this.tex(3,mirrored?this.mirror.color:this.vault,p.uReflectionMap);
        gl.uniform1f(p.uHasMirror,mirrored?1:0);
        gl.uniform1f(p.uStep,fx.splash||0);
        gl.uniform3fv(p.uFoot,fx.foot||c.eye);
        this.quad();
    }
    render(c,t,opts,fx={}){
        const gl=this.gl;
        this.resize(opts);
        this.tower=fx.tower||0;
        this.season=this.tower>1?fx.season||0:0;
        this.atSea=!this.tower&&!!W.isSea();
        this.side=this.atSea&&c.eye[1]>TIDE_ZERO+.5*TIDE_SPAN?-1:1;
        this.garden=fx.garden||0;this.quiet=fx.quiet||0;
        this.gravity=fx.gravity||[0,this.side,0];
        this.dormitory=fx.dormitory||[0,0,0,-1];
        const coastDistance=this.atSea?W.quietSea(c.eye[0],c.eye[2]):Infinity;
        if(coastDistance<6.12&&!this.textures.has('cosmos'))this.warmSky();
        this.night=this.atSea?1-smooth(1.28,5.91,coastDistance):0;
        if(this.tower){
            this.low=this.high=0;
            this.climate=this.tower===1?IVORY_AIR[0]:NAVE_AIR[this.season];
            if(!this.basilica)this.basilica=new Basilica(this);
            this.basilica.prepare(this.tower-1);
        }else if(this.atSea){
            this.low=0;this.high=0;
            this.seaRange=mix([1150,1520,1880][this.quality],702,smooth(.54,1,this.night));
            this.blazes=seaFires(c.eye,this.side);
            this.blazes.forEach(({p,size},i)=>{
                this.pyreData.set([...p,this.side*size],4*i);
                if(dist(c.eye,p)<31)this.light(plus(p,Y,this.side*1.48),[1.12,.336,.09],15);
            });
            const light=clamp((c.eye[1]-TIDE_ZERO-99)/430);
            this.climate=STRAND_AIR.map((a,i)=>i===4?mix(1,1.06,light):
                lerp3(lerp3(lerp3(a,OTHER_AIR[i],light),GROVE_AIR[i],this.garden),NIGHT_AIR[i],this.night));
        }else{
            this.low=1-exp(-max(0,-c.eye[1]-18)/142);
            this.high=1-exp(-max(0,c.eye[1]-71)/163);
        }
        const nextSun=this.atSea?norm([-.271,.425*clamp((TIDE_ZERO+TIDE_SPAN*.5-c.eye[1])*.008,-1,1),-1]):SUN;
        // Light enters the walled valley from the long gap over the trees.
        // The eclipse keeps its position while that opening becomes the key.
        this.sun=this.tower?norm(this.tower===1?[-.91,.693,-1]:this.tower===9?[0,.413,-1]:[-.39,.55,-1]):nextSun;
        const key=this.tower?norm(this.tower===1?[-.96,.62,.42]:[-.78,.84,-.46]):this.garden>.001?norm(lerp3(nextSun,[-.678,.983*this.side,-.108],smooth(0,.85,this.garden))):nextSun;
        if(dot(key,this.key)<.99992){this.key=key;this.dirty=true}
        this.water=fx.water||0;
        this.frame++;
        const prev=this.prev,accumulate=this.quality===2;
        const reproject=accumulate&&prev&&prev.print===!!fx.frontispiece&&
            dist(c.eye,prev.eye)<3.8&&dot(c.f,prev.f)>.91&&abs(prev.ty-c.ty)<.045;
        // Eight subpixel positions. History is reconstructed in camera space,
        // allowing fine cables and masonry to survive sub-pixel motion.
        const j=this.frame%8;
        this.jitter=accumulate?[[.0625,-.1875,.3125,-.4375,.1875,-.0625,.4375,-.3125][j]/this.w,
            [-.1875,.1875,.4375,-.0625,-.4375,-.3125,.0625,.3125][j]/this.h]:[0,0];
        if(this.dirty||dist(plus(c.eye,c.f,21),this.sc)>23)this.cast(c,t);
        const door=this.gateView(c,t,fx.gate);
        const mirrored=this.atSea&&this.drawReflection(c,t,fx);
        this.bind(this.main);
        gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
        gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.depthFunc(gl.LESS);
        gl.clearColor(.5,.6,.64,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        const limit=this.tower?2420:this.atSea?this.seaRange:[545,740,950][this.quality];
        const count=this.tower?0:W.orientedView(...c.eye,...c.f,...c.r,c.tx*1.06,c.ty*1.06,limit,.67*c.ty/this.h,0);
        this.objects=count;this.indices=0;
        if(this.tower)this.objects=this.basilica.draw(c,t,0,fx);
        this.blockers=0;
        if(this.night<.96&&count>3200){
            this.blockers=W.blockersForView(count,...c.eye,this.blockThreshold??.00048);
            if(this.blockers){
                const depth=this.use(this.depthOnly,c,t);
                gl.uniform1i(depth.uPass,0);
                // Bias only the preliminary pass. Coplanar faces retain the
                // original draw order and a cut reveals its new depth at once.
                gl.colorMask(false,false,false,false);
                gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(0.,2.);
                this.draw(this.rigid,wasmBlockers,this.blockers);
                gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);
            }
        }
        let p;
        if(count||this.world.n||this.props.n){
            p=this.use(this.scene,c,t);
            gl.uniform1i(p.uPass,0);
            this.tex(0,this.mineral,p.uTex);this.tex(1,this.insignia,p.uSeal);this.tex(2,this.sunMap.z,p.uShadow);
            this.lrad.fill(0);this.lcol.fill(0);
            for(let i=0;i<this.lights.length;i++){
                let [pos,col,r]=this.lights[i];
                this.lpos.set(pos,i*3);this.lcol.set(col,i*3);this.lrad[i]=r;
            }
            gl.uniform3fv(p.uFlashPos,this.lpos);gl.uniform3fv(p.uFlashCol,this.lcol);gl.uniform1fv(p.uFlashRadius,this.lrad);
            gl.uniform1f(p.uScan,fx.scan??-1);gl.uniform3fv(p.uScanOrigin,fx.scanOrigin||O);
            gl.uniform1f(p.uLamp,fx.lamp||0);
            drawGrove(this,p,c,t,count,0,fx);
            this.draw(this.cube,this.world.buf,this.world.n);
            this.draw(this.smooth,this.props.buf,this.props.n);
        }
        gl.disable(gl.CULL_FACE);
        if(this.props.robes.length)drawVestments(this,c,t,fx);
        if(this.school.length)drawSchool(this,c,t,fx);
        if(this.atSea)this.drawTide(c,t,fx,mirrored);
        if(door){
            const portal=this.use(this.door,c,t);
            gl.uniform3fv(portal.uSeam,door.gate.a);
            this.tex(0,this.beyond.color,portal.uBeyond);
            gl.uniform1f(portal.uOpen,door.full?1:0);
            gl.bindVertexArray(this.empty);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        }
        gl.depthFunc(gl.LEQUAL);gl.depthMask(false);
        p=this.use(this.sky,c,t);this.tex(0,this.vault,p.uVault);this.quad();
        if(this.gels.length){
            drawGels(this,c,t,fx);gl.depthMask(false);gl.depthFunc(gl.LEQUAL);
        }
        if(this.atSea)this.drawPyres(c,t);
        this.dust(c,t);
        if(this.dustCloud.n){
            p=this.use(this.dustProgram,c,t);this.tex(0,this.vault,p.uVault);
            gl.bindVertexArray(this.pointVao);gl.bindBuffer(gl.ARRAY_BUFFER,this.dotVbo);
            gl.bufferData(gl.ARRAY_BUFFER,this.dustCloud.buf,gl.STREAM_DRAW,0,this.dustCloud.n*8);
            gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
            gl.drawArrays(gl.POINTS,0,this.dustCloud.n);gl.disable(gl.BLEND);
        }
        if(this.sparks.n){
            p=this.use(this.points,c,t);
            gl.bindVertexArray(this.pointVao);gl.bindBuffer(gl.ARRAY_BUFFER,this.dotVbo);
            gl.bufferData(gl.ARRAY_BUFFER,this.sparks.buf,gl.STREAM_DRAW,0,this.sparks.n*8);
            gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.drawArrays(gl.POINTS,0,this.sparks.n);gl.disable(gl.BLEND);
        }
        gl.depthMask(true);
        // Stable subpixel coverage for hands and instruments. This buffer is
        // never needed on the title, the map, on low/medium, or in clean view.
        // At native 4K the final pixel footprint is already small enough.
        const separate=this.hands.n>0&&this.quality===2&&this.w*this.h<=2690000;
        if(this.hands.n){
            if(separate){
                if(!this.nearLayer){
                    const k=min(2,4096/max(this.w,this.h),sqrt(4670000/(this.w*this.h)));
                    this.nearLayer=this.target(round(this.w*k),round(this.h*k),true);
                }
                this.bind(this.nearLayer);
                gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
            }
            p=this.use(this.handSurface,c,t);
            gl.uniform1i(p.uPass,2);
            const aspect=c.tx/c.ty,handX=max(.59,aspect*.6494);
            gl.uniform2f(p.uTan,handX,handX/aspect);
            this.tex(0,this.mineral,p.uTex);this.tex(1,this.insignia,p.uSeal);
            gl.enable(gl.CULL_FACE);gl.depthFunc(gl.LESS);
            this.draw(this.smooth,this.hands.buf,this.hands.n);
            const edge=this.hands.edge;
            if(edge){
                const key=edge.heavy?'saberMesh':'swordMesh';
                this[key]??=this.mesh(bladeMesh(edge.heavy));
                this.draw(this[key],edge.instance,1);
            }
        }
        gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);
        if(this.quality>0){
            this.bind(this.mist);p=this.use(this.atmosphere,c,t);
            this.tex(0,this.main.color,p.uScene);this.tex(1,this.main.z,p.uDepth);
            this.tex(2,this.sunMap.z,p.uShadow);this.tex(3,this.vault,p.uVault);
            this.quad();
        }
        let scene=this.main.color;
        if(accumulate){
            this.bind(this.accum);p=this.use(this.resolve,c,t);
            this.tex(0,scene,p.uScene);this.tex(1,this.main.z,p.uDepth);
            this.tex(2,this.history.color,p.uLast);
            const a=reproject?prev:c;
            gl.uniform3fv(p.uMotion,sub(c.eye,a.eye));
            gl.uniform3fv(p.uLastRight,mul(a.r,.5/a.tx));
            gl.uniform3fv(p.uLastUp,mul(a.u,.5/a.ty));
            gl.uniform3fv(p.uLastFront,a.f);
            gl.uniform1f(p.uWeight,reproject?.81:0);
            this.quad();
            scene=this.accum.color;
            [this.history,this.accum]=[this.accum,this.history];
            this.prev={...c,eye:c.eye.slice(),print:!!fx.frontispiece};
        }
        this.bind(this.bloom);p=this.use(this.bright,c,t);
        this.tex(0,scene,p.uScene);this.quad();
        p=this.use(this.blur,c,t);
        this.bind(this.temp);this.tex(0,this.bloom.color,p.uScene);gl.uniform2f(p.uStep,1.24/this.bloom.w,0);this.quad();
        this.bind(this.bloom);this.tex(0,this.temp.color,p.uScene);gl.uniform2f(p.uStep,0,1.24/this.bloom.h);this.quad();
        this.bind(null);
        p=this.use(this.blend,c,t);
        this.tex(0,scene,p.uScene);this.tex(1,this.main.z,p.uDepth);this.tex(2,this.bloom.color,p.uBloom);
        this.tex(3,this.mist.color,p.uMist);
        this.tex(4,separate?this.nearLayer.color:this.vault,p.uNearLayer);
        gl.uniform1i(p.uSeparate,+separate);
        gl.uniform1f(p.uPrint,fx.frontispiece?1:0);
        if(p.uDissolve)gl.uniform1f(p.uDissolve,fx.dissolve||0);
        let dp=dot(c.f,this.sun);
        gl.uniform2f(p.uSunPos,dp>0?.5+dot(this.sun,c.r)/(2*dp*c.tx):5,dp>0?.5+dot(this.sun,c.u)/(2*dp*c.ty):5);
        gl.uniform1f(p.uHurt,fx.hurt||0);gl.uniform1f(p.uPulse,fx.pulse||0);gl.uniform1f(p.uFade,fx.fade??1);
        gl.uniform1f(p.uGrain,opts.grain?.024:0);gl.uniform1f(p.uExposure,opts.exposure||1);
        this.quad();
    }
}
