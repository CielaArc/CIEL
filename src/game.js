const WORLD_PITCH=162, LEVEL_STEP=108, SAVE_KEY='lacuna.city.1', OPT_KEY='lacuna.settings.1';
const idOf=(x,y,z)=>x+','+y+','+z;
const xyzOf=id=>id.split(',').map(Number);
const cellCenter=(x,y,z)=>[x*WORLD_PITCH,y*LEVEL_STEP,z*WORLD_PITCH];
// A Menger mass spans y = -14 … 94 m. Its roof belongs to the plaza below it.
const cellAt=p=>[round(p[0]/WORLD_PITCH),floor((p[1]+14)/LEVEL_STEP),round(p[2]/WORLD_PITCH)];
function chamberAt(p){
    const x=floor(p[0]/WORLD_PITCH),z=floor(p[2]/WORLD_PITCH),y=floor((p[1]+14)/LEVEL_STEP);
    const dx=abs(p[0]-x*WORLD_PITCH-81),dz=abs(p[2]-z*WORLD_PITCH-81),dy=p[1]-y*LEVEL_STEP;
    if(dy>=-5&&dy<45&&max(dx,dz)<36&&min(dx,dz)<18.5&&(W.cellInfo(x,y,z)&8))return [x,y,z];
    return null;
}
const wayPoint=(c,type)=>type===4?add(cellCenter(...c),[-21.32,1.87,56]):type===3?plus(seamPos(c),Y,2.41):type===1?plus(summitOf(c),Y,1.78):type===2?add(cellCenter(...c),[81,24.23,81]):add(cellCenter(...c),[0,1.64,0]);
const wayTitle=(c,type)=>type===4?'藏印室':type===3?'折隙门':type===2?'回声室':type===1?'天穹台':AREAS[areaAt(c)][0];
const areaAt=cell=>W.cellInfo(...cell)>>4;
const seamPos=cell=>add(cellCenter(...cell),[-8.86,0,8.135]);
const summitOf=cell=>{W.summit(...cell);return Array.from(wasmResults.slice(0,3))};
const CITY_FORM=0,REEF_FORM=1,GEL_FORM=2;
const foeName=(kind,form)=>form===GEL_FORM?GELS[kind][0]:form===REEF_FORM?PELAGIC[kind][0]:ENEMIES[kind].name;
const DEFAULT_OPTS={quality:2,resolution:1,sensitivity:1,volume:.52,music:.55,exposure:1,fov:70,motion:true,grain:true,peace:false,invert:false,autoResolution:true,compass:true,showRelic:false,form:GEL_FORM,hands:0};
const BLADES=[null,
    {name:'十字剑',skill:'圣痕',cost:24,cool:3.2,period:[.4,.45,.61],damage:[57,65,99],reach:5.8},
    {name:'双手刀',skill:'月蚀',cost:38,cool:4.7,period:[.73,.92],damage:[124,193],reach:7.1}
];
function loadStore(key){
    try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function putStore(key,val){
    try{localStorage.setItem(key,JSON.stringify(val));return true}catch{return false}
}
// A chronological damage log split into bounded spatial pages. A page closes
// on a long trip even if not full. Rehydrating nearby pages preserves CSG order.
const PAGE_SIZE=384,LOCAL_CUTS=65536,ARCHIVE_LIMIT=64*1024*1024;
// One full legacy block is still accepted when importing a single-page v1 world.
const MAX_PAGE_CHARS=4*Math.ceil(LOCAL_CUTS*16/3);
const decodeCuts=base64=>{
    if(Uint8Array.fromBase64){
        const data=Uint8Array.fromBase64(base64);
        if(data.byteLength%16)throw Error('破坏记录长度无效');
        return new Float32Array(data.buffer,data.byteOffset,data.byteLength/4);
    }
    const raw=atob(base64),bytes=new Uint8Array(raw.length);
    for(let j=0;j<bytes.length;j++)bytes[j]=raw.charCodeAt(j);
    return new Float32Array(bytes.buffer);
};
class DamageLog{
    constructor(save){
        this.pages=[];this.live=0;this.size=0;this.revision=0;this.packVersion=-1;
        for(const str of [...(save.sheets||[]),save.scars])if(str)this.append(decodeCuts(str));
    }
    append(values){
        let page=this.pages.at(-1);
        for(let i=0;i<values.length;i+=4){
            const x=values[i],y=values[i+1],z=values[i+2],r=values[i+3];
            if(!page||page.n>=PAGE_SIZE*4||abs(x-page.x)>275||abs(z-page.z)>275||abs(y-page.y)>252){
                page={x,y,z,min:[x,y,z],max:[x,y,z],n:0,buf:new Float32Array(PAGE_SIZE*4),str:null};
                this.pages.push(page);
            }
            page.str=null;
            for(let k=0;k<3;k++){
                page.min[k]=min(page.min[k],values[i+k]-r);
                page.max[k]=max(page.max[k],values[i+k]+r);
            }
            page.buf[page.n++]=x;page.buf[page.n++]=y;page.buf[page.n++]=z;page.buf[page.n++]=r;
            this.size++;
        }
        if(values.length)this.revision++;
    }
    capture(){
        const n=W.damageCount();
        if(n>this.live)this.append(wasmCuts.subarray(4*this.live,4*n));
        this.live=n;
    }
    save(s){
        this.capture();
        if(this.packVersion===this.revision)return;
        let arr=this.pages.map(a=>a.str||(a.str=base64bytes(new Uint8Array(a.buf.buffer,0,a.n*4))));
        s.scars=arr.pop()||'';s.sheets=arr;
        this.packVersion=this.revision;
    }
    start(seed,p,quality){
        this.center=p.slice();
        const distance=a=>max(...a.min.map((v,k)=>max(0,v-p[k],p[k]-a.max[k])*(k===1?1.31:1)));
        // Endpoints of a fold 324 m apart must both remain in the active set.
        const pages=this.size<12288?this.pages:this.pages.filter(a=>distance(a)<1270);
        let n=pages.reduce((v,a)=>v+a.n/4,0),chosen=pages;
        this.crowded=n>LOCAL_CUTS-2048;
        if(this.crowded){
            // Keep the newest nearby pages when the whole horizon exceeds
            // the kernel's resident budget. The full log remains in the save.
            let selection=new Set(),left=LOCAL_CUTS-2048;
            for(const a of pages.slice().reverse().sort((a,b)=>distance(a)-distance(b))){
                if(a.n/4>left)continue;
                selection.add(a);left-=a.n/4;
            }
            chosen=pages.filter(a=>selection.has(a));
        }
        let cursor=0;
        for(const a of chosen){wasmCuts.set(a.buf.subarray(0,a.n),cursor);cursor+=a.n}
        this.live=cursor/4;
        W.start(seed,this.live,quality,...p);
    }
    stream(seed,p,quality){
        const n=W.damageCount();
        if(n>LOCAL_CUTS-384||(this.size>12288&&(this.crowded?dist(p,this.center)>68:dist(p,this.center)>231))){
            this.capture();this.start(seed,p,quality);return 1;
        }
        return W.stream(...p,quality);
    }
    // Pick cavities directly, including empty space left after a bridge vanishes.
    closest(o,d){
        this.capture();
        let best=1e9,point=null;
        for(let a of this.pages){
            if(a.min.some((v,k)=>v>o[k]+141||a.max[k]<o[k]-141))continue;
            for(let j=0;j<a.n;j+=4){
                const q=a.buf.subarray(j,j+3),v=sub(q,o),len2=dot(v,v),front=dot(v,d);
                if(len2>127*127)continue;
                const offset=sqrt(max(0,len2-front*front)),r=a.buf[j+3];
                const aimed=front>0&&offset<max(2.3,r*1.34+front*.047);
                if(!aimed&&len2>17*17)continue;
                let score=aimed?max(.06,offset-r*.58)*3+front*.16:55+sqrt(len2);
                if(score<best){best=score;point=[...q]}
            }
        }
        return point;
    }
    mend(center,radius){
        this.capture();
        const old=this.pages,total=this.size;
        this.pages=[];this.size=0;
        for(let a of old){
            if(a.min.some((v,k)=>v>center[k]+radius||a.max[k]<center[k]-radius)){
                this.pages.push(a);this.size+=a.n/4;continue;
            }
            const f=a.buf;let k=0;
            for(let j=0;j<a.n;j+=4){
                const d2=(f[j]-center[0])**2+(f[j+1]-center[1])**2+(f[j+2]-center[2])**2;
                if(d2>(radius+f[j+3])**2){for(let b=0;b<4;b++)f[k++]=f[j+b]}
            }
            if(k)this.append(f.subarray(0,k));
        }
        this.revision++;return total-this.size;
    }
}

// Small saves use a single synchronous write. For larger worlds, sealed pages
// move to IndexedDB and only the newest pages and player state stay in the head.
// A new head is published only after the matching transaction has committed.
class SaveVault{
    constructor(){
        this.db=null;this.pages=[];this.id='';this.serial=0;
        this.pending=null;this.active=false;this.warned=false;
    }
    connect(){
        if(this.db)return Promise.resolve(this.db);
        if(this.opening)return this.opening;
        this.opening=new Promise((resolve,reject)=>{
            let req=indexedDB.open('Lacuna-Archive',1);
            req.onupgradeneeded=()=>req.result.createObjectStore('damage');
            req.onsuccess=()=>{this.db=req.result;resolve(this.db)};
            req.onblocked=req.onerror=()=>reject(req.error||Error('Storage unavailable'));
        });
        return this.opening;
    }
    async read(){
        const s=loadStore(SAVE_KEY);
        if(!s?.volume)return s;
        if(typeof s.volume!=='string'||!Array.isArray(s.sheets))throw Error('存档索引损坏');
        const db=await this.connect();
        const packed=await new Promise((resolve,reject)=>{
            const read=db.transaction('damage','readonly').objectStore('damage').get(s.volume);
            read.onsuccess=()=>resolve(read.result);read.onerror=()=>reject(read.error);
        });
        if(!Array.isArray(packed)||packed.length!==s.bound)throw Error('无法读取破坏记录');
        this.pages=packed;this.id=s.volume;
        s.sheets=packed.concat(s.sheets);delete s.volume;delete s.bound;
        return s;
    }
    compact(s){
        let n=this.pages.length;
        if(!this.id||n>s.sheets.length||n===0)return null;
        for(let i=0;i<n;i++)if(s.sheets[i]!==this.pages[i])return null;
        return {...s,volume:this.id,bound:n,sheets:s.sheets.slice(n)};
    }
    write(s){
        let n=0;
        for(let p of s.sheets||[])n+=p.length;
        const small=n<1140000;
        const head=small?s:this.compact(s);
        if(head&&putStore(SAVE_KEY,head)){
            this.serial++;this.pending=null;
            if(small&&this.id){
                const old=this.id;this.id='';this.pages=[];this.remove(old);
            }
            if(!small&&head.sheets.length>80)this.publish(s,true);
            return true;
        }
        // A full snapshot remains exportable even on machines with no IDB.
        if(typeof indexedDB==='undefined')return !head&&putStore(SAVE_KEY,s);
        if(!head&&n<3850000&&putStore(SAVE_KEY,s)){
            this.publish(s,true);return true;
        }
        this.publish(s,false);return true;
    }
    publish(s,backup){
        this.pending={s:structuredClone(s),token:++this.serial,backup};
        if(!this.active)this.flush();
    }
    remove(id){
        if(!this.db||!id)return;
        try{this.db.transaction('damage','readwrite').objectStore('damage').delete(id)}catch{}
    }
    async flush(){
        this.active=true;
        this.onBusy?.(true);
        while(this.pending){
            const {s,token,backup}=this.pending;this.pending=null;
            let id='world-'+s.seed+'-'+s.luck+'-'+Date.now()+'-'+token;
            try{
                const db=await this.connect(),sealed=s.sheets.slice(0,max(0,s.sheets.length-2));
                await new Promise((resolve,reject)=>{
                    const tx=db.transaction('damage','readwrite');
                    tx.objectStore('damage').put(sealed,id);
                    tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error);
                });
                if(token!==this.serial){this.remove(id);continue}
                const head={...s,volume:id,bound:sealed.length,sheets:s.sheets.slice(sealed.length)};
                if(!putStore(SAVE_KEY,head))throw Error('No storage');
                const old=this.id;this.pages=sealed;this.id=id;this.remove(old);
            }catch{
                this.remove(id);
                if(!backup&&token===this.serial&&!this.warned){
                    this.warned=true;showAlert('本机存档空间不足。请回到标题，在存档管理中导出备份。',7200);
                }
            }
        }
        this.active=false;
        this.onBusy?.(false);
    }
}
const saveVault=new SaveVault();

// Shore and city share a character, but have independent positions and scars.
// A suffix of the chronologically ordered pages holds the shore. Sealing and
// exporting it therefore use exactly the same transaction as the legacy log.
// Inverting gravity inside a room only changes the player. Its ceiling,
// props and memories still belong to this shore until we cross the midpoint.
const seaCell=p=>[round(p[0]/STRAIT),p[1]>TIDE_ZERO+TIDE_SPAN*.5?1:0,floor((p[2]+139)/STRAIT)];
// One 452 m circuit in world space reverses the frame. Only after a second
// lap do both the position and the traveller's upward direction repeat.
const BELT_RADIUS=72;
function beltFrame({x,z,a,offset}){
    const q=qm(ax(Y,a),ax(Z,a*.5)),r=rotate(q,X),u=rotate(q,Y);
    const f=[-sin(a),0,-cos(a)],center=seaPoint([x,0,z],BELT_RADIUS*cos(a),300,-BELT_RADIUS*sin(a));
    return {c:plus(center,r,offset),q,r,u,f};
}
const pierStation=kind=>kind!==7&&kind!==8;
const beltTitle=a=>a.type?(a.cell[1]?'天面的泊处':'海面的泊处'):'衔尾廊';
const pierOf=c=>{
    const kind=W.station(...c);
    return kind===7?seaPoint(c,0,.067,4.2):kind===8?seaPoint(c,0,-2.58,0):seaPoint(c,0,.067,162);
};
const shoreName=c=>AREAS[7+W.station(...c)][0];
const shoreDefaults=()=>({sea:false,up:1,wharf:[0,0,0],harbors:[],buoy:null,shorePages:0,
    shorePos:strandOrigin.slice(),cityPos:spawnPos.slice(),turns:0,dock:null,arc:null});
function freshSave(seed=1709,sea=false){
    return {v:1,seed:seed>>>0,luck:crypto.getRandomValues(new Uint32Array(1))[0],
        ...shoreDefaults(),sea,pos:[...(sea?strandOrigin:spawnPos)],yaw:0,pitch:sea?.195:.225,health:100,energy:100,anchor:[0,0,0],anchorPos:[...spawnPos],
        rank:1,xp:0,points:0,skills:[0,0,0,0],gear:[0],active:0,notes:[],visited:[],picked:[],slain:[],drops:[],
        scars:'',steps:0,time:0,folds:0,kills:0,levelled:0,revivals:0,deepest:0,highest:0,intro:false,flags:[],peaks:[],mark:null,answers:[-1,-1,-1,-1,-1,-1],memory:-1,
        sigils:[0,0,0,0,0,0],sigil:-1};
}
function checkSave(s){
    const vec=a=>Array.isArray(a)&&a.length===3&&a.every(n=>Number.isFinite(n)&&abs(n)<4000000);
    const ids=a=>Array.isArray(a)&&a.length<200000&&a.every(v=>typeof v==='string'&&v.length<120);
    const uint=x=>Number.isInteger(x)&&x>=0&&x<=0xffffffff;
    const cell=a=>vec(a)&&a.every((n,k)=>Number.isInteger(n)&&abs(n)<(k===1?37037:24691));
    const cellID=value=>/^-?\d+,-?\d+,-?\d+$/.test(value)&&cell(xyzOf(value));
    if(!s||s.v!==1||!uint(s.seed)||!uint(s.luck)||!vec(s.pos)||!cell(s.anchor)||!vec(s.anchorPos))return false;
    if(![s.xp,s.rank,s.points,s.active,s.yaw,s.pitch,s.energy,s.health,s.time,s.steps,s.revivals,s.highest,s.deepest,s.kills].every(Number.isFinite))return false;
    if(![s.points,s.rank,s.xp,s.kills,s.revivals,s.levelled].every(uint)||s.rank<1||s.rank>100000||s.xp>=nextLevel(s.rank)||s.points>40)return false;
    if(typeof s.intro!=='boolean'||s.time<0||s.steps<0||abs(s.pitch)>PI/2+.001||abs(s.yaw)>TAU*2)return false;
    if(!Array.isArray(s.skills)||s.skills.length!==4||s.skills.some(n=>!Number.isInteger(n)||n<0||n>10))return false;
    if(s.health<=0||s.health>100+20*s.skills[0]||s.energy<0||s.energy>100+20*s.skills[2])return false;
    if(!Array.isArray(s.gear)||!s.gear.length||s.gear.length>24||!s.gear.every(i=>Number.isInteger(i)&&i>=0&&i<24)||!s.gear.includes(s.active))return false;
    if(new Set(s.gear).size!==s.gear.length)return false;
    if(s.folds===undefined)s.folds=0;
    if(!Number.isSafeInteger(s.folds)||s.folds<0)return false;
    if(s.mark===undefined)s.mark=null;
    if(s.mark!==null&&(!cell(s.mark.cell)||![0,1,2,3,4].includes(s.mark.type)))return false;
    if(s.sigils===undefined){s.sigils=[0,0,0,0,0,0];s.sigil=-1}
    if(!Array.isArray(s.sigils)||s.sigils.length!==SIGILS.length||!s.sigils.every(v=>[0,1,2,3].includes(v)))return false;
    if(!Number.isInteger(s.sigil)||s.sigil< -1||s.sigil>=SIGILS.length||s.sigil>=0&&!s.sigils[s.sigil])return false;
    if(s.peaks===undefined)s.peaks=[];
    if(!ids(s.peaks)||!s.peaks.every(cellID))return false;
    if(s.answers===undefined){s.answers=[-1,-1,-1,-1,-1,-1];s.memory=-1}
    if(!Array.isArray(s.answers)||s.answers.length!==6||s.answers.some(v=>![-1,0,1].includes(v))||!Number.isInteger(s.memory)||s.memory< -1||s.memory>=6||s.memory>=0&&s.answers[s.memory]===-1)return false;
    if(!Array.isArray(s.notes)||s.notes.length>LORE.length||!s.notes.every(i=>Number.isInteger(i)&&i>=0&&i<LORE.length))return false;
    if(new Set(s.notes).size!==s.notes.length)return false;
    if(![s.picked,s.visited,s.slain,s.flags].every(ids)||!s.visited.every(cellID))return false;
    if(!Array.isArray(s.drops)||s.drops.length>8000||s.drops.some(a=>!a||!vec(a.p)||typeof a.id!=='string'||a.id.length>120||a.kind!=='weapon'||!Number.isInteger(a.type)||a.type<0||a.type>=24||!Number.isFinite(a.phase)))return false;
    if(s.volume!==undefined||s.bound!==undefined)return false;
    if(s.sheets===undefined)s.sheets=[];
    if(typeof s.scars!=='string'||s.scars.length>1400000||!Array.isArray(s.sheets)||s.sheets.length>32768)return false;
    if(s.sea===undefined)Object.assign(s,shoreDefaults(),{cityPos:s.pos.slice()});
    const harbor=c=>cell(c)&&(c[1]===0||c[1]===1)&&abs(c[0])<12345&&abs(c[2])<12345;
    if(s.dock===undefined)s.dock=null;
    if(s.arc===undefined)s.arc=null;
    if(s.arc!==null){
        const {x,z,a,offset}=s.arc;
        if(!harbor([x,0,z])||!Number.isFinite(a)||a<0||a>=2*TAU||
           !Number.isFinite(offset)||abs(offset)>5.86)return false;
        const b=beltFrame(s.arc);
        if(!vec(s.shorePos)||dist(b.c,s.shorePos)>1.36||s.sea&&dist(b.c,s.pos)>1.36)return false;
    }
    if(s.dock!==null&&!harbor(s.dock))return false;
    if(typeof s.sea!=='boolean'||![1,-1].includes(s.up)||!harbor(s.wharf)||!ids(s.harbors)||
        !s.harbors.every(x=>cellID(x)&&harbor(xyzOf(x)))||!uint(s.turns)||!vec(s.cityPos)||!vec(s.shorePos)||
        s.buoy!==null&&!harbor(s.buoy)||!uint(s.shorePages)||s.shorePages>s.sheets.length+Number(!!s.scars))return false;
    if([s.shorePos,...(s.sea?[s.pos]:[])].some(q=>q[1]<TIDE_ZERO-4||q[1]>TIDE_ZERO+TIDE_SPAN+4))return false;
    let length=0;
    try{
        for(const page of [...s.sheets,s.scars]){
            if(typeof page!=='string'||page.length>MAX_PAGE_CHARS||(length+=page.length)>ARCHIVE_LIMIT)return false;
            const f=decodeCuts(page);
            if(f.length%4||f.length>LOCAL_CUTS*4)return false;
            for(let j=0;j<f.length;j++){
                if(!Number.isFinite(f[j])||abs(f[j])>4000000||(j%4===3&&(f[j]<=0||f[j]>32)))return false;
            }
        }
    }catch{return false}
    return true;
}
function nextLevel(rank){return 62+rank*32}
function moving(pos){return hypot(pos[0],pos[2])}
const BODY_HEIGHT=1.82;
function closestShot(o,d,a,r){
    let v=sub(a,o),h=dot(v,d),e=dot(v,v)-h*h;
    if(dot(v,v)<=r*r)return 0;
    if(e>r*r||h<0)return Infinity;
    return max(0,h-sqrt(max(0,r*r-e)));
}
// First intersection of a swept sphere with the player's spine and both
// rounded caps. The axis can also be inverted or tilted on the ribbon.
function bodyHit(o,d,foot,axis,padding=0){
    const radius=W.bodyRadius(),r=radius+padding,span=BODY_HEIGHT-2*radius;
    const a=plus(foot,axis,radius),v=sub(o,a),y=dot(v,axis),dy=dot(d,axis);
    const flat=plus(v,axis,-y),side=plus(d,axis,-dy);
    const aa=dot(side,side),ab=dot(flat,side),cc=dot(flat,flat)-r*r;
    if(y>=0&&y<=span&&cc<=0)return 0;
    if(aa>1e-10&&ab*ab>=aa*cc){
        const t=(-ab-sqrt(ab*ab-aa*cc))/aa,h=y+dy*t;
        if(t>=0&&h>=0&&h<=span)return t;
    }
    return min(closestShot(o,d,a,r),closestShot(o,d,plus(a,axis,span),r));
}
// Both the renderer and shots sample the same clock, including the
// transition from an attack into recovery. No previous frame is needed.
function keeperPose(a){
    const f=clamp(a.clock/CLOCK_MOVES[a.move].time);
    const spread=a.act===2?(a.move==='split'?smooth(.08,.97,f):1):0;
    const unfold=a.move==='wake'?smooth(0,1,f):1;
    const power=a.move==='rest'?1-smooth(0,.69,f):
        a.move==='wake'||a.move==='split'?0:smooth(.03,.9,f);
    return {spread,power,unfold};
}
function keeperWing(a,s,burst=0){
    const {spread,power,unfold}=keeperPose(a);
    const hinge=[s*1.61,.44,-.61];
    const q=qxyz(0,-s*(.73*(1-unfold)+.16*power+.071*spread),
        s*(-.096+.302*spread+.088*power-.48*burst));
    const p=add(sub(hinge,rotate(q,hinge)),[s*(.264*spread+.64*burst),.31*spread-.48*burst,0]);
    const dial=add(p,rotate(q,[s*2.522,.541,.029]));
    return {p,q,dial};
}
function districtPose(a,eye,t){
    const {kind}=a,u=t+a.phase;
    const d=a.dash?.dir||norm(sub(a.target||a.seen||eye,a.pos));
    const tilt=clamp(-Math.asin(clamp(d[1],-1,1)),-1.49,1.49);
    const yaw=ax(Y,atan2(d[0],d[2]));
    const rotation=qm(yaw,ax(X,tilt*(kind===SHUTTLE?1:kind===SCRIBE||kind===LANTERN?.32:.086)));
    const ready=a.charge>0?clamp(1-a.charge/ENEMIES[kind].wind):0;
    const recover=clamp(a.recover/(kind===SHUTTLE?1.1:kind===1?.24:.55));
    const load=a.charge>0?smooth(0,.8,ready):smooth(.12,1,recover);
    return {rotation,ready,load,u,beat:sin(u*1.96)};
}
function districtHinge(kind,s,{beat,load,u,ready}){
    if(kind===2){
        const q=qxyz(0,s*(.073*beat-.749*load),s*(.094*load+.024*beat));
        const hinge=[s*1.667,0,-.28];
        const p=plus(sub(hinge,rotate(q,hinge)),X,s*.303*load);
        return {p,q,pin:[s*1.536,-.147,.536],r:.414};
    }
    if(kind===3)return {p:[s*.264*load,.052*beat,0],q:qxyz(0,-s*.171*load,s*(.143*load+.021*beat)),
        pin:[s*1.469,.389,-.09],r:.477};
    return {p:O,q:ax(Z,.117*sin(u)+PI*smooth(.01,.96,ready)),pin:[s*2.31,0,-.104],r:.485};
}
// Each occluding mass is an ellipsoid in the same coordinates as the surface
// generator. Fine threads, airborne spray and the holes in the film stay open.
const GEL_MASSES=[
    [[-.21,-.064,.017,1.235,1.11,1.047],[.896,-.524,.109,.93,.632,.772],[-1.073,-.697,.114,.988,.473,.981],
     [-.545,-.738,.676,.962,.437,.848],[1.51,-.935,.452,.825,.243,.571],[.132,-.963,-.775,1.417,.218,.782]],
    [[-.3,0,.274,1.34,.637,.758],[-1.531,.185,-.26,1.243,.402,.874],[-2.534,.341,-.833,1.101,.256,.769],
     [.946,-.111,.075,1.334,.428,.592],[1.972,.131,-.47,1.187,.324,.669],[2.983,.751,-.783,.551,.848,.517],
     [-.182,.067,-1.098,1.168,.246,1.144]],
    [[-.018,-.084,.213,.724,.65,.731],[-1.203,-.347,.2,.899,.94,.92],
     [-1.633,-.177,.322,.691,.874,.677],[1.108,.514,-.047,.66,.636,.583],[1.378,1.123,-.19,.912,.947,.875],
     [-1.16,-.896,.018,.676,.612,.627],[1.718,1.104,-.471,.815,.783,.68]],
    [[-.14,-.07,.153,1.44,1.279,1.329],[-1.711,-.39,-.116,1.315,.982,1.26],[1.496,-.682,.111,1.618,.649,1.023],
     [-.873,1.052,-.423,1.172,1.409,1.089],[.27,-.85,.92,1.384,.59,1.146],[.972,.371,-.339,.837,.938,.918]],
    [[0,.019,.514,.657,.678,1.114],[.087,.288,-.474,.63,.793,1.012],
     [.496,.902,-1.231,.668,.554,.948],[1.046,.894,-2.165,.462,.316,.938]],
    [[-.06,.16,.08,.943,1.301,.905],[.224,.936,-.142,1.066,.916,.922],
     [.611,1.739,-.113,.704,.634,.679],[-.25,-.917,.108,.431,.924,.42],[-.311,-1.872,.086,.366,.416,.345]],
    [[-.03,-.103,.128,.794,.789,.656],[-1.001,.111,-.056,.917,.651,.786],[-1.915,.471,.007,.761,.855,.759],
     [-2.18,-.309,.13,.51,.755,.55],[.501,.717,-.075,.574,.722,.483],
     [1.116,1.173,-.11,.721,.351,.353],[2.226,.486,-.132,.368,.764,.331],
     [1.937,-.581,.056,.542,.562,.403],[.966,-.971,.223,.883,.316,.368]],
    [[-.086,.219,.25,1.435,1.683,1.248],[.091,-.779,.156,2.368,.847,1.612],
     [-1.712,.069,-.078,1.403,1.386,1.11],[-2.452,.601,-.166,1.151,1.723,1.047],
     [-2.319,2.101,-.501,1.054,1.123,.92],[-1.501,2.896,-.615,1.034,.565,.635],
     [-.672,3.038,-.483,.74,.36,.452],[1.369,.168,-.369,.913,1.348,1.085],
     [2.181,.05,.016,1.297,1.128,1.243],[3.126,-.574,.218,1.19,.591,.788],
     [1.772,.992,-.733,.859,.949,.965],[2.376,1.545,-1.181,.747,.588,.637],
     [-1.087,-1.134,.997,1.395,.521,.771],[.693,-1.239,.954,1.267,.423,.982]]
];
// The CPU aim tests and vertex motion use the same volume conserving
// stretch, and the same two regions of drag in the fluid.
function gelPose(a,eye,t){
    const i=a.kind,boss=i===KEEPER;
    const pose=boss?keeperPose(a):districtPose(a,eye,t);
    const u=t+a.phase,sw=sin(u*1.69),load=boss?pose.power:pose.load;
    const shock=clamp(a.flash/.105),squash=shock*(boss?.016:.051);
    let rotation=boss?ax(Y,atan2(a.face?.[0]||0,a.face?.[2]??1)):pose.rotation;
    let x=1,y=1,z=1,west=[0,0,0],east=[0,0,0],rise=0,spread=0;
    switch(i){
    case 0:
        y=1.015+.078*sw-.244*load;
        west=[-.213*load,.08*sw,.11*sw];east=[.322*load,-.07*sw,.26*load];
        rise=(y-1)*1.09;break;
    case 1:
        y=1-.151*load;west=[-.18*sw,.518*sin(u*2.85)+.32*load,-.43*load];
        east=[.251*load,.31*sin(u*2.85-.96)+.51*load,-.741*load];break;
    case 2:
        y=1-.112*load+.057*sw;west=[-.393*load,.27*sw+.61*load,.416*load];
        east=[.241*load,.174*sw-.44*load,.81*load];break;
    case 3:
        y=1+.038*sw+.144*load;west=[-.32*load,.103*sw,.31*load];east=[.558*load,.312*load,-.153*sw];break;
    case 4:
        z=a.dash?1.43:1+.33*load;
        rotation=qm(rotation,ax(Z,.23*sin(1.67*u)+.518*sin(shuttleTurn(a,pose.ready))));
        east=[.42*sw,.19*sw,-.196*load];break;
    case 5:
        y=1+.093*sw-.247*load;rise=.39*load;west=[.087*sw,-.34*load,.127*sw];
        east=[.24*sw,.38*load,.281*load];break;
    case 6:
        rotation=qm(rotation,ax(Z,.24*sin(u)+PI*(smooth(.01,.96,pose.ready)+(a.flips||0))));
        west=[-.284*load,.22*sw,.146*sw];east=[.34*load,-.246*sw,-.37*load];break;
    case KEEPER:{
        spread=pose.spread;
        const move=a.move==='rest'?a.previous:a.move;
        const h=a.clock-CLOCK_MOVES[a.move].time;
        const swing=move==='sweep'?a.side*(2*(a.move==='rest'?1:clamp(h/CLOCK_MOVES.sweep.active))-1)*load:0;
        const ripple=a.move==='tide'?exp(-26*h*h)+exp(-26*(h-1.36)**2):0;
        const lift=move==='toll'?load:0,fan=move==='fan'?load:0;
        const drowned=1-pose.unfold;
        y=1-.576*drowned+.04*sw+.194*lift+.139*spread-.189*ripple-.087*fan;
        rise=(y-1)*1.07;
        west=[-.691*spread-.436*fan-.446*ripple+.73*swing,.247*sw+.332*spread+.433*lift,-.198*sw+.874*fan+swing];
        east=[.674*spread+.57*fan+.29*ripple+.82*swing,.26*cos(u)+.996*spread+1.236*lift,.49*fan-swing];
    }}
    y-=squash+(a.sole?.spring||0);
    // Distribute vertical compression across the other two axes.
    // Preserve volume when the projectile stretches along its path.
    x=1/(sqrt(y)*z);z/=sqrt(y);
    const m={rotation,u,load,spread,west,east,scale:[x,y,z],rise};
    if(a.sole){
        // Preserve the rotating shapes and apertures. Project the full
        // ellipsoids onto gravity, including the two independent wings.
        const vertical=rotate([-rotation[0],-rotation[1],-rotation[2],rotation[3]],Y);
        let bottom=Infinity;
        for(const r of GEL_MASSES[i]){
            const c=gelCenter(m,r);
            bottom=min(bottom,dot(c,vertical)-hypot(vertical[0]*r[3]*x,vertical[1]*r[4]*y,vertical[2]*r[5]*z));
        }
        m.anchor=-bottom-GEL_SOLE[i]-(boss?.19:.115);
    }
    return m;
}
function shuttleTurn(a,ready){return (a.turns||0)+3.3*ready}
function gelCenter(pose,r){
    const x=r[0],p=[x*pose.scale[0],r[1]*pose.scale[1]+pose.rise,r[2]*pose.scale[2]];
    return plus(p,x<0?pose.west:pose.east,smooth(.265,2.423,abs(x)));
}
function gelHit(o,d,a,padding,time,eye){
    const k=a.radius;
    if(!isFinite(closestShot(o,d,a.pos,(a.kind===KEEPER?7.65:6.18)*k+padding)))return Infinity;
    const pose=gelPose(a,eye,time),q=pose.rotation,inv=[-q[0],-q[1],-q[2],q[3]];
    const origin=mul(rotate(inv,sub(o,plus(a.pos,Y,k*(pose.anchor||0)))),1/k),v=rotate(inv,d);
    let hit=Infinity;
    for(const r of GEL_MASSES[a.kind]){
        const c=gelCenter(pose,r);
        let dotVV=0,dotPV=0,dotPP=0;
        for(let i=0;i<3;i++){
            const size=r[3+i]*pose.scale[i]+padding/k;
            const h=(origin[i]-c[i])/size,b=v[i]/size;
            dotVV+=b*b;dotPV+=h*b;dotPP+=h*h;
        }
        if(dotPP<=1)return 0;
        const disc=dotPV*dotPV-(dotPP-1)*dotVV;
        if(disc>=0&&dotPV<0)hit=min(hit,k*(-dotPV-sqrt(disc))/dotVV);
    }
    return hit;
}

// Local socket and opening radius, shared with the sculpted lenses.
const REEF_LENSES=[
    [[0,-.045,.885],.677],[[0,.012,1.099],.52],[[0,0,.676],.632],
    [[0,.032,1.027],.574],[[0,0,.871],.468],[[0,-.043,.898],.688],
    [[0,0,.195],.77],[[0,-.151,.587],.711]
];
const REEF_BROW=[0,1.635,.935];
function foeHit(o,d,a,padding=0,time=0,eye=o,form=CITY_FORM){
    if(a.order)return min(closestShot(o,d,a.pos,1.16+padding),closestShot(o,d,plus(a.pos,Y,1.29),.79+padding),
        closestShot(o,d,plus(a.pos,Y,-1.24),1.03+padding));
    if(form===GEL_FORM)return gelHit(o,d,a,padding,time,eye);
    const pelagic=form===REEF_FORM;
    const e=ENEMIES[a.kind],r=e.hit||e.core;
    let t=closestShot(o,d,a.pos,r+padding);
    const k=a.radius;
    const lens=(q,p,size,hinge=ID)=>{
        const center=plus(a.pos,rotate(q,add(p,rotate(hinge,[0,0,.612*size]))),k);
        return closestShot(o,d,center,.76*size*k+padding);
    };
    if(pelagic&&isFinite(closestShot(o,d,a.pos,2.31*k+padding))){
        const q=a.kind===KEEPER?ax(Y,atan2(a.face?.[0]||0,a.face?.[2]??1)):districtPose(a,eye,time).rotation;
        t=min(t,lens(q,...REEF_LENSES[a.kind]));
        if(a.kind===KEEPER){
            t=min(t,lens(q,REEF_BROW,.243),closestShot(o,d,plus(a.pos,rotate(q,[0,1.216,.788]),k),.452*k+padding));
        }
    }
    if(a.kind===KEEPER){
        const face=a.face||Z;
        t=min(t,closestShot(o,d,add(a.pos,mul(plus(mul(Y,.914),face,.231),k)),.438*k+padding));
        if(a.move&&isFinite(closestShot(o,d,a.pos,4.2*k+padding))){
            const yaw=ax(Y,atan2(face[0],face[2]));
            for(const s of [-1,1]){
                const {dial,q}=keeperWing(a,s);
                const center=plus(a.pos,rotate(yaw,dial),k);
                t=min(t,closestShot(o,d,center,k*.785+padding));
                if(pelagic)t=min(t,lens(yaw,dial,.793,q));
            }
        }
    }else if((a.kind===2||a.kind===3||a.kind===SCRIBE)&&
              isFinite(closestShot(o,d,a.pos,3*a.radius+padding))){
        const pose=districtPose(a,eye,time);
        for(const s of [-1,1]){
            const {p,q,pin,r}=districtHinge(a.kind,s,pose);
            const center=plus(a.pos,rotate(pose.rotation,add(p,rotate(q,pin))),a.radius);
            t=min(t,closestShot(o,d,center,a.radius*r+padding));
            if(pelagic)t=min(t,lens(pose.rotation,add(p,rotate(q,pin)),r,q));
        }
    }
    return t;
}
function makeFoe(id,kind,base,phase,boost=1){
    const e=ENEMIES[kind],hp=round(e.hp*boost);
    return {id,kind,base,pos:base.slice(),phase,hp,max:hp,radius:e.rad,flash:0,frost:0,
        mode:'patrol',alert:0,seen:null,side:phase<PI?1:-1,drift:O,steer:0,detour:null,
        cool:1+phase*.17,charge:0,target:null,recover:0};
}
// The same bridge can be an open span or have an overhead crosspiece.
// Search nearby air at cruising height before trying higher perches.
function clearPerch(p,r){
    if(W.ray(...p,...Y,.12,r)<0)return p;
    for(const gap of [2.7,5.4,8.1,12.2]){
        for(const dir of [Z,X,[0,0,-1],[-1,0,0],Y,[.707,0,.707],[-.707,0,-.707]]){
            const spot=plus(p,dir,gap);
            if(W.ray(...spot,...Y,.12,r)<0)return spot;
        }
    }
    return p;
}
class CityGame{
    constructor(save,opts,renderer,signal,tower=null){
        this.tower=tower;
        this.s=save;this.opts=opts;this.g=renderer;this.signal=signal;
        if(save.sea===undefined)Object.assign(save,shoreDefaults(),{cityPos:save.pos.slice()});
        this.sea=save.sea;this.up=this.sea?save.up:1;
        this.harbors=new Set(save.harbors);this.turnTime=0;this.still=0;this.dream=0;this.garden=0;
        this.awakened=null;this.wakeTime=-30;this.house=null;
        this.ribbon=null;this.releaseTilt=0;this.catchTime=0;
        this.footprints=[];this.trailClock=0;this.onWater=false;this.ripple=0;
        this.player={p:save.pos.slice(),v:[0,0,0],yaw:save.yaw,pitch:save.pitch,ground:false,jumps:0,coyote:.13,
            hp:save.health,en:save.energy,regen:0,fallStart:save.pos[1],invulnerable:2,tether:null,boost:0};
        this.motion={walk:0,stride:0,recoil:0,slash:0,draw:0,tether:0,glide:0,stitch:0,swayX:0,swayY:0,land:0,lean:0};
        this.t=0;this.fxTime=0;this.timer={shot:0,pulse:0,echo:0,scan:0,hit:0,hurt:0,shake:0,shakePower:0,recall:0,mend:0,grace:1.4,recharge:0};
        this.keys=new Set();this.fire=false;this.queuedFire=0;this.pull=false;this.bump=0;this.pendingJump=0;
        this.shots=[];this.echoes=[];this.streaks=[];this.chips=[];this.sediment=[];this.specks=[];this.bursts=[];this.floats=[];
        this.enemies=[];this.items=[];this.ambient=[];this.saveClock=0;
        this.boss=null;this.fallen=null;this.bellGuard=null;this.wrecks=[];this.nextWindup=0;
        this.picked=new Set(save.picked);this.slain=new Set(save.slain);this.visited=new Set(save.visited);this.peaks=new Set(save.peaks);this.hookTarget=null;this.flags=new Set(save.flags);
        this.dirty=false;this.lamp=false;this.clean=false;this.mode='active';this.travel=null;this.scanOrigin=O;
        this.near=null;this.aimed=null;this.aimPoint=null;this.activeId=save.active;
        this.blade=tower?.blade===1||tower?.blade===2?tower.blade:0;
        this.swing=null;this.combo=0;this.chainUntil=0;
        this.casts=0;this.drawEnergyAt=0;
        this.lastHit=null;this.climate=0;
        const allPages=[...(save.sheets||[]),...(save.scars?[save.scars]:[])];
        const boundary=allPages.length-save.shorePages;
        this.logs=[{sheets:allPages.slice(0,boundary),scars:''},{sheets:allPages.slice(boundary),scars:''}];
        this.histories=this.logs.map(p=>new DamageLog(p));
        this.history=this.histories[+this.sea];
        if(tower)W.setTower(tower.level);else W.setSea(+this.sea);
        this.history.start(save.seed,save.pos,opts.quality);
        this.g.dirty=true;
        this.repopulate(true);
        this.eye=plus(this.player.p,Y,1.64*this.up);this.dir=forward(save.yaw,save.pitch*this.up);
        if(this.sea&&save.arc&&!this.enterBelt(save.arc))save.arc=null;
        this.refreshMark();
        this.g.climate=structuredClone(this.sea?STRAND_AIR:CLIMATES[this.area]);this.water=this.area===2?1:0;
        this.focus();
    }
    get seamInSight(){
        if(!this.portal||!this.checkPortal())return false;
        const aim=sub(plus(this.portal.a,Y,2.29),this.eye),d=len(aim);
        return d<13.05&&dot(this.dir,aim)>d*.847;
    }
    get maxHp(){return 100+20*this.s.skills[0]}
    get maxEnergy(){return 100+20*this.s.skills[2]}
    has(n,choice){return this.s.memory===n&&this.s.answers[n]===choice}
    engraving(n){return this.s.sigil===n?this.s.sigils[n]:0}
    get power(){return (1+.14*this.s.skills[1])*(this.has(5,1)?1.2:1)}
    get relicPower(){return this.power*(this.engraving(4)?1.05+this.engraving(4)*.10:1)}
    get reachBonus(){return this.engraving(5)?1.05+this.engraving(5)*.10:1}
    get intervalBonus(){return this.engraving(1)?.94-this.engraving(1)*.06:1}
    get scanDistance(){return 116+22*this.s.skills[3]+(this.has(4,1)?70:0)}
    get scanTime(){return this.has(4,1)?9:5.5}
    get radiusBonus(){return (1+.04*this.s.skills[1])*(this.has(0,1)?1.3:1)*(this.engraving(0)?1.1+this.engraving(0)*.08:this.engraving(4)?.5:1)}
    get equipped(){return relic(this.activeId)}
    get scanRadius(){return this.timer.scan>this.scanTime-1.45?(this.scanTime-this.timer.scan)*this.scanDistance/1.45:-1}
    get distanceToAnchor(){return dist(this.player.p,this.sea?pierOf(this.s.wharf):this.s.anchorPos)}
    msg(title,line='',key=''){this.signal('toast',{title,line,key})}
    say(sound,vol=1,pitch=1,pan=0){this.signal('sound',{sound,vol,pitch,pan})}
    flag(name){
        if(this.flags.has(name))return false;
        this.flags.add(name);this.dirty=true;return true;
    }
    state(){
        const s=this.s,p=this.player;
        s.picked=[...this.picked];s.slain=[...this.slain];s.visited=[...this.visited];s.peaks=[...this.peaks];s.flags=[...this.flags];
        s.health=max(1,p.hp);s.energy=clamp(p.en,0,this.maxEnergy);s.active=this.activeId;
        // A pause or close may precede the first collision tick after resuming.
        if(!this.travel?.crossing)s.sea=this.sea;
        s.harbors=[...this.harbors];
        if((this.t>0||this.travel)&&!this.travel?.crossing){
            const grounded=p.ground&&!this.travel;
            s.pos=grounded?p.p.slice():this.sea?pierOf(s.wharf):s.anchorPos.slice();
            if(this.sea){
                s.up=grounded?this.up:s.wharf[1]?-1:1;
                s.shorePos=s.pos.slice();s.arc=grounded?this.arcSave:null;
            }else s.cityPos=s.pos.slice();
        }
        if(!this.travel?.crossing){s.yaw=p.yaw;s.pitch=p.pitch}
        this.history.save(this.logs[+this.sea]);
        const [a,b]=this.logs.map(p=>p.scars?[...p.sheets,p.scars]:p.sheets);
        s.shorePages=b.length;
        s.sheets=a.concat(b);s.scars=s.sheets.pop()||'';
        return s;
    }
    store(quiet=true){
        const ok=saveVault.write(this.state());this.saveClock=0;this.dirty=false;
        if(!quiet||!ok)this.signal('saved',ok);
        return ok;
    }
    repopulate(first=false){
        if(this.tower){this.cell=[0,0,0];this.area=0;return}
        if(this.sea)return this.populateShore(first);
        const p=this.player;
        this.room=chamberAt(p.p);
        const cell=this.room||cellAt(p.p),key=idOf(...cell);
        if(!first&&key===this.cellId)return;
        this.cell=cell;this.cellId=key;
        this.portal=null;
        const dy=W.foldPair(...cell);
        if(dy){
            const to=[cell[0],cell[1]+dy,cell[2]];
            this.portal={to,a:seamPos(cell),b:seamPos(to),rise:dy*LEVEL_STEP,cuts:-1,lit:false};
            this.checkPortal();
        }
        const old=new Map(this.enemies.map(a=>[a.id,a]));
        this.enemies=[];this.items=[];this.ambient=[];
        let [cx,cy,cz]=cell;
        const addItem=(id,kind,x,type,phase)=>{
            if(!this.picked.has(id))this.items.push({id,kind,p:x,type,phase});
        };
        for(let x=cx-1;x<=cx+1;x++)for(let z=cz-1;z<=cz+1;z++)for(let y=cy-1;y<=cy+1;y++){
            const info=W.cellInfo(x,y,z),h=W.cellKey(x,y,z)>>>0,kind=info>>4;
            const base=cellCenter(x,y,z),name=idOf(x,y,z),r=random(h^this.s.luck);
            const v=(a,b,c)=>add(base,[a,b,c]);
            const addEnemy=(id,where,kind,phase)=>{
                if(this.slain.has(id)||this.bellGuard?.id===id)return;
                const boost=1+min(.73,abs(y)*.11+hypot(x,z)*.032);
                where[1]=max(where[1],base[1]+ENEMIES[kind].lift+1.03);
                const e=old.get(id);
                if(e){
                    if(e.mode==='patrol'&&dist(e.pos,p.p)<228){
                        e.base=clearPerch(e.base,ENEMIES[kind].core);
                        e.pos=clearPerch(e.pos,ENEMIES[kind].core);
                    }
                    this.enemies.push(e);
                }else this.enemies.push(makeFoe(id,kind,clearPerch(where,ENEMIES[kind].core),phase,boost));
            };
            const origin=!x&&!y&&!z;
            const arm=(tag,p,guaranteed=false)=>{
                const weaponId=guaranteed?1+floor(r()*23):floor(r()*24);
                addItem(name+':'+tag,'weapon',p,weaponId,r()*6.28);
            };
            if(info&8){
                const type=origin?0:hash(h^0x3312)%6;
                addItem(name+':voice','voice',v(81,24.23,81),type,r()*6.28);
                arm('crypt',v(81,23.16,94.9),true);
                addItem(name+':archive','lore',v(67.1,23.4,81),(h+16)%LORE.length,r()*6.28);
                arm('basement',v(81,-.84,90),true);
            }
            if(info&1){
                const seal=W.inscription(x,y,z);
                if(seal>=0)addItem(name+':sigil','sigil',v(-21.32,1.87,56),seal,h%379);
                const summit=summitOf([x,y,z]);
                if(!this.peaks.has(name))addItem(name+':peak','peak',plus(summit,Y,1.78),kind,h%521);
                let lore=origin?0:h%LORE.length;
                addItem(name+':note','lore',v(-6,1.47,10),lore,r()*6);
                if(origin){
                    arm('first',v(-1.05,1.19,69.7),true);
                    arm('vista',v(10,1.19,77),true);
                    addItem(name+':threshold','lore',v(2.15,1.43,58),1,2.8);
                    arm('ledge',v(-5.52,1.19,40.44),true);
                    addEnemy(name+':watch',v(-.33,3.65,2.5),0,4.4);
                    addItem(name+':bell','bell',v(0,1.56,7.5),0,0);
                }else{
                    addEnemy(name+':watch',v(1.73,4.9,6.8),h%11===0?3:[0,1,2,SHUTTLE,SCRIBE][(h>>>9)%5],r()*6);
                    const east=x===1&&!y&&!z;
                    if((h&3)!==1||east)addEnemy(name+':wing',v(-9.8,3.4,-2.43),
                        east||h&64?LANTERN:1,(h&3)!==1?r()*6:1.7);
                }
                arm('square',v(8.1,1.21,-8.5));
                arm('terrace',v((h%2?1:-1)*22.3,8.21,-26.5));
                // The fold gate exists only while its physical plinth survives.
                addItem(name+':lift','lift',v(11.3,.14,11.34),0,r()*6);
                if(info&2){
                    arm('x',v(61+r()*46,1.21,r()*1.9-.95));
                    addItem(name+':east','lore',v(33,1.45,-1.3),(h+7)%LORE.length,.66);
                    const west=x===-1&&!y&&!z;
                    if((h&1)||origin||west)addEnemy(name+':east',v(81,3.53,1.23),
                        origin?1:west?SHUTTLE:[0,1,SHUTTLE,2][(h>>>13)%4],(h&1)||origin?r()*6:2.4);
                }
                if(info&4){
                    arm('z',v(-.7,1.22,86+r()*25));
                    if(!origin)addItem(name+':south','lore',v(.9,1.46,34),(h+11)%LORE.length,2.8);
                    addEnemy(name+':south',v(-1.4,3.6,113),origin?2:!x&&!y&&z===-1?SCRIBE:[0,1,2,SCRIBE][(h>>>17)%4],r()*6);
                }
                if(kind===4 || (h%5===0&&!origin)){
                    addEnemy(name+':archon',v(-23,17,-19),3,r()*6);
                }
            }
            // Flocks of small mechanical vanes cross the high voids.
            if(y===cy&&h%3!==1)this.ambient.push({p:v(-8,28+r()*41,42),phase:r()*6.28,n:3+floor(r()*7)});
        }
        if(this.boss)this.enemies.push(this.boss);
        for(let item of this.s.drops)if(!this.picked.has(item.id)&&dist(item.p,p.p)<300)this.items.push(item);
        this.area=areaAt(cell);
        if(!first&&this.lastArea!==this.area)this.signal('area',{id:this.area,cell,entered:false});
        this.lastArea=this.area;
    }
    get inHouse(){
        if(!this.sea||!this.house)return false;
        const [x,y,z]=sub(this.player.p,this.house.origin);
        return abs(x)<21&&abs(y)<161&&z< -49&&z> -111;
    }
    get wakeAge(){
        const h=this.house;
        if(!this.sea||!h||!this.flags.has(h.key))return -1;
        return h.key===this.awakened&&this.opts.motion?min(30,this.t-this.wakeTime):30;
    }
    populateShore(first=false){
        this.room=null;this.portal=null;
        const cell=seaCell(this.player.p),key=idOf(...cell);
        if(!first&&key===this.cellId)return;
        this.cell=cell;this.cellId=key;
        this.items=[];this.ambient=[];this.enemies=[];this.ferryLights=[];
        const [cx,j,cz]=cell,side=j?-1:1;
        this.house=null;
        const spawn=(c,name,kind,p,type)=>{
            const id='strand/'+idOf(...c)+':'+name;
            if(!this.picked.has(id))this.items.push({id,kind,p,type,phase:(hash(W.cellKey(...c)^type)%652)/104,cell:c,up:c[1]?-1:1});
        };
        for(let x=cx-1;x<=cx+1;x++)for(let z=cz-1;z<=cz+1;z++){
            const c=[x,j,z],kind=W.station(...c),v=(...a)=>seaPoint(c,...a);
            const h=hash(W.cellKey(...c)^0xd7271e),luck=hash(h^this.s.luck);
            const add=(...args)=>spawn(c,...args);
            if(kind===8)continue;
            if(kind===7){
                add('bell','passage',v(1.9,1.39,0),0);
                add('after','dream',v(0,1.29,-6.32),6);
                for(const a of [-1,1])for(const b of [-1,1]){
                    const z=b*5.689,r=z/(b<0?10.32:9.29);
                    const w=3.08*(1-r*r*(.647+.353*abs(r)))-.29;
                    this.ferryLights.push({p:v(a*w,1.196+r**4*(b<0?1.49:.89),z)});
                }
                continue;
            }
            add('moor','wharf',v(6.4,.21,165.7),0);
            add('relic','weapon',v(-6.7,1.44,166.2),1+luck%23);
            if(!x&&!j&&!z){
                add('arrival','weapon',v(-1.87,1.14,155.78),1+hash(luck+69)%23);
                add('track','lore',v(3.32,1.39,149.27),5);
            }else if(kind!==5||h%2)add('track','lore',v(3.46,1.39,149.56),h%LORE.length);
            if(kind===6){
                add('petal','dream',v(47.39,.82,39.7),1);
                add('root','dream',v(0,1.36,0),2);
                add('stem','sigil',v(-3.7,1.75,6.8),h%6);
                add('dayzero','dream',v(0,1.617,-69.335),7);
                if(x===cx&&z===cz){
                    const lamps=[];
                    for(const i of [-1,1])for(const k of [-1,1])
                        lamps.push({p:v(i*6.23,2.666,-69.28+k*6.37)});
                    this.house={key:'inside/'+key,origin:v(),lamps,side,table:v(0,1.617,-69.335)};
                }
            }else if(kind===0){
                add('deck','lore',v(0,33.02,0),14);
                add('organ','dream',v(0,83.03,33),3);
                add('air','weapon',v(13.5,57.68,-31),hash(luck+8)%24);
            }else if(kind===1||kind===2){
                const z=kind===1?72:93;
                add('air','weapon',v(0,63.27,z),hash(luck+51)%24);
                add('stair','dream',v(0,63.41,-z),kind===1?4:5);
            }else if(kind===9){
                add('arc','belt',v(0,1.24,116),0);
                // The two exits coincide in X/Z. Each has its own solid
                // support. Losing one must never activate the other by proxy.
                if(x===cx&&z===cz){
                    const place=(face,n,kind,type)=>{
                        const a=face*TAU+n*PI,b=beltFrame({x,z,a,offset:0});
                        const cell=[x,face,z],id='strand/'+idOf(...cell)+':arch'+n;
                        if(!this.picked.has(id))this.items.push({id,kind,type,cell,axis:b.u,q:b.q,
                            p:plus(b.c,b.u,kind==='belt'?1.48:1.79),phase:n+.38,up:face?-1:1});
                    };
                    for(const f of [0,1])place(f,0,'belt',1);
                    place(0,1,'dream',10);
                    place(1,1,'weapon',1+hash(this.s.luck^W.cellKey(x,0,z)^703)%23);
                }
            }else if(kind===4||kind===3){
                if(kind===3)add('platform','dream',v(0,29.35,76),8);
                else add('windlass','dream',v(-24,24.35,12),9);
                add('rib','lore',v(-1.6,1.42,34.6),kind===4?8:2);
                add('sill','sigil',v(1.63,1.73,-31.4),h%6);
            }
        }
        // The same deterministic source lights both the water pass and the
        // memories. No icons or duplicate geometry hover above the flames.
        for(const a of seaFires(pierOf(cell),side)){
            spawn(a.cell,'fire','dream',plus(a.p,Y,side*1.29),0);
        }
        this.area=7+W.station(...cell);
        if(!first&&this.lastArea!==this.area)this.signal('area',{id:this.area,cell,entered:false});
        this.lastArea=this.area;
    }
    // The belts on both sides of the iron causeway are the same object.
    // The sheet number changes only after a full turn. It is independent of
    // which of the two water planes is nearest the observer.
    get normal(){return this.ribbon?.basis.u||[0,this.up,0]}
    get sight(){
        const p=this.player;
        return this.ribbon?rotate(this.ribbon.basis.q,forward(p.yaw,p.pitch)):forward(p.yaw,p.pitch*this.up);
    }
    get bearing(){return this.ribbon?atan2(this.dir[0],-this.dir[2]):this.player.yaw}
    get arcSave(){
        if(!this.ribbon)return null;
        const {x,z,a,offset}=this.ribbon;
        return {x,z,a,offset};
    }
    // A missing patch remains a hole even when approached upside down.
    // Test only the visible plate at the player's feet, never its far face.
    beltFloor(b){
        const o=plus(b.c,b.u,1.09),d=mul(b.u,-1);
        let h=ray(o,d,1.06);
        if(!h)return null;
        if(dot(h.n,b.u)>.58)return 1.09-h.t;
        // The edge of a rivet can occlude the plate directly beneath it.
        // Require a horizontal contact under a heel or toe in that case.
        for(const offset of [-.109,.109]){
            h=ray(plus(o,b.f,offset),d,1.06);
            if(h&&dot(h.n,b.u)>.58)return 1.09-h.t;
        }
        return null;
    }
    enterBelt(data){
        const p=this.player;
        if(!data||W.station(data.x,0,data.z)!==9)return false;
        const b=beltFrame(data),floor=this.beltFloor(b);
        if(floor===null)return false;
        const height=max(.49,floor+.026);
        this.ribbon={...data,basis:b,height,long:0,across:0,vertical:0};
        this.up=b.u[1]>=0?1:-1;
        p.p=plus(b.c,b.u,height);p.ground=true;p.jumps=0;p.coyote=.12;p.tether=null;
        p.v=[0,0,0];p.fallStart=p.p[1];this.onWater=false;
        this.eye=plus(p.p,b.u,1.64);
        this.dir=this.sight;
        return true;
    }
    leaveBelt(){
        if(!this.ribbon)return;
        // Keep the look vector, then ease the horizon toward the nearest
        // global vertical. The carrier's velocity is already in world space.
        const p=this.player,f=this.sight;
        const right=rotate(this.ribbon.basis.q,forward(p.yaw+PI*.5,0));
        p.yaw=atan2(f[0],-f[2]);p.pitch=this.up*Math.asin(clamp(f[1],-1,1));
        const horizontal=mul(forward(p.yaw+PI*.5,0),this.up);
        this.releaseTilt=atan2(dot(right,cross(horizontal,f)),dot(right,horizontal));
        p.p=plus(this.eye,Y,-this.up*1.64);p.ground=false;p.fallStart=p.p[1];
        this.ribbon=null;this.catchTime=.79;this.s.arc=null;this.dirty=true;
    }
    threadBelt(item){
        const [x,j,z]=item.cell;
        if(item.type===0){
            const data={x,z,a:j?TAU:0,offset:0},b=beltFrame(data);
            if(this.beltFloor(b)===null){this.msg('衔尾廊　·　断裂');return}
            this.transit(item.cell.slice(),plus(b.c,b.u,.49),'衔尾廊');
            this.travel.arc=data;
        }else{
            this.transit(item.cell.slice(),pierOf(item.cell),j?'天面的泊处':'海面的泊处');
            this.travel.landed=true;
        }
        this.travel.up=j?-1:1;
    }
    // Crossing the belt in free fall or sailing to it from the needle works
    // too. Resolve the nearer face before changing the gravity frame.
    catchBelt(){
        const p=this.player;
        if(this.area!==16||p.tether||this.catchTime>0||abs(p.p[1]-TIDE_ZERO-300)>6.48)return;
        const [x,,z]=this.cell,d=sub(p.p,seaPoint([x,0,z],0,300));
        if(abs(hypot(d[0],d[2])-BELT_RADIUS)>5.54)return;
        const a=mod(atan2(-d[2],d[0]),TAU);
        const b=beltFrame({x,z,a,offset:0}),v=sub(p.p,b.c),dist=dot(v,b.u);
        const sign=dist<0?-1:1,offset=dot(v,b.r)*sign;
        if(abs(dist)<.12||abs(dist)>1.32||abs(offset)>4.34||dot(p.v,b.u)*sign>1.25)return;
        const f=this.sight;
        if(this.enterBelt({x,z,a:a+(sign<0?TAU:0),offset})){
            const {r,u,f:tangent}=this.ribbon.basis;
            p.yaw=atan2(dot(f,r),dot(f,tangent));p.pitch=Math.asin(clamp(dot(f,u),-.999,.999));
            this.dir=this.sight;
            this.say('ironStep',.72,.67);
        }
    }
    walkBelt(dt,desired,run,hor){
        const a=this.ribbon,p=this.player;
        const wasGround=p.ground,rate=wasGround?17:3.8;
        if(this.pendingJump>0){
            this.pendingJump-=dt;
            if(p.coyote>0||p.jumps<(this.has(3,0)?3:2)){
                const extra=p.coyote<=0;
                a.vertical=extra?8.64:8.47;p.coyote=0;
                p.jumps=extra?max(2,p.jumps+1):1;p.ground=false;this.pendingJump=0;
                this.say(extra?'wind':'ironStep',.59,1.2);
            }
        }
        const glide=this.keys.has('Space')&&a.vertical<-1.4&&(p.en>1||this.has(0,0))&&!p.ground;
        if(glide&&!this.has(0,0))p.en=max(0,p.en-4.25*dt);
        else if(this.timer.recharge<=0)p.en=min(this.maxEnergy,p.en+(p.ground?21:9)*(1+.086*this.s.skills[2])*dt);
        a.long=chase(a.long,-desired[2]*(glide?1.49:1),dt,rate);
        a.across=chase(a.across,desired[0]*(glide?1.49:1),dt,rate);
        a.vertical=glide?chase(a.vertical,-3.14,dt,9):a.vertical-23.67*dt;
        const was=a.a;
        const radius=BELT_RADIUS+a.offset*cos(was*.5)-a.height*sin(was*.5);
        a.a=mod(was+a.long*dt/radius,TAU*2);
        let lateral=a.offset+dt*a.across;
        if(abs(lateral)>4.18&&abs(lateral)>abs(a.offset)){
            // Allow climbing or cutting the low lip. The narrow ribs can only
            // stop lateral travel. There is never an invisible wall at a cut.
            const right=mul(a.basis.r,Math.sign(lateral));
            if(ray(plus(p.p,a.basis.u,.29),right,.34+abs(a.across)*dt,.228)||
               ray(plus(p.p,a.basis.u,1.21),right,.34+abs(a.across)*dt,.228)){
                a.across=0;lateral=a.offset;
            }
        }
        a.offset=lateral;
        const b=a.basis=beltFrame(a);
        if(!p.ground)a.height+=dt*a.vertical;
        const surface=this.beltFloor(b);
        p.ground=surface!==null&&a.vertical<=0&&a.height<=max(.49,surface+.026)+(wasGround?.26:.006);
        if(p.ground){
            if(!wasGround&&a.vertical<-3.7){this.motion.land=clamp(-a.vertical/27)*.135;this.say('ironStep',.72,.69)}
            const level=max(.49,surface+.026);
            a.height=wasGround?chase(a.height,level,dt,23):level;a.vertical=0;
        }
        this.up=b.u[1]>=0?1:-1;
        p.p=plus(b.c,b.u,a.height);
        p.v=plus(plus(mul(b.f,a.long),b.r,a.across),b.u,a.vertical);
        if(a.height<.08||abs(a.offset)>5.84){
            this.eye=plus(p.p,b.u,1.64);this.leaveBelt();
        }
        this.finishMove(dt,hypot(a.long,a.across),run,hor,glide);
    }
    turnWorld(){
        if(!this.sea||this.travel||this.turnTime>.01)return;
        if(this.ribbon)this.leaveBelt();
        const p=this.player,old=this.up;
        // Exchange head and foot in place, keeping the entire collision volume.
        p.p[1]+=BODY_HEIGHT*old;p.pitch=-p.pitch;p.fallStart=p.p[1];
        this.up=-old;p.ground=false;p.coyote=0;p.jumps=1;
        p.v[1]=old*max(3.45,old*p.v[1]*.32);
        this.endTether();this.pendingJump=0;this.turnTime=.98;
        this.onWater=false;this.s.turns++;this.still=0;this.dream=0;
        this.eye=plus(p.p,Y,this.up*1.64);
        this.repopulate(true);this.focus();this.flag('turn');
        this.say('seam',.77,this.up>0?1.1:.72);
    }
    seaLanding(pos,cell){
        const u=this.up;
        // Returning from the city while walking on water must preserve the
        // exact spot. Do not snap to a distant surviving part of the pier.
        const water=[pos[0],seaLevel(u)-.122*u,pos[2]];
        if(abs(pos[1]-water[1])<.24&&W.bodyClear(...water,BODY_HEIGHT*u))
            return water;
        // Railings, decks and the concrete in the garden can all disappear.
        // Probe for a floor with free headroom, then take the water if needed.
        let places=[pos,pierOf(cell)];
        for(const x of [-5,5,8,-11,16])places.push(seaPoint(cell,x,.01,161));
        for(const p of places){
            let h=ray(plus(p,Y,u*2.21),[0,-u,0],6.37,.043);
            if(!h||h.n[1]*u<.65||(h.p[1]-seaLevel(u))*u<-.08)continue;
            const dest=plus(h.p,Y,.036*u);
            if(W.bodyClear(...dest,BODY_HEIGHT*u))return dest;
        }
        for(let i=0;i<16;i++){
            const p=i===0?[pos[0],seaLevel(u),pos[2]]:seaPoint(cell,23+i*1.5,-2.59,148);
            if(W.bodyClear(...p,BODY_HEIGHT*u))return p;
        }
        return plus(pierOf(cell),Y,u*5);
    }
    // The feet follow the surface that is actually left after carving,
    // including the undersides of steel and the timbers of a grounded boat.
    footfall(run,stride){
        let sound='step',pitch=1;
        const u=this.up,p=this.player;
        if(this.onWater)sound='wash';
        else{
            const mat=this.ribbon?M.steel:ray(plus(p.p,Y,.36*u),[0,-u,0],.66)?.mat;
            if(mat===M.loam||mat===M.bark)sound='bracken';
            if(mat===M.timber)sound='boards';
            if(mat===M.steel||mat===M.plate||mat===M.iron||mat===M.hull||mat===M.rust)sound='ironStep';
            if(this.inHouse)pitch=.84;
        }
        if(this.ribbon){
            const across=smooth(.53,1.0,-cos(this.ribbon.a));
            if(across>.023)this.say('otherStep',across*(run?.47:.69),.83+across*.19,-cos(stride)*.42);
        }
        this.say(sound,this.onWater?.31:run?.67:.44,pitch*(.9+Math.random()*.18),cos(stride)*.27);
    }
    shoreTick(dt){
        const p=this.player,s=this.s;
        this.turnTime=max(0,this.turnTime-dt);
        this.catchTime=max(0,this.catchTime-dt);this.releaseTilt*=exp(-dt*6.1);
        const calm=p.ground&&!p.tether&&!this.fire&&moving(p.v)<.124&&this.timer.shot<=0;
        this.still=calm?this.still+dt:0;
        this.dream=chase(this.dream,smooth(3.7,13,this.still),dt,calm?.77:2.4);
        this.ripple=chase(this.ripple,this.onWater?clamp(moving(p.v)*.21):0,dt,4);
        const garden=this.house?(1.-smooth(44,71,abs(p.p[2]-this.house.origin[2])))*
            (1.-smooth(33,98,abs(p.p[1]-this.house.origin[1]))):0;
        this.garden=chase(this.garden,garden,dt,2.3);
        // Clock intervals reveal the occupied floors only on the first visit.
        // Reading the dream again leaves the chamber undisturbed.
        const now=this.wakeAge;
        if(now>=0&&now<10&&this.inHouse){
            const beat=floor(now/.93);
            if(beat!==this.lastReply){
                this.lastReply=beat;
                this.say('answer',.76-.043*beat,1.23-.042*beat,beat%2?.77:-.77);
            }
        }
        if(this.marker&&dist(this.eye,this.marker)<12){
            this.msg('抵达  ·  '+shoreName(s.buoy));this.mark(null);this.say('discover',.48,1.4);
        }
        if(!p.ground)return;
        const pier=pierOf(this.cell),key=this.cellId;
        if(this.area!==15&&abs(p.p[1]-pier[1])<1.25&&abs(p.p[0]-pier[0])<20&&abs(p.p[2]-pier[2])<13.7){
            const first=!this.harbors.has(key);
            if(first||idOf(...s.wharf)!==key){
                this.harbors.add(key);s.wharf=this.cell.slice();
                if(first&&this.harbors.size>1){this.say('discover',.58,.81);this.heal(35);this.award(51)}
                this.store();
            }
        }
        if(!this.opts.motion)return;
        this.trailClock-=dt;
        if(this.trailClock<0&&moving(p.v)>1.1){
            this.trailClock=.323;
            this.footprints.push({p:p.p.slice(),up:this.up,yaw:p.yaw,q:this.ribbon?.basis.q,stride:this.motion.stride});
            if(this.footprints.length>35)this.footprints.shift();
        }
    }
    sailOut(){
        if(!this.sea||this.travel)return;
        const [x,,z]=this.cell;
        let nearest=Infinity,ferry;
        for(let i=x-16;i<=x+16;i++)for(let k=z-16;k<=z+16;k++){
            const d=(i-x)**2+(k-z)**2;
            if(d<nearest&&W.station(i,0,k)===7){nearest=d;ferry=[i,0,k]}
        }
        if(!ferry)return;
        this.g.warmSky?.();
        const c=this.s.wharf;
        if(pierStation(W.station(...c)))this.s.dock=c.slice();
        this.transit(ferry,pierOf(ferry),'泊星海');
        this.travel.up=1;this.travel.ferry=true;
    }
    returnVoyage(){
        if(!this.sea||this.travel)return;
        const c=this.s.dock||[0,0,0];
        this.transit(c.slice(),pierOf(c),shoreName(c));this.travel.up=c[1]?-1:1;
    }
    crossWorld(){
        if(this.travel)return;
        this.state();
        const s=this.s,toSea=!this.sea;
        if(toSea){
            const far=W.quietSea(s.shorePos[0],s.shorePos[2])<6.12;
            if(this.g.prepareWorld)this.g.prepareWorld(far,true).catch(()=>this.msg('部分材质无法读取。'));
            else if(far)this.g.warmSky?.();
        }
        this.transit(toSea?seaCell(s.shorePos):cellAt(s.cityPos),
            (toSea?s.shorePos:s.cityPos).slice(),toSea?'无岸海':'深城');
        this.travel.crossing=true;
        this.travel.up=toSea?s.up:1;
        if(toSea&&s.arc)this.travel.arc=s.arc;
    }
    sail(cell){
        if(!this.sea||this.travel||!this.harbors.has(idOf(...cell)))return;
        this.transit(cell.slice(),pierOf(cell),shoreName(cell));
        this.travel.up=cell[1]?-1:1;this.travel.ferry=W.station(...cell)===7;
        if(this.travel.ferry)this.g.warmSky?.();
        if(this.travel.ferry&&pierStation(W.station(...this.s.wharf)))this.s.dock=this.s.wharf.slice();
    }
    changeSide(t){
        if(t.crossing){
            this.history.save(this.logs[+this.sea]);
            this.sea=!this.sea;W.setSea(+this.sea);
            this.history=this.histories[+this.sea];
            this.history.start(this.s.seed,t.pos,this.opts.quality);
            this.refreshMark();
        }else this.history.stream(this.s.seed,t.pos,this.opts.quality);
        this.up=t.up??this.up;
        this.ribbon=null;this.catchTime=this.releaseTilt=0;
        this.still=this.turnTime=this.dream=this.garden=this.ripple=0;
        this.onWater=false;this.footprints=[];this.trailClock=0;
        this.g.dirty=true;this.g.prev=null;
        this.aimed=null;this.hookTarget=null;this.lastHit=null;
    }
    checkPortal(){
        const v=this.portal;
        if(!v||dist(v.a,this.player.p)>72)return false;
        if(v.cuts===W.damageCount())return v.lit;
        const intact=q=>{
            for(let point of [[-2.142,2.76,0],[2.142,2.76,0],[0,5.95,1.13],[0,5.95,-1.13],[0,.144,0]]){
                const hit=ray(add(q,point),Y,.061);
                if(!hit||hit.mat!==M.glass)return false;
            }
            return true;
        };
        v.cuts=W.damageCount();return v.lit=intact(v.a)&&intact(v.b);
    }
    crossPortal(before){
        const v=this.portal,p=this.player;
        if(!v||abs(p.p[2]-v.a[2])>1.3||abs(p.p[0]-v.a[0])>2.1)return;
        const dz=p.p[2]-v.a[2],old=before[2]-v.a[2],h=p.p[1]-v.a[1];
        if(h<-.15||h>3.63||dz*old>0||abs(dz-old)<.00001||!this.checkPortal())return;
        // Both apertures share the same basis. Translate position and velocity
        // frame directly, preserving the player's aim and running speed.
        p.p[1]+=v.rise;p.p[2]=v.b[2]+Math.sign(dz-old)*max(.086,abs(dz));p.fallStart+=v.rise;
        p.tether=null;p.invulnerable=1.54;this.s.folds++;this.timer.pulse=.129;
        this.timer.scan=0;this.lastHit=null;this.aimed=null;this.resetEncounter();
        this.shots=[];this.specks=[];this.streaks=[];this.chips=[];this.sediment=[];this.echoes=[];this.floats=[];this.bursts=[];
        this.say('seam',.86,v.rise>0?1.25:.74);
        this.g.climate=structuredClone(CLIMATES[areaAt(v.to)]);
        this.g.dirty=true;
        if(this.flag('seam'))this.msg('折隙门','咫尺之间，越过三层。');
    }
    get atlasPosition(){
        if(this.sea)return {cell:this.cell.slice(),type:0};
        if(W.inscription(...this.cell)>=0&&dist(this.player.p,wayPoint(this.cell,4))<8.6)return {cell:this.cell.slice(),type:4};
        if(this.portal&&dist(this.player.p,this.portal.a)<3.3)return {cell:this.cell.slice(),type:3};
        if(this.room)return {cell:this.room.slice(),type:2};
        let c=this.cell.slice();
        const onPeak=(W.cellInfo(...c)&1)&&dist(this.player.p,summitOf(c))<6.6;
        return {cell:c,type:onPeak?1:0};
    }
    get activeMark(){return this.sea?(this.s.buoy?{cell:this.s.buoy,type:0}:null):this.s.mark}
    refreshMark(){
        const m=this.activeMark;
        this.marker=m?(this.sea?pierOf(m.cell):wayPoint(m.cell,m.type)):null;
    }
    mark(cell,type=0){
        if(this.sea)this.s.buoy=cell?cell.slice():null;
        else this.s.mark=cell?{cell:cell.slice(),type}:null;
        this.refreshMark();
        this.store();
    }
    focus(){
        let p=this.player,eye=this.eye,dir=this.dir;
        this.near=null;this.hookTarget=null;let best=Infinity,hookScore=.9965;
        // Perches are generous grapple targets when their beacon is in sight.
        for(let a of this.items){
            if(a.kind==='peak'){
                const v=sub(a.p,eye),d=len(v),alignment=dot(dir,v)/max(.01,d);
                if(d>6&&d<151&&alignment>hookScore&&W.ray(...eye,...norm(v),d-5,.02)<0){
                    this.hookTarget=a;hookScore=alignment;
                }
            }
            if(!this.present(a))continue;
            let v=sub(a.p,eye),d=len(v);
            if(d>(a.kind==='dream'?5.1:a.kind==='voice'?5.3:a.kind==='lift'||a.kind==='wharf'?3.9:3.32))continue;
            const facing=dot(v,dir)/max(d,.001);
            if(d>1.98&&facing<-.18&&a.kind!=='lift'&&a.kind!=='peak')continue;
            if(d>1.4&&W.ray(...eye,...norm(v),d-(a.kind==='passage'?.61:.27),0)>=0)continue;
            let score=d-facing*.9;
            if(score<best){best=score;this.near=a}
        }
        const hit=ray(eye,dir,192);
        this.aimPoint=hit;let nearest=hit?hit.t:192;this.aimed=null;
        for(let a of this.enemies){
            if(a.hp<=0)continue;
            const t=foeHit(eye,dir,a,.077,this.t,eye,this.opts.form);
            if(t<nearest){this.aimed=a;nearest=t}
        }
    }
    present(item){
        if(item.kind==='bell')return !this.boss&&!this.fallen;
        if(item.axis||item.kind==='belt'){
            if(dist(item.p,this.player.p)>150)return false;
            if(item.cuts===W.damageCount())return item.intact;
            item.cuts=W.damageCount();
            const normal=item.axis||[0,item.up,0],h=ray(item.p,mul(normal,-1),item.axis?1.56:1.22);
            return item.intact=!!h&&dot(normal,h.n)>.64&&(item.axis?h.t>.7:h.mat===M.hull);
        }
        if(item.kind==='lift'||item.kind==='wharf')return this.liftExists(item);
        const bell=item.kind==='passage',flower=item.kind==='dream'&&(item.type===1||item.type===7);
        if(!bell&&!flower)return true;
        if(dist(item.p,this.player.p)>150)return false;
        if(item.cuts===W.damageCount())return item.intact;
        item.cuts=W.damageCount();
        if(bell){
            const h=ray(plus(item.p,Y,-.25),Y,.239);
            return item.intact=h?.mat===M.cinder;
        }
        const sign=item.up||1;
        const point=item.type===7?[sign*.10,.19*sign,.035]:[sign*.085,.169*sign,.06];
        const h=ray(add(item.p,point),[0,-sign,0],.265,0,true);
        return item.intact=h?.mat===M.scarlet||h?.mat===M.flax;
    }
    liftExists(item){
        if(dist(item.p,this.player.p)>150)return false;
        if(item.cuts===W.damageCount())return item.intact;
        item.cuts=W.damageCount();
        const side=item.up||1;
        let h=ray(plus(item.p,Y,.36*side),[0,-side,0],.825);
        return item.intact=!!h&&h.mat===M.basalt;
    }
    look(dx,dy){
        if(this.travel)return;
        const p=this.player,k=.00203*this.opts.sensitivity;
        if(p.tether?.high&&abs(dy)>.65)p.tether.manual=true;
        p.yaw=mod(p.yaw+dx*k*(this.ribbon?1:this.up)+PI,TAU)-PI;
        p.pitch=clamp(p.pitch-dy*k*(this.opts.invert?-1:1),-1.545,1.542);
        if(this.opts.motion){
            this.motion.swayX=clamp(this.motion.swayX-dx*.00023,-.046,.046);
            this.motion.swayY=clamp(this.motion.swayY+dy*.00019,-.031,.031);
        }
    }
    resetControls(){
        this.pendingSkill=false;
        this.keys.clear();this.fire=false;this.queuedFire=0;this.pull=false;this.player.tether=null;
        this.timer.recall=0;this.timer.mend=0;this.mendPoint=null;this.pendingJump=0;
    }
    beginFire(){
        // A quick click can begin and end between two simulation ticks.
        if(this.travel)return;
        this.fire=true;this.queuedFire=.135;
    }
    press(code){
        if(this.travel||this.keys.has(code))return;
        this.keys.add(code);
        if(code==='Space')this.pendingJump=.15;
        if(code==='KeyE')this.interact();
        if(code==='KeyQ')this.shock();
        if(code==='KeyZ'||code==='KeyC'){
            const weapon=code==='KeyZ'?1:2;
            this.wield(weapon===this.blade?0:weapon);
        }
        if(code==='KeyF')this.scan();
        if(code==='KeyB')this.findDamage();
        if(code==='KeyG'&&this.sea)this.turnWorld();
        if(code==='KeyT')this.crossWorld();
        if(code==='KeyL'){this.lamp=!this.lamp;this.say('tick')}
        if(code==='KeyH')this.clean=!this.clean;
        if(/^Digit[1-8]$/.test(code)){
            const id=this.s.gear[Number(code.slice(-1))-1];if(id!==undefined)this.equip(id);
        }
    }
    release(code){
        this.keys.delete(code);
        if(code==='KeyR')this.timer.recall=0;
        if(code==='KeyB'){this.timer.mend=0;this.mendPoint=null}
    }
    findDamage(){
        this.mendPoint=this.history.closest(this.eye,this.dir);this.timer.mend=0;
        if(!this.mendPoint)this.msg('附近没有裂口');
        else this.say('scan',.31,1.42);
    }
    restoreNearby(){
        const point=this.mendPoint,p=this.player;
        if(!point)return;
        let count=this.history.mend(point,10);
        this.mendPoint=null;this.timer.mend=0;
        if(!count)return;
        this.history.start(this.s.seed,p.p,this.opts.quality);this.g.dirty=true;
        if(this.portal)this.portal.cuts=-1;
        this.repopulate(true);
        this.splash(point,ICE,32,1.84);this.burst(point,ICE,5.8,.66,ax(Y,-p.yaw),M.mint);
        this.say('discover',.51,1.61);this.flag('mend');
        // A player standing inside a rough tunnel may be embedded when it heals.
        if(!this.ribbon&&!W.bodyClear(...p.p,BODY_HEIGHT*this.up)){
            const fresh=this.safeAt(p.p,this.cell);
            p.p=fresh;p.v=[0,0,0];p.fallStart=fresh[1];p.tether=null;
            this.eye=plus(fresh,Y,1.64*this.up);
        }
        this.msg('裂口已合拢');this.store();
    }
    wield(id){
        if(id===this.blade||this.travel)return;
        this.pendingSkill=false;
        this.blade=id;this.swing=null;this.combo=0;this.chainUntil=0;
        this.motion.draw=.74;this.motion.recoil=0;this.timer.shot=max(.23,this.timer.shot);
        this.queuedFire=0;this.say('equip');this.signal('equip',this.activeId);
    }
    equip(id){
        if(!this.s.gear.includes(id))return;
        if(this.blade)this.wield(0);
        if(id!==this.activeId){
            this.activeId=id;this.motion.draw=.88;this.motion.recoil=0;this.timer.shot=.237;
            this.dirty=true;this.say('equip');this.signal('equip',id);
        }
    }
    cycle(sign,all=false){
        const a=this.s.gear,slots=a.length+(all?2:0);
        const index=all&&this.blade?a.length+this.blade-1:a.indexOf(this.activeId);
        const next=mod(index+sign,slots);
        if(next>=a.length)this.wield(next-a.length+1);else this.equip(a[next]);
    }
    noteAt(type){
        const {notes,seed}=this.s;
        if(!notes.includes(type)||notes.length>=LORE.length)return type;
        const candidates=LORE.map((_,i)=>i).filter(i=>!notes.includes(i));
        return candidates[hash(type+seed+notes.length)%candidates.length];
    }
    interact(){
        this.focus();const a=this.near;
        if(!a){this.scan();return}
        if(a.kind==='bell'){this.ringBell();return}
        if(a.kind==='passage'){this.returnVoyage();return}
        if(a.kind==='belt'){this.threadBelt(a);return}
        if(a.kind==='wharf'){this.signal('harbor',a.cell);return}
        if(a.kind==='dream'){
            const first=this.flag('dream'+a.type);
            if(a.type===7&&this.house&&this.flag(this.house.key)){
                this.awakened=this.house.key;this.wakeTime=this.t;this.lastReply=-1;
            }
            if(first){this.award(67);this.heal(52)}
            this.player.en=this.maxEnergy;this.say('plate',.72,1+a.type*.049);
            this.store();this.resetControls();this.signal('dream',a.type);return;
        }
        if(a.kind==='sigil'){
            const n=a.type,old=this.s.sigils[n],first=!this.s.sigils.some(Boolean);
            this.picked.add(a.id);this.items=this.items.filter(i=>i!==a);this.near=null;
            this.s.sigils[n]=min(3,old+1);
            if(first)this.s.sigil=n;
            this.heal(36);this.player.en=this.maxEnergy;this.award(old===0?88:old<3?59:42);
            this.splash(a.p,PALETTE[SIGILS[n].m],41,1.43);this.say('level',.75,1.26);
            this.msg((old===0?'发现刻印':old<3?'刻印加深':'共鸣')+'  ·  '+SIGILS[n].name+' '+ROMANS[this.s.sigils[n]-1],
                old===3?'回响　+42':(first?'已佩戴　·　':'')+SIGILS[n].tone,'sigil');
            this.flag('sigil');this.store();return;
        }
        if(a.kind==='peak'){
            const key=a.id.split(':')[0];
            this.peaks.add(key);this.items=this.items.filter(i=>i!==a);this.near=null;
            this.splash(a.p,SHINE,54,2.31);this.say('discover');this.award(104);this.heal(60);
            let fresh=RELICS.map((_,i)=>i).filter(i=>!this.s.gear.includes(i));
            let bonus=fresh.length?fresh[hash(this.s.luck^this.peaks.size)%fresh.length]:-1;
            if(bonus!==-1)this.s.gear.push(bonus);
            this.msg('天穹台  ·  '+AREAS[a.type][0],bonus<0?'落脚点已点亮':'发现遗器　·　'+relic(bonus).name,'peak');
            this.store();return;
        }
        if(a.kind==='voice'){
            this.signal('voice',a.type);this.say('plate',.54,1+a.type*.082);return;
        }
        if(a.kind==='lift'){
            this.signal('lift',cellAt(a.p));return;
        }
        this.picked.add(a.id);
        this.items=this.items.filter(i=>i!==a);this.near=null;this.dirty=true;
        if(a.kind==='weapon'){
            this.s.drops=this.s.drops.filter(i=>i.id!==a.id);
            const r=relic(a.type),first=!this.s.gear.includes(a.type);
            if(first){
                this.s.gear.push(a.type);this.equip(a.type);
                this.msg(r.name,r.tone.name+'　·　'+r.mode+'　·　'+r.tone.effect,'weapon');
            }else{
                this.equip(a.type);this.heal(19);this.msg('同调  ·  '+r.name,'回响　+28　　生命　+19','weapon');
            }
            this.award(first?18:28);this.say('find');this.splash(a.p,r.tone.col,20,.86);this.flag('weapon');
        }else{
            const note=this.noteAt(a.type),seen=this.s.notes.includes(note);
            if(!seen)this.s.notes.push(note);
            this.heal(26);this.award(seen?12:38);this.flag('note');this.say('find');
            this.signal('record',{note,newly:!seen});this.resetControls();
        }
        this.store();
    }
    answer(n,choice){
        if(!RESIDENTS[n]||![0,1].includes(choice))return;
        const s=this.s,first=s.answers[n]===-1;
        s.answers[n]=choice;s.memory=n;
        if(first){this.heal(45);this.award(85)}
        this.say('level',.69,1+n*.084);this.store();
    }
    carry(n){
        if(n<0||this.s.answers[n]!==-1){
            this.s.memory=this.s.memory===n?-1:n;this.say('equip');this.store();
        }
    }
    wearSigil(n){
        if(!Number.isInteger(n)||!this.s.sigils[n])return;
        this.s.sigil=this.s.sigil===n?-1:n;this.casts=0;
        this.motion.draw=.64;this.say('equip',1,.91+n*.071);this.store();
    }
    scan(){
        if(this.timer.scan>this.scanTime-1.28)return;
        this.timer.scan=this.scanTime;this.scanOrigin=this.eye.slice();
        this.say('scan');this.flag('scan');
    }
    heal(n){this.player.hp=min(this.maxHp,this.player.hp+n)}
    award(n){
        const s=this.s;s.xp+=n;
        while(s.xp>=nextLevel(s.rank)){
            s.xp-=nextLevel(s.rank);s.rank++;
            if(s.skills.some(x=>x<10))s.points=min(s.points+1,40-s.skills.reduce((a,b)=>a+b,0));
            this.heal(24);this.say('level');
            this.msg('共鸣  ·  '+pad(s.rank),s.points?'可用点数　'+pad(s.points):'生命　+24','rank');
        }
        this.dirty=true;
        this.signal('xp',n);
    }
    upgrade(i){
        if(this.s.points<1||this.s.skills[i]>=10||!Number.isInteger(i)||i<0||i>3)return;
        this.s.points--;this.s.skills[i]++;this.s.levelled++;
        if(!i)this.heal(20);if(i===2)this.player.en+=20;
        this.say('level',.72,1.17);this.store();
    }
    approachSide(peak){
        // A clear sight line can skim the lip of a twisted walkway. Probe both
        // ends of the player capsule before selecting the last arc of the climb.
        const p=this.player.p,v=sub(p,peak);v[1]=0;
        const side=len(v)>.05?norm(v):Z;
        const free=(a,b)=>{
            let path=sub(b,a),l=len(path),d=norm(path);
            for(let lift of [.47,1.43,.95]){
                if(W.ray(...plus(a,Y,lift),...d,l,.389)>=0)return false;
            }
            return true;
        };
        const top=plus(peak,Y,2.09);
        for(let theta of [0,.32,-.32,.58,-.58,.91,-.91,1.32,-1.32,1.78,-1.78]){
            const n=rotate(ax(Y,theta),side),edge=plus(top,n,7.13);
            if(free(p,edge)&&free(edge,plus(top,n,1.71)))return n;
        }
        return null;
    }
    startTether(){
        const p=this.player;
        if(this.travel||p.tether||p.boost>0)return;
        if(p.en<9){this.msg('能量不足');return}
        this.dir=this.sight;this.focus();
        let hit=ray(this.eye,this.dir,(153+this.s.skills[2]*5+(this.has(1,1)?60:0))*this.reachBonus);
        if(this.hookTarget){
            hit={p:plus(this.hookTarget.p,Y,1.09),n:Y,t:dist(this.eye,this.hookTarget.p),high:true,side:this.approachSide(this.hookTarget.p)};
        }
        if(hit&&hit.t>1.36){
            if(this.ribbon)this.leaveBelt();
            p.tether={...hit,age:0,origin:p.p.slice()};
            p.en-=this.has(1,1)?2.5:5;this.pull=true;this.say('hook');this.flag('hook');
            this.splash(hit.p,[.39,1,.94],7,.65);
        }else if(!hit&&p.en>=16){
            if(this.ribbon)this.leaveBelt();
            p.v=plus(mul(p.v,.26),this.dir,(24+this.s.skills[2]*.7)*(this.has(3,1)?1.24:1));p.v[1]+=5.8*this.up;
            p.boost=.61;p.en-=16;p.ground=false;
            this.say('wind');this.flag('hook');this.timer.pulse=.16;
        }
    }
    endTether(){
        const p=this.player;this.pull=false;
        if(p.tether){p.tether=null;p.v=mul(p.v,.73);p.boost=.15}
    }
    move(dt){
        const p=this.player,m=this.motion,K=this.keys,up=this.up;
        let hor=+K.has('KeyD')-K.has('KeyA'),front=+K.has('KeyW')-K.has('KeyS');
        if(K.has('ArrowLeft')||K.has('ArrowRight')||K.has('ArrowUp')||K.has('ArrowDown'))
            this.look((+K.has('ArrowRight')-K.has('ArrowLeft'))*dt*884,(+K.has('ArrowDown')-K.has('ArrowUp'))*dt*636);
        const go=front||hor,running=K.has('ShiftLeft')||K.has('ShiftRight');
        const stride=this.tower?.level?(running?2.45:1.32):this.onWater?(running?2.44:1.38):1;
        const spd=(running?11.64*(this.has(3,1)?1.24:1):6.84)*stride;
        const desired=mul(norm(add(mul(forward(p.yaw,0),front),mul([cos(p.yaw),0,sin(p.yaw)],hor*(this.ribbon?1:up)))),spd);
        p.boost=max(0,p.boost-dt);p.coyote=max(0,p.coyote-dt);
        p.invulnerable=max(0,p.invulnerable-dt);
        if(p.ground){p.coyote=.127;p.jumps=0;p.fallStart=p.p[1]}
        if(this.ribbon)return this.walkBelt(dt,desired,running,hor);
        if(this.pendingJump>0){
            this.pendingJump-=dt;
            if(p.tether||p.coyote>0||p.jumps<(this.has(3,0)?3:2)){
                const extra=(!p.tether&&p.coyote<=0);
                if(p.tether)this.endTether();
                p.v[1]=(extra?8.64:8.47)*up;p.ground=false;
                p.coyote=0;p.jumps=extra?max(2,p.jumps+1):1;
                this.say(extra?'wind':'step',.69,1.18);this.pendingJump=0;
            }
        }
        const gliding=K.has('Space')&&p.v[1]*up<-1.4&&(p.en>1||this.has(0,0))&&!p.ground&&!p.tether;
        if(p.tether){
            const t=p.tether; t.age+=dt;
            let goal=plus(t.p,t.n,.71);
            if(t.high){
                const approach=sub(t.origin,t.p);approach[1]=0;
                // Rise clear of the lip before drawing in. Finish at the rim of
                // the bronze dial so the floating reward stays in front of us.
                const side=t.side||(len(approach)>.05?norm(approach):Z);
                goal=plus(goal,side,p.p[1]<t.p[1]-1.7?7.13:1.91);
                if(this.opts.motion&&p.p[1]>t.p[1]-5.5&&p.pitch>.087&&!t.manual)
                    p.pitch=chase(p.pitch,.08,dt,8.1);
            }
            goal[1]+=up*(t.n[1]*up>.6?.29:.44);
            const d=sub(goal,p.p),l=len(d);
            const speed=min(37+1.19*this.s.skills[2],9+l*2.7);
            p.v=lerp3(p.v,plus(mul(norm(d),speed),desired,t.high?.076:.34),1-exp(-dt*12));
            p.en=max(0,p.en-dt*(this.has(1,1)?6.75:13.5));
            p.jumps=0;p.fallStart=p.p[1];
            if(l<1.66||t.age>6.9||p.en<=0){
                this.endTether();p.v[1]=t.high?0:up*max(p.v[1]*up,5.35);if(t.high)p.v=mul(p.v,.14);
            }
        }else{
            const rate=p.ground?17:go?3.45:.81;
            for(let j of [0,2])p.v[j]=chase(p.v[j],desired[j]*(gliding?1.49:1),dt,p.boost>.24?1.21:rate);
            p.v[1]=up*(gliding?chase(p.v[1]*up,-3.14,dt,9):max(this.sea?-69:-46,p.v[1]*up-23.67*dt));
            if(gliding&&!this.has(0,0))p.en=max(0,p.en-4.25*dt);
            else if(p.boost<=0&&this.timer.recharge<=0)p.en=min(this.maxEnergy,p.en+(p.ground?21:9)*(1+.086*this.s.skills[2])*dt);
        }
        let vy=p.v[1]*up,wasGround=p.ground;
        const before=p.p;
        const flags=W.moveBody(...p.p,...p.v,dt,BODY_HEIGHT*up),a=wasmResults;
        p.p=[a[0],a[1],a[2]];p.v=[a[3],a[4],a[5]];p.ground=(flags&1)!==0;
        if(this.sea){
            const level=seaLevel(up);
            this.onWater=(p.p[1]-level)*up<=-.116&&p.v[1]*up<=0;
            if(this.onWater){
                p.p[1]=level-.122*up;p.ground=true;p.v[1]=0;
                if(!wasGround&&vy<-2.8){this.ripple=1.42;this.say('wash',.75,.82)}
            }
        }
        if(this.portal)this.crossPortal(before);
        if((flags&2)&&p.tether&&p.tether.age>.26){
            p.v[1]=up*max(p.v[1]*up,7.15);
            if(dist(p.p,p.tether.p)<2.67){this.endTether();p.v[1]=7.93*up}
        }
        if(!wasGround&&p.ground&&vy<-3.7){
            m.land=clamp(-vy/27)*.135;if(!this.onWater)this.say('land',clamp(-vy/16,.25,1));
            if(vy<-21)this.shake(.099,.04);
        }
        if(!this.sea&&!p.ground&&p.p[1]<p.fallStart-127&&!gliding&&!p.tether)this.recall(false,'失足');
        if(this.sea)this.catchBelt();
        this.finishMove(dt,moving(p.v),running,hor,gliding);
    }
    finishMove(dt,pace,running,hor,gliding=false){
        const p=this.player,m=this.motion;
        if(p.ground&&pace>.68){
            this.s.steps+=dt*pace;
            const phase=m.stride;
            m.stride+=min(14,pace)*dt*1.35;
            if(floor(phase/PI)!==floor(m.stride/PI))this.footfall(running,m.stride);
        }
        m.walk=chase(m.walk,p.ground&&!this.onWater?clamp(pace/9.2):0,dt,9);
        m.lean=chase(m.lean,hor*-.012,dt,5);
        m.tether=chase(m.tether,p.tether?1:0,dt,14);
        m.glide=chase(m.glide,gliding&&!p.ground?1:0,dt,9);
        // On release let the wrist settle even after mendPoint disappears.
        m.stitch=chase(m.stitch,clamp(this.timer.mend/.82),dt,this.timer.mend?29:12);
        m.land*=exp(-dt*9.5);m.swayX*=exp(-dt*7);m.swayY*=exp(-dt*8.8);
        m.recoil*=exp(-dt*10);m.slash*=exp(-dt*7.2);m.draw=max(0,m.draw-dt*3.8);
        const stride=this.opts.motion?.033*sin(m.stride*2)*m.walk:0;
        this.eye=plus(p.p,this.normal,1.64+stride-(this.opts.motion?m.land:0));
        this.dir=this.sight;
        if(this.tower)return;
        if(!this.sea){this.s.deepest=min(this.s.deepest,floor(p.p[1]));this.s.highest=max(this.s.highest,floor(p.p[1]))}
        let changed=this.history.stream(this.s.seed,p.p,this.opts.quality);
        if(changed){this.g.dirty=true;if(this.portal)this.portal.cuts=-1}
        this.repopulate();
        if(this.sea)return this.shoreTick(dt);
        if(this.marker&&dist(this.eye,this.marker)<(this.s.mark.type===0?13:4.7)){
            const {cell,type}=this.s.mark;
            this.msg('抵达  ·  '+wayTitle(cell,type));
            this.say('discover',.48,1.4);this.mark(null);
        }
        if(p.ground){
            let origin=cellCenter(...this.cell),local=sub(p.p,origin),key=idOf(...this.cell);
            if(abs(local[1])<2.3&&abs(local[0])<18.6&&abs(local[2])<18.6&&W.cellInfo(...this.cell)&1){
                if(!this.visited.has(key)||idOf(...this.s.anchor)!==key||this.s.anchorPos[2]===74&&this.s.anchorPos[0]===0){
                    let fresh=!this.visited.has(key);
                    this.visited.add(key);this.s.anchor=[...this.cell];this.s.anchorPos=p.p.slice();
                    this.heal(fresh?45:10);
                    if(fresh){
                        this.signal('area',{id:this.area,cell:this.cell,entered:true});
                        this.say('discover');this.award(47);
                    }
                    this.store();
                }
            }
        }
    }
    camera(){
        const p=this.player,m=this.motion,k=this.timer,opts=this.opts;
        const shake=opts.motion?k.shakePower*clamp(k.shake*7):0;
        const pitch=p.pitch+sin(this.t*121)*shake*.28+(opts.motion?m.recoil*.0115:0);
        const yaw=p.yaw+cos(this.t*94)*shake*.24;
        let fov=opts.fov+(opts.motion?(m.tether*6.5+smooth(7,12,moving(p.v))*3.14):0);
        const tilt=opts.motion?m.lean+shake*.17*sin(this.t*85):0;
        if(this.ribbon){
            const cam=frame(this.eye,yaw,pitch,fov,innerWidth/innerHeight,tilt);
            for(const key of ['r','u','f'])cam[key]=rotate(this.ribbon.basis.q,cam[key]);
            cam.yaw=atan2(cam.f[0],-cam.f[2]);
            return cam;
        }
        const turn=opts.motion?smooth(0,.98,this.turnTime):0;
        const roll=this.up<0?PI*(1.-turn):PI*turn;
        return frame(this.eye,yaw,pitch*this.up,fov,innerWidth/innerHeight,tilt+roll+(opts.motion?this.releaseTilt:0));
    }
    safeAt(pos,cell){
        if(this.sea)return this.seaLanding(pos,cell);
        const center=cellCenter(...cell);
        const probes=[pos,add(center,[0,0,12]),add(center,[0,0,-14]),add(center,[-8,0,5])];
        for(let r of [6,12,18,32,48,66,93,121])for(let n=0;n<16;n++){
            const x=cos(n*PI/8)*r,z=sin(n*PI/8)*r;
            probes.push(add(center,[x,0,z]));
        }
        for(let q of probes){
            let h=ray(plus(q,Y,2.3),[0,-1,0],5.65,.07);
            if(!h||h.n[1]<.68)continue;
            let foot=plus(h.p,Y,.02);
            if(W.bodyClear(...foot,BODY_HEIGHT))return foot;
        }
        for(let i=1;i<=3;i++){
            let h=ray(add(center,[162*i,6,14]),[0,-1,0],14);
            if(h)return plus(h.p,Y,.08);
        }
        return plus(pos,Y,4);
    }
    transit(target,pos,title,dying=false){
        if(this.travel)return;
        this.resetControls();
        this.resetEncounter();
        this.travel={target,pos,title,time:0,duration:dying?2.85:1.57,moved:false,dying};
        this.say(dying?'die':'warp');this.signal('transit',title);
    }
    recall(dying=false,title='归返'){
        if(this.sea){
            if(this.travel)return;
            const c=this.s.wharf;
            if(W.station(...c)===7&&!dying&&this.area===14){this.returnVoyage();return}
            this.transit(c.slice(),pierOf(c),dying?'躯壳消散':title,dying);
            this.travel.up=c[1]?-1:1;return;
        }
        this.transit(this.s.anchor.slice(),this.s.anchorPos.slice(),dying?'躯壳消散':title,dying);
    }
    jumpTo(cell,title='折叠街道'){
        let p=add(cellCenter(...cell),[0,0,14]);
        this.transit(cell,p,title);
    }
    jumpToPeak(cell){
        const p=plus(summitOf(cell),Z,2.63);
        this.transit(cell,p,'天穹台');
        this.travel.peak=true;
    }
    nextFloor(cell,dir){
        let [x,y,z]=cell;
        for(let l=1;l<=4;l++){
            const dest=[x,y+l*dir,z];
            if(W.cellInfo(...dest)&1)return dest;
        }
        const ny=y+dir;
        for(let dx of [1,-1,2])if(W.cellInfo(x+dx,ny,z)&1)return [x+dx,ny,z];
        return [x+3,0,z];
    }
    slide(dt){
        const t=this.travel;t.time+=dt;
        if(!t.moved&&t.time>t.duration*.49){
            t.moved=true;
            this.changeSide(t);
            const p=this.player;
            if(t.arc&&!this.enterBelt(t.arc)){
                t.arc=null;t.pos=pierOf(t.target);this.msg('衔尾廊　·　断裂');
            }
            if(!this.ribbon){
                p.p=this.safeAt(t.pos,t.target);p.v=[0,0,0];p.ground=false;p.fallStart=p.p[1];
            }
            if(t.peak&&dist(p.p,t.pos)>6.1)this.msg('天穹台已损毁','在附近找到了安全的落脚处。');
            p.pitch=t.peak?-.24:t.ferry?.236:this.sea?.203:.089;p.yaw=t.peak?PI:0;p.jumps=0;p.en=this.maxEnergy;p.invulnerable=3.69;
            if(this.ribbon)p.pitch=.046;
            this.eye=plus(p.p,this.normal,1.64);this.dir=this.sight;
            if(t.dying){p.hp=this.maxHp;this.s.revivals++}
            this.shots=[];this.specks=[];this.streaks=[];this.chips=[];this.sediment=[];this.echoes=[];this.floats=[];this.bursts=[];
            this.timer.hurt=this.timer.scan=this.timer.shake=0;
            this.repopulate(true);this.focus();
            this.g.climate=structuredClone(this.sea?STRAND_AIR:CLIMATES[this.area]);
        }
        if(t.time>=t.duration){
            this.travel=null;this.signal('transit','');this.say('discover',.45,1.28);
            if(t.crossing||t.ferry||t.landed||t.arc){this.player.ground=true;this.store();this.signal('area',{id:this.area,cell:this.cell,entered:true})}
        }
    }
    shake(time,power){
        this.timer.shake=time;this.timer.shakePower=power;
    }
    tick(dt){
        if(this.travel){this.slide(dt);return}
        this.t+=dt;this.s.time+=dt;this.saveClock+=dt;
        let k=this.timer;
        for(let name of ['shot','pulse','echo','scan','hit','hurt','shake','grace','recharge'])k[name]=max(0,k[name]-dt);
        if(this.keys.has('KeyR')){
            k.recall+=dt;if(k.recall>.767){this.recall();return}
        }
        if(this.mendPoint&&this.keys.has('KeyB')){
            k.mend+=dt;if(k.mend>=.82)this.restoreNearby();
        }
        this.move(dt);if(this.travel)return;
        this.focus();
        if(this.swing)this.advanceSwing(dt);
        if(this.pendingSkill&&!this.swing&&k.shot<=0){
            this.pendingSkill=false;this.startSwing(true);
        }
        if((this.fire||this.queuedFire>0)&&k.shot<=0){this.attack();this.queuedFire=0}
        else this.queuedFire=max(0,this.queuedFire-dt);
        this.updateFoes(dt);this.updateShots(dt);this.updateEffects(dt);
        if(this.tower&&this.ended)return;
        const p=this.player;
        p.regen+=dt;
        if(p.regen>7&&p.hp<(this.has(5,0)?this.maxHp:48))this.heal(dt*3.1);
        if(this.has(1,0)&&p.ground&&moving(p.v)<.17)this.heal(dt*4);
        if(this.tower)return;
        if(this.sea){
            this.water=0;
            if(this.saveClock>(this.dirty?5.5:15)&&p.ground)this.store(true);
            return;
        }
        const climate=CLIMATES[this.area];
        this.water=chase(this.water,this.area===2?1:0,dt,.62);
        for(let i=0;i<4;i++)this.g.climate[i]=lerp3(this.g.climate[i],climate[i],1-exp(-dt*.32));
        this.g.climate[4]=chase(this.g.climate[4],climate[4],dt,.34);
        if(this.saveClock>(this.dirty?5.5:15)&&p.ground)this.store(true);
    }
}
