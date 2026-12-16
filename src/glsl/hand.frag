// Local, camera-space lighting for engraved gauntlets and relics. Nothing
// on this pass is a building, casts a landscape shadow, or needs sky fog.
in vec3 vWorld;
in vec3 vNormal;
in vec3 vLocal;
in vec2 vFace;
in vec2 vExt;
flat in vec3 vMat;
out vec4 color;
uniform vec3 uPalette[51];
uniform sampler2D uTex,uSeal,uFinish;
uniform int uPass;
void main(){
    int m=int(vMat.x+.5);
    vec3 n=normalize(vNormal),ray=normalize(vWorld-(uPass==3?uEye:vec3(0.)));
    vec3 eye=-ray,light=normalize(vec3(-.53,.81,.39));
    vec3 base=uPalette[m]*vMat.y;
    float facing=sat(dot(n,eye)),sun=sat(dot(n,light));
    float edge=1.-facing;edge=edge*edge*edge;
    vec3 r=reflect(ray,n);
    if(uPass==2&&(m==44||m==45)){
        bool bowed=m==44;
        float u=clamp((vLocal.y-.11)/(bowed?1.13:.91),0.,1.);
        float tip=smoothstep(bowed?.836:.784,1.,u);
        float x=(vLocal.x+(bowed?.169*u*u+.017*tip:0.))/
            max(.0001,(bowed?.047-.017*u:.036-.008*u)*(1.-.996*tip));
        float band=bowed?x:abs(x);
        float line=1.-smoothstep(.024,.038+fwidth(x),abs(band-(bowed?.13:.254)));
        float cold=.36+.17*sin(r.x*4.+u*3.)+.16*r.y+.14*sun;
        float glint=pow(sat(dot(r,light)),58.)+exp(-18.*abs(.31+r.x+.55*r.y));
        vec3 metal=vec3(.78,.873,1.)*(cold+glint*.72+.17*edge);
        metal*=bowed?mix(1.,.29,smoothstep(.18,.22,x)):mix(.79,1.,smoothstep(.2,.51,band));
        float cut=bowed?1.-smoothstep(-.68,-.57,x):smoothstep(.48,.55,band);
        metal+=cut*vec3(.51,.506,.47)+.16*tip;
        metal=mix(metal,vec3(1.,.777,.374),line);
        color=vec4((metal+.056*(texture(uFinish,vLocal.xy*4.).b-.5))*vMat.y,1.);
        return;
    }
    bool live=m==6||m==7||m==8||m==16||m==24||m==25;
    if(live){
        float core=.46+.77*facing+.22*sun;
        color=vec4(base*core+vec3(.16,.19,.22)*core*core,1.);
        return;
    }
    bool hide=m==22||m==23;
    bool brass=m==4;
    bool bone=m==21;
    // Keep the grain attached to each moving finger, including the undersides.
    vec2 uv=vLocal.xy+vLocal.z*vec2(.57,-.83);
    vec3 mark=texture(uTex,uv*vec2(3.1,4.2)).rgb;
    float grain=(mark.r-.51)*.43+(mark.g-.48)*.15;
    vec2 margin=vExt*(1.-abs(vFace));
    float line=1.-smoothstep(.0001,.00165,min(margin.x,margin.y));
    vec3 tint=vec3(.44,.55,.65);
    float shine=.33,polish=67.;
    float grainScale=1.+grain+.166*line;
    if(hide){
        // Interlaced threads disappear smoothly below a pixel.
        vec2 twill=uv*vec2(1073.,1360.);
        float detail=1.-smoothstep(1.1,3.63,length(fwidth(twill)));
        float weave=sin(twill.y+.82*sin(twill.x))*sin(twill.x-.4*twill.y);
        float pebble=texture(uFinish,uv*3.81).b-.5;
        grainScale+=.109*weave*detail+.644*pebble;
        shine=.065+.084*pebble;polish=21.+pebble*16.;
        base*=mix(vec3(.83,.88,.93),vec3(1.,.87,.718),m==23?.46:.08);
    }else{
        if(brass){
            float patina=smoothstep(.39,.71,mark.g+.12*grain);
            base*=mix(vec3(1.07,.99,.87),vec3(.68,.78,.83),patina);
            tint=mix(vec3(1.,.884,.691),tint,.24+.51*patina);
            shine=.62-.26*patina;polish=83.;
        }else if(bone){
            base*=vec3(1.,.985,.955);shine=.226;polish=35.;
        }else if(m==18){
            vec2 st=vFace*vec2(.5,-.5)+.5;
            base=mix(base,uPalette[4]*1.47,texture(uSeal,st).r);
        }
        // Thin turned tool marks on curved metal, tied to the part's axis.
        float l=vLocal.y*2160.;
        float detail=1.-smoothstep(.62,3.4,fwidth(l));
        grainScale+=(sin(l)+.38*sin(l*1.77))*.064*detail;
    }
    float ambient=.51+.2*n.y+.098*sat(n.x-.29*n.z);
    vec3 fill=vec3(.834,.947,1.059)*ambient;
    vec3 dif=fill+mix(uLight,vec3(.911,.973,1.),.3)*(.696*sun);
    vec3 cold=mix(vec3(.156,.214,.253),uHorizon,smoothstep(-.34,.41,r.y));
    float ribbon=1.-smoothstep(.016,.187,abs(r.y-.2));
    float flash=pow(sat(dot(r,light)),polish);
    float rim=pow(sat(n.y*.71-n.z*.674),2.);
    vec3 reflection=cold*(.118+.73*edge)+tint*(.22*ribbon+.105*line+.96*flash);
    vec3 c=base*dif*grainScale+shine*reflection;
    c+=vec3(.374,.465,.533)*rim*(.33+shine);
    c+=vec3(.14,.178,.207)*edge*(hide?.93:.25);
    color=vec4(c,1.);
}
