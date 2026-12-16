// Each mechanism faces local +Z. The outer skeleton in monuments.js
// uses the same scale and action clock as the mechanisms below.
function hangingBell(b,fx,p,eye,t,far,cleared){
    const v=sub(eye,p),q=ax(Y,atan2(v[0],v[2])),ink=cleared?M.mint:M.fire;
    const spin=.19*t,center=plus(p,Y,.086*sin(1.9*t));
    b.at(center,q);
    b.ring(O,.97,.075,M.iron,far?16:40,ID,1.01,.144);
    b.ring(O,.862,.031,M.gold,far?16:32,ID,.986,.093);
    if(!far)for(let i=0;i<12;i++){
        let turn=ax(Z,i*PI/6+spin),major=i%3===0;
        const at=rotate(turn,[0,.956,.097]);
        b.box(at,[major?.053:.024,major?.344:.149,.028],M.gold,turn);
        if(major)jewel(b,rotate(turn,[0,1.13,.09]),.116,ink,turn);
    }
    const tilt=ax(Z,.124*sin(2.1*t)),hinge=[0,.68,0];
    const drop=h=>add(hinge,rotate(tilt,[0,-h,0]));
    b.beam([0,1,0],hinge,.087,M.gold);
    drum(b,hinge,[.243,.17,.242],M.bone);
    oval(b,drop(.43),[.695,.724,.695],M.iron,tilt);
    for(let i=0;i<7;i++){
        const d=.69+.008*i*i;
        drum(b,drop(.49+i*.069),[d,.092,d],i===5?ink:i===0||i===6?M.gold:M.black,tilt);
    }
    for(const s of [-1,1]){
        spindle(b,[0,.49,.232],[s*.408,-.22,.347],.032,M.gold);
        spindle(b,[0,.366,.364],[s*.163,.069,.389],.025,M.gold);
        spindle(b,[0,-.154,.412],[s*.163,.069,.389],.025,M.gold);
    }
    jewel(b,[0,.075,.427],.165,ink,D45);
    spindle(b,drop(.91),drop(1.241),.052,M.gold);
    jewel(b,drop(1.27),.226,ink,tilt);
    b.ring([0,-1.44,0],1.21,.031,ink,24,SQ,.63,.031,-spin);
    b.at();
    fx.glow(plus(center,Y,-.57),1.48,cleared?ICE:BLOODLESS,.78);
}
function lesserMachine(b,fx,a,eye,t,far){
    const e=ENEMIES[a.kind],k=e.rad,p=a.pos,u=t+a.phase;
    const dir=a.dash?.dir||norm(sub(a.target||a.seen||eye,p));
    const ready=a.charge>0?clamp(1-a.charge/e.wind):0;
    const open=smooth(0,.8,ready),blink=sin(u*2.74);
    const tilt=clamp(-Math.asin(clamp(dir[1],-1,1)),-1.49,1.49);
    const q=qm(ax(Y,atan2(dir[0],dir[2])),ax(X,a.kind===SHUTTLE?tilt:tilt*.32));
    const gold=M.gold,shell=a.flash>0?M.bone:M.black;
    const lit=a.ally?M.mint:a.charge>0||a.flash>0?M.white:M.fire;
    b.at(p,q,k);
    if(a.kind===SHUTTLE){
        // The three blades slide around a spindle, then close into a single
        // point for the dash. After contact the spindle hangs exposed.
        const key=a.dash?1:open,spread=a.recover>0?1.48:1.27-key;
        const roll=shuttleRoll(a,u,ready);
        oval(b,O,[.91,.91,1.57],shell);
        for(const s of [-1,1]){
            drum(b,[0,0,s*.32],[.92,.115,.92],gold,SQ);
            drum(b,[0,0,s*.44],[.79,.078,.79],M.iron,SQ);
        }
        oval(b,[0,0,.57],[.596,.596,.712],lit);
        for(let j=0;j<3;j++){
            const turn=ax(Z,j*TAU/3+roll);
            const place=(x,y,z)=>rotate(turn,[x,y,z]);
            const root=place(0,.38,.03),elbow=place(0,.59+.48*spread,-.42);
            const tip=place(0,.19+.55*spread,1.32+key*.52);
            spindle(b,root,elbow,.246,gold);
            spindle(b,elbow,tip,.426,M.bone,1,true);
            spindle(b,root,tip,.203,M.iron,1,true);
            spindle(b,elbow,place(-.19,.54+spread*.88,-1.46),.291,shell,1,true);
            if(!far){
                spindle(b,place(0,.52+.36*spread,-.43),tip,.091,M.iron,.9,true);
                jewel(b,elbow,.251,lit,turn);
                spindle(b,place(.068,.64+.38*spread,-.44),place(.068,.56+.52*spread,.68),.038,gold);
            }
        }
        if(!far){
            // Three nests of ceramic blades protect the glowing spindle.
            drum(b,[0,0,.758],[.681,.075,.681],M.iron,SQ);
            b.ring([0,0,.827],.31,.045,gold,18,ID,.93,.071);
            for(let i=0;i<12;i++){
                const r=ax(Z,-roll*.41+i*PI/6);
                const knot=rotate(r,[0,.383,.69]);
                spindle(b,knot,rotate(r,[.092,.263,.852]),.069,i%2?shell:M.bone,1,true);
            }
            b.ring([0,0,.12],.65+spread*.34,.036,M.gold,18,ID,.61,.068,-roll*.53);
            b.ring([0,0,.58],.687,.052,M.iron,3,ID,.83,.084,roll);
            jewel(b,[0,0,.928],.219,M.black,ax(Z,-roll));
            jewel(b,[0,0,.997],.093,M.white,ax(Z,roll));
        }
    }else if(a.kind===LANTERN){
        // A bell-shaped porcelain float. The four suspended repair needles
        // never detach from the outer hinges as the cage opens.
        const breath=.066*blink+.29*open,spin=u*.39+open;
        oval(b,[0,.01,0],[1.12,1.52,1.12],shell);
        oval(b,[0,.31,0],[1.32,.947,1.32],M.bone);
        drum(b,[0,.084,0],[1.39,.165,1.39],gold);
        drum(b,[0,-.079,0],[1.23,.174,1.23],a.ally?M.white:M.mint);
        drum(b,[0,-.236,0],[1.068,.147,1.068],shell);
        jewel(b,[0,-.574,0],.58,lit,ax(Y,u));
        const lens=[0,-.068,.652];
        drum(b,lens,[.827,.161,.827],M.iron,SQ);
        b.ring(plus(lens,Z,.097),.344,.055,gold,far?10:24);
        b.ring(plus(lens,Z,.117),.291,.034,M.mint,16,ID,.75,.051,spin);
        oval(b,plus(lens,Z,.117),[.477,.492,.234],M.black);
        jewel(b,plus(lens,Z,.238),.361,lit,D45);
        if(!far)for(let j=0;j<8;j++){
            const rot=ax(Z,j*PI/4);
            b.box(add(lens,rotate(rot,[0,.401,.084])),[.071,.21,.061],M.bone,rot);
        }
        spindle(b,[0,.67,0],[0,1.14+breath,0],.145,gold,.92,true);
        b.ring([0,.86+breath,0],.41,.043,M.mint,16,SQ,.87,.062,spin);
        for(let j=0;j<4;j++){
            const turn=ax(Y,j*PI*.5+spin),osc=.148*sin(u*3.1+j);
            const joint=rotate(turn,[.78+breath,.32,0]);
            const end=rotate(turn,[1.027+breath*1.6,-.172+osc,0]);
            const hook=rotate(turn,[.787+breath*2,-1.17+osc+breath,0]);
            spindle(b,[0,.63,0],joint,.218,M.iron);
            spindle(b,joint,end,.213,M.bone,1,true);
            spindle(b,end,hook,.047,gold);
            oval(b,end,[.18,.183,.18],gold);
            spindle(b,hook,plus(hook,Y,-.55),.143,M.iron,1,true);
            if(!far){jewel(b,hook,.189,M.mint,turn);jewel(b,joint,.244,gold,turn)}
        }
        if(!far)for(let j=0;j<8;j++){
            const h=ax(Y,j*PI/4+spin);
            spindle(b,rotate(h,[.068,.81,0]),rotate(h,[.69,.162,0]),.043,gold);
        }
    }else{
        // Twin hourglass cages invert. The paired weights wind out to
        // inscribe the same diamond as the mark on the ground.
        const turn=ax(Z,.117*sin(u)+PI*smooth(.01,.96,ready)),spin=u*.79;
        const local=(x,y,z)=>rotate(turn,[x,y,z]);
        oval(b,O,[1.09,1.13,1.09],shell);
        b.ring([0,0,.396],.496,.065,gold,18,turn);
        jewel(b,[0,0,.493],.549,lit,turn);
        if(!far)for(let i=0;i<12;i++){
            const q=qm(turn,ax(Z,i*PI/6-spin));
            b.box(rotate(q,[0,.464,.482]),[.072,.182,.097],i%3===0?M.glass:M.bone,q);
        }
        jewel(b,[0,0,.706],.156,M.white,turn);
        for(const s of [-1,1]){
            const h=.99+.18*open;
            const cap=local(0,s*h,0);
            drum(b,cap,[1.31,.179,1.31],M.iron,turn);
            drum(b,local(0,s*(h+.103),0),[1.46,.052,1.46],gold,turn);
            spindle(b,cap,local(0,s*.123,0),.95,M.glass,.79,true);
            for(let j=0;j<5;j++){
                const th=j*TAU/5+s*spin;
                spindle(b,local(.57*cos(th),s*h,.57*sin(th)),local(.328*cos(th+.58),0,.328*sin(th+.58)),.057,gold);
            }
            const joint=local(s*(.94+.19*open),0,0);
            for(const l of [-1,1])spindle(b,local(0,l*1.57,0),joint,.089,M.bone);
            const tail=local(s*(1.34+.23*open),0,0);
            spindle(b,joint,tail,.128,M.iron);
            jewel(b,tail,.285,lit,turn);
        }
        if(!far)b.ring([0,0,-.286],1.17,.05,M.gold,24,ax(Y,spin),.64);
    }
    b.at();
    fx.glow(plus(p,rotate(q,Z),.71*k),k*(1.56+ready),a.ally?ICE:BLOODLESS,.54+ready*.35);
}

// Clockwork officiant. Local units are the radius of the suspended chest.
// A single action clock drives the hands, shutters, pendulum and world tell.
function keeperModel(b,fx,a,t){
    const second=a.act===2,move=a.move,now=a.clock,wind=CLOCK_MOVES[move].time;
    const fall=clamp((a.age||0)/1.46),breakup=smooth(.03,.96,fall);
    const charge=clamp(now/wind),draw=smooth(0,.82,charge);
    const intro=move==='wake'?smooth(0,1,charge):1;
    const broken=second?(move==='split'?smooth(.08,.97,charge):1):0;
    const sweep=move==='sweep'?clamp((now-wind)/CLOCK_MOVES.sweep.active):0;
    const striking=move==='fan'||move==='toll'||move==='tide'||move==='sweep';
    const opening=(move==='rest'?sin(PI*charge):0);
    const pulse=sin(t*1.64),swing=sin(t*2.49);
    const yaw=atan2(a.face[0],a.face[2]),q=ax(Y,yaw);
    const k=a.radius*(1-.94*smooth(.48,1,fall)),origin=plus(a.pos,Y,-1.79*fall);
    const bone=M.bone,brass=M.gold,black=M.black,iron=M.iron,fire=M.fire;
    const light=a.flash>0||opening>.22?M.white:fire;
    const shell=a.flash>0?M.pale:iron;
    const power=striking?draw:0;
    b.at(origin,q,k);
    // A tall broken dial surrounds the head and shoulders. Two trains of
    // concentric wheels travel in opposite directions after the split.
    const hub=[0,.439,-.359],rim=1.685+.11*broken+.52*breakup;
    const turn=.064*t+broken*(.88+.176*sin(t*1.24))+breakup*1.76;
    b.ring(hub,rim,.106,black,64,ID,.99,.126,turn);
    b.ring(plus(hub,Z,.083),rim+.054,.027,brass,64,ID,1.012,.041,turn);
    b.ring(plus(hub,Z,.081),rim-.052,.021,second?fire:bone,64,ID,.91,.026,turn);
    b.ring(hub,rim-.202,.035,brass,48,ID,.732,.04,-turn);
    for(let j=0;j<60;j++){
        const major=j%5===0,rot=ax(Z,j*TAU/60+turn);
        const at=(y,z)=>add(hub,rotate(rot,[0,y,z]));
        b.box(at(rim-.133,.056),[major?.048:.019,major?.24:.089,.048],major?bone:brass,rot);
        if(!major)continue;
        const end=at(rim+.157+.13*broken,.101);
        spindle(b,at(rim-.038,.097),end,.128,iron,1,true);
        jewel(b,at(rim,.162),.088,j%3===0?M.white:fire,rot);
        if(j%3===0)jewel(b,end,.13,brass,rot);
    }
    for(const s of [-1,1]){
        const rot=ax(Z,s*(.63+.46*power+1.4*broken+.11*sin(.47*t)));
        const hand=add(hub,rotate(rot,[0,rim+.38,.027]));
        spindle(b,hub,hand,.087,brass,1,true);
        spindle(b,plus(hub,Z,.047),hand,.042,bone,1,true);
    }
    // Seven independently suspended bronze pipes unfold like a pipe organ.
    for(let j=-3;j<=3;j++){
        const rot=ax(Z,j*(.248+.094*broken)+.021*swing);
        const at=r=>add(hub,rotate(rot,[0,r,-.218]));
        const high=rim+.04+(j%2?.39:.68)*intro+.32*broken+.28*breakup;
        spindle(b,at(.31),at(high),.179,black);
        spindle(b,at(high-.073),at(high+.095),.208,brass);
        spindle(b,at(high),at(high+.34),.139,second?fire:bone,1,true);
        spindle(b,plus(at(.772),Z,.099),plus(at(high),Z,.099),.038,brass);
    }
    // Overlapping plated skirt. The lower tips lag the hips in a swing.
    for(let j=-5;j<=5;j++){
        const f=j/5,angle=f*1.58,spread=.69+.11*broken+.49*breakup;
        const belt=[.512*sin(angle),-.461,.376*cos(angle)];
        const hem=[spread*sin(angle)+.06*sin(2*t+j*.45),-1.68+.51*abs(f)+.092*sin(1.63*t+j),
            .426*cos(angle)-.14-.107*cos(t*1.84+j)+breakup*.53];
        const mid=plus(lerp3(belt,hem,.51),Z,.072);
        spindle(b,belt,mid,.295,j%2?black:M.cloth);
        spindle(b,mid,hem,.285,j%2?black:shell,.98,true);
        const edge=plus(belt,Z,.159);
        spindle(b,edge,plus(mid,Z,.15),.028,j%2?brass:bone);
        spindle(b,plus(mid,Z,.15),hem,.028,j%2?brass:bone);
        if(!(j%2))jewel(b,hem,.087,second?fire:brass);
    }
    // Torso and central escapement. Fold back both cheeks of the shell
    // during recovery so the vulnerable white iris can be seen from afar.
    oval(b,[0,.035,-.073],[1.384,1.589,1.044],black);
    for(const s of [-1,1]){
        const rib=[s*(.57+.19*opening+.097*power),.243,.317];
        const hip=[s*.344,-.712,.309];
        spindle(b,rib,hip,.333,bone,1,true);
        for(let j=0;j<4;j++){
            const leaf=[s*(.233+j*.081+.108*opening),-.697+j*.107,.463];
            spindle(b,leaf,plus(rib,Y,-.104*j),.163,j%2?iron:brass,.96,true);
        }
    }
    const core=[0,.025,.506];
    drum(b,core,[1.21,.27,1.21],brass,SQ);
    drum(b,plus(core,Z,.116),[1.074,.24,1.074],black,SQ);
    b.ring(plus(core,Z,.225),.501,.044,bone,32,ID,.86,.063,t*.4);
    b.ring(plus(core,Z,.25),.382+.034*power,.037,brass,18,ID,.59,.044,-.79*t);
    oval(b,plus(core,Z,.21),[.694,.694,.244],black);
    for(let j=0;j<8;j++){
        const r=ax(Z,PI*j/4+t*.48+opening*.58);
        const pos=add(core,rotate(r,[0,.218+.173*opening+.054*power,.271]));
        spindle(b,pos,add(pos,rotate(r,[.089,.183,0])),.092,shell,1,true);
    }
    const iris=plus(core,Z,.323);
    oval(b,iris,[.266+.198*opening+.092*power,.462+.141*opening,.181],light);
    oval(b,plus(iris,Z,.067),[.064,.352,.066],black);
    jewel(b,plus(iris,Z,.126),.107,M.white,D45);
    // A two-piece porcelain mask above the moving eye and a fan of horns.
    const head=[0,.938-.21*(1-intro)-.127*opening+.072*pulse,.186+.08*opening];
    const split=.025+.108*broken+.062*power+.98*breakup;
    oval(b,head,[.691,.941,.638],black);
    for(const s of [-1,1]){
        const cheek=add(head,[s*(.131+split),.06,.204]);
        const chin=add(head,[s*(.019+split),-.461,.362]);
        const crown=add(head,[s*(.294+split),.389,.15]);
        oval(b,cheek,[.317,.671,.289],bone,ax(Z,-s*.158));
        spindle(b,cheek,chin,.285,bone,1,true);
        spindle(b,plus(cheek,Z,.146),plus(chin,Z,.021),.045,brass,.82,true);
        spindle(b,crown,cheek,.257,brass,1,true);
        const horn=add(crown,[s*.291,.488+.152*broken,-.13]);
        spindle(b,cheek,horn,.227,iron,1,true);
        spindle(b,plus(cheek,Z,.172),horn,.058,brass,.96,true);
        spindle(b,add(head,[s*.018,.019,.374]),add(cheek,[s*.178,.107,.134]),.062,black,1,true);
        jewel(b,add(cheek,[s*.067,.06,.171]),.083,fire,D45);
    }
    spindle(b,add(head,[0,.537,.274]),add(head,[0,-.271,.38]),.079+.129*broken,fire,1,true);
    jewel(b,add(head,[0,.394,.319]),.151,brass,D45);
    // Two-link IK keeps both forearms attached while they trace four
    // different gestures. The pole biases the elbow down and outwards.
    for(const s of [-1,1]){
        const shoulder=[s*.75,.399,-.045];
        let wrist=[s*(1.193+.087*swing),-.531+.092*pulse,.69];
        if(move==='wake')wrist=lerp3([s*.254,.139,1.03],wrist,intro);
        if(move==='rest'){
            // Carry the last pose through the strike, then let the arms
            // hang open before they settle at the next starting position.
            let end=wrist;
            if(a.previous==='toll')end=[s*.435,1.586,.744];
            if(a.previous==='fan')end=[s*1.957,.833,.572];
            if(a.previous==='sweep')end=s===a.side?[-s*.10,-.49,1.04]:[s*1.16,1.028,.38];
            if(a.previous==='tide')end=[s*1.49,-.725,.556];
            const drop=[s*1.578,-.641-.21*opening,.79];
            wrist=lerp3(lerp3(end,drop,smooth(0,a.previous==='toll'?.19:.36,charge)),wrist,smooth(.37,1,charge));
        }
        if(move==='split')wrist=[s*(.32+1.51*broken),.116+.83*broken,1-.53*broken];
        if(move==='fan')wrist=lerp3(wrist,[s*1.957,.833, .572],draw);
        if(move==='toll')wrist=lerp3(wrist,[s*.435,1.586,.744],draw);
        if(move==='tide'){
            const beat=now-wind;
            const lift=1-smooth(-.13,.08,beat)+smooth(.43,1.18,beat)-smooth(1.23,1.44,beat);
            wrist=lerp3(wrist,[s*1.49,mix(-.725,.92,lift),.556],draw);
        }
        if(move==='sweep'){
            const leading=s===a.side;
            wrist=lerp3(wrist,leading?[s*(1.49-1.59*sweep),-.49,1.04]:[s*1.16,1.028,.38],draw);
        }
        wrist=plus(wrist,Y,-.4*fall);
        const axis=norm(sub(wrist,shoulder)),length=min(1.68,dist(wrist,shoulder));
        wrist=plus(shoulder,axis,length);
        const pole=[s,-1,-.53],bend=norm(plus(pole,axis,-dot(axis,pole)));
        const elbow=plus(lerp3(shoulder,wrist,.5),bend,sqrt(.86**2-(length*.5)**2));
        const fore=norm(sub(wrist,elbow)),crossQ=alignY(fore);
        oval(b,shoulder,[.606,.583,.604],brass);
        const guard=add(shoulder,[s*.15,.205,0]);
        spindle(b,guard,plus(guard,X,s*.548),.339,bone,.97,true);
        spindle(b,plus(guard,Z,.176),add(guard,[s*.69,.075,0]),.073,brass,1,true);
        spindle(b,shoulder,elbow,.309,shell);
        for(const z of [-.155,.155])spindle(b,plus(shoulder,Z,z),plus(elbow,Z,z),.07,brass);
        oval(b,elbow,[.324,.324,.324],black);
        drum(b,plus(elbow,Z,.103),[.247,.179,.247],brass,SQ);
        jewel(b,plus(elbow,Z,.205),.112,light,D45);
        spindle(b,elbow,wrist,.281,black);
        spindle(b,lerp3(elbow,wrist,.19),plus(wrist,fore,.079),.433,bone,.95,true);
        for(let j=0;j<4;j++){
            const width=j===0?.45:.302;
            drum(b,lerp3(elbow,wrist,[.17,.703,.785,.865][j]),[width,.049,width],j===2?iron:brass,crossQ);
        }
        const aim=move==='toll'?[s*.1,.93,.32]:move==='sweep'||move==='tide'?[s*.23,-.95,.32]:[s*.54,.706,.343];
        const hand=norm(lerp3(fore,aim,.38+.57*power));
        const across=norm(cross(hand,Z)),palm=plus(wrist,hand,.158);
        oval(b,palm,[.296,.397,.194],iron,alignY(hand));
        jewel(b,plus(palm,Z,.117),.162,power>.7?light:brass,D45);
        for(let j=-2;j<=2;j++){
            const finger=norm(plus(hand,across,(.094+.105*power)*j));
            const start=plus(plus(palm,hand,.1),across,j*.057);
            const joint=plus(start,finger,.195-.024*abs(j));
            const tip=plus(plus(joint,finger,.142-.021*abs(j)),Z,.093-.086*power);
            spindle(b,start,joint,.059,bone);spindle(b,joint,tip,.057,brass,.95,true);
        }
        if(power>.08)fx.glow(add(origin,rotate(q,mul(plus(palm,Z,.17),k))),1.85,SHINE,power*.66);
    }
    const pin=[0,-.617,.526],bob=add(pin,[.244*swing,-.867+.09*abs(swing),.07]);
    spindle(b,pin,bob,.046,brass);b.ring(bob,.164,.047,brass,14);
    jewel(b,bob,.213,light,D45);
    b.at();
    fx.glow(add(origin,rotate(q,mul(plus(iris,Z,.094),k))),k*(1.24+opening),opening>.22?ICE:BLOODLESS,.81);
    if(fall>0)fx.glow(origin,13*sin(fall*PI),SHINE,.79);
}

function groundTell(b,fx,m,progress,t){
    const {p,radius:r}=m;
    b.ring(p,r,.076,M.fire,40,SQ,.93,.049);
    b.ring(p,r*max(.035,1-progress),.043,M.white,32,SQ,.76,.041,-t*.88);
    b.ring(p,r*.53,.042,M.fire,4,SQ,.97,.038,t*.81);
    for(let j=0;j<8;j++){
        const h=j*PI/4,foot=add(p,[r*cos(h),0,r*sin(h)]);
        const tip=plus(foot,Y,1.62+.96*progress);
        b.beam(foot,tip,.029,M.fire);jewel(b,tip,.122,M.white);
        b.beam(plus(tip,Y,-.26),plus(tip,Y,-.07),.065,M.fire);
        fx.glow(foot,.91,BLOODLESS,.6);
    }
    const bell=plus(p,Y,5.68-progress*3.68);
    b.beam(p,bell,.039,M.fire);jewel(b,bell,.62,M.fire,qxyz(0,t,PI/4));
    fx.glow(bell,1.91,BLOODLESS,.82);
}
function clockTell(g,a,t,slime=false){
    const b=g.world,fx=g.sparks,move=a.move,spec=CLOCK_MOVES[move];
    const active=a.clock-spec.time,f=clamp(a.clock/spec.time);
    if(a.marks)for(const m of a.marks)groundTell(b,fx,m,f,t);
    if(move==='fan'){
        const d=norm(sub(a.target,a.pos)),side=cross(flatDir(d),Y),n=a.act===2?5:3;
        for(let j=-n;j<=n;j++){
            const v=norm(plus(d,side,j*.16)),orb=plus(a.pos,v,a.radius*((slime?2.32:1.1)+f*.28));
            b.beam(orb,plus(orb,v,1.93+f),.022,M.fire);
            jewel(b,orb,.187+.216*f,M.fire,D45);fx.glow(orb,.83,BLOODLESS,.82);
        }
    }else if(move==='sweep'){
        b.beam(a.pos,a.pivot,.067,M.gold);jewel(b,a.pivot,.593,M.fire,D45);
        if(active<0){
            let prev;
            for(let j=0;j<=16;j++){
                const beam=pendulumRay(a,j/16);
                const tip=plus(beam.p,beam.dir,min(beam.length,dist(a.pivot,a.target)+1.74));
                if(j%4===0)b.beam(a.pivot,tip,j===0?.083:.024,M.fire);
                if(prev)b.beam(prev,tip,.052,M.fire);
                prev=tip;
            }
            const arm=pendulumRay(a,0),spot=plus(arm.p,arm.dir,arm.length*f);
            b.beam(arm.p,spot,.047,M.white);fx.glow(spot,1.47,SHINE,.88);
        }else if(a.beam){
            const {p,dir,length,end}=a.beam;
            b.beam(p,end,.257,M.fire);b.beam(plus(p,Y,.12),plus(end,Y,.12),.043,M.white);
            for(let i=0;i<length;i+=1.46)fx.glow(plus(p,dir,i),1.53,BLOODLESS,.69);
            fx.glow(end,3.5,BLOODLESS,.93);
        }
    }else if(move==='tide'){
        for(let i=0;i<2;i++){
            const r=active<0?1.1+(1-f)*3.61+i*.64:waveRadius(active,i);
            if(r<=.01)continue;
            b.ring(a.pivot,r,active<0?.063:.36,M.fire,64,SQ,1.01,active<0?.057:.38);
            b.ring(plus(a.pivot,Y,.212),r,.057,M.white,64,SQ,.97,.059);
            for(let j=0;j<32;j++){
                const h=j*TAU/32;
                fx.glow(add(a.pivot,[cos(h)*r,0,sin(h)*r]),1.52,BLOODLESS,.57);
            }
        }
    }
}
function clockLights(g,a){
    const lamp=plus(plus(a.pos,a.face,4.27),Y,1.25);
    for(const s of [-1,1]){
        const {dial}=keeperWing(a,s);
        const c=plus(a.pos,rotate(ax(Y,atan2(a.face[0],a.face[2])),dial),a.radius);
        const light=plus(plus(c,a.face,4.31),Y,1.21);
        g.light(light,a.act===2?[1.47,.741,.362]:[1.04,.914,.781],10.1);
        g.sparks.glow(plus(c,a.face,1.09),2.53,a.act===2?BLOODLESS:SHINE,.6);
    }
    g.light(lamp,a.move==='rest'?ICE:a.act===2?[1.57,.412,.197]:[1.12,.811,.528],8.4);
    if(a.move==='toll')g.light(plus(a.marks[0].p,Y,1.52),[1.17,.183,.07],5);
}
function drawFoe(g,a,eye,t,far,form=CITY_FORM){
    const slime=form===GEL_FORM;
    const b=g.world,fx=g.sparks;
    if(slime)queueGel(g,a,eye,t,far);
    else if(form===REEF_FORM)queuePelagic(g,a,eye,t,far);
    else{
        drawDistrict(b,a,eye,t,far);
        if(a.kind===KEEPER)keeperModel(g.props,fx,a,t);
        else if(a.kind>=SHUTTLE)lesserMachine(g.props,fx,a,eye,t,far);
        else sentinel(g.props,fx,a,a.target||a.seen||eye,t,far,eye);
    }
    if(a.kind===KEEPER){clockTell(g,a,t,slime);return}
    if(a.charge<=0){
        if(!far&&dist(eye,a.pos)<34){
            if(slime){
                const pool=plus(a.pos,Y,-a.radius*.69);
                g.light(pool,gelColors[a.kind].subarray(6),a.radius*3.61);
            }else{
                const fill=plus(plus(a.pos,norm(sub(eye,a.pos)),a.radius*2.18),Y,a.radius*.83);
                const col=a.kind===LANTERN?[.383,.778,.923]:a.kind===SCRIBE?[.694,.492,.921]:[.91,.765,.594];
                g.light(fill,col,a.radius*4.92);
            }
        }
        return;
    }
    const v=norm(sub(a.target,a.pos));
    const progress=clamp(1-a.charge/ENEMIES[a.kind].wind);
    if(a.marks)groundTell(b,fx,a.marks[0],progress,t);
    else if(a.kind===SHUTTLE){
        const width=cross(flatDir(v),Y),end=plus(a.target,v,1.42);
        for(const s of [-1,1]){
            const offset=mul(width,s*.83);
            b.beam(add(a.pos,offset),add(end,offset),.037,M.fire);
        }
        b.beam(a.pos,lerp3(a.pos,end,progress),.054,M.white);
    }else b.beam(plus(a.pos,v,a.radius*.75),a.target,a.ally?.044:.018,a.ally?M.mint:M.fire);
    g.light(a.pos,a.ally?ICE:BLOODLESS,6);
}
