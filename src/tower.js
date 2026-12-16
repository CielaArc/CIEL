// Zenith, horizon, suspended stone dust, sunlight and extinction.
const IVORY_AIR=[.78,1.36,1.93,1.52,1.83,1.72,1.39,1.61,1.22].map((density,i)=>[
    [.167,.223,.278],[.96,.941,.896],[.729,.755,.771],
    [1.065,.998,.907].map(v=>v*[1,.96,1.06,.94,.74,1.09,.85,1,1.09][i]),density
]);

const NAVE=Math.sqrt(20);
const SEASONS=['繁华','破败','阴森','明亮'];
function towerSeason(seed,level){
    const roll=hash(seed^Math.imul(level,0x51da321b))%10;
    return roll<6?0:roll===6?1:roll===7?2:3;
}
const NAVE_AIR=[
    [[.23,.245,.29],[.99,.893,.712],[.792,.699,.546],[1.18,.98,.69],1],
    [[.149,.163,.194],[.678,.662,.626],[.49,.466,.442],[.916,.83,.732],1.54],
    [[.012,.019,.047],[.107,.125,.163],[.067,.082,.109],[.23,.272,.38],2.23],
    [[.258,.424,.588],[.97,.994,1],[.839,.886,.956],[1.34,1.31,1.22],.83]
];
// Tower records are intentionally separate from the permanent world.
// A checkpoint is the start of a floor. Encounters are derived from its seed.
const ASCENT_KEY='lacuna.spire.1';
const SPIRE=[
    ['象牙巨塔','云桥',728,.392,684,'循桥向前，触碰发光的日轮'],
    ['初光礼堂','蔷薇',30,.128,-24,'击退守卫，让日光穿过玫瑰窗'],
    ['双月洗礼池','圣泉',25,.102,-24,'沿石径点亮月台，解读祭坛上的地狱篇'],
    ['风琴长廊','圣咏',30,.097,-30,'奏响三根琴管，跳过迎面而来的音浪'],
    ['列星天仪','星轨',26,.158,0,'留在中央光圈内，蓄满星光'],
    ['白枝圣林','白瓷',24,.101,-19,'选取圣树馈赠，解读祭坛上的炼狱篇'],
    ['晚祷钟桥','晚祷',31,.094,-29,'守住断桥，击退两批守卫'],
    ['归羽祈道','珠母',26,.073,-21,'越过三座浮台，解读祭坛上的天堂篇'],
    ['日冕圣所','日冕',29/NAVE,.159,-18,'战胜两阶段的司辰者，点亮圣所']
].map(([name,symbol,z,pitch,end,hint],f)=>[name,symbol,z*(f?NAVE:1),pitch,end*(f?NAVE:1),hint]);
const GRACES=[
    ['炽心','遗器、近战与共振伤害提高 35%。',0],
    ['长明','生命上限增加 45，恢复 45 点生命。',5],
    ['疾奏','遗器施放与普通近战间隔缩短 25%。',1],
    ['金缕','受到的伤害减少 30%。',4],
    ['回音','每第四次施放造成双倍伤害。',7],
    ['涌泉','每次击溃守卫，额外恢复 12 点生命。',5],
    ['浮羽','获得第三段跳跃，滑翔不消耗能量。',6],
    ['余震','共振消耗降至 24，间隔缩至 1.2 秒。',2],
    ['棱镜','遗器爆发与共振半径扩大 60%。',3],
    ['天索','遗器射程增加 45%，牵引距离翻倍，牵引耗能减半。',1],
    ['守夜','站定时每秒恢复 4 点生命。',7],
    ['晨露','生命低于一半时，伤害提高 65%。',0],
    ['振翅','奔跑速度提高 24%，空中突进更远。',6],
    ['心灯','脱战后的自然恢复能回满生命。',5]
];
function towerRecord(){
    const r=loadStore(ASCENT_KEY)||{};
    const best=Number.isInteger(r.best)?clamp(r.best,0,8):0;
    const wins=Number.isSafeInteger(r.wins)&&r.wins>=0?r.wins:0;
    const fastest=Number.isFinite(r.fastest)&&r.fastest>0?r.fastest:0;
    const a=r.run;
    const valid=a&&Number.isInteger(a.level)&&a.level>=1&&a.level<=8&&
        Number.isInteger(a.seed)&&a.seed===(a.seed>>>0)&&typeof a.peace==='boolean'&&
        Number.isFinite(a.hp)&&a.hp>0&&a.hp<=180&&Number.isFinite(a.time)&&a.time>=0&&
        Number.isInteger(a.kills)&&a.kills>=0&&Number.isInteger(a.gear)&&a.gear>=0&&a.gear<24&&
        Number.isInteger(a.gift)&&a.gift>=0&&a.gift<=2&&Array.isArray(a.boons)&&
        a.boons.length===a.level-1&&a.boons.every(n=>Number.isInteger(n)&&!!GRACES[n])&&
        new Set(a.boons).size===a.boons.length;
    return {best,wins,fastest,run:valid?a:null};
}
function newAscent(seed=crypto.getRandomValues(new Uint32Array(1))[0]){
    return {seed:seed>>>0,level:0,boons:[],gear:0,hp:100,gift:0,kills:0,time:0,peace:false};
}
function towerGear(seed,gift){
    const deck=[3,5,8,9,11,13,16,17,19,21,23];
    const i=hash(seed)%deck.length;
    const gear=[0,deck[i]];
    if(gift===2)gear.push(deck[(i+1+hash(seed^304)%10)%deck.length]);
    return gear;
}
function towerTime(t){return pad(floor(t/60))+'′ '+pad(floor(t%60))+'″'}
function drawOrder(g,a,eye,t){
    const choir=a.order==='choir',b=g.props,fx=g.sparks;
    const phase=t*2+a.phase,turn=atan2(eye[0]-a.pos[0],eye[2]-a.pos[2]);
    const load=a.ringing?1-a.ringing/a.period:0,weak=a.stagger>0;
    const q=ax(Y,turn),ivory=a.flash?48:42,metal=43,light=weak?M.mint:a.ringing?M.fire:48;
    const ball=(p,d,m,r=ID)=>b.box(p,d,m,r,-1);
    const post=(p,d,m,r=ID)=>b.box(p,d,m,r,-3);
    const up=.062*sin(phase)+.27*load-(weak?.61:0);
    b.at(plus(a.pos,Y,up),q);
    // A faceless cowl, layered stole and a suspended, turning reliquary.
    ball([0,.26,0],[1.67,2.86,1.25],M.black);
    for(let i=0;i<16;i++){
        const p=polarIvory(i*PI/8,.67,-.97);
        ball(p,[.5,3.11+.23*sin(i*91+phase),.43],i%4===0?metal:choir?ivory:M.cloth,
            qm(ax(Y,i*PI/8),ax(X,-.193-.061*sin(phase+i))));
    }
    ball([0,1.41,-.09],[1.33,1.69,1.29],ivory);
    ball([0,1.36,.276],[.97,1.39,.71],M.black);
    ball([0,1.39,.617],[.119,.591,.111],light);
    ball([0,1.44,.602],[.53,.066,.132],light);
    for(let i=0;i<3;i++)b.ring([0,1.61,-.43],1.03+i*.192,i===1?.1:.046,i===1?metal:light,38,ID,i===2?.51:1,.086,t*.46);
    for(let i=0;i<21;i++){
        const r=ax(Z,i*TAU/21+.091*t);
        ball(add([0,1.61,-.43],rotate(r,[0,1.46,0])),[.066,i%3?.31:.69,.083],metal,r);
    }
    for(let i=0;i<3;i++)b.ring([0,1.26-i*.14,.089],.671+.06*i,.06,metal,34,SQ,.96,.058);
    for(let j=0;j<13;j++){
        const phase=j*TAU/13;
        ball([.74*sin(phase),-2.08+.054*cos(phase*4),.74*cos(phase)],[.17,.23,.16],metal);
    }
    for(let s of [-1,1]){
        const reach=load*.93+(weak?-.3:0);
        ball([s*.56,.54,0],[.81,1.43,1.52],metal,ax(Z,s*.96));
        ball([s*.45,-.03,.623],[.42,2.4,.21],M.bone,ax(Z,s*-.19));
        for(let j=0;j<2;j++)spindle(b,[s*(.21+j*.28),.91,.683],[s*(.51+j*.29),-2.31,.83],.042,metal);
        for(let j=0;j<6;j++){
            const p=[s*(.515+j*.028),-.81-.239*j,.806];
            jewel(b,p,.167,j%2?metal:ivory,D45);
        }
        ball([s*(.9+.21*reach),.067+reach,.4],[.59,1.82,.77],ivory,qxyz(-.69,s*.16,s*(.18+reach)));
        const elbow=[s*(1.09+.27*reach),.04+.72*reach,.49];
        const palm=[s*(.74+.81*reach),-.56+reach*1.61,.96];
        spindle(b,elbow,palm,.374,ivory);
        ball(palm,[.42,.59,.46],metal);
        if(choir){
            for(let k=0;k<3;k++){
                const spread=.16*sin(phase+k)+.23*load-(weak?.66:0);
                for(let j=0;j<11;j++){
                    const v=1-j/10,phi=.99+k*.87-.68*v-spread*.62;
                    const r=(1.89+v*1.74)*(k===1?1.18:.84);
                    const base=[s*.665,.39,-.36];
                    const dir=[s*sin(phi),cos(phi),-.26+.11*v];
                    const rot=alignY(norm(dir));
                    ball(plus(base,dir,.64*r),[.32,.97*r,.246],j%5?ivory:metal,rot);
                    ball(plus(base,dir,.376*r),[.384,.715*r,.31],j%2?46:ivory,rot);
                    if(j%2===0)spindle(b,add(plus(base,dir,.33*r),[0,0,.21]),add(plus(base,dir,.93*r),[0,0,.121]),.039,metal);
                }
            }
        }else{
            const rod=[s*1.89,.36,-.39];
            post(rod,[.112,5.4,.112],metal);
            spindle(b,[s*.24,.86,-.14],[s*1.89,2.97,-.39],.166,metal);
            spindle(b,[s*.5,-1.42,-.09],[s*1.89,.49,-.39],.12,metal);
            b.ring([s*1.89,3.26,-.39],.545,.104,metal);
            for(let i=0;i<7;i++){
                const r=.62+.043*i*i;
                post([s*1.89,2.58-.179*i,-.39],[r,.256,r],i===6?light:i%2?metal:44);
            }
            ball([s*1.89,1.27,-.39],[.51,.69,.51],light);
            for(let j=0;j<9;j++){
                const p=add([s*1.89,1.59,-.39],polarIvory(j*TAU/9,.976));
                ball(p,[.136,.16,.136],48);
                spindle(b,p,plus(p,Y,-.49),.025,metal);
            }
        }
    }
    const heart=[0,.123,1.01];
    b.ring(heart,.47,.083,metal,20);
    b.ring(heart,.39,.052,light,20,ax(Y,t));
    ball(heart,[.28,.41,.28],light);b.at();
    if(a.aegis?.hp>0){
        b.beam(a.pos,a.aegis.pos,.093,48);
        b.ring(a.aegis.pos,2.25,.105,48,40,q,.77,.12,phase*.53);
    }
    if(a.marks)groundTell(b,fx,a.marks[0],load,t);
    if(a.ringing&&!choir)b.ring([a.pos[0],.14,a.pos[2]],1+load*4,.12,M.fire,40,SQ);
    fx.glow(plus(a.pos,Y,.32),3+load*2,a.ringing?BLOODLESS:SHINE,.36+load*.3);
}
class Ascent extends CityGame{
    constructor(run,opts,renderer,signal){
        const s=freshSave(run.seed);
        s.intro=true;s.luck=run.seed;s.pos=[0,.083,SPIRE[run.level][2]];
        s.pitch=SPIRE[run.level][3];s.time=run.time;s.kills=run.kills;
        s.health=run.hp;s.gear=towerGear(run.seed,run.gift);
        s.active=s.gear.includes(run.gear)?run.gear:0;
        super(s,opts,renderer,signal,structuredClone(run));
        this.record=towerRecord();this.ended='';this.saveWarned=false;
        this.enterFloor();
    }
    get level(){return this.tower.level}
    get title(){return SPIRE[this.level][0]}
    get altitude(){return 160*this.level+round(this.player.p[1])}
    grace(i){return this.tower.boons.includes(i)}
    get maxHp(){return 100+(this.grace(1)?45:0)+(this.tower.gift===1?30:0)}
    get power(){return (this.grace(0)?1.35:1)*(this.grace(11)&&this.player.hp<this.maxHp*.5?1.65:1)}
    get intervalBonus(){return this.grace(2)?.75:1}
    get radiusBonus(){return this.grace(8)?1.6:1}
    get reachBonus(){return this.grace(9)?1.45:1}
    engraving(n){return n===3&&this.grace(4)?2:0}
    has(n,c){
        const id=[[6,-1],[10,9],[7,-1],[6,12],[5,-1],[13,-1]][n][c];
        return id>=0&&this.grace(id);
    }
    award(){} // All growth here comes from the post-floor draft.
    findDamage(){this.msg('圣域','塔内的承重石不能凿穿。')}
    crossWorld(){this.signal('ascent','log')}
    store(){
        const a=this.tower;
        a.blade=this.blade;
        // Keep the bestiary, damage history, gear and save vault of CIEL intact.
        if(this.ended||!a.level&&!this.travel?.next)this.record.run=null;
        else this.record.run=structuredClone(this.travel?.next||a);
        const ok=putStore(ASCENT_KEY,this.record);
        if(!ok&&!this.saveWarned){
            this.saveWarned=true;this.signal('towerWarning');
        }
        return ok;
    }
    enterFloor(){
        const a=this.tower,p=this.player,f=this.level,spec=SPIRE[f];
        a.peace=a.peace||this.opts.peace;
        if(!a.peace)this.record.best=max(this.record.best,f-1);
        this.resetControls();this.resetEncounter();
        this.enemies=[];this.shots=[];this.streaks=[];this.chips=[];this.echoes=[];
        this.specks=[];this.bursts=[];this.floats=[];this.lastHit=null;
        this.timer.hurt=this.timer.scan=this.timer.shake=this.timer.hit=this.timer.shot=this.timer.echo=0;
        this.timer.grace=1.84;this.elapsed=0;this.charge=0;this.pulseTime=-1;
        this.casts=0;this.node=0;this.nodes=[];this.wave=0;this.interlude=0;this.nextSweep=0;
        this.ready=false;this.choosing=false;this.offers=null;this.lastStep=0;
        this.season=f?towerSeason(a.seed,f):0;
        this.rings=[];this.riddle=null;this.reading=false;this.inscribed=false;
        this.swing=null;
        this.home=[0,.083,spec[2]];this.exit=[0,1.68,spec[4]];
        Object.assign(p,{p:this.home.slice(),v:[0,0,0],yaw:0,pitch:spec[3],hp:clamp(a.hp,1,this.maxHp),
            en:this.maxEnergy,regen:0,invulnerable:2.5,fallStart:0,ground:false,jumps:0,boost:0});
        this.eye=plus(p.p,Y,1.64);this.dir=this.sight;
        W.setTower(f);W.start(a.seed,0,this.opts.quality,...p.p);
        this.g.prev=null;this.g.dirty=true;
        const flip=hash(a.seed+f*87)%2?1:-1;
        this.waveMod=hash(a.seed^f*621)%3;
        this.rite=['流星','坚甲','烛火'][this.waveMod];
        if(!f||f===7)this.ready=true;
        if(f===1||f===6)this.callWave();
        const seal=(x,z)=>[x*NAVE,1.56,z*NAVE];
        if(f===2)this.nodes=[seal(19*flip,0),seal(-19*flip,0)];
        if(f===3)this.nodes=[seal(11*flip,14),seal(-11*flip,-1),seal(11*flip,-18)];
        if(f===4&&!this.opts.peace)this.summon([1,4],0);
        if(f===5)this.nodes=[seal(-12,0),seal(12,0)];
        if(f===8&&!this.opts.peace){
            this.wakeKeeper();
            this.boss.max=this.boss.hp=3300;
        }
        if(this.opts.peace)this.quietFloor();
        this.track();this.focus();this.store();
    }
    quietFloor(){
        this.tower.peace=true;
        this.resetEncounter();this.enemies=[];this.rings=[];
        if([1,6,8].includes(this.level))this.ready=true;
    }
    summon(types,phase){
        const rnd=random(hash(this.tower.seed+this.level*273+phase*19));
        const mirrored=rnd()<.5?1:-1;
        types.forEach((type,i)=>{
            const x=(i-(types.length-1)*.5)*10*mirrored;
            const z=this.level===4?-6+rnd()*9:this.level===1?this.home[2]-23-i*13:
                clamp(this.player.p[2]-21-rnd()*12,-145,124);
            const base=clearPerch([x,ENEMIES[type].lift+1.3,z],ENEMIES[type].core);
            const hp=(this.level===1?1.05:this.level===6?1.54:1.18)*(this.waveMod===1?1.26:1);
            let a=makeFoe('tower:'+this.level+':'+phase+':'+i,type,base,TAU*rnd(),hp);
            a.cool=1.33+i*.6;this.enemies.push(a);
            if(phase)this.burst(base,SHINE,3.4,.67,ID,M.halo);
        });
    }
    callWave(){
        this.wave++;
        const id=hash(this.tower.seed+this.level+this.wave)%3;
        const waves=this.level===1?[[0,1],[0,4],[1,0]]:this.wave===1?
            [[1,5,2],[6,4,0],[1,2,6]]:[[3,1],[3,5],[3,4]];
        this.summon(waves[id],this.wave);
        this.callOrder(this.level===1||this.wave===2?'choir':'vesper');
    }
    callOrder(order){
        const choir=order==='choir';
        const x=(choir?1:-1)*9,z=clamp(this.player.p[2]-(choir?18:29),-135,130);
        const a=makeFoe('order:'+this.level+':'+this.wave,choir?0:2,[x,2.49,z],1);
        a.order=order;a.title=choir?'六翼咏者':'负钟修士';
        a.hp=a.max=this.level===1?119:choir?226:286;
        a.cool=2.2;a.ringing=0;a.stagger=0;
        this.enemies.push(a);
    }
    chant(a,dt,focus,quiet){
        if(quiet||dist(focus,a.pos)>69){a.ringing=0;a.aegis=null;a.marks=null;return}
        if(a.stagger>0){a.stagger-=dt;return}
        const choir=a.order==='choir';
        if(a.ringing>0){
            a.ringing=max(0,a.ringing-dt);
            if(a.ringing)return;
            if(choir){
                if(a.aegis?.hp>0){
                    const b=a.aegis;
                    b.hp=min(b.max,b.hp+round(b.max*.32));
                    this.burst(b.pos,SHINE,3,.51,ID,M.halo);
                }
                a.aegis=null;
                if(a.marks)this.markImpact(a,16);
                a.marks=null;
            }else{
                this.rings.push({p:[a.pos[0],.28,a.pos[2]],r:0,hit:false});
                this.say('firstChime',.82,.79);
            }
            a.cool=3.4;return;
        }
        const distance=moving(sub(focus,a.pos));
        if(distance>4.5){
            const goal=[clamp(focus[0],-15,15),2.49,focus[2]];
            flyTo(a,goal,choir?4.55:5.48,dt);
        }
        if((a.cool-=dt)>0||distance>39||!visiblePath(a.pos,focus))return;
        a.ringing=a.period=choir?2.65:1.84;
        if(choir){
            a.aegis=this.living.find(b=>b!==a&&!b.order&&dist(a.pos,b.pos)<42&&visiblePath(a.pos,b.pos));
            const mark=groundMark(this.player.p,3.7);
            a.marks=mark?[mark]:null;
        }
        this.say('clockWarn',.63,choir?1.4:.83);
    }
    benediction(a,damage){
        if(this.enemies.some(b=>b.hp>0&&b.aegis===a&&b.ringing>0))return damage*.18;
        if(!a.order)return damage;
        if(a.stagger>0)return damage*1.5;
        if(a.order==='choir'&&a.ringing>0){
            a.ringing=0;a.aegis=null;a.marks=null;a.stagger=1.9;a.cool=2.5;
            this.say('bell',.68,1.48);this.burst(a.pos,SHINE,3.7,.57,ID,M.halo);
        }
        if(a.order==='vesper'&&a.ringing>0)return damage*.24;
        return damage;
    }
    get objective(){
        const f=this.level;
        if(!f)return '直行至日轮　·　'+(this.near?'触碰入塔':'还剩 '+round(dist(this.eye,this.exit))+' 米');
        if(this.rings.length)return '跃过钟波　·　成功后修士陷入虚弱';
        const chant=this.enemies.find(a=>a.hp>0&&a.ringing>0);
        if(chant)return chant.order==='choir'?'击中六翼咏者　·　打断护佑与地印':'负钟修士蓄力　·　准备跳跃';
        if(this.locked)return f===7&&this.lastStep<3?'疾跑跨越三座浮台　·　前往祭坛':'前往祭坛　·　解开《神曲》铜版谜题';
        if(this.ready)return f===8?'触碰日轮　·　完成试炼':'触碰日轮　·　选择赐福';
        if(f===1||f===6)return this.interlude?'钟声将至　·　第二批守卫':this.rite+'　·　'+(f===6?'第 '+this.wave+' 波　':'')+'守卫剩余 '+this.living.length;
        if(f===2)return '依次点亮月台　'+this.node+' / 2';
        if(f===3)return '跳过音浪　·　奏响琴管　'+this.node+' / 3';
        if(f===4)return '守在中心光圈内　'+Math.floor(this.charge*100/14)+'%';
        if(f===5)return '圣树馈赠　·　左侧生命，右侧遗器';
        return '躲开红印　·　跃过光环';
    }
    get living(){return this.enemies.filter(e=>e.hp>0)}
    get locked(){return this.ready&&!this.inscribed&&[2,5,7].includes(this.level)}
    get target(){
        if(this.ready)return this.exit;
        if(this.level===4)return [0,1.5,0];
        if(this.level===5)return this.nodes[this.player.p[0]>0?1:0];
        return this.nodes[this.node]||null;
    }
    get prompt(){
        const f=this.level;
        if(this.locked)return '阅读祭坛铜版　·　'+({2:'地狱篇',5:'炼狱篇',7:'天堂篇'})[f];
        if(this.ready)return f===0?'踏入象牙巨塔':f===8?'点亮圣所':'接受赐福';
        if(f===5)return this.player.p[0]>0?'取走遗器 · '+RELICS[towerGear(this.tower.seed,2)[2]]:'汲取晨露 · 生命上限 +30';
        return f===3?'奏响琴管':'点亮月台';
    }
    track(){
        const target=this.target;
        this.marker=this.near?null:target;
        this.markerTitle=this.locked?'祭坛':this.ready?'日轮':this.level===4?'星阵':this.level===3?'琴管':this.level===5?'圣树':'月台';
        if(this.level===2&&this.node===1&&!this.ready){
            const p=this.player.p;
            if(p[0]*target[0]<0&&abs(p[2])<20*NAVE){
                this.marker=[0,1.46,(p[2]>0?24:-24)*NAVE];this.markerTitle='沿桥绕行';
            }
        }
        if(!target&&this.living.length){
            const nearby=this.living.sort((a,b)=>dist(a.pos,this.eye)-dist(b.pos,this.eye))[0];
            if(!this.boss&&(dot(norm(sub(nearby.pos,this.eye)),this.dir)<.46||dist(nearby.pos,this.eye)>40)){
                this.marker=nearby.pos;this.markerTitle=nearby.title||foeName(nearby.kind,this.opts.form);
            }
        }
    }
    focus(){
        super.focus();
        if(!this.exit)return;
        // The bridge seal is a shortcut. The arch itself also admits a
        // visitor who keeps walking to take a closer look at the facade.
        if(!this.level)this.exit[2]=this.player.p[2]<671?487:SPIRE[0][4];
        const pt=this.target;
        if(pt&&(this.ready||this.level!==4)&&dist(this.eye,pt)<3.38){
            this.near={kind:'sun',p:pt};
        }
    }
    interact(){
        if(this.travel||this.ended)return;
        this.focus();
        if(!this.near){this.scan();return}
        const f=this.level;
        if(!f){this.ascend();return}
        if(this.locked){
            this.riddle??=new Canticle(f,this.tower.seed);
            this.reading=true;this.signal('ascent','canto');this.say('page');return;
        }
        if(this.ready){
            if(f===8){this.finish('won');return}
            this.offers=this.draft();this.choosing=true;this.signal('ascent','draft');return;
        }
        if(f===5){
            const gift=this.player.p[0]>0?2:1;
            this.floorGift=gift;
            if(gift===2){
                this.s.gear=towerGear(this.tower.seed,2);
                this.equip(this.s.gear[2]);this.msg('第三件遗器',this.equipped.name+'　·　已装备');
            }else{
                this.msg('晨露','升层时生命上限增加 30。');
            }
            this.heal(this.maxHp);
        }
        this.say('tune',.85,[1,1.25,1.5][this.node]);
        this.burst(this.near.p,SHINE,2.95,.79,ID,M.white);
        this.node++;
        if(this.node===this.nodes.length||f===5)this.unseal();
        this.track();this.focus();
    }
    draft(){
        const a=this.tower,rng=random(hash(a.seed+this.level*9167));
        const pool=GRACES.map((_,i)=>i).filter(i=>!this.grace(i));
        const choices=[];
        while(choices.length<3)choices.push(pool.splice(floor(rng()*pool.length),1)[0]);
        return choices;
    }
    choose(i){
        if(!this.choosing||!this.offers||this.offers[i]===undefined||this.travel||this.ended)return false;
        const gift=this.offers[i];
        this.choosing=false;
        this.ascend(gift);return true;
    }
    ascend(gift){
        this.resetControls();
        const a=structuredClone(this.tower);
        if(gift!==undefined)a.boons.push(gift);
        if(this.floorGift)a.gift=this.floorGift;
        a.hp=min(100+(a.boons.includes(1)?45:0)+(a.gift===1?30:0),
            this.player.hp+(gift===1?45:0)+(this.floorGift===1?30:0)+(this.level===7?50:12));
        a.level++;a.time=this.s.time;a.gear=this.activeId;a.kills=this.s.kills;a.blade=this.blade;
        this.travel={time:0,duration:this.opts.motion?1.84:.56,motion:this.opts.motion,title:pad(a.level)+'　'+SPIRE[a.level][0],next:a};
        this.store();
        this.signal('transit',this.travel.title);this.say('ascent',.88);
    }
    slide(dt){
        const t=this.travel;t.time+=dt;
        if(!t.moved&&t.time>=t.duration*(t.motion?.95:.5)){
            t.moved=true;
            if(t.next){
                this.tower=t.next;this.floorGift=0;this.enterFloor();
            }else this.rescue();
        }
        if(t.time>=t.duration){
            this.travel=null;this.say('tune',.64,1.31);
            if(t.next)this.signal('ascent','arrival');
        }
    }
    rescue(){
        const p=this.player;
        p.p=this.home.slice();p.v=[0,0,0];p.ground=false;p.fallStart=p.p[1];p.invulnerable=2;
        p.pitch=SPIRE[this.level][3];p.yaw=0;p.tether=null;p.jumps=0;p.en=this.maxEnergy;
        this.eye=plus(p.p,Y,1.64);this.dir=this.sight;this.g.prev=null;
        this.shots=[];this.echoes=[];this.timer.hurt=0;this.track();this.focus();
    }
    recall(dying=false,title='归返'){
        if(this.ended||this.travel)return;
        if(dying){this.finish('lost');return}
        this.resetControls();this.travel={time:0,duration:.89,title};
        this.signal('transit',title);this.say('warp');
    }
    finish(result){
        if(this.ended)return;
        this.resetControls();this.ended=result;
        if(result==='won'){
            this.say('ascent');
            if(!this.tower.peace){
                this.record.wins++;this.record.best=8;
                this.record.fastest=min(this.record.fastest||Infinity,this.s.time);
            }
        }else this.say('die');
        this.store();this.signal('ascent','end');
    }
    hitPlayer(damage,from){
        if(this.ended||this.ready&&this.level!==7)return;
        const flame=this.waveMod===2&&(this.level===1||this.level===6);
        super.hitPlayer(round(damage*(this.grace(3)?.7:1)*(flame?1.25:1)),from);
    }
    enemyFire(a){
        const n=this.shots.length;
        super.enemyFire(a);
        if(!this.waveMod&&(this.level===1||this.level===6))
            for(let i=n;i<this.shots.length;i++)this.shots[i].speed*=1.28;
    }
    unseal(){
        if(this.ready||this.ended)return;
        this.ready=true;this.shots=[];this.enemies=[];this.rings=[];this.pulseTime=-1;
        this.say('ascent',.69,1.26);this.burst(this.exit,SHINE,6.1,.83,ID,M.halo);
        this.track();this.focus();
    }
    tick(dt){
        if(this.ended||this.choosing||this.reading)return;
        if(this.travel){this.slide(dt);return}
        if(this.opts.peace&&(!this.tower.peace||this.enemies.length)){this.quietFloor();this.store()}
        super.tick(dt);
        if(this.travel||this.ended)return;
        const f=this.level,p=this.player;
        this.elapsed+=dt;
        this.rings=this.rings.filter(w=>{
            w.r+=dt*19;
            if(!w.hit&&abs(moving(sub(p.p,w.p))-w.r)<.75){
                w.hit=true;
                if(p.p[1]<.86)this.hitPlayer(19,w.p);
                else{
                    for(const a of this.living)if(a.order==='vesper')a.stagger=2.85;
                    this.say('tune',.76,1.5);this.heal(6);
                }
            }
            return w.r<63;
        });
        if(this.ended)return;
        if(!f&&p.p[2]<479&&p.p[1]>-.5&&abs(p.p[0])<7){this.ascend();return}
        if(p.p[1]<-9||p.p[1]>(f?87*NAVE:87)||f>0&&moving(p.p)>79*NAVE||!f&&p.p[2]>762){
            if(p.p[1]<-9&&f>0&&!this.opts.peace){
                p.invulnerable=0;this.hitPlayer(9);
                if(this.ended)return;
            }
            this.recall(false,'云中归返');return;
        }
        if(f===7&&p.ground){
            for(let i=0;i<3;i++)if(hypot(p.p[0],p.p[2]-(12-8*i)*NAVE)<2.6*NAVE&&this.lastStep<=i){
                this.lastStep=i+1;this.home=[0,.12,(12-8*i)*NAVE];this.say('tune',.7,1+i*.25);
            }
        }
        if(!this.ready){
            if((f===1||f===6)&&!this.living.length){
                if(f===6&&this.wave<2){
                    if(!this.interlude){this.interlude=2.37;this.say('bell');this.heal(12)}
                    else if((this.interlude-=dt)<=0){this.interlude=0;this.callWave()}
                }else this.unseal();
            }
            if(f===3&&!this.opts.peace){
                const phase=mod(this.elapsed,8.6);
                this.pulseTime=phase<1?-36*NAVE:(-36+(phase-1)*10)*NAVE;
                if(phase<dt)this.say('clockWarn',.71,1.38);
                if(phase>=1&&abs(p.p[2]-this.pulseTime)<.93&&abs(p.p[0])<16*NAVE&&p.p[1]<.74&&this.elapsed>this.nextSweep){
                    this.hitPlayer(16);this.nextSweep=this.elapsed+1;
                }
            }
            if(f===4){
                if(moving(p.p)<11&&abs(p.p[1])<4)this.charge+=dt;
                if(this.charge>=7&&!this.wave&&!this.opts.peace){
                    this.wave=1;this.summon([6,0],2);this.say('bell');
                }
                if(this.charge>=14)this.unseal();
            }
            if(f===8&&(!this.boss||this.boss.hp<=0)&&!this.fallen)this.unseal();
        }
        this.track();
    }
    drawEntities(cam,t){
        super.drawEntities(cam,t);
        const g=this.g,b=g.world,fx=g.sparks,f=this.level;
        const gold=[1,.96,.82],azure=[.85,.93,1],time=this.opts.motion?t:0;
        if(f&&this.opts.quality>0){
            // Fixed world cells keep the suspended flecks still when the
            // camera turns. Only nearby dust is individual geometry.
            const mood=this.season,night=mood===2,ash=mood===1;
            const tint=night?[.49,.74,.99]:mood===3?azure:[1,.75,.36];
            for(let i=0;i<112;i++){
                const h=hash(i+this.tower.seed),phase=i*2.4+time*.62;
                const x=mod((h&1023)*.058+sin(phase)-cam.eye[0],56)-28;
                const z=mod((h>>10&1023)*.058+cos(phase*.8)-cam.eye[2],56)-28;
                const y=mod((h>>>20)*.018+time*(ash?-1.69:night?.54:-.33),23);
                const v=[x+cam.eye[0],y,z+cam.eye[2]];
                const fade=smooth(27,15,hypot(x,z))*smooth(0,1,y)*smooth(23,20,y);
                if(fade<.01||offscreen(cam,v,.27))continue;
                if(ash)b.box(v,[.11*fade,.018,.068*fade],M.slate,qxyz(i,phase,phase));
                else fx.glow(v,night?.35:.132,tint,fade*(.43+.28*sin(phase)));
            }
        }
        for(const wave of this.rings){
            b.ring(wave.p,wave.r,.26,M.fire,96,SQ,1,.44);
            b.ring(plus(wave.p,Y,.19),wave.r+.35,.087,48,96,SQ,1,.094);
        }
        // The same line is used for the sound wave and its jump window.
        if(f===3&&!this.ready&&!this.opts.peace){
            const z=this.pulseTime;
            for(let j=0;j<3;j++)b.box([0,.18+j*.19,z-j*.27],[32*NAVE,.108,.15],j===0?48:M.fire);
            for(let i=-70;i<=70;i+=2)fx.glow([i,.36,z],2.64,BLOODLESS,.77);
        }
        if(f===4&&!this.ready){
            b.ring([0,.1,0],11,.148,48,80,ax(X,PI/2),.997,.17);
            for(let i=0;i<48;i++){
                const a=i*TAU/48,v=[sin(a)*10.41,.11,cos(a)*10.41];
                b.box(v,[.19,.16,.59],i<48*this.charge/14?48:43,ax(Y,a));
            }
        }
        const radiance=(v,r,col,bright,seed)=>{
            const phase=time*.54+seed;
            const pt=plus(v,Y,.136*sin(phase*2));
            const angle=atan2(cam.eye[0]-pt[0],cam.eye[2]-pt[2]);
            const b=g.props,light=bright?48:45;
            r*=smooth(.22,1.44,dist(pt,cam.eye))*(.51+.49*smooth(1.4,7,dist(pt,cam.eye)));
            if(r<.01)return;
            b.at(pt,ax(Y,angle),r);
            b.ring(O,1.1,.057,43,64,ID,1.07,.135,phase);
            b.ring(O,.96,.031,light,48);
            b.ring(O,.726,.114,43,44,ID,.47,.083,-phase*.28);
            b.ring(O,.52,.029,light,36,ax(Y,phase));
            b.box(O,[.388,.388,.388],light,ID,-1);
            for(let i=0;i<12;i++){
                const q=ax(Z,PI*i/6),p=rotate(q,[0,1.12,0]);
                b.box(p,[.087,i%3?.294:.683,.067],43,q,-1);
                if(i%3===0)b.box(rotate(q,[0,1.48,0]),[.124,.124,.124],light,q,-1);
            }
            b.at();
            b.ring([v[0],.068,v[2]],1.51*r,.052,light,48,ax(X,PI/2));
            fx.glow(pt,3.29*r,col,.51);fx.glow(pt,.93*r,col,1);
            for(let j=0;j<34;j++){
                const a=2.4*j+phase,d=(.35+.89*sin(j*71))*r;
                fx.glow(add(pt,[cos(a)*d,mod(j*.83+time*.693,4)-1.35,sin(a)*d]),.157*r,col,.81);
            }
            if(dist(pt,cam.eye)<16)g.light(pt,col,7.4*r);
        };
        if(this.ready)radiance(this.exit,1.22,gold,true,0);
        else if(f===5)for(let i=0;i<2;i++)radiance(this.nodes[i],1.29,i?gold:azure,i,3*i);
        else if(this.nodes[this.node])radiance(this.nodes[this.node],1.09,azure,false,0);
        if(this.boss){
            const a=this.boss,q=ax(Y,atan2(a.face[0],a.face[2]));
            const corona=plus(plus(a.pos,Y,1.12),a.face,-3.68);
            b.ring(corona,8.4,.13,43,96,q);
            b.ring(corona,8.9,.51,a.act===1?48:M.fire,96,q,.15,.091,time*.083);
            b.ring(corona,9.6,.043,48,96,q);
        }
        if(f===5||f===7){
            for(let i=0;i<128;i++){
                const a=i*2.4+.093*time,r=13+14*sin(67*i);
                const v=[cos(a)*r,mod(37*i-.8*time,26),sin(a)*r];
                b.box(v,[.17,.021,.083],i%13?45:43,qxyz(time+i,i,3*a+time*1.22));
            }
        }
    }
    render(options=this.opts){
        const lift=this.travel;
        if(!lift?.motion||lift.moved)return super.render(options);
        // Pass the real exterior galleries during the 160 m ascent.
        if(!lift.exterior){
            W.setTower(0);W.start(this.s.seed,0,this.opts.quality,0,0,0);
            lift.exterior=true;this.g.dirty=true;this.g.prev=null;
        }
        const f=clamp(lift.time/lift.duration);
        const y=160*(lift.next.level-1+smooth(0,.96,f));
        const cam=frame([95,y+11,665],-.178,.341,69,innerWidth/innerHeight);
        this.g.begin();
        this.g.render(cam,this.t+lift.time,options,{tower:1,fade:smooth(0,.17,f)*smooth(.97,.76,f)});
        return cam;
    }
}
