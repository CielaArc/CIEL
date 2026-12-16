// Projectile simulation and visual effects share the same world queries as movement.
const BLOODLESS=[.97,.33,.24], SHINE=[.96,.896,.724], ICE=[.52,.86,.955];
const flatDir=(v,fallback=Z)=>moving(v)>.001?norm([v[0],0,v[2]]):fallback;
const frostRate=a=>a.frost<=0?1:a.kind===KEEPER?.81:.46;
function visiblePath(p,q,r=.09){
    const v=sub(q,p),d=len(v);
    return d<.01||W.ray(...p,...mul(v,1/d),d,r)<0;
}
function cancelCast(a){
    a.charge=0;a.target=null;a.dash=null;a.ally=null;a.marks=null;
}
// A fluid can spread over a ledge, but its central mass has to be
// supported. Keep the combat origin in the body, including while aiming.
const GEL_SOLE=[1.06,.56,1.27,1.24,.56,1.83,1.07,1.54];
function settleGel(a,dt){
    const initial=!a.sole,r=a.radius,offset=GEL_SOLE[a.kind]*r;
    const from=plus(a.pos,Y,initial?.45:.16);
    let h=ray(from,[0,-1,0],initial?44:offset+4);
    if(!h||h.n[1]<.42){
        if(!initial){
            const back=a.sole.safe;
            const support=ray(plus(back,Y,.25),[0,-1,0],offset+1);
            if(support&&support.n[1]>.42){
                a.pos=back.slice();a.drift=O;a.side*=-1;
                if(a.dash){cancelCast(a);a.recover=.75}
                return;
            }
        }
        // No bridge directly underneath a city spawn, or its floor was
        // mined away. Find neighbouring solid ground before using a ledge.
        for(let i=0;i<24;i++){
            const d=2+(i>>2)*2.75;
            const p=plus(a.base,[sin(i*2.4),0,cos(i*2.4)],d);
            const test=ray(p,[0,-1,0],32);
            if(test&&test.n[1]>.57&&test.t>offset*.7){h=test;break}
        }
        if(!h||h.n[1]<.42){
            a.sole=null;a.pos[1]-=dt*14;
            if(a.pos[1]<a.base[1]-65)a.pos=a.base.slice();
            return;
        }
    }
    const y=h.p[1]+offset;
    const s=a.sole??={vy:0,spring:0};
    a.pos[0]=h.p[0];a.pos[2]=h.p[2];
    if(initial||a.pos[1]<=y+.06){
        if(s.vy<-2)s.spring=min(.22,-s.vy*.021);
        a.pos[1]=y;s.vy=0;
    }else{
        s.vy-=dt*29;a.pos[1]=max(y,a.pos[1]+dt*s.vy);
    }
    s.y=h.p[1];s.spring*=exp(-dt*9);s.safe=a.pos.slice();
}
// Try a tangent on the face that blocked pursuit. Hold the chosen side
// briefly to get past corners instead of oscillating at the first edge.
function flyTo(a,goal,speed,dt,flock){
    const radius=a.sole?min(ENEMIES[a.kind].core,a.radius*GEL_SOLE[a.kind]-.088):ENEMIES[a.kind].core;
    let v=sub(goal,a.pos);
    if(flock)for(const other of flock){
        if(other===a||other.hp<=0)continue;
        const delta=sub(a.pos,other.pos),gap=(a.radius+other.radius)*1.78;
        if(dot(delta,delta)>=gap*gap)continue;
        const d=len(delta),push=d>.001?mul(delta,1/d):a.id<other.id?X:mul(X,-1);
        v=plus(v,push,(gap-d)*4);
    }
    if(a.sole){v[1]=0;a.drift=[a.drift[0],0,a.drift[2]]}
    a.drift=lerp3(a.drift,mul(norm(v),min(speed,len(v)*2.6)),1-exp(-dt*6));
    const step=len(a.drift)*dt;
    if(step<.0001)return;
    const dir=norm(a.drift),look=step+.24;
    a.steer-=dt;
    if(a.steer>0&&a.detour&&W.ray(...a.pos,...a.detour,look,radius)<0){
        a.pos=plus(a.pos,a.detour,step);return;
    }
    const block=ray(a.pos,dir,look,radius);
    if(!block){
        a.pos=plus(a.pos,dir,step);
        a.steer=min(0,a.steer);
        if(a.steer<-.75)a.detour=null;
        return;
    }
    // A rebuilt wall or a newly streamed detail can already intersect the
    // clearance volume. Resolve only that initial overlap, never a dash.
    if(block.t<.002&&W.freeFlier(...a.pos,radius)){
        a.pos=Array.from(wasmResults.subarray(0,3));a.steer=0;return;
    }
    const slide=plus(dir,block.n,-dot(dir,block.n));
    const side=mul(cross(flatDir(dir),Y),a.side);
    const prior=a.detour||O;
    let best=-Infinity;
    a.detour=null;
    for(let v of [prior,slide,side,Y,mul(side,-1),mul(Y,-1)]){
        const candidate=plus(v,block.n,-dot(v,block.n));
        if(len(candidate)<.08)continue;
        const tangent=norm(plus(candidate,block.n,.065));
        const hit=W.ray(...a.pos,...tangent,2.9,radius);
        if(hit>=0&&hit<look)continue;
        const score=dot(tangent,dir)+(hit<0?1:hit/2.9)+1.24*dot(tangent,prior);
        if(score>best){best=score;a.detour=tangent}
    }
    if(a.detour){
        a.steer=.28;a.pos=plus(a.pos,a.detour,step);
    }
}
function groundMark(point,radius){
    const h=ray(plus(point,Y,.63),[0,-1,0],13);
    return h&&h.n[1]>.61?{p:plus(h.p,Y,.09),radius}:null;
}
// The warning and the collision sweep use the very same, wall-clipped ray.
function pendulumRay(a,progress){
    const dir=rotate(ax(Y,(progress-.5)*1.62*a.side),a.heading);
    const p=a.pivot,hit=W.ray(...p,...dir,38,.16);
    const length=hit>=0?hit:38;
    return {p,dir,length,end:plus(p,dir,length)};
}
const waveRadius=(clock,index)=>(clock-index*1.36)*16;
Object.assign(CityGame.prototype,{
    splash(pos,col,n=9,power=1){
        for(let j=0;j<n&&this.specks.length<1100;j++){
            const v=mul(randomDir(Math.random),(.82+Math.random()*8.8)*power);
            let life=.26+Math.random()*.54;
            this.specks.push({p:pos.slice(),v,c:col,life,ttl:life,size:.028+Math.random()*.153});
        }
    },
    line(start,end,col,m,w=.043,life=.13){
        this.streaks.push({start,end,col,m,w,life,ttl:life});
    },
    burst(p,col,r,life=.32,q=ID,m=M.white){
        this.bursts.push({p,col,r,life,ttl:life,q,m});
    },
    rubble(at,r,normal){
        const n=W.looseCount();
        if(!n||this.chips.length>=420||dist(at,this.eye)>124)return;
        // The largest original volumes contribute first. Subdivide in the
        // material's local axes, retaining the section of slabs and the angle
        // of sloping beams. Only the largest pieces need collision probes.
        const buf=wasmLoose,src=[];
        for(let i=0;i<n;i++){
            let k=i*12,m=buf[k+3],volume=buf[k+4]*buf[k+5]*buf[k+6]*8;
            if(volume<.044||(m>=M.leaf&&m<=M.fern)||m===M.flag||m===M.wire)continue;
            src.push([k,volume]);
        }
        src.sort((a,b)=>b[1]-a[1]);
        const rand=random(hash(W.damageCount()*829));
        let limit=clamp(round(5+r*4.1),5,28),bounces=0,budget=limit;
        for(let [k,volume] of src){
            let center=[buf[k],buf[k+1],buf[k+2]],q=Array.from(buf.subarray(k+8,k+12));
            let size=Array.from(buf.subarray(k+4,k+7),x=>x*2);
            const grid=size.map(x=>clamp(Math.ceil(x/(.603+r*.229)),1,6));
            const cells=grid[0]*grid[1]*grid[2],unit=size.map((x,j)=>x/grid[j]);
            let m=buf[k+3];
            if(m===M.road||m===M.seal||m===M.grate)m=M.stone;
            if(m===M.engrave)m=M.black;
            if([M.white,M.fire,M.light,M.halo,M.glass,M.mint].includes(m))m=M.gold;
            const start=floor(rand()*cells),take=min(budget,cells,Math.ceil(limit*.68));
            for(let i=0;i<take;i++){
                const atCell=(start+floor(i*cells/take))%cells;
                let idx=[atCell%grid[0],floor(atCell/grid[0])%grid[1],floor(atCell/(grid[0]*grid[1]))];
                let local=idx.map((a,j)=>(a+.5)*unit[j]-size[j]*.5);
                let p=add(center,rotate(q,local));
                let s=unit.map(d=>d*(.44+rand()*.48));
                const axis=randomDir(rand),away=norm(plus(sub(p,at),axis,.98));
                let v=plus(mul(away,1.54+rand()*5.18),normal,1.42+rand()*3);
                v[1]+=this.up*(1.7+rand()*2.4);
                const length=max(...s),life=1.93+rand()*1.91;
                this.chips.push({p,v,life,ttl:life,axis,s,m,rot:.076*rand(),spin:(rand()-.5)*9.1/(1+.65*length),q,
                    bounce:bounces++<6&&volume>.36,clearance:clamp(min(...s)*.45,.017,.41),grain:true});
                budget--;
            }
            if(budget<=0)break;
        }
        let size=clamp(.47+r*.44,.51,2.52);
        for(let i=0;i<min(17,5+r*2.1)&&this.sediment.length<74;i++){
            let d=randomDir(rand),p=plus(plus(at,normal,.46*size),d,size*rand()*.79);
            let v=plus(mul(d,rand()*2.98),normal,(.64+rand()*1.27)*size);v[1]+=.94*this.up;
            let life=.58+rand()*1.16;
            this.sediment.push({p,v,life,ttl:life,r:size*(1.23+rand()*2.37),seed:rand()});
        }
    },
    siphon(){
        let level=this.engraving(2);
        if(level&&this.t>=this.drawEnergyAt){
            this.drawEnergyAt=this.t+.45;
            this.player.en=min(this.maxEnergy,this.player.en+2+level);
        }
    },
    dig(h,r,dir,col,quiet=false,own=true){
        if(!h)return;
        const num=W.carve(...plus(h.p,dir,r*.26),r);
        if(!num)return;
        if(own)this.siphon();
        this.rubble(h.p,r,h.n);
        const size=clamp(r,.45,4),center=h.p;
        const n=round(min(34,4+size*5.2+num*.47));
        if(r>1.06){
            // A few chips are removed at the rim, to avoid a perfectly planar hole.
            let basis=norm(cross(h.n,abs(h.n[1])>.93?X:Y)),v=cross(h.n,basis);
            let theta=hash(W.damageCount())/4294967296*TAU;
            for(let j=0;j<(r>=3?3:1);j++){
                let a=theta+2.09*j;
                const edge=plus(plus(center,basis,cos(a)*r*.98),v,sin(a)*r*.98);
                W.carve(...plus(edge,h.n,-r*.15),r*(.29+.11*sin(theta+j)));
            }
        }
        this.g.dirty=true;this.dirty=true;
        this.flag('broken');
        const lit=[M.white,M.fire,M.light,M.halo,M.glass,M.mint].includes(h.mat);
        const oldMat=h.mat>=M.leaf&&h.mat<=M.fern?M.stem:lit?M.slate:h.mat===M.flag?M.red:h.mat===M.road?M.stone:h.mat;
        for(let i=0;i<n&&this.chips.length<460;i++){
            let d=randomDir(Math.random),v=plus(mul(d,(.68+Math.random()*4.2)*rootSize(size)),h.n,(.48+Math.random()*4.22)*rootSize(size));
            if(dot(h.n,v)<0)v=plus(v,h.n,-1.27*dot(h.n,v));
            v[1]+=2.49*this.up;
            const w=(.046+Math.random()*.181)*rootSize(size)*(lit?.54:1);
            let life=.83+Math.random()*1.3;
            this.chips.push({p:plus(center,d,.35*size),v,life,ttl:life,axis:d,s:[w,w*(.27+.59*Math.random()),w*(.49+1.47*Math.random())],m:i%4===1&&lit?M.gold:oldMat,rot:Math.random()*6,spin:Math.random()*8-4,bounce:i<5});
        }
        this.splash(center,col,round(4+size*4.31),rootSize(size));
        if(!quiet){
            const distance=dist(center,this.eye);
            if(distance<35)this.shake(.14,.047*clamp(1-distance/37)*min(2,r));
            this.say('break',clamp(15/(distance+6),.07,.8),1.23/(.75+size*.18));
        }
    },
    startSwing(skill){
        const b=BLADES[this.blade],p=this.player;
        if(skill&&this.timer.echo<=0&&(this.swing||this.timer.shot>.01)){
            this.pendingSkill=true;return;
        }
        if(this.swing||this.timer.shot>.01)return;
        if(skill){
            if(this.timer.echo>0)return;
            if(p.en<b.cost){this.msg(b.skill,'能量不足　·　'+b.cost);return}
            p.en-=b.cost;this.timer.recharge=.96;this.timer.echo=b.cool;
            this.say('tune',.6,this.blade===1?1.33:.85);
        }
        const i=skill||this.t>this.chainUntil?0:this.combo%b.period.length;
        const duration=skill?(this.blade===1?.69:1.13):b.period[i]*this.intervalBonus;
        this.swing={i,skill,age:0,duration,landed:false,beat:this.blade===1?.39:.52};
        this.timer.shot=duration;this.chainUntil=this.t+duration+.64;this.combo=skill?0:i+1;
        this.flag('shot');
    },
    advanceSwing(dt){
        const s=this.swing,b=BLADES[this.blade],crossBlade=this.blade===1;
        s.age+=dt;
        if(s.age>=s.duration)this.swing=null;
        if(s.landed||s.age<s.duration*s.beat)return;
        s.landed=true;
        const eye=this.eye,d=this.sight,skill=s.skill;
        const range=skill?(crossBlade?16:10):b.reach;
        const arc=skill?(crossBlade?.74:-1):crossBlade?.32:-.04;
        const damage=(skill?(crossBlade?153:276):b.damage[s.i])*this.power;
        const cam=this.camera(),center=plus(eye,d,2.5);
        this.say('slash',.79,crossBlade?1.24:.66);
        if(skill){
            this.shake(.18,.052);this.timer.pulse=.16;
            if(crossBlade){
                this.player.invulnerable=max(this.player.invulnerable,.73);
                for(const axis of [cam.r,cam.u])this.line(plus(center,axis,-1.66),plus(center,axis,1.66),SHINE,48,.086,.23);
            }else{
                this.burst(plus(this.player.p,this.normal,.42),ICE,range,.48,alignY(cam.f),M.mint);
                this.shots=this.shots.filter(o=>!o.enemy||dist(o.p,eye)>range);
            }
        }
        let hits=0;
        for(const a of this.enemies){
            if(a.hp<=0)continue;
            const local=sub(a.pos,eye),l=len(local),v=norm(local);
            const target=foeHit(eye,d,a,.37,this.t,eye,this.opts.form);
            const approximate=a.order?1.16:ENEMIES[a.kind].hit;
            const along=target<=range;
            if(!along&&(l>range+approximate||dot(v,d)<arc))continue;
            const point=plus(eye,along?d:v,along?target:max(.05,l-approximate));
            if(!visiblePath(eye,point,.038))continue;
            this.strike(a,damage,0,false,true,point);hits++;
            if(a.hp>0&&a.kind!==KEEPER&&!a.order&&(skill||s.i===b.period.length-1)){
                cancelCast(a);a.recover=skill?1.12:.47;
                const push=flatDir(local),step=crossBlade?.61:1.66;
                const end=plus(a.pos,push,step);
                if(visiblePath(a.pos,end,.41)&&(!a.sole||groundMark(end,.15)))a.pos=end;
            }
        }
        if(hits){
            this.shake(.088,crossBlade?.027:.061);
            this.say('hit',.69,crossBlade?1.39:.67);
            if(skill&&crossBlade)this.heal(12);
        }
    },
    shock(){
        if(this.blade){this.startSwing(true);return}
        if(this.timer.echo>0)return;
        let p=this.player;
        const cost=this.has(2,0)?24:35;
        if(p.en<cost){this.msg('共振未成','能量不足　·　'+cost);return}
        this.timer.echo=this.has(2,0)?1.2:2.48;this.timer.pulse=.36;this.timer.recharge=1.09;p.en-=cost;
        this.shake(.293,.16);this.flag('burst');
        this.dir=this.sight;
        const h=ray(this.eye,this.dir,102,.072,true);
        let limit=h?h.t:102,foe=null;
        for(let a of this.enemies){
            if(a.hp<=0)continue;
            let d=foeHit(this.eye,this.dir,a,.52,this.t,this.eye,this.opts.form);
            if(d<limit){foe=a;limit=d}
        }
        const dest=foe?plus(this.eye,this.dir,limit):h?h.p:plus(this.eye,this.dir,22);
        const r=5.87*this.radiusBonus;
        const origin=plus(plus(this.eye,this.camera().r,-.296),this.normal,-.17);
        this.line(origin,dest,ICE,M.mint,.147,.24);
        this.blast(dest,r,82*this.power,ICE,M.mint,1,foe,!!h&&!foe?h:null,this.dir,true,false);
        this.say('shock');this.motion.tether=1;
    },
    attack(){
        if(this.blade){this.startSwing(false);return}
        const r=this.equipped,col=r.tone.col,camera=this.camera(),p=this.player;
        r.reach*=this.reachBonus;
        let k=this.timer;k.shot=r.period*this.intervalBonus;
        const start=plus(plus(plus(this.eye,camera.r,.251),camera.u,-.07),camera.f,.47);
        const imprint=this.engraving(3),double=imprint&&++this.casts%(6-imprint)===0;
        const power=r.damage*this.relicPower*(double?2:1),rad=r.radius*this.radiusBonus;
        if(double){
            this.burst(plus(this.eye,this.dir,1.72),PALETTE[M.glass],.53,.25,qm(ax(Y,-p.yaw),ax(X,p.pitch)),M.glass);
            this.say('bell',.32,1.79);
        }
        this.motion.recoil=r.type===3?.2:r.type===4?1.4:r.type===0?.55:.91;
        if(r.type===6)this.motion.slash=1;
        this.flag('shot');
        this.say(['needle','wheel','scatter','beam','stone','petal','slash','bell'][r.type],r.type===3?.46:.71,1+r.tier*.08);
        if(r.type===6){
            // A broad curved wave is sampled along nine directions.
            let hitSet=new Set(),prev=null;
            for(let i=-4;i<=4;i++){
                let a=i*.173,dir=norm(plus(mul(this.dir,cos(a)),camera.r,sin(a))),reach=r.reach;
                let h=ray(this.eye,dir,reach,.13,true),p=h?.p||plus(this.eye,dir,reach);
                if(h&&i%2===0)this.dig(h,rad*.76,dir,col,i!==0);
                if(prev)this.line(prev,p,col,r.tone.m,.125,.22);
                prev=p;
                for(let foe of this.enemies){
                    if(hitSet.has(foe)||foe.hp<=0)continue;
                    if(foeHit(this.eye,dir,foe,1.61,this.t,this.eye,this.opts.form)<(h?.t??reach)+.74){
                        this.strike(foe,power,r.tier);hitSet.add(foe);
                    }
                }
            }
            this.splash(start,col,7,.4);
            return;
        }
        if(r.type===3){
            let h=ray(this.eye,this.dir,r.reach,0,true),foe=null,d=h?.t||r.reach;
            for(let a of this.enemies){
                if(a.hp<=0)continue;
                let td=foeHit(this.eye,this.dir,a,.125,this.t,this.eye,this.opts.form);
                if(td<d){foe=a;d=td}
            }
            let end=plus(this.eye,this.dir,d);this.line(start,end,col,r.tone.m,.063,.164);
            if(foe)this.strike(foe,power,r.tier,true,true,end);
            else if(h)this.dig(h,rad,this.dir,col,true);
            this.splash(end,col,4,.62);return;
        }
        for(let j=0;j<r.shots;j++){
            let dir=this.dir;
            if(r.type===2&&j){
                let a=j*2.399963+this.t,spread=.085+.093*(j%3)*.5;
                dir=norm(plus(plus(dir,camera.r,cos(a)*spread),camera.u,sin(a)*spread));
            }
            if(r.type===5){
                let a=j*TAU/3+this.t*.62;
                dir=norm(plus(plus(dir,camera.r,cos(a)*.26),camera.u,sin(a)*.26));
            }
            const near=ray(this.eye,dir,.75,0,true);
            const origin=near?this.eye.slice():plus(this.eye,dir,.46);
            const shot={p:origin,dir:dir.slice(),speed:r.speed,dist:0,r,rad,damage:power,enemy:false,start,age:0,hit:new Set(),back:false,body:r.type===4?.285:r.type===1?.26:.077};
            if(r.type===5){
                let best=.77;
                for(let a of this.enemies){
                    if(a.hp<=0||dist(a.pos,this.eye)>r.reach)continue;
                    let v=norm(sub(a.pos,this.eye)),s=dot(dir,v);
                    if(s>best){shot.seek=a;best=s}
                }
            }
            this.shots.push(shot);
        }
        this.splash(start,col,r.type===4?12:4,.34);
    },
    strike(a,damage,tier,canChain=true,own=true,impact=a?.pos){
        if(!a||a.hp<=0)return;
        if(this.tower)damage=this.benediction(a,damage);
        if(own)this.siphon();
        const bonus=a.kind===KEEPER&&a.move==='rest'?1.45:a.kind===SHUTTLE&&a.recover>0?1.3:1;
        const dmg=max(1,round(damage*bonus*(a.kind===3?.88:1)));
        a.hp-=dmg;a.alert=8;a.flash=.105;
        if(this.opts.form===GEL_FORM&&!a.order&&impact!==a.pos){
            // Attach the ripple to the struck patch, even while the body turns.
            const q=gelPose(a,this.eye,this.t).rotation;
            a.contact={at:this.t,p:rotate([-q[0],-q[1],-q[2],q[3]],mul(sub(impact,a.pos),1/a.radius))};
        }
        a.seen=plus(this.player.p,this.normal,1.02);
        this.lastHit={a,ttl:2.64};this.timer.hit=.134;
        const col=TONES[tier].col;
        this.splash(impact,col,7,1.07);
        if(this.floats.length<28)this.floats.push({p:plus(impact,Y,a.radius*.58+.33),text:'−'+dmg,life:.693,ink:TONES[tier].ink});
        if(tier===1)a.frost=a.kind===KEEPER?1.22:2.36;
        if(tier===2&&canChain){
            let nearest=null,d=17.5;
            for(const b of this.enemies){
                if(b===a||b.hp<=0)continue;
                const l=dist(b.pos,a.pos);
                if(l<d){nearest=b;d=l}
            }
            if(nearest){
                this.line(a.pos,nearest.pos,col,M.glass,.063,.26);
                this.strike(nearest,damage*.6,tier,false,own);
            }
        }
        if(a.hp>0){
            this.say('hit',.39,1.04+Math.random()*.26);return;
        }
        const e=ENEMIES[a.kind];
        const boss=a.kind===KEEPER,replay=boss&&this.slain.has(a.id);
        if(!boss&&!a.order&&this.opts.motion&&dist(a.pos,this.eye)<84){
            if(this.wrecks.length>=3)this.wrecks.shift();
            this.wrecks.push({actor:{...a},eye:this.eye,time:this.t,age:0,form:this.opts.form});
        }
        cancelCast(a);
        if(boss){
            this.fallen={...a,age:0,form:this.opts.form};this.boss=null;
            this.say('lastChime',.92);this.shake(.32,.065);
        }
        this.slain.add(a.id);this.s.kills++;this.flag('kill');
        if(!replay)this.award(round(e.worth*(1+.16*this.s.skills[3])));
        this.heal((tier===1?23:9)+(this.has(4,0)?12:0));
        this.timer.hit=.28;this.say('collapse',.84,a.kind===3?.59:.96);
        const dissipate=this.opts.form===GEL_FORM?ICE:SHINE;
        this.burst(a.pos,dissipate,3*a.radius,.54,ax(Y,this.player.yaw),this.opts.form===GEL_FORM?M.mint:M.halo);
        this.splash(a.pos,dissipate,42,1.61);
        if(this.opts.form!==GEL_FORM)for(let i=0;i<14;i++){
            let dir=randomDir(Math.random),w=(.14+.28*Math.random())*a.radius;
            this.chips.push({p:plus(a.pos,dir,w),v:plus(mul(dir,6.7),Y,3),life:1.94,ttl:1.94,axis:dir,s:[w,w*.64,w*.41],m:i%3?M.basalt:M.gold,rot:i,spin:i*.65,bounce:false});
        }
        if(this.tower)return;
        if(boss){
            this.heal(this.maxHp);this.player.en=this.maxEnergy;
            const fresh=RELICS.map((_,i)=>i).filter(i=>!this.s.gear.includes(i));
            const title=['空钟沉寂','溟冠沉寂','黑潮平息'][this.opts.form];
            if(!replay&&fresh.length){
                const gift=fresh[hash(this.s.luck^0x7ef3)%fresh.length];
                this.s.gear.push(gift);
                this.msg(title,'遗器入囊　·　'+RELICS[gift],'rank');
            }else this.msg(title,'中庭里又只剩下你的脚步。','rank');
            this.store();return;
        }
        if(a.id==='0,0,0:watch'&&!this.boss)this.msg('无声中庭','金环南缘的悬钟，可以唤醒司辰者。');
        let below=ray(a.pos,[0,-1,0],55);
        let place=below?plus(below.p,Y,1.19):plus(a.pos,Y,-.54);
        let roll=hash(this.s.luck+this.s.kills*7283+a.kind*746),id=roll%24;
        if(a.kind===3){
            let unowned=RELICS.map((_,i)=>i).filter(i=>!this.s.gear.includes(i));
            if(unowned.length)id=unowned[roll%unowned.length];
            this.msg(['筑城使已沉寂','负礁鲸已沉寂','石泥已消散'][this.opts.form],'它的核心里，嵌着一枚遗器。','rank');
        }
        const item={id:'d:'+a.id,kind:'weapon',p:place,type:id,phase:roll%871};
        this.s.drops.push(item);this.items.push(item);this.dirty=true;
    },
    blast(pos,r,damage,col,m,tier,direct,h,dir,digAir=false,own=true){
        this.splash(pos,col,round(min(32,7+4*r)),rootSize(r));
        this.burst(pos,col,r*.96,.276+min(.41,r*.039),qm(ax(Y,-this.player.yaw),ax(X,this.player.pitch)),m);
        if(h)this.dig(h,r,dir,col,false,own);
        else if(digAir&&W.carve(...pos,r)){this.g.dirty=true;this.dirty=true;this.rubble(pos,r,Y);if(own)this.siphon()}
        for(let a of this.enemies){
            if(a.hp<=0)continue;
            const d=max(0,dist(a.pos,pos)-ENEMIES[a.kind].hit);
            if(a===direct||d<r*1.31)this.strike(a,damage*(a===direct?1:clamp(1.05-d/(r*1.41),.18,1)),tier,true,own,a===direct&&this.opts.form===GEL_FORM?pos:a.pos);
        }
    },
    hitPlayer(power,from){
        let p=this.player;
        if(this.opts.peace||p.invulnerable>0||this.travel)return;
        p.hp=max(0,p.hp-power);p.regen=0;p.invulnerable=.45;this.timer.hurt=.69;
        this.shake(.197,.084);this.say('hurt');this.dirty=true;
        if(!p.hp)this.recall(true);
    },
    restoreGuard(){
        if(!this.bellGuard)return;
        const a=this.bellGuard;
        this.bellGuard=null;
        a.pos=clearPerch([-11,8,2],ENEMIES[a.kind].core);
        a.cool=3.6;a.drift=O;a.detour=null;
        this.enemies.push(a);
    },
    resetEncounter(){
        this.restoreGuard();this.wrecks.length=0;
        this.enemies=this.enemies.filter(a=>a.kind!==KEEPER);
        this.shots=this.shots.filter(s=>!s.enemy);
        this.boss=this.fallen=null;this.nextWindup=0;
        for(const a of this.enemies){
            cancelCast(a);a.alert=a.recover=0;
            a.cool=max(.86,a.cool);a.mode='patrol';a.seen=null;
        }
        if(this.lastHit?.a.kind===KEEPER)this.lastHit=null;
        if(this.aimed?.kind===KEEPER)this.aimed=null;
    },
    ringBell(){
        if(this.boss||this.fallen||this.travel||this.sea)return;
        if(this.opts.peace){this.msg('静观模式','在设置中关闭停战后，才能叩钟。');return}
        this.resetEncounter();
        // Temporarily recall the bridge guard so it cannot intercept shots
        // aimed at the rising chest. Preserve its actual health for later.
        this.bellGuard=this.enemies.find(e=>e.id==='0,0,0:watch'&&e.hp>0);
        if(this.bellGuard){
            const guard=this.bellGuard;
            this.enemies=this.enemies.filter(e=>e!==guard);
            for(const shot of this.shots)if(shot.seek===guard)shot.seek=null;
            this.burst(guard.pos,SHINE,5.7,.43,ID,M.halo);
            if(this.aimed===guard)this.aimed=null;
            if(this.lastHit?.a===guard)this.lastHit=null;
        }
        this.wakeKeeper();
    },
    wakeKeeper(){
        const a=makeFoe(KEEPER_ID,KEEPER,[0,6.27,1.34],0);
        a.pos=[0,4.41,1.34];a.act=1;a.index=0;a.face=Z;
        this.boss=a;this.enemies.push(a);this.near=null;
        this.startMove(a,'wake',this.player.p);
        this.burst(a.pos,SHINE,4.8,.95,SQ,M.white);
        this.say('firstChime',.89);
    },
    startMove(a,move,focus){
        cancelCast(a);
        a.previous=a.move;
        a.move=move;a.clock=0;a.connected=false;a.beam=null;
        a.heading=flatDir(sub(focus,a.pos));
        if(move==='wake'||move==='rest'||move==='split')return;
        a.face=a.heading;
        a.target=focus.slice();a.drift=O;a.detour=null;a.side*=-1;
        if(move==='toll'){
            // Pin the sigils to actual pieces of the plaza. Carving away the
            // marked stone or leaving its surface before impact avoids it.
            const across=cross(a.heading,Y);
            a.marks=(a.act===2?[0,-5.9,5.9]:[0]).map(offset=>
                groundMark(plus(this.player.p,across,offset),3.22)).filter(Boolean);
            if(!a.marks.length){this.startMove(a,'fan',focus);return}
        }
        if(move==='sweep'||move==='tide'){
            a.pivot=[a.pos[0],move==='sweep'?.67:.31,a.pos[2]];
        }
        this.say(move==='tide'?'firstChime':'clockWarn',.77,move==='sweep'?1.3:move==='fan'?1:.79);
    },
    updateKeeper(a,dt,focus){
        a.flash=max(0,a.flash-dt);a.frost=max(0,a.frost-dt);
        if(a.act===1&&a.hp<=a.max*.5){
            a.act=2;a.index=0;
            this.startMove(a,'split',focus);
            this.shots=this.shots.filter(s=>!s.boss);
            this.say('firstChime',.94,.75);
            this.burst(a.pos,this.opts.form===GEL_FORM?ICE:BLOODLESS,6.8,.79,ID,this.opts.form===GEL_FORM?M.mint:M.fire);
            this.splash(a.pos,this.opts.form===GEL_FORM?ICE:SHINE,43,1.4);
        }
        const move=a.move,spec=CLOCK_MOVES[move],second=a.act===2;
        // Slowing the tell also slows the animation. Once released, the
        // moving fronts always travel at the speed advertised by the tell.
        const before=a.clock-spec.time;
        a.clock+=dt*(before<0&&move!=='rest'?frostRate(a):1);
        const active=a.clock-spec.time;
        if(move==='wake'||move==='split'||move==='rest'){
            const target=flatDir(sub(focus,a.pos),a.face);
            const turn=atan2(cross(a.face,target)[1],dot(a.face,target));
            a.face=rotate(ax(Y,clamp(turn,-5*dt,5*dt)),a.face);
            let goal=a.base;
            if(move==='rest'){
                const sidestep=mul(cross(a.face,Y),a.side*4);
                const offset=plus(sidestep,a.face,clamp(moving(sub(focus,a.pos))-16,-5,5));
                goal=add(a.base,offset);
                goal[2]=max(1.04,goal[2]); // keep the rear dial clear of the stone wheel
            }
            flyTo(a,goal,move==='rest'?3.3:2.4,dt);
            if(active>=0){
                const order=second?['tide','toll','fan','sweep']:['fan','sweep','toll'];
                this.startMove(a,order[a.index++%order.length],focus);
            }
            return;
        }
        if(active<0)return;
        if(before<0){
            if(move==='fan')this.enemyFire(a);
            if(move==='toll')this.markImpact(a,23);
            if(move==='sweep')this.say('clockSweep',.82);
            if(this.travel)return;
        }
        if(move==='sweep'){
            const beam=a.beam=pendulumRay(a,clamp(active/spec.active));
            if(!a.connected&&bodyHit(beam.p,beam.dir,this.player.p,this.normal,.16)<beam.length){
                a.connected=true;this.hitPlayer(19,beam.p);
            }
        }else if(move==='tide'){
            const p=this.player.p,d=moving(sub(p,a.pivot));
            for(let i=0;i<2;i++){
                const r=waveRadius(active,i);
                if(r<0)continue;
                if(waveRadius(before,i)<0)this.say('bell',.82,i?.86:.67);
                if(abs(d-r)>.39+W.bodyRadius()||p[1]>.78||p[1]<-.55)continue;
                if(visiblePath(a.pivot,plus(p,Y,.48)))this.hitPlayer(18,a.pivot);
            }
        }
        if(active>=(spec.active||0)&&!this.travel)this.startMove(a,'rest',focus);
    },
    enemyFire(a){
        const e=ENEMIES[a.kind],boss=a.kind===KEEPER;
        const dir=norm(sub(a.target,a.pos)),side=cross(flatDir(dir),Y);
        const count=boss?(a.act===2?11:7):e.count;
        const body=boss?.245:e.count>1?.22:.17;
        for(let j=0;j<count;j++){
            const d=norm(plus(dir,side,(j-(count-1)*.5)*(boss?.16:.133)));
            // Start inside the aperture so a nearby wall still intercepts a bolt.
            this.shots.push({p:a.pos.slice(),dir:d,dist:0,age:0,speed:e.bolt,damage:e.damage,
                enemy:true,body,boss});
        }
        this.say('hostile',clamp(19/dist(a.pos,this.eye),.08,.86),boss?.63:1-a.kind*.052);
    },
    markImpact(a,damage){
        for(const m of a.marks){
            const p=this.player.p,delta=sub(p,m.p);
            const floor=ray(plus(m.p,Y,.14),[0,-1,0],.52);
            if(!floor)continue;
            this.burst(m.p,BLOODLESS,m.radius,.46,SQ,M.fire);
            this.splash(m.p,SHINE,16,1.25);
            this.line(plus(m.p,Y,6),m.p,BLOODLESS,M.fire,.37,.31);
            if(moving(delta)<m.radius+W.bodyRadius()&&delta[1]<.68&&delta[1]>-.64&&
               visiblePath(plus(m.p,Y,.28),plus(p,Y,.58)))this.hitPlayer(damage,m.p);
        }
        this.say('stone',.67,.77);
    },
    windUp(a,focus){
        const e=ENEMIES[a.kind],lead=clamp(dist(focus,a.pos)*.014,.06,.33);
        a.mode='windup';a.drift=O;a.charge=e.wind;
        a.target=plus(focus,this.player.v,lead);
        a.target[1]=focus[1];
        if(a.kind===LANTERN){
            // The repair link needs an injured, visible partner at both ends.
            let deficit=0;
            for(const b of this.enemies){
                if(a===b||b.kind===KEEPER||b.hp<=0||b.max-b.hp<=deficit||dist(a.pos,b.pos)>23)continue;
                if(visiblePath(a.pos,b.pos)){a.ally=b;deficit=b.max-b.hp}
            }
            if(a.ally)a.target=a.ally.pos;
        }else if(a.kind===SCRIBE){
            const m=groundMark(this.player.p,2.72);
            if(m){a.marks=[m];a.target=m.p}
        }else if(a.kind===SHUTTLE){
            // No tracking after the warning starts.
            a.target=focus.slice();
        }
        this.nextWindup=this.t+.48;
        this.say(a.ally?'bell':'warn',.33,a.kind===SHUTTLE?.74:1);
    },
    releaseCast(a){
        const e=ENEMIES[a.kind];
        a.cool=e.delay+.26*sin(this.t+a.phase);a.side*=-1;
        if(a.ally){
            const b=a.ally;
            if(b.hp>0&&dist(a.pos,b.pos)<25&&visiblePath(a.pos,b.pos)){
                b.hp=min(b.max,b.hp+round(min(38,b.max*.28)));
                this.line(a.pos,b.pos,ICE,M.mint,.113,.34);
                this.burst(b.pos,ICE,b.radius*1.46,.49,ID,M.mint);this.say('bell',.47,1.43);
            }
        }else if(a.marks)this.markImpact(a,e.damage);
        else if(a.kind===SHUTTLE){
            a.turns=(a.turns||0)+3.3;
            const delta=sub(a.target,a.pos);
            a.dash={dir:a.sole?flatDir(delta):norm(delta),left:min(24,len(delta)+3.6)};
            a.charge=0;a.mode='dash';this.say('slash',.62,.7);return;
        }else if(visiblePath(a.pos,a.target,.17))this.enemyFire(a);
        if(a.kind===SCRIBE)a.flips=1-(a.flips||0);
        cancelCast(a);a.recover=a.kind===1?.24:.55;a.mode='recover';
    },
    dashStep(a,dt){
        const dash=a.dash,e=ENEMIES[a.kind],step=min(dash.left,dt*28);
        a.turns=mod((a.turns||0)+dt*12,TAU);
        // Allow the lip of a paving slab without shrinking lateral clearance.
        const probe=a.sole?plus(a.pos,Y,max(0,e.core+.19+a.sole.y-a.pos[1])):a.pos;
        const wall=W.ray(...probe,...dash.dir,step+.015,e.core);
        const distance=wall<0?step:max(0,wall-.015);
        const hit=bodyHit(a.pos,dash.dir,this.player.p,this.normal,e.core);
        const start=a.pos;
        a.pos=plus(start,dash.dir,min(hit,distance));dash.left-=distance;
        if(this.streaks.length<150)this.line(start,a.pos,BLOODLESS,M.fire,.105,.2);
        if(hit<=distance||wall>=0||dash.left<.001){
            this.splash(a.pos,SHINE,12,.8);cancelCast(a);a.recover=1.1;a.mode='recover';
            if(hit<=distance)this.hitPlayer(e.damage,a.pos);
        }
    },
    updateFoes(dt){
        const fluid=this.opts.form===GEL_FORM;
        for(const a of this.enemies){
            if(a.hp<=0||a.order)continue;
            if(!fluid){a.sole=null;continue}
            if(!a.sole&&dist(a.pos,this.eye)<191)settleGel(a,dt);
        }
        if(this.lastHit&&(this.lastHit.ttl-=dt)<=0)this.lastHit=null;
        if(this.fallen&&(this.fallen.age+=dt)>1.46){
            this.fallen=null;this.restoreGuard();
        }
        for(let j=this.wrecks.length-1;j>=0;j--)if((this.wrecks[j].age+=dt)>.95)this.wrecks.splice(j,1);
        if(this.sea)return;
        const focus=plus(this.player.p,Y,1.02);
        if(this.boss){
            if(this.opts.peace||!this.tower&&dist(focus,this.boss.base)>52){
                this.resetEncounter();
                if(!this.opts.peace)this.msg('钟声渐远','回到中庭，可再次叩钟。');
            }else this.updateKeeper(this.boss,dt,focus);
            if(this.travel)return;
        }
        const quiet=this.opts.peace||this.timer.grace>0||!!this.boss||!!this.fallen;
        for(const a of this.enemies){
            if(a.hp<=0||a.kind===KEEPER)continue;
            a.flash=max(0,a.flash-dt);a.frost=max(0,a.frost-dt);a.alert=max(0,a.alert-dt);
            const e=ENEMIES[a.kind],step=dt*frostRate(a);
            if(a.order){this.chant(a,step,focus,quiet);continue}
            const d=dist(focus,a.pos),home=dist(a.base,a.pos),tm=this.t+a.phase;
            if(d>115&&home<4&&a.mode==='patrol'&&!a.alert)continue;
            const tether=e.reach+17,limit=e.reach*(this.has(2,1)?.6:1);
            const disengage=quiet||d>94||home>tether||dist(a.base,focus)>tether+10;
            if(disengage){
                a.alert=0;cancelCast(a);a.recover=0;
            }else if(a.dash){
                this.dashStep(a,step);if(this.travel)return;continue;
            }
            if(d>115&&home<4){a.mode='patrol';continue}
            const watching=!disengage&&d<(a.alert>0?e.reach*1.42:limit);
            const clear=watching&&visiblePath(a.pos,focus,.11);
            if(clear){a.alert=4.2;a.seen=focus}
            if(!a.alert||!a.seen){
                cancelCast(a);a.seen=null;a.mode=home>4?'return':'patrol';
                const goal=add(a.base,[sin(tm*.53)*2.75,cos(tm*.73)*.63,sin(tm*.33)*1.77]);
                flyTo(a,goal,e.speed*(home>4?1:.48),step);continue;
            }
            a.cool=max(0,a.cool-step);
            if(a.charge>0){
                if(a.ally)a.target=a.ally.pos;
                if(a.ally?(a.ally.hp<=0||!visiblePath(a.pos,a.target)):!clear){
                    cancelCast(a);a.cool=.62;
                }else{
                    a.charge-=step;
                    if(a.charge<=0)this.releaseCast(a);
                    if(this.travel)return;
                    continue;
                }
            }
            if(a.recover>0){
                a.recover-=step;a.mode='recover';continue;
            }
            if(clear&&!a.cool&&this.t>=this.nextWindup&&d<(a.kind===SHUTTLE?18:e.reach*1.16)){
                this.windUp(a,focus);continue;
            }
            a.mode=clear?'pursue':'investigate';
            let goal=a.seen.slice();
            if(clear){
                const dir=flatDir(sub(focus,a.pos)),right=cross(dir,Y);
                // Crows circle rapidly. Seal bearers hold a firing line. A
                // shuttle backs off to reset its run, then cuts across it.
                const strafe=a.kind===1?9:a.kind===2?1.2:a.kind===SHUTTLE?5:3.8;
                const gap=e.gap+(a.kind===SHUTTLE&&a.cool>1?4:0);
                goal=plus(plus(focus,dir,-gap),right,a.side*strafe*(.73+.27*cos(tm*1.23)));
                goal[1]+=e.lift+.49*cos(tm*(a.kind===1?2.35:1.32));
            }else{
                goal[1]+=e.lift*.65;
                if(dist(a.pos,goal)<1.8)a.alert=min(a.alert,.38);
            }
            flyTo(a,goal,e.speed,step,this.enemies);
        }
        if(fluid)for(const a of this.enemies){
            if(a.hp>0&&a.sole&&dist(a.pos,this.eye)<192)settleGel(a,dt);
        }
    },
    updateShots(dt){
        const p=this.player;
        for(let i=this.shots.length-1;i>=0;i--){
            if(this.travel)return;
            let shot=this.shots[i],r=shot.r;
            shot.age+=dt;
            if(shot.enemy&&(this.opts.peace||shot.boss&&!this.boss)){this.shots.splice(i,1);continue}
            const boomer=r?.type===1;
            if(shot.seek&&shot.seek.hp>0&&shot.age>.117){
                shot.dir=norm(lerp3(shot.dir,norm(sub(shot.seek.pos,shot.p)),1-exp(-dt*8)));
            }
            if(shot.back)shot.dir=norm(sub(this.eye,shot.p));
            const s=shot.speed*dt;
            const h=ray(shot.p,shot.dir,s+.003,shot.body,!shot.enemy);
            let travel=h?h.t:s,foe=null,playerHit=false;
            if(shot.enemy){
                const hit=bodyHit(shot.p,shot.dir,p.p,this.normal,shot.body);
                if(hit<travel){travel=hit;playerHit=true}
            }else{
                for(const a of this.enemies){
                    if(a.hp<=0||shot.hit.has(a.id))continue;
                    let hit=foeHit(shot.p,shot.dir,a,shot.body,this.t,this.eye,this.opts.form);
                    if(hit<travel){travel=hit;foe=a}
                }
            }
            shot.dist+=travel;
            let from=shot.p,end=plus(from,shot.dir,travel);
            shot.p=end;
            const col=shot.enemy?BLOODLESS:r.tone.col,m=shot.enemy?M.fire:r.tone.m;
            if(!shot.enemy&&shot.start){
                this.line(shot.start,end,col,m,.027,.083);shot.start=null;
            }
            if(shot.age<.09||travel>.58)this.line(from,end,col,m,shot.enemy?.042:.029,.09);
            let remove=false;
            if(shot.enemy){
                if(playerHit){this.hitPlayer(shot.damage,end);if(this.travel)return;remove=true}
                else if(h){
                    if(!shot.boss)this.dig(h,.57+shot.damage*.016,shot.dir,col,true,false);
                    this.burst(h.p,col,.78,.183,ID,M.fire);remove=true;
                }else remove=shot.dist>110;
            }else if(foe&&boomer){
                this.strike(foe,shot.damage,r.tier,true,true,end);shot.hit.add(foe.id);
            }else if(foe||h){
                let hit=foe?null:h;
                const pos=hit?hit.p:end;
                if(r.type===4||r.type===7){
                    this.blast(pos,shot.rad,shot.damage,col,m,r.tier,foe,hit,shot.dir,true);
                    if(r.type===7)this.echoes.push({pos,col,m,damage:shot.damage,r:shot.rad,tier:r.tier,ttl:.682,dir:shot.dir});
                }else if(foe)this.strike(foe,shot.damage,r.tier,true,true,end);
                else this.dig(h,shot.rad,shot.dir,col,r.type===2);
                if(boomer&&!shot.back){
                    shot.back=true;shot.hit.clear();shot.p=plus(shot.p,shot.dir,-.31);
                }else remove=true;
            }else if(boomer){
                if(!shot.back&&shot.dist>r.reach){shot.back=true;shot.hit.clear()}
                if(shot.back&&dist(this.eye,end)<1.5||shot.age>5)remove=true;
            }else if(shot.dist>r.reach){
                if(r.type===4)this.blast(end,shot.rad,shot.damage,col,m,r.tier,null,null,shot.dir,true);
                remove=true;
            }
            if(remove)this.shots.splice(i,1);
        }
        for(let i=this.echoes.length-1;i>=0;i--){
            const e=this.echoes[i];e.ttl-=dt;
            if(e.ttl<=0){
                this.blast(e.pos,e.r*1.42,e.damage,e.col,e.m,e.tier,null,null,e.dir,true);
                this.echoes.splice(i,1);this.say('bell',.45,.72);
            }
        }
    },
    updateEffects(dt){
        for(const pool of [this.streaks,this.specks,this.chips,this.bursts,this.floats,this.sediment]){
            for(let i=pool.length-1;i>=0;i--){
                const a=pool[i];a.life-=dt;
                if(a.life<0){pool[i]=pool[pool.length-1];pool.pop();continue}
                if(a.v){
                    if(pool===this.sediment){
                        a.p=plus(a.p,a.v,dt);a.v=mul(a.v,exp(-dt*1.78));a.v[1]+=.245*dt*this.up;continue;
                    }
                    if(a.still)continue;
                    let old=a.p;a.v[1]-=(a.s?17.9:7.3)*dt*this.up;
                    a.p=plus(a.p,a.v,dt);
                    if(a.s){
                        a.rot+=dt*a.spin;
                        if(a.bounce&&a.v[1]*this.up<-1.72){
                            const rad=a.clearance||.036;
                            let h=ray(old,norm(a.v),len(a.v)*dt+.03,rad);
                            if(h){
                                a.p=plus(h.p,h.n,.041);a.v=mul(plus(a.v,h.n,-1.37*dot(h.n,a.v)),.74);
                                if(!a.grain)a.bounce=false;
                                else{
                                    a.spin*=.48;a.contacts=(a.contacts||0)+1;
                                    if(a.contacts>=2&&h.n[1]*this.up>.42){a.still=true;a.v=[0,0,0]}
                                    if(a.contacts>4)a.bounce=false;
                                    if(dist(this.eye,h.p)<18)this.say('crack',clamp(len(a.v)/8,.06,.49),1.34-.31*rad);
                                }
                            }
                        }
                    }
                }
            }
        }
    },
    drawEntities(c,t){
        const g=this.g,b=g.world,fx=g.sparks,p=this.player;
        if(this.boss){
            const a=this.boss;
            if(this.opts.form===GEL_FORM){
                const surf=plus(plus(a.pos,a.face,a.radius*1.19),Y,-a.radius*.82);
                const col=a.act===2?[.116,.418,1.12]:[.036,.733,.85];
                g.light(surf,mul(col,.83+keeperPose(a).power*.49),a.radius*3.16);
                if(a.move==='toll'&&a.marks?.length)g.light(plus(a.marks[0].p,Y,1.52),[1.17,.183,.07],5);
            }else clockLights(g,a);
        }
        if(this.checkPortal()){
            let gate=this.portal.a,light=add(gate,[0,2.38,.12]);
            if(dist(gate,c.eye)<16)g.light(light,[.57,.32,.94],7.3);
            for(let side of [-1,1]){
                fx.glow(add(gate,[0,5.95,1.23*side]),3.63,[.87,.57,1],.81);
                for(let j=0;j<21;j++){
                    let y=.23+mod(t*.674+j*.24,5.12),theta=t*1.3+j*.857;
                    let pos=add(gate,[side*(2.02-.15*cos(theta)),y,.213*sin(theta)]);
                    fx.glow(pos,.342+.13*cos(theta),[.756,.499,1],.71);
                }
            }
        }
        if(this.sea)for(let lamp of this.ferryLights){
            const where=lamp.p,delta=sub(where,c.eye);
            if(len(delta)>86||dot(c.f,delta)<-7)continue;
            if(lamp.cuts!==W.damageCount()){
                lamp.cuts=W.damageCount();
                lamp.glass=ray(plus(where,Z,.14),[0,0,-1],.14)?.mat===M.cinder;
            }
            if(!lamp.glass)continue;
            const pulse=.92+.046*cos(3.15*t+where[0])+.021*sin(t*8);
            g.light(where,mul([1.92,.762,.265],pulse),5.77);
            fx.glow(where,1.85,[1,.531,.217],.41*pulse);
            fx.glow(where,.67,[1,.684,.407],.61*pulse);
        }
        if(this.sea&&this.house&&dist(this.house.table,c.eye)<64){
            const home=this.house,age=this.wakeAge;
            const warmth=smooth(0,1.65,age);
            for(const lamp of home.lamps){
                if(lamp.cuts!==W.damageCount()){
                    lamp.cuts=W.damageCount();
                    lamp.glass=ray(plus(lamp.p,Z,.37),[0,0,-1],.32)?.mat===M.window;
                }
                if(!lamp.glass)continue;
                const k=smooth(0,11,dot(c.f,sub(lamp.p,c.eye)));
                const col=lerp3([.383,.646,.893],[1.81,.723,.226],warmth);
                g.light(lamp.p,col,8.7+warmth*3.6);
                if(k>0)fx.glow(lamp.p,2.91,col,(.22+warmth*.27)*k);
            }
            if(age>0&&age<14&&this.opts.motion){
                // Individual petals drift from the floor to its reflection.
                // They only appear on the first awakening of this particular wall.
                for(let j=0;j<37;j++){
                    const u=(age-(j*.163+.26))/(3.42+sin(j)*.67),angle=j*2.4;
                    if(u<=0||u>=1)continue;
                    const r=.45+1.61*(.5+.5*sin(angle))+.33*sin(6*u+angle);
                    const point=add(home.table,[home.side*r*cos(angle+2*u),home.side*(4.79*u-.12),r*sin(angle+1.9*u)]);
                    const scale=sin(PI*u)**.5;
                    b.box(point,mul([.091,.018,.064],scale),M.scarlet,qxyz(8*u,angle,5*u));
                }
            }
        }
        if(this.dream>.025&&this.opts.motion){
            // Stillness returns the last few seconds of walking to the shore.
            // Each print rests in the local gravity frame in which it was made.
            const n=this.footprints.length;
            for(let i=0;i<n;i++){
                const foot=this.footprints[i],u=foot.up;
                const k=sin(PI*(i+1)/(n+1));
                const q=foot.q?qm(foot.q,ax(Y,-foot.yaw)):qm(ax(Y,-foot.yaw),ax(Z,u>0?0:PI));
                const w=add(foot.p,rotate(q,[.124*(i%2?1:-1),.188+.136*sin(3*k+t*.67),0]));
                const fade=this.dream*k;
                b.at(w,q,fade);
                b.box([0,0,.086],[.116,.012,.089],M.bone);
                for(let a=0;a<3;a++)b.box([0,0,-.119+a*.04],[.126,.007,.032],M.halo);
                b.at();fx.glow(w,.62,ICE,fade*.43);
            }
        }
        for(let item of this.items){
            const d=dist(item.p,c.eye);
            if(d>(item.kind==='peak'?155:116)||dot(c.f,sub(item.p,c.eye))<-3)continue;
            if(d>23&&offscreen(c,item.p,item.kind==='peak'?12:8))continue;
            if(!this.present(item))continue;
            if(item.kind==='bell'){
                if(d<48&&!this.opts.peace)g.meshes?.keeper(this.opts);
                hangingBell(g.props,fx,item.p,c.eye,t,d>51,this.slain.has(KEEPER_ID));continue;
            }
            drawFind(g.props,fx,item,t,c,d>51);
            if(item.kind==='dream')continue;
            if(item.kind==='sigil'&&d<14)g.light(item.p,mul(PALETTE[SIGILS[item.type].m],1.36),10);
            if(item.kind==='voice')g.light(item.p,mul(ICE,.76),15);
            if(d<12)g.light(item.p,item.kind==='weapon'?mul(relic(item.type).tone.col,.47):item.kind==='lift'?mul(ICE,.65):mul(SHINE,.59),4.38);
        }
        for(const w of this.wrecks){
            if(w.form===REEF_FORM)queuePelagic(g,w.actor,w.eye,w.time+w.age,false,w.age/.95);
            else if(w.form===GEL_FORM)queueGel(g,w.actor,w.eye,w.time+w.age,false,w.age/.95);
            else drawWreckage(b,w);
        }
        if(this.fallen?.form===REEF_FORM)queuePelagic(g,this.fallen,c.eye,t,false,this.fallen.age/1.46);
        else if(this.fallen?.form===GEL_FORM)queueGel(g,this.fallen,c.eye,t,false,this.fallen.age/1.46);
        else if(this.fallen){
            drawDistrict(g.world,this.fallen,c.eye,t,false);
            keeperModel(g.props,fx,this.fallen,t);
        }
        // Refresh nearby detail choices a few times a second. Sight and
        // attack decisions are independent of geometry preparation.
        const warm=this.opts.form!==CITY_FORM&&g.meshes&&!g.meshes.disabled&&
            (this.meshTime===undefined||t>=this.meshTime||this.meshTime>t+1);
        if(warm)this.meshTime=t+.24;
        for(let a of this.enemies){
            if(a.hp<=0)continue;
            if(a.order){drawOrder(g,a,c.eye,t);continue}
            if(warm)g.meshes.approach(a,c.eye,this.opts);
            let distance=dist(a.pos,c.eye);
            if(distance>190||a.kind!==KEEPER&&!a.charge&&dot(c.f,sub(a.pos,c.eye))<-10)continue;
            // Moving telegraphs and the keeper can still enter the picture
            // while their origins are off-camera. Sea reflections need them too.
            if(!this.sea&&a.kind!==KEEPER&&!a.charge&&!a.dash&&!a.marks&&
                distance>24&&offscreen(c,a.pos,a.radius*6+2))continue;
            drawFoe(g,a,c.eye,t,distance>69,this.opts.form);
            if(a.frost>0)fx.glow(a.pos,a.radius*3.4,ICE,.39);
        }
        for(let shot of this.shots){
            let r=shot.r,m=shot.enemy?M.fire:r.tone.m,col=shot.enemy?BLOODLESS:r.tone.col;
            const size=shot.body*2.3;
            if(r?.type===1)b.ring(shot.p,.456,.095,m,12,ax(X,1.36),.82,.114,t*6);
            else jewel(b,shot.p,size,m,qxyz(t*3,t*4,t));
            fx.glow(shot.p,max(1.43,size*5.5),col,.92);
            b.beam(shot.p,plus(shot.p,shot.dir,-min(1.92,shot.dist)),shot.enemy?.098:.051,m);
            if(dist(c.eye,shot.p)<14)g.light(shot.p,col,4.3);
        }
        for(let effect of this.streaks)b.beam(effect.start,effect.end,effect.w*effect.life/effect.ttl,effect.m);
        for(let a of this.bursts){
            let f=1-a.life/a.ttl,r=a.r*(1-(1-f)*(1-f));
            b.ring(a.p,r,.055*(1-f)+.015,a.m,27,a.q,.89,.031);
            fx.glow(a.p,1.75*a.r,a.col,.84*(1-f));g.light(a.p,mul(a.col,1.73*(1-f)),a.r*2.63);
        }
        for(let a of this.echoes){
            b.ring(a.pos,1.29*a.ttl+.13,.068,a.m,20,ax(Y,-p.yaw));fx.glow(a.pos,4.2,a.col,.92);
        }
        for(let a of this.specks)fx.glow(a.p,a.size*2.2,a.c,clamp(a.life/a.ttl*2));
        for(let a of this.chips){
            const fade=clamp(a.life*3.4)*smooth(.33,1.46,dist(c.eye,a.p));
            if(fade>.03)b.box(a.p,mul(a.s,fade),a.m,a.q?qm(ax(a.axis,a.rot),a.q):ax(a.axis,a.rot));
        }
        for(let a of this.sediment){
            let age=1-a.life/a.ttl;
            const opacity=clamp(age*8)*(1-age)**1.45*smooth(.7,3.6,dist(c.eye,a.p));
            if(opacity>.015)g.dustCloud.glow(a.p,a.r*(.49+age*1.69),[a.seed,age,.5],opacity*.39);
        }
        if(p.tether){
            let start=plus(plus(plus(c.eye,c.r,-.29),c.u,-.123),c.f,.68);
            const end=p.tether.p;
            b.beam(start,end,.028,M.mint);
            let prev=start,q=norm(sub(end,start)),u=norm(cross(q,Y)),v=cross(u,q);
            for(let j=1;j<=26;j++){
                let f=j/26,theta=f*TAU*2.4+t*7;
                let pos=plus(plus(lerp3(start,end,f),u,.113*sin(theta)),v,.113*cos(theta));
                b.beam(prev,pos,.017,M.gold);prev=pos;
            }
            fx.glow(end,3.4,ICE,.95);g.light(end,ICE,5);
        }
        for(let flock of this.ambient){
            if(dist(flock.p,c.eye)>261)continue;
            for(let i=0;i<flock.n;i++){
                let phase=flock.phase+i*1.2,theta=t*.069+phase*.06;
                let mid=add(flock.p,[sin(theta)*36+i*1.68,sin(phase+t*.65)*2+i*.48,cos(theta)*26+sin(i*31)*4]);
                let q=ax(Y,-theta);
                b.at(mid,q);b.box(O,[.86,.085,.21],M.black);
                for(let s of [-1,1]){
                    let angle=.22+.58*sin(t*3.74+phase),joint=[-.089,.81*sin(angle),s*.81*cos(angle)];
                    b.beam(O,joint,.16,M.slate,.071);
                    b.beam(joint,add(joint,[-.39,-.062,s*.49]),.084,M.black,.047);
                }
                b.at();
            }
        }
        if(!this.clean&&!this.travel)limbs(g.hands,this,t);
    },
    render(options=this.opts){
        let c=this.camera(),k=this.timer,t=this.t,travel=this.travel;
        this.g.begin();this.drawEntities(c,t);
        let fade=travel?clamp(abs(travel.time/travel.duration-.5)*2.02):1;
        this.g.render(c,t,options,{tower:this.tower?this.tower.level+1:0,season:this.season,garden:this.garden,quiet:this.dream,splash:this.ripple,foot:this.player.p,gravity:this.normal,
            dormitory:this.sea&&this.house?[...this.house.origin,this.wakeAge]:null,
            dissolve:this.opts.motion?max(.43*sin(PI*this.turnTime/.98),this.dream*.135):0,
            hurt:k.hurt,pulse:k.pulse,scan:this.scanRadius,scanOrigin:this.scanOrigin,fade,lamp:this.lamp?1:0,water:this.water,gate:this.checkPortal()?this.portal:null});
        return c;
    }
});
function rootSize(s){return sqrt(max(.2,s))}
