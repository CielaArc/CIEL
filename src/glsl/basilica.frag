precision highp sampler2DShadow;
in vec3 vP,vN,vSC;
in vec2 vRelief;
uniform sampler2DShadow uShadow;
uniform vec2 uSS;
uniform float uLamp,uScan;
uniform vec3 uScanOrigin;
out vec4 color;
// @ivory
float contact(vec3 sc){
    float bound=max(abs(sc.x-.5),abs(sc.y-.5));
    if(bound>.5||sc.z<.001||sc.z>.999)return 1.;
    sc.z-=.72*uSS.y;
    vec2 b=vec2(.93,.61)*uSS.y;
    float x=texture(uShadow,sc);
    if(uQuality!=0){
        x+=texture(uShadow,sc+vec3(b,0.))+texture(uShadow,sc-vec3(b,0.));
        b=vec2(-b.y,b.x);
        x+=texture(uShadow,sc+vec3(b,0.))+texture(uShadow,sc-vec3(b,0.));
        x*=.2;
    }
    return mix(x,1.,smoothstep(.412,.5,bound));
}
void main(){
    vec3 n=normalize(vN),ray=vP-uEye;
    float d=length(ray);
    vec3 view=ray/max(.001,d);
    if(uTower==1.&&ray.y>1710.)discard;
    int surface=int(vRelief.y+.5);
    vec3 grain=ivoryGrain(vP,n,d);
    float inscribed=0.;
    if(surface==3&&n.y>.93)inscribed=intaglio(vP);
    float height=grain.y-.006*inscribed;
    if(d<73.&&uQuality!=0){
        vec3 dx=dFdx(vP),dy=dFdy(vP);
        vec3 a=cross(dy,n),b=cross(n,dx);
        float det=dot(dx,a);
        vec3 slope=(a*dFdx(height)+b*dFdy(height))*sign(det)/max(.000001,abs(det));
        n=normalize(n-clamp(slope,vec3(-.235),vec3(.235))*(1.-smoothstep(9.,67.,d)));
    }
    float shadow=contact(vSC);
    float lambert=dot(n,uKey);
    float rim=pow(1.-sat(dot(n,-view)),3.);
    float gloss=surface==1?.31:surface==2?.09:surface==3?.242:.116;
    float cavity=vRelief.x;
    if(surface==4)cavity*=.77;
    float wrap=sat((lambert+.19)/1.19);
    vec3 sky=mix(vec3(.227,.223,.219),vec3(.641,.682,.724),sat(n.y*.64+.436));
    vec3 ambient=sky*(.73+.27*shadow)+vec3(.109,.091,.076)*sat(n.z*.66+n.x*.39);
    vec3 light=ambient+uLight*(.556*wrap*shadow+.061);
    if(uTower>1.)light+=vec3(.098,.091,.082)*(.45+.55*sat(1.-n.y));
    float edge=sat(dot(uKey,reflect(view,n)));
    float lit=shadow*pow(edge,62.-grain.z*84.);
    float transmission=.142*rim*(.63+.37*shadow);
    vec3 ivory=vec3(.983,.927,.814)+grain.x*1.39+grain.z*vec3(.134,.052,-.139);
    vec3 c=ivory*light*(1.-inscribed)*cavity;
    c+=uLight*gloss*(lit+.368*rim)+ivory*(transmission+.036*wrap);
    if(surface==5)c=vec3(1.04,1.,.905);
    if(uTower>1.){
        bool ruined=uSeason==1.,vespers=uSeason==2.;
        float gold=surface==6?1.:surface==1?.915:0.;
        if(surface==3&&n.y>.93){
            // Two guilloche borders and a circular compass inlaid in the
            // floor. Fade thin cuts before they can alias down the nave.
            vec2 st=vP.xz;
            vec2 fw=max(fwidth(st),vec2(.0001));
            float r=length(st),x=abs(st.x),w=length(fw);
            float az=atan(st.y,st.x);
            float med=hairline(r-12.,.13,w)+hairline(r-13.6,.06,w);
            med+=hairline(r-8.-3.2*cos(az*12.),.119,3.*w);
            med+=hairline(r-7.5-3.1*cos(az*12.),.043,3.*w);
            med+=hairline(r-5.66,.08,w);
            float trim=hairline(x-6.2,.124,fw.x)+hairline(x-7.61,.085,fw.x);
            trim+=hairline(abs(x-6.91)-.436*cos(st.y*1.62),.106,w);
            trim+=hairline(x-9.28,.041,fw.x);
            float rose=length(vec2(fract(st.y*.25+.5)*4.-2.,x-8.52));
            trim+=hairline(rose-.417,.066,w);
            float lane=smoothstep(14.,15.,r);
            gold=sat(med+lane*trim);
            c*=1.-lane*.19*smoothstep(6.15,6.22,x)*(1.-smoothstep(7.55,7.68,x));
        }
        vec3 ref=reflect(view,n);
        float bar=.5+.5*sin(atan(ref.x,ref.z)*24.+.6*sin(ref.y*13.));
        float gild=.29+.56*wrap*shadow+.23*rim+.18*bar;
        gild+=.49*pow(bar,12.)+.74*pow(1.-abs(ref.y),7.)+1.16*lit;
        vec3 foil=vec3(.966,.555,.147)*gild+vec3(.296,.26,.173)*smoothstep(.88,1.6,gild);
        c=mix(c,foil*cavity*(.89+.11*shadow+grain.x*1.29),gold);
        if(ruined){
            vec2 uv=(vP.xz+vP.y*vec2(.52,.76));
            vec3 dross=texture(uIvory,uv*.027).rgb;
            float fracture=abs(dross.b-.51+.16*dross.r-.092);
            float seam=hairline(fracture,.006,fwidth(fracture)+.0001);
            c=mix(c,vec3(luma(c)),.63)*(.62+.19*dross.r+.23*dross.b-.32*seam);
        }
        if(vespers)c*=vec3(.205,.255,.352)+.126*rim+(surface==3?.089:0.);
        if(uSeason==3.)c=mix(c,vec3(luma(c)),.37)*1.21+vec3(.056,.073,.097);
        if(surface==5)c=vespers?vec3(1.41,.87,.45):vec3(1.49,1.17,.71);
        if(surface==3){
            vec2 grid=vec2(abs(vP.x)-12.,mod(vP.z+9.,18.)-9.);
            float pool=exp(-.088*dot(grid,grid));
            c+=vec3(.34,.176,.033)*pool*(vespers?1.:.4);
        }
    }
    if(surface==3&&n.y>.93&&d<1.99)c*=.81+.19*smoothstep(.09,.57,length(ray.xz));
    if(surface==3)c*=.81;
    c+=ivory*.095*pow(sat(1.-d/7.),2.);
    if(uScan>=0.)c+=vec3(.46,.54,.55)*exp(-.93*abs(length(vP-uScanOrigin)-uScan));
    c+=uLamp*.54*sat(1.-d/28.)*ivory;
    vec3 over=max(c-.74,vec3(0.));
    c=c-over+over/(1.+over*3.9);
    bool outside=uTower==1.;
    float fog=1.-exp(-pow(d*(outside?.00078:.00126)*uFogScale,1.21));
    vec3 atm=mix(uFog,skyTint(view),.24+.58*smoothstep(96.,946.,d));
    if(outside){
        // Wisps drift through the open galleries. The cloud bank is measured
        // from the eye, so another storey always remains above the player.
        vec2 uv=vec2(vP.x*.00172+vP.z*.001,vP.y*.0026)+vec2(.0021,.00068)*uTime;
        vec3 vapour=texture(uVault,uv).rgb;
        float y=ray.y+158.*(vapour.r-.52);
        float cloud=smoothstep(257.,1584.,y);
        float low=1.-smoothstep(-171.,24.,vP.y);
        float layer=smoothstep(.36,.76,vapour.r*.57+vapour.g*.43);
        float wisps=layer*(.35*smoothstep(124.,396.,y)+.66*low);
        fog=mix(fog,1.,sat(cloud+wisps+.77*low));
        atm=mix(atm,uHorizon,.24+.36*low);
        atm=mix(atm,skyRadiance(view),smoothstep(680.,1660.,ray.y));
    }else{
        fog=mix(fog,1.,.91*(1.-smoothstep(-89.,-8.,vP.y)));
        fog=mix(fog,1.,smoothstep(193.,491.,vP.y));
        atm=mix(atm,skyRadiance(view),smoothstep(200.,502.,vP.y));
    }
    float shine=surface==3&&n.y>.93?.39*rim*(1.-smoothstep(12.,48.,d)):0.;
    color=vec4(mix(c,atm,fog),1.-shine);
}
