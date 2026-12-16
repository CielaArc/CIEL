// Instanced silhouettes for uncut vegetation. A single authored shape is
// shared across the streamed world. Instance extents remain in metres.
function groveMeshes(renderer){
    const meshes=[renderer.cube];
    let data=[],indices=[];
    function vertex(p,n,s,t,tag){data.push(...p,...n,s,t,tag)}
    function grid(cols,rows,surface,tag){
        const start=data.length/9;
        for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
            const u=i/cols,v=j/rows,e=.0007;
            const du=sub(surface(min(1,u+e),v),surface(max(0,u-e),v));
            const dv=sub(surface(u,min(1,v+e)),surface(u,max(0,v-e)));
            // Pollen and leaflet tips have tiny tangents at the poles.
            vertex(surface(u,v),norm(cross(norm(du),norm(dv))),u,v,tag);
            if(i<cols&&j<rows){
                const k=start+j*(cols+1)+i;
                indices.push(k,k+1,k+cols+1,k+cols+1,k+1,k+cols+2);
            }
        }
    }
    function save(){
        meshes.push(renderer.mesh({data:new Float32Array(data),indices:new Uint16Array(indices),plant:true}));
        data=[];indices=[];
    }
    // Slightly twisted flutes on the old wood, with a coarse version for
    // distant limbs and the shadow map. Duplicate UVs at the back of the log.
    function bole(sides,rings){
        function point(u,t){
            const a=u*TAU,flute=.047*sin(5*a+t*1.14)+.029*cos(3*a-t*1.74)+.022*sin(7*a+t*3.8);
            const r=.969+flute*(1-.37*t);
            return [r*cos(a),2*t-1,-r*sin(a)];
        }
        grid(sides,rings,point,1);
        for(const end of [0,1]){
            const k=data.length/9,n=[0,end*2-1,0];
            vertex([0,n[1],0],n,.5,.5,2);
            for(let j=0;j<=sides;j++){
                const p=point(j/sides,end);
                vertex(p,n,.5+.5*p[0],.5+.5*p[2],2);
                if(j)indices.push(k,k+j+end,k+j+1-end);
            }
        }
        save();
    }
    bole(7,1);bole(18,5);
    // The receptacle, disc florets and pollen-bearing anthers form one
    // instanced object. A spiral prevents radial rows in the inner disc.
    function oval(p,r,tag,sides=6,rows=4){
        grid(sides,rows,(u,v)=>{
            const a=TAU*u,b=(v-.5)*(PI-.002);
            return [p[0]+r[0]*cos(a)*cos(b),p[1]+r[1]*sin(b),p[2]-r[2]*sin(a)*cos(b)];
        },tag);
    }
    oval([0,-.35,0],[.87,.54,.87],6,14,7);
    for(let i=0;i<37;i++){
        const a=i*2.3999632,r=sqrt((i+.4)/37);
        const x=r*cos(a),z=r*sin(a),h=.39+.31*(1-r*r)+.132*sin(i*71);
        const stalk=i>16;
        if(stalk){
            grid(4,1,(u,v)=>[x*(.58+.34*v)+.035*cos(u*TAU),mix(-.46,h,v),
                z*(.58+.34*v)-.035*sin(u*TAU)],7);
        }
        oval([x*(stalk?.92:.81),stalk?h:.28-.17*r*r+.044*cos(i),z*(stalk?.92:.81)],
            stalk?[.106,.13,.085]:[.132,.184,.133],stalk?8:9,6,4);
    }
    save();
    oval([0,-.15,0],[.89,.73,.89],9,7,3);
    save();
    // Each petal has a narrow claw, paired folds, a shallow notch and
    // a scalloped lip. Small variations in opening angle live on the plant.
    function petal(u,t){
        const x=2*u-1,bell=pow(sin(2.52*t),.83)*(.63+.45*t);
        const lip=t*t*t,side=x*x;
        return [x*(.073+.94*bell),2*t-1+lip*(.038-.226*side-.082*exp(-x*x*27)+.021*sin(13*x)),
            .49*sin(PI*t)+side*bell*.51-.39*lip+.123*sin(x*7.3+.7)*t*t+.094*sin(t*PI)*cos(6*x)];
    }
    grid(16,9,petal,4);save();
    grid(4,3,petal,4);save();
    // Folded lanceolate blades and sepals. Their midrib stands proud of
    // each half, so their two faces catch different parts of the sky.
    function blade(u,t){
        const x=2*u-1,w=.018+.98*pow(max(.001,sin(PI*t)),.76)*(1.17-.49*t);
        return [x*w+.128*sin(PI*t),2*t-1,w*(.74-.63*abs(x)+.35*x*t)-.48*t*t];
    }
    grid(6,8,blade,5);save();
    grid(2,3,blade,5);save();
    // Both sprays meet at the terminal fork. A smaller branch grows through
    // the gaps in the first so the profile survives an edge-on view.
    const twist=qxyz(1.22,-.41,.95);
    function bough(u,t){
        const x=2*u-1,y=2*t-1;
        const bend=.31*x*x-.25*y*y+.34*x*y+.092*sin(5*x+3*y)+.103*sin(7*y-4*x);
        return [x,y,bend];
    }
    grid(6,6,bough,3);
    grid(4,4,(u,t)=>mul(rotate(twist,bough(u,t)),.72),3);
    save();
    grid(3,3,bough,3);save();
    // Blades share a root and bow under their own weight. Variation comes
    // from the phyllotaxis, the local surface normals and cluster rotation.
    for(let i=0;i<19;i++){
        const a=i*2.39996,r=.14+.71*sqrt(i/19),h=1.82-.98*r+.27*sin(73*i);
        grid(2,4,(u,t)=>{
            const x=2*u-1,bow=r*(.26+.76*t*t);
            const along=.068*x*(1-.98*t*t)*(.79+.38*cos(i*4.38));
            return [cos(a)*bow-sin(a)*along,-1+h*t+.48*sin(PI*t)*r-.056*abs(x)*(1-t),
                sin(a)*bow+cos(a)*along];
        },10);
    }
    save();
    // Eight small flowers on arching stems. The same attachment points
    // appear in the blossom quadrant of grove.webp at long distances.
    const heads=[[-.007,.459,.572],[-.127,-.71,.42],[.068,-.516,-.085],[.157,-.236,-.268],
                 [-.141,-.696,-.15],[.217,-.228,.419],[.23,.01,-.238],[.29,.359,.583]];
    heads.forEach(([root,x,y],i)=>{
        const depth=.18*sin(i*4.7);
        const stem=t=>[mix(root,x,t)+.105*sin(PI*t),mix(-1,y,t),depth*t];
        grid(4,5,(u,t)=>add(stem(t),[.008*cos(TAU*u),0,-.008*sin(TAU*u)]),11);
        for(let k=0;k<4;k++){
            const attach=stem(.14+k*.17),spin=ax(Y,i+k*2.4);
            grid(2,3,(u,t)=>add(attach,rotate(spin,[.203*t,.173*t-.084*t*t,.04*(2*u-1)*sin(PI*t)+.002*u])),5);
        }
        const tilt=qxyz(.68+.44*sin(i*4.3),i*1.97,.38*cos(i));
        for(let j=0;j<7;j++){
            const direction=qm(tilt,ax(Y,TAU*j/7));
            grid(4,3,(u,t)=>{
                const [a,b,c]=petal(u,t);
                return add(stem(1),rotate(direction,[.038*(b+1),.014*c+.018*t*t,.041*a]));
            },4);
        }
        oval(plus(stem(1),rotate(tilt,Y),.011),[.022,.021,.022],8,6,3);
    });
    save();
    // Close fern. Paired pinnae spring from a bowed, tapered rachis.
    for(let j=-3;j<=3;j++){
        const x=j*.31,bow=.275*cos(2.7*j+.91),height=1.73-.77*abs(x)+.087*sin(4*j);
        const frond=t=>[x*t+.045*sin(3.61*t),-1+height*t+.46*sin(PI*t),bow*t*t];
        const across=t=>{
            const tangent=norm(sub(frond(t+.001),frond(t-.001)));
            return norm(cross(tangent,[.11*sin(2*j),0,1]));
        };
        grid(1,18,(u,t)=>plus(frond(t),across(t),(.019-.016*t)*(2*u-1)),12);
        for(let k=3;k<=18;k++)for(const side of [-1,1]){
            const t=(k-.33+.18*side)/18,base=frond(t);
            const tip=add(mul(across(t),side*(.193-.149*t)),mul(norm(sub(frond(t+.01),base)),.113-.058*t));
            const width=mul(norm(cross(tip,Z)),(.051-.032*t)*(.91+.22*sin(k*4.33+j)));
            grid(2,3,(u,v)=>{
                const x=2*u-1,edge=sin(PI*v)*.91+.036;
                const p=plus(plus(base,tip,v),width,x*edge);
                p[2]+=.079*side*v*v+edge*(.024-.018*abs(x));
                return p;
            },12);
        }
    }
    save();
    // The understory models are authored from soil (0) to crown (2).
    // Save one fine and one coarse copy of each for the whole forest.
    function clump(){
        for(let j=1;j<data.length;j+=9)data[j]-=1;
        save();
    }
    // Parallel transport keeps rings from flipping where a hooked branch
    // doubles back. Compute a frame once per ring, even on tiny rootlets.
    function stalk(path,radius,tag,rows,sides,flute=0){
        let axis;
        const first=data.length/9;
        for(let j=0;j<=rows;j++){
            const t=j/rows,lo=max(0,t-.002),hi=min(1,t+.002);
            const p=path(t),d=sub(path(hi),path(lo)),tangent=norm(d);
            if(!axis)axis=abs(tangent[2])>.89?X:Z;
            const side=norm(cross(tangent,axis));
            axis=cross(side,tangent);
            const slope=(radius(hi)-radius(lo))/max(len(d),.000001);
            const size=max(.00035,radius(t));
            for(let i=0;i<=sides;i++){
                const u=i/sides,a=u*TAU;
                const radial=add(mul(axis,cos(a)),mul(side,sin(a)));
                const r=size*(1+flute*(.58*sin(3*a+t*4)+.42*cos(a*5-t*7)));
                const n=norm(plus(radial,tangent,-slope));
                vertex(plus(p,radial,r),n,u,t,tag);
                if(i<sides&&j<rows){
                    const k=first+j*(sides+1)+i;
                    indices.push(k,k+1,k+sides+1,k+sides+1,k+1,k+sides+2);
                }
            }
        }
    }
    const arc=(a,b,c,d)=>t=>{
        const s=1-t;
        return add(add(mul(a,s*s*s),mul(b,3*t*s*s)),add(mul(c,3*t*t*s),mul(d,t*t*t)));
    };
    const taper=(w,end=.0005)=>t=>mix(w,end,t);
    function stilts(h,r,width,num,fine){
        for(let i=0;i<num;i++){
            const a=TAU*i/num+.19*sin(i*17);
            const at=(l,y,shift=0)=>[l*cos(a+shift),y,l*sin(a+shift)];
            const reach=r*(.85+.15*cos(i*4.67));
            const path=arc(at(.03,h,.52),at(reach*.97,h*.74,.56),
                at(reach*.53,.06,-.41),at(reach,-.048));
            stalk(path,t=>width*(1-.91*t+.21*sin(PI*t*3)),13,fine?14:7,fine?9:5,.15);
            if(fine){
                const p=path(.63);
                stalk(arc(p,plus(p,Y,-.12),at(reach,.034,.43),at(reach*1.23,-.027,.39)),
                    taper(width*.37),13,7,5);
            }
        }
    }
    // Watchwood. A wet, almond-shaped opening in a split trunk. Raised
    // ridges form two eyelids. The hooked limbs grow from the corners.
    for(const fine of [true,false]){
        stilts(.72,.75,.094,8,fine);
        for(let j=0;j<4;j++){
            const stem=t=>{
                const a=j*PI*.5+3.56*t,w=.099+.05*cos(t*6.47);
                return [w*cos(a)+.067*sin(7*t),.085+1.14*t,w*sin(a)-.103*t];
            };
            stalk(stem,t=>.089+.028*cos(7.3*t)+.034*t,13,fine?20:9,fine?12:5,.18);
        }
        oval([0,1.175,-.042],[.481,.326,.249],13,fine?22:10,fine?13:6);
        const orbit=(x,sign,outer=0)=>{
            const w=pow(max(0,1-x*x),.8);
            return [x*(.464+outer*.016),1.187+.028*x+w*(sign*(.215+.059*outer)+.016),
                .057+w*(.101-.085*outer)];
        };
        grid(fine?42:16,fine?20:8,(u,t)=>{
            const x=u*2-1,y=2*t-1,w=pow(1.005-x*x,.8);
            return [.467*x,1.187+.028*x+w*(.215*y+.016),.057+w*(.269-.157*y*y)];
        },14);
        for(const s of [-1,1]){
            const lid=t=>orbit(2*t-1,s);
            stalk(lid,t=>.037+.024*sin(t*PI),15,fine?31:15,fine?10:5,.12);
            stalk(t=>orbit(2*t-1,s,1),t=>.056+.025*sin(t*PI),13,fine?26:10,fine?10:5,.19);
            const horn=arc([s*.17,.77,-.05],[s*.31,1.03,-.16],[s*.88,1.25,.084],[s*.68,1.86+.12*s,-.19]);
            stalk(horn,t=>.143*(1-t*t)*(.86+.13*cos(13*t)),13,fine?26:14,fine?10:6,.18);
            for(let k=0;k<5;k++){
                const p=horn(.43+k*.102),a=.32+.154*sin(k*2.94+s);
                const offset=(x,y,z)=>add(p,[s*x,y,z]);
                stalk(arc(p,offset(.21,-.04,.028),offset(a,.11,.071),offset(a-.052,.229,-.003)),
                    taper(.056-.006*k),16,fine?10:4,fine?6:3);
            }
            for(let j=0;j<3;j++){
                const p=orbit(s*(.16+j*.26),1,1),l=.57-.09*j+.059*s;
                const curve=arc(p,add(p,[s*.226,l*.68,-.12]),add(p,[-s*.16,l*.76,-.23]),
                    add(p,[s*.053,l,-.02]));
                stalk(curve,taper(.069-j*.009),13,fine?14:8,fine?9:4,.12);
                if(fine)for(let k=0;k<4;k++){
                    const q=curve(k*.124+.22);
                    stalk(t=>add(q,[s*t*.098,.137*t*t,.068*t]),taper(.019),16,4,5);
                }
            }
            for(let k=0;k<(fine?13:7);k++){
                const x=(k+.46)/(fine?13:7),p=orbit(s*x,-1);
                const l=.184+.347*abs(sin(17.31*k+s))+.092*x;
                const root=t=>add(p,[s*(.097*t+.031*sin(t*6.3+k)*t),-l*t,.046*t+.046*sin(6*t)]);
                stalk(root,taper(.012+.012*x),17,fine?12:5,fine?5:3);
                if(fine&&k%3===0)oval(root(.91),[.014,.032,.014],18,6,4);
            }
        }
        clump();
    }
    // Paired, concave blades form an empty rib cage. Its terminal rachis
    // coils in on itself like a young fern, with sap beads on the inside.
    for(const fine of [true,false]){
        stilts(.47,.53,.066,5,fine);
        const spine=t=>[.115*sin(6.28*t),.14+1.45*t,.134*sin(5.5*t)-.15*t];
        stalk(spine,t=>.065+.012*cos(66*t)-.025*t,13,fine?48:13,fine?10:5,.11);
        const curl=t=>{
            const r=.347*(1-.89*t),a=8.68*t;
            return add(spine(1),[.347-r*cos(a),r*sin(a),.107*t]);
        };
        stalk(curl,taper(.049,.009),19,fine?34:16,fine?8:5);
        oval(curl(1),[.045,.045,.042],18,fine?9:5,fine?6:3);
        for(let i=0;i<10;i++){
            const s=.108+.091*i,base=spine(s);
            const span=.83*pow(sin(s*2.94),.72);
            if(fine)oval(base,[.09,.063,.082],15,9,6);
            for(const dir of [-1,1]){
                const point=(x,y,z)=>add(base,[dir*span*x,y+.014*dir,span*z]);
                const rib=arc(base,point(.96,-.22,.04),point(.97,.018,.94),point(.18,.26+.109*s,.78));
                stalk(rib,t=>.048*(1-.99*t*t)*(.73+.43*sin(PI*t)),19,
                    fine?16:7,fine?8:4,.09);
                if(fine){
                    grid(4,11,(u,t)=>{
                        // Leave a narrow seam inside the stalk instead of a
                        // zero-width pole whose tangent has no direction.
                        const v=.13+.76*t,x=u-.49,w=.002+sin(PI*t);
                        return add(rib(v),[dir*.071*x*w,.139*x*w,.073*x*x*w]);
                    },20);
                    const tip=rib(.74);
                    stalk(t=>add(tip,[dir*.03*t,-.12*t,.04*t*t]),taper(.011),17,3,4);
                    oval(add(tip,[dir*.03,-.117,.04]),[.019,.034,.021],18,6,4);
                }
            }
        }
        clump();
    }
    // Lung vine. The five pendant chambers grow at the end of recurved
    // tendrils. Their vascular strands follow the actual convex skin.
    for(const fine of [true,false]){
        stilts(.55,.57,.079,6,fine);
        const vine=arc([0,.041,0],[.19,.77,-.31],[-.41,1.59,-.14],[.04,1.88,-.052]);
        stalk(vine,t=>.123*(1-.8*t),13,fine?19:10,fine?11:6,.23);
        for(const [j,[x,y,z,r]] of [[-.54,1.15,.29,.157],[.51,1.21,.18,.20],
            [-.075,1.57,.391,.199],[.29,.775,-.412,.132],[-.64,.796,-.24,.135]].entries()){
            const p=[x,y,z],start=vine([.63,.72,.98,.42,.35][j]);
            const arm=arc(start,add(start,[x*.7,.27,z*.49]),add(p,[.087*x,.49,.011]),p);
            stalk(arm,taper(.058,.019),13,fine?18:8,fine?8:4,.11);
            const skin=(u,t)=>{
                const a=u*TAU+.29*sin(PI*t);
                const b=pow(max(.002,sin(t*PI)),.64)*(.67+.61*t);
                const w=r*b*(.93+.075*cos(8*a));
                return add(p,[w*cos(a)+.043*t*t,-r*3.27*t,w*sin(a)]);
            };
            grid(fine?32:12,fine?16:7,skin,21);
            for(let k=0;k<(fine?8:4);k++){
                const u=k/(fine?8:4);
                if(fine)stalk(t=>skin(u,t),t=>.006+.013*pow(abs(2*t-1),3),17,12,4);
                const foot=skin(u,.982),length=(.19+.23*abs(sin(k*3.87+j)))*r*5;
                const thread=t=>add(foot,[t*(.091*cos(TAU*u)+.063*sin(t*7+k)),-length*t,.144*t*sin(TAU*u+t*3)]);
                stalk(thread,taper(.012,.0007),17,fine?10:4,fine?5:3);
                if(fine&&k%3===0)oval(thread(.98),[.012,.023,.012],18,5,4);
            }
            if(fine)for(let k=0;k<8;k++){
                const q=arm(.18+.077*k);
                stalk(t=>add(q,[(k%2?1:-1)*.059*t,.112*t,.066*sin(PI*t)]),taper(.018),16,5,4);
            }
        }
        clump();
    }
    // A carnivorous mat. Unequal, interlocking teeth line the two folded
    // edges of one broad leaf, with a continuous seam down its throat.
    for(const fine of [true,false]){
        stilts(.44,.72,.098,7,fine);
        const throat=t=>[.067*sin(4*t),.25+.97*t,t*1.18-.62];
        stalk(throat,t=>.174*sin(PI*t)+.016,13,fine?14:7,fine?9:5);
        for(const f of [-1,1]){
            const jaw=(u,t)=>{
                const w=pow(.012+sin(PI*t),.62);
                return add(throat(t),[f*w*(.51*u+.156*sin(PI*u)),w*(.585*u-.132*sin(PI*u)),w*(.177*u-.169*sin(PI*u))]);
            };
            grid(fine?12:5,fine?27:12,jaw,22);
            stalk(t=>jaw(1,t),t=>.024+.016*sin(t*PI),15,fine?23:9,fine?7:4);
            for(let j=0;j<14;j++){
                const t=(j+.53+.24*f)/14,w=pow(sin(PI*t),.47);
                const base=jaw(1,t);
                const p=(x,y,z)=>add(base,[f*x*w,y*w,z*w]);
                stalk(arc(base,p(.014,.21,.05),p(-.119,.34,.081),p(-.303,.348+.074*cos(17*j),.169)),
                    taper(.015+.019*w),16,fine?8:3,fine?6:3);
                if(fine){
                    stalk(u=>jaw(u,t),taper(.008,.005),17,8,4);
                    oval(jaw(.876,t),[.016,.021,.018],18,5,4);
                }
            }
        }
        clump();
    }
    return meshes;
}

// Sort just the visible instances. Trunks use back-face culling, petals and
// cutout sprays expose their undersides in colour, reflection and shadow.
function drawGrove(r,scene,c,t,count,pass,fx){
    if(!r.atSea||!count||!W.plantGroups){r.architecture(count);return}
    const shadow=pass===1,coarse=shadow||r.reflecting;
    const ptr=W.plantGroups(count,...c.eye,coarse?0:[.29,.62,1][r.quality]);
    const ends=new Int32Array(W.memory.buffer,ptr,22);
    r.architecture(ends[0]);
    if(ends[0]===count)return;
    if(!r.forest){
        const parts=r.meshes?.take(24)?.shapes;
        r.forest=parts?[r.cube,...parts.map(shape=>r.mesh(shape))]:groveMeshes(r);
    }
    const g=r.gl,p=r.use(shadow?r.groveDepth:r.groveSurface,c,t);
    g.uniform1i(p.uPass,pass);
    if(!shadow){
        r.tex(2,r.sunMap.z,p.uShadow);
        g.uniform1f(p.uLamp,fx?.lamp||0);
        g.uniform1f(p.uScan,fx?.scan??-1);
        g.uniform3fv(p.uScanOrigin,fx?.scanOrigin||O);
        if(coarse)g.uniform1i(p.uQuality,0);
    }
    for(let i=1;i<ends.length;i++){
        if(i===5)g.disable(g.CULL_FACE);
        r.draw(r.forest[i],wasmBoxes,ends[i]-ends[i-1],ends[i-1]);
    }
    g.enable(g.CULL_FACE);
    g.useProgram(scene.program);
}
