precision highp sampler3D;
precision highp sampler2D;
in vec3 vRest,vRay,vN;
in float vCrest;
out vec4 color;
uniform vec4 uTurn,uBody,uAction;
uniform vec3 uGel[3],uScanOrigin;
uniform vec2 uPulse;
uniform float uLamp,uScan,uAquarium;
uniform int uSpecies;
uniform bool uTransmit;
uniform sampler2D uScene,uBack,uRemains;
uniform bool uInlaid;
uniform sampler3D uDensity;
vec3 intoBody(vec3 p){return p+2.*cross(uTurn.xyz,cross(uTurn.xyz,p)-uTurn.w*p);}
vec3 spin(vec3 p){return p+2.*cross(uTurn.xyz,cross(uTurn.xyz,p)+uTurn.w*p);}
float sqr(float x){return x*x;}
float pow5(float x){return x*x*x*x*x;}
// Two tall apertures, a roof light and dark masonry below the horizon.
// Reflections retain their world orientation when the viewer orbits.
vec3 environment(vec3 r,float blur){
    float y=r.y,skylight=smoothstep(-.185,.79,y);
    float a=atan(r.x,r.z);
    float roof=smoothstep(.691-blur,.72+blur,dot(r,normalize(vec3(-.25,.87,-.45))));
    float slot=abs(dot(r,normalize(vec3(.63,.27,.72))));
    float window=(1.-smoothstep(.081,.108+blur,slot))*smoothstep(.21,.247+blur,y);
    float strip=(1.-smoothstep(.015,.044+blur,abs(y-.266-.141*r.x)))*smoothstep(-.35,.09,-r.z);
    float side=(1.-smoothstep(.18,.215+blur,abs(r.x+.73)))*smoothstep(.099,.189,y);
    float mullion=smoothstep(.016,.062+blur,abs(sin(13.*a+.34)));
    vec3 env=mix(vec3(.041,.05,.062),vec3(.37,.401,.413),skylight);
    env+=vec3(.73,.863,.95)*roof*(.24+.38*mullion);
    env+=vec3(.73,.926,1.)*(window*1.74+strip*3.21+side*.64)*(.51+.49*mullion);
    env+=vec3(.847,.908,1.)*pow(sat(dot(r,normalize(vec3(.796,.294,-.57)))),115.)*3.15;
    return env;
}
void main(){
    float t=uAction.w,wind=uAction.x,phase=uAction.y;
    float dist=length(vRay),unit=uBody.w;
    vec3 I=vRay/dist,V=-I,N=normalize(vN),p=vRest;
    float scale=uSpecies==7?.76:1.;
    vec3 flow=vec3(.014*sin(.913*t),t*.022,.045*cos(.656*t));
    vec3 q=p*scale;
    vec3 curl=texture(uDensity,q*.046+flow*.3).rba-.5;
    vec3 roll=texture(uDensity,q*.119+.056*curl+flow*.36).rba-.5;
    vec3 grit=texture(uDensity,q*.56+.055*curl+.019*roll).rba-.5;
    vec3 grain=texture(uDensity,q*2.31).rba-.5;
    float rough=uSpecies==3?.145:uSpecies==0?.059:.038;
    vec3 bump=spin(.125*curl+.096*roll+rough*(.66*grit+.356*grain));
    N=normalize(N+bump-N*dot(N,bump));
    float nv=sat(dot(N,V)),rim=1.-nv;
    vec3 L=normalize(vec3(-.581,.83,.142));
    float nd=dot(N,L);
    vec2 uv=gl_FragCoord.xy*uInvRes;
    float d=dot(vRay,uFront);
    float thickness=.12+1.65*nv;
    if(uTransmit){
        float exitZ=depthMeters(texture(uBack,uv).r);
        float through=(exitZ-d)*dist/(d*unit);
        if(through>.0&&exitZ<2000.)thickness=min(through,4.42);
    }
    float optical=clamp(thickness*.84+.08,.085,2.9);
    vec3 T=refract(I,N,.742);
    vec3 dir=intoBody(T);
    vec3 mid=q+dir*min(optical*.35,.52);
    float level=texture(uDensity,mid*.032+curl*.031+flow*.21).a;
    // Turbid veins drift behind the skin. Density is integrated in
    // rest space so the bubbles remain inside the moving liquid.
    float cloud=0.,silk=0.,air=0.,sand=0.,foam=0.,inclusion=0.;
    vec3 seed=q*(uSpecies==5?.57:.747)+flow*.5;
    int samples=uTransmit?(uQuality==2?7:4):2;
    for(int k=0;k<7;k++){
        if(k>=samples)break;
        float f=(float(k)+.171)/float(samples);
        vec3 r=dir*min(optical,1.76)*f;
        vec3 w=(q+r)*vec3(.067,.046,.072)+flow*.36;
        vec4 raw=textureLod(uDensity,w+.029*curl,0.);
        vec4 fibers=textureLod(uDensity,w*2.58+.093*raw.rba+.017*roll,0.);
        float v=raw.r*.66+fibers.b*.34;
        float fog=1.-smoothstep(.019,.101,abs(v-.512));
        float attenuation=1.-f*.679;
        silk+=fog*attenuation;
        cloud+=smoothstep(.42,.846,v)*attenuation;
        vec4 bubbles=textureLod(uDensity,seed+.55*r,0.);
        float bead=smoothstep(.284,.535,bubbles.g);
        air=max(air,attenuation*bead);
        foam=max(foam,attenuation*bead*(1.-smoothstep(.48,.763,bubbles.g)));
        sand=max(sand,attenuation*smoothstep(.864,.98,bubbles.b));
        inclusion=max(inclusion,attenuation*smoothstep(.73,.875,raw.r*.73+fibers.b*.27));
    }
    cloud/=float(samples);silk/=float(samples);
    vec3 low=uGel[0],scatter=uGel[1],oxide=uGel[2];
    if(uSpecies==7){
        scatter=mix(scatter,vec3(.062,.172,.417),phase*.8);
        oxide=mix(oxide,vec3(.359,.532,1.),phase);
    }
    float haze=uSpecies==3?2.14:uSpecies==0?1.62:uSpecies==5?.71:uSpecies==7?1.85:1.13;
    haze*=.68+.62*level+cloud*.963;
    vec3 absorption=vec3(1.731)-1.344*scatter;
    vec3 trans=exp(-optical*absorption*haze);
    vec2 refr=vec2(dot(T-I,uRight),dot(T-I,uUp));
    vec2 uv2=clamp(uv+refr*(.47*unit*min(optical,1.843)/max(d,.451))/uTan,vec2(.004),vec2(.996));
    vec3 behind=uTransmit?texture(uScene,uv2).rgb:mix(uFog,uHorizon,.18);
    if(uTransmit&&uAquarium<.5){
        // Suppress bright edges from foreground windows at grazing angles.
        behind=mix(behind,texture(uScene,uv).rgb,.24+.41*rim);
    }
    float wrap=sat(.51+.49*nd);
    float back=pow(sat(.21+.79*dot(-I,-L)),2.);
    float under=smoothstep(-1.18,.42,p.y);
    float lighting=.331+.78*wrap+.264*under;
    vec3 pulp=mix(low*.34,scatter,.024+.351*cloud+.127*silk)*lighting;
    float occlusion=.59+.41*smoothstep(-1.13,.88,p.y);
    float bright=1.-exp(-optical*.97);
    vec3 lit=pulp*(1.-trans)*occlusion+trans*behind;
    lit+=scatter*(.094+.112*back)*bright*(.14+wrap)*(.28+level);
    lit+=scatter*(.034+.249*pow(rim,2.))*silk;
    lit*=1.-.76*inclusion;
    // Cold bioluminescence lives inside layers of unequal viscosity.
    // Advect bands along a different axis in each species.
    vec3 axis=uSpecies==2?vec3(.76,-.51,.27):uSpecies==4?vec3(.21,.36,.91):
        uSpecies==5?vec3(1.,.16,.2):uSpecies==6?vec3(.61,.45,-.75):vec3(.193,1.,.217);
    vec3 stream=mix(q,mid,.419)+curl*.128+roll*.063;
    float layer=dot(stream,axis);
    float tide=.54+.46*sin(2.46*layer-t*1.69+level*2.43);
    float flowLine=layer*1.18+.464*sin(stream.x*2.16+stream.z*.787+t*.83)+.21*curl.b+.11*roll.r;
    float distToLine=abs(fract(flowLine-.071*t)-.5);
    float width=fwidth(flowLine)*.64;
    float thread=(1.-smoothstep(.003,.048+width,distToLine))*(1.-smoothstep(.075,.338,width));
    float halo=exp(-distToLine*7.72);
    float channel=(.16+.84*tide)*(.22+.78*smoothstep(.27,.742,level+.156*roll.r));
    float edge=exp(-optical*2.281)*(.67+.61*rim);
    float luminous=(.066+.479*halo+.418*thread)*channel+.387*edge+.104*rim;
    float floc=texture(uDensity,stream*.071+flow*.39).a;
    float smoke=exp(-abs(floc-.5)*12.)*(.3+silk);
    float pulse=.64+.36*sin(2.43*t-2.17*p.y+curl.y);
    float slimeEdge=.39*edge+.093*rim;
    if(uSpecies==0){
        // Dense tar. The waves are brightest near its trailing lip.
        luminous*=1.21-.623*smoothstep(-.63,.18,p.y);
        luminous+=.156*smoke+.289*pow(1.-smoothstep(-1.19,-.67,p.y),2.)*pulse;
    }
    if(uSpecies==1){
        float wake=abs(.17+stream.y-.138*stream.x-.216*sin(2.15*stream.z+.71*t+stream.x));
        luminous=.437*luminous+.56*edge+.176*silk+.633*exp(-wake*6.)*(.24+level);
    }
    if(uSpecies==2){
        // Violet nodules suspended in two transparent lobes.
        float sacs=smoothstep(.51,.883,floc);
        luminous=slimeEdge+.169*smoke+1.053*inclusion+.772*sacs*(.28+.72*pulse)+foam*.118;
        oxide=mix(oxide,vec3(.749,.759,1.),inclusion*.69);
    }
    if(uSpecies==4){
        // Parallel hairline jets trail behind the denser leading tip.
        vec3 jet=vec3(stream.xy*.134,stream.z*.018+.081*t);
        float streak=texture(uDensity,jet+.018*curl).r;
        luminous=slimeEdge+.792*pow(streak,3.)+.316*exp(-22.*abs(streak-.46))*pulse;
        luminous*=1.1-.45*smoothstep(.05,1.33,p.z);
    }
    if(uSpecies==5){
        luminous=.628*slimeEdge+.231*level+.548*foam+.686*sand+.48*inclusion+.17*pulse;
    }
    if(uSpecies==6){
        float d=length((stream.xy-vec2(1.46,.131))*vec2(1.16,.922));
        float vortex=exp(-abs(d-.914)*8.9)*(.619+.33*sin(4.93*stream.y-2.*t));
        luminous=slimeEdge+.41*vortex+.161*smoke+.64*thread*channel;
        oxide=mix(oxide,vec3(.481,.864,1.),smoothstep(.092,.966,p.x));
    }
    if(uSpecies==7){
        float front=.44*stream.x+.24*stream.z+.64*sin(1.41*stream.x+.67*t)-.078*t;
        float foamLine=abs(fract(.621*stream.y+front)-.5);
        float crest=smoothstep(.62,3.56,p.y);
        luminous*=.721+phase*.413;
        luminous+=(.31*smoke+.714*exp(-foamLine*15.91))*(.114+.736*crest+.41*pulse);
        luminous+=crest*crest*(foam+inclusion*.34+silk*.43);
        oxide=mix(oxide,vec3(.08,.987,.929),smoothstep(.922,3.742,p.y)*phase);
    }
    lit*=1.-.562*air;
    lit+=oxide*(luminous*1.185+air*.022+foam*.119+(.061+.702*channel)*sand);
    lit+=vec3(.75,.918,.932)*(sand*.296+foam*.072)*bright;
    if(uSpecies==3){
        // Silt and dark aggregate are visible under the outer clear skin.
        vec4 grit2=texture(uDensity,mid*.133);
        float seam=abs(grit2.r*.62+grit2.a*.38-.482);
        float rock=smoothstep(.037,.176,seam);
        lit=mix(lit,vec3(.053,.073,.087)*(.35+.962*grit2.b+grit.x*.38),rock*bright);
        lit+=oxide*(.69*exp(-seam*43.)+.13*exp(-seam*11.))*(.08+.792*level)*bright;
    }
    // Inclusions sit closer than the far wall. They refract at a different
    // depth. Soft extinction and suspended silt keep them below the surface.
    if(uInlaid){
        vec2 glass=mix(uv,uv2,.169);
        vec4 metalwork=texture(uRemains,glass);
        float reach=uQuality==2?40.:uQuality==1?28.:19.;
        float proximity=1.-smoothstep(reach*.65,reach,dist/unit);
        float veil=smoothstep(.13,.74,optical)*proximity*(1.-.68*rim*rim)*(1.-.52*air);
        vec3 bronze=mix(vec3(.728,.825,.858),oxide,.33);
        vec3 metal=metalwork.rgb*bronze*(.914+.141*wind+.133*uPulse.y);
        lit=lit*(1.-metalwork.a*.618*veil)+metal*veil*(1.-.213*silk);
    }
    float fres=.045+.92*pow5(rim);
    vec3 ref=reflect(I,N);
    vec3 refl=environment(ref,rough*.37);
    float sheen=pow(sat(dot(ref,L)),118.);
    float spec=pow(sat(dot(ref,L)),624.);
    lit=lit*(1.-.42*fres)+refl*(.713*fres+.047+.084*sqr(rim));
    lit+=vec3(1.,.986,.927)*(1.76*spec+.293*sheen+.074*pow(sat(dot(ref,L)),18.));
    lit+=vec3(.677,.796,.788)*pow(sat(dot(N,normalize(vec3(.453,.51,-.771)))),4.)*(.15+.46*rim);
    // Backscatter broadens on a cast. No painted eyes or emissive outlines.
    vec3 chargeColor=mix(oxide,vec3(.55,1.,.991),.32);
    float hearth=exp(-dot(p.xy,p.xy)*.842);
    lit+=chargeColor*wind*(.08+.51*hearth)*(.36+level)*bright;
    lit+=uPulse.y*vec3(.28,.613,.747)*hearth;
    lit+=uPulse.x*vec3(.041,.072,.091)*(.35+wrap);
    lit+=mix(oxide,vec3(.412,.914,1.),.52)*vCrest*(.65+.41*level);
    if(uScan>0.)lit+=vec3(.131,.41,.355)*exp(-abs(length(vRay+uEye-uScanOrigin)-uScan));
    lit+=scatter*sat(1.-dist/24.)*uLamp*(.21+nv*.19);
    if(uTower>0.){
        // Refracted ivory with a cooler core. The charging edge warms up.
        float y=luma(lit);
        vec3 pearl=mix(vec3(.82,.91,.99),vec3(1.,.957,.864),smoothstep(.024,.58,y));
        lit=mix((y+.078*wrap)*pearl,lit,.038);
        lit+=vec3(.145,.083,.043)*wind*sat(luminous);
    }
    float fog=1.-exp(-pow(dist*.0054*uFogScale,1.23));
    color=vec4(mix(lit,uFog,fog),1.);
}
