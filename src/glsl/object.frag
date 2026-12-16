precision highp sampler2DShadow;
in vec3 vWorld;
in vec3 vNormal;
in vec2 vFace;
in vec2 vExt;
in vec3 vShadow;
flat in vec3 vMat;
out vec4 color;
uniform int uPass;
uniform vec2 uSS;
uniform sampler2DShadow uShadow;
uniform sampler2D uTex, uSeal, uLeaves, uPatina, uDuff, uFinish;
uniform vec3 uFlashPos[4],uFlashCol[4];
uniform float uFlashRadius[4], uScan, uLamp;
uniform vec3 uScanOrigin,uGravity;
uniform vec2 uCut;
uniform vec3 uPalette[51];
uniform vec4 uHouse;    // foot of the occupied wall and seconds since it awoke

float shade(vec3 p, float lambert){
    float bound=max(abs(p.x-.5),abs(p.y-.5));
    float nearEdge=smoothstep(.44,.5,bound);
    if(nearEdge>=1.||p.z<.001||p.z>.999) return .74;
    float bias=(.28+.67*(1.-lambert))*uSS.y;
    p.z-=bias;
    vec2 a=vec2(.72,.38)*uSS.y;
    vec2 b=vec2(-a.y,a.x);
    float n=texture(uShadow,p);
    if(uQuality>0){
        n=(n+texture(uShadow,p+vec3(a,0.))+texture(uShadow,p-vec3(a,0.))+
            texture(uShadow,p+vec3(b,0.))+texture(uShadow,p-vec3(b,0.)))*.2;
    }
    return mix(n,.74,nearEdge);
}
float stripe(float v,float w,float aa){
    float f=max(aa,.00001);
    return (1.-smoothstep(w-.5*f,w+.5*f,abs(v)))*min(1.,2.*w/f);
}
void main(){
    if(uCut.y!=0.&&(vWorld.z-uCut.x)*uCut.y<.031)discard;
    float level=uHalf>0.?SEA-2.6:SKYSEA+2.6;
    if(uReflection>.5&&(vWorld.y-level)*uHalf<-.04)discard;
    int m=int(vMat.x+.5);
    vec3 n=normalize(vNormal);
    vec3 dp=vWorld-uEye;
    float dis=length(dp);
    vec3 rd=dp/max(.001,dis);
    if(uVoid>=.96&&dis>700.)discard;
    vec3 an=abs(n);
    // Both halves of the city have a weather side. Across the centre span
    // both horizons are visible and neither water plane dominates.
    float polar=uCoast>.5?1.-2.*smoothstep(SEA+248.,SKYSEA-248.,vWorld.y):1.;
    float exposed=max(.0,n.y*polar);
    vec2 wp=an.y>max(an.x,an.z)?vWorld.xz:an.x>an.z?vWorld.zy:vWorld.xy;
    vec2 uv=vFace*vExt;
    vec2 cell=vFace*.5+.5;
    bool road=m==12;
    bool stone=m<3||m==10||road||m==17;
    vec3 tex=texture(uTex,wp*.137).rgb;
    vec3 macro=texture(uTex,wp*.019).rgb;
    vec3 albedo=uPalette[m]*vMat.y;
    float rough=.78, spec=.028, emission=0.;
    vec2 aa=max(fwidth(wp),vec2(.0001));
    vec2 edge=vExt-abs(uv);
    float nearLine=min(edge.x,edge.y);
    float sunD=dot(rd,uSun);
    float inc=sat(dot(n,-rd));
    float facing=1.-inc;
    float relief=1.,gloss=0.;
    // A surface gradient in world space, continuous over cut pieces. It follows
    // the rain channels on vertical concrete and the worn joints on a causeway.
    vec3 dx=dFdx(vWorld),dy=dFdy(vWorld);
    if(m>=36&&m<=38){
        float petal=m==38?0.:1.;
        if(m==36&&vMat.y>1.37)albedo=vec3(.906,.589,.182);
        vec3 pet=albedo*(.75+.19*abs(n.y)+.24*shade(vShadow,.93));
        pet*=.98+.23*petal-.185*abs(vFace.x)-.11*(1.-cell.y);
        color=vec4(mix(pet,uFog,1.-exp(-dis*.00287)),1.);
        return;
    }
    if(m>=32&&m<=39){
        vec2 tile=vec2(m==33||m==39?1.:0.,m>=34?1.:0.);
        vec4 frond=texture(uLeaves,(tile+vec2(cell.x,1.-cell.y))*.5);
        if(frond.a<.445||min(vExt.x,vExt.y)<.048)discard;
        float petal=m==34||m==35?smoothstep(.39,.72,frond.r):0.;
        albedo=mix(uPalette[m==39?39:min(m,33)]*vec3(.87,1.,.98),uPalette[m],petal)*
                (.53+frond.r*.78)*vMat.y;
        vec3 stemNormal=mix(n,vec3(.28,uHalf,.06),.58);
        n=normalize(stemNormal);
        float shadeLight=shade(vShadow,.89);
        vec3 transmission=vec3(.387,.486,.53)+(.51+.29*abs(dot(uKey,n)))*shadeLight*uLight;
        transmission+=vec3(.094,.14,.084)*max(0.,dot(rd,uKey));
        transmission+=uGrove*vec3(.12,.144,.153)+.24*shadeLight;
        float skyHole=smoothstep(.41,.94,macro.g+.137*tex.r);
        transmission+=vec3(.086,.117,.062)*skyHole+vec3(.083,.069,.034)*max(0.,n.y*uHalf);
        vec3 leafCol=albedo*(transmission+petal*.25+uLamp*sat(1.-dis/17.)*.55);
        float thin=1.-exp(-max(0.,dis-4.)*mix(.0027,.00421,uGrove));
        color=vec4(mix(leafCol,uFog,thin),1.);
        return;
    }
    if(m>=42){
        rough=.31;spec=.19;
        emission=m==48?1.24:.13;
    }else if(m==41){
        // Glass in the inhabited wall. The wave follows the local floor count
        // even in the upper city. A cut pane keeps its address and its light.
        vec3 home=vWorld-uHouse.xyz;
        float floorNo=floor(abs(home.y)/5.25);
        float tint=vMat.y;
        bool pier=tint>1.55;
        float address=rand2(vec2(floorNo+sign(vWorld.x-uHouse.x)*37.,floor(tint*187.)));
        float delay=pier?.0:floorNo*.336+address*1.52;
        float wake=step(abs(home.x),22.)*step(abs(home.z+82.),32.)*step(abs(home.y),161.)*
            smoothstep(delay,delay+1.65,uHouse.w);
        float glass=.78+.22*tex.g+.11*macro.b;
        float frost=1.-smoothstep(0.,.16,nearLine);
        float occupied=smoothstep(.07,.23,address)*wake;
        vec3 day=vec3(.105,.159,.201)*(tint+.44);
        vec3 warm=mix(vec3(.997,.491,.236),vec3(1.,.804,.526),smoothstep(.3,.9,address));
        vec3 glow=mix(vec3(.516,.741,.875),warm,smoothstep(.13,.29,address));
        albedo=mix(day,glow*(.53+.19*address),occupied);
        emission=.05+occupied*.87;
        if(pier){
            albedo=mix(vec3(.471,.676,.741),vec3(.991,.643,.354),wake);
            emission=.68+.45*wake;
        }
        relief=glass*(1.-.36*frost);
        spec=.38;rough=.24;
    }else if(m==40){
        // Salt-soaked boards, longitudinal grain, exposed fibre at the ends.
        vec2 along=vExt.x>vExt.y?uv.yx:uv;
        float scramble=vMat.y*312.554;
        float knot=texture(uTex,along*vec2(.38,.134)+scramble).b;
        along.x+=.117*knot+.009*sin(5.68*along.y+scramble);
        vec3 dust=texture(uTex,along*vec2(1.92,.133)+scramble).rgb;
        float strand=texture(uTex,along*vec2(4.61,.31)+scramble).g;
        float cut=1.-smoothstep(.12,.37,strand+.21*(dust.g-.45));
        float rim=smoothstep(.003,.019+fwidth(nearLine),nearLine);
        float salt=smoothstep(.43,.76,dust.b*.69+macro.r*.31);
        float fibre=dust.g*.47+strand*.53;
        relief=(.904+(fibre-.45)*1.19+.32*(knot-.493)-.27*cut)*(.42+.58*rim);
        albedo=mix(albedo,vec3(.509,.526,.496),salt*.88);
        albedo=mix(albedo,vec3(.553,.397,.232),vMat.z*.86);
        float damp=1.-smoothstep(.0,2.44,abs(vWorld.y-level)-dust.r*.59);
        albedo*=1.-.465*damp;
        spec=.119+.215*damp+.147*smoothstep(.47,.68,macro.b);
        rough=.412-.231*damp;
        if(uQuality>0&&dis<33.){
            float zface=(fibre-.48)*.008+.005*rim;
            vec3 a=cross(dy,n),b=cross(n,dx);
            float determinant=dot(dx,a);
            vec3 slope=(a*dFdx(zface)+b*dFdy(zface))*sign(determinant)/max(abs(determinant),.00001);
            n=normalize(n-clamp(slope,vec3(-.41),vec3(.41))*(1.-smoothstep(9.,32.,dis)));
        }
    }else if(m==30||m==31){
        bool wood=m==31;
        vec3 grit=texture(uTex,wp*(wood?vec2(1.3,.191):vec2(.81))).rgb;
        float fine=texture(uTex,wp*(wood?vec2(3.,.39):vec2(2.91))).r;
        relief=.76+(grit.g-.43)*.98+(tex.b-.49)*1.08+(fine-.4)*.82;
        albedo*=mix(vec3(.76,.83,.9),vec3(.8,1.18,.92),smoothstep(.38,.66,macro.g));
        float moss=smoothstep(.52,.68,macro.r+(.5-grit.b)*.5+.07*tex.g);
        albedo=mix(albedo,vec3(.179,.223,.13),.69*moss);
        if(!wood){
            vec3 loam=texture(uDuff,wp/2.63).rgb;
            vec3 litter=texture(uDuff,wp.yx*.124+macro.gb*.011).rgb;
            albedo=loam*vec3(.89,.958,.974)*(.646+.973*litter.g);
            relief=mix(1.,relief,.35)+.19*moss;
            // Loam sits over the old pour. A soft carpet of ochre moss
            // collects around exposed, rough patches of leaf litter.
            float pillow=smoothstep(.36,.79,.62*grit.b+.38*macro.r+.22*(litter.g-.29));
            float fibre=sat((loam.g-loam.r)*5.+.42);
            float tuft=pillow*(.48+.52*fibre);
            albedo*=mix(vec3(1.09,1.02,.93),vec3(1.09,1.32,.776),tuft);
            if(uQuality>0&&dis<25.){
                float z=(.021*loam.g+.013*(loam.g-loam.r)+.004*tuft+.002*grit.r);
                vec3 a=cross(dy,n),b=cross(n,dx);
                float area=dot(dx,a);
                vec3 slope=(a*dFdx(z)+b*dFdy(z))*sign(area)/max(.000001,abs(area));
                n=normalize(n-clamp(slope,vec3(-.39),vec3(.39))*(1.-smoothstep(4.,23.,dis)));
            }
        }
        spec=.037;
    }else if(m>=26&&m<=29){
        // Cold rolled zinc, brushed steel and blue-green seams. The original
        // corrosion mask survives only as a faint change in the grain.
        bool hull=m==27,oxid=m==28;
        vec2 panel=hull?vec2(2.87,2.12):vec2(2.17,1.43);
        vec2 along=wp;
        along.y*=uCoast>.5&&vWorld.y>(SEA+SKYSEA)*.5?-1.:1.;
        along.x+=mod(floor(along.y/panel.y),2.)*.5*panel.x;
        vec2 f=fract(along/panel);
        vec2 folded=abs(f-.5)*panel;
        vec2 margin=.5*panel-folded;
        vec2 grain=texture(uTex,wp*vec2(.082,.731)).rg;
        float brushed=grain.g-.47;
        float acid=.22*smoothstep(.52,.81,.52*macro.b+.38*tex.g+.1*grain.r+(oxid?.068:.0));
        vec2 sheet=vec2(wp.x,an.y<.71?wp.y*(vWorld.y>(SEA+SKYSEA)*.5?1.:-1.):wp.y);
        vec3 flaw=texture(uPatina,sheet*vec2(.224,.181)).rgb;
        float scale=0.;
        if(uQuality>0&&dis<42.){
            scale=(texture(uFinish,sheet*vec2(.664,.732)).g-.5)*(1.-smoothstep(10.,41.,dis));
            flaw.r+=scale*.47;
            flaw.g=sat(flaw.g+scale*.121);
        }
        float pit=.16*smoothstep(.32,.83,flaw.g);
        float streak=.23*smoothstep(.17,.71,flaw.b);
        acid=max(acid,pit);
        float seam=max(stripe(margin.x,.016,aa.x),stripe(margin.y,.025,aa.y));
        float track=min(margin.x,margin.y);
        float narrow=max(aa.x,aa.y);
        float bolt=length(margin-vec2(.087,.095));
        float rivet=1.-smoothstep(.028,.043+min(.03,narrow),bolt);
        float lip=stripe(track-.037,.014,narrow);
        float detail=1.-smoothstep(.081,.33,narrow);
        float shadePanel=rand2(floor(along/panel));
        float rain=smoothstep(.51,.69,tex.g+macro.g*.11);
        relief=.92+.28*(tex.r-.51)+.27*(macro.g-.52)+brushed*.31;
        relief+=detail*(-.65*seam+.39*lip+.18*(shadePanel-.5)-.28*rivet+
            stripe(bolt-.032,.008,narrow)*.69-.32*rain*pow(f.y,4.));
        relief+=.39*(1.-smoothstep(.002,.039,nearLine))-.17*(1.-smoothstep(.019,.162,nearLine));
        vec3 plating=mix(vec3(.73,.86,.96),vec3(1.13,1.065,.95),shadePanel);
        if(m!=29)albedo*=mix(vec3(1.),plating,hull?.83:.54);
        albedo=mix(albedo,vec3(.248,.355,.379),acid);
        relief*=1.+(flaw.r-.5)*.24-.27*streak;
        // Frost follows the cold rolled lip and crystallises in the seams.
        // The roughness is world-fixed, even on a newly cut underside.
        float edgeSalt=1.-smoothstep(.015,.335,nearLine+.144*(flaw.r-.51));
        float hoar=smoothstep(.51,.713,.33*macro.r+.28*tex.b+.33*grain.r+.18*edgeSalt+
                              .06*detail*lip+.065*exposed-.185*acid-.085*streak);
        hoar*=.73*(.35+.65*exposed)*(1.-smoothstep(86.,179.,dis));
        albedo=mix(albedo,vec3(.674,.765,.812),hoar);
        if(uQuality>0&&dis<47.){
            float zface=(flaw.r-.5)*.008-pit*.006-streak*.009+hoar*.014+
                detail*(.003*lip-.006*seam+.009*rivet);
            vec3 a=cross(dy,n),b=cross(n,dx);
            float determinant=dot(dx,a);
            vec3 slope=(a*dFdx(zface)+b*dFdy(zface))*sign(determinant)/max(abs(determinant),.00001);
            n=normalize(n-clamp(slope,vec3(-.38),vec3(.38))*(1.-smoothstep(11.,43.,dis)));
        }
        float salt=smoothstep(.54,.82,macro.r*.46+tex.r*.39+grain.g*.15+an.y*.05);
        albedo=mix(albedo,vec3(.695,.746,.749),.65*salt);
        spec=mix(hull?.59:.72,.084,acid);
        rough=clamp((hull?.32:oxid?.53:.23)+.32*acid+.15*salt+.25*hoar+.21*scale,.145,.964);
        spec*=1.-.43*hoar;
        if(uQuality==2&&exposed>.85){
            gloss=.39*(1.-acid)*(.47+.53*facing)*(1.-smoothstep(18.,42.,dis))*(1.-hoar);
        }
        if(hull&&an.y<.45&&vMat.z<.5){
            // Dark portholes, soot-shadowed jambs, and a last light far away.
            vec2 aperture=folded-vec2(.82,.241);
            float w=max(aperture.x,aperture.y);
            float port=(1.-smoothstep(-.02,.025+narrow*.27,w))*step(.47,shadePanel);
            float line=stripe(w-.077,.028,narrow);
            float shutter=stripe(fract(along.y*11.)-.5,.103,aa.y*11.);
            float vent=smoothstep(.14,.19,shadePanel)*(1.-smoothstep(.39,.4,shadePanel))*
                (1.-smoothstep(.13,.21+narrow*.16,w));
            float plank=stripe(folded.x,.052,aa.x);
            relief+=.32*line-.43*stripe(w-.047,.018,narrow)-.52*shutter*vent;
            float glass=port*(1.-plank)*(1.-smoothstep(.31,.829,narrow));
            albedo=mix(albedo,vec3(.028,.059,.077),glass);
            spec*=1.-.61*glass;
            if(shadePanel>.966){
                albedo=mix(albedo,vec3(.855,.558,.312),glass*.73);
                emission=.74*glass;
            }
        }
        if(vMat.z>.5){
            albedo=mix(albedo,vec3(.477,.549,.564),tex.r);
            relief*=.65+.91*tex.b;
        }
        float stain=smoothstep(0.,1.72,abs(vWorld.y-level)+tex.b*.48);
        relief*=.415+.585*stain;
        if(m==29){
            emission=1.12+.13*sin(2.84*uTime+vWorld.x)+.19*tex.r;
            relief=1.;spec=.21;
        }
    }else if(stone){
        float base=tex.r-.50;
        float streak=mix(tex.g,tex.b,an.y);
        float wet=smoothstep(.45,.72,macro.g+.24*(streak-.5));
        albedo*=1.+base*.54+(.51-streak)*.258+(macro.r-.5)*.76;
        albedo=mix(albedo,albedo*vec3(.705,.746,.795),wet*.89);
        vec2 panel=road?vec2(2.45,3.):vec2(3.6,2.25);
        vec2 f=fract((wp+vec2(.04,.001))/panel);
        vec2 l=min(f,1.-f)*panel;
        float seam=max(stripe(l.x,.015,min(.12,aa.x)),stripe(l.y,.012,min(.12,aa.y)));
        seam*=1.-smoothstep(.14,.73,max(aa.x,aa.y));
        vec2 pf=abs(f-.5);
        vec2 hole=(pf-vec2(.41,.34))*panel;
        float peg=length(hole);
        float rivet=(1.-smoothstep(.020,.047+min(.04,aa.x)*.45,peg))*(1.-smoothstep(18.,54.,dis));
        float slat=stripe(fract(wp.x*2.5)-.5,.016,max(.015,aa.x*2.5))*(1.-smoothstep(7.,29.,dis));
        float piece=fract(52.982*fract(dot(floor((wp+vec2(.04,.001))/panel),vec2(.06711,.00584))));
        relief=1.-seam*.52-rivet*.59-slat*.098+(piece-.5)*.089;
        relief+=.149*stripe(min(l.x,l.y)-.037,.01,max(.01,aa.y))*(1.-smoothstep(12.,36.,dis));
        relief+=.144*stripe(peg-.052,.006,max(.007,aa.x))*(1.-smoothstep(9.,25.,dis));
        // Mineral runoff collected below casting joints.
        relief-=.24*pow(f.y,4.)*smoothstep(.41,.64,tex.g)*(1.-an.y*.94);
        float roughEdge=nearLine+.022*(tex.r-.49)+.014*(tex.b-.5);
        relief-=.208*(1.-smoothstep(.0,.37,roughEdge));
        relief+=.234*(1.-smoothstep(.0,.018,roughEdge));
        // Chamfer a few centimetres at actual exposed boundaries. Perturb
        // only the normal, keeping the visible hull and its collider aligned.
        if(uQuality>0&&nearLine<.13&&dis<98.){
            vec2 slope=(1.-smoothstep(vec2(.0),vec2(.073),edge+roughEdge-nearLine))*sign(uv);
            vec3 side=an.y>max(an.x,an.z)?vec3(slope.x,0.,slope.y):
                       an.x>an.z?vec3(0.,slope.y,slope.x):vec3(slope,0.);
            n=normalize(n+side*(.66*(1.-smoothstep(43.,98.,dis))));
        }
        float lime=smoothstep(.58,.81,streak*.33+macro.b*.47+tex.r*.2+an.y*.045);
        float frost=smoothstep(.5,.76,tex.b*.6+macro.b*.4+.19*(tex.r-.5))*
            (1.-smoothstep(.02,1.9,nearLine))*.49;
        albedo=mix(albedo,vec3(.795,.848,.874),.32*lime+frost*exposed);
        if(uQuality>0&&dis<82.){
            vec3 grain=texture(uTex,wp*.619).rgb;
            float pores=(texture(uFinish,wp*.46).r-.5)*(1.-smoothstep(8.,28.,dis));
            float crumb=(grain.r-.5)*.005+base*.018+streak*.008-seam*.008-rivet*.019+pores*.0055;
            relief*=1.+pores*.437;
            rough-=.107*pores;
            vec3 a=cross(dy,n),b=cross(n,dx);
            float denom=dot(dx,a);
            vec3 gradient=(a*dFdx(crumb)+b*dFdy(crumb))*sign(denom)/max(abs(denom),.000001);
            float influence=1.-smoothstep(14.,77.,dis);
            n=normalize(n-clamp(gradient,vec3(-.56),vec3(.56))*(.49*influence));
            relief+=(grain.r-.5)*influence*.276;
        }
        if(road&&an.y>.8){
            float pool=smoothstep(.439,.579,tex.b*.46+macro.b*.54+base*.058);
            spec+=.125+pool*.21;
            rough-=.27+pool*.37;
            relief*=.94-.32*pool;
            gloss=(.31+.69*pool)*(.38+.62*facing)*(1.-seam-rivet*.65)*
                  (1.-smoothstep(18.,52.,dis))*exposed;
            float slots=stripe(abs(fract(wp.x*7.5)-.5),.17,.1)*stripe(abs(fract(wp.y/12.)-.5),.008,.002);
            relief-=.38*slots*(1.-smoothstep(8.,27.,dis));
        }
        if(m==10){
            float glyph=texture(uSeal,vec2(cell.x,1.-cell.y)).r*(1.-vMat.z);
            albedo=mix(albedo,uPalette[4]*1.42,glyph);
            spec+=glyph*.34;
        }
    }else if(m==9){
        float glyph=texture(uSeal,vec2(cell.x,1.-cell.y)).r;
        float fold=sin(29.*cell.x+sin(5.*cell.y-uTime*1.4)*1.8);
        albedo=mix(albedo,vec3(.784,.799,.792),glyph*.97);
        relief=1.+fold*.14+(tex.r-.5)*.34-(1.-cell.y)*.09;
        emission=.16;
        if(min(edge.x,edge.y)<.034)albedo*=1.17;
    }else if(m==11){
        float bars=sin((wp.x+.015)*19.)*.5+.5;
        relief=mix(.61+.52*smoothstep(.24,.49,bars),.88,smoothstep(.048,.18,aa.x))+(tex.g-.5)*.44;
        spec=.135;
    }else if(m==6||m==7||m==8||m==16||m==24||m==25){
        emission=m==6?.86:m==16?.89:.99;
        emission+=.05*sin(1.19*uTime+wp.y*.013);
    }else{
        bool brass=m==4;
        bool leather=m==22||m==23;
        relief=1.+(tex.r-.5)*(leather?.48:.43)+(macro.g-.5)*.32;
        // Preserve the original plate coordinates on the faces left after a cut.
        // Threshold piers are registered in the atrium, the four inner tablets
        // are registered to the vault centre in each 162 x 108 x 162 metre cell.
        if(m==13){
            vec2 panel;
            float front;
            if(vMat.y<.94){
                panel=vec2((abs(vWorld.x)-8.62)/1.78+.5,(10.42-vWorld.y)/10.24);
                front=n.z;
            }else{
                vec2 along=mod(vWorld.xz,162.)-81.;
                float localX=dot(along,vec2(-n.z,n.x));
                panel=vec2((localX-12.16)/1.85+.5,
                    (45.35-mod(vWorld.y+16.,108.)+16.)/17.66);
                front=step(.99,max(an.x,an.z));
            }
            float worn=smoothstep(.095,.436,tex.r*.59+macro.b*.41);
            float pigment=texture(uSeal,panel).r;
            pigment*=worn*step(.997,front)*(1.-step(.501,max(abs(panel.x-.5),abs(panel.y-.5))))*(1.-vMat.z);
            albedo=mix(uPalette[20]*1.16,vec3(.71,.714,.651),sat(pigment*1.27));
            relief+=pigment*.17;
            emission=pigment*.072;
        }else if(m==18){
            float sig=texture(uSeal,vec2(cell.x,1.-cell.y)).r;
            albedo=mix(albedo,uPalette[4]*1.41,sig);
        }
        if(leather){
            vec2 twill=uv*vec2(715.,922.);
            relief+=.112*sin(twill.y+.43*sin(twill.x))*sin(twill.x)*(1.-smoothstep(.7,3.1,length(fwidth(twill))));
            float hide=(texture(uFinish,uv*3.09).b-.5)*(1.-smoothstep(2.,9.,dis));
            relief*=1.+.48*hide;
            rough=.76-.42*hide;spec=.124+.103*hide;
        }else{
            rough=brass?.23:m==21?.43:.34;spec=brass?.68:m==21?.26:m==20?.31:m==13?.154:.352;
            if(brass){
                float tarnish=smoothstep(.37,.76,tex.g+.13*(tex.r-.5));
                albedo=mix(albedo,albedo*vec3(.69,.79,.84),tarnish);
                rough+=.21*tarnish;spec*=1.-.46*tarnish;
            }
        }
        relief+=.35*(1.-smoothstep(0.,.02,nearLine));
    }
    if(vMat.z>.5&&stone){
        // Aggregate and hairline fractures on the revealed cross section.
        vec3 grit=texture(uTex,wp*.73).rgb;
        float vein=abs(grit.b-.43+.13*(tex.g-.5));
        float crack=1.-smoothstep(.006,.029,vein);
        vec3 chip=vec3(.59,.607,.618)+vec3(.31,.282,.25)*(grit.r-.5);
        albedo=mix(albedo,chip,.75);
        relief=(.9+(grit.r-.5)*1.22+(tex.r-.5)*.99)*(.94-.33*crack);
        relief*=.79+.21*smoothstep(.01,.32,nearLine+.07*(grit.r-.5));
        relief+=.24*(1.-smoothstep(.0,.035,nearLine));
        spec=.013;gloss=0.;
    }
    vec3 ld=uKey;
    float ndl=dot(n,ld);
    float sun=sat(ndl);
    float sh=shade(vShadow,sun);
    float skyNormal=n.y*polar;
    vec3 hemi=mix(vec3(.123,.159,.188),vec3(.589,.664,.716),skyNormal*.5+.5);
    hemi+=.08*vec3(.86,.956,1.)*sat(n.x-.25*n.z);
    hemi*=mix(1.,.57,sat(-skyNormal));
    hemi*=.72+.28*sh;
    hemi*=mix(vec3(1.),vec3(.342,.486,.582),uAir.x);
    hemi*=mix(vec3(1.),vec3(1.04,1.057,1.082),uAir.y);
    vec3 dif=hemi+uLight*sun*sh*.80;
    if(uTower>0.){
        float indirect=.34+.16*sat(n.y*.65+.35)+.15*sat(n.z-.38*n.x);
        dif=mix(vec3(.69,.845,1.06),vec3(1.07,.934,.817),.19+.38*sat(-n.y))*indirect;
        dif+=uLight*(.12+.60*sun*sh)+vec3(.136,.092,.042)*sat(n.x-.21*n.z);
        dif*=.83+.17*sh;
    }
    if(uCoast>.5){
        float side=polar;
        float west=sat(dot(n,normalize(vec3(.78,.15*side,.87))));
        float ice=sat(dot(n,normalize(vec3(-.843,.38*side,.43))));
        dif+=uFog*(.17*sat(n.y*side))*(1.-sh*.43);
        dif+=vec3(.119,.127,.123)+vec3(.192,.174,.137)*west+vec3(.135,.165,.173)*ice;
        dif*=mix(1.,.924,uGrove*(m<30?.4:1.));
        dif+=vec3(.039,.07,.082)*sat(-n.y*side)*exp(-abs(vWorld.y-level)*.006);
    }
    if(m==9)dif+=vec3(.112,.14,.166)*abs(ndl);
    vec3 refl=reflect(rd,n);
    float power=mix(128.,6.,rough);
    float fr=pow(facing,3.);
    vec3 env=mix(uFog*.29,skyTint(refl),smoothstep(-.15,.36,skyElevation(refl)));
    if(!stone)env*=.60+.38*smoothstep(.03,.075,abs(refl.y*polar-.41))+.34*pow(1.-abs(refl.y),4.);
    vec3 specular=spec*(env*(.094+.73*fr)*(.52+.48*sh)+uLight*(sh*pow(sat(dot(refl,ld)),power)));
    if(uCoast>.5&&m>=26&&m<=28){
        vec3 bounced=reflect(rd,n);
        float silver=pow(sat(1.-abs(bounced.y*polar-.121)),9.);
        specular+=spec*vec3(.26,.292,.317)*(.06+.35*silver+.065*fr);
    }
    if(stone)specular*=mix(.51,1.3,tex.r);
    vec3 al=albedo*relief;
    vec3 c=al*dif+specular+al*emission;
    if(dis<150.){
        if(dis<2.38){
            float below=dot(dp,uGravity);
            if(below< -1.25&&below> -2.1)c*=.57+.43*smoothstep(.17,.69,length(dp-uGravity*below));
        }
        for(int i=0;i<4;i++){
            vec3 v=uFlashPos[i]-vWorld;
            float r=uFlashRadius[i];
            float d=length(v);
            float strength=max(1.-d/max(.01,r),0.);
            c+=uFlashCol[i]*(strength*strength)*(.43+.57*sat(dot(n,v/max(d,.01))))*(al+.31);
        }
        float inv=sat(1.-dis/(28.+uAir.x*19.));
        float cone=dot(rd,uFront);
        c+=al*vec3(.924,.979,1.04)*uLamp*(.91+.53*uAir.x)*inv*inv*(.22+.76*smoothstep(.72,.992,cone));
        if(uLamp>0.)c+=vec3(.082,.109,.119)*uAir.x*smoothstep(.82,.994,cone)*(1.-inv);
        c+=vec3(.29,.41,.44)*pow(sat(1.-dis/5.5),2.)*al;
        if(uScan>=0.){
            float band=abs(length(vWorld-uScanOrigin)-uScan);
            c+=vec3(.33,.83,.8)*exp(-band*.93)*(.35+fr);
        }
    }
    {
        float horizon=smoothstep(38.,310.,dis);
        float haze=max(.68,1.-rd.y*.358)*uFogScale;
        haze*=1.+smoothstep(6.,151.,-dp.y)*1.27;
        float fog=1.-exp(-pow(dis*.00562*haze,1.21));
        vec3 atm=mix(uFog,skyTint(rd),.15+.75*horizon);
        atm+=vec3(.109,.128,.154)*pow(max(0.,sunD),12.)*(1.-uAir.x);
        float veil=smoothstep(24.,144.,dis)*(1.-smoothstep(0.,23.,abs(fract((vWorld.y+9.)/108.+.5)-.5)*108.));
        fog=mix(fog,1.,veil*.26);
        if(uTower>0.){
            float depth=uTower==1.?dis*.00084:dis*.00255;
            fog=1.-exp(-pow(depth,1.34)*uFogScale);
            float cloud=1.-smoothstep(-232.,-21.,vWorld.y);
            fog=mix(fog,1.,cloud*.93);
            atm=mix(uFog,skyTint(rd),.28+.51*smoothstep(84.,1300.,dis));
            atm+=vec3(.216,.163,.083)*pow(sat(sunD),14.);
            if(m<42&&m!=7&&m!=29&&m!=35&&m!=37)c=mix(luma(c)*vec3(1.,.972,.911),c,.19);
            if(m==43&&uTower>1.){
                vec3 glint=reflect(rd,n);
                float gleam=exp(-9.*abs(glint.y-.19))+.4*pow(max(.0,glint.z),4.);
                c=c*vec3(1.17,.812,.35)+vec3(1.,.68,.25)*(.086+.54*gleam);
            }
            c=mix(c,min(c,vec3(.77))+.23*(1.-exp(-max(c-.77,vec3(0.))*4.35)),.94);
        }else if(uCoast>.5){
            float strand=min(abs(vWorld.y-SEA),abs(vWorld.y-SKYSEA));
            float seaFog=1.-smoothstep(0.,33.,strand);
            float upper=smoothstep(239.,546.,abs(dp.y));
            float extinction=.00156*uFogScale*(1.+seaFog*.322+upper*.61+.68*uGrove);
            fog=1.-exp(-pow(dis*extinction,1.36));
            float curtain=1.-smoothstep(.08,.98,abs(rd.y));
            vec3 air=mix(uHorizon,skyTint(rd),.61+upper*.27);
            atm=mix(air,uFog,.115+.22*seaFog)*(.951+.044*curtain);
            vec3 remote=skyTint(rd);
            atm=mix(atm,remote,upper*.91);
            atm+=uLight*upper*pow(max(.0,dot(rd,uSun)),43.)*.091;
            fog=mix(fog,1.,smoothstep(995.,1431.,dis));
            fog=mix(fog,1.,upper*(.345+.497*uGrove));
            c*=vec3(.903,.978,1.02);
            c*=mix(vec3(1.),vec3(.412,.49,.601),uVoid*(1.-sat(emission)));
            if(uVoid>.001&&dis>96.){
                float disappear=smoothstep(96.,mix(1159.,698.,uVoid),dis);
                float night=smoothstep(.0,.96,uVoid);
                atm=mix(atm,astral(rd,skyElevation(rd),length(rd-uSun)),night*disappear);
                fog=mix(fog,1.,night*disappear);
            }
        }
        c=mix(c,atm,fog);
    }
    color=vec4(c,1.-gloss);
}
