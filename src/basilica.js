// Curved sanctuary meshes. Positions, analytic surface tangents and relief
// masks belong to the shared motif. Transforms are instanced per bay.
class Carving{
    constructor(){this.vertices=[];this.indices=[];this.lo=[1e6,1e6,1e6];this.hi=[-1e6,-1e6,-1e6]}
    surface(cols,rows,point,finish=0,shade=1,reverse=false){
        const start=this.vertices.length/9;
        const e=.000073;
        for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
            const u=i/cols,v=j/rows,p=point(u,v);
            const du=sub(point(min(1,u+e),v),point(max(0,u-e),v));
            const dv=sub(point(u,min(1,v+e)),point(u,max(0,v-e)));
            const n=norm(reverse?cross(dv,du):cross(du,dv));
            for(let d=0;d<3;d++){
                this.lo[d]=min(this.lo[d],p[d]);this.hi[d]=max(this.hi[d],p[d]);
            }
            this.vertices.push(...p,...n,typeof shade==='function'?shade(u,v):shade,finish,0);
            if(i===cols||j===rows)continue;
            const a=start+j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;
            if(reverse)this.indices.push(a,c,b,c,d,b);
            else this.indices.push(a,b,c,c,b,d);
        }
    }
    lathe(profile,n=36,finish=0,offset=O,ripple=null){
        // Profile triples are radius, height and occlusion. Duplicate the
        // ring at a cusp, keeping smooth normals along the circumference.
        for(let k=1;k<profile.length;k++){
            const a=profile[k-1],b=profile[k];
            this.surface(n,1,(u,v)=>{
                const t=u*TAU,y=mix(a[1],b[1],v);
                const r=max(.00001,mix(a[0],b[0],v))*(ripple?ripple(t,y):1);
                return [offset[0]+r*sin(t),offset[1]+y,offset[2]+r*cos(t)];
            },finish,(u,v)=>mix(a[2]??1,b[2]??1,v));
        }
    }
    oval(p,s,q=ID,n=14,m=9,finish=0,ao=1){
        this.surface(n,m,(u,v)=>{
            const a=TAU*u,t=PI*(v-.5)*.99994;
            return add(p,rotate(q,[s[0]*cos(t)*sin(a),s[1]*sin(t),s[2]*cos(t)*cos(a)]));
        },finish,(u,v)=>ao*(.81+.19*smooth(.1,.67,v)));
    }
    tube(points,r,n=6,finish=1,ao=1){
        const path=points.map((p,i)=>{
            const dir=norm(sub(points[min(points.length-1,i+1)],points[max(i-1,0)]));
            const x=norm(cross(dir,abs(dir[2])>.97?X:Z));
            return {p,x,y:cross(dir,x),r:typeof r==='function'?r(i/(points.length-1)):r};
        });
        this.surface(n,points.length-1,(u,v)=>{
            const a=u*TAU,f=v*(path.length-1),i=min(floor(f),path.length-2);
            const surf=({p,x,y,r})=>plus(plus(p,x,cos(a)*r),y,sin(a)*r);
            return lerp3(surf(path[i]),surf(path[i+1]),f-i);
        },finish,ao);
    }
    arc(profile,span=PI,n=36,finish=0,center=O){
        for(let k=1;k<profile.length;k++){
            const a=profile[k-1],b=profile[k];
            this.surface(n,1,(u,v)=>{
                let t=(u-.5)*span,r=mix(a[0],b[0],v);
                return add(center,[sin(t)*r,cos(t)*r,mix(a[1],b[1],v)]);
            },finish,(u,v)=>mix(a[2]??1,b[2]??1,v));
        }
    }
    mesh(renderer){
        if(this.vertices.length>=65536*9)throw Error('Ivory mesh exceeds index range');
        const mesh=renderer.mesh({data:new Float32Array(this.vertices),indices:new Uint16Array(this.indices),plant:true});
        mesh.middle=lerp3(this.lo,this.hi,.5);mesh.half=sub(this.hi,mesh.middle);
        return mesh;
    }
}
const traceIvory=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const polarIvory=(a,r,y=0)=>[sin(a)*r,y,cos(a)*r];
function marbleOrder(b,detail){
    const fine=detail===2,n=fine?48:detail?20:12;
    // Attic base and alternating convex torus / recessed scotia.
    b.lathe(fine?[
        [.001,0,.55],[1.41,0,.71],[1.43,.12],[1.4,.23],[1.25,.27,.62],
        [1.22,.34,.74],[1.29,.4],[1.31,.47],[1.27,.55],[1.12,.59,.73],
        [1.11,.64],[1.16,.68],[1.09,.76,.64],[1.08,.85,.68],[1.17,.89],
        [1.19,.95],[1.14,1.02],[1.035,1.06,.74],[1.04,1.14],[1.,1.19,.74]
    ]:[[.01,0,.66],[1.42,0],[1.4,.45],[1.13,.57,.71],[1.19,.95],[1,1.19,.73]],n,1);
    // A small entasis tapers to the neck. Fluting changes the silhouette.
    b.surface(fine?120:detail?48:16,fine?8:3,(u,v)=>{
        const a=u*TAU,depth=fine?.057:detail?.037:0;
        const r=1.-.132*v+.037*sin(PI*v)-depth*sqrt(.5+.5*cos(20*a));
        return polarIvory(a,r,1.13+v*7.29);
    },2,(u,v)=>(.66+.34*smooth(.01,.18,min(v,1-v)))*(fine?.958-.042*cos(20*u*TAU):1));
    b.lathe(fine?[
        [.83,8.33,.69],[.91,8.36],[.951,8.45],[.917,8.52],[.88,8.54,.66],[.91,8.7,.72],
        [1.,8.81,.83],[1.09,9,.78],[1.27,9.32,.76],[1.36,9.54],[1.23,9.62,.64],
        [1.36,9.67],[1.4,9.76],[1.53,9.8],[1.54,9.97],[1.5,10],[.001,10]
    ]:[[.85,8.34,.6],[.955,8.46],[.9,8.69,.72],[1.28,9.58],[1.53,9.73],[1.52,10],[.01,10]],n,1);
    if(!fine)return;
    for(let i=0;i<12;i++){
        const a=i*PI/6;
        // Two crowns of curled acanthus leaves fan out from the bell.
        for(let k=0;k<2;k++){
            const t=a+k*PI/12;
            b.surface(8,6,(u,v)=>{
                const x=2*u-1,phi=t+x*(.058+.17*sin(v*PI));
                const r=.884+.25*v+.24*v*v+.074*cos(x*PI*3)+.135*k;
                return polarIvory(phi,r,8.6+k*.29+.723*v+.159*sin(v*PI)-.097*abs(x));
            },0,(u,v)=>.62+.27*v+.107*cos(u*TAU*3));
        }
        b.oval(polarIvory(a,1.27,9.623),[.083,.077,.084],ID,7,5,1);
    }
    for(let j=0;j<4;j++)for(let s of [-1,1]){
        const q=ax(Y,j*PI/2);
        b.tube(traceIvory(28,t=>{
            const a=t*TAU*1.36+.12,r=.41-.367*t;
            return rotate(q,[s*(.901-r*cos(a)),9.318+r*sin(a),1.029]);
        }),t=>.095-.061*t,7,1);
    }
}
function romanArc(b,fine,free=false){
    // Semicircular archivolt, carved on both faces. The spandrel is
    // tangent to the arc over its full length, including at the springer.
    const n=fine?40:18;
    const front=fine?[[.784,.157,.71],[.8,.196],[.825,.197],[.828,.165,.7],[.849,.164],
        [.865,.19],[.881,.184],[.887,.158,.68],[.927,.155,.86],[.936,.195],[.948,.214],
        [.963,.209],[.977,.174],[.981,.134,.68],[1,.126,.79]]:[[.784,.174,.7],[.82,.2],[.87,.15,.67],[.95,.2],[1,.125,.71]];
    b.arc([[.784,-.16,.41],...front],PI,n,1);
    b.arc(front.map(([r,z,a])=>[r,-z,a]).reverse(),PI,n,1);
    if(free)b.arc([[1,.126],[1.019,.103],[1.019,-.103],[1,-.126]],PI,n,1);
    for(let s of [-1,1]){
        if(!free)b.surface(n,1,(u,v)=>{
            const t=(u-.5)*PI;
            return [sin(t),mix(cos(t),1.153,v),s*.126];
        },0,(u,v)=>.76+.19*sin(PI*v),s===-1);
        if(fine)for(let j=0;j<25;j++){
            const a=PI*((j+.5)/25-.5);
            b.oval([.908*sin(a),.908*cos(a),.162*s],[.023,.024,.016],ID,7,5,1);
        }
    }
}
function angelRelief(b){
    // A veiled, faceless figure with folded hands. Carve the drapery into
    // the profile and layer individual vanes over the two wing bones.
    b.surface(96,26,(u,v)=>{
        const a=TAU*u;
        const fold=(.033*cos(a*14+1.3*v)+.024*cos(a*9-2.1*v))*(1.1-.82*v);
        const shoulder=.172*exp(-((v-.856)**2)*207);
        const w=.49-.35*v+.07*sin(v*PI)+fold+shoulder;
        return [w*sin(a)+.072*sin(5*v),.04+v*2.87,.69*w*cos(a)+.157*v*v];
    },0,(u,v)=>.846+.139*cos(TAU*u*14+1.3*v));
    b.oval([-.048,2.924,.233],[.206,.308,.234],ax(X,.48),28,21,0,.82);
    b.surface(38,23,(u,v)=>{
        const a=(u-.5)*4.15+PI,r=.379-.127*v+.038*cos(a*8);
        return [sin(a)*r-.046,2.25+v*.97+.04*cos(a*5),.108+cos(a)*r+.089*v];
    },1,.94);
    b.oval([-.056,3.108,.12],[.288,.243,.295],ID,24,16,1);
    // The folded rim of the cowl curves over the brow, down to the stole.
    b.surface(38,11,(u,v)=>{
        const a=PI*(u-.5),r=.25+.029*sin(TAU*v)+.033*(1-v);
        return [-.048+r*sin(a),3.012+cos(a)*(.31+.049*sin(PI*v))+.036*v,
                .12+.29*v+.031*cos(8*a)*v+.06*cos(a)];
    },1,(u,v)=>.78+.22*sin(v*PI));
    const aureole=[-.061,3.024,-.27];
    b.arc([[.548,.0],[.574,.029],[.599,.022],[.607,-.007],[.591,-.037],[.556,-.025],[.548,0]],TAU,64,5,aureole);
    b.arc([[.629,0],[.642,.008],[.653,0],[.643,-.012],[.629,0]],TAU,64,1,aureole);
    for(let i=0;i<12;i++){
        const q=ax(Z,i*PI/6);
        b.oval(add(aureole,rotate(q,[0,.629,0])),[.023,i%3?.057:.129,.021],q,8,5,1);
    }
    for(let s of [-1,1]){
        const edge=traceIvory(20,t=>[s*(.311-.119*t)-.048,2.32+.732*t,.221+.176*t+.031*sin(t*PI*3)]);
        b.tube(edge,.034,9,1);
        // Draped sleeves turn at the elbow. A pair of seams follows the
        // wrist opening, so no perpendicular cap shows in a low-angle view.
        const arm=t=>[s*(.31+.142*sin(PI*t)-.23*t*t),2.485-.735*sin(PI*t)-.20*t,.076+.434*t];
        b.surface(24,26,(u,v)=>{
            const center=arm(v),a=u*TAU;
            const dir=norm(sub(arm(v+.001),arm(v-.001)));
            const x=norm(cross(dir,X)),y=cross(dir,x);
            const r=(.175+.054*sin(PI*v)-.063*v+.017*cos(a*9+2*v))*
                    (1-.57*smooth(.94,1,v))*(.58+.42*smooth(0,.14,v));
            return plus(plus(center,x,r*cos(a)),y,r*sin(a));
        },0,(u,v)=>.87+.097*cos(u*TAU*9+2*v));
        const hand=[s*.052,2.373,.502];
        b.oval(hand,[.056,.151,.081],ax(X,-.11),14,9,1);
        for(let i=0;i<4;i++){
            const k=.104-.013*abs(i-2);
            b.oval([s*.033,2.468+k*.21,.436+.039*i],[.028,k,.024],ax(X,-.21),8,6,1);
        }
        for(let i=0;i<2;i++){
            const t=.88+i*.047,dir=norm(sub(arm(t+.01),arm(t-.01)));
            const x=norm(cross(dir,X)),y=cross(dir,x);
            b.tube(traceIvory(24,v=>plus(plus(arm(t),x,.147*cos(TAU*v)),y,.147*sin(TAU*v))),.016,6,1);
        }
        // Two embroidered borders trace each fold of the stole.
        for(let j=0;j<2;j++)b.tube(traceIvory(25,t=>{
            const a=s*(.39+.13*j+.167*t),v=t*.735;
            const r=.517-.35*v+.07*sin(v*PI)+(.033*cos(a*14+1.3*v)+.024*cos(a*9-2.1*v))*(1.1-.82*v);
            return [r*sin(a)+.072*sin(5*v),.079+v*2.87,.69*r*cos(a)+.157*v*v];
        }),.014,6,1);
        for(let layer=0;layer<3;layer++)for(let i=0;i<13;i++){
            const k=i/12,l=layer*.18;
            const base=[s*(.18+.32*k),2.31-.49*k,-.134+.072*layer];
            const end=[s*(1.322+.653*sin(k*PI)-.574*l),4.28-3.28*k-l*(2.16-3.31*k),-.43+.17*k+.187*layer];
            b.surface(8,10,(u,v)=>{
                const x=u*TAU,mid=lerp3(base,end,v);
                const w=.199*pow(max(.0001,sin(v*PI)),.67)*(1.38-.6*v);
                mid[0]+=s*(.22*sin(PI*v)+w*cos(x)*(.6-k));
                mid[1]+=w*cos(x);mid[2]+=.49*w*sin(x)+.155*sin(PI*v);
                return mid;
            },0,(u,v)=>.652+.34*v+.051*cos(u*TAU),s<0);
        }
    }
}
function sanctuaryRose(b){
    for(let r of [.134,.26,.78,.89,.996]){
        b.arc([[r-.021,0],[r-.016,.026],[r,.04],[r+.021,.019],[r+.023,-.009],[r-.021,0]],TAU,80,1);
    }
    for(let i=0;i<12;i++){
        const q=ax(Z,TAU*i/12);
        b.tube(traceIvory(40,t=>{
            const a=t*TAU;
            return rotate(q,[.126*sin(a)*(1-.45*cos(a)),.506-.277*cos(a),.016]);
        }),.017,6,1);
        b.oval(rotate(q,[0,.847,.038]),[.045,.042,.037],q,9,7,1);
        b.tube([rotate(q,[0,.12,0]),rotate(q,[0,.251,0])],.014,6,1);
    }
    b.oval(O,[.079,.079,.056],ID,14,9,5);
}

function sacredMotif(name){
    const b=new Carving();
    switch(name){
        case 'censer':{
            b.lathe([[0,0],[.48,0],[.51,.065],[.42,.13],[.31,.155,.65],[.31,.21],[.41,.26],
                [.21,.49],[.19,.64],[.26,.69],[.28,.76],[.36,.79],[.51,.91],[.55,.98],[.55,1],[0,1]],24,6);
            for(let j=0;j<7;j++){
                const a=j*TAU/7,h=j===0?1.62:1.27+.105*sin(j*4),r=j===0?0:.36;
                b.lathe([[.066,1],[.065,h],[.04,h+.02],[0,h+.007]],9,0,polarIvory(a,r));
                b.oval(polarIvory(a,r,h+.085),[.041,.106,.041],ax(Z,.13*sin(j*9)),7,5,5);
            }
            break;
        }
        case 'baldachin':{
            b.lathe([[0,.28],[.42,.19],[.83,.065],[.93,0],[.99,.03],[1,.16],[.98,.19],[.86,.23],
                [.82,.31],[.77,.34],[.69,.56],[.55,.79],[.37,.94],[.18,1],[.18,1.08],[.25,1.12],[0,1.14]],80,1);
            for(let i=0;i<24;i++){
                const a=i*TAU/24;
                b.tube(traceIvory(12,t=>polarIvory(a,.19+.62*sin(t*1.55),.34+.664*cos(t*1.55))),.021,6,6);
                b.oval(polarIvory(a,.984,.108),[.058,.062,.061],ID,8,5,5);
                b.tube(traceIvory(12,t=>polarIvory(a+TAU*t/24,.971,.016-.137*sin(t*PI))),.008,5,6);
            }
            break;
        }
        case 'chain':{
            b.tube(traceIvory(30,t=>[t-.5,-.19*sin(t*PI),0]),.0026,6,6);
            for(let j=1;j<20;j++){
                const u=j/20,y=-.19*sin(u*PI);
                b.oval([u-.5,y-.006,0],[.004,j===10?.04:.011,.004],ID,6,5,j%2?6:5);
            }break;
        }
        case 'votive':{
            b.lathe([[0,0],[.325,0],[.345,.019],[.303,.053],[.29,.116],[.31,.153],
                [.254,.19],[.233,.67],[.326,.741],[.328,.81],[.35,.825],[.344,.92],[0,.93]],24,0);
            b.lathe([[.305,.071],[.339,.093],[.34,.129],[.294,.133]],24,6);
            b.lathe([[.28,.676],[.342,.72],[.342,.755],[.317,.769]],24,6);
            break;
        }
        case 'corinthian':marbleOrder(b,2);break;
        case 'ionic':marbleOrder(b,1);break;
        case 'distant':marbleOrder(b,0);break;
        case 'portal':romanArc(b,true,true);break;
        case 'arc':case 'vault':romanArc(b,name==='arc');break;
        case 'statue':angelRelief(b);break;
        case 'rose':sanctuaryRose(b);break;
        case 'lily':case 'star':{
            const l=name==='lily',petals=l?4:8;
            b.arc([[.87,0],[.935,.061],[1,.038],[.98,-.06],[.87,0]],TAU,32,1);
            for(let j=0;j<petals;j++){
                const q=ax(Z,j*TAU/petals);
                b.oval(rotate(q,[0,.45,0]),[l?.247:.089,l?.305:j%2?.219:.384,.116],q,8,6,1);
            }
            b.oval([0,0,.099],[.219,.219,.154],ID,12,7,5);
            break;
        }
        case 'shell':
            b.surface(80,19,(u,v)=>{
                const a=PI*(u-.5),t=v*PI*.5,r=.988+.035*cos(26*a);
                return [sin(a)*r*sin(t),cos(a)*r*sin(t),-cos(t)*.61];
            },2,(u,v)=>.57+.29*v+.083*cos(26*PI*u),true);
            break;
        case 'cornice':case 'lip':{
            const fine=name==='cornice';
            // The full annulus and its projecting mouldings have a common axis.
            const rim=fine?[[.977,0,.66],[.99,.041,.82],[.991,.102],[.994,.154],[.997,.201],
                [1,.231],[1,.27],[.996,.291,.74],[.996,.342,.97],[.987,.357,.71],
                [.985,.411,.81],[.985,.629,.89],[.993,.637,.66],[.993,.693],[.998,.721],
                [1,.771],[.998,.829],[.99,.86,.78],[.989,.941],[.985,1]]:
                [[.972,0,.63],[1,.21],[.99,.4,.64],[.99,.68,.84],[1,.78],[.99,1]];
            b.lathe([[.744,0,.38],...rim,[.744,1,.54],[.744,0,.44]],fine?176:112,1);
            break;
        }
        case 'wall':
            b.surface(156,1,(u,v)=>polarIvory(u*TAU,1,v),4,(u,v)=>.48+.33*sin(v*PI));
            break;
        case 'plate':
            b.lathe([[.001,-1,.48],[.931,-1,.47],[.959,-.91,.66],[.982,-.87],[.984,-.77,.65],
                [.954,-.716,.79],[.955,-.43,.75],[.993,-.394],[1,-.31],[.978,-.241,.64],
                [.982,-.187],[1,-.16],[1,-.034],[.994,0],[.001,0]],104,3);
            break;
        case 'deck':
            // Extruded walkway, with a chamfered lip and a coved underside.
            for(let s of [-1,1]){
                const p=[[0,0],[.989,0],[1,-.039],[1,-.139],[.986,-.166],[.99,-.205],[.98,-.25],[.961,-.34],[.983,-.92],[.96,-1],[0,-1]];
                for(let i=1;i<p.length;i++){
                    const a=p[i-1],c=p[i];
                    b.surface(1,1,(u,v)=>[s*mix(a[0],c[0],u),mix(a[1],c[1],u),2*v-1],3,1,s===1);
                }
                b.surface(1,1,(u,v)=>[(2*u-1)*.988,v-1,s],1,.85,s<0);
            }
            break;
        case 'bead':b.oval(O,[1,1,1],ID,14,11,1);break;
        case 'pearl':b.oval(O,[1,1,1],ID,8,5,1);break;
        case 'halo':case 'fillet':
            b.arc([[.983,.003],[.991,.016],[1,.018],[1.013,.008],[1.013,-.008],[.998,-.018],[.985,-.008],[.983,.003]],
                TAU,96,name==='halo'?5:1);break;
        case 'taper':
            b.lathe([[.001,0],[1,0],[1,.79],[.98,.96],[.92,1],[.001,1]],24,1);
            break;
        case 'reed':
            b.lathe([[.001,0,.7],[1,0],[.995,.046],[.81,.053,.67],[.815,.122],
                [.933,.13],[.91,.146,.73],[.895,.9],[.946,.921],[.935,.95,.74],[1,.96],[1,1],[.741,1],[.72,.848,.34],[0,.84,.16]],28,2);
            break;
        case 'rail':
            b.lathe([[.002,0,.67],[.25,0,.74],[.25,.11],[.171,.14,.71],[.212,.17],
                [.214,.24],[.196,.31],[.153,.382],[.105,.485],[.101,.574,.73],[.14,.605],
                [.127,.66],[.081,.681,.71],[.104,.742],[.177,.816],[.183,.861],[.134,.887,.68],
                [.234,.918],[.251,1],[.001,1]],14,1);
            break;
        case 'lamp':
            b.lathe([[.001,0],[.26,0,.71],[.29,.049],[.26,.091],[.196,.117,.68],
                [.23,.142],[.211,.167],[.146,.196],[.126,.483],[.131,.527],[.29,.587,.78],
                [.33,.632],[.36,.643],[.36,.683],[.33,.692,.65],[.295,.706],[.315,.748],[.182,.762],[.001,.762]],32,1);
            b.oval([0,.836,0],[.101,.182,.101],ID,16,13,5);
            for(let i=0;i<8;i++){
                const a=TAU*i/8;
                b.tube(traceIvory(13,t=>polarIvory(a,.123+.117*sin(PI*t),.752+t*.285)),.012,6,1);
            }
            b.oval([0,1.039,0],[.046,.046,.046],ID,9,7,1);
            break;
        case 'cross':
            for(let j=0;j<4;j++){
                const q=ax(Z,j*PI/2),l=j===2?1.21:.84;
                b.tube([O,rotate(q,[0,l,0])],.059,12,1);
                for(let k=-1;k<=1;k++)b.oval(rotate(q,[k*.079,l-.068*abs(k),0]),[.065,.065,.049],q,10,8,1);
            }
            b.oval([0,0,.018],[.133,.133,.081],ID,12,9,5);
            break;
        case 'blade':
            b.surface(12,18,(u,v)=>{
                const x=u*TAU,w=.13*pow(.0001+sin(PI*v),.73);
                return [w*cos(x),v,.36*w*sin(x)+.11*sin(PI*v)];
            },0,1,true);
            break;
        case 'branch':
            b.tube(traceIvory(16,t=>[.39*t*t,t,.054*sin(6*t)]),t=>.054-.049*t,13,2);
            for(let i=0;i<8;i++){
                const t=.21+.094*i,s=i%2?1:-1;
                b.tube(traceIvory(10,v=>[.39*t*t+.18*v*s,t+.153*v+.068*v*v,.054*sin(6*t)+.12*v]),
                    v=>.019-.017*v,8,1);
                for(let j=0;j<4;j++)b.oval([.39*t*t+s*(.093+.029*j),t+.107+.042*j,.12],
                    [.054,.093,.029],qxyz(.47,.13*j,-s*(.57+j*.21)),10,6,j===3?5:0);
            }
            break;
        case 'bell':
            b.lathe([[.49,.95],[.46,.88],[.44,.57],[.53,.28],[.68,.16],[.838,.079],[.93,.065],
                [1,.144],[.994,.2],[.83,.246],[.752,.334],[.69,.486],[.65,.74],[.61,.91],[.554,.994],
                [.419,1.067],[.284,1.078],[.27,1.13],[.01,1.13]],44,1);
            b.oval([0,.016,0],[.127,.184,.127],ID,14,9,1);break;
    }
    return b;
}
class Basilica{
    constructor(renderer){this.r=renderer;this.shapes=new Map();this.level=-1}
    prepare(level){
        const quality=this.r.quality;
        if(level===this.level&&this.detail===quality&&this.season===this.r.season)return;
        this.season=this.r.season;
        this.level=level;this.detail=quality;
        this.r.dirty=true;this.r.prev=null;
        this.groups=new Map();
        if(level===0)this.exterior();
        else {
            this.plan=true;this.interior(level);this.plan=false;
            this.shrine(level);
        }
    }
    place(name,p,s,q=ID,ao=1){
        if(typeof s==='number')s=[s,s,s];
        if(this.plan){p=mul(p,NAVE);s=mul(s,NAVE)}
        if(!this.shapes.has(name))this.shapes.set(name,sacredMotif(name).mesh(this.r));
        if(!this.groups.has(name))this.groups.set(name,{mesh:this.shapes.get(name),parts:[],batch:new Batch(128)});
        const group=this.groups.get(name),m=group.mesh;
        const center=add(p,rotate(q,m.middle.map((x,i)=>x*s[i])));
        const radius=len(m.half.map((x,i)=>x*s[i]));
        group.parts.push({center,radius,p,s:mul(s,2),q,ao});
    }
    draw(cam,t,pass,fx={}){
        const r=this.r,gl=r.gl,p=r.use(pass?r.ivoryDepth:r.ivory,cam,t);
        gl.uniform1i(p.uPass,pass);
        if(!pass){
            r.tex(2,r.sunMap.z,p.uShadow);
            r.tex(3,r.vault,p.uVault);
            gl.uniform1f(p.uLamp,fx.lamp||0);
            gl.uniform1f(p.uScan,fx.scan??-1);gl.uniform3fv(p.uScanOrigin,fx.scanOrigin||O);
        }
        let count=0;
        for(const {mesh,batch,parts} of this.groups.values()){
            batch.reset();
            for(const o of parts){
                if(pass){
                    if(dist(r.sc,o.center)>r.extent*2.58+o.radius)continue;
                }else if(offscreen(cam,o.center,o.radius)||dist(cam.eye,o.center)>2380+o.radius)continue;
                batch.box(o.p,o.s,0,o.q,o.ao);
            }
            if(batch.n){r.draw(mesh,batch.buf,batch.n);count+=batch.n}
        }
        return count;
    }
    ring(p,r,q=ID,lit=false,z=1){
        this.place(lit?'halo':'fillet',p,[r,r,r*z],q);
    }
    pillar(p,r,h,q=ID,kind='corinthian',ao=1){
        this.place(kind,p,[r,h/10,r],q,ao);
    }
    colonnade(center,rad,n,h,w,phase=0,near=1,inside=false){
        const half=rad*sin(PI/n),ap=rad*cos(PI/n);
        for(let i=0;i<n;i++){
            const t=i*TAU/n+phase,a=t+PI/n,side=cos(t);
            const front=inside||side>-.2;
            const grade=front?near:0;
            const p=add(center,polarIvory(t,rad)),q=ax(Y,t);
            const arch=add(center,polarIvory(a,ap,h));
            this.pillar(p,w,h,q,grade===2?'corinthian':grade?'ionic':'distant',.961);
            this.place(grade===2?'arc':'vault',arch,[half*1.003,half,half],ax(Y,a),.921);
            if(grade>0){
                const face=t+(inside?PI:0);
                const v=add(center,polarIvory(t,ap+(inside?-1:1)*half*.15,h+half*.77));
                this.place('bead',v,[half*.196,half*.196,half*.046],ax(Y,face),.816);
                if(grade===2||!inside&&center[1]<480){
                    const pattern=inside?'cross':['cross','lily','star'][mod(round(center[1]/80),3)];
                    this.place(pattern,add(v,polarIvory(face,half*.044)),half*.159,ax(Y,face));
                }
            }
        }
        return h+half*1.151;
    }
    exterior(){
        // The loggias continue beyond the high cloud deck. The vertical
        // translation is periodic so a climbing camera never approaches a roof.
        const z=158,r=301,step=80;
        const root=[0,0,z],n=48;
        for(let k=-2;k<=38;k++){
            const y=k*step,base=[0,y,z],high=k>=0&&k<=3;
            const quality=high&&this.detail>0?2:k>=-1&&k<8?1:0;
            const count=k===0?32:n;
            const radius=k===0?r+4:r;
            const h=step-11.5-radius*sin(PI/count)*1.151;
            this.place(k<6?'cornice':'lip',plus(base,Y,-11.5),[radius+13,11.5,radius+13]);
            this.place('wall',base,[r-51,70,r-51],ID,.58);
            this.colonnade(base,radius,count,h,k===0?5.4:4.17,PI/count,quality);
            // Deep galleries read as a second, shaded rhythm through the openings.
            if(k>=-1&&k<=7){
                const inner=r-45,span=inner*sin(PI/count),rise=68.5-1.151*span;
                for(let i=-count/3|0;i<=count/3;i++){
                    const a=i*TAU/count;
                    const q=ax(Y,a),mid=a-PI/count;
                    this.pillar(add(base,polarIvory(mid,inner)),span*.16,rise,ax(Y,mid),'distant',.58);
                    this.place('vault',add(base,polarIvory(a,inner*cos(PI/count),rise)),[span*1.004,span,span],q,.57);
                    if(high&&(i||k)){
                        const v=add(base,polarIvory(a,radius+1));
                        this.place('taper',v,[3.15,3.91,3.15],q,.75);
                        if((i||k)&&!(i%2))this.place('statue',plus(v,Y,3.7),[3.47,3.65,3.47],q,.96);
                    }
                }
            }
            if(k<8){
                const total=count*8;
                for(let i=-total/3|0;i<=total/3;i++){
                    const a=i*TAU/total;
                    this.place('pearl',add(base,polarIvory(a,radius+9,-5.81)),[1.13,1.15,.89],ax(Y,a),.89);
                }
            }
        }
        const gate=add(root,[0,0,311]);
        for(let j=0;j<3;j++){
            const r=24-j*3.4,d=gate[2]+9-5*j;
            this.place('portal',[0,35,d],[r,r,r],ID,1-.11*j);
            for(let s of [-1,1])this.pillar([s*.937*r,0,d],2.63,35);
        }
        this.place('shell',[0,35,gate[2]],[16.5,16.5,13],ID,.9);
        this.place('rose',[0,35,gate[2]+6],11.6);
        this.place('cross',[0,16,gate[2]+3],8.6);
        for(let j=0;j<4;j++)this.place('plate',plus(root,Y,-3.3-j*5),[331+7*j,6,331+7*j]);
        this.place('wall',plus(root,Y,-302),[343,284,343]);
        this.approach();
    }
    approach(){
        this.place('deck',[0,0,585],[7,2.2,185]);
        for(let s of [-1,1]){
            for(let i=0;i<15;i++){
                const z=746-22*i;
                this.place('lamp',[s*6.68,0,z],[2.3,3.17,2.3]);
                const q=ax(Y,-s*.94);
                if(i%2===1&&i!==1){
                    const p=[s*12,0,z];
                    this.pillar(plus(p,Y,-84),4.61,86,q,'ionic');
                    this.place('plate',plus(p,Y,2.4),[5.54,1.34,5.54]);
                    this.place('statue',plus(p,Y,2.4),3.85,q);
                }
                for(let j=1;j<34;j++)this.place('rail',[s*6.74,.13,z-j*(22/34)],[.85,.92,.85]);
            }
            this.place('deck',[s*6.74,1.21,585],[.31,.19,185]);
            this.place('deck',[s*6.74,.179,585],[.31,.18,185]);
            for(let k=0;k<8;k++){
                // Remote fragments of the processional aqueduct.
                const angle=s*(.68+k*.39),p=[s*(192+k*46),-126-k*16,667-k*122];
                const q=ax(Y,angle);
                this.pillar(p,6.1,151,q,'ionic');
                this.place('plate',plus(p,Y,25),[11,4.5,11]);
                this.place('statue',plus(p,Y,25),5.43,q);
            }
        }
    }
    island(x,z,r,y=0){
        this.place('plate',[x,y,z],[r,min(4,.84*r),r]);
    }
    path(x,z,w,l,yaw=0,y=0){
        this.place('deck',[x,y,z],[w*.5,2.2,l*.5],ax(Y,yaw));
    }
    shrine(f){
        const z=SPIRE[f][4],broken=this.season===1,dark=this.season===2;
        const horiz=ax(X,PI/2),rnd=random(f*953);
        // The tabernacle is just beyond the usable seal. The open front
        // keeps the line of sight clear from the full length of the nave.
        const foot=[0,0,z-8];
        for(let i=0;i<4;i++)this.place('plate',plus(foot,Y,.23*(i+1)),[5-i*.43,.24,4-i*.42]);
        this.place('votive',plus(foot,Y,.91),[7.33,1.48,3.95]);
        this.place('cross',add(foot,[0,1.58,1.14]),.62);
        const mid=add(foot,[0,8,-2]);
        this.place('cross',mid,4.35);
        this.ring(mid,5.15);this.ring(mid,4.84,ID,true);
        this.place('baldachin',plus(foot,Y,15),[10,8.4,10]);
        this.place('lily',plus(foot,Y,26.2),2.65);
        for(let i=0;i<44;i++){
            const q=ax(Z,i*TAU/44),h=i%2?1.08:1.93;
            this.place('blade',add(mid,rotate(q,[0,5.27,0])),[1.51,h,1.5],q);
        }
        for(let s of [-1,1]){
            for(let j=0;j<3;j++){
                this.pillar(add(foot,[s*(j===1?7.65:6.2),0,4-4*j]),.89,15);
                this.place('censer',add(foot,[s*(1+.49*j),2.25,0]),.7+.32*j);
            }
            this.place('statue',add(foot,[s*9.72,1.7,3]),3.4,ax(Y,-s*.52));
            this.place('votive',add(foot,[s*9.72,0,3]),[6.72,1.94,6.72]);
            for(let j=0;j<6;j++)this.place('censer',[s*(3.36+j*.58),0,z+1-j*.53],1.4+.2*j);
        }
        // Processional lamps, hanging wreaths and chapels give a human
        // measure between the seal and the surrounding giant order.
        const avenue=(a,b,w,chapels)=>{
            const l=dist(a,b),n=max(1,round(l/18)),v=norm(sub(b,a)),across=cross(v,Y);
            const q=ax(Y,atan2(-v[0],-v[2]));
            for(let j=0;j<=n;j++){
                const p=lerp3(a,b,j/n);
                for(let s of [-1,1]){
                    const u=plus(p,across,s*w);
                    if(!broken||rnd()>.39)this.place('censer',u,(dark?2.45:1.83)*(j%2?.84:1.21),q);
                    if(!chapels||j%2)continue;
                    const base=plus(p,across,s*(w+16));
                    if(broken&&hash(f*197+j*13+s)%10<4){
                        this.pillar(base,2.14,5,q,'distant');
                        for(let k=0;k<6;k++)this.place('pearl',add(base,[rnd()*9-4,0,rnd()*8-4]),[2.1,.8,1.9],qxyz(rnd(),k,1));
                        continue;
                    }
                    this.pillar(base,2.19,44,q,this.detail?'corinthian':'ionic');
                    if(j<n-1){
                        const top=plus(plus(base,Y,44),v,l/n);
                        this.place('vault',top,[l/n,17,17],qm(q,ax(Y,PI/2)));
                        this.place('chain',plus(top,Y,-1),[l*2/n,37,30],qm(q,ax(Y,PI/2)));
                        this.place('lamp',plus(top,Y,-11),4.4);
                    }
                    this.place('statue',plus(base,across,-s*4.64),2.82,qm(q,ax(Y,-s*1.2)));
                }
                if(!chapels||j%2||broken&&j%4)continue;
                const top=plus(p,Y,44);
                this.place('portal',top,[w+16,23,18],q);
                this.place('chain',top,[(w+16)*2,49,45],q);
                const wheel=plus(p,Y,31.76);
                this.place('taper',wheel,[.1,5.5,.1]);
                this.ring(wheel,5.4,horiz);this.ring(plus(wheel,Y,.66),4.47,horiz,true);
                for(let i=0;i<12;i++)this.place('censer',add(wheel,polarIvory(i*PI/6,5.39)),1.15);
                this.place('star',plus(wheel,Y,-2.6),2.45,q);
            }
        };
        if(f===2){
            for(let s of [-1,1])for(let t of [-1,1])avenue([0,0,24*NAVE*t],[19*NAVE*s,0,0],10,false);
        }else if(f===7){
            for(let i=0;i<3;i++){
                const pos=[0,0,(12-8*i)*NAVE];
                for(let s of [-1,1]){
                    this.pillar(plus(pos,X,s*8.38),.94,13);
                    this.place('censer',add(pos,[s*6,0,0]),1.75);
                }
                this.place('portal',plus(pos,Y,13),[8.39,8.39,10]);
                this.place('star',plus(pos,Y,18),1.72);
            }
        }else{
            const near=SPIRE[f][2]+4;
            avenue([0,0,near],[0,0,f===4?-95:z+9],f===6?16:12,[1,3,5,8].includes(f));
        }
        const r=f===6?53:f===7?58:133;
        for(let i=0;i<32;i++){
            const a=(i+.5)*PI/16,q=ax(Y,a+PI);
            if(broken&&rnd()<.31)continue;
            this.place('chain',polarIvory(a,r,94),[r*.198,85,85],q);
            if(i%2)continue;
            this.place('taper',polarIvory(a,r,58),[.21,21,.21]);
            this.place(i%4?'lily':'cross',polarIvory(a,r,52),6,q);
        }
        if(broken){
            const first=f===8?29:SPIRE[f][2];
            for(let j=0;j<12;j++){
                const x=(j%2?1:-1)*(7+6*rnd()),z=first-4-1.66*j;
                const p=[x,0,z];
                if(j%3===0)this.place('rail',plus(p,Y,.39),2.17,qxyz(1.56,j,.52));
                for(let k=0;k<7;k++){
                    const u=add(p,[rnd()*4-2,0,rnd()*4-2]),r=.047+.41*rnd()**3;
                    this.place('pearl',u,[r,.49*r,.69*r],qxyz(k,3*j,.46),.58+.33*rnd());
                }
            }
            for(let i=0;i<93;i++){
                const a=rnd()*TAU,y=rnd()*8-3;
                this.place('votive',polarIvory(a,198+28*rnd(),y),[21,22,21],qxyz(1.43,a,.2));
            }
        }
    }
    interior(f){
        const horizontal=ax(X,PI/2);
        for(let k=-1;k<=1;k++){
            const y=64*k,center=[0,y,0];
            this.colonnade(center,54,20,34,1.67,PI/20,k===0&&this.detail>0?2:k===1?1:0,true);
            this.place('cornice',[0,y+43.7,0],[61,8,61]);
            this.place('lip',[0,y+52,0],[62,11.99,62]);
            if(k===0){
                for(let j=0;j<20;j++){
                    const a=j*TAU/20;
                    const q=ax(Y,a+PI);
                    const v=polarIvory(a,62,0);
                    if(((f===8||f===7||f===1)&&j>=8&&j<=12)||j%2)continue;
                    this.place('statue',v,5.4,q,.88);
                    this.place('plate',v,[8.86,7,8.86]);
                    this.ring(plus(v,Y,16),5.3,q,false);
                }
            }
        }
        for(let k=1;k<4;k++)this.ring([0,-16*k,0],27+5*k,horizontal,false);
        if(f===1){
            this.island(0,0,40);
            for(let j=0;j<5;j++){
                const z=28-j*14;
                for(let s of [-1,1]){
                    this.pillar([17*s,0,z],1.88,33);
                    if(j<4){
                        this.place('arc',[17*s,33,z-7],[7,7,12],ax(Y,s*PI/2));
                        this.place('statue',[17*s,0,z-7],2.29,ax(Y,-s*PI/2));
                    }
                }
                this.place('arc',[0,33,z],[17.03,16,13.7]);
            }
            this.place('rose',[0,21.7,-36],14);
            this.ring([0,21.7,-36],14.8,ID,true);
            this.place('shell',[0,21.7,-37],[15,15,9]);
            for(let j=0;j<9;j++)for(let s of [-1,1])this.place('lamp',[s*12,0,28-j*7],1.73);
        }else if(f===2){
            for(let s of [-1,1]){
                this.island(0,24*s,12);this.island(19*s,0,10,.012);
                for(let t of [-1,1]){
                    this.path(9.5*s,12*t,6.4,31,-.6696*s*t,-.013);
                    this.pillar([26*s,0,4*t],1.25,23);
                }
                this.place('arc',[26*s,23,0],[4,4,6],ax(Y,s*PI/2));
                this.place('shell',[26*s,12,0],[4,6,7],ax(Y,-s*PI/2));
            }
            for(let i=0;i<12;i++){
                const a=i*TAU/12;
                this.place('blade',polarIvory(a,5,-19),[10,32,21],qm(ax(Y,a),ax(X,.083)));
            }
            for(let i=0;i<4;i++)this.ring([0,13+i*1.51,0],5.4+i*1.85,horizontal,i===2);
        }else if(f===3){
            this.path(0,2,32,77);
            for(let s of [-1,1])for(let i=0;i<27;i++){
                const z=36-i*2.8,h=13+10*(1+cos(i*.724))+.37*i;
                this.place('reed',[s*17.31,0,z],[1.29,h,1.29]);
                this.place('reed',[s*20,0,z-1.4],[1.36,51-h*.36,1.36],ID,.86);
                if(!(i%6))this.place('bell',[s*12,30,z],2.4);
            }
            for(let i=0;i<19;i++){
                const x=(i-9)*2.15;
                this.place('reed',[x,-3,-41],[1.052,31+14*cos(i*.697),1.052]);
            }
            this.place('cross',[0,16,-35],7.6);
        }else if(f===4){
            this.island(0,0,32);
            for(let i=0;i<5;i++){
                const q=qm(ax(Y,.81*i),ax(X,i*.37-.46));
                const p=[0,32,-5],r=19+2.2*i;
                this.ring(p,r,q);this.ring(p,r-1.22,q,true);
                for(let j=0;j<12;j++){
                    const w=add(p,rotate(q,[r*sin(j*PI/6),r*cos(j*PI/6),0]));
                    this.place('bead',w,.96);
                }
            }
            this.place('rose',[0,32,-5],11);
            for(let i=0;i<12;i++){
                const a=i*TAU/12;
                this.place('lamp',polarIvory(a,30),3.41);
            }
        }else if(f===5){
            this.island(0,0,39);
            for(let i=0;i<10;i++){
                const pos=polarIvory((i+.5)*TAU/10,29);
                this.pillar(pos,1.41,17);
                for(let j=0;j<7;j++){
                    const q=ax(Y,j*TAU/7+i);
                    this.place('branch',plus(pos,Y,5),[23,20+3*sin(i+j),21],q);
                }
            }
            for(let s of [-1,1]){
                const p=[s*12,0,0];
                this.ring(plus(p,Y,3.7),3.51,ax(Y,-s*.51));
                this.place('rose',plus(p,Y,5.61),1.19,ax(Y,-s*.51));
            }
        }else if(f===6){
            this.path(0,0,9,82,0,-.016);this.island(0,0,12);
            for(let s of [-1,1]){
                this.island(0,s*27,11);this.island(s*18,0,8,.023);
                this.path(s*10,0,7,12,PI/2,-.031);
                for(let j=0;j<7;j++){
                    const z=(j-3)*13;
                    const p=[s*23,7+4*cos(j*1.56),z];
                    this.place('bell',p,5.59);
                    this.place('taper',plus(p,Y,6),[.167,56,.167]);
                    this.ring(plus(p,Y,1),6.43,horizontal,true);
                }
            }
            for(let j=0;j<7;j++){
                const p=[0,17,(j-3)*13];
                this.ring(p,21.5);this.ring(p,22.47,ID,true);
            }
        }else if(f===7){
            this.island(0,26,8);this.island(0,-21,13);
            for(let j=0;j<3;j++){
                this.island(0,12-8*j,2.59);
                this.ring([0,-3.44,12-8*j],3.32,horizontal,true);
            }
            this.place('statue',[0,-3,-39],9.27);
            for(let s of [-1,1])for(let i=0;i<17;i++){
                const p=[s*(7+i*.59),-.33*i,-35-.87*i];
                this.place('blade',p,[19,29+.46*i,16],ax(Z,-s*(.13+i*.063)));
            }
            this.ring([0,23,-42],22);this.ring([0,23,-42],23,ID,true);
        }else{
            this.island(0,0,33);
            const p=[0,32,-54];
            for(let i=0;i<4;i++)this.ring(p,24+i*1.13,ID,i===1);
            for(let i=0;i<72;i++){
                const q=ax(Z,TAU*i/72);
                this.place('blade',add(p,rotate(q,[0,27,0])),[3.4,i%3?7:14,4],q);
            }
            for(let s of [-1,1])for(let j=0;j<4;j++){
                const a=s*(.64+j*.54);
                this.place('statue',polarIvory(a,34),4.37,ax(Y,PI+a));
            }
            this.place('cross',p,10);
        }
    }
}
