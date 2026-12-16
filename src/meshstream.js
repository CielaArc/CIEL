// One background builder per live game. The pending set is bounded by the
// 48 monster meshes, the noise volume and a set of plants. Keep the GPU cache,
// dropping source arrays as soon as their buffers have been uploaded.
class MeshStream{
    constructor(renderer){
        this.r=renderer;
        this.pending=new Map();this.dispatched=[];
        this.ready=new Map();
        this.inFlight=-1;
        this.disabled=typeof Worker!=='function'||typeof MESH_SOURCE==='undefined';
        this.completed=0;
    }
    has(id){
        if(id===GEL_DENSITY)return !!this.r.gelTexture;
        if(id>=GEL_OFFSET)return this.r.gelBuffers.has(id-GEL_OFFSET);
        return id===24?!!this.r.forest:this.r.mantles.has(id);
    }
    queue(id,priority){
        if(this.disabled||this.has(id)||this.ready.has(id)||this.inFlight===id||this.dispatched.includes(id))return;
        if(!this.pending.has(id)||this.pending.get(id)<priority)this.pending.set(id,priority);
    }
    request(id,priority=0){
        this.queue(id,priority);
        if(this.pending.size)this.pump();
    }
    pump(){
        if(this.disabled||this.inFlight!==-1)return;
        clearTimeout(this.expire);
        if(!this.pending.size){
            this.expire=setTimeout(()=>this.stop(),14000);
            return;
        }
        try{
            if(!this.worker){
                const url=URL.createObjectURL(new Blob([MESH_SOURCE],{type:'text/javascript'}));
                try{this.worker=new Worker(url,{name:'CIEL · geometry'})}
                finally{URL.revokeObjectURL(url)}
                this.worker.onerror=e=>{e.preventDefault();this.fail(e.message)};
                this.worker.onmessageerror=()=>this.fail('transfer');
                this.worker.onmessage=({data})=>{
                    if(data.id!==this.inFlight)return;
                    if(!this.has(data.id))this.ready.set(data.id,data);
                    this.completed++;
                    if(this.dispatched.length){
                        this.inFlight=this.dispatched.shift();
                    }else{
                        clearTimeout(this.guard);
                        this.inFlight=-1;
                        this.pump();
                    }
                };
                this.worker.postMessage({sockets:REEF_LENSES,brow:REEF_BROW,masses:GEL_MASSES,keeper:KEEPER});
            }
            let best=-Infinity,id=-1;
            for(const [key,rank] of this.pending){
                if(this.has(key)){this.pending.delete(key);continue}
                if(rank>best){id=key;best=rank}
            }
            if(id===-1){this.stop();return}
            this.pending.delete(id);
            this.inFlight=id;
            this.guard=setTimeout(()=>this.fail('timeout'),10000);
            // Send tiny silhouettes together, in range order. The worker
            // can continue during WebP decode, before the next UI turn.
            if(best>=100)for(const [key,rank] of this.pending)if(rank>=100){
                this.dispatched.push(key);this.pending.delete(key);
            }
            this.worker.postMessage({ids:[id,...this.dispatched]});
        }catch(err){this.fail(err.message)}
    }
    take(id){
        const item=this.ready.get(id);
        this.ready.delete(id);this.pending.delete(id);
        return item;
    }
    stop(){
        clearTimeout(this.guard);clearTimeout(this.expire);
        this.worker?.terminate();this.worker=null;this.dispatched.length=0;
        this.inFlight=-1;
    }
    fail(reason){
        this.stop();this.pending.clear();this.disabled=true;
        console.warn('Background geometry unavailable',reason);
    }
    approach(a,eye,{quality,form}){
        const base=3*a.kind+(form===GEL_FORM?GEL_OFFSET:0);
        const d=dist(a.pos,eye);
        if(d>218)return;
        // Prepare each higher silhouette before the changeover distance.
        // Boss models have a brief appearance sequence and larger reach.
        const close=a.kind===KEEPER||d<28*a.radius;
        if(d>57||!this.has(base+1)&&!this.has(base+2))this.request(base,21-d*.04);
        if(d<91||close)this.request(base+1,16-d*.065);
        if(close&&quality>0)this.request(base+2,18-d*.05);
    }
    keeper({quality,form}){
        if(this.disabled||form===CITY_FORM)return;
        const base=3*KEEPER+(form===GEL_FORM?GEL_OFFSET:0);
        this.request(base,32);this.request(base+1,28);
        if(quality>0)this.request(base+2,23);
    }
    prime(game){
        if(this.disabled)return;
        if(game.sea)this.request(24,26);
        if(game.opts.form===CITY_FORM||game.opts.peace)return;
        const eye=game.player.p;
        const near=game.enemies.filter(a=>a.hp>0&&dist(a.pos,eye)<218).sort((a,b)=>dist(a.pos,eye)-dist(b.pos,eye));
        if(!near.length)return;
        const gel=game.opts.form===GEL_FORM;
        if(gel)this.queue(GEL_DENSITY,121);
        for(const a of near){
            if(dist(a.pos,eye)>190)break;
            const base=3*a.kind+(gel?GEL_OFFSET:0);
            this.queue(base,110);
        }
        if(this.pending.size)this.pump();
        for(const a of near)this.approach(a,eye,game.opts);
    }
}
