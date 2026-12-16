// Flying districts. The square-cut architectural parts use the city's
// twelve-triangle instances, leaving rounded meshes for moving joints.
// Each hierarchy is built once per species and detail level, in local units.
const districtRigs=new Map();
function districtKit(kind,detail,lit){
    const fine=detail===2,mid=detail>0;
    const ash=M.stone,ivory=M.pale,night=M.black,iron=M.iron,bronze=M.gold;
    const sides=[-1,1];
    const part=()=>new Batch(64);
    const block=(b,p,d,m=ash,q=ID,t=1)=>b.box(p,d,m,q,t);
    const rail=(b,p,q,w,m=bronze,h=w,t=1.33)=>b.beam(p,q,w,m,h,t);
    // Hanging cables are polylines with a different tangent at each link.
    function cable(b,a,z,sag,r=.016,lamps=false){
        if(!mid)return;
        const n=fine?12:6;
        let last=a;
        for(let i=1;i<=n;i++){
            const f=i/n,pt=plus(lerp3(a,z,f),Y,-4*f*(1-f)*sag);
            rail(b,last,pt,r,iron,r,1.13);
            if(lamps&&i%3===0&&i<n){
                rail(b,pt,plus(pt,Y,-.12),r*1.28,bronze);
                jewel(b,plus(pt,Y,-.15),.081,lit);
            }
            last=pt;
        }
    }
    function chain(b,p,h,r=.027){
        rail(b,p,plus(p,Y,-h),r,iron);
        if(mid)for(let i=0;i<(fine?6:3);i++){
            const a=plus(p,Y,-h*(i+.5)/(fine?6:3));
            block(b,a,[r*2.16,r*2.3,r*2.16],bronze,D45,1.44);
        }
        const end=plus(p,Y,-h);
        block(b,end,[r*5.8,r*5.8,r*4.16],night,D45);
        jewel(b,plus(end,Z,r*2.19),r*3.73,lit);
        block(b,plus(end,Y,-4.45*r),[r*1.43,r*4.88,r*1.43],bronze);
    }
    // One lightwell set into a recessed facade. Slender fins stand proud
    // of the masonry, catching direct light along a different plane.
    function facade(b,x,y,z,w,h,n,iv=ivory){
        if(!mid)return;
        block(b,[x,y,z],[w,h,.043],night);
        for(let j=0;j<=n;j++){
            const p=x+w*(j/n-.5);
            block(b,[p,y,z+.042],[w*.25/n,h+.057,.098],iv,ID,j%2?.98:1.19);
            if(j===n)continue;
            const center=p+w*.5/n;
            block(b,[center,y+.075*h,z+.032],[w*(fine?.16:.26)/n,h*(j%2?.42:.67),.028],lit,ID,.83);
            if(!fine)continue;
            const arch=[center,y+h*.444,z+.111];
            for(let s of sides)rail(b,arch,[center+s*.46*w/n,y+h*.23,z+.111],min(.034,w*.163/n),bronze,.042);
            block(b,[center,y-h*.257,z+.066],[w*.78/n,.026,.051],bronze);
        }
        for(let s of sides)block(b,[x,y+s*h*.5,z+.04],[w+.082,.061,.173],iron);
    }
    // Stepped service tower with an open lantern at the top. Extra ribs,
    // inset windows and gallery ledges share the same outer silhouette.
    function tower(b,x,y,z,w,h,roof=1,pale=false){
        const skin=pale?ivory:iron,edge=pale?iron:ash;
        const box=(a,l,d,m,t=1)=>block(b,[x,y+h*a,z],[w*d,h*l,w*d],m,ID,t);
        box(.347,.698,.84,skin);
        box(.065,.13,1.18,M.basalt);
        box(.681,.098,1.09,edge);
        box(.82,.276,.61,night);
        box(.957,.075,.91,skin);
        if(roof){
            box(1.074,.205,.524,edge);
            box(1.278,.448,.164,bronze,1.17);
        }
        if(!mid)return;
        box(.643,.025,1.18,bronze,1.27);
        box(.724,.03,.99,night);
        box(.924,.021,1.03,bronze,1.32);
        box(.861,.089,.665,lit,.72);
        const front=z+w*.433;
        for(let s of sides){
            for(let k of sides)block(b,[x+s*w*.369,y+h*.824,z+k*w*.369],[w*.132,h*.226,w*.13],edge);
            block(b,[x+s*w*.378,y+h*.37,front],[w*.168,h*.569,w*.239],edge,ID,1.12);
            if(!fine)continue;
            block(b,[x+s*w*.48,y+h*.367,z],[w*.173,h*.54,w*.198],night);
            block(b,[x+s*w*.546,y+h*.31,z],[w*.046,h*.388,w*.146],bronze);
            if(roof){
                rail(b,[x+s*w*.39,y+h*.955,z],[x,y+h*1.313,z],w*.104,skin,w*.178);
                block(b,[x+s*w*.412,y+h*.953,z+.33*w],[w*.103,h*.264,w*.115],edge);
            }
        }
        if(fine)facade(b,x,y+h*.385,front,w*.55,h*.421,w>.52?3:2,edge);
        else block(b,[x,y+h*.394,front],[w*.142,h*.316,w*.076],lit);
        if(roof){
            box(1.135,.034,.587,bronze);
            box(1.206,.084,.329,skin);
            box(1.467,.043,.209,lit);
        }
    }
    // A bridge built from individual arches. The gaps are open in depth.
    function bridge(b,x,y,z,w,h,d,n){
        block(b,[x,y,z],[w,h*.285,d],M.basalt);
        block(b,[x,y+h*.152,z],[w+.041,.056,d+.064],ash);
        if(mid)block(b,[x,y+h*.122,z+d*.528],[w,.031,.042],bronze,ID,1.56);
        const pitch=w/n;
        for(let j=0;j<=n;j++){
            const u=x-w*.5+j*pitch;
            block(b,[u,y-h*.49,z],[pitch*.177,h,d*.83],iron);
            if(!mid)continue;
            block(b,[u,y-h*.94,z],[pitch*.29,.105,d+.047],ash);
            block(b,[u,y-h*.432,z+d*.45],[pitch*.074,h*.81,.068],ivory);
            if(fine)block(b,[u,y-h*.068,z+d*.53],[.068,.086,.063],lit,D45);
            if(!j)continue;
            const left=u-pitch;
            let last=[left,y-h*.691,z];
            const steps=fine?8:4;
            for(let i=1;i<=steps;i++){
                const theta=PI*i/steps,next=[left+pitch*(.5-.5*cos(theta)),y-h*(.691-.493*sin(theta)),z];
                rail(b,last,next,.109,ash,d*.75,1.13);
                if(fine)rail(b,plus(last,Z,d*.432),plus(next,Z,d*.432),.027,bronze,.043);
                last=next;
            }
            if(fine){
                block(b,[u-pitch*.5,y+h*.261,z+d*.42],[pitch,.033,.033],bronze);
                block(b,[u,y+h*.207,z+d*.42],[.024,h*.127,.029],iron);
            }
        }
    }
    function wheel(b,p,r,segments,depth,fill=1){
        const n=fine?segments:mid?max(12,segments/2):10;
        b.ring(p,r,r*.119,M.basalt,n,ID,.987,depth);
        if(!mid)return;
        b.ring(plus(p,Z,depth*.54),r*1.047,r*.036,bronze,n,ID,1,.046);
        b.ring(plus(p,Z,depth*.54),r*.938,r*.027,M.bone,n,ID,.921,.028);
        if(fine)b.ring(plus(p,Z,-depth*.39),r*.82,r*.032,bronze,n,ID,.913,.038);
        for(let j=0;j<n;j++){
            const q=ax(Z,TAU*j/n),a=rotate(q,[0,r,0]);
            const pt=add(p,a),big=!(j%4);
            block(b,plus(pt,a,.074),[r*2.23/n,r*(big?.204:.128),depth*.67],big?ash:iron,q);
            if(big){
                block(b,plus(pt,Z,depth*.61),[r*.12,r*.12,.077],night,qm(q,D45));
                jewel(b,plus(pt,Z,depth*.69+.027),r*.073,lit,q);
                if(fill)rail(b,plus(p,a,.142),plus(p,a,.962),r*.072,ash,depth*.38);
            }else if(fine)block(b,plus(plus(pt,Z,depth*.63),a,-.03),[r*.023,r*.126,.045],bronze,q);
        }
    }
    const frame=part(),rotor=part(),port=part(),starboard=part(),pendant=part();
    const wing=(s)=>s<0?port:starboard;

    // Open box truss. Chords and cross braces keep their real depth in profile.
    function truss(b,a,z,r,h,d){
        for(const s of sides){
            const p=add(a,[0,s*h,0]),q=add(z,[0,s*h,0]);
            rail(b,p,q,r,s<0?iron:ash,d);
            if(!mid)continue;
            rail(b,plus(p,Z,d*.51),plus(q,Z,d*.51),r*.27,bronze);
            for(let j=0;j<6;j++){
                const u=j/6,v=u+1/6;
                const point=(t,f)=>add(lerp3(a,z,t),[0,f*h,s*d*.42]);
                rail(b,point(u,j%2?1:-1),point(v,j%2?-1:1),r*.54,iron);
                if(fine)rail(b,point(u,1),point(u,-1),r*.38,ivory);
            }
        }
    }
    // Long articulated remiges. Overlapping vanes taper at different
    // rates on the two faces, with a narrow porcelain cutting edge.
    function vane(b,a,z,w,r,skin=iron){
        const axis=norm(sub(z,a)),q=alignY(axis),right=rotate(q,X),front=rotate(q,Z);
        const n=fine?7:mid?4:2;
        const point=(f,x,y)=>plus(plus(lerp3(a,z,f),right,w*x),front,r*y);
        const length=dist(z,a);
        for(let i=0;i<n;i++){
            const t=(i+.5)/n,c=1-pow(t,1.44);
            block(b,point(t,(1-c)*.19,0),[w*c,length*1.06/n,r*(1-.47*t)],i===0?M.basalt:skin,q);
            if(!mid)continue;
            block(b,point(t,.19-.6*c,.28),[w*c*.19,length*1.063/n,r*.68],ivory,q);
            block(b,point(t,.19-.24*c,.51-t*.217),[w*.063,length*1.04/n,r*.14],bronze,q,1.46);
            if(fine&&i<5){
                block(b,point(t,.19-.24*c,.585-t*.217),[w*.57*c,.028,r*.22],i?M.basalt:bronze,q);
                block(b,point(t,.19-.04*c,.547-t*.217),[w*.074,length*.45/n,r*.09],i<3?lit:bronze,q);
            }
        }
        if(mid)rail(b,point(.03,.44,.14),point(.97,.21,.173),w*.085,bronze);
    }
    function pennant(b,x,y,z,w,h){
        const n=fine?7:3;
        rail(b,[x-w*.68,y,z],[x+w*.68,y,z],w*.094,bronze);
        for(let j=0;j<5;j++){
            const f=(j-2)/5,l=h*(1-.45*abs(f));
            let a=[x+w*f,y,z];
            for(let i=1;i<=n;i++){
                const t=i/n,p=[a[0],y-l*t,z-.24*t*t+.05*sin(t*7+f*3)];
                rail(b,a,p,w*.218,j===0||j===4?M.rust:M.red,.04,1.56);
                if(mid&&(j===2||i===n-1))rail(b,plus(a,Z,.025),plus(p,Z,.025),w*.044,bronze);
                a=p;
            }
        }
    }
    if(kind===0){
        // A fractured aqueduct. Its two decks uncouple as the iris opens.
        wheel(rotor,O,1.128,40,.19,0);
        for(const s of sides){
            const b=wing(s);
            bridge(b,s*1.884,.412,-.303,2.29,.927,.629,3);
            tower(b,s*1.47,.491,-.304,.47,1.078,1,true);
            tower(b,s*2.66,.491,-.309,.305,.472,0);
            tower(b,s*1.966,.491,-.484,.278,.754,0);
            block(b,[s*2.292,-.616,-.27],[.363,1.023,.74],iron);
            facade(b,s*2.292,-.62,.101,.32,.87,2);
            vane(b,[s*2.292,-1.078,-.27],[s*2.292,-1.63,-.27],.343,.499);
            truss(b,[s*1.01,-.44,-.389],[s*2.275,-1.03,-.389],.101,.109,.32);
            cable(b,[s*.83,.949,-.119],[s*1.47,1.553,-.119],.23);
            cable(b,[s*1.47,1.483,-.107],[s*3.18,.555,-.109],.251,.021,true);
            chain(b,[s*3.021,-.481,-.251],.562);
            for(let j=0;j<7;j++){
                const rot=ax(Z,-s*(.45+j*.246)),at=(r,z)=>rotate(rot,[0,r,z]);
                block(frame,at(1.062,-.092),[.258,.23,.36],j%2?ash:ivory,rot);
                if(mid){
                    block(frame,at(1.163,.072),[.227,.062,.128],iron,rot);
                    jewel(frame,at(1.109,.116),.099,j%3?bronze:lit,rot);
                }
            }
        }
        chain(pendant,[0,-.97,0],.814,.046);
    }else if(kind===1){
        // Black cathedral ray. Long laid-back primary feathers hang
        // from the outer wing bones, smaller feathers overlie the roots.
        for(const s of sides){
            const b=wing(s);
            const p=[s*.36,.258,-.16],elbow=[s*2.11,1.22,-.361],end=[s*4.45,1.645,-1.46];
            truss(b,p,elbow,.142,.21,.391);truss(b,elbow,end,.089,.164,.298);
            for(let j=0;j<10;j++){
                const f=j/9;
                const a=lerp3(elbow,end,f),t=[s*(1.15+4.089*f),-1.21+2.69*pow(f,1.61),-1.1-1.53*f];
                vane(b,a,t,.402-.092*f,.24,j%4===0?M.basalt:night);
                const shoulder=lerp3(a,t,.36+.194*cos(j*.78));
                vane(b,plus(a,Z,.179),plus(shoulder,Z,.31),.33,.145,j%3===0?ivory:iron);
                if(mid)jewel(b,plus(a,Z,.291),.126,j%2?bronze:lit);
            }
            for(let j=0;j<6;j++){
                const f=j/6;
                const a=lerp3(p,elbow,f);
                vane(b,a,add(a,[-s*.652,-.84-.99*f,-.788]),.32,.213,night);
                vane(b,plus(a,Y,.13),add(a,[s*.36,.45+.286*f,-.42]),.31,.21,j%2?ash:iron);
            }
            const crown=[s*2.686,2.08,-.68];
            vane(b,elbow,crown,.41,.24,ivory);
            for(let j=0;j<3;j++)cable(b,plus(crown,Y,-.14*j),[s*4.46,1.77-.18*j,-1.42],.28+.13*j,.016,j===1);
            cable(b,[s*.52,.282,-.15],[s*2.265,1.66,-.618],.35,.022,true);
            wheel(b,plus(elbow,Z,.273),.308,16,.14);
            for(let j=0;j<3;j++)vane(pendant,[s*.15,-.2,-.331],[s*(j+.4)*.328,-2.018+.28*j,-2.13],.271,.195,j===0?ivory:night);
        }
    }else if(kind===2){
        // A divided portcullis on paired belfry hinges.
        for(const s of sides){
            const b=wing(s);
            tower(b,s*1.667,-1.119,-.28,.665,2.267,1,true);
            tower(b,s*2.201,-.625,-.41,.411,1.786,0);
            for(let i=0;i<3;i++){
                const x=s*(.788+.223*i),h=2.197+.464*i;
                block(b,[x,.082,-.211],[.217,h,.364],i===0?ash:iron);
                vane(b,[x,.09-h*.449,-.212],[x,.042-h*.595,-.219],.203,.366);
                if(mid){
                    block(b,[x,.09,.007],[.111,h*.796,.093],night);
                    block(b,[x,.27,.062],[.041,h*.544,.044],i===1?lit:bronze);
                    block(b,[x,.25+h*.431,-.212],[.136,.428,.192],bronze);
                }
            }
            for(const h of [-1.167,.81]){
                block(b,[s*1.227,h,-.019],[1.311,.204,.357],M.basalt);
                if(mid)for(let j=0;j<7;j++)block(b,[s*(.676+j*.179),h,.177],[.074,.074,.071],bronze,D45);
            }
            const seal=[s*1.536,-.147,.31];
            block(b,seal,[.686,.686,.239],bronze,D45);
            block(b,plus(seal,Z,.086),[.588,.588,.217],night,D45);
            wheel(b,plus(seal,Z,.183),.301,16,.106);
            jewel(b,plus(seal,Z,.288),.279,lit);
            truss(b,[s*1.567,1.16,-.41],[s*.189,2.079,-.41],.146,.098,.31);
            pennant(b,s*2.218,.147,-.064,.327,1.49);
            chain(b,[s*1.689,-1.113,-.305],.562,.039);
            cable(b,[s*1.66,1.739,-.17],[s*2.49,.396,-.19],.33,.022,true);
            rail(frame,[0,1.98,-.583],[s*.69,.527,-.583],.19,iron,.347);
        }
        tower(frame,0,1.65,-.541,.389,.776,1,true);
        wheel(rotor,O,1.031,36,.195,0);
    }else if(kind===3){
        // A moving citadel. The skyline changes across three terraces.
        bridge(frame,0,.811,-.82,5.9,.986,.772,8);
        block(frame,[0,.49,-1.052],[4.86,1.12,.949],iron);
        for(let j=-5;j<=5;j++){
            const f=abs(j)/5,h=(.82-.49*f)*(j%2?.97:1.6);
            tower(frame,j*.381,.915,-1.13,.365,h,!j||abs(j)===2,j%2===0);
            if(mid)tower(frame,j*.416,.876,-.564,.394,.283+.315*cos(j*2.13)**2,0,j%3===1);
        }
        for(const s of sides){
            const b=wing(s);
            bridge(b,s*2.089,.22,-.421,2.683,.83,.78,4);
            tower(b,s*2.54,.314,-.43,.514,1.026,1,true);
            tower(b,s*3.262,.283,-.37,.412,.525,0);
            truss(b,[s*.578,-.426,-.672],[s*3.321,-.497,-.543],.163,.155,.721);
            for(let j=0;j<3;j++){
                const x=s*(1.708+j*.718),h=.689-j*.125;
                block(b,[x,-.604,-.396],[.473,.656,.733],M.basalt);
                facade(b,x,-.63,-.024,.437,.492,3);
                vane(b,[x,-.923,-.424],[x,-.923-h,-.424],.487,.616,ash);
                chain(b,[x,-.854-h,-.41],.304);
            }
            truss(b,[s*2.28,1.319,-.215],[s*3.961,1.68,-.251],.071,.091,.18);
            for(let j=0;j<3;j++)cable(b,[s*2.536,1.811,-.318],[s*(2.771+j*.582),1.43+j*.121,-.22],.052,.017);
            chain(b,[s*3.87,1.584,-.25],1.189,.032);
            cable(b,[s*.083,2.149,-.908],[s*2.529,1.757,-.236],.51,.02,true);
            pennant(b,s*3.382,.181,.083,.292,1.361);
            wheel(b,[s*1.469,.389,-.09],.408,20,.187);
            jewel(b,[s*1.469,.389,.084],.281,lit);
        }
        wheel(rotor,O,1.302,48,.33,0);
    }else if(kind===SHUTTLE){
        // Three skewed causeways around the screw. A compound hinge
        // swings each prong backwards before the spindle charges.
        const root=[0,.527,-.423],bend=[.549,2.538,-1.741],tip=[1.604,2.868,-2.63];
        truss(rotor,root,bend,.138,.315,.451);
        vane(rotor,bend,tip,.531,.51,ivory);
        vane(rotor,bend,[-.314,.742,1.227],.537,.451,M.basalt);
        vane(rotor,[.753,2.28,-1.862],[1.772,1.426,-2.948],.369,.296,iron);
        vane(rotor,[.318,2.048,-1.64],[-.058,3.432,-2.434],.38,.434);
        for(let j=0;j<5;j++){
            const p=lerp3(root,bend,.194+j*.177);
            vane(rotor,p,add(p,[.724+.105*j,-.36,-1.085]),.417,.201,j%2?ash:night);
            if(mid)rail(rotor,plus(p,Z,.17),add(p,[.628,-.224,-.616]),.041,lit);
        }
        wheel(rotor,plus(bend,Z,.284),.359,20,.114);
        jewel(rotor,plus(bend,Z,.428),.264,lit);
        if(mid)for(let i=0;i<3;i++)rail(rotor,[.769+.11*i,2.352,-1.679],[1.537+.127*i,1.772,-2.6],.048,bronze);
        wheel(frame,[0,0,-.584],.764,24,.134,0);
    }else if(kind===LANTERN){
        // A flying lighthouse. A ring of cantilevered arms carries
        // suspended lanterns around a stepped copper and porcelain cupola.
        tower(frame,0,1.314,0,.691,.969,1,true);
        const seg=fine?24:mid?16:10;
        const layers=[[1.519,.441,.169,bronze],[1.338,.739,.243,ivory],[1.146,.996,.214,iron],
            [.994,1.189,.149,bronze],[.81,1.476,.22,ivory],[.637,1.59,.125,iron],[.534,1.543,.061,lit]];
        for(const [y,r,h,m] of layers)frame.ring([0,y,0],r,.301,m,seg,SQ,1.012,h);
        for(let j=0;j<10;j++){
            const q=ax(Y,j*PI/5),pt=(x,y,z)=>rotate(q,[x,y,z]);
            rail(frame,pt(.018,1.58,.334),pt(.018,.686,1.649),.099,iron);
            if(mid){
                rail(frame,pt(.014,1.57,.428),pt(.014,.776,1.695),.032,bronze);
                jewel(frame,pt(0,.634,1.731),.142,lit,q);
            }
        }
        // Reuse a single radial rib eight times with a different sag.
        const knee=[1.882,1.11,0],hook=[2.71,.318,0];
        truss(rotor,[.562,1.284,0],knee,.087,.115,.213);
        vane(rotor,knee,hook,.339,.213,ivory);
        vane(rotor,knee,[2.242,1.457,0],.295,.239);
        rail(rotor,[1.802,.922,0],[2.61,.393,0],.091,bronze);
        cable(rotor,[.372,2.051,0],[1.878,1.167,0],.195,.022,true);
        cable(starboard,hook,rotate(ax(Y,PI/4),hook),.449,.027,true);
        tower(rotor,2.66,-.249,0,.347,.571,0,true);
        chain(rotor,[2.66,-.183,0],1.42,.035);
        if(mid){
            chain(rotor,[2.49,.261,.119],1.283,.018);
            chain(rotor,[2.59,.216,-.19],1.114,.022);
            rotor.ring([2.66,-1.61,0],.188,.041,bronze,10);
        }
        chain(pendant,[0,-.88,0],1.378,.042);
        for(let i=0;i<8;i++){
            const q=ax(Y,i*PI/4+PI/8),p=rotate(q,[0,-.561,1.381]),u=rotate(q,[0,-1.417,.53]);
            if(p[2]>.96)continue;
            rail(pendant,rotate(q,[0,.559,1.47]),p,.067,iron);
            cable(pendant,p,u,.48,.018,true);
            chain(pendant,p,i%2?1.015:1.417,.023);
        }
    }else if(kind===SCRIBE){
        // A symmetric escapement turns over as one piece. In each half
        // five terraced galleries contract towards the throat of the glass.
        for(const s of sides){
            const half=part();
            for(let i=0;i<5;i++){
                const w=1.477+i*.396,y=1.16+i*.181;
                block(half,[0,y,-.207],[w,.189,w*.423],i%2?M.basalt:iron);
                block(half,[0,y+.089,-.216],[w+.054,.039,w*.445],i%2?bronze:ash);
                if(!mid)continue;
                const n=4+i;
                for(let j=-n;j<=n;j++){
                    const x=j*w/(2*n+1);
                    block(half,[x,y,w*.211-.182],[.071,.149,.085],j%3?ivory:bronze);
                    if(fine&&j<n)block(half,[x+w/(4*n+2),y,w*.211-.207],[.035,.121,.034],lit);
                }
            }
            for(let j=-2;j<=2;j++){
                const p=[j*.516,1.925,-.322];
                vane(half,p,plus(p,Y,(j===0?.984:.467)+.133*abs(j)),.391,.56,j%2?iron:ash);
            }
            for(const dir of sides){
                const start=[dir*2.366,0,-.375],edge=[dir*1.454,1.881,-.375];
                truss(half,start,edge,.147,.213,.292);
                rail(half,start,[0,2.575,-.525],.124,bronze,.211);
                rail(half,[dir*1.461,.147,-.151],[dir*1.43,1.853,-.127],.069,ivory);
                for(let j=0;j<3;j++){
                    const f=j*.205+.217;
                    const p=lerp3(start,edge,f);
                    vane(half,p,add(p,[dir*(1.074-.16*j),-.237,-.357]),.384,.224,iron);
                }
            }
            frame.stamp(half,O,s===1?ID:ax(Z,PI));
            wheel(frame,[s*2.31,0,-.219],.479,24,.236);
            jewel(frame,[s*2.31,0,.003],.342,lit);
        }
        wheel(rotor,O,1.437,44,.193,0);
    }else if(kind===KEEPER){
        // The nave stays rigid behind the idol. The transepts open
        // independently and carry a pair of fully meshed satellite dials.
        wheel(rotor,O,2.187,72,.326,0);
        wheel(pendant,O,.719,36,.218);
        wheel(pendant,O,.492,28,.216,0);
        wheel(pendant,O,.277,16,.247);
        for(let j=0;j<8;j++){
            const q=ax(Z,j*PI/4),p=rotate(q,[0,.476,.146]);
            block(pendant,p,[.102,.442,.056],bronze,q,1.59);
            block(pendant,plus(p,Z,.044),[.045,.217,.047],j%2?ivory:lit,q);
        }
        for(const s of sides){
            const b=wing(s);
            const socket=[s*1.693,.49,-.608];
            truss(frame,[s*.373,.48,-.645],socket,.24,.299,.503);
            // Tripartite belfry behind each sunken dial.
            tower(b,s*2.514,-.566,-.668,.82,2.911,1,true);
            tower(b,s*3.04,.607,-.826,.391,1.72,1);
            tower(b,s*2.045,.652,-.691,.427,1.84,1);
            bridge(b,s*3.05,.231,-.596,2.791,.925,.768,4);
            bridge(b,s*3.529,1.066,-.637,1.832,.702,.42,3);
            // Underslung lancets, split ends and pairs of cathedral bells.
            for(let i=0;i<5;i++){
                const x=s*(2.083+i*.496),h=[.647,1.011,.695,.452,.295][i];
                block(b,[x,-.464,-.522],[.32,.493,.482],M.basalt);
                facade(b,x,-.492,-.273,.292,.42,2);
                vane(b,[x,-.689,-.585],[x,-.701-h,-.585],.324,.452,i%2?iron:ash);
                if(mid)chain(b,[x,-.718,-.362],h*.698,.018);
            }
            for(let j=0;j<3;j++){
                const x=s*(3.418+j*.402),h=[.879,1.39,.574][j];
                tower(b,x,1.169,-.668,.344,h,1,j%2===1);
                pennant(b,x,.85,-.086,.262,1.97-j*.347);
            }
            // Foreshortened buttresses. Gilded ribs and six layered pipes
            // resolve as individual structures all the way out to the tip.
            for(let j=0;j<6;j++){
                const u=j/5;
                const root=[s*(2.08+.217*j),.606+.062*j,-.935];
                const high=[s*(2.897+2.038*u),3.588-1.81*u,-1.098];
                vane(b,root,high,.367,.502,j%2===0?ivory:iron);
                vane(b,plus(root,Z,.284),plus(lerp3(root,high,.79),Z,.261),.136,.158,bronze);
                if(mid)jewel(b,plus(lerp3(root,high,.77),Z,.393),.156,lit);
                truss(b,[s*2.44,1.463+j*.109,-.776],high,.061,.102,.214);
            }
            for(let j=0;j<3;j++){
                const a=[s*2.514,3.23-j*.274,-.128],tip=[s*(4.773-j*.167),1.66-j*.36,-.146];
                cable(b,a,tip,.353+j*.116,.019,j===1);
                cable(b,a,[s*.962,1.987-j*.141,-.458],.379,.023,j===2);
            }
            const pivot=[s*2.522,.541,-.172];
            wheel(b,pivot,.921,40,.183,0);
            for(let j=0;j<8;j++){
                const q=ax(Z,j*PI*.25);
                const p=add(pivot,rotate(q,[0,.944,.142]));
                block(b,p,[.141,.227,.158],ivory,q);
                jewel(b,plus(p,Z,.104),.091,lit,q);
            }
            truss(b,[s*2.834,.353,-.384],[s*4.802,1.64,-.384],.124,.087,.254);
            chain(b,[s*4.737,1.657,-.387],2.318,.036);
            pennant(b,s*1.921,-.08,-.172,.375,1.596);
            // Inner arch peers above the halo behind the moving mask.
            for(let j=0;j<6;j++){
                const q=ax(Z,-s*(.195+.197*j)),at=(r,z)=>rotate(q,[0,r,z]);
                const top=at(2.899-.121*j,-.891);
                block(frame,at(2.316,-.929),[.389,.387,.376],j%2?ash:iron,q);
                vane(frame,at(2.146,-.936),top,.306,.275);
                block(frame,at(2.277,-.67),[.143,.282,.163],bronze,q);
                jewel(frame,at(2.277,-.557),.115,lit,q);
            }
        }
    }
    return {frame,rotor,port,starboard,pendant};
}

function shuttleRoll(a,u,ready){return u*.84+(a.turns||0)+ready*3.3}
// Freeze the final pose once and separate its eight angular sectors.
// Every fragment keeps the original windows, teeth, chains and materials.
function drawWreckage(b,w){
    const {actor:a,age:t}=w;
    if(!w.shards){
        const mesh=new Batch(512),d=norm(sub(w.eye,a.pos)),right=norm(cross(Y,d));
        drawDistrict(mesh,a,w.eye,w.time,dist(a.pos,w.eye)>69);
        const groups=Array.from({length:8},()=>[]);
        const v=mesh.buf;
        for(let i=0;i<mesh.n*12;i+=12){
            const delta=sub(v.subarray(i,i+3),a.pos);
            const index=mod(floor(atan2(delta[1],dot(right,delta))*4/PI),8);
            groups[index].push(i);
        }
        w.shards=[];
        groups.forEach((indices,j)=>{
            if(!indices.length)return;
            let p=O;
            for(const i of indices)p=add(p,v.subarray(i,i+3));
            p=mul(p,1/indices.length);
            const part=new Batch(indices.length);
            for(const i of indices){
                const u=sub(v.subarray(i,i+3),p);
                part.buf.set(u,12*part.n);
                part.buf.set(v.subarray(i+3,i+12),12*part.n+3);part.n++;
            }
            const velocity=plus(mul(norm(sub(p,a.pos)),1.6+j*.282),Y,1.33);
            const axis=norm([cos(j*1.93),sin(j*2.3),j%2?1:-1]);
            w.shards.push({part,p,velocity,axis,j});
        });
    }
    for(const {part,p,velocity,axis,j} of w.shards){
        const size=1-smooth(.14+j*.033,.725+j*.032,t);
        if(size<.012)continue;
        const end=plus(plus(p,velocity,t),Y,-8.96*t*t);
        b.stamp(part,end,ax(axis,(.693+j*.173)*t),size);
    }
}
function drawDistrict(b,a,eye,t,far){
    const {kind,pos,radius:k}=a,boss=kind===KEEPER;
    const detail=far?0:dist(pos,eye)>(boss?16:19)*k?1:2;
    const key=kind*3+detail;
    if(!districtRigs.has(key)){
        const light=[M.cinder,M.fire,M.cinder,M.cinder,M.fire,M.mint,M.glass,M.cinder][kind];
        districtRigs.set(key,districtKit(kind,detail,light));
    }
    const {frame,rotor,port,starboard,pendant}=districtRigs.get(key);
    const piece=s=>s<0?port:starboard;
    if(boss){
        const yaw=ax(Y,atan2(a.face[0],a.face[2]));
        const fall=clamp((a.age||0)/1.46),burst=smooth(.03,.96,fall);
        const {spread,power}=keeperPose(a);
        b.at(plus(pos,Y,-1.79*fall),yaw,k*(1-.94*smooth(.48,1,fall)));
        b.stamp(frame,[0,.187*spread,-.086]);
        b.stamp(rotor,[0,.439,-.773],ax(Z,-t*.041-spread*1.36-.18*power+burst*1.55));
        for(let s of [-1,1]){
            const {p,q,dial}=keeperWing(a,s,burst);
            b.stamp(piece(s),p,q);
            b.stamp(pendant,dial,qm(q,ax(Z,s*(t*.29+spread*2.41+power*.86))));
            for(let j=0;j<2;j++){
                const h=qm(q,ax(Z,(j?t*.21:t*1.29)*s+.4+spread*2.36));
                const at=r=>add(dial,rotate(h,[0,r,.226]));
                b.beam(at(-.142),at(j?.607:.44),j?.036:.062,M.bone,.058);
                jewel(b,at(j?.607:.44),.092,M.fire,h);
            }
            jewel(b,add(dial,rotate(q,[0,0,.255])),.253,a.act===2||power>.7?M.fire:M.white,q);
        }
        b.at();return;
    }
    const pose=districtPose(a,eye,t),{u,beat,rotation,load,ready}=pose;
    b.at(pos,rotation,k);
    if(kind===0){
        b.stamp(frame);
        b.stamp(rotor,[0,0,-.39],ax(Z,.27*t+.94*load));
        b.stamp(pendant,O,ax(Z,.168*sin(1.75*u)));
        for(const s of [-1,1])b.stamp(piece(s),[s*.156*load,0,0],qxyz(0,s*(.087*beat+.218*load),s*(.028*beat+.148*load)));
    }else if(kind===1){
        const c=t*3.93+a.phase;
        for(const s of [-1,1]){
            const wing=qxyz(.067*cos(c),s*(.094*sin(c-.8)+.276*load),s*(.198*sin(c)*(1-.62*load)+.264*load));
            b.stamp(piece(s),O,wing);
        }
        b.stamp(pendant,O,ax(X,.157*sin(c-.81)));
    }else if(kind===2||kind===3){
        b.stamp(frame);
        if(kind===2)b.stamp(rotor,[0,0,-.471],ax(Z,-t*.144-1.421*load));
        else b.stamp(rotor,[0,.19,-.282],ax(Z,-.088*t+.803*load));
        for(const s of [-1,1]){
            const {p,q}=districtHinge(kind,s,pose);
            b.stamp(piece(s),p,q);
        }
    }else if(kind===SHUTTLE){
        const roll=shuttleRoll(a,u,ready);
        const close=a.dash?1:load;
        b.stamp(frame);
        for(let i=0;i<3;i++){
            const turn=ax(Z,i*TAU/3+roll),q=qm(turn,ax(X,-close*.817));
            b.stamp(rotor,rotate(turn,[0,.264*close,-.116*close]),q,1-.498*close);
        }
    }else if(kind===LANTERN){
        b.stamp(frame,[0,.197*load,0]);
        // Leave the front of the lamp free. Both ends of a festoon
        // track the same pair of arms as the whole crown rises.
        const offset=[0,.074*sin(u*2.11)+.382*load,0];
        for(let i=0;i<6;i++){
            const spin=-PI*.125+.138*sin(u*.81)+i*PI/4;
            const q=ax(Y,spin);
            b.stamp(rotor,offset,q);
            if(i!==5)b.stamp(starboard,offset,q);
        }
        b.stamp(pendant,O,ax(Y,-.137*sin(u*1.19)));
    }else if(kind===SCRIBE){
        const turn=districtHinge(kind,1,pose).q;
        b.stamp(frame,O,turn);
        b.stamp(rotor,[0,0,-.349],ax(Z,-u*.273-1.43*load));
        if(detail)for(let j=0;j<17;j++){
            const f=mod(j/17+u*.461,1),p=[.266*sin(j*8+u)*abs(.5-f),.948-1.896*f,.667];
            jewel(b,rotate(turn,p),.066+(j%4)*.013,j%3?M.glass:M.white,turn);
        }
    }
    b.at();
}
