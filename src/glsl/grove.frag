precision highp sampler2DShadow;
in vec3 vWorld,vNormal,vShadow;
in vec2 vFace,vGrain;
flat in vec3 vMat;
uniform sampler2DShadow uShadow;
uniform sampler2D uLeaves,uBark;
uniform vec2 uSS;
uniform float uLamp,uScan;
uniform vec3 uScanOrigin;
out vec4 color;

float visibility(){
    if(any(lessThan(vShadow,vec3(.001)))||any(greaterThan(vShadow,vec3(.999))))return .74;
    vec3 p=vShadow-vec3(0,0,.91*uSS.y);
    float f=texture(uShadow,p);
    if(uQuality>0){
        vec2 s=vec2(.87,.33)*uSS.y;
        f=(f+texture(uShadow,p+vec3(s,0))+texture(uShadow,p-vec3(s,0))+
           texture(uShadow,p+vec3(-s.y,s.x,0))+texture(uShadow,p+vec3(s.y,-s.x,0)))*.2;
    }
    return f;
}
vec3 relief(vec3 n,vec3 dx,vec3 dy,float h){
    vec3 a=cross(dy,n),b=cross(n,dx);
    float area=dot(dx,a);
    vec3 g=(a*dFdx(h)+b*dFdy(h))*sign(area)/max(1e-8,abs(area));
    return normalize(n-clamp(g,vec3(-.62),vec3(.62)));
}
void main(){
    float level=uHalf>0.?SEA-2.6:SKYSEA+2.6;
    if(uReflection>.5&&(vWorld.y-level)*uHalf<-.04)discard;
    int m=int(vMat.x+.5),form=int(vMat.z+.5);
    vec3 v=uEye-vWorld;
    float d=length(v);
    v/=max(d,.001);
    vec3 n=normalize(vNormal)*(gl_FrontFacing==(uReflection<.5)?1.:-1.);
    vec3 dx=dFdx(vWorld),dy=dFdy(vWorld);
    float tone=vMat.y;
    vec3 albedo,glow=vec3(0.);
    float through=0.,spec=.028,ambient=.0,shine=28.;
    if(form>=13){
        float u=vGrain.x,t=vGrain.y;
        float s=sin(6.283185*u);
        float beat=.5+.5*sin(uTime*1.83+tone*6.28+vWorld.y*1.97);
        vec3 bark=texture(uBark,vec2(u,t*1.73)).rgb;
        float stripe=.5+.5*cos(6.283185*(8.*u+.27*sin(8.*t+5.*s)));
        float ridges=stripe*stripe;
        float sap=sat(.67*bark.r+.29*bark.g+.18*ridges);
        vec3 dark=mix(vec3(.058,.049,.074),vec3(.137,.25,.178),tone);
        vec3 rind=mix(dark*.47,vec3(.474,.424,.252),sap*sap);
        albedo=rind;
        ambient=.158;spec=.094;
        if(form==14){
            // An amber iris with radial fibres and a slit pupil that shifts
            // toward the observer. The waxy lids close over the cornea.
            vec2 eye=vGrain;
            float radius=length(eye);
            float a=atan(eye.y,eye.x);
            float pupil=length(eye*vec2(4.42,1.31));
            float silk=.5+.5*cos(97.*a+sin(43.*a)*3.+radius*6.);
            float iris=.53+.19*cos(31.*a+radius*9.)+.16*sin(71.*a)+.16*silk;
            float lid=smoothstep(.89,.948,abs(vFace.y)+tone*.984);
            float rim=smoothstep(.72,.849,radius);
            float mask=1.-smoothstep(.93,1.,pupil);
            float spot=1.-smoothstep(.032,.094,length(eye-vec2(-.215,.32)));
            spot+=.78*(1.-smoothstep(.014,.046,length(eye-vec2(-.086,.217))));
            vec3 amber=mix(vec3(.443,.091,.018),vec3(1.,.798,.235),iris);
            vec3 lens=mix(amber,vec3(.081,.013,.026),rim);
            lens=mix(lens,vec3(.63,.436,.241)*(.45+bark.r),smoothstep(.884,1.02,radius));
            lens=mix(lens,vec3(.013,.009,.026),mask);
            float wet=pow(1.-sat(dot(n,v)),3.);
            albedo=mix(lens,rind*(.54+.4*abs(vFace.y)),lid);
            glow=(vec3(spot)+.17*wet+amber*.33*(1.-mask)*(1.-rim))*(1.-lid);
            spec=.076+.139*(1.-lid);shine=74.;ambient=.315;
        }else if(form==15){
            albedo=mix(vec3(.154,.045,.049),vec3(.456,.206,.103),sap);
            spec=.131;
        }else if(form==16||form==19){
            float bleaching=smoothstep(.01,.87,t+.16*bark.r);
            vec3 base=form==16?vec3(.193,.089,.066):vec3(.116,.25,.203);
            vec3 bone=form==16?vec3(.908,.756,.471):vec3(.814,.841,.631);
            albedo=mix(base,bone,.21+.79*bleaching)*(.733+.37*sap+.115*ridges);
            through=.217;spec=.098;shine=53.;
            if(form==19)glow+=vec3(.032,.137,.112)*bleaching*(.6+.4*beat);
        }else if(form==17){
            albedo=mix(vec3(.066,.062,.09),vec3(.19,.35,.242),sap);
            spec=.14;
        }else if(form==18){
            albedo=vec3(.193,.541,.471);
            glow=vec3(.397,.864,.649)*(.56+.44*beat);
            spec=.18;
        }else if(form==20||form==22){
            float vein=abs(sin(44.*t+1.23*sin(7.*u)+2.*u));
            float veins=(1.-smoothstep(.016,.17,vein))*(1.-smoothstep(.19,.62,fwidth(vein)));
            if(form==20){
                albedo=mix(vec3(.069,.169,.156),vec3(.365,.53,.361),u);
                albedo+=vec3(.146,.232,.149)*veins;
            }else{
                float lip=smoothstep(.8,.988,u);
                albedo=mix(vec3(.136,.028,.062),vec3(.571,.104,.071),u*.83+.21*bark.r);
                albedo=mix(albedo,vec3(.162,.288,.144),lip);
                albedo+=vec3(.23,.095,.029)*veins;
                glow=vec3(.186,.027,.013)*beat*veins;
            }
            through=.32;spec=.127;
        }else if(form==21){
            float a=6.283185*u+.29*sin(3.14159*t);
            float line=abs(sin(a*4.+.056*sin(24.*t+3.*s)));
            float vein=smoothstep(.046,.51,line);
            float core=pow(max(0.,sin(3.14159*t)),.86)*vein;
            float dots=1.-smoothstep(.08,.29,length(fract(vec2(8.*u,16.*t+.28*s))-.5));
            vec3 deep=mix(vec3(.072,.033,.135),vec3(.038,.224,.256),tone);
            albedo=mix(deep,vec3(.129,.557,.518),core)*(.73+.38*sap);
            glow=vec3(.152,.617,.578)*core*(.31+.46*beat+.47*dots+.4*t);
            spec=.193;through=.33;shine=59.;
        }
        if(form!=14&&form!=18&&uQuality>0)
            n=relief(n,dx,dy,(bark.r+.19*ridges)*.0037*(1.-smoothstep(4.,17.,d)));
    }else if(form==3){
        vec2 tile=vec2(m==33||m==39?1.:0.,m>=34?1.:0.);
        vec4 leaf=texture(uLeaves,(tile+vec2(vGrain.x,1.-vGrain.y))*.5);
        if(leaf.a<.445)discard;
        float floret=m==34||m==35?smoothstep(.52,.76,leaf.r):0.;
        // Atlas green stores the fold, blue partitions stems and warm tips.
        vec3 green=m==39?vec3(.238,.368,.147):m==33?vec3(.164,.318,.142):vec3(.153,.297,.177);
        vec3 lit=m==35?vec3(.94,.087,.048):vec3(.825,.771,.615)*(.7+.36*leaf.r);
        vec3 blade=green*(.39+leaf.r*.98);
        blade*=mix(vec3(.78,.97,1.16),vec3(1.24,1.09,.71),leaf.b);
        if(m==32){
            blade=mix(vec3(.142,.12,.087),blade,smoothstep(.14,.36,leaf.r));
            blade*=.78+.3*smoothstep(.09,.91,length(vFace));
        }
        albedo=mix(blade,lit,floret)*tone;
        n=normalize(n*(m==32?.36:.63)+vec3(.75*(leaf.g-.5),uHalf*.56,.51*(leaf.b-.52)));
        through=.44+.27*leaf.g;
        ambient=.19+.08*floret;
    }else if(m==31){
        vec3 bark;
        if(tone<.99&&form==1){
            // Sample the same grain across joints of the main trunk. The
            // two projections blend as the bark turns around the cylinder.
            float h=(vWorld.y-SEA)*-.406*uHalf;
            vec3 a=texture(uBark,vec2(vWorld.x*.613,h)).rgb;
            vec3 b=texture(uBark,vec2(vWorld.z*.613,h)).rgb;
            bark=mix(a,b,smoothstep(.24,.86,abs(n.x)));
        }else bark=texture(uBark,vGrain).rgb;
        float base=abs(vWorld.y-(vWorld.y>(SEA+SKYSEA)*.5?SKYSEA:SEA));
        float root=1.-smoothstep(.05,1.82+.61*bark.b,base);
        float moss=sat(bark.b*(.59+1.33*root+.58*max(.0,n.y*uHalf))+.24*root);
        float pale=bark.g*(.79-.46*moss);
        vec3 dry=mix(vec3(.158,.127,.10),vec3(.369,.302,.224),smoothstep(.22,.88,bark.r));
        albedo=mix(dry,vec3(.563,.577,.423),pale);
        albedo=mix(albedo,vec3(.204,.308,.119)*(.61+.94*bark.r),moss);
        float h=bark.r-.5;
        if(form==2){
            float radial=length(vFace)+.095*h;
            h+=.061*sin(radial*113.);
            albedo=vec3(.356,.26,.158)*(.89+h);
        }
        if(uQuality>0)n=relief(n,dx,dy,h*.016*(1.-smoothstep(4.,24.,d)));
        albedo*=(.92+h*.79)*(.72+.28*tone)*(.75+.25*smoothstep(0.,.83,base));
        spec=.067-.046*moss;
        ambient=.076;
    }else if(form==4){
        float x=vFace.x,t=vGrain.y;
        float rib=x*(8.8-1.81*t)+.24*sin(t*4.74+x*3.)+.21*sin(tone*46.);
        float vein=1.-smoothstep(.012,.125,abs(fract(rib)-.5));
        float aa=1.-smoothstep(.24,.55,fwidth(rib));
        float fold=sin(rib*2.38+t*1.56);
        float rim=smoothstep(.76,.988,t)+.47*smoothstep(.8,1.,abs(x));
        if(m==37||m==35){
            albedo=mix(vec3(.334,.013,.058),vec3(.996,.059,.043),smoothstep(.02,.64,t));
            albedo+=vec3(.098,.142,.114)*rim;
        }else{
            albedo=mix(vec3(.633,.461,.173),vec3(.943,.914,.854),smoothstep(.0,.58,t));
            albedo+=vec3(.027,.037,.061)*rim;
        }
        float micro=sin(51.*rib+cos(53.*t))*(1.-smoothstep(.017,.086,fwidth(rib)));
        albedo*=(.97+.36*(tone-.94))*(1.+.061*fold-.096*vein*aa-.13*pow(abs(x),4.)+.037*micro);
        ambient=.316;through=.67;spec=.027;shine=44.;
    }else if(form==5){
        float t=vGrain.y,x=abs(vFace.x);
        float a=10.*t-2.01*x-.44*x*x;
        float ribs=(1.-smoothstep(.014,.089,abs(fract(a)-.5)))*(1.-smoothstep(.17,.49,fwidth(a)));
        float vein=1.-smoothstep(.012,.071,x);
        albedo=mix(vec3(.075,.191,.072),vec3(.222,.339,.112),.28+t*.57);
        albedo+=vec3(.146,.181,.065)*(vein+.54*ribs+.43*smoothstep(.89,1.,x));
        through=.48;spec=.088;ambient=.11;
    }else if(form==10){
        float tip=vGrain.y;
        albedo=mix(vec3(.064,.134,.065),vec3(.285,.448,.137),tip);
        albedo*=1.+(tone-1.67)*1.21+.116*abs(vFace.x);
        through=.51*tip;spec=.016;ambient=.136;
    }else if(form==12){
        float vein=1.-smoothstep(.0,.105,abs(vFace.x));
        float tint=.37+.43*vGrain.y+.28*vein+.1*vFace.x;
        albedo=mix(vec3(.088,.182,.094),vec3(.297,.441,.143),tint)*tone;
        n=normalize(n+vec3(.0,.49*uHalf,.0));
        through=.47;spec=.046;ambient=.147;
    }else if(m==38||form==11){
        albedo=vec3(.179,.262,.083)*(.95+.105*cos(vGrain.x*31.42));
        through=.33;ambient=.16;
    }else{
        albedo=form==6?vec3(.327,.116,.031):form==7?vec3(.888,.503,.101):
               form==8?vec3(.997,.685,.134):vec3(.74,.334,.054);
        ambient=.367;spec=.106;shine=19.;
    }
    float sh=visibility(),sun=dot(n,uKey);
    float back=pow(sat(dot(-v,uKey)),3.);
    float sky=sat(.5+.5*uHalf*n.y);
    vec3 hemi=mix(vec3(.306,.349,.393),vec3(.647,.762,.838),sky);
    hemi*=.74+.26*sh;
    vec3 light=hemi+vec3(.134,.128,.102)+ambient+sh*uLight*max(0.,sun)*.684;
    light+=vec3(1.,.925,.562)*through*(.112+sh*(.46*abs(sun)+.64*back));
    if(form==4)light*=.78+.155*smoothstep(.07,.86,vGrain.y);
    if(form==3)light*=.87+.13*sky;
    float fresnel=pow(1.-sat(dot(n,v)),3.);
    float lobe=pow(sat(dot(reflect(-v,n),uKey)),shine);
    vec3 c=albedo*light+spec*(uLight*(.13+sh*lobe)+fresnel*vec3(.52,.76,.87));
    if(uLamp>0.)c+=albedo*vec3(.912,.989,1.)*uLamp*sat(1.-d/23.)*(.18+.65*smoothstep(.72,.99,dot(-v,uFront)));
    if(uScan>=0.)c+=vec3(.33,.83,.8)*exp(-abs(length(vWorld-uScanOrigin)-uScan)*.93)*(.35+fresnel);
    float fog=1.-exp(-max(0.,d-3.)*mix(.0026,.0059,uGrove));
    color=vec4(mix(c+glow,uFog,fog),1.);
}
