// Each animal is one indexed mesh per detail level. Attached parts share
// one palette of articulated transforms. Each surface keeps its own UV chart.
const PELAGIC=[
    ['眠螺',0x321f50,0xb94852,0xffb759,0xf4a650,[6.42,5.05,.26]],
    ['夜航鳐',0x071638,0x086790,0x67fff4,0xa293ff,[11.41,5.18,.25]],
    ['绯甲',0x380f28,0xc53836,0xffb84c,0xfb6346,[7.66,5.16,.18]],
    ['负礁鲸',0x091e35,0x246269,0x44fcd7,0xff7152,[9.39,5.69,.7]],
    ['穿潮',0x241443,0x6536ad,0x8df7fe,0xff6085,[7.24,7.24,0]],
    ['灯海月',0x19113c,0x833d9f,0x5bffe4,0xff8ac5,[6.72,5.95,.14]],
    ['双生蝶',0x03243b,0x057e85,0x7ffff5,0xff9c49,[7.62,6.27,0]],
    ['司辰者 · 溟冠',0x141036,0x543388,0x44eaf5,0xff718e,[11.43,7.72,1.22]]
];
const shoalColors=PELAGIC.map(row=>new Float32Array(row.slice(1,5).flatMap(c=>[c>>16,c>>8&255,c&255].map(n=>n/255))));
const shoalName=(kind,opts)=>opts?.pelagic?PELAGIC[kind][0]:ENEMIES[kind].name;
const mantleCurve=(p,a,b,z)=>t=>{
    const u=1-t;
    return [0,1,2].map(i=>p[i]*u*u*u+3*t*u*(a[i]*u+b[i]*t)+z[i]*t*t*t);
};
function growMantle(kind,detail,rigOnly=false){
    const fine=detail===2,mid=detail>0,amount=[.265,.58,1][detail];
    const xyz=[],triangles=[],joints=[()=>[O,ID]],sides=[-1,1];
    let bone=0;
    const bind=fn=>{bone=joints.push(fn)-1};
    const root=()=>{bone=0};
    const hinge=(anchor,turn)=>bind(m=>{
        const q=turn(m);
        return [sub(anchor,rotate(q,anchor)),q];
    });
    function grid(w,h,part,point,flex=0,phase=0){
        if(rigOnly)return;
        const start=xyz.length/12;
        w=max(3,round(w*amount));h=max(2,round(h*amount));
        for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
            const u=i/w,v=j/h,p=point(u,v);
            xyz.push(...p,0,0,0,u,v,part,bone,flex*v*v,phase-v*4.3);
            if(i<w&&j<h){
                const k=start+j*(w+1)+i;
                triangles.push(k,k+1,k+w+1,k+1,k+w+2,k+w+1);
            }
        }
        for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
            const k=(start+j*(w+1)+i)*12;
            const du=(i>0?12:0),dv=(j>0?(w+1)*12:0);
            let a=k-du,b=i===w?k:k+12;
            const c=k-dv,d=j===h?k:k+12*(w+1);
            if(i===0||i===w){
                // Unwrap UVs without breaking the normals along closed seams.
                const other=k+(i?-1:1)*w*12;
                if(abs(xyz[k]-xyz[other])+abs(xyz[k+1]-xyz[other+1])+abs(xyz[k+2]-xyz[other+2])<1e-6){
                    if(i===0)a=other-12;else b=other+12;
                }
            }
            const x=xyz[b]-xyz[a],y=xyz[b+1]-xyz[a+1],z=xyz[b+2]-xyz[a+2];
            const r=xyz[d]-xyz[c],s=xyz[d+1]-xyz[c+1],t=xyz[d+2]-xyz[c+2];
            let nx=y*t-z*s,ny=z*r-x*t,nz=x*s-y*r;
            let l=hypot(nx,ny,nz);
            if(l<1e-12){nz=l=1;nx=ny=0}
            xyz[k+3]=nx/l;xyz[k+4]=ny/l;xyz[k+5]=nz/l;
        }
    }
    function pearl(p,d,mat=7,q=ID,n=12){
        const radii=typeof d==='number'?[d,d,d]:d;
        grid(n,n*.67,mat,(u,v)=>{
            const h=(v-.5)*(PI-.005),c=cos(h),a=u*TAU;
            const pt=[radii[0]*cos(a)*c,radii[1]*sin(h),radii[2]*sin(a)*c];
            return add(p,q===ID?pt:rotate(q,pt));
        });
    }
    // Parallel transport avoids twisting a curved tube at vertical tangents.
    function tube(path,r,mat=2,h=13,w=7,flex=0,phase=0,flatten=1){
        let tangent,side,up,center,radius,last=-1;
        grid(w,h,mat,(u,v)=>{
            if(last!==v){
                last=v;
                center=path(v);
                tangent=norm(sub(path(min(v+.001,1)),path(max(0,v-.001))));
                if(!side)side=abs(tangent[2])>.94?X:Z;
                up=norm(cross(tangent,side));side=cross(up,tangent);
                radius=typeof r==='function'?r(v):r;
            }
            const a=u*TAU;
            return plus(plus(center,up,radius*cos(a)),side,flatten*radius*sin(a));
        },flex,phase);
    }
    function horn(a,b,c,z,r,mat=2,n=15,flex=0){
        const path=mantleCurve(a,b,c,z);
        tube(path,v=>r*pow(1.012-v,.754)*(1+.061*sin(46*v)),mat,n,9,flex,a[0]);
        return path;
    }
    // A fluted membrane with separate marginal spines and glowing striae.
    function fan(from,to,mat=4,rays=9,ruffle=.045,vein=.026,bulge=.121){
        const sheet=(u,v)=>{
            const p=lerp3(from(u),to(u),v),f=sin(PI*u),wave=cos(u*rays*TAU);
            p[2]+=bulge*sin(v*PI)*f+ruffle*wave*v;
            return p;
        };
        grid(4*rays,12,mat,sheet);
        for(let j=0;j<=rays;j++){
            const edge=j===0||j===rays,u=j/rays;
            if(!edge&&(!mid||(!fine&&j%2)))continue;
            tube(v=>sheet(u,v),v=>vein*(1.17-.88*v)*(edge?1.62:1),edge?2:j%3?1:6,9,5);
            if(fine&&!edge)pearl(sheet(u,.883),vein*1.52,6,ID,7);
        }
        if(mid)tube(u=>sheet(u,.987),vein*.56,6,rays*4,4);
        return sheet;
    }
    function plume(a,b,c,z,width,mat=4,flute=0,tilt=0){
        const path=mantleCurve(a,b,c,z);
        const at=norm(sub(z,a)),out=norm(cross(at,abs(at[2])>.98?X:Z));
        const side=rotate(ax(at,tilt),out),back=norm(cross(side,at));
        const shape=(u,v)=>{
            const x=2*u-1,f=pow(max(0,sin(v*PI)),.66)*(.69+.56*v);
            const w=width*f*(1+.053*sin(21*v+4*u));
            return plus(plus(path(v),side,x*w),back,w*(.29*(1-x*x)+.081*cos(x*12+v*7)));
        };
        grid(flute?12:7,flute?19:12,mat,shape);
        if(mid&&flute){
            tube(t=>shape(.5,t),v=>width*.092*(1.025-v),flute,12,5);
            if(fine)for(const i of [0,1])tube(t=>shape(i,t),width*.031,10,14,4);
        }
    }
    function trail(p,z,r,mat=5,bow=.35,i=0){
        const path=mantleCurve(p,add(p,[bow,.08,-.56]),add(z,[-bow*1.32,.67,.35]),z);
        tube(path,v=>r*(1.02-v*.96)*(1+.166*sin(v*25)),mat,19,6,.158,i*1.332);
        if(fine)tube(path,v=>r*(.54-.25*v),6,19,4,.158,i*1.332,.43);
    }
    function jewelEye(p,k,glowing=8){
        const side=abs(p[0])>.01;
        const lens=glowing===6?14:kind===3||kind===0||kind===1?13:kind===5||kind===4||side&&kind===6?14:12;
        const h=side&&kind===7?.797:[.69,.7,.91,.594,1,1,1.21,1.24][kind];
        const slope=side?Math.sign(p[0])*(kind===7?.42:kind===3?.233:kind===2?-.31:0):0;
        const tilt=ax(Z,slope);
        const curved=(x,y,z)=>add(p,rotate(tilt,[x*k,y*k*h,z*k]));
        const iris=(z,x,y,d,mat,n)=>pearl(curved(0,0,z),[k*x,h*k*y,d*k],mat,tilt,n);
        iris(0,1,.968,.667,3,23);
        iris(.205,.909,.837,.594,side?1:2,22);
        iris(.423,.794,.71,.487,9,21);
        iris(.552,.747,.65,.517,lens,32);
        if(mid){
            for(const s of sides){
                const brow=u=>curved(cos(u*PI)*1.172,s*(.685*pow(sin(u*PI),1.411)+.128),.425+.196*sin(u*PI));
                tube(brow,v=>k*(.014+.113*sin(v*PI)),kind===2||kind===0?1:10,25,7);
                if(fine)for(let j=2;j<11;j++){
                    const a=j*PI/12;
                    pearl(curved(.93*cos(a),s*(.869*sin(a)+.056),.486),k*.039,j%3?10:6,ID,7);
                }
            }
        }
    }
    function rosette(p,r,n,mat=11){
        for(let j=0;j<n;j++){
            const a=j*TAU/n,d=[cos(a),sin(a),.154];
            pearl(plus(p,d,r*.625),[r*.26,r*.634,.205*r],mat,ax(Z,a-PI/2),8);
        }
        pearl(plus(p,Z,.18*r),.372*r,6);
    }

    if(kind===0){
        // A living ammonite. The rim of the last whorl grows into the
        // hood, while ten unequal arms unfurl from beneath the operculum.
        const shell=t=>{
            const r=.117+1.527*pow(t,1.96),h=-.72+(t-1)*TAU*1.89;
            return [r*cos(h)-.346,r*sin(h)+.63,-.293+.177*t];
        };
        const width=t=>.045+.646*t*t;
        tube(shell,t=>width(t)*(1+.041*sin(211*t)),2,166,23);
        if(mid)for(let i=0;i<34;i++){
            const t=.286+i*.02087,k=width(t),h=-.72+(t-1)*TAU*1.89;
            const ridge=f=>{
                const a=(f-.5)*PI*1.35,r=k*1.036;
                return add(shell(t+.003*cos(a)),[r*sin(a)*cos(h),r*sin(a)*sin(h),r*cos(a)]);
            };
            tube(ridge,k*(i%4?.043:.091),i%4?1:10,13,5);
            if(i%2===0)pearl(ridge(.73),.083*k,6);
        }
        pearl([-.346,.63,-.42],[.762,.694,.562],3);
        for(let j=0;j<13;j++){
            const t=.691+.0187*j,p=shell(t),h=-.72+(t-1)*TAU*1.89;
            const d=[cos(h),sin(h),0],along=[-d[1],d[0],0],size=width(t);
            horn(plus(p,d,size*.83),plus(p,d,size*1.451),plus(plus(p,d,1.478*size),along,.24),plus(plus(p,d,1.446*size),along,.517),.131,2,12);
        }
        pearl([.281,-.172,.057],[1.12,.82,.992],1,ID,24);
        for(const s of sides){
            for(let j=0;j<6;j++){
                const f=j/5,x=s*(.41+f*.424),a=[x,-.379+.588*f,.41-f*.166];
                const b=[s*(.473+1.94*f),-.686+.769*f,.674];
                const c=[s*(1.876+2*f),-2.542+3.03*f,.493];
                const z=[s*(.9+2.3*f),-1.715+2.497*f,.2-.921*f];
                hinge(a,m=>ax(Z,s*(.097*sin(m.u*1.74+j)+m.load*(.189+.06*f))));
                const arm=horn(a,b,c,z,.169+.066*f,j%2?1:0,24,.098);
                if(mid)for(let n=1;n<(fine?10:6);n++){
                    const t=n/(fine?11:7),r=.088*(1-.77*t);
                    const p=plus(arm(t),Z,r*1.91);
                    pearl(p,[r,r*.81,r*.614],n%4?2:6,ID,7);
                }
            }
            root();
            horn([s*.59,-.316,.648],[s*1.74,-.253,.682],[s*2.84,1.16,.122],[s*2.079,1.664,-.1],.08,10);
        }
        pearl([0,.338,.455],[.913,.344,.646],2,ax(Z,-.076),22);
        jewelEye(...REEF_LENSES[kind]);
    }else if(kind===1){
        // A pelagic ray. The leading edge is convex in plan as well
        // as in elevation. Each lobe shares the rolling wing stroke.
        pearl([0,.083,-.5],[1.14,.49,1.93],0,ID,26);
        for(const s of sides){
            hinge([s*.39,0,0],m=>qxyz(0,.065*s*cos(m.u*2.77),s*(.224*sin(m.u*2.77)+.341*m.load)));
            const near=t=>[s*(.37+.48*sin(PI*t)),.152*sin(t*PI),1.159-3.6*t];
            const outer=mantleCurve([s*.583,.078,1.267],[s*2.46,.57,1.211],[s*3.979,2.12,-.52],[s*5.654,1.952,-1.681]);
            const inner=mantleCurve([s*.494,-.29,-2.214],[s*2.854,-2.277,-3.769],[s*3.35,.634,-2.983],[s*5.654,1.952,-1.685]);
            const skin=(u,v)=>{
                let p=lerp3(outer(v),inner(v),u);
                const f=sin(PI*u)*(1-v);
                p[1]+=.568*f+.092*sin(63*u+v*6)*f;
                p[2]+=.144*f;
                return p;
            };
            grid(50,28,5,skin);
            tube(outer,v=>.232*(1.05-v),0,22,11);
            tube(inner,v=>.099*(1.04-v),2,22,7);
            for(let j=0;j<=13;j++){
                const u=j/14;
                if(mid)tube(t=>skin(u,t),v=>(1.05-v)*.049,j%3?0:10,21,5);
                const p=inner(u);
                plume(lerp3(p,outer(u),.441),p,add(p,[s*.173,-.605,-.659]),
                    add(p,[s*.426,-.493-.51*sin(u*PI),-1.134]),.233*(1-.44*u),j%2?4:5);
                if(j<2)continue;
                const r=.135*(1-.593*u),q=outer(u);
                pearl(plus(q,Z,r*.987),r,6);
            }
            for(let j=0;j<4;j++){
                const v=.38+j*.119;
                trail(plus(inner(v),Y,.041),[s*(1.264+j*.463),-1.414+.22*j,-4.321-j*.469],.049,6,s*.38,j);
            }
            root();
            const hornTip=[s*.983,.713,1.853];
            horn([s*.663,-.14,.574],[s*1.095,-.439,1.829],[s*1.625,.592,1.824],hornTip,.247,2);
            pearl(hornTip,.107,6);
            for(let j=0;j<5;j++){
                const f=j/5;
                horn([s*(.32+.17*f),.23,-.461-j*.23],[s*.6,.5,-.6-j*.23],[s*.5,.61,-.64-j*.23],[s*.333,.83-j*.095,-1.37-j*.23],.144,1);
            }
            tube(u=>near(.1+.81*u),.081,10);
        }
        trail([0,0,-2.039],[.24,-1.368,-7.45],.154,1,.75,3);
        jewelEye(...REEF_LENSES[kind]);
    }else if(kind===2){
        // Crab in lacquered plates. The two luminous knuckles are bound
        // to the same hinges as the attackable seals in the other form.
        pearl([0,.058,-.277],[1.571,.882,.992],1,ID,26);
        for(const s of sides){
            for(let j=0;j<4;j++){
                const f=j/3,a=[s*(.64+f*.437),-.179,-.592+j*.264];
                hinge(a,m=>ax(Z,s*(.089*sin(m.u*2.567+j*.987)+.159*m.load)));
                const knee=[s*(1.613+f*1.36),-.861+f*.927,-1.044+.449*j];
                const tip=[s*(1.278+1.826*f),-2.094+.387*f+.12*sin(j*3),.254+.253*j];
                tube(t=>lerp3(a,knee,t),v=>.115+.081*sin(v*PI),0,6,8);
                pearl(knee,.194,2);
                horn(knee,plus(knee,X,.564*s),plus(tip,Y,.52),tip,.217,1,16);
                if(mid)horn(knee,plus(knee,Y,.312),plus(knee,X,.49*s),add(knee,[s*.491,.393,0]),.155,2);
            }
            bind(m=>m.hinge(s));
            const pin=[s*1.536,-.147,.536],hand=[s*2.171,.328,.199];
            tube(t=>lerp3([s*.65,-.367,-.362],hand,t),v=>.212+.103*sin(PI*v),0,9,12);
            pearl(hand,[.683,.863,.614],1,ax(Z,-s*.492),22);
            const hook=horn(hand,[s*3.275,.49,.43],[s*3.631,1.955,.366],[s*2.228,2.325,.157],.563,1,27);
            const finger=horn(hand,[s*1.773,.917,.33],[s*1.491,1.424,.185],[s*2.042,1.979,.176],.367,2,18);
            for(let i=0;i<6;i++){
                const t=i*.103+.197,p=hook(t),p2=finger(t);
                horn(p,plus(p,Y,.11),plus(p,X,-s*.267),add(p,[-s*.48,.134,.05]),.122,2);
                if(mid)pearl(plus(p2,X,.143*s),.091,1,ID,9);
                if(mid)pearl(plus(p,Z,.429*(1-t)),.051,6,ID,8);
            }
            jewelEye(pin,.389);
            root();
            for(let i=0;i<5;i++){
                const p=[s*(.6+.178*i),.671-.132*i,-.13];
                horn(p,plus(p,Y,.47),plus(p,X,s*.45),add(p,[s*.42,.552,-.313]),.224,2);
            }
            const top=[s*.64,.996,.48];
            horn([s*.472,.041,.51],top,top,[s*.814,1.211,.433],.115,0);
            pearl(top,.171,3);pearl(plus(top,Z,.092),.11,6);
            trail([s*.494,.285,.612],[s*1.166,2.093,-.352],.049,10,-s*.774);
        }
        for(let i=0;i<4;i++)pearl([0,-.711-i*.164,.038],[.711-.13*i,.187,.478-.092*i],i%2?1:2,ID,17);
        jewelEye(...REEF_LENSES[kind]);
    }else if(kind===3){
        // A shell reef grows up the back of a whale. The grooves meet
        // beneath the chin, with the flukes rising behind the reef.
        const hull=t=>[0,.061-.295*sin(PI*t)+1.66*t*t,1.168-5.895*t];
        tube(hull,t=>.24+1.48*pow(1-t,.68)*smooth(-.058,.21,t),0,38,31,0,0,.69);
        pearl([0,.048,.115],[1.46,.892,1.143],1,ID,29);
        pearl([0,-.485,.231],[1.452,.734,1.062],2,ID,26);
        for(let j=-10;j<=10;j++){
            if(!mid&&j%2)continue;
            const f=j/10;
            tube(t=>{
                const h=(.017+.416*t)*PI;
                return [1.422*f*cos(h),-.485-.751*sin(h),.231+1.094*sqrt(1-.946*f*f)*cos(h)];
            },.026,j%3?0:6,11,6);
        }
        tube(t=>{const h=(t-.5)*PI;return [sin(h)*1.444,-.43+.113*cos(2*h),.246+1.019*cos(h)]},.119,3,32,9);
        for(const s of sides){
            hinge(hull(.865),m=>ax(X,.28*sin(m.u*1.44)));
            plume(hull(.88),[s*.704,2.015,-5.648],[s*2.423,2.04,-5.08],[s*2.832,2.593,-4.676],.59,5,2,.563*s);
            bind(m=>m.hinge(s));
            const pin=[s*1.469,.389,-.09];
            plume([s*.814,.302,-.389],[s*1.988,-.396,-.035],[s*3.44,-1.669,-2.149],
                [s*4.648,-.951,-2.196],.664,5,10,s*.327);
            for(let j=0;j<7;j++){
                const f=j/7,p=[s*(1.32+f*2.898),.084-1.1*f,-.219-1.75*f];
                plume(p,plus(p,X,.271*s),add(p,[s*.63,-.781,-.397]),add(p,[s*.692,-.963+.311*f,-.885]),.202,4);
                pearl(p,.106-.057*f,6,ID,8);
            }
            jewelEye(pin,.491);
            root();
            for(let j=0;j<5;j++){
                const f=j/5,p=[s*(.491+.43*sin(f*PI)),.467+.447*f,-.711-j*.462];
                const tip=add(p,[s*(.951+.518*cos(j)),2.013+.528*sin(j*7.43+s),-.073]);
                const trunk=horn(p,add(p,[s*.194,.53,.24]),add(tip,[-s*.372,-.17,.179]),tip,.168,11);
                for(let i=0;i<(mid?6:3);i++){
                    const a=trunk(.29+i*.103),h=i*2.41+j;
                    const end=add(a,[cos(h)*.708,.611+.217*sin(i),sin(h)*.459]);
                    horn(a,plus(a,X,.177*cos(h)),plus(end,Y,-.34),end,.085,11,9);
                    if(mid)pearl(end,.059,6,ID,7);
                    if(fine){
                        const branch=lerp3(a,end,.44);
                        const twig=add(branch,[.229*cos(h+1.42),.438,.241*sin(h+1.42)]);
                        horn(branch,branch,plus(twig,Y,-.167),twig,.049,11,8);
                    }
                }
                if(mid)rosette(plus(p,Y,.374),.317,8,j%2?2:4);
            }
            for(let i=0;i<6;i++){
                const p=[s*(1.03-i*.077),.56-.11*i,.704+.086*i];
                pearl(p,[.104,.081,.053],6);
            }
        }
        jewelEye(...REEF_LENSES[kind]);
    }else if(kind===4){
        // Three folding sail fins are counterweighted by the narrow bill.
        tube(t=>[0,0,1.013-4.682*t],v=>.12+.767*pow(sin(v*PI),.72)*(1-v),1,24,18);
        for(let j=0;j<3;j++){
            const angle=TAU*j/3;
            bind(m=>[O,qm(ax(Z,shuttleRoll(m.a,m.u,m.ready)+angle),ax(X,.084-.939*(m.a.dash?1:m.load)))]);
            const near=mantleCurve([0,.164,.974],[.1,.609,.426],[.16,.721,-1.238],[.32,.126,-2.9]);
            const far=mantleCurve([0,.64,1.404],[-.71,2.31,.81],[-.849,3.714,-1.147],[1.504,3.03,-3.27]);
            const sheet=fan(near,far,4,13,.071,.049,.3);
            horn([0,.271,.27],[-.174,1.956,.481],[-1.239,3.464,-.714],[-1.511,3.414,-2.163],.171,2);
            for(let i=0;i<7;i++){
                const f=i/7,p=sheet(.31+.68*f,.89);
                plume(sheet(.28+.68*f,.32),p,add(p,[.281,.43,-.241]),add(p,[.519,.483,-.56-i*.164]),.16,5,i%2?0:6);
                if(mid)pearl(sheet(f,.756),.116*(1-f*.5),6,ID,8);
            }
            horn([0,.216,-.476],[0,.757,.384],[-.157,.618,1.671],[-.088,.107,2.582],.192,10);
            trail([.165,.18,-2.684],[.35,1.184,-5.606],.091,6,.361,j);
        }
        root();
        jewelEye(...REEF_LENSES[kind]);
    }else if(kind===5){
        // A scalloped bell and a second pleated skirt above twenty-four
        // independently undulating arms. They contract to cast a heal.
        bind(m=>{
            const k=.97+.046*cos(m.u*2.96)-.141*m.load;
            return [[0,.31*(1-k)+.359*m.load,0],ID,k];
        });
        const bell=(u,v)=>{
            const a=TAU*u,h=(.008+.535*v)*PI,edge=pow(v,5);
            const r=sin(h)*1.798*(1+.037*cos(a*14))+.411*edge;
            return [r*cos(a),.431+1.773*cos(h)+.155*cos(a*14)*edge,r*sin(a)];
        };
        grid(100,27,4,bell);
        for(let i=0;i<14;i++){
            const t=i/14;
            tube(v=>bell(t,v),v=>.023+.046*sin(v*PI),i%2?6:2,26,7);
            const rim=bell(t,1);
            pearl(rim,.133,i%2?2:6);
            for(let j=1;j<(fine?8:mid?5:1);j++)pearl(bell(t+.036,.19+.104*j),.032+.008*j,6,ID,7);
        }
        tube(t=>bell(t,1),.065,6,91,6);
        grid(91,9,5,(u,v)=>{
            const a=TAU*u,p=bell(u,.91),r=.671*v+.103*sin(28*a)*v;
            return add(p,[cos(a)*r,-v*(.353+.223*sin(a*14)),sin(a)*r]);
        });
        for(let j=0;j<24;j++){
            if(!mid&&j%2)continue;
            const h=TAU*j/24;
            const path=t=>{
                const r=1.347+.628*sin(4*t+j*2.53)*t+.447*t;
                const a=h+t*.731;
                return [cos(a)*r,.465-(2.19+1.112*cos(j*2.67))*t,sin(a)*r-.419];
            };
            tube(path,v=>(.094+.027*sin(21*v))*(1.042-v),j%4?j%3?5:11:6,24,7,.245,j);
            if(j%3===0)grid(9,28,4,(u,v)=>{
                const p=path(v),f=sin(v*PI)*(.19+.041*cos(v*41))*(u*2-1);
                return add(p,[sin(v*11+h)*f,0,cos(v*11+h)*f]);
            },.245,j);
        }
        root();
        pearl([0,.058,.12],[.95,1.033,.919],3,ID,22);
        for(const s of sides){
            hinge([s*.584,.25,0],m=>ax(Z,s*(.076*cos(m.u*3.1)+.343*m.load)));
            const ribbon=horn([s*.276,.591,.33],[s*2.978,.658,1.47],[s*3.027,-3.484,.768],[s*3.369,-1.462,.092],.141,11,36);
            if(mid)for(let j=2;j<14;j++)pearl(ribbon(.071*j),.146-.0073*j,j%2?2:6,ID,8);
        }
        root();
        jewelEye(...REEF_LENSES[kind]);
    }else if(kind===6){
        // Paired sea butterflies share a single half-turn transform.
        bind(m=>m.hinge(1));
        for(const s of sides){
            for(const lower of [false,true]){
                const d=lower?-1:1;
                const inset=u=>[s*(.183+.298*sin(PI*u)),d*u*.729,-.164-u*.631];
                const outer=lower?
                    mantleCurve([s*3.191,.082,-.611],[s*3.792,-1.96,-.897],[s*1.388,-1.422,-.677],[s*1.413,-2.992,-.108]):
                    mantleCurve([s*3.191,-.062,-.615],[s*3.894,1.432,-.562],[s*2.76,3.109,-.832],[s*.648,2.332,.113]);
                const margin=u=>{
                    const p=outer(u),f=.09*cos(PI*22*u);
                    return add(p,[s*f,d*f,.39*sin(PI*u)]);
                };
                const sheet=fan(inset,margin,lower?4:5,11,.147,.045,.256);
                for(let j=0;j<10;j++){
                    const f=j/10,p=sheet(f,.94);
                    const end=add(p,[s*(.321-.389*f),d*(.221+.145*sin(f*4)),.028]);
                    plume(sheet(f,.625),p,end,end,.155,lower?5:4);
                    if(mid){
                        const dot=sheet(f,.786);
                        pearl(plus(dot,Z,.078),[.089,.113,.061],10,ID,8);
                        pearl(plus(dot,Z,.117),.061,6,ID,7);
                    }
                }
                trail(margin(.812),[s*(lower?1.981:3.115),d*3.115,-1.542],.076,6,s*.511,d);
            }
            const pin=[s*2.31,0,-.104];
            tube(v=>[s*(.26+v*2.669),.115*sin(v*PI),.036-.145*v],v=>.144-.091*v,10,14,8);
            pearl(plus(pin,Z,-.129),[.81,.763,.329],1,ID,20);
            jewelEye(pin,.488);
            for(let j=0;j<5;j++){
                const p=[s*(.24+.061*j),.53,.181];
                horn(p,add(p,[s*.512,.887,.305]),[s*(.67+.25*j),1.849,.047],[s*(.821+.24*j),2.165-.123*j,-.695],.093,2,18);
            }
            plume([0,.2,0],[s*.738,1.479,.231],[s*.281,2.157,.094],[s*.183,3.11,-1.115],.197,4,6);
        }
        for(let i=0;i<7;i++)pearl([0,-.698-.211*i,-.344*i],[.359-i*.04,.438,.633],i%2?1:2,ID,14);
        jewelEye(...REEF_LENSES[kind]);
    }else{
        // The queen wears an ivory hood between two branching antlers.
        // Behind her, overlapping gills close in sequence when she wakes.
        pearl([0,.263,-.836],[1.534,1.712,1.236],0,ID,30);
        pearl([0,.961,.085],[.581,.744,.43],3,ID,25);
        pearl([0,-.379,.04],[1.087,.996,.627],1,ID,30);
        for(const s of sides){
            // A fan of individual, cupped, ribbed gills, with a long filament
            // and an eye at the top of each. Phase II separates their tips.
            for(let j=0;j<8;j++){
                const h=(.097+j*.228)*s,r=4.931+.424*sin(j*2.38);
                const width=.572+.293*sin(j*.34);
                bind(m=>{
                    const open=smooth(.024*j,.784+.024*j,m.spread);
                    const breath=.042*sin(m.u*1.628-.56*j);
                    const arch=.74*(1-m.unfold)+.42*(1-open)+breath+.055*m.load;
                    const yaw=-(h*(.76+.24*open)+s*(.087*m.load+breath*.415));
                    const scale=(.718+.282*open)*(.638+.362*m.unfold);
                    return [[s*.109,.444,-1.125-.104*j],qm(ax(Z,yaw),ax(X,-arch)),scale];
                });
                const bow=u=>.24*sin(u*PI)+.282*u;
                const rib=t=>[s*bow(t),r*t,-.497*sin(PI*t)+.41*t];
                const tissue=(u,v)=>{
                    const f=(u*2-1)*pow(sin(v*PI),.711);
                    return add(rib(v),[f*width*(.791+.541*v),-.53*f*f,.092*cos(u*TAU*6)*f+.241*f*f]);
                };
                grid(25,26,j%3?5:4,tissue);
                tube(rib,v=>.143*(1.05-v),2,24,8);
                for(let i=0;i<7;i++){
                    if(!mid&&i%3)continue;
                    const u=i/6;
                    tube(v=>tissue(u,v),v=>(.03+.018*sin(v*PI))*(1.01-v*.694),i%3?10:6,19,5);
                }
                const p=rib(.811);
                pearl(p,[.255,.465,.196],1,ax(Z,-s*.145),13);
                pearl(plus(p,Z,.118),[.163,.275,.118],11,ax(Z,-s*.145),11);
                pearl(plus(p,Z,.201),[.067,.183,.081],6,ID,9);
                horn(rib(.916),rib(1),[s*.489,r+.489,.496],[s*.067,r+.57,.242],.067,6,10,.123);
            }
            // The shoulder valves track the combat dials exactly.
            bind(m=>m.hinge(s));
            const socket=[s*2.522,.541,.029];
            pearl([s*1.815,.531,-.094],[1.211,.679,.741],1,ax(Z,.229*s),23);
            for(let j=0;j<11;j++){
                const h=-1.239+j*.274,d=[s*cos(h),sin(h),-.263];
                const p=plus(socket,d,.445);
                plume(p,plus(socket,d,.975),plus(socket,d,1.344),add(plus(socket,d,1.603+.236*sin(j*3.53)),[-s*.108,.43,-.382]),.25,j%2?4:2,6);
            }
            jewelEye(socket,.793);
            // Lateral arms rise before impact, scull with the sweep,
            // and recoil at each of the two expanding tide fronts.
            const wrist=[s*1.013,-.328,-.134];
            hinge(wrist,m=>{
                const {a,u,load}=m;
                const move=a.move==='rest'?a.previous||'rest':a.move;
                const active=a.clock-CLOCK_MOVES[a.move].time;
                const sweep=move==='sweep'?1.62*a.side*((a.move==='rest'?1:clamp(active/CLOCK_MOVES.sweep.active))-.5)*load:0;
                const recoil=a.move==='tide'?
                    .614*(exp(-38*active*active)+exp(-38*(active-1.36)**2)):0;
                const lift=({wake:-.487*(1-m.unfold),toll:1.181,fan:.337,sweep:.151,tide:.209,rest:-.16,split:.91*sin(PI*m.spread)})[move];
                const reach=move==='tide'?.327:move==='fan'?.48:.74;
                return qxyz(.104*cos(u*1.55),sweep-s*(.081+reach*load),s*(.076*sin(u*2.147)+lift*(move==='split'||move==='wake'?1:load)-recoil));
            });
            const arm=mantleCurve(wrist,[s*2.101,-1.311,.532],[s*3.865,-1.754,-.454],[s*4.268,-.307,1.241]);
            tube(arm,v=>(.39-.218*v)*(1+.073*cos(v*54)),1,36,15);
            for(let j=0;j<13;j++){
                const t=j/15,k=.398-.201*t,p=arm(t);
                const ridge=add(p,[s*.02,-.121,k*.79]);
                pearl(ridge,[k*.56,k*.404,k*.504],2,ID,11);
                if(mid)pearl(plus(ridge,Z,.447*k),k*.27,j%3?10:6,ID,7);
                if(j%2===0)horn(p,plus(p,Y,-.31),plus(p,X,s*.647),add(p,[s*.61,-.687,.05]),.164,11);
            }
            fan(v=>arm(.127+.773*v),v=>add(arm(.127+.773*v),[s*(.244+.171*v),-.65*sin(v*PI),-.616]),5,7);
            for(let i=0;i<5;i++){
                const f=i/4;
                const tip=[s*(3.17+2.207*f),.227+.83*sin(f*PI),1.864-.87*f];
                const finger=horn(arm(.969),[s*(4.103+f*.409),.675,1.63],[s*(2.817+2.94*f),-.861,2.73],tip,.108,2,22,.079);
                if(mid)pearl(finger(.676),.082,6);
            }
            root();
            // Layered mask, split mandibles and a reef growing in the temples.
            for(let i=0;i<5;i++){
                const f=i/5;
                const p=[s*(.218+.163*i),.586-.127*i,.591-.149*i];
                plume(p,[s*.52,.994,.93],[s*(.67+.395*i),1.455,.389],
                    [s*(.562+.379*i),2.253-.29*f,-.434],.249+.073*f,2,10,-s*.3);
                horn([s*(.455+.167*i),-.099,-.012],[s*1.76,-.254,.397],[s*.671,-1.166,.901],
                    [s*(.413+.214*i),-1.491-.101*i,.767-.149*i],.208,2);
            }
            for(let j=0;j<3;j++){
                const f=j/3;
                const path=horn([s*(.348+f),.929,.177],[s*(.54+2*f),2.735,-.832],[s*(2.808+f),2.027,-.248],
                    [s*(1.194+3.56*f),4.112-1.283*f,-.593],.237-.107*f,j===1?2:11,31);
                for(let i=0;i<6;i++){
                    const t=.251+i*.112,p=path(t);
                    const side=i%2?1:-1,tip=add(p,[side*s*(.717-.38*t),.781-.267*t,.049]);
                    horn(p,plus(p,X,side*s*.234),add(tip,[-s*side*.258,-.473,.239]),tip,.135-.083*t,11,10);
                    if(mid)pearl(tip,.063,6,ID,7);
                }
            }
            for(let j=0;j<5;j++){
                const k=j*.18;
                trail([s*(.673+k),-.711,-.332],[s*(1.6+k*2),-1.65-.69*k,-2.16-j*.551],.146-k*.074,j%2?4:6,s*1.227,j*1.47);
            }
            horn([s*.051,.89,.574],[s*.747,.874,1.375],[s*.97,1.633,.614],[s*.292,2.604,.162],.195,2,19);
            horn([s*.879,.356,.453],[s*.881,-.152,1.151],[s*.564,-.982,1.18],[s*.043,-1.498,.832],.212,10,19);
        }
        for(const s of sides){
            const edge=t=>[s*(.061+.519*pow(sin(PI*t),.762)),.459+1.723*t,.981-.517*t];
            const midline=t=>[0,.448+1.777*t,1.017-.474*t+.244*sin(PI*t)];
            grid(14,28,2,(u,v)=>lerp3(edge(v),midline(v),u));
            tube(edge,v=>.048+.037*sin(v*PI),10,19,6);
            pearl([s*.314,1.24,.963],[.237,.071,.068],9,ax(Z,.41*s),21);
            pearl([s*.314,1.248,1.021],[.154,.027,.027],6,ax(Z,.41*s),15);
            for(let i=0;i<7;i++){
                const p=[s*(.881+.11*i),.345-.056*i,.473-.031*i];
                plume(p,add(p,[s*.441,.558,.341]),add(p,[s*.362,1.082,.428]),
                    add(p,[s*(.374+.129*i),1.468-.097*i,.101]),.173,1,10);
            }
        }
        jewelEye(REEF_BROW,.243,6);
        jewelEye(...REEF_LENSES[kind]);
        for(let i=0;i<3;i++)pearl([0,1.559+i*.214,.357],[.113,.19,.12],i===1?6:10);
    }
    if(joints.length>48)throw Error('Too many mantle joints');
    return {data:new Float32Array(xyz),indices:new Uint32Array(triangles),joints};
}
function poseMantle(a,eye,t,fall){
    const kind=a.kind;
    const m=kind===KEEPER?{...keeperPose(a),rotation:ax(Y,atan2(a.face[0],a.face[2])),u:t+a.phase}:districtPose(a,eye,t);
    m.a=a;
    if(kind===KEEPER)m.load=m.power;
    m.hinge=s=>{
        const {p,q}=kind===KEEPER?keeperWing(a,s,fall):districtHinge(kind,s,m);
        return [p,q];
    };
    return m;
}
function mantleUniforms(joints,m,values){
    for(let j=0;j<joints.length;j++){
        const [p,q,k=1]=joints[j](m);
        values.set(p,j*8);values[j*8+3]=k;
        values.set(q,j*8+4);
    }
}
function queuePelagic(g,a,eye,t,far,fall=0){
    let detail=far?0:dist(a.pos,eye)<a.radius*19?2:1;
    if(g.quality===0)detail=min(detail,1);
    const m=poseMantle(a,eye,t,fall);
    g.school.push({a,m,detail,fall});
    if(fall>0){
        const color=shoalColors[a.kind].subarray(6,9);
        for(let i=0;i<16;i++){
            const v=[sin(i*5.7),cos(i*1.344)+.547,cos(i*5.7)];
            g.sparks.glow(plus(a.pos,v,a.radius*(.3+fall*2)),a.radius*.451,color,1-fall);
        }
    }
}
function mantleMesh(g,kind,detail){
    const index=kind*3+detail;
    if(g.mantles.has(index))return g.mantles.get(index);
    const gl=g.gl;
    const stream=g.meshes;
    const pending=stream?.take(index);
    if(!pending&&detail&&stream&&!stream.disabled){
        stream.request(index,80+detail);
        if(!stream.disabled){
            // Draw an articulated silhouette even on the first frame. Never
            // disappear, change collision bounds or wait for a high LOD.
            for(let d=detail-1;d>=0;d--){
                const id=kind*3+d;
                if(g.mantles.has(id)||stream.ready.has(id))return mantleMesh(g,kind,d);
            }
            return mantleMesh(g,kind,0);
        }
    }
    const part=pending?growMantle(kind,detail,true):growMantle(kind,detail);
    const data=pending?.vertices||part.data,indices=pending?.indices||part.indices,joints=part.joints;
    if(pending&&joints.length!==pending.count)throw Error('Mantle rig mismatch');
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);
    const vbo=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    for(const [i,count,offset] of [[0,3,0],[1,3,12],[2,4,24],[3,2,40]]){
        gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,count,gl.FLOAT,false,48,offset);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    const mesh={vao,count:indices.length,joints,index};
    g.mantles.set(index,mesh);
    return mesh;
}
function drawSchool(g,c,t,fx){
    const gl=g.gl,p=g.use(g.pelagicProgram,c,t);
    gl.uniform1f(p.uScan,fx.scan??-1);gl.uniform3fv(p.uScanOrigin,fx.scanOrigin||O);
    for(const {a,m,detail,fall} of g.school){
        const {vao,count,joints}=mantleMesh(g,a.kind,detail);
        mantleUniforms(joints,m,g.bones);
        gl.uniform4fv(p.uJoint,g.bones,0,joints.length*8);
        gl.uniform4fv(p.uTurn,m.rotation);
        gl.uniform4f(p.uBody,...a.pos,a.radius*(1-smooth(.18,1,fall)));
        gl.uniform4f(p.uState,clamp(a.flash/.105)*(1-smooth(0,.25,fall)),m.load,m.spread||0,fall);
        gl.uniform2f(p.uCrown,a.kind===KEEPER?1:0,a.move==='rest'?1:0);
        gl.uniform1f(p.uSwim,m.u);gl.uniform3fv(p.uCoat,shoalColors[a.kind]);
        gl.bindVertexArray(vao);
        gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
        g.indices+=count;g.objects++;
    }
}
