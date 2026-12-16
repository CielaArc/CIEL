// Plates 0–5 and 30–34 have three separately
// inked planes. All share a 2000 by 1000 paper space, sampled at 2500 by 1250.
const PLATE_NAMES=['白夜筑城','掏空者','无归之梯','倒悬海','停钟之日','无相者',
    ...LORE.map(x=>x[0]),'中庭的眼','无尽之桥','窗前的星体','时间的果实','守夜的面孔','最后一户',
    '行城','两片海','水中的火','高墙','墙后','第零日','天轨','断港','脚心',
    '根下','树的一生','左膝的圆窗','翻身','隔海','未醒','半块玻璃','窗外的敲声',
    '船底','等饭','楼上','倒悬的月台','失重','松链','起锚'];
const separatedPlate=n=>n<6||n>=30&&n<35;
const plates=new Map();
function trimPlates(limit=4){
    let layers=0;
    for(const entry of plates.values())layers+=entry.arr.length;
    // Up to two complete triptychs and two proofs. Close the backing bitmap
    // immediately, including a decode still pending after a rapid page turn.
    while(plates.size>limit||layers>8){
        const id=plates.keys().next().value,old=plates.get(id);
        plates.delete(id);old.retired=true;
        layers-=old.arr.length;
        for(const im of old.arr)im?.close?.();
    }
}
function loadPlate(n){
    const cached=plates.get(n);
    if(cached){
        if(n!==loadPlate.last){plates.delete(n);plates.set(n,cached);loadPlate.last=n}
        return cached;
    }
    loadPlate.last=n;
    const arr=Array(separatedPlate(n)?3:1).fill(null);
    const plate={arr,loaded:false,failed:false,retired:false};
    plates.set(n,plate);trimPlates();
    plate.ready=Promise.all(arr.map(async(_,i)=>{
        try{
            const im=await surfaceImage('plate-'+n+'-'+i+'.webp','premultiply');
            if(plate.retired)im.close?.();else arr[i]=im;
        }catch{plate.failed=true}
    })).then(()=>plate.loaded=!plate.retired&&!plate.failed);
    return plate;
}

function fitCanvas(canvas,d=1.6){
    const scale=min(devicePixelRatio,d,2620/max(1,canvas.clientWidth));
    const w=round(canvas.clientWidth*scale),h=round(canvas.clientHeight*scale);
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
    return [w,h];
}

// Offsets at beginning and end of each shot in paper coordinates, lens scale,
// and the point where the old sky breaks open. Entries follow the plate numbers.
const plateShots=[
    [[-57,25,1.152],[24,-16,1.058],925,231],
    [[33,-25,1.061],[-51,-12,1.123],731,458],
    [[26,41,1.16],[-28,-29,1.102],845,121],
    [[30,-27,1.114],[-22,21,1.09],930,420],
    [[-23,-13,1.054],[26,-31,1.12],782,369],
    [[0,28,1.137],[0,-7,1.053],1000,362],
    ...Array.from({length:24},(_,n)=>[[29*sin(n*1.38),12,1.052],[-26*cos(n*1.42),-22,1.086],1000,437]),
    [[-37,8,1.056],[44,-16,1.124],977,544],
    [[37,24,1.096],[-53,-31,1.088],960,571],
    [[0,21,1.062],[0,-52,1.138],1000,430],
    [[-4,19,1.061],[7,38,1.12],1015,697],
    [[-7,38,1.12],[13,-16,1.048],1120,169],
    [[-3,48,1.147],[0,-19,1.064],1000,488],
    [[-66,31,1.12],[7,-22,1.065],963,321],
    [[12,19,1.057],[58,-23,1.127],1090,379],
    [[5,-7,1.119],[-12,4,1.047],994,492],
    [[-38,-23,1.062],[19,39,1.105],1087,705],
    [[13,28,1.093],[-4,-13,1.035],981,426],
    [[-61,24,1.098],[22,-12,1.048],1094,423],
    [[24,19,1.059],[-56,-32,1.105],1195,623],
    [[-42,6,1.073],[44,-4,1.069],992,420],
    [[19,27,1.084],[-21,-18,1.066],956,296],
    [[42,21,1.097],[-31,-11,1.058],964,438],
    [[6,0,1.031],[13,-6,1.118],1052,474],
    [[-48,-17,1.069],[39,11,1.096],1019,412],
    [[-22,33,1.106],[6,-11,1.039],1006,553],
    [[5,7,1.042],[23,-22,1.11],1094,435],
    [[-9,21,1.089],[26,-28,1.094],963,491],
    [[-32,15,1.063],[43,-29,1.104],1102,422],
    [[-46,20,1.079],[38,-15,1.055],931,650],
    [[7,26,1.097],[0,-12,1.036],1017,335]
];
const plateDust=(()=>{
    const r=random(750631);
    return Array.from({length:440},()=>[r(),r(),r(),r()*TAU]);
})();
function silver(ctx,x,y,r,intensity){
    if(intensity<.002)return;
    ctx.save();ctx.globalCompositeOperation='screen';
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba(239,245,249,'+clamp(intensity)+')');
    g.addColorStop(.31,'rgba(208,228,242,'+clamp(intensity*.42)+')');
    g.addColorStop(1,'rgba(173,204,225,0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();
}
function pivotPlate(ctx,x,y,angle){
    ctx.translate(x,y);ctx.rotate(angle);ctx.translate(-x,-y);
}

function plateSky(ctx,n,t,phase,returning){
    const [, ,sx,sy]=plateShots[n];
    const open=.5-.5*cos(phase*TAU);
    silver(ctx,sx,sy,429,.086+.093*open);
    ctx.save();
    ctx.globalCompositeOperation='screen';
    // A shaft of winter light moves across the back plane, interrupted
    // by the suspended architecture and the passing birds in front.
    ctx.translate(sx,sy-76);ctx.rotate(.18+.13*sin(t*.4+n));
    const beam=ctx.createLinearGradient(0,0,0,740);
    beam.addColorStop(0,'rgba(223,235,245,.29)');
    beam.addColorStop(.59,'rgba(218,231,244,.11)');
    beam.addColorStop(1,'rgba(199,223,238,0)');
    ctx.fillStyle=beam;
    for(let i=0;i<13;i++){
        const tilt=i*39-276+36*sin(i*3.77+t*.24);
        const width=12+38*(.5+.5*cos(7*i));
        ctx.globalAlpha=.34+.29*sin(i*17.51+t*.86);
        ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(tilt,740);
        ctx.lineTo(tilt+width,740);ctx.closePath();ctx.fill();
    }
    ctx.restore();
    if((n===0&&returning)||n===2){
        // Windows light up in waves as the people behind the walls answer.
        const centers=n===0?[1137,1194,1295,1357,1451,1610]:[425,520,1263,1352,1480,1551];
        ctx.save();
        ctx.globalCompositeOperation='screen';
        for(let k=0;k<centers.length;k++){
            for(let j=0;j<13;j++){
                const x=centers[k]+(j%2)*13,y=(n===0?363:177)+j*26;
                const start=.19+.23*sin(x*.016+j*.32)+.28*abs(1071-x)/761;
                const energy=smooth(start,start+.17,phase);
                ctx.globalAlpha=energy*(.36+.34*sin(t*1.7+k*8.1+j));
                ctx.fillStyle='#f7f2da';ctx.fillRect(x,y,3.1,6.9);
            }
        }
        ctx.restore();
    }
}

function inkBirds(ctx,n,t){
    if(n!==0&&n!==3)return;
    ctx.save();
    ctx.fillStyle='#121519';
    for(let i=0;i<27;i++){
        const [a,b,c,d]=plateDust[i+53];
        const x=mod(436+a*468+t*74,1800)+76;
        const y=(n===0?405:583)-43*sin(.005*x+t*.24)+b*82+13*cos(d+t*.88);
        const spread=3.6+c*7;
        const lift=sin(d+t*(5.1+2*b));
        ctx.globalAlpha=.49+c*.41;
        ctx.beginPath();
        ctx.moveTo(x-spread,y-spread*lift*.83);
        ctx.quadraticCurveTo(x-3,y-spread*(lift+.25)*.74,x,y-.33);
        ctx.quadraticCurveTo(x+2,y-spread*(lift+.33)*.71,x+spread,y-spread*lift*.73);
        ctx.lineTo(x+1,y+1.41);ctx.lineTo(x-3,y+1.76);ctx.closePath();ctx.fill();
    }
    ctx.restore();
}

function plateWeather(ctx,n,t,near){
    const rain=n===3||n===9||n===37, snow=n===0||n===30||n===33||n===36;
    const count=(rain?416:snow?297:151)/(near?2:1);
    ctx.save();
    ctx.fillStyle='#f1f5f7';
    for(let k=0;k<count;k++){
        const [a,b,c,d]=plateDust[(k+(near?204:0))%plateDust.length];
        const gust=sin(d+.83*t);
        const vx=snow?-75-48*c:rain?-38:13*cos(d);
        const vy=rain?536+256*c:snow?52+49*c:(n===1||n===35)?-59-46*c:16+18*c;
        const x=mod(2056*a+t*vx+(rain?4:23)*gust,2056)-28;
        const y=mod(1156*b+t*vy+8*sin(d+t*.7),1156)-78;
        const w=(near?1.24:.73)*(.89+1.61*c);
        ctx.globalAlpha=(near?.34:.22)+.17*gust+.15*c;
        if(rain){
            const h=11+45*c;
            ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-h*.067,y+h);
            ctx.lineTo(x-h*.067+w*.45,y+h*.94);ctx.closePath();ctx.fill();
        }else{
            ctx.fillRect(x,y,w,snow?w*.91:w*1.4);
        }
    }
    ctx.restore();
}

function plateEclipse(ctx,phase){
    // Dawn breaks behind the edge of the disc.
    const arc=-2.35+.54*phase;
    silver(ctx,1000+164*cos(arc),362+164*sin(arc),143,.28+.51*sin(PI*phase)**2);
}

// Distinct physical events on the middle and near planes. Only rigid
// projection is used on the print. Rain, debris and the eclipse are drawn
// in their own coordinates, so none of the engraving is stretched.
function plateLayer(ctx,im,n,i,t,phase,move,cinematic){
    if(n===1&&i===1){
        const settle=cinematic?1-smooth(.05,.82,phase):cos(.83*t);
        ctx.translate(0,18+move*(-18*settle+4*sin(2*t)));
        pivotPlate(ctx,1166,375,move*(.037*settle+.008*cos(t)));
    }
    if(n===3&&i===2){
        ctx.translate(0,4.9*move*sin(1.62*t));
        pivotPlate(ctx,682,828,.006*move*cos(1.62*t));
    }
    if(n===4&&i===1){
        // The last swing is interrupted, then even the flecks stop moving.
        pivotPlate(ctx,1034,-64,move*.079*cos(t*1.68-.59));
    }
    if(n===5&&i>0){
        const sign=i===1?1:-1;
        const lift=cinematic?1-smooth(i===1?.041:.119,.85,phase):.23+.11*cos(t*.68+i);
        ctx.translate(sign*move*(24*lift-23),move*(151*lift+7*sin(1.15*t+i)));
        pivotPlate(ctx,i===1?501:1493,980,sign*move*(-.17*lift+.019*sin(t*.96+i)));
    }
    if(n===30&&i===1)ctx.translate(0,move*2.1*sin(.78*t));
    if(n===31&&i===2)ctx.translate(26*move*sin(.37*t),0);
    if(n===32&&i>0){
        const inward=move*smooth(0,1,phase)*(i===1?-1:1);
        ctx.translate(inward*(i===1?54:36),-inward*19);
    }
    ctx.drawImage(im,0,0,2000,1000);
    if(n===30&&i===2&&move){
        // A single ribbon of black ink above the water. Its free end is the
        // only thing still moving on the pilgrim at the foot of the city.
        ctx.save();ctx.strokeStyle='#151718';ctx.lineJoin='round';
        for(let j=0;j<4;j++){
            ctx.beginPath();ctx.moveTo(439,652+j*.97);
            for(let k=1;k<=36;k++){
                let a=k/36;
                ctx.lineTo(439-121*a,652+13*a+j*(1.37-a)+a*(6*sin(3*a-t*1.27)+8*cos(11*a-2.4*t)));
            }
            ctx.lineWidth=1.31;ctx.stroke();
        }
        ctx.restore();
    }
    if(n===32&&i===0){
        silver(ctx,1000,716,204,.155+.076*sin(t*3.91)+.049*cos(t*5.9));
        ctx.save();ctx.fillStyle='#ffefd4';
        for(let k=0;k<118;k++){
            const [a,b,c,d]=plateDust[k];
            const u=mod(a+t*(.17+.21*c),1);
            ctx.globalAlpha=smooth(.02,.17,u)*smooth(1,.56,u)*(.18+.43*c);
            const x=1000+(b-.5)*315*(1.-.73*u)+u*sin(t*3+d)*14;
            ctx.fillRect(x,725-u*u*203-c*26,1+c,1+c*4.6);
        }
        ctx.restore();
    }
    if(n===34&&i===0)silver(ctx,1120,169,492,.132+.078*cos(t*.71));
    if(n===34&&i===2)for(const [x,y] of [[521,749],[544,767],[1463,819]])silver(ctx,x,y,20,.051+.044*cos(t*1.06+x));
    if(n===1&&i===2)silver(ctx,673,551,102,.12+.46*sin(phase*PI)**2);
    if(n===0&&i===2)silver(ctx,744,424,59,.14+.22*sin(t*1.31)**2);
    if(n===5&&i>0)silver(ctx,i===1?545:1456,650,121,.13+.53*smooth(.35,.86,phase));
    if(n===1&&i===1){
        // Chips of concrete fall through the open chamber. Each has a
        // different angular velocity and a short penumbra under its edge.
        ctx.save();
        for(let k=0;k<31;k++){
            const [a,b,c,d]=plateDust[270+k];
            const age=mod(a+t*(.36+.09*c),1);
            const x=1166+(b-.5)*389+28*age*sin(d),y=578-64*b+age*age*413;
            ctx.save();ctx.translate(x,y);ctx.rotate(t*(c-.48)*4+d);
            ctx.globalAlpha=.86*smooth(0,.26,age)*smooth(1,.71,age);
            const r=1.2+c*4;
            ctx.fillStyle='#191e21';ctx.fillRect(-r,-r,r*2,r*1.93);
            ctx.fillStyle='#646769';ctx.fillRect(-r,-r,r*.71,r*1.92);
            ctx.fillStyle='#b4bdc0';ctx.fillRect(-r,-r,r*2,r*.34);
            ctx.restore();
        }
        ctx.restore();
    }
}

let plateGrain;
function wipePlate(ctx,w,h,n,t,move,shot){
    // Cold ink on ivory stock. Keep the lightest ridges almost white.
    ctx.save();
    ctx.globalCompositeOperation='multiply';ctx.fillStyle='#f3f6f8';ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='screen';ctx.fillStyle='#030609';ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='source-over';
    const fog=ctx.createRadialGradient(.5*w,.46*h,.19*h,.5*w,.47*h,hypot(w*.5,h*.61));
    fog.addColorStop(0,'rgba(7,11,13,0)');
    fog.addColorStop(.64,'rgba(5,10,13,.088)');
    fog.addColorStop(1,'rgba(4,8,11,.78)');
    ctx.fillStyle=fog;ctx.fillRect(0,0,w,h);
    if(shot&&move){
        // The illuminated part of each image develops first, then the
        // shadows close in around it as the page turns.
        const exposure=smooth(0,.19,shot.position)*smooth(1,.84,shot.position);
        if(exposure<1){
            const [, ,sx,sy]=plateShots[n];
            const cx=sx*w/2000,cy=sy*h/1000;
            const radius=hypot(w,h)*(.11+.87*exposure);
            const fade=ctx.createRadialGradient(cx,cy,radius*.12,cx,cy,radius);
            fade.addColorStop(0,'rgba(6,9,12,0)');
            fade.addColorStop(1,'rgba(6,9,12,'+(1-exposure)+')');
            ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);
        }
    }
    if(!plateGrain){
        const grain=document.createElement('canvas');grain.width=grain.height=173;
        const g=grain.getContext('2d'),im=g.createImageData(173,173),r=random(578);
        for(let k=0;k<im.data.length;k+=4){
            im.data[k]=im.data[k+1]=im.data[k+2]=r()>.5?255:0;
            im.data[k+3]=r()*13;
        }
        g.putImageData(im,0,0);plateGrain=ctx.createPattern(grain,'repeat');
    }
    const f=floor(t*9)*move;
    ctx.translate(-floor(mod(f*63,173)),-floor(mod(f*107,173)));
    ctx.fillStyle=plateGrain;ctx.fillRect(0,0,w+173,h+173);
    ctx.restore();
}

function printPlate(canvas,n,t,amount=1,shot=null){
    const plate=loadPlate(n);
    if(!plate.loaded)return false;
    const ctx=canvas.getContext('2d'),[w,h]=fitCanvas(canvas);
    if(!w||!h)return false;
    const cinematic=shot!==null,move=clamp(amount);
    const clock=move?t:0;
    let phase=cinematic?clamp(shot.position):.5-.5*cos(clock*.34+n*.31);
    if(!move)phase=.59;
    const frozen=n===4&&cinematic&&!shot.returning;
    const time=frozen?min(clock,2.31):clock;
    const [start,end]=plateShots[n];
    const u=move?smooth(0,1,phase):.5;
    // Allow modest edge trims only. Portrait and ultrawide displays retain
    // both hands and the full group of figures without anamorphic scaling.
    const aspect=clamp(w/h,cinematic?1.59:1.44,2.17);
    const vh=min(w/aspect,h),vw=vh*aspect,k=max(vw/2000,vh/1000);
    const zoom=1.025+move*(mix(start[2],end[2],u)-1.025);
    const offsetX=move*mix(start[0],end[0],u),offsetY=move*mix(start[1],end[1],u);
    ctx.save();
    ctx.fillStyle='#090c0e';ctx.fillRect(0,0,w,h);
    ctx.beginPath();ctx.rect((w-vw)/2,(h-vh)/2,vw,vh);ctx.clip();
    ctx.save();ctx.translate(w/2,h/2);ctx.scale(k,k);
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality='medium';
    for(let i=0;i<plate.arr.length;i++){
        ctx.save();
        const parallax=1+i*(n>=30?.11:n===2?.17:.33);
        const z=zoom+(zoom-1)*i*(n>=30?.067:.24);
        const dx=clamp(offsetX*parallax,-1000*(z-1)+1,1000*(z-1)-1);
        const dy=clamp(offsetY*parallax,-500*(z-1)+1,500*(z-1)-1);
        ctx.translate(-dx,-dy);ctx.scale(z,z);ctx.translate(-1000,-500);
        plateLayer(ctx,plate.arr[i],n,i,time,phase,move,cinematic);
        if(i===0&&n<6){
            plateSky(ctx,n,time,phase,shot?.returning);
            inkBirds(ctx,n,time);
            if(n===5)plateEclipse(ctx,phase);
            plateWeather(ctx,n,time,false);
        }
        ctx.restore();
    }
    ctx.translate(-1000,-500);
    if(n<6||n===9||(n>=30&&n<=38)||n===40||n===49||n===51)plateWeather(ctx,n,time,true);
    if(n>=24&&n<=29&&move){
        ctx.save();ctx.globalCompositeOperation='screen';
        for(let i=0;i<61;i++){
            const [a,b,c,d]=plateDust[i+57];
            const bright=.43*max(0,sin(d+time*(.47+c)));
            ctx.fillStyle='rgba(224,239,255,'+bright+')';
            ctx.fillRect(2000*a,590*b,1.2+c*1.4,1.2+c*1.4);
        }
        ctx.restore();
    }
    ctx.restore();
    wipePlate(ctx,w,h,n,time,move,shot);
    ctx.restore();
    return true;
}

class CutScene{
    constructor(canvas,sound){
        this.canvas=canvas;this.sound=sound;this.running=false;
    }
    start(done,story=INTRO){
        this.story=story;
        this.done=done;this.running=true;this.index=-1;this.t=0;
        this.returning=story===EPILOGUE;
        this.next();
    }
    next(){
        if(!this.running)return;
        this.index++;this.t=0;
        if(this.index>=this.story.length){this.finish();return}
        this.waiting=true;
        const [n,text]=this.story[this.index];this.id=n;
        this.duration=max([5.82,5.47,5.42,5.64,5.38,5.16][n]||5.87,2.03+text.length*.151);
        $('plateNo').textContent=ROMANS[n]+'　／　'+PLATE_NAMES[n];
        $('cineline').textContent=text;
        $('cineline').style.opacity='0';
        this.canvas.style.opacity='0';
        // Decode only the current and next scene on the hot path.
        loadPlate(n);this.prefetched=false;
    }
    tick(dt){
        if(!this.running)return;
        const {id,t,duration}=this;
        const shot={position:t/duration,returning:this.returning};
        const motion=this.sound.o?.motion===false?0:1;
        if(!printPlate(this.canvas,id,t,motion,shot)&&!loadPlate(id).failed)return;
        if(this.waiting){
            this.waiting=false;
            this.sound.play(id===4?'bell':'plate',.83,id===4?.49:1+this.index*.081);
        }
        this.t+=dt;
        if(!this.prefetched&&this.t>.32){
            this.prefetched=true;
            if(this.story[this.index+1])loadPlate(this.story[this.index+1][0]);
        }
        const arrived=smooth(0,.66,this.t);
        const departing=smooth(duration,duration-.55,this.t);
        this.canvas.style.opacity=loadPlate(id).failed?0:arrived*departing;
        const cue=smooth(.23,1.12,this.t);
        $('cineline').style.opacity=cue*departing;
        $('cineline').style.transform='translateY('+((1-cue)*7*motion)+'px)';
        $('cineprogress').style.width=(100*(this.index+clamp(this.t/duration))/this.story.length)+'%';
        if(this.t>=duration)this.next();
    }
    finish(){
        if(!this.running)return;
        this.running=false;trimPlates(1);this.done?.();
    }
}


// An unbound set of proofs. Only the selected print and adjacent plate are
// decoded. The untrimmed proof bypasses weather, retouching and lens movement.
class PrintRoom{
    constructor(canvas,sound,at=30){
        this.canvas=canvas;this.sound=sound;
        this.raw=false;this.autoplay=false;this.scale=1;this.x=this.y=0;
        this.show(at);
    }
    show(id){
        this.id=mod(id,PLATE_NAMES.length);this.t=0;this.drawn=false;
        this.scale=1;this.x=this.y=0;this.drag=null;
        this.canvas.style.opacity=0;
        $('plateNo').textContent=ROMANS[this.id]+'　／　'+PLATE_NAMES[this.id];
        $('galleryCount').textContent=pad(this.id+1)+' / '+PLATE_NAMES.length;
        loadPlate(this.id);loadPlate((this.id+1)%PLATE_NAMES.length);
        this.sound.play('page',.48,.89);
        this.sync();
    }
    sync(){
        $('plateRun').textContent=this.autoplay?'暂停':'连播';
        $('plateRaw').textContent=this.raw?'动版':'原幅';
        const chapters=$('galleryChapters').querySelectorAll('button');
        chapters.forEach((b,i)=>{
            const active=this.id>=+b.dataset.act.slice(7)&&
                (i===chapters.length-1||this.id<+chapters[i+1].dataset.act.slice(7));
            b.classList.toggle('selected',active);
            b.setAttribute('aria-pressed',String(active));
        });
        this.canvas.classList.toggle('zoomed',this.raw&&this.scale>1);
        this.drawn=false;
    }
    toggleRaw(){
        this.raw=!this.raw;this.scale=1;this.x=this.y=0;this.drag=null;this.sync();
    }
    zoom(factor){
        this.raw=true;this.scale=clamp(this.scale*factor,1,3.5);this.sync();
    }
    grab(e){
        if(this.raw&&this.scale>1){
            this.drag={px:e.clientX,py:e.clientY,x:this.x,y:this.y};
            this.canvas.setPointerCapture(e.pointerId);
        }
    }
    move(e){
        if(!this.drag)return;
        this.x=this.drag.x+(e.clientX-this.drag.px)/this.canvas.clientWidth;
        this.y=this.drag.y+(e.clientY-this.drag.py)/this.canvas.clientHeight;this.drawn=false;
    }
    tick(dt){
        const plate=loadPlate(this.id);
        if(plate.failed){$('plateNo').textContent='印版无法读取';return}
        if(!plate.loaded)return;
        const canvas=this.canvas,[w,h]=fitCanvas(canvas,2.25);
        const fixed=this.raw||!this.sound.o.motion;
        if(!this.drawn||!fixed||this.w!==w||this.h!==h){
            if(this.raw){
                const ctx=canvas.getContext('2d'),k=min(w/2000,h/1000)*this.scale;
                ctx.fillStyle='#070b0f';ctx.fillRect(0,0,w,h);
                const dx=max(0,(k*2000/w-1)/2),dy=max(0,(k*1000/h-1)/2);
                this.x=clamp(this.x,-dx,dx);this.y=clamp(this.y,-dy,dy);
                ctx.imageSmoothingQuality='high';
                for(const im of plate.arr)ctx.drawImage(im,w*(.5+this.x)-1000*k,h*(.5+this.y)-500*k,2000*k,1000*k);
            }else printPlate(canvas,this.id,this.t,fixed?0:.88);
            this.w=w;this.h=h;this.drawn=true;
        }
        this.t+=dt;
        canvas.style.opacity=(fixed?1:smooth(0,.42,this.t))*(this.autoplay?smooth(8,7.62,this.t):1);
        if(this.autoplay&&this.t>8)this.show(this.id+1);
    }
}
