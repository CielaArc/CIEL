// The renderer instances the same rounded mesh for cloth, porcelain and metal.
// Negative tone chooses a profile in object.vert. Its magnitude modulo 2 is
// the surface brightness: 0 sphere, 1 turned cylinder, 2 taper towards local +Y.
const SQ=ax(X,-PI*.5),D45=ax(Z,PI*.25);
function oval(b,p,d,m,q=ID,t=1){b.box(p,d,m,q,-t)}
function drum(b,p,d,m,q=ID,t=1){b.box(p,d,m,q,-2-t)}
function taper(b,p,d,m,q=ID,t=1){b.box(p,d,m,q,-4-t)}
function spindle(b,start,end,w,m,t=1,point=false){
    const v=sub(end,start),l=len(v);
    if(l<.00001)return;
    b.box(lerp3(start,end,.5),[w,l,w],m,alignY(mul(v,1/l)),-(point?4:2)-t);
}
function jewel(b,p,s,m,q=ID,k=1){
    b.box(p,[s*.69,s*.69,s*.69],m,qm(q,qxyz(.615,PI*.25,.03)),k);
}

// A curved rail used for broken halos, petals and the eyelines on masks.
// Endpoints are shared to avoid cracks between sections when an object turns.
function arcRail(b,p,rx,ry,start,end,w,m,n=12,q=ID,t=1){
    let last;
    for(let i=0;i<=n;i++){
        const a=mix(start,end,i/n);
        const next=add(p,rotate(q,[rx*cos(a),ry*sin(a),0]));
        if(i)b.beam(last,next,w,m,w,t);
        last=next;
    }
}
function device(b,id,p,q,k,t,low=false){
    const r=relic(id),e=r.tone.m,v=r.tier;
    const gold=M.gold,bone=M.bone,ink=M.black,metal=v===1?bone:gold;
    const pulse=sin(2.2*t),spin=t*(.83+r.type*.033);
    const pin=(a,z,w,m,f=1)=>spindle(b,a,z,w,m,f,true);
    const orb=(pos,d,m,f=1)=>oval(b,pos,[d,d,d],m,ID,f);
    const disc=(pos,r,h,m,f=1)=>drum(b,pos,[r*2,h,r*2],m,SQ,f);
    const rim=(pos,rad,w,m,Q=ID,n=26,gap=1.018,depth=w,turn=0)=>
        b.ring(pos,rad,w,m,low?min(n,12):n,Q,gap,depth,turn);
    const rail=(p,x,y,a,z,w,m,Q=ID,n=11)=>arcRail(b,p,x,y,a,z,w,m,low?max(4,n>>1):n,Q);
    const gem=(pos,d,m=e,f=.76)=>jewel(b,pos,d,m,ax(Y,spin),f);
    b.at(p,q,k);
    if(r.type===0){
        // Ember, rime and the ferryman: a thurible, a crystalline spine and
        // a black slip of a boat. Each one has a different negative space.
        const sway=.24*sin(spin);
        if(v===0){
            const frame=qxyz(.21,sway,.086);
            rim(O,.246,.021,gold,frame,32,1.012,.031);
            if(!low)rim(O,.203,.009,bone,qxyz(.6*sin(spin),.24,.1),28,.76);
            for(const s of [-1,1]){
                const root=[0,s*.217,0],mid=[0,s*.358,0];
                pin(root,mid,.142,ink);
                drum(b,root,[.156,.028,.156],gold);
                drum(b,[0,s*.246,0],[.104,.011,.104],bone);
                pin(mid,[0,s*.482,0],.052,gold);
                if(!low)for(const j of [-1,1]){
                    const foot=[j*.102,s*.119,0];
                    b.beam(root,foot,.021,gold);
                    pin(foot,[j*.139,s*.009,0],.025,metal);
                }
            }
            for(let i=0;i<(low?4:12);i++){
                const phase=i*TAU/(low?4:12),h=qm(frame,ax(Z,phase));
                const pos=rotate(h,[0,.249,0]);
                b.box(pos,[.021,i%3===0?.084:.042,.035],i%3===0?bone:M.iron,h);
            }
            spindle(b,[0,-.38,0],[0,.368,0],.024,gold);
            spindle(b,[0,-.151,.029],[0,.145,.029],.012,e,.62);
            disc([0,0,.021],.115,.052,ink);
            disc([0,0,.053],.101,.021,gold);
            disc([0,0,.068],.083,.017,M.rune);
            gem([0,0,.104],.099);
            orb([0,.472,0],.034,e);
        }else if(v===1){
            spindle(b,[0,-.447,0],[0,.457,0],.043,e,.53);
            for(let i=0;i<9;i++){
                const a=i*.81+spin*.46,y=(i-4)*.083;
                const axis=[sin(a),0,cos(a)],rad=.148+.105*sin((i+1)*PI*.1);
                const root=[0,y,0],node=plus(root,axis,rad*.56);
                spindle(b,root,node,.064,M.iron);
                pin(node,plus(plus(root,axis,rad),Y,.107),.084,bone);
                if(!low)orb(node,.043,e,.65);
            }
            for(const s of [-1,1])pin([0,s*.27,0],[0,s*.508,0],.111,gold);
            if(!low)rim(O,.322,.012,bone,qxyz(.98,.38,-.38),24,.69);
        }else{
            for(const s of [-1,1]){
                const base=[0,-.376,0],mid=[s*.158,.047,0],tip=[s*(.276+sway*.071),.397,0];
                pin(mid,base,.145,ink);
                pin(mid,tip,.131,ink);
                spindle(b,base,[s*.116,.036,.039],.017,gold);
                pin([s*.116,.036,.039],tip,.026,bone);
                if(!low)rail([0,-.016,0],.287,.236,s<0?.55*PI:-.45*PI,s<0?1.41*PI:.45*PI,.014,gold);
            }
            b.box([0,-.379,0],[.121,.121,.11],gold,D45);
            pin([0,-.32,0],[0,.383,0],.043,e,.65);
            oval(b,[0,.053,0],[.211,.338,.146],M.iron);
            oval(b,[0,.053,.056],[.121,.228,.091],e,ID,.62);
            gem([0,.348,0],.056,bone);
        }
    }else if(r.type===1){
        rim(O,.31,.046,ink,ID,32,1.02,.076);
        rim(O,.328,.015,metal,ID,32);
        if(v===0){
            const slant=qxyz(.812+.12*sin(spin),.28,.515);
            rim(O,.408,.018,gold,slant,32);
            if(!low)rim(O,.255,.012,bone,ax(Y,.55*sin(spin)),22,.84);
            for(let j=0;j<5;j++){
                const rot=qm(slant,ax(Z,spin*.38+TAU*j/5));
                orb(rotate(rot,[0,.408,0]),j===0?.113:.039,j===0?bone:gold);
            }
            for(let j=0;j<3;j++){
                const rot=ax(Z,spin*.4+j*TAU/3);
                pin(rotate(rot,[0,.316,0]),rotate(rot,[.11,.06,0]),.059,gold);
            }
            orb(O,.226,M.iron);gem([0,0,.1],.132);
        }else if(v===1){
            for(let i=0;i<3;i++){
                const h=ax(Z,spin*.36+TAU*i/3),a=rotate(h,[.04,.205,0]);
                rail(a,.217,.242,-.18,PI*1.14,.047,bone,h);
                pin(rotate(h,[-.136,.087,0]),O,.087,gold);
                orb(rotate(h,[.254,.135,0]),.055,e,.67);
            }
            gem(O,.139);
        }else{
            for(let j=0;j<8;j++){
                const rot=ax(Z,spin*.29+j*PI*.25),rad=j%2?.376:.471;
                pin(rotate(rot,[0,.19,0]),rotate(rot,[0,rad,0]),.108,ink);
                if(!low)pin(rotate(rot,[0,.189,.054]),rotate(rot,[0,rad,.019]),.021,gold);
            }
            rim(O,.183,.021,e,ID,24,1.01,.024,spin*.31);
            disc(O,.152,.084,ink);
            if(!low)rim([0,0,.049],.079,.014,gold,ID,12);
            orb([0,0,.06],.058,bone);
        }
    }else if(r.type===2){
        // Reliquaries. The lids, corner piers and interior light are separate
        // so their profiles and cut-outs remain readable while turning.
        const open=.045+.021*pulse;
        if(v===0){
            const turn=ax(Y,.2*sin(spin));
            b.box(O,[.452,.378,.392],M.engrave,turn);
            for(const s of [-1,1]){
                b.box([0,s*(.18+open),0],[.487,.051,.409],gold,turn);
                b.box([0,s*(.216+open),0],[.362,.051,.29],ink,turn);
                for(const z of [-1,1]){
                    const a=rotate(turn,[s*.223,0,z*.183]);
                    drum(b,a,[.052,.448,.052],gold);
                    pin(plus(a,Y,.212),plus(a,Y,.346),.075,bone);
                }
            }
            const front=rotate(turn,[0,0,.236]);
            disc(front,.147,.052,gold);disc(plus(front,Z,.038),.124,.036,ink);
            for(let i=0;i<10;i++){
                const h=ax(Z,TAU*i/10+spin*.25),base=plus(front,Z,.077);
                pin(add(base,rotate(h,[0,.066,0])),add(base,rotate(h,[0,i%2?.139:.202,0])),.042,bone);
            }
            gem(plus(front,Z,.096),.122);
        }else if(v===1){
            for(const s of [-1,1]){
                drum(b,[0,s*(.201+open),0],[.543,.065,.543],bone);
                drum(b,[0,s*(.158+open),0],[.516,.021,.516],gold);
                pin([0,s*.248,0],[0,s*.393,0],.352,M.iron);
            }
            for(let i=0;i<6;i++){
                const u=rotate(ax(Y,spin*.39+i*PI/3),[0,0,.234]);
                spindle(b,plus(u,Y,-.242),plus(u,Y,.242),.031,bone);
                if(!low)gem(u,.062,gold);
            }
            rim(O,.307,.012,gold,ax(X,PI*.5+.265),24,.77);
            oval(b,O,[.215,.305,.215],e,ID,.63);
        }else{
            b.box(O,[.313,.442,.31],ink,D45);
            b.box([0,0,.161],[.26,.264,.039],M.engrave,D45);
            b.box([0,0,.196],[.163,.163,.041],gold,D45);
            gem([0,0,.246],.135);
            for(const s of [-1,1]){
                for(let j=0;j<4;j++){
                    const a=[s*(.163+j*.061),.031+.042*j,0],y=.34+.021*pulse;
                    pin(a,[s*(.189+.093*j),y-.018*j,0],.095,ink);
                    pin(a,[s*(.131+j*.067),-.269+.051*j,0],.086,M.iron);
                    if(!low)spindle(b,plus(a,Z,.043),[s*(.189+.093*j),y-.018*j,.016],.012,gold);
                }
                pin([s*.109,-.15,0],[s*.052,-.402,0],.057,bone);
            }
        }
    }else if(r.type===3){
        if(v===0){
            rim(O,.284,.062,M.iron,ID,36,1.02,.081);
            rim(O,.317,.018,gold,ID,36);
            for(let i=0;i<16;i++){
                const h=ax(Z,i*PI/8+spin*.274);
                pin(rotate(h,[0,.28,0]),rotate(h,[0,i%2?.39:.479,0]),i%2?.039:.076,i%2?bone:gold);
            }
            if(!low)rim(O,.205,.019,bone,ax(X,.184+sin(t)*.48));
            spindle(b,[-.264,-.026,0],[.264,.026,0],.021,gold);
            pin([0,-.235,0],[0,.24,0],.046,e,.67);
            orb(O,.148,gold);orb([0,0,.066],.092,e,.73);
        }else if(v===1){
            for(const s of [-1,1]){
                const mid=[0,s*.192,0],q=ax(Z,s<0?PI:0);
                rail(mid,.258,.205,-.75,PI*1.32,.039,bone,q,17);
                if(!low)rail(mid,.217,.164,-.61,PI*1.069,.014,gold,q,16);
                const ang=spin*.63;
                orb(add(mid,[.197*cos(ang)*s,.143*sin(ang)*s,0]),.071,e,.65);
                pin([s*.246,0,0],[s*.398,s*.17,0],.051,gold);
            }
            b.box(O,[.155,.155,.076],M.rune,D45);
            gem([0,0,.05],.091);
        }else{
            const offset=.068+.048*sin(t*.8);
            disc(O,.295,.094,M.iron);
            disc([0,0,.056],.268,.025,e,.56);
            disc([offset,0,.087],.286,.049,ink);
            rim(O,.344,.021,gold);
            for(let j=0;j<7;j++){
                const x=(j-3)*.087,h=.396-.112*abs(j-3);
                pin([x,-.157,-.043],[x,-h-.043,-.043],.042,gold);
            }
            if(!low)rim([0,0,.117],.172,.013,gold,ax(Y,.77*sin(spin)),18,.79);
            gem([0,0,.14],.084,bone);
        }
    }else if(r.type===4){
        if(v===1){
            for(let i=-2;i<=2;i++){
                const x=i*.114,y=.091-.063*abs(i),len=.411-.079*abs(i);
                const pivot=[x,y,.044*cos(i*2)];
                pin(pivot,[x*.71,y+len*.85,0],.124,bone);
                pin(pivot,[x*1.43,y-len*1.31,0],.132,i%2?M.iron:gold);
                if(!low)pin(plus(pivot,Z,.057),[x*1.39,y-len,.033],.019,e,.65);
            }
            rim(O,.327,.019,gold,qxyz(1.22,.2,.19));
            gem([0,.025,.105],.101);
        }else{
            const w=v===0?.23:.173;
            b.box(O,[w,.599,.146],ink);
            b.box([0,0,.075],[w*.84,.518,.018],M.engrave);
            for(const s of [-1,1]){
                const x=s*(w*.5+.025);
                drum(b,[x,0,0],[.034,.628,.161],gold);
                b.box([0,-.327,0],[w+.14,.068,.193],M.iron);
                if(v===0){
                    b.box([0,s*.284,0],[.361,.038,.181],gold);
                    const pos=[s*.236,-.051+.036*sin(spin+s),0];
                    pin(pos,plus(pos,Y,.28),.068,gold);
                    pin(pos,plus(pos,Y,-.18),.061,ink);
                    gem(plus(pos,Y,.28),.041);
                }else{
                    b.box([s*.184,-.053,0],[.068,.513,.102],M.iron);
                    pin([s*.184,.199,0],[s*.184,.334,0],.073,bone);
                    b.beam([s*.184,.148,0],[0,.371,0],.033,gold);
                    pin([s*.17,-.331,0],[s*.127,-.432,0],.073,gold);
                }
            }
            if(v===0){
                b.box([0,.338,0],[.156,.156,.105],M.iron,D45);
                gem([0,.334,.067],.079);
                rim([0,pulse*.155,0],.307,.012,gold,ax(X,PI*.5+.29),24,.81);
            }else{
                disc([0,.271,0],.113,.148,ink);
                if(!low)rail([0,.206,.079],.136,.185,.021,PI-.021,.018,gold,ID,16);
                b.box([0,-.289,.091],[.237,.027,.029],gold);
            }
            spindle(b,[0,-.199,.104],[0,.187,.104],.012,e,.69);
            b.box([0,.075,.114],[.123,.123,.037],gold,D45);
            b.box([0,.075,.136],[.098,.098,.038],ink,D45);
            gem([0,.075,.171],.076);
        }
    }else if(r.type===5){
        const count=[7,6,5][v],bloom=.056*sin(spin*1.31);
        for(let i=0;i<count;i++){
            const h=ax(Y,i*TAU/count+spin*.28),twist=.093*sin(spin+i);
            const start=[0,-.221,0],knee=rotate(h,[.056,-.039,.218]);
            const tip=rotate(h,[v===2?.183:.081,(v===1?.153:.269)+twist,(v===2?.267:.326)+bloom]);
            const mid=lerp3(knee,tip,.214);
            const petal=v===2?ink:v===1||i%2?bone:gold;
            pin(knee,start,.108,petal);
            pin(knee,tip,v===2?.164:.126,petal);
            if(!low){
                const edge=rotate(h,[0,0,.066]);
                pin(add(knee,edge),tip,.024,v===1?gold:bone);
                gem(plus(mid,edge,.91),.038,e,.72);
            }
            if(v===1||v===2){
                const bloom=rotate(h,[.087,.358+twist*.36,.176]);
                const node=rotate(h,[.087,.017,.122]);
                pin(node,bloom,.084,v===2?gold:bone);
            }
        }
        oval(b,[0,.089,0],[.142,.222,.142],e,ID,.72);
        drum(b,[0,-.195,0],[.212,.055,.212],gold);
        pin([0,-.218,0],[0,-.436,0],.109,ink);
        gem([0,-.391,0],.057,gold);
    }else if(r.type===6){
        const gap=v===2?.27:0;
        for(const s of [-1,1]){
            const n=low?5:10;
            const start=v===2?[.136,.036*s,0]:[.162,0,0];
            let prev=start;
            for(let j=1;j<=n;j++){
                const a=j/n*(1.47-gap)+gap,f=j/n;
                const cur=[.45*cos(a)-.284,.447*sin(a)*s,0];
                spindle(b,prev,cur,.103-.077*f,v===1?bone:ink);
                prev=cur;
            }
            rail([-.279,0,.031],.452,.444,s*gap,s*1.465,.019,gold);
            if(v===2)pin([-.189,s*.407,0],[-.297,s*.483,0],.056,bone);
            if(v===0)pin([-.071,0,0],[-.211,.397*s,0],.021,gold);
        }
        if(v===1){
            for(let i=0;i<4;i++){
                const x=.08-i*.072,y=-.14-i*.067;
                spindle(b,[x,-y-.027,0],[x,y,0],.013,gold);
                pin([x,.052,0],[x,y+.036,0],.038,bone);
            }
            gem([-.129,.052,.041],.117);
        }else{
            if(v===0)disc([-.104,0,0],.135,.072,gold);
            else rim([-.079,0,0],.174,.019,bone,ax(Y,.5*sin(t)));
            gem([-.096,0,.061],.129);
            pin([.131,0,0],[.349,0,0],.051,gold);
        }
    }else{
        // Cast bell, pierced ice chime, tall belfry with pendants.
        const w=[.514,.422,.352][v],height=[.289,.213,.337][v];
        const shoulder=[0,height*.68,0],base=[0,-.144,0];
        if(v!==1){
            drum(b,[0,.018,0],[w*.73,height+.092,w*.73],ink);
            oval(b,shoulder,[w*.748,.222,w*.748],M.iron);
        }
        for(let i=0;i<(v===1?6:8);i++){
            const q=ax(Y,TAU*i/(v===1?6:8)+spin*.18);
            const a=rotate(q,[0,-.17,w*.456]),d=rotate(q,[0,height*.64,w*.31]);
            spindle(b,a,d,v===1?.054:.021,metal);
            if(v===1)pin(d,shoulder,.068,bone);
            else if(v===2&&i%2){
                const tip=plus(a,Y,-.173);
                spindle(b,a,tip,.011,gold);
                orb(tip,.052,bone);
            }
        }
        for(let j=0;j<3;j++){
            const d=w*(.856+j*.12);
            drum(b,plus(base,Y,-.034*j),[d,.043,d],j===1?M.iron:metal);
        }
        drum(b,shoulder,[w*.737,.042,w*.737],gold);
        rim([0,height*.67+.119,0],.084,.026,metal,ID,18);
        const chime=[.065*sin(2.7*t),-.282,0];
        spindle(b,base,chime,.025,gold);orb(chime,.105,e,.81);
        if(v===1)pin(chime,[0,-.454,0],.052,bone);
        if(!low)rim([0,.011,0],w*.624,.013,metal,ax(X,1.13+.18*pulse),24,.83);
        if(v===2)rim([0,.088,0],.291,.025,gold,ax(Y,.37*sin(t)),27);
    }
    b.at();
}

// Small bronze and porcelain structures carried inside the wandering gels.
// The visible city and its reflection never receive these fragments directly.
// Build the fixed and moving pieces once in their own local coordinates.
const relicBeds=[];
function lostRelief(kind){
    const fixed=new Batch(96),rotor=new Batch(40),gold=M.gold,ivory=M.bone,steel=M.steel,ink=M.black;
    const brace=(a,b,w,m=gold)=>fixed.beam(a,b,w,m,w*.73);
    const axle=(z,r,h,m)=>drum(fixed,[0,0,z],[r*2,h,r*2],m,SQ);
    const pin=(pt,r,mat=ivory)=>oval(fixed,pt,[r,r,r],mat);
    if(kind===0){
        // A plumb bob hung in the remains of an arch.
        arcRail(fixed,[0,.08,0],.57,.62,-.32,PI+.42,.087,steel,19);
        arcRail(fixed,[0,.08,.06],.47,.51,-.11,PI+.16,.029,gold,17);
        for(const s of [-1,1]){
            for(let j=0;j<3;j++){
                const x=s*(.44+.107*j),h=.55-.098*j*s;
                fixed.box([x,.04-h*.5,-.02],[.061,h,.19],j===1?ivory:steel);
            }
            fixed.box([.55*s,.09,0],[.33,.072,.29],gold);
            brace([0,.81,0],[.62*s,.113,0],.043);
        }
        spindle(rotor,[0,.72,0],[0,-.22,0],.026,gold);
        taper(rotor,[0,-.39,0],[.292,.51,.292],ivory,ax(X,PI));
        drum(rotor,[0,-.248,0],[.286,.093,.286],gold);
        jewel(rotor,[0,-.618,0],.13,M.mint);
    }else if(kind===1){
        // A hanging bridge with two interrupted central spans.
        for(const s of [-1,1]){
            for(const z of [-.136,.136]){
                brace([.08*s,-.27,z],[1.46*s,-.168,z],.093,steel);
                brace([.83*s,-.424,z],[.81*s,.574,z],.085,ivory);
                brace([.056*s,-.212,z],[.815*s,.489,z],.04);
                brace([.815*s,.489,z],[1.38*s,-.144,z],.043);
            }
            for(let k=1;k<9;k++){
                const x=k*.142,y=.49-abs(x-.82)*.96;
                brace([x*s,-.23,0],[x*s,y,0],.028,ivory);
            }
            pin([.813*s,.56,0],.136);
        }
        rotor.ring(O,.276,.043,gold,16,ax(X,.33),.813,.075);
    }else if(kind===2){
        // Two matched halves of the same broken seal.
        fixed.ring(O,.626,.09,steel,6,D45,1.037,.267);
        fixed.ring(O,.598,.032,ivory,6,D45,.85,.301);
        for(let k=0;k<6;k++){
            const q=ax(Z,k*PI/3+.791);
            fixed.box(rotate(q,[0,.45,.024]),[.07,.32,.084],gold,q);
            pin(rotate(q,[0,.29,.078]),.131,gold);
        }
        rotor.ring(O,.34,.052,ivory,4,ID,1.034,.104);
        jewel(rotor,O,.396,M.halo);
    }else if(kind===3){
        // A concrete section, cut to expose the hollow stair core.
        for(let i=-3;i<=3;i++){
            const h=[3,5,6,3,5,4,2][i+3];
            for(let j=0;j<h;j++)if(!(j%3===1&&abs(i)%3===1)){
                const m=(i+j)%3===0?gold:ivory;
                fixed.box([i*.211,j*.196-.485,.063*cos(i*2)],[.179,.153,.293],m);
            }
            fixed.box([i*.211-.101,h*.098-.57,.142],[.03,.196*h,.053],steel);
        }
        for(let i=-1;i<=1;i++)fixed.box([.283*i,-.73,.011],[.17,.32,.196],steel);
        rotor.ring(O,.89,.036,gold,26,ax(X,1.07),.943,.096);
    }else if(kind===4){
        // The needle of a sundial, held by crossed vanes.
        for(const s of [-1,1]){
            taper(fixed,[0,s*.394,0],[.199,.879,.17],ivory,s<0?ax(X,PI):ID);
            brace([0,.72*s,0],[s*.54,-.11,.084],.052,gold);
            brace([0,.62*s,0],[-s*.246,-.14,-.11],.037,steel);
        }
        rotor.ring(O,.414,.047,steel,18,ax(Y,.712),.99,.081);
        rotor.ring(O,.365,.027,gold,18,ax(Y,-.712),.82,.13);
        axle(.081,.15,.162,gold);
    }else if(kind===5){
        // A porcelain cast of a flower found behind the concrete.
        const stem=[.21,-.803,-.074];
        brace([0,0,0],stem,.054,steel);
        spindle(fixed,[.113,-.458,-.042],[-.37,-.668,.016],.138,gold,1,true);
        for(let j=0;j<11;j++){
            const q=qm(ax(Z,j*TAU/11),ax(X,(j%2?-.33:.084)));
            const tip=rotate(q,[0,.644,.08]);
            oval(rotor,rotate(q,[0,.391,.013]),[.18,.528,.088],ivory,q);
            spindle(rotor,[0,0,.073],tip,.032,gold);
        }
        axle(.073,.17,.199,gold);
        pin([0,0,.232],.218,M.mint);
    }else if(kind===6){
        // Endless steps winding around an empty well. The actual opening
        // on the other end of the creature remains completely clear.
        for(let j=0;j<29;j++){
            const q=ax(Z,j*.279);
            const z=j*.029-.42;
            fixed.box(rotate(q,[0,.543,z]),[.124,.329,.082],j%4?ivory:gold,q);
            if(j%2===0)spindle(fixed,rotate(q,[0,.676,z]),rotate(q,[0,.676,z+.217]),.028,steel);
        }
        rotor.ring(O,.357,.058,gold,17,ax(Y,.431),.983,.202);
        rotor.ring(O,.717,.033,steel,23,ax(X,-.526),.76,.078);
    }else{
        // The dial was broken before the sea reached the belfry. The two
        // hands are on different axles, behind a missing quarter of the rim.
        arcRail(fixed,O,.865,.865,-1.876,3.546,.085,steel,42);
        arcRail(fixed,[0,0,.052],.836,.836,-1.841,3.58,.032,gold,42);
        fixed.ring(O,.621,.054,gold,38,ID,.977,.121);
        fixed.ring(O,.529,.027,ivory,36,ID,.715,.114);
        for(let i=0;i<48;i++){
            if(i>26&&i<34)continue;
            const q=ax(Z,TAU*i/48);
            if(i%4===0){
                fixed.box(rotate(q,[0,.73,.074]),[.068,.181,.071],ivory,q);
                brace(O,rotate(q,[0,.619,0]),.048,steel);
                pin(rotate(q,[0,.644,.109]),.061,gold);
            }else fixed.box(rotate(q,[0,.771,.063]),[.016,.078,.041],gold,q);
        }
        axle(.046,.239,.102,ink);axle(.119,.181,.107,gold);
        axle(.189,.123,.078,steel);
        spindle(rotor,[0,-.284,.226],[0,.791,.226],.078,ivory,1,true);
        spindle(rotor,[.131,.114,.164],[-.414,-.28,.164],.093,gold,1,true);
        rotor.ring([0,0,.117],.367,.025,gold,18,ID,.773,.048);
        jewel(rotor,[0,0,.251],.176,M.halo);
    }
    return {fixed,rotor};
}
// Each centre is one of the physical lobes used for aim tests.
const sedimentAxes=[
    [[0,.95]],[[0,.81]],[[1,.782],[4,.696]],[[0,1.24]],
    [[0,.71]],[[1,.976]],[[2,.867]],[[0,1.278]]
];
function entombed(b,a,m,fall){
    const n=a.kind,u=m.u;
    const {fixed,rotor}=relicBeds[n]??=lostRelief(n);
    for(const [index,radius] of sedimentAxes[n]){
        const centre=gelCenter(m,GEL_MASSES[n][index]);
        const angle=n===4?.45:n===2&&index===4?-1.118:0;
        const turn=qm(m.rotation,qxyz(.21*sin(u*.654)+.058,-.18+.262*cos(.518*u),angle+.135*sin(.793*u)));
        const k=radius*a.radius*(1-smooth(0,.58,fall))*min(1,sqrt(m.scale[1]));
        b.at(plus(a.pos,rotate(m.rotation,centre),a.radius),turn,k);
        const spin=n===0?.38*sin(1.75*u):n===1?.051*u:n===7?.339*u+1.87*m.load:n===2&&index===4?-.47*u:.47*u;
        b.stamp(fixed);b.stamp(rotor,O,ax(Z,spin));
    }
    b.at();
}

// Anatomical progression from cuff to palm to fingertips. Mirroring happens in
// local space, leaving both thumbs on the radial side as the palms turn upward.
// Work in millimetres. The right palm cradles the instrument. The left
// wrist turns over so that its dorsal plates and the extensor joints show.
// Both thumbs point along local +X in these two poses. Fingers run down -Z.
const gauntlets=[],bootPairs=[];
const digits=[
    // Root, lengths, width, splay and resting flexion. The two arcs of
    // knuckles differ in both height and depth across the metacarpals.
    [-46,-3,-54,39,23,18,23.8, .244,.52],
    [-17, 1,-66,49,31,21,27.3, .091,.37],
    [ 14, 3,-71,54,34,23,28.1,-.036,.224],
    [ 45, 1,-66,50,30,22,27.3,-.203,.128],
    [ 38, 7, 23,50,40,27,39.0,    0,0]
];
function gauntletDigit(side,i,j,thread){
    const d=digits[i],l=d[3+j],w=d[6]*(1-j*(i===4?.12:.085)),tip=j===2;
    const b=new Batch(11),back=side<0,metal=M.gold;
    const band=(z,h,r,m,t=1)=>drum(b,[0,0,-z*l],[r*w,h,r*w*.938],m,SQ,t);
    // Flexible web at each pivot, under an overlapping guard. A circular
    // socket stays concentric when the distal segment curls out of plane.
    oval(b,O,[w*1.057,w,w*1.04],M.black);
    band(.49,l+1,.972,M.cloth,1.16);
    oval(b,[0,-w*.2,-l*.49],[w*.94,w*.63,l*1.07],M.black);
    if(tip){
        oval(b,[0,0,-l*.93],[w*.975,w*.9,w*.93],M.iron,ID,1.16);
        oval(b,[0,w*.26,-l*.76],[w*.9,w*.613,l*1.19],metal,ID,.79);
        oval(b,[0,w*.34,-l*.747],[w*.758,w*.52,l*1.003],back?M.bone:M.wrap,ID,back?.92:1.14);
        band(.107,3.5,1.035,M.iron);
        band(.212,1.9,1.045,metal,.96);
    }else{
        oval(b,[0,w*.224,-l*.44],[w*1.067,w*.737,l*1.25],M.iron,ID,back?1.28:.88);
        // A folded leather finger pad on the palm, fluted armour on the back.
        const pad=back&&(j===1||i===4)?M.bone:j===0?thread:M.wrap;
        oval(b,[0,w*.485,-l*.49],[w*.76,w*.351,l*.79],pad,ID,back?.86:1.06);
        band(.84,6,1.07,M.black);
        band(.76,2.8,1.087,metal,j===0?1.09:.81);
        if(j===0){
            band(.916,2.1,1.05,i===2?M.bone:M.iron,1.1);
            b.box([0,w*.66,-l*.435],[2.55,2.05,l*.43],metal,ID,.89);
        }
        if(back){
            oval(b,[0,w*.354,0],[w*.88,w*.44,w*.749],M.iron,ID,1.38);
            drum(b,[0,w*.56,0],[w*.312,2.7,w*.312],metal);
        }
    }
    return b;
}

function gauntletSleeve(side,thread){
    const b=new Batch(56);
    const band=(z,w,d,m,t=1,q=SQ)=>drum(b,[0,0,z],[d,w,d*.872],m,q,t);
    // A heavy folded sleeve emerging from a leather vambrace. Crooked folds
    // break the parallel edges of the broad metal rings round the wrist.
    band(253,357,155,M.cloth,.77);
    oval(b,[0,0,308],[177,147,345],M.black);
    for(let j=0;j<5;j++){
        const z=129+j*42,twist=.133*sin(j*2);
        const r=qm(qxyz(twist,.17*side*cos(j*2),0),SQ);
        band(z,58,158+6*j,M.cloth,.92+.13*(j%2),r);
        band(z+16,12,162+6*j,M.black,.8,r);
    }
    band(63,111,135,M.black);
    band(91,39,151,M.iron,1.12);
    band(91,26,153,thread,.76);
    band(52,51,141,M.iron);
    band(52,41,143,M.black,.93);
    band(12,27,131,thread,.9);
    for(const z of [1,24,30,73,82,106,113]){
        band(z,z===24||z===73?6:3,z<24?137:z<70?146:156,M.gold,z===24||z===106?1.04:.71);
    }
    // Linked chevrons cast into the cuff. Points follow its elliptical rim.
    const point=(angle,z)=>[72.7*sin(angle),63.2*cos(angle),z];
    for(let j=-3;j<=3;j++){
        const a=.423*j,tip=point(a,36),foot=point(a,60);
        for(let k=-1;k<=1;k+=2)spindle(b,tip,point(a+k*.2115,68),3.35,M.gold,.9);
        oval(b,foot,[7,7,7],j%2?M.gold:M.bone,ID,.9);
    }
    return b;
}

function gauntletShell(side,thread){
    const b=new Batch(56),back=side<0;
    // Broad at the knuckles, narrow behind the thumb. A continuous web
    // joins the four finger roots to the lower, opposed thumb saddle.
    oval(b,[0,-3,-2],[132,61,156],M.black);
    oval(b,[0,-3,37],[110,64,106],M.cloth);
    oval(b,[0,0,-41],[134,55,79],M.cloth,ID,1.12);
    oval(b,[0,-3,60],[119,78,78],M.black);
    for(let i=0;i<4;i++){
        const d=digits[i],x=d[0],z=d[2],rot=ax(Y,-x*.005);
        oval(b,[x*.92,1,z+24],[36,38,78],M.black,rot);
        oval(b,[x*.92,12,z+21],[32,29,62],back?M.iron:M.cloth,rot,1.19);
        oval(b,[x*.93,22,z+22],[21,14,49],back?M.wrap:M.iron,rot,back?.89:.93);
        spindle(b,[x*.83,27,z+37],[x*.97,28,z+8],3.25,M.gold,.86,true);
    }
    for(const k of [-1,1]){
        const root=[k*34,17,3],roll=ax(Y,-k*.23);
        oval(b,root,[56,37,117],M.black,roll);
        oval(b,plus(root,Y,5),[49,32,111],back?M.iron:M.cloth,roll,1.29);
        oval(b,[k*45,31,5],[23,14,83],thread,roll,.85);
        spindle(b,[k*49,33,-31],[k*48,37,8],3.85,M.gold,.91);
        spindle(b,[k*48,37,8],[k*29,33,43],3.85,M.gold,.91);
        oval(b,[k*48,36,8],[8,7,8],M.bone,ID,.89);
    }
    const saddle=ax(Y,-.63);
    oval(b,[48,side*10,9],[62,47,93],M.cloth,saddle,1.2);
    oval(b,[53,side*21,14],[47,36,86],M.iron,saddle);
    // The outer seat touches both pads. The dial is inset below its rim.
    for(const [y,d,h,m,t] of [[28,91,17,M.black,.91],[34,85,9,M.gold,.84],[37,80,9,M.iron,.9],
        [41,63,4,M.gold,1.02],[43,59,3,M.black,.87]]){
        drum(b,[0,y,0],[d,h,d],m,ID,t);
    }
    for(let i=0;i<16;i++){
        const a=i*PI/8,major=i%4===0,q=ax(Y,a);
        b.box([36*sin(a),42,36*cos(a)],[major?4:2,3,major?12:6],major?M.bone:M.gold,q,major?.95:.87);
    }
    return b;
}

// Six inset silhouettes, sized to stay legible without a separate HUD.
// The blank sockets carry the current relic hue and the blue tether.
function gauntletSeal(id){
    const b=new Batch(18),m=SIGILS[id]?.m??M.gold;
    const disc=(x,z,w,d,mat,y=46,t=1)=>drum(b,[x,y,z],[w,3,d],mat,ID,t);
    const needle=(x,z,u,v,w,mat,y=47)=>spindle(b,[x,y,z],[u,y,v],w,mat,.98,true);
    if(id===0){
        needle(-10,9,-4,-16,11,M.red);
        needle(8,12,18,-9,11,M.red);
        disc(0,7,27,20,M.red,48);
        needle(-2,7,4,-23,15,m,51);
        disc(0,6,16,15,m,53,.9);
        needle(1,13,5,-3,8,M.gold,56);
    }else if(id===1){
        for(let j=0;j<8;j++){
            const a=j*PI/4;
            b.box([17*sin(a),46,17*cos(a)],[7,3,12],M.bone,ax(Y,a+.19));
        }
        disc(0,0,35,35,m,47,.8);disc(0,0,25,25,M.black,49);
        needle(0,0,5,-17,5,M.gold,51);needle(0,0,-12,-3,5,M.gold,51);disc(0,0,7,7,m,52);
    }else if(id===2){
        needle(0,3,0,-23,20,m);
        disc(0,1,20,20,m,48);
        disc(-3,1,8,9,M.iron,50);
        for(let j=0;j<2;j++)b.box([0,47,14+5*j],[34-13*j,3,3],M.gold);
    }else if(id===3){
        for(let j=0;j<2;j++){
            const x=j*12-6;
            for(let k=0;k<4;k++){
                const a=k*PI/2+PI/4;
                b.box([x+11*sin(a),46+j*2,11*cos(a)],[19,3,3.6],j?m:M.bone,ax(Y,a));
            }
        }
        disc(0,0,6,6,m,50);
    }else if(id===4){
        for(const k of [-1,1])needle(3*k,4,15*k,21,11,M.red);
        disc(0,-3,37,35,M.red);
        disc(0,-3,30,29,M.gold,48,1.36);
        disc(0,-3,22,22,M.red,50,.85);
        b.box([0,52,-3],[12,4,12],M.gold,ax(Y,PI*.25),1.5);
        disc(0,-3,6,6,m,54);
    }else if(id===5){
        for(const k of [-1,1]){
            needle(0,9,23*k,-17,9,m);
            needle(4*k,13,22*k,-2,6,M.bone);
            needle(4*k,17,16*k,10,4,M.gold);
        }
        needle(0,8,0,-20,7,M.gold);
    }else{
        for(const k of [-1,1]){
            needle(0,-15*k,24*k,0,6,M.bone);
            needle(0,-15*k,-24*k,0,6,M.gold);
        }
        disc(0,0,21,21,M.gold);disc(0,0,15,15,M.black,48);
    }
    return b;
}
function forgeGauntlet(side,id){
    const thread=SIGILS[id]?.thread??M.cloth;
    const fingers=[];
    for(let i=0;i<5;i++)for(let j=0;j<3;j++)fingers.push(gauntletDigit(side,i,j,thread));
    return {shell:gauntletShell(side,thread),sleeve:gauntletSleeve(side,thread),seal:gauntletSeal(id),fingers};
}

// Both soft hands use the same five articulated chains as the plate glove.
// The wrapping follows the knuckles and turns in opposite directions at the cuff.
function linenHand(b,side,p,q,grip,cast,scale,style){
    const linen=style===1,m=linen?M.wrap:M.black;
    b.at(p,q,scale);
    oval(b,[0,0,-7],[132,66,155],m,ID,linen?1.54:.82);
    oval(b,[0,1,51],[101,73,125],m);
    for(let i=0;i<5;i++){
        const d=digits[i],w=d[6],thumb=i===4;
        let joint=[d[0],side*d[1],d[2]];
        for(let j=0;j<3;j++){
            const curl=(grip+d[8]*(1-.81*cast))*[.58,1.32,1.94][j]+.085*j;
            const angle=thumb?[.34,.51,.71][j]+grip*.22:curl-.063*cast;
            const rot=qm(ax(Y,thumb?[-1.13,-.65,-.19][j]:d[7]*(1+cast*.51)),ax(X,side*angle));
            const tip=plus(joint,rotate(rot,Z),-d[j+3]),width=w*(1.09-.067*j);
            const mid=lerp3(joint,tip,.5);
            oval(b,mid,[width,width,d[j+3]+w*.66],m,rot,linen?1.59:.91);
            if(linen&&j<2)drum(b,mid,[width*1.03,d[j+3]*.64,width*1.02],M.wrap,qm(rot,SQ),1.79);
            joint=tip;
        }
    }
    drum(b,[0,-6,274],[147,332,136],M.cloth,SQ,.68);
    if(linen){
        for(let i=0;i<12;i++){
            const z=-43+19*i,r=i<4?122:104+max(0,i-5)*5;
            const turn=qm(qxyz(.105*sin(i),side*(i%3===0?.216:-.157),0),SQ);
            drum(b,[0,0,z],[r,25,i<4?63:74+max(0,i-5)*6],m,turn,1.63+.164*cos(i*3));
        }
    }else{
        drum(b,[0,0,98],[118,126,103],m,SQ,.78);
        for(let i=0;i<3;i++)drum(b,[0,0,82+i*26],[121,8,109],M.cloth,SQ,.9);
        for(let j=-1;j<=1;j++)spindle(b,[j*29,-side*26,-44],[j*17,-side*31,14],3,M.cloth,.89);
    }
    b.at();
}
function drawHand(b,side,p,rotation,grip,time,glow,cast,id,grade,scale,style=0){
    if(style)return linenHand(b,side,p,rotation,grip,cast,scale,style);
    const key=(id+1)*2+(side===1?1:0);
    const part=gauntlets[key]??=forgeGauntlet(side,id);
    b.at(p,rotation,scale);
    b.stamp(part.shell);
    b.stamp(part.seal,O,ax(Y,.079*sin(time*.86)+side*.32*cast));
    if(id<0)jewel(b,[0,51,0],12,glow,ax(Y,time*.76),.9);
    for(let i=0;i<grade;i++){
        const x=(i-(grade-1)*.5)*13;
        jewel(b,[x,39,44],9,SIGILS[id].m,ID,.79);
    }
    // Bind each segment at its predecessor's tip. Its normal follows the
    // whole joint, including through the near-vertical curl of the thumb.
    const pos=[0,0,0],q=[0,0,0,1];
    for(let i=0;i<5;i++){
        const d=digits[i],thumb=i===4;
        pos[0]=d[0];pos[1]=d[1]*side;pos[2]=d[2];
        const bend=d[8]*(1-cast*.82)+grip+.03*sin(time*1.92+i*.68);
        const yaw=d[7]*((side>0?1.38:1)+.52*cast-.51*grip);
        for(let j=0;j<3;j++){
            const a=side*(thumb?
                (j===0?.195:j===1?.442:.676)+grip*.36-cast*.16:
                bend*(j===0?.58:j===1?1.41:1.96)+(j===0?.046:j===1?.116:.197)-.09*cast);
            const u=thumb?(j===0?-1.13:j===1?-.67:-.08)+grip*j*.27-cast*.14:yaw;
            const sx=sin(.5*a),cx=cos(.5*a),sy=sin(.5*u),cy=cos(.5*u);
            q[0]=cy*sx;q[1]=sy*cx;q[2]=-sy*sx;q[3]=cy*cx;
            b.stamp(part.fingers[3*i+j],pos,q);
            const l=d[j+3],run=l*(1-2*sx*sx);
            pos[0]-=run*2*cy*sy;
            pos[1]+=l*2*sx*cx;
            pos[2]-=run*(1-2*sy*sy);
        }
    }
    // The elbow can lag behind a reaching wrist independently of the fingers.
    b.stamp(part.sleeve,[0,-4,57],qxyz(.092+.31*cast,.17*side,-.08*side));
    b.at();
}
// Build the boot on its sole. The toe cap follows the offset last, while
// the tongue and crossed laces climb back towards the hinge at the ankle.
function cobbleBoot(side,thread){
    const b=new Batch(72),black=M.black,iron=M.iron,gold=M.gold;
    const tip=-side*9;
    drum(b,[0,26,-69],[164,48,355],black);
    drum(b,[0,24,26],[140,47,166],black);
    drum(b,[tip,25,-184],[173,44,198],black);
    drum(b,[tip,47,-183],[175,9,197],gold,ID,.7);
    drum(b,[tip,54,-183],[173,12,193],black);
    oval(b,[0,83,-74],[155,146,341],M.cloth);
    oval(b,[tip,86,-190],[166,132,174],iron,ID,1.22);
    oval(b,[tip,89,-203],[158,120,147],black);
    oval(b,[0,137,-47],[148,171,184],black,ax(X,-.39));
    oval(b,[0,139,-99],[123,117,206],thread,ax(X,-.49),.88);
    drum(b,[0,163,6],[137,133,149],M.cloth);
    drum(b,[0,219,6],[144,32,149],black);
    drum(b,[0,231,6],[146,6,151],gold,ID,.74);
    for(const k of [-1,1]){
        const x=k*54;
        // The toe is stitched around a low ridge. Keep the stitches well
        // above the leather so that they read at a grazing angle.
        spindle(b,[tip+x,134,-176],[tip+25*k,132,-239],6,gold,.82,true);
        spindle(b,[tip+55*k,133,-167],[tip,152,-187],7,M.wrap,.97);
        oval(b,[x,155,-106],[40,69,158],iron,ax(X,-.486));
        spindle(b,[x,151,-168],[k*41,217,-60],11,black);
        for(let j=0;j<4;j++){
            const loop=[k*(49-j*4),165+17*j,-151+30*j];
            drum(b,loop,[17,7,18],gold,ax(X,-.47),.87);
            if(j<3){
                const knot=[0,201+11*j+4*k,-136+30*j];
                spindle(b,loop,knot,8.5,M.wrap,1.26);
                spindle(b,knot,[-k*(45-j*4),182+17*j,-121+30*j],8.5,M.wrap,1.26);
            }
        }
    }
    const belt=ax(X,-.38);
    b.box([0,222,-56],[136,19,31],black,belt);
    b.box([side*26,231,-60],[49,11,35],gold,belt,.98);
    b.box([side*26,235,-63],[34,8,21],thread,belt,.89);
    return b;
}
function legArmour(side,id){
    const thread=SIGILS[id]?.thread??M.cloth,steel=M.iron,trim=M.gold;
    const boot=cobbleBoot(side,thread),calf=new Batch(36),thigh=new Batch(29);
    // Trousers are gathered at the two straps above the kneecap. Each fold
    // has its own inclination instead of sharing the axis of the thigh.
    drum(thigh,[0,460,0],[193,910,216],M.cloth);
    oval(thigh,[0,459,0],[213,958,226],M.cloth,ID,.89);
    for(let i=0;i<4;i++){
        const q=qxyz(.13*sin(i*2),0,.121*side*cos(i*2));
        oval(thigh,[0,119+i*83,-3],[201+i*4,123,231],i%2?M.cloth:M.black,q,i%2?1.13:.96);
    }
    for(let j=0;j<2;j++){
        const y=165+71*j,q=ax(Z,side*(j?.058:-.127));
        drum(thigh,[0,y,0],[219,51,245],M.black,q);
        drum(thigh,[0,y,0],[222,34,248],j?thread:steel,q,.92);
        drum(thigh,[0,y+20,0],[225,6,252],j?M.wrap:trim,q,.78);
    }
    const buckle=qxyz(.17,-.26*side,-.14*side);
    thigh.box([side*34,171,-119],[54,57,19],trim,buckle,.86);
    thigh.box([side*34,171,-129],[40,39,12],M.black,buckle);
    thigh.box([side*34,171,-137],[41,7,8],M.wrap,buckle);
    // Leather lining at the ankle, raised rails at the shin, and a cap
    // turned up towards the wearer. The cap and the stone move together.
    drum(calf,[0,191,0],[137,496,146],M.black);
    oval(calf,[0,253,13],[156,521,166],M.cloth);
    for(let i=0;i<3;i++){
        const y=93+i*44,r=156+i*6,q=ax(Z,side*(.125-i*.132));
        drum(calf,[0,y,0],[r,49,r+6],i===1?M.black:steel,q);
        drum(calf,[0,y+19,0],[r+3,6,r+9],i===1?trim:M.wrap,q,.87);
    }
    oval(calf,[0,275,-43],[159,338,124],steel,ID,1.2);
    oval(calf,[0,274,-79],[103,287,62],M.black);
    for(const k of [-1,1]){
        spindle(calf,[k*43,350,-95],[k*18,160,-87],11,trim,.85,true);
        oval(calf,[k*78,440,0],[51,116,137],M.black);
    }
    oval(calf,[0,453,0],[196,223,211],M.black);
    oval(calf,[0,457,-48],[174,216,161],steel,ID,1.24);
    const cap=ax(X,-.888),center=[0,516,-84];
    oval(calf,center,[152,95,141],M.black,cap);
    calf.at(center,cap);
    drum(calf,[0,36,0],[119,30,119],trim,ID,.88);
    drum(calf,[0,47,0],[108,25,108],steel);
    drum(calf,[0,58,0],[87,12,87],M.black);
    calf.box([0,65,0],[52,8,52],M.wrap,ax(Y,PI/4));
    calf.box([0,69,0],[41,7,41],thread,ax(Y,PI/4));
    jewel(calf,[0,74,0],29,SIGILS[id]?.m??M.bone,ID,.84);
    return {boot,calf,thigh};
}

function drawStride(b,p,k,id){
    const walk=k.walk,air=p.ground?0:1,land=k.land||0;
    b.at(O,ax(X,-p.pitch),.001);
    for(let side=-1;side<=1;side+=2){
        const key=(id+1)*2+(side===1?1:0);
        const part=bootPairs[key]??=legArmour(side,id);
        // footfall() ticks on multiples of pi. The planted leg travels
        // back while the opposite heel lifts and rolls through the step.
        const stride=side*cos(k.stride)*walk;
        const swing=max(0,-side*sin(k.stride)),rise=swing*swing*walk;
        const base=[side*(134+19*walk+21*air),-1640+121*rise+air*(151+52*side)+land*844,
            -91-258*stride+side*(15+122*air)];
        const angle=.31*stride*swing-.143*rise-air*(.244+.118*side);
        const footQ=qxyz(angle,-side*(.146+.054*walk),side*.083*rise);
        const ankle=add(base,rotate(footQ,[0,153,9]));
        const hip=[side*187,-583,452];
        const knee=[side*(156+18*rise+23*air),-1028+63*rise+93*air+534*land,
            103-89*stride-106*rise-68*air-630*land];
        const shin=norm(sub(knee,ankle));
        b.stamp(part.boot,base,footQ);
        b.stamp(part.calf,plus(knee,shin,-453),alignY(shin));
        b.stamp(part.thigh,knee,alignY(norm(sub(hip,knee))));
    }
    b.at();
}
// Continuous ribbons share the same swept cross-section. A split at each
// bevel preserves its highlight but no edges cross the length of the blade.
function bladeMesh(heavy){
    const data=[],indices=[],n=heavy?56:26;
    const facets=heavy?[[-1,0],[-.57,.74],[.17,1],[.67,.91],[1,.45]]:
        [[-1,0],[-.51,.86],[-.24,.67],[0,.94],[.24,.67],[.51,.86],[1,0]];
    const point=(j,u,side)=>{
        const [x,z]=facets[j],end=heavy?smooth(.836,1,u):smooth(.784,1,u);
        const w=heavy?.047-.017*u:.036-.008*u;
        return [(heavy?-.169*u*u-.017*end:0)+w*x*(1-.996*end),.11+u*(heavy?1.13:.91),.012*z*side*(1-.997*end)];
    };
    for(const side of [-1,1])for(let j=0;j<facets.length-1;j++){
        for(let i=0;i<=n;i++){
            const u=i/n,a=point(j,u,side),c=point(j+1,u,side);
            const tangent=sub(point(j,min(1,u+.001),side),point(j,max(0,u-.001),side));
            const normal=mul(norm(cross(sub(c,a),tangent)),side);
            const k=data.length/6;
            data.push(...a,...normal,...c,...normal);
            if(i<n){
                if(side>0)indices.push(k,k+1,k+2,k+2,k+1,k+3);
                else indices.push(k,k+2,k+1,k+2,k+3,k+1);
            }
        }
    }
    return {data:new Float32Array(data),indices:new Uint16Array(indices)};
}
function bladeRig(b,s,t,mag,sway,bob,down){
    const heavy=s.blade===2,a=s.swing,k=s.motion,style=s.opts.hands||0;
    const skill=a?.skill,sign=a?.i===1?-1:1,finisher=a?.i===2||skill;
    const f=a?clamp(a.age/a.duration):0,beat=a?.beat||.5;
    const draw=smooth(0,beat-.125,f),cut=smooth(beat-.125,beat+.13,f);
    const rest=1-smooth(beat+.155,1,f),power=(draw-2*cut)*rest;
    const arc=sin(PI*cut),raise=draw*rest,reach=arc*(heavy?1.22:1);
    const dx=(finisher?.06:.219)*power*sign;
    const grit=s.opts.motion?.006*sin(t*1.47):0;
    const tilt=heavy?-.72:-.79;
    const q=qxyz(tilt-.61*reach+(finisher?.74*power:.18*raise),-.13+.16*power,
        (heavy?-.28:-.215)+(finisher?.27:-1.48)*power*sign);
    const hand=[(heavy?.176:.282)*mag+dx+sway,-.176+bob*.71-.05*down-.28*k.draw+.12*raise-.082*reach+grit,
        (heavy?-.61:-.54)-.139*reach];
    const move=v=>add(hand,rotate(q,v));
    b.edge={heavy,instance:new Float32Array([...hand,heavy?44:45,1,1,1,skill?1.46:1,...q])};
    b.at(hand,q);
    const gold=M.gold,black=M.black,inlay=skill?M.white:48;
    const length=heavy?.37:.209;
    drum(b,[0,.084-length*.5,0],[.038,length,.038],black);
    for(let i=0;i<(heavy?24:12);i++){
        const y=.077-.015*i;
        drum(b,[0,y,0],[.041,.012,.041],i%4?M.wrap:gold,ax(Z,i%2?.19:-.19),.95);
    }
    oval(b,[0,.073-length,0],[.056,.063,.056],gold);
    if(heavy){
        drum(b,[0,.103,0],[.182,.019,.143],gold);
        b.ring([0,.106,0],.095,.008,black,30,SQ);
        for(let i=0;i<5;i++)jewel(b,[.004-.00034*i*i,.155+i*.026,.012],.012,gold);
    }else{
        for(let side of [-1,1]){
            spindle(b,[0,.107,0],[side*.161,.107,0],.027,gold);
            for(let j=-1;j<=1;j++)oval(b,[side*(.16-.012*abs(j)),.107+j*.016,0],[.029,.022,.027],gold);
        }
        b.ring([0,.108,.017],.058,.008,gold,24);
        jewel(b,[0,.108,.027],.06,M.black);jewel(b,[0,.108,.047],.031,inlay);
    }
    if(arc>.15){
        for(let i=0;i<7;i++){
            const angle=sign*.044*i;
            const r=.77+.033*sin(3*i);
            b.box([r*sin(angle),r*cos(angle),0],[.002,.22*arc,.003],skill?M.mint:48,ax(Z,-angle));
        }
    }
    b.at();
    // Close both hands around sockets on the same moving hilt. Forearms
    // interpolate to distinct points outside the camera frustum.
    function fist(side,y){
        const socket=move([0,y,0]),wrist=add(socket,[.053*side,-.021,.04]);
        const target=[side*.422*mag,-.432+bob*.26,-.121];
        const dir=norm(sub(target,wrist)),qArm=alignY(dir),m=style===1?M.wrap:M.black;
        const glove=style===1?1.58:.88;
        const root=move([.031*side,y,.026]);
        oval(b,wrist,[.085,.084,.089],m,qArm,glove);
        spindle(b,root,target,.094,m,glove);
        spindle(b,lerp3(wrist,target,.12),target,.108,M.cloth,.82);
        for(let j=0;j<(style===1?8:3);j++){
            const p=plus(wrist,dir,.018+j*(style===1?.018:.031));
            const r=.104+.0022*j;
            drum(b,p,[r,style===1?.023:.036,r],style===0?j===1?gold:M.steel:m,
                qm(qArm,ax(Z,style===1?.06*sin(j*3):0)),glove+.07*(j%2));
        }
        b.at(socket,q);
        oval(b,[side*.029,0,.022],[.078,.116,.081],m,ID,glove);
        for(let j=0;j<4;j++){
            const p=[side*.002,.042-j*.027,-.017];
            oval(b,p,[.092-.006*j,.032,.055],m,ax(Z,-side*.071),glove);
            oval(b,[side*-.024,p[1],.012],[.036,.032,.064],m,ax(Y,-side*.29),glove);
            oval(b,[side*-.011,p[1],.026],[.046,.032,.032],m,ax(Z,side*.07),glove);
            if(!style)oval(b,[side*.043,p[1],-.021],[.044,.026,.046],M.bone);
        }
        oval(b,[side*-.003,.03,.037],[.095,.043,.04],m,ax(Z,side*.62),glove);
        if(!style){
            oval(b,[.045*side,-.004,.049],[.062,.103,.041],M.steel);
            jewel(b,[.04*side,0,.07],.026,gold);
        }
        b.at();
    }
    fist(1,0);
    if(heavy&&k.tether<.3)fist(-1,-.139);
    else drawHand(b,-1,[-.321*mag+sway+.13*k.tether,-.247+bob+.107*k.tether,-.519-.11*k.tether],qxyz(.35,-.58,-.67),
        .11,t,M.mint,k.tether,-1,0,.00078,style);
}
function limbs(b,s,t){
    const p=s.player,k=s.motion,id=s.s.sigil,grade=s.s.sigils[id]||0;
    const walk=k.walk,phase=k.stride,down=smooth(.59,1.54,-p.pitch);
    const lift=k.recoil,lash=k.slash,bring=k.draw,hook=k.tether;
    const aspect=innerWidth/innerHeight,mag=clamp(aspect/1.68,.602,1);
    const portrait=max(0,.59/aspect-.6494);
    // On a tall viewport the thighs can fill the lower corners. Pull the
    // entire hand rig closer without changing its projected proportions.
    const near=1-.55*smooth(.01,.53,portrait)*down;
    const scale=.000819*(1-.22*min(portrait,.9))*near;
    const motion=s.opts?.motion!==false,wave=motion?walk:0;
    // A sweep opens the left hand, a repair gathers the fingers from the
    // little finger inward. A grapple always takes over the same wrist.
    const mend=motion?(k.stitch||0)*(1-hook):0;
    const gather=smooth(0,.28,mend);
    const age=motion&&s.timer?.scan>0?s.scanTime-s.timer.scan:2;
    const sweep=smooth(0,.17,age)*(1-smooth(.24,.98,age))*(1-hook)*(1-gather);
    const spread=motion?(k.glide||0)*(1-hook):0;
    const sail=spread*(1-gather)*(1-sweep),balance=spread*(1-lash);
    const sway=wave*sin(phase)*.012+k.swayX,step=wave*cos(phase-.24);
    const bob=(motion?.0041*sin(1.59*t):0)+k.swayY-.43*portrait+.009*wave*sin(phase*2)-.35*(k.land||0);
    if(s.blade){
        bladeRig(b,s,t,mag,sway,bob,down);
        if(down>.58)drawStride(b,p,k,id);
        return;
    }
    const palm=[(.362+.097*balance)*mag+sway-.118*lash+.057*portrait*down,-.224+bob-.088*down-.378*bring+.042*lift+.032*lash-.008*step+.078*balance,
        -.504+.041*lift-.148*lash+.027*step-.069*balance];
    const q=qm(ax(Y,.756-.47*lash-.365*balance),qm(ax(X,.262+.114*lift+.115*lash+.034*step-.247*balance),
        ax(Z,.715+.046*sin(t*1.67)+lash*.094-.472*balance)));
    const left=[(-.371-.103*sail+.123*sweep+.047*gather+.096*mend)*mag+sway+.078*hook-.057*portrait*down,
        -.226+bob-.09*down-.144*bring+.092*hook+.012*step+.079*sail+.117*sweep+.121*gather-.023*mend,
        -.495-.152*hook-.031*step-.082*sail-.067*sweep-.156*gather+.113*mend];
    const turn=qm(ax(Y,-.683+.244*hook+.263*sail+.296*sweep+.157*gather),
        qm(ax(X,.46-.036*hook-.026*step-.436*sail+.322*sweep+.096*gather-.238*mend),
        ax(Z,-.93+.653*hook+.041*sin(t*1.7)+.648*sail-.501*sweep+.617*gather-.756*mend)));
    const reach=hook+.82*sail+sweep+.63*gather*(1-mend);
    drawHand(b,1,near===1?palm:mul(palm,near),q,.09+lift*.267-.075*balance,t,TONES[floor(s.activeId/8)].m,lash+.82*balance,id,grade,scale,s.opts?.hands);
    drawHand(b,-1,near===1?left:mul(left,near),turn,.088-.095*reach+.843*mend,t,M.mint,reach,id,grade,scale,s.opts?.hands);
    // Keep the right satellite dial visible during the duel.
    const lower=s.boss?smooth(0,.72,s.boss.move==='wake'?s.boss.clock:1):s.fallen?1-smooth(0,.84,s.fallen.age):0;
    const orb=add(palm,[-.056-.162*lash+.057*lower,.177+sin(t*2.9)*.009+.044*lift-.075*lower,-.128-.139*lift]);
    const dr=qxyz(-.087+.09*sin(t),-.34+.33*sin(t*.75)+lash*1.2,-.107-.31*lift+lash*1.84+.1*sin(t*1.39));
    device(b,s.activeId,near===1?orb:mul(orb,near),dr,.199*near,t);
    if(-p.pitch>atan2(1,.6494+portrait)-.29-.18*walk-(p.ground?0:.09))drawStride(b,p,k,id);
}

// Build each rigid part in its own pivot frame, once per species and detail
// level. Only the hinges and the light move on subsequent frames.
const sentinelParts=[],sidesOfMask=[-1,1];
const sentinelLens=[[.658,.179,.479],[.553,.126,.294],[.668,.246,.247],[.498,.163,.572]];
const sentinelGlow=[[1,.177,.057],[1,.56,.26]];
function reliefPart(){return new Batch(32)}
// Width stays across the limb in the XY plane even where a flat plate
// turns down through -Y. Keep depth along the local normal.
function carven(b,a,z,w,h,m,t=1,shape=taper){
    const x=z[0]-a[0],y=z[1]-a[1],v=z[2]-a[2],l=hypot(x,y,v);
    if(l<.00001)return;
    const q=qm(ax(Z,-atan2(x,y)),ax(X,Math.asin(clamp(v/l,-1,1))));
    shape(b,lerp3(a,z,.5),[w,l,h],m,q,t);
}
function pinion(b,a,z,w,m,detail,trim=M.gold){
    carven(b,a,z,w,w*.38,m);
    if(detail){
        const h=plus(a,Z,w*.19),tip=plus(z,Z,w*.045);
        carven(b,h,tip,.017,.012,trim);
        if(detail===2){
            const mid=lerp3(h,tip,.32);
            carven(b,mid,[tip[0]+w*.112,tip[1],tip[2]],.034,.013,m,1.55);
        }
    }
}
function axle(b,p,r,detail){
    drum(b,p,[2*r,r,2*r],M.gold,SQ);
    if(detail){
        drum(b,plus(p,Z,.57*r),[1.64*r,.25*r,1.64*r],M.black,SQ);
        jewel(b,plus(p,Z,.8*r),.92*r,M.bone);
    }
}
function buildSentinel(kind,detail){
    const body=reliefPart(),ring=reliefPart(),sides=[],fine=detail===2;
    const bone=M.bone,ink=M.black,gold=M.gold,iron=M.iron;
    const crow=kind===1,seraph=kind===3;
    if(kind===0){
        // A vitreous eye suspended in an open orrery. The lower half of
        // the circle is missing where the tapering spine passes through it.
        oval(body,[0,0,.024],[1.58,.858,1.07],ink);
        drum(body,[0,0,.446],[.836,.15,.836],gold,SQ);
        drum(body,[0,0,.519],[.742,.131,.742],ink,SQ);
        if(detail){
            drum(body,[0,0,.582],[.614,.032,.614],iron,SQ);
            oval(body,[0,0,.579],[.549,.603,.153],ink);
            if(fine)for(let i=0;i<28;i++){
                const a=ax(Z,i*PI/14),p=rotate(a,[0,.344,.595]);
                body.box(p,[.012,i%7?.063:.126,.018],i%7?gold:bone,a);
            }
        }
        arcRail(ring,[0,0,-.286],1.034,1.034,-1.26,PI+1.26,fine?.049:.072,gold,[12,24,38][detail]);
        if(fine){
            arcRail(ring,[0,0,-.285],1.118,1.118,-.968,PI+.968,.018,bone,37);
            for(let j=-12;j<=12;j++){
                const q=ax(Z,j*.199);
                ring.box(rotate(q,[0,1.078,-.288]),[.021,j%3?.068:.198,.024],gold,q);
            }
        }
        carven(body,[0,-.364,-.08],[0,-1.488,-.11],.224,.27,ink);
        if(detail)for(let j=0;j<5;j++){
            const w=.309-.039*j;
            drum(body,[0,-.476-.183*j,-.054],[w,.094,w],j%2?iron:gold);
        }
    }else if(crow){
        // Keel, throat and narrow casque. The dark breast continues into
        // a forked train even when the flight feathers are edge on.
        oval(body,[0,-.076,-.137],[.818,1.238,.891],ink);
        oval(body,[0,.172,.17],[.752,.862,.596],iron);
        oval(body,[0,.061,.287],[.6,.668,.488],ink);
        carven(body,[0,.26,.322],[0,.734,-.401],.44,.38,bone);
        carven(body,[0,-.106,.408],[0,-.537,.832],.276,.195,bone);
        carven(body,[0,-.529,.828],[0,-.831,.695],.083,.083,gold);
        if(detail){
            carven(body,[0,.268,.45],[0,.749,-.32],.065,.089,gold);
            carven(body,[0,-.192,.534],[0,-.529,.885],.077,.078,iron);
            for(let j=0;j<4;j++){
                const w=.51-.085*j;
                carven(body,[0,-.343-j*.143,.237-j*.052],[0,-.734-j*.153,.15-j*.057],w,.132,j%2?iron:ink);
            }
        }
    }else if(kind===2){
        // A heavy vertical lock under a stepped mitre. The two shutters
        // open like a triptych, exposing three studs below the seal.
        body.box([0,.033,-.076],[.884,1.616,.719],ink);
        body.box([0,.431,.29],[.535,.969,.096],M.rune);
        carven(body,[0,-.668,.034],[0,-1.612,.067],.76,.54,iron);
        const n=detail?3:1;
        for(let j=-n;j<=n;j++){
            const u=j/n,y=1.343-.488*abs(u),w=detail?.115:.287;
            body.box([u*.39,y*.64,-.095],[w,.719*y,.535],j%2?iron:gold);
            carven(body,[u*.39,y,-.08],[u*.39,y+.279,-.084],w,.507,ink);
            if(fine){
                body.box([u*.39,y-.231,.177],[.036,.425,.035],ink);
                body.box([u*.39,y-.104,.208],[.023,.138,.029],bone);
            }
        }
        for(const j of sidesOfMask){
            body.box([0,j*.527,.391],[.793,.11,.101],gold);
            body.box([0,j*.478,.457],[.602,.051,.066],iron);
        }
        body.box([0,0,.424],[.642,.642,.197],gold,D45);
        body.box([0,0,.516],[.553,.553,.151],M.red,D45);
        drum(body,[0,0,.582],[.5,.087,.5],ink,SQ);
        if(detail){
            for(let j=-1;j<=1;j++){
                axle(body,[.187*j,-.684,.346],.083,fine);
                carven(body,[.187*j,-.649,.293],[.071*j,-1.409,.207],.107,.102,gold);
            }
            if(fine)body.ring([0,0,.608],.36,.022,bone,4,D45,1,.031);
        }
    }else{
        // A faceless master mason. A little cathedral rises between the
        // shoulder blades. Its window frames recur on the breast and nimbus.
        oval(body,[0,.083,-.082],[1.267,1.719,.919],ink);
        oval(body,[0,.791,-.077],[.633,.796,.638],ink);
        oval(body,[0,.821,.137],[.42,.523,.3],bone);
        carven(body,[0,.884,.179],[0,.5,.22],.374,.154,bone);
        carven(body,[0,-.552,-.041],[0,-1.625,-.208],.891,.51,ink);
        carven(body,[0,-.389,.227],[0,-1.446,.07],.387,.189,gold);
        body.box([0,0,.309],[.691,.691,.157],gold,D45);
        body.box([0,0,.392],[.602,.602,.138],ink,D45);
        if(detail){
            for(let j=-2;j<=2;j++){
                const pos=[j*.149,1.425-.142*abs(j),-.156];
                body.box(plus(pos,Y,-.352),[.136,.764,.203],j%2?gold:iron);
                carven(body,pos,plus(pos,Y,.347),.168,.189,bone);
                if(fine)body.box(plus(pos,Z,.096),[.052,.227,.057],ink);
            }
            body.ring([0,.853,-.271],.493,.035,gold,fine?28:13);
            if(fine){
                body.ring([0,.854,-.27],.566,.016,bone,26,ID,.8);
                body.ring([0,0,.478],.314,.024,gold,4,D45,1,.035);
                for(let j=0;j<7;j++){
                    const y=-.451-.145*j;
                    body.box([0,y,.301-.023*j],[.167-.019*j,.167-.019*j,.039],j%2?ink:bone,D45);
                }
            }
        }else carven(body,[0,.814,-.186],[0,1.753,-.165],.306,.24,gold);
        ring.ring([0,0,-.541],1.827,.081,gold,[12,23,42][detail],ID,.973,.143);
        if(fine)ring.ring([0,0,-.527],1.954,.025,bone,30,ID,.792);
        if(detail)for(let j=0;j<9;j++){
            const q=ax(Z,j*TAU/9),p=rotate(q,[0,1.828,-.456]);
            ring.box(p,[.217,.217,.14],ink,qm(q,D45));
            jewel(ring,plus(p,Z,.1),.103,gold);
            if(fine){
                jewel(ring,plus(p,Z,.141),.058,M.fire);
                carven(ring,p,rotate(q,[0,2.134,-.391]),.102,.087,gold);
            }
        }
    }
    for(const s of sidesOfMask){
        const arm=reliefPart(),hand=reliefPart(),train=reliefPart();
        const side={s,arm,hand,train};sides.push(side);
        if(kind===0){
            // Hinged bony lids meet at the corners. Filaments and forked
            // horns grow out of the same hinge rather than floating free.
            side.root=[s*.785,0,.106];
            axle(arm,O,.124,detail);
            for(const j of sidesOfMask){
                const end=[s*.396,j*.889,-.202],joint=[s*.193,j*.368,-.132];
                carven(arm,O,joint,.179,.231,iron);
                carven(arm,joint,end,.132,.162,bone);
                if(detail){
                    carven(arm,joint,[s*.154,.71*j,-.104],.071,.093,gold);
                    carven(arm,joint,[s*.512,.527*j,-.144],.078,.098,ink);
                }
                if(fine)for(let i=0;i<4;i++){
                    const p=lerp3(joint,end,i*.174);
                    carven(arm,p,add(p,[s*(.257-i*.041),j*.086,.021]),.045,.043,gold);
                }
            }
            for(const j of sidesOfMask){
                const n=[3,5,9][detail];
                for(let i=0;i<n;i++){
                    const u=i/n,f=(i+1)/n;
                    const here=[.815*u,.419*(1-u*u),.464-.274*u*u];
                    const next=[.815*f,.419*(1-f*f),.464-.274*f*f];
                    const lid=j===1?hand:train;
                    here[0]*=s;next[0]*=s;here[1]*=j;next[1]*=j;
                    carven(lid,here,lerp3(here,next,1.07),.135-.039*u,.23-.065*u,bone,.944,drum);
                    if(detail){
                        carven(lid,plus(here,Z,.119-.034*u),plus(next,Z,.119-.034*f),.032,.033,gold,1,drum);
                        if(i%2===0||fine){
                            const tip=add(here,[s*(.037+.467*u),j*(.42-.245*u),-.119]);
                            carven(lid,here,tip,.102-.031*u,.082,ink);
                            if(fine)carven(lid,plus(here,Z,.038),tip,.024,.033,gold);
                        }
                    }
                }
            }
            if(detail){
                carven(train,[s*.269,-.304,.29],[s*.085,-1.27,.119],.113,.131,iron);
                jewel(train,[s*.085,-1.27,.119],.081,M.fire);
            }
        }else if(crow||seraph){
            // Radius and ulna form a hollow elbow. Distal feathers pivot
            // at the wrist so the tips lag behind the power stroke.
            side.root=crow?[s*.256,.196,-.173]:[s*.414,.208,-.301];
            side.wrist=crow?[s*.837,.412,.032]:[s*.673,.254,.072];
            const elbow=crow?[s*.354,-.025,-.209]:[s*.349,-.011,-.072];
            carven(arm,O,elbow,.305,.346,ink);
            carven(arm,elbow,side.wrist,.204,.226,crow?iron:gold);
            if(detail){
                carven(arm,[s*.362,.179,.061],side.wrist,.094,.124,bone);
                axle(arm,plus(elbow,Z,.19),.105,fine);
                axle(hand,[0,0,.121],.101,fine);
            }
            const count=crow?[5,9,12][detail]:[3,5,8][detail];
            for(let i=0;i<count;i++){
                const u=i/(count-1),w=(crow?.254:.264)*(detail?1:1.45);
                const root=[s*(.044-.393*u),.021-.341*u,.068-.188*u];
                const tip=crow?[s*(1.493-.856*u-.687*u*u),.625-1.328*u-.371*u*u,-.221-.083*u]:
                    [s*(.879-1.148*u),1.039-.094*u-.584*u*u,-.104];
                pinion(hand,root,tip,w,crow?(i%3?ink:iron):i%3?bone:gold,fine?2:0);
                if(detail){
                    const mid=plus(lerp3(root,tip,.579),Y,.079);
                    pinion(hand,plus(root,Z,.082),plus(mid,Z,.045),.188,crow?iron:ink,fine?1:0);
                    if(fine){
                        carven(hand,plus(root,Z,.107),plus(lerp3(root,mid,.56),Z,.135),.147,.075,crow?ink:gold);
                        carven(hand,plus(mid,Z,.025),plus(tip,Z,.055),.014,.019,bone);
                    }
                }
            }
            if(crow){
                carven(body,[s*.322,.275,.323],[s*.043,.159,.543],.182,.192,bone);
                carven(body,[s*.337,.132,.303],[s*.055,-.362,.555],.167,.174,iron);
                carven(body,[s*.337,.132,.303],[s*.509,.59,-.054],.097,.123,ink);
                const n=[2,4,6][detail];
                for(let j=0;j<n;j++){
                    const f=j/(n-1),root=[s*.142*f,0,-.067*f];
                    pinion(train,root,[s*(.37-.33*f),-1.119+.537*f,-.351],.167,j%2?iron:ink,detail);
                }
                if(detail){
                    for(let i=0;i<4;i++){
                        const p=[s*(.211-.041*i),-.017-.091*i,.015];
                        pinion(arm,p,[s*(.663-.108*i),-.627-.173*i,-.281],.192,i%2?iron:ink,fine?1:0);
                    }
                    const knee=[s*.41,-.43,-.049],heel=[s*.312,-.609,.283];
                    carven(arm,[s*.018,-.132,0],knee,.154,.168,iron);
                    carven(arm,knee,heel,.082,.067,gold);
                    for(let i=-1;i<=1;i++){
                        const toe=add(heel,[s*(.061*i-.061),-.23,.139]);
                        carven(arm,heel,toe,.057,.052,bone);
                        if(fine)carven(arm,toe,add(toe,[-s*.104,-.019,.07]),.037,.035,ink);
                    }
                }
            }else{
                carven(body,[s*.199,.874,.056],[s*.699,.273,.071],.297,.256,iron);
                carven(body,[s*.826,.336,.035],[s*.143,-.561,.259],.306,.284,bone);
                carven(body,[s*.612,.377,.124],[s*.139,.534,.291],.192,.141,gold);
                if(detail)for(let i=0;i<4;i++){
                    const a=[s*(.645-.056*i),.011-i*.191,.104-i*.025];
                    const end=[s*.092,-.415-i*.191,.296-.029*i];
                    carven(body,a,end,.139,.11,i%2?bone:gold);
                    if(fine)carven(body,plus(a,Z,.079),end,.027,.036,iron);
                }
                const n=[3,5,8][detail];
                for(let i=0;i<n;i++){
                    const u=i/(n-1),root=[s*(.283-.324*u),-.099*u,-.136];
                    const z=[s*(1.454-1.276*u),-.468-1.534*u+.415*u*u,-.343];
                    pinion(train,root,z,detail?.298:.456,i%2?iron:ink,detail);
                    if(fine)pinion(train,plus(root,Z,.046),plus(lerp3(root,z,.547),Z,.086),.256,bone,1);
                }
                if(detail){
                    const a=[s*.166,.052,.196],elbow=[s*.542,-.538,.273],fist=[s*.456,-1.046,.497];
                    carven(arm,a,elbow,.289,.252,iron);
                    carven(arm,elbow,fist,.261,.199,bone);
                    axle(arm,plus(elbow,Z,.107),.112,fine);
                    carven(arm,fist,plus(fist,Y,-.234),.218,.147,gold);
                    if(fine)for(let i=0;i<4;i++){
                        const p=add(fist,[s*(i-1.5)*.039,-.177,.034]);
                        const toe=add(p,[s*(.055*i-.168),-.212+.019*abs(i-1),.085]);
                        carven(arm,p,toe,.047,.044,bone);
                        carven(arm,toe,add(toe,[-s*.049,-.065,-.037]),.034,.029,gold);
                    }
                }
            }
        }else{
            // Ferruled stone shutters, wrapped knuckles and hanging seals.
            side.root=[s*.487,.38,.061];
            const elbow=[s*.61,-.436,-.083],wrist=[s*.41,-1.013,.175];
            arm.box([s*.137,-.205,0],[.514,1.512,.681],iron,ax(Z,-s*.092));
            arm.box([s*.145,-.148,.317],[.402,1.273,.138],M.rune,ax(Z,-s*.092));
            carven(arm,[s*.182,.403,0],[s*.142,.969,-.17],.419,.516,bone);
            carven(arm,[s*.129,-.857,-.069],[s*.037,-1.692,-.141],.394,.48,ink);
            carven(arm,[s*.299,.234,-.071],elbow,.418,.381,ink);
            carven(arm,elbow,wrist,.373,.378,gold);
            axle(arm,plus(elbow,Z,.208),.186,detail);
            if(detail){
                for(const j of sidesOfMask){
                    const start=[s*(.199+.177*j),.494,.394];
                    arm.beam(start,add(start,[-s*.137,-1.303,0]),.037,gold);
                }
                for(let j=0;j<4;j++){
                    const p=[s*(.174-.027*j),.387-.342*j,.393];
                    arm.box(p,[.412,.074,.078],gold,ax(Z,-.093*s));
                    if(fine){
                        jewel(arm,plus(p,Z,.046),.086,ink);
                        jewel(arm,plus(p,Z,.085),.043,bone);
                    }
                }
                const n=fine?4:2;
                for(let j=0;j<n;j++){
                    const f=j/(n-1),top=[s*(.452+.433*f),.496-.301*f,-.211];
                    const tip=plus(top,Y,-1.85+.814*f);
                    spindle(arm,[s*.26,.369,-.207],top,.055,gold);
                    spindle(arm,top,tip,.024,gold);
                    jewel(arm,top,.112,bone);
                    carven(arm,tip,plus(tip,Y,-.227),.084,.073,bone);
                    if(fine)jewel(arm,tip,.085,M.red);
                }
            }
            side.wrist=wrist;
            carven(hand,O,[-s*.153,.083,.342],.319,.267,bone);
            const n=detail?4:2;
            for(let j=0;j<n;j++){
                const f=j/(n-1),a=[-s*.135,.016+.132*f,.285];
                const knuckle=[-s*(.419+.049*f),.011+.254*f,.394-.049*f];
                const tip=[-s*(.532+.085*f),.143+.307*f,.359];
                carven(hand,a,knuckle,detail?.084:.139,.098,ink,1,drum);
                carven(hand,knuckle,tip,detail?.084:.138,.09,bone);
                if(fine){
                    axle(hand,plus(knuckle,Z,.053),.038,0);
                    carven(hand,plus(a,Z,.046),plus(knuckle,Z,.045),.026,.023,gold);
                    carven(hand,tip,add(tip,[-s*.037,.079,-.036]),.042,.046,M.red);
                }
            }
            if(detail)carven(hand,[-s*.085,.095,.268],[-s*.208,.445,.331],.133,.121,gold);
        }
    }
    // A distant silhouette needs one hinge per side. Bake the second
    // joint into the first and keep only the main stroke and charge.
    if(!detail){
        body.stamp(ring);
        for(const side of sides){
            const {s,arm,root,hand,train}=side;
            if(kind===0){
                body.stamp(arm,root);
                side.arm=hand;
                hand.stamp(train);
                side.root=O;
            }else{
                arm.stamp(hand,side.wrist);
                if(crow||seraph)body.stamp(train,crow?[s*.087,-.316,-.198]:[s*.518,.058,-.201]);
            }
        }
    }
    const warning=reliefPart();
    if(detail)warning.ring(O,1,.043,M.fire,seraph?10:16,ID,.704,.046);
    return {body,ring,sides,warning};
}
function sentinel(b,fx,a,aim,t,far,eye=aim){
    const p=a.pos,k=a.radius,kind=a.kind,v=sub(aim,p),range=len(v);
    const distance=eye===aim?range:dist(eye,p);
    const d=mul(v,1/max(1e-9,range)),detail=far||distance>51*k?0:distance>14*k?1:2;
    const id=kind*3+detail,parts=sentinelParts[id]??=buildSentinel(kind,detail);
    const crow=kind===1,seraph=kind===3,cycle=t*(crow?3.93:seraph?1.27:1.96)+a.phase;
    const beat=sin(cycle),hit=clamp(a.flash/.105),fire=a.charge>0;
    // Charge counts down in updateFoes. Continue through the release for
    // a brief recoil, without changing the aim point or any combat state.
    const draw=fire?1-clamp(a.charge/ENEMIES[kind].wind):0;
    const release=a.mode==='recover'?clamp(1-((crow?.24:.55)-a.recover)*4.3):0;
    const load=fire?.28+.72*smooth(0,.94,draw):release;
    const recoil=hit+.56*release*(1-release)*4;
    const q=qm(ax(Y,atan2(d[0],d[2])),qm(ax(X,-Math.asin(clamp(d[1],-1,1))),ax(Z,.047*beat+.134*recoil)));
    b.at(p,q,k);
    b.stamp(parts.body,[0,0,-.085*recoil]);
    if(detail&&parts.ring.n)b.stamp(parts.ring,O,qxyz(.123*cos(cycle*.54),.163*beat,seraph?t*.087:.092*beat));
    const distantSwing=detail?0:beat*(crow?.397:seraph?.168:.043)+.217*(load-recoil);
    for(const side of parts.sides){
        const {s,arm,hand,train,root}=side;
        if(!detail){
            b.stamp(arm,root,ax(Z,s*distantSwing));
        }else if(kind===0){
            const blink=pow(max(0,sin(.916*t+a.phase)),66)*(1-load);
            const gap=.04*beat+.138*load-.226*blink;
            b.stamp(arm,[root[0]+s*(.094*load+.109*hit),0,root[2]],ax(Y,s*(.163*beat-.347*load)));
            b.stamp(hand,[0,gap,0],ax(Z,-s*gap));
            b.stamp(train,[0,-gap,0],ax(Z,s*gap));
        }else if(kind===2){
            const swing=qxyz(-.092*beat,s*(.067*beat+.539*load),s*(.031*beat+.25*load+.147*recoil));
            b.stamp(arm,root,swing);
            b.stamp(hand,add(root,rotate(swing,side.wrist)),qm(swing,ax(Z,-s*(.076*beat+.294*load))));
        }else{
            const stroke=beat*(1-.64*load),lag=sin(cycle-.857)*(1-.59*load);
            const swing=qxyz(.058*stroke,s*(.13*lag+.237*load),
                s*((crow?.298:.124)*stroke+.234*load-.312*recoil));
            b.stamp(arm,root,swing);
            const pivot=add(root,rotate(swing,side.wrist));
            const wrist=qxyz(.168*lag,s*(.207*stroke-.38*load),s*((crow?.232:.168)*lag-.107*load+.235*recoil));
            b.stamp(hand,pivot,qm(swing,wrist));
            b.stamp(train,crow?[s*.087,-.316,-.198]:[s*.518,.058,-.201],
                qxyz(.173*lag,.157*stroke,s*(.073*lag+.228*load-.134*hit)));
        }
    }
    const lens=sentinelLens[kind],z=lens[0],light=fire||hit?M.white:M.fire;
    const iris=lens[1]*(detail?1:1.57)+.109*load;
    const aperture=lens[2]*(1+.037*beat+.274*load);
    const focus=[0,0,z-.051*recoil];
    oval(b,focus,[iris,aperture,.115],light,ID,1+.14*load);
    if(detail){
        if(kind===0){
            oval(b,plus(focus,Z,.054),[.055,.329,.067],M.black);
            jewel(b,add(focus,[0,.155,.096]),.063,M.white);
        }else if(kind===2){
            b.box(plus(focus,Z,.059),[.151,.151,.05],M.black,D45);
            jewel(b,plus(focus,Z,.108),.095,light);
        }else jewel(b,plus(focus,Z,.059),.081,M.white);
        if(fire)b.stamp(parts.warning,[0,0,.882],ax(Z,draw),.799*(1-draw)+.156);
    }
    b.at();
    fx.glow(plus(p,d,k*.81),k*(fire?2.22+draw:1.48),sentinelGlow[+fire],fire?.76:.538);
}

function sigilModel(b,id,p,q,k,t,low=false){
    const ink=SIGILS[id].m,n=5+id,metal=id%2?M.bone:M.gold;
    b.at(p,q,k);
    b.ring(O,.408,.036,M.gold,low?12:36,ID,1.015,.076);
    if(!low){
        b.ring(O,.468,.011,ink,36,ID,.674,.021,t*.38);
        b.ring(O,.337,.017,M.bone,24,qm(ax(X,.287*sin(t)),ax(Y,.37*sin(t*.7))),.794);
    }
    for(let i=0;i<n;i++){
        const a=i*TAU/n+t*.242,h=ax(Z,a);
        const root=rotate(h,[0,.088,0]),tip=rotate(h,[(id%3-1)*.101,.392,0]);
        spindle(b,root,tip,id%2?.091:.134,id%2?M.iron:M.black,.89,true);
        spindle(b,plus(root,Z,.054),plus(tip,Z,.026),.028,metal);
        if(!low){
            const stud=rotate(h,[0,.411,.034]);
            b.box(stud,[.074,.074,.035],M.iron,qm(h,D45));
            jewel(b,plus(stud,Z,.039),.045,ink,h,.83);
        }
    }
    drum(b,O,[.293,.108,.293],metal,SQ);
    drum(b,[0,0,.065],[.239,.044,.239],M.rune,SQ);
    jewel(b,[0,0,.113],.123,ink,ax(Y,t*.61),.83);
    b.at();
}
function drawFind(b,fx,item,t,cam,far){
    const p=plus(item.p,item.axis||Y,.074*sin(t*2+item.phase)),a=t*1.34+item.phase;
    const v=sub(cam.eye,p),facing=atan2(v[0],v[2]),up=item.up||1;
    const q=item.q?qm(item.q,ax(Y,atan2(dot(v,rotate(item.q,X)),dot(v,rotate(item.q,Z))))):
        up<0?qm(ax(Y,facing),ax(Z,PI)):ax(Y,facing);
    const distance=len(v),near=distance<14;
    let c;
    if(item.kind==='belt'){
        const mat=up<0?M.fire:M.white,ink=up<0?[1,.36,.1]:[.73,.87,1];
        b.at(p,q);
        b.ring(O,.61,.027,M.gold,28,ax(Y,.21*cos(a)),.99,.042);
        b.ring(O,.536,.037,mat,36,ax(Y,-.18*cos(a)),.54,.043,a*.13);
        b.ring(O,.322,.041,M.steel,4,ax(Z,.79),.988,.07);
        jewel(b,O,.182,mat,qxyz(.49,t*.23,.77));
        for(const s of [-1,1]){
            b.beam([s*.039,s*.75,0],[0,s*.19,0],.027,M.gold);
            jewel(b,[0,s*.73,0],.067,M.bone);
        }
        b.at();fx.glow(p,1.37,ink,.35);return;
    }
    if(item.kind==='passage'){
        fx.glow(plus(item.p,Y,-.072),1.18,[1,.43,.142],.49);
        return;
    }
    if(item.kind==='dream'){
        if(item.type===6){fx.glow(p,.73,[.8,.89,1],.42);return}
        if(item.type<2||item.type===7)return;
        b.at(p,q);
        const r=item.type===2?.44:.86;
        b.ring(O,r,.067,M.steel,36,ID,.979,.114);
        b.ring(O,r*.86,.029,M.gold,41,ax(Y,.63*sin(t*.47)),.61,.038);
        if(!far)for(let j=0;j<21;j++){
            const th=j*TAU/21+t*.041;
            b.beam([r*.98*sin(th),r*.98*cos(th),0],[r*1.18*sin(th),r*1.18*cos(th),0],.018,M.bone);
        }
        b.box([0,-.74-r*.5,0],[.061,1.45-r,.093],M.steel);
        b.ring(O,r*.41,.018,M.white,21,ax(X,t*.42),.76,.033);
        jewel(b,O,r*.4,M.black,qxyz(.8,t*.12,.43));
        b.at();fx.glow(p,2.35,[.71,.89,1.],.42);return;
    }
    if(item.kind==='sigil'){
        const col=PALETTE[SIGILS[item.type].m];
        sigilModel(b,item.type,p,q,1.62,t,far||distance>28);
        fx.glow(p,4.4,col,.48);
        if(!far)for(let i=0;i<23;i++){
            const h=mod(t*.38+i*.193,3.9),theta=t*.43+i*2.399;
            fx.glow(add(p,[cos(theta)*1.21,h-1.52,sin(theta)*1.21]),.137,col,.74);
        }
        return;
    }
    if(item.kind==='peak'){
        const spin=t*.36+item.phase,turn=qxyz(.62+sin(spin)*.185,spin,.02);
        b.at(p,turn);
        if(far)jewel(b,O,1.054,M.white);
        else{
            // Open frame around a counter-rotating cube, like the city in section.
            b.box(O,[.473,.473,.473],M.engrave,ax(Y,-spin*1.45));
            for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
                const corner=[x*.413,y*.413,z*.413];
                b.box(corner,[.214,.214,.214],M.bone);
                for(let axis=0;axis<3;axis++)if(corner[axis]>0){
                    const opposite=corner.slice();opposite[axis]*=-1;
                    spindle(b,corner,opposite,.051,M.gold);
                    if(near)jewel(b,lerp3(corner,opposite,.5),.128,M.white,D45,.73);
                }
            }
        }
        b.at(p,q);
        if(!far){
            b.ring(O,1.142,.029,M.white,26,ID,.673,.047,spin);
            b.ring(O,1.321,.057,M.gold,36,ax(Y,sin(t)*.7),.91,.061,-spin);
        }
        b.box([0,5.47,0],[.028,7.84,.028],M.halo);
        b.at();
        fx.glow(p,far?6.81:3.52,[1,.86,.62],.59);return;
    }
    if(item.kind==='voice'){resident(b,fx,item,t,cam,far);return}
    if(item.kind==='weapon'){
        const r=relic(item.type);c=r.tone.col;
        // Held and found relics use exactly the same geometry up close. Slight
        // precession keeps the distinctive front visible from every approach.
        if(!far&&distance<35){
            const turn=qm(q,qxyz(.143+.073*sin(a*.47),.55*sin(a*.51),.151*cos(a*.69)));
            device(b,item.type,p,turn,1.106,t,!near);
        }else jewel(b,p,.41,r.tone.m,ax(Y,a));
        b.at(item.p,q);
        if(!far){
            b.ring([0,-.945,0],.493,.021,r.tone.m,near?24:12,SQ,.758,.018,a*.126);
            if(near){
                b.ring([0,-.946,0],.562,.014,M.gold,28,SQ,1.015);
                for(let j=0;j<4;j++){
                    const th=j*PI*.5+a*.126;
                    const node=[.532*cos(th),-.941,.532*sin(th)];
                    jewel(b,node,.064,M.bone,ax(Y,-th));
                }
            }
            for(let j=0;j<7;j++){
                const th=j*TAU/7+a*.42,y=mod(t*.54+j*.29,1.91);
                fx.glow(add(item.p,rotate(q,[.467*cos(th),-.811+y,.467*sin(th)])),.119,c,.77);
            }
        }
        spindle(b,[0,-.938,0],[0,-.612,0],.019,r.tone.m,.69,true);
        if(near)jewel(b,[0,-.63,0],.062,r.tone.m,ax(Y,-a),.73);
    }else if(item.kind==='lore'){
        c=[.93,.821,.668];b.at(p,q);
        b.box(O,[.752,1.271,.108],M.engrave);
        b.box([0,.007,.069],[.662,1.18,.041],M.seal);
        if(!far)for(const side of [-1,1]){
            const y=side*.639;
            spindle(b,[-.455,y,0],[.455,y,0],.089,M.iron);
            for(const s of [-1,1]){
                spindle(b,[s*.369,y,0],[s*.432,y,0],.101,M.gold);
                spindle(b,[s*.451,y,0],[s*.521,y,0],.088,M.bone,.87,true);
                b.box([s*.294,y*.883,.108],[.049,.049,.021],M.gold,D45);
            }
            b.box([.345*side,0,.059],[.011,1.188,.029],M.gold);
            if(near){
                b.beam([side*.373,.671,0],[0,.917,0],.018,M.gold);
                const drop=[.381*side,-.921+.044*sin(a+side),0];
                spindle(b,[.381*side,-.671,0],drop,.019,M.gold);
                jewel(b,drop,.097,M.bone);
            }
        }
        jewel(b,[0,.912,.02],.138,M.white,ax(Y,a),.74);
        if(near)b.ring([0,.108,-.18],.829,.014,M.gold,32,ID,.683,.018,a*.16);
    }else{
        c=[.37,.837,.811];b.at(p,q);
        if(!far){
            b.ring([0,1.48,0],1.421,.028,M.mint,32,ID,.679,.033,a*.08);
            b.ring([0,1.48,0],1.259,.067,M.gold,32,ax(Y,.204*sin(t)),.92,.059,-a*.08);
            for(const sign of [-1,1]){
                const x=sign*1.087;
                spindle(b,[x,.677,0],[x,2.283,0],.061,M.iron);
                spindle(b,[x,2.283,0],[x,2.838,0],.143,M.bone,.92,true);
                for(let j=0;j<3;j++){
                    const h=.473+.825*j;
                    b.beam([0,h+.213,0],[.315*sign,h,0],.044,j===1?M.bone:M.mint);
                }
            }
            if(near)for(let i=0;i<7;i++){
                const h=mod(t*.57+i*.43,3.029),theta=a*.337+i*.936;
                b.box([.55*sin(theta),h,.55*cos(theta)],[.271,.036,.108],M.gold,ax(Y,theta));
            }
        }
        jewel(b,[0,1.47,0],.388,M.mint,ax(Y,a),.74);
    }
    b.at();
    const gate=item.kind==='lift'||item.kind==='wharf';
    fx.glow(plus(p,Y,gate?up*1.49:0),gate?4:2.35,c,.364);
}

// The six voices share the tailoring of their mourning clothes. The hands,
// masks and objects are specific to the memories in RESIDENTS.
// Shared two-sided loom. The vertex shader places each knot directly from
// its index. Positions, colour and motion cost no per-frame vertex uploads.
const ROBE_PATTERNS=[
    [[1.073,1.235,24,.065],[.058,.085,.109,.279],[.565,.644,.648]],
    [[.863,1.126,18,.073],[.083,.035,.044,.215],[.714,.414,.286]],
    [[.797,.981,21,.06],[.065,.061,.048,.189],[.756,.542,.313]],
    [[1.03,1.236,22,.093],[.024,.064,.092,.266],[.367,.629,.719]],
    [[.84,1.015,16,.069],[.026,.029,.044,.286],[.654,.672,.653]],
    [[1.069,1.22,19,.071],[.188,.175,.158,.213],[.543,.483,.373]]
];
function loomGrid(level){
    const [x,y]=[[60,12],[112,21],[200,41]][level];
    const indices=new Uint16Array(x*y*6);
    let cursor=0;
    for(let row=0;row<y;row++)for(let col=0;col<x;col++){
        const i=row*(x+1)+col,j=i+x+1;
        indices[cursor++]=i;indices[cursor++]=j;indices[cursor++]=i+1;
        indices[cursor++]=j;indices[cursor++]=j+1;indices[cursor++]=i+1;
    }
    return {x,y,indices};
}
function createLoom(gl,level){
    const {x,y,indices}=loomGrid(level),vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    return {x,y,vao,count:indices.length};
}
function drawVestments(renderer,c,t,fx){
    const gl=renderer.gl,p=renderer.use(renderer.cloth,c,t);
    gl.uniform1f(p.uLamp,fx.lamp||0);
    gl.uniform1f(p.uScan,fx.scan??-1);
    gl.uniform3fv(p.uScanOrigin,fx.scanOrigin||O);
    for(const row of renderer.props.robes){
        const {spot,turn,n,detail}=row;
        const level=min(detail,renderer.quality+1);
        const grid=renderer.looms[level]??=createLoom(gl,level);
        const [drape,dye,thread]=ROBE_PATTERNS[n];
        gl.uniform2f(p.uLattice,grid.x,grid.y);
        gl.uniform2f(p.uSwivel,1-2*turn[1]*turn[1],2*turn[1]*turn[3]);
        gl.uniform4f(p.uPivot,spot[0],spot[1],spot[2],n);
        gl.uniform4fv(p.uDrape,drape);gl.uniform4fv(p.uDye,dye);gl.uniform3fv(p.uThread,thread);
        gl.bindVertexArray(grid.vao);
        gl.drawElements(gl.TRIANGLES,grid.count,gl.UNSIGNED_SHORT,0);
    }
}

const residentParts=[],voiceLight=[M.mint,M.white,M.fire,M.light,M.halo,M.glass];
function votiveHand(b,n,s,detail){
    const fine=detail===2,bone=M.bone,gold=M.gold,ink=M.black;
    const open=n===5||n===4||n===0,writing=n===5;
    const glove=writing?M.iron:n===0?M.wrap:M.cloth;
    const angle=n===2&&s<0?1:n===1&&s>0?.8:0;
    oval(b,O,[.36,.419,.166],glove);
    drum(b,[0,-.173,0],[.375,.151,.214],ink);
    if(detail)drum(b,[0,-.129,0],[.38,.039,.229],gold);
    if(fine)drum(b,[0,-.213,0],[.38,.016,.23],bone);
    const count=detail?4:2;
    for(let j=0;j<count;j++){
        const f=j/(count-1),h=.296-.088*f+.077*sin(f*PI);
        const root=[s*(f-.5)*.239,.088-.018*f,0];
        const bent=(open?.24:.52)+angle*(j===0?-.4:.77)+.225*f;
        const mid=add(root,[s*(f-.5)*.111,h*.55,.024]);
        const tip=add(mid,[s*(f-.5)*(open?.172:.079),h*.568*cos(bent),h*.53*sin(bent)]);
        if(!detail)carven(b,root,tip,.136,.124,gold);
        else{
            carven(b,root,mid,.081,.089,glove,1,drum);
            carven(b,mid,tip,.078,.087,n===1?M.wrap:gold,1,drum);
            if(fine){
                const nail=add(tip,[-s*(.016+f*.021),.083*cos(bent+.412),.086*sin(bent+.412)]);
                carven(b,tip,nail,.069,.072,n===1?M.wrap:bone);
                oval(b,mid,[.086,.087,.092],ink);
                carven(b,plus(root,Z,.046),plus(mid,Z,.047),.027,.019,gold);
                carven(b,lerp3(tip,mid,.578),lerp3(tip,mid,.801),.082,.092,ink,1,drum);
            }
        }
    }
    const thumb=[-s*.235,.027,.087];
    carven(b,[-s*.111,-.099,.021],thumb,.122,.136,glove,1,drum);
    carven(b,thumb,[-s*(open?.337:.189),.137,.176],.094,.119,gold);
    if(fine){
        oval(b,thumb,[.11,.105,.112],ink);
        for(let j=-1;j<=1;j++)carven(b,[s*.061*j,-.13,.042],[s*.088*j,.114,.051],.023,.035,gold);
    }
    if(writing){
        for(let j=0;j<(fine?5:2);j++){
            const w=.239-.041*j;
            b.box([0,0,.089+j*.01],[w,w,.021],j%2?ink:gold,D45);
        }
        jewel(b,[0,0,.146],.043,M.glass);
    }
    if(n===1&&s===1){
        // A folded letter sealed with red wax, offered by one corner.
        const p=[-.151,.142,.236];
        b.box(p,[.548,.372,.034],bone);
        for(const j of sidesOfMask){
            b.beam(add(p,[j*.271,.178,.023]),add(p,[0,-.013,.023]),.014,M.wrap);
            if(fine)b.beam(add(p,[j*.271,-.184,.023]),add(p,[j*.063,.034,.023]),.012,gold);
        }
        drum(b,plus(p,Z,.025),[.087,.037,.087],M.red,SQ);
        if(fine)jewel(b,plus(p,Z,.048),.034,gold);
    }else if(n===0&&s===-1){
        // The wall has become soil. Fine pale leaves break its vertical.
        let p=[.066,.21,.097];
        for(let j=0;j<(detail?5:3);j++){
            const a=add(p,[-.021-.032*j,.154-.012*j,-.016]),side=j%2?-1:1;
            spindle(b,p,a,.026,M.wrap);
            carven(b,p,add(p,[side*.173,.127,.036]),.094,.047,j%2?bone:M.slate);
            if(fine){
                const petal=add(a,[side*.092,.106,.017]);
                spindle(b,a,petal,.013,ink);
                for(let f=-1;f<=1;f++)carven(b,petal,add(petal,[.058*f,.079-.024*abs(f),.033]),.044,.042,bone);
            }
            p=a;
        }
    }else if(n===3&&s===1){
        const start=[0,-.964,.15],end=[0,1.142,.15];
        spindle(b,start,end,.054,M.timber);
        carven(b,plus(start,Y,.224),plus(start,Y,-.502),.236,.092,M.wrap);
        if(detail){
            carven(b,plus(start,Y,.217),plus(start,Y,.463),.23,.101,M.wrap);
            for(let j=0;j<3;j++)drum(b,plus(start,Y,.444+j*.06),[.079,.034,.072],gold);
            spindle(b,plus(start,Z,.056),add(start,[0,-.461,.018]),.016,gold);
            axle(b,end,.056,fine);
        }
    }
}
function voiceMask(b,n,detail){
    const fine=detail===2,gaze=voiceLight[n],bone=M.bone,gold=M.gold,ink=M.black;
    if(n===4){
        // No surface behind the opening. The stone of the chamber itself
        // is visible through the empty hood as the player walks around it.
        b.ring(O,.481,.143,ink,[8,18,32][detail],ID,1.044,.34);
        if(detail)b.ring([0,0,.182],.417,.035,gold,fine?34:16);
        if(fine)b.ring([0,0,.194],.535,.021,bone,33,ID,.77);
        carven(b,[0,.408,.121],[0,.024,.136],.119,.073,gold);
        jewel(b,[0,-.022,.156],.065,gaze);
    }else if(n===0){
        oval(b,[0,.087,-.193],[1.034,1.23,.769],ink);
        for(const s of sidesOfMask){
            // Two unmated formwork slabs with a lit seam between them.
            const top=[s*.237,.438,.067],chin=[s*.122,-.492,.231];
            carven(b,top,chin,.413,.37,bone,.941);
            oval(b,top,[.42,.396,.387],bone);
            if(detail){
                const joint=[s*.437,.411,.097];
                carven(b,joint,[s*.278,-.373,.179],.124,.243,M.slate);
                carven(b,[s*.051,.463,.267],[s*.085,-.439,.286],.034,.05,gold);
                axle(b,[s*.514,.068,.065],.111,fine);
                if(fine)for(let j=0;j<5;j++){
                    const u=.21+.114*j;
                    const r=lerp3(top,chin,u);
                    b.beam(add(r,[-s*(.144-.116*u),0,.189-.111*u]),
                        add(r,[s*(.195-.118*u),.021,.182-.107*u]),.011,gold);
                }
            }
        }
        carven(b,[0,.469,.227],[0,-.531,.261],.056,.076,gaze,.676);
        if(detail){
            b.box([0,.324,.274],[.144,.144,.066],ink,D45);
            jewel(b,[0,.324,.317],.084,gold);
        }
    }else if(n===2){
        // A cast bell serves as the cowl. The clapper hangs in the gap
        // between the flared lip and the hand that can never reach it.
        oval(b,[0,.251,-.046],[.861,.785,.822],gold);
        taper(b,[0,.204,-.046],[1.013,.651,.954],M.iron);
        oval(b,[0,-.145,.036],[.634,.729,.615],ink);
        for(let i=0;i<3;i++){
            const r=.989+.062*i;
            drum(b,[0,-.033-.051*i,-.046],[r,.059,r],i===1?ink:gold);
        }
        drum(b,[0,.559,-.046],[.547,.097,.541],gold);
        if(detail)spindle(b,[0,-.16,.36],[0,-.471,.256],.026,gold);
        jewel(b,[0,-.471,.256],.104,gaze);
        if(detail){
            b.ring([0,.747,-.036],.148,.049,gold,fine?22:10);
            for(let i=-4;i<=4;i++){
                const a=i*.333;
                const start=[sin(a)*.493,-.033,cos(a)*.493-.049],end=[sin(a)*.238,.543,cos(a)*.238-.049];
                carven(b,start,end,.049,.038,gold);
                if(fine){
                    const p=plus(lerp3(start,end,.191),Z,.021);
                    jewel(b,p,.058,bone);
                    carven(b,p,plus(p,Y,.19),.016,.023,ink);
                }
            }
        }
    }else{
        // In the portraitist's plate, the only feature of the face is
        // the light. Preserve the long, unbroken porcelain surface.
        const white=n===5;
        oval(b,[0,.089,-.181],[1.005,1.219,.821],ink);
        oval(b,[0,.115,.027],[.802,1.046,.487],white?bone:ink,ID,white?1.36:.869);
        if(white){
            for(const s of sidesOfMask){
                const root=[s*.432,.171,.045];
                carven(b,root,[s*.074,-.444,.062],.086,.108,gold);
            }
        }else if(n===1){
            for(const s of sidesOfMask){
                carven(b,[s*.475,.293,.044],[s*.024,.868,-.202],.369,.44,M.cloth);
                carven(b,[s*.411,.371,.098],[s*.008,-.552,.069],.164,.237,M.cloth);
                carven(b,[s*.411,.321,.159],[0,.729,.033],.067,.068,gold);
                if(detail)for(let j=0;j<4;j++){
                    const start=[s*(.298+.052*j),-.236+.031*j,.228-.094*j];
                    carven(b,start,[-s*.124,-.531-.029*j,.173],.154,.13,j%2?M.iron:M.cloth);
                }
            }
            b.beam([0,.624,.211],[0,.258,.338],.016,gold);
            jewel(b,[0,.233,.352],.068,gaze);
        }else{
            // Horizontal brim and its reflection below the water line.
            taper(b,[0,.504,.033],[2.091,.451,1.462],M.wrap);
            drum(b,[0,.258,.037],[2.244,.072,1.556],ink);
            drum(b,[0,.284,.04],[2.257,.029,1.571],gold);
            oval(b,[0,-.129,.134],[.674,.6,.341],M.iron);
            for(const s of sidesOfMask){
                carven(b,[s*.427,-.014,.18],[s*.095,-.306,.148],.107,.091,M.slate);
                if(detail)carven(b,[s*.971,.219,.177],[s*.894,-.477,.063],.029,.041,gold);
            }
            if(detail)for(let i=-6;i<=6;i++){
                const a=i*PI/13;
                spindle(b,[.236*sin(a),.718,.031+.161*cos(a)],[1.027*sin(a),.307,.05+.683*cos(a)],.021,gold);
            }
            b.box([0,-.004,.322],[.577,.021,.026],gaze);
        }
    }
}
function buildVoice(n,detail){
    const body=reliefPart(),head=reliefPart(),sides=[];
    const bone=M.bone,ink=M.black,gold=M.gold,gaze=voiceLight[n],fine=detail===2;
    const hood=n===0?M.slate:n===2?M.iron:M.cloth;
    const top=n===4?.503:.391;
    voiceMask(head,n,detail);
    // Garment panels drape from clavicle to different torn lengths. Keep
    // the lowest point above the plinth at y=22 throughout the breathing cycle.
    const breadth=[1.026,.865,.756,.933,.742,1.077][n];
    const base=[0,-.573,-.189];
    taper(body,[0,-.797,-.126],[1.354,1.123,.775],ink);
    if(detail)oval(body,[0,-.256,-.128],[.759,.735,.598],ink);
    oval(body,base,[1.478,.787,.782],hood);
    for(const s of sidesOfMask){
        const shoulder=[s*breadth,-.437,-.103],ear=[s*.412,top+.027,-.112];
        carven(body,shoulder,ear,.603,.619,hood);
        carven(body,shoulder,[s*.481,-1.153,-.076],.545,.534,ink);
        carven(body,[s*.116,-.328,.177],[s*.194,-1.119,.131],.413,.244,hood);
        if(detail){
            carven(body,[s*.441,top+.308,-.181],add(shoulder,[s*.297,-.188,-.126]),.245,.34,ink);
            const count=fine?8:4;
            for(let j=0;j<count;j++){
                const u=j/(count-1);
                const r=[s*(.078+.392*u),-.231+.43*u,.267-.239*u];
                const mid=[s*(.116+.873*u*breadth),-.712+.194*u,.328-.119*u];
                const m=j%2?ink:hood;
                carven(body,mid,r,.237,.174,m);
                if(fine){
                    carven(body,plus(mid,Z,.082),plus(r,Z,.039),.019,.026,j%4===0?gold:M.wrap);
                }
            }
            carven(body,[s*.448,-.114,.286],[s*.012,-.716,.41],.113,.133,gold);
            if(fine){
                for(let j=0;j<3;j++){
                    carven(body,[s*(.344+j*.102),-.096,.21],[s*.045,-.547-.118*j,.413],.134,.127,j%2?ink:hood);
                }
            }
        }
        // Pivots lie on the wrists, clear of the central interaction text.
        const right=s===1,hand=reliefPart();
        const x=[right?.672:1.071,right?.851:.899,right?.82:.725,right?1.063:.737,1.137,1.122][n];
        const y=[right?-.846:-.312,right?-.509:-.89,right?-.906:-.113,right?-.582:-.969,-.299,-.326][n];
        const angle=[right?1.147:.296,right?.226:1.035,right?1.211:-.414,right?.369:.957,.981,.26][n];
        const wrist=[s*x,y,.524];
        votiveHand(hand,n,s,detail);
        const elbow=[s*(breadth+.158),-1.179,.16],bridge=lerp3(elbow,wrist,.793);
        carven(body,shoulder,elbow,.551,.514,hood);
        carven(body,elbow,wrist,.51,.478,ink);
        if(detail){
            carven(body,elbow,bridge,.388,.421,hood);
            carven(body,lerp3(elbow,wrist,.691),bridge,.344,.354,gold,1,drum);
            if(fine)for(let j=-2;j<=2;j++){
                const off=[j*.069,0,.204-.027*abs(j)];
                carven(body,add(elbow,off),add(bridge,mul(off,.706)),.054,.05,j?M.iron:gold);
            }
        }
        sides.push({s,hand,wrist,angle:s*angle});
    }
    // Bronze clasps are identifiable even as the lower folds twist away.
    const brooch=[0,-.772,.432];
    if(n===0||n===1||n===5){
        const slant=n===0?ID:D45;
        body.box(brooch,[.287,.287,.095],gold,slant);
        body.box(plus(brooch,Z,.052),[.236,.236,.068],ink,slant);
        if(fine)for(let j=0;j<4;j++){
            const a=qm(slant,ax(Z,PI*j*.5));
            body.box(add(brooch,rotate(a,[-.04,.092,.093])),[.102,.014,.018],n===1?M.red:bone,a);
        }
    }else{
        drum(body,brooch,[.381,.104,.381],n===2?gold:M.iron,SQ);
        drum(body,plus(brooch,Z,.047),[.308,.061,.308],ink,SQ);
        if(detail)body.ring(plus(brooch,Z,.073),.137,.013,bone,fine?19:9);
    }
    if(n===4&&detail){
        body.ring(plus(brooch,Z,.093),.078,.021,voiceLight[4],fine?13:7);
    }else jewel(body,plus(brooch,Z,.095),n===2?.139:.105,gaze,D45,.78);
    if(detail)for(const s of sidesOfMask){
        // Small suspended fasteners between the ribs of the shoulder cape.
        const count=fine?7:3;
        for(let j=0;j<count;j++){
            const u=(j+.5)/count;
            const p=[s*(.181+.828*u*breadth),-.691+.216*u,.379-.122*u];
            const thread=n===1?M.red:n===4?bone:gold;
            jewel(body,p,j%2?.032:.052,thread,ID,.924);
            if(fine&&j%2===0){
                const tip=add(p,[s*.021,-.073-.057*u,.012]);
                spindle(body,p,tip,.01,thread,.855);
                carven(body,tip,plus(tip,Y,-.075),.031,.019,thread);
            }
        }
    }
    if(n===0){
        // Formwork flanks a narrow vertical passage of air.
        for(const s of sidesOfMask){
            const count=detail?5:2;
            for(let j=0;j<count;j++){
                const u=j/(count-1),x=s*(.494+.77*u),h=1.436-.527*u+.243*sin(j*1.88+s);
                const w=detail?.182:.313;
                body.box([x,h*.344,-.542],[w,h*1.332,.466],j%2?M.iron:M.slate);
                if(detail){
                    body.box([x,h-.057,-.551],[w+.043,.112,.517],gold);
                    body.box([x,h*.477,-.309],[.071,h*.806,.058],ink);
                    if(fine){
                        body.box([x,h*.496,-.266],[.021,h*.579,.037],gold);
                        jewel(body,[x,h*.824,-.271],.058,gaze);
                    }
                }
            }
        }
        if(detail)arcRail(body,[0,.191,-.761],1.458,1.458,-.256,PI+.256,.045,gold,fine?32:14);
    }else if(n===1){
        // A length of red delivery thread catches in a stair of letters.
        for(let j=0;j<(detail?6:2);j++){
            const f=j/(detail?5:1),p=[1.287-.764*f,.196+1.27*f,-.346],q=ax(Z,.373-.807*f);
            body.box(p,[.253,.167,.033],bone,q);
            if(detail){
                for(const s of sidesOfMask)body.beam(add(p,rotate(q,[s*.123,.081,.018])),plus(p,Z,.018),.012,M.wrap);
                if(fine)jewel(body,plus(p,Z,.027),.042,M.red);
            }
        }
        if(detail){
            arcRail(body,[-.011,.233,-.401],1.312,1.427,-.057,PI*1.12,.027,M.red,fine?32:15);
            for(let i=0;i<5;i++){
                const a=[-.382-i*.059,.721-.147*i,-.271];
                carven(body,a,[-1.543-.063*i,1.313-.261*i,-.536],.188,.17,i%2?ink:hood);
            }
        }
    }else if(n===2){
        for(const s of sidesOfMask){
            const beam=[s*1.035,1.187,-.473],top=[0,1.661,-.45];
            body.beam(beam,top,.086,gold);
            body.beam(beam,[s*1.037,.013,-.446],.054,M.iron);
            if(detail){
                const count=fine?5:3;
                for(let j=0;j<count;j++){
                    const u=j/(count-1),a=lerp3(beam,top,.31*u);
                    const end=plus(a,Y,-.742-.31*cos(j*1.74+s));
                    spindle(body,a,end,.019,gold);
                    taper(body,end,[.149,.229,.141],M.iron);
                    drum(body,plus(end,Y,-.112),[.167,.03,.164],gold);
                    if(fine)jewel(body,plus(end,Y,-.141),.044,j%2?bone:gaze);
                }
            }
        }
        spindle(body,[0,1.634,-.459],[0,1.173,.046],.041,gold);
    }else if(n===3){
        // Two boats, hull to hull, like the two shores of the upper sea.
        const count=fine?31:detail?14:6;
        for(const j of sidesOfMask){
            arcRail(body,[0,1.348,-.489],1.427,.329,j*PI*.064,j*PI*.936,.082,ink,count);
            if(detail){
                arcRail(body,[0,1.348,-.402],1.427,.283,j*PI*.072,j*PI*.928,.024,gold,count);
                for(let k=0;k<6;k++){
                    const x=(k+.361)*.221;
                    spindle(body,[j*x,1.348,-.45],[j*x,1.348-.302*sqrt(1-x*x/2.13),-.41],.023,gold);
                }
            }
        }
        body.beam([-1.511,1.344,-.324],[1.511,1.344,-.324],.024,gaze);
    }else if(n===4){
        for(const s of sidesOfMask){
            const p=[s*1.196,.563,-.356],top=[s*1.199,1.453,-.362];
            body.beam(top,[0,1.611,-.362],.045,gold);
            body.ring(p,.459,.058,gold,[7,13,27][detail]);
            if(detail){
                arcRail(body,p,.446,.339,-PI,0,.167,ink,fine?17:9);
                spindle(body,top,plus(p,Y,.477),.016,gold);
                jewel(body,plus(p,Y,-.578),.127,bone);
                if(fine)for(let j=0;j<9;j++){
                    const q=ax(Z,j*PI/8);
                    carven(body,add(p,rotate(q,[.457,0,0])),add(p,rotate(q,[.539,0,.066])),.039,.043,gold);
                }
            }
        }
        jewel(body,[0,1.611,-.377],.143,gaze);
    }else{
        const pivot=[0,.479,-.422];
        body.ring(pivot,.93,.047,gold,[10,21,42][detail]);
        if(detail)body.ring(pivot,1.06,.024,bone,fine?41:19);
        if(fine)for(let i=-15;i<=15;i++){
            const q=ax(Z,i*.153);
            body.box(add(pivot,rotate(q,[0,.989,.016])),[.016,i%4?.079:.228,.027],gold,q);
        }
    }
    return {head,body,sides};
}
function resident(b,fx,item,t,cam,far){
    const n=item.type,spot=item.p,delta=sub(cam.eye,spot),distance=len(delta);
    const detail=far?0:distance<14?2:1;
    const id=n*3+detail,parts=residentParts[id]??=buildVoice(n,detail);
    const cycle=t*(n===2?1.57:1.022)+n,breath=sin(cycle),nod=cos(cycle*.721);
    const p=plus(spot,Y,.072*breath),turn=ax(Y,atan2(delta[0],delta[2]));
    if(b.robes)b.robes.push({n,spot:p,turn,detail});
    b.at(p,turn);
    b.stamp(parts.body);
    const tilt=clamp(-delta[1]/max(.3,distance),-.271,.381);
    b.stamp(parts.head,[0,(n===4?.503:.391)+.028*breath,.116],
        qxyz(.083+tilt*.77+.041*nod,.087*sin(cycle*.419),.031*breath));
    for(const {s,hand,wrist,angle} of parts.sides){
        const motion=sin(cycle*.861+s*.61);
        const root=plus(wrist,Y,(n===2&&s<0?.054:.028)*motion);
        b.stamp(hand,root,qxyz(.058*breath,s*.147*nod,angle+.046*motion),n===2?.859:1);
        if(n===1&&s<0&&detail){
            const point=add(root,[.202,.194,.126]);
            b.beam(point,[.209,-.752,.581],.021,M.red);
            b.beam([.209,-.752,.581],[.756,-.359,.722],.019,M.red);
        }
    }
    b.at();
    const col=PALETTE[voiceLight[n]];
    fx.glow(plus(p,Y,.294),3.56,col,.167);
    for(let j=0;j<(detail?13:3);j++){
        const a=j*2.399+t*.268,l=1.264+.548*cos(t*.513+j),y=mod(j*1.22+t*.519,4.8);
        fx.glow(add(spot,[l*cos(a),y-1.938,l*sin(a)]),.036+.069*sin(y*.624),col,.629);
    }
}
