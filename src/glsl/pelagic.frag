// Nacre, chromatophores and ribbed fins. The fine lines use their
// footprint on screen so a distant shoal doesn't turn into moving moire.
in vec3 vN,vRay,vRest;
in vec2 vUV;
flat in int vPart;
out vec4 color;
uniform vec3 uCoat[4];
uniform vec2 uCrown;
uniform vec4 uState;
uniform float uSwim;
uniform float uScan;
uniform vec3 uScanOrigin;
float tracery(float x,float stroke){
    float d=abs(fract(x+.5)-.5),foot=max(.001,fwidth(x));
    return (1.-smoothstep(stroke-.5*foot,stroke+.5*foot,d))*min(1.,2.*stroke/foot)*(1.-smoothstep(.3,.81,foot));
}
void main(){
    vec3 view=normalize(-vRay),n=normalize(vN);
    if(dot(n,view)<0.)n=-n;
    float rim=1.-sat(dot(n,view)),fr=rim*rim;
    vec3 key=normalize(vec3(-.58,.82,.025)+view*.463);
    float diff=sat(dot(n,key)*.73+.386),s=dot(n,normalize(key+view));
    float u=vUV.x,v=vUV.y;
    vec3 a=uCoat[0],b=uCoat[1],glow=uCoat[2],lip=uCoat[3];
    vec3 milk=vec3(.97,.864,.676),ink=vec3(.013,.022,.057);
    float folds=sin(6.2831853*u*5.+2.*sin(8.*v))+sin(19.*v+2.*sin(u*12.56637));
    float shell=v*17.+.21*folds+.19*sin(17.*v);
    float rays=u*15.+.18*sin(v*8.+u*12.56637);
    float ripple=tracery(shell,.062);
    float line=tracery(rays,.055),thread=tracery(rays*3.,.078);
    float wave=.5+.5*cos(9.*v-uSwim*2.16+vRest.x*.71+vRest.y);
    float flank=smoothstep(.17,.98,v);
    float flash=uState.x,energy=uState.y,change=uState.z;
    if(uCrown.x>.5){
        // The wave of colour climbs the crown during the second moult.
        float phase=smoothstep(.12,.88,change*1.36-clamp(vRest.y,0.,5.)*.072);
        b=mix(vec3(.045,.37,.446),vec3(.462,.105,.484),phase);
        lip=mix(vec3(.36,.768,.75),vec3(1.,.253,.395),phase);
        glow=mix(vec3(.22,.921,.988),vec3(1.,.463,.266),phase);
    }
    float varnish=.28,shine=.2;
    vec3 al=a,em=vec3(0.);
    if(vPart==0){
        // Smooth skin, graduated bars and a line of light-sensitive pores.
        float band=smoothstep(.42,.91,sin(37.*v+.84*folds));
        al=mix(a,b,.19+.23*band+.12*folds);
        al*=.85+.15*line;
        em=glow*ripple*.062*wave;
    }else if(vPart==1||vPart==2){
        // Porcelain shell with transverse growth lines and a prismatic rim.
        float stripe=smoothstep(-.49,.68,cos(23.*v+.53*folds));
        al=vPart==1?mix(a,b,.28+.49*stripe):mix(lip,milk,.44+.37*stripe);
        al*=.94+.049*folds-.41*ripple-.13*thread;
        shine=.54;varnish=.63;
    }else if(vPart==3){
        al=mix(ink,a,.18+.14*folds);shine=.45;
    }else if(vPart==4||vPart==5){
        // The sheet is double sided. Edge light and the veins suggest
        // transmission while the depth buffer keeps nested fans legible.
        float edge=abs(u*2.-1.);
        float fringe=smoothstep(.88,.997,edge)+smoothstep(.89,.998,v);
        float film=smoothstep(.18,1.,v+.15*sin(u*6.28318));
        al=mix(a,b,.15+.83*film);
        al=mix(al,vPart==4?lip:glow,clamp(fringe*.93+.16*folds,0.,.92));
        al*=.78+.17*cos(rays*6.28318)+.18*thread;
        em=glow*(.12+.54*wave+.29*energy)*(line*.46+thread*.172+fringe*.43)*(.38+flank);
        shine=.161;varnish=.41;
    }else if(vPart==6){
        al=mix(glow,milk,.14);
        em=glow*(.46+.41*wave+.36*energy);varnish=.17;
    }else if(vPart==7){
        al=mix(milk,glow,.173+.133*folds);shine=.61;varnish=.67;
    }else if(vPart==8){
        vec3 flame=mix(vec3(1.,.235,.038),vec3(1.,.851,.346),.25+.26*wave+.41*energy);
        al=flame;em=flame*(.52+energy*.65);shine=.36;
    }else if(vPart==9){
        al=ink*.34;shine=.83;varnish=.05;
    }else if(vPart==10){
        al=mix(vec3(.63,.314,.094),milk,.37*wave+.18*line);shine=.78;varnish=.43;
    }else if(vPart==11){
        al=mix(lip,milk,.023+.226*flank+.08*folds);em=lip*(.06+.086*wave);shine=.14;
    }else if(vPart==12||vPart==13||vPart==14){
        // The visible face of a spherical lens is centred at u=.25.
        vec2 sphere=vec2(cos(6.2831853*u)*sin(v*3.141593),-cos(v*3.141593));
        float radius=length(sphere);
        float theta=atan(sphere.y,sphere.x);
        float filament=tracery(theta*9.5493+.74*wave+sin(radius*6.)*.35,.13);
        float iris=tracery(radius*11.+.16*cos(theta*15.),.17);
        float shutter=.72-.19*energy+.018*sin(1.8*uSwim);
        float pupil=length(sphere*vec2(3.47,1.01));
        vec3 root=vec3(.98,.235,.039);
        if(vPart==13){
            pupil=length(sphere*vec2(1.15,3.3));
            root=mix(glow,vec3(.969,.495,.068),.71);
        }
        if(vPart==14){
            pupil=(max(abs(sphere.x),abs(sphere.y))+.64*min(abs(sphere.x),abs(sphere.y)))*2.1;
            root=glow;
        }
        float light=smoothstep(shutter-.05,shutter+.031,pupil)*(1.-smoothstep(.79,1.,radius));
        float t=.5+.5*cos(theta*25.+1.71*sin(17.*radius+theta*5.));
        vec3 irisColor=mix(root,milk,.61*filament+.24*t);
        if(uCrown.y>.5&&abs(vRest.x)<.72)irisColor=mix(irisColor,vec3(.78,.965,1.),.911);
        al=mix(ink*.23,irisColor,light*(.579+.24*iris+.371*filament));
        em=irisColor*(.38+.59*energy+.248*wave+.354*filament)*light;
        em+=milk*.617*(1.-smoothstep(.0,.068,abs(pupil-shutter-.055)));
        shine=.828;varnish=.311;
    }
    vec3 oil=.5+.5*cos(vec3(.5,2.6,4.48)+10.*rim+.47*folds+vRest.y*1.26);
    float spec=pow(sat(s),56.)+.26*pow(sat(s),11.);
    vec3 pearl=mix(oil,milk,.36);
    vec3 lit=al*(.131+.84*diff)*mix(vec3(1.),uLight,.32);
    lit+=pearl*varnish*(.042+.452*fr)+shine*spec*mix(pearl,milk,.55);
    lit+=glow*fr*varnish*.464+em;
    lit+=glow*pow(sat(dot(n,normalize(vec3(.9,.25,-.31)-view*.28))),3.)*.24;
    lit+=flash*.28*mix(lip,milk,.65);
    lit+=energy*.07*glow+change*.036*lip;
    lit+=glow*(.41+.214*wave)*uState.w;
    float d=length(vRay);
    if(uScan>0.)lit+=glow*.29*(1.-smoothstep(0.,2.3,abs(length(vRay+uEye-uScanOrigin)-uScan)));
    if(uTower>0.){
        // Retain the iris, shell bands and moving veins in carved nacre.
        float y=luma(lit);
        vec3 alabaster=mix(vec3(.82,.90,.98),vec3(1.,.959,.867),smoothstep(.04,.62,y));
        lit=mix((y*1.09+.045*diff)*alabaster,lit,.052);
        if(vPart>=12&&vPart<=14)lit+=vec3(.38,.23,.106)*luma(em)*energy;
    }
    float fog=1.-exp(-pow(d*.0054*uFogScale,1.23));
    lit=mix(lit,uFog,fog);
    color=vec4(lit,1.);
}
