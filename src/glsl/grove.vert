layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aN;
layout(location=2) in vec4 iCenter;
layout(location=3) in vec4 iExtent;
layout(location=4) in vec4 iRot;
layout(location=5) in vec3 aPlant;
uniform int uPass;
uniform vec3 uSC,uSR,uSU;
uniform vec2 uSS;
out vec3 vWorld,vNormal,vShadow;
out vec2 vFace,vGrain;
flat out vec3 vMat;
vec3 turn(vec3 p){
    return p+2.*cross(iRot.xyz,cross(iRot.xyz,p)+iRot.w*p);
}
void main(){
    int mat=int(iCenter.w+.5),tag=int(aPlant.z+.5);
    vec3 h=iExtent.xyz;
    vec3 p=aPos;
    float tint=iExtent.w;
    vFace=2.*aPlant.xy-1.;
    vMat=vec3(iCenter.w,tint,aPlant.z);
    vGrain=aPlant.xy;
    vec3 n=aN;
    if(tag>=13){
        float seed=fract(tint*8.);
        int species=int(tint*8.);
        float phase=seed*6.283185;
        float sway=sin(uTime*.77+phase)+.33*sin(2.13*uTime-phase);
        float top=smoothstep(-1.,.94,p.y);
        float rise=smoothstep(-1.,-.25,p.y);
        if(species==1){
            // Curl the last few centimetres of each rib in the same rhythm.
            float inhale=.065*sin(uTime*1.42+phase+.97*p.y);
            p.xz*=1.+inhale*rise;
            p.y+=inhale*.51*rise;
        }else if(species==2){
            // Swing the pendant skin and its tendrils as one continuous field.
            p.x+=rise*(1.-top)*.122*sin(.96*uTime+phase+1.9*p.z);
            p.z+=rise*.061*sin(1.41*uTime+phase+2.14*p.x);
        }else if(species==3){
            float breathe=.5+.5*sin(phase+uTime*1.43);
            float snap=pow(max(0.,cos(uTime*1.17+phase)),32.);
            float close=(.23*breathe+.51*snap)*smoothstep(-.6,.61,p.y);
            p.x*=1.-close;
            p.y+=abs(p.x)*close*.39;
        }
        p.x+=top*((seed-.5)*.32+.044*sway);
        p.z+=top*.046*cos(phase+uTime*.72);
        if(tag==14){
            vec3 toEye=normalize(uEye-iCenter.xyz);
            vec2 glance=vec2(dot(toEye,turn(vec3(1,0,0))),dot(toEye,turn(vec3(0,1,0))));
            float lid=pow(max(0.,cos(uTime*1.21+phase)),74.);
            vGrain=vec2(vFace.x*2.25,vFace.y*pow(max(.005,1.005-vFace.x*vFace.x),.8))
                  -glance*vec2(.87,.49)-vec2(.073*sin(phase+uTime*.8),.021*cos(phase+uTime));
            vMat.y=lid;
        }else vMat.y=seed;
    }
    if(tag<=2){
        float t=.5+.5*p.y;
        float buttress=mat==31?1.-smoothstep(.67,.75,tint):0.;
        float taper=mat==31?mix(.18,.47,smoothstep(.91,1.18,tint)):.08;
        float skirt=buttress*(1.-t)*(1.-t);
        p.xz*=1.-taper*t+.17*skirt*(.5+.5*sin(31.416*aPlant.x));
        if(mat==31&&tint<.99)p.xz*=1.-.111*smoothstep(.78,1.,t);
        if(tag==1){
            n.y+=(.5*taper+.14*skirt);
            // An integral number of repeats around each bole keeps the seam
            // closed. The grain follows the branch, including hanging roots.
            vGrain.x*=max(1.,floor((h.x+h.z)*2.31+.5));
            vGrain.y=-(p.y*h.y+dot(iCenter.xyz,turn(vec3(0,1,0))))*.428;
        }
    }
    if(tag==3){
        h.z=h.x*(mat==32?.81:mat==33?.101:.19);
        if(mat==33)p.z-=.12*p.y;
        if(mat==39)p.z+=.61*p.y*p.y;
    }
    bool spray=((mat==34||mat==35)&&tag!=3)||tag==12;
    if(spray)h.z=h.x;
    if(tag==4&&!spray){
        p.z+=sin(tint*31.)*.27*p.x*aPlant.y;
        p.x+=.092*cos(tint*72.)*aPlant.y*aPlant.y;
    }
    if(tag==10){
        float d=distance(uEye,iCenter.xyz);
        float fade=1.-smoothstep(uQuality==0?9.:19.,uQuality==0?16.:30.,d);
        p.y=(1.+p.y)*fade-1.;
        p.x+=.137*aPlant.y*aPlant.y*sin(uTime*1.42+iCenter.x*2.7+iCenter.z);
    }
    vec3 w=turn(p*h)+iCenter.xyz;
    if(tag==3||spray){
        float anchor=spray?.5+.5*p.y:mat==33?1.-aPlant.y:mat==32?length(vFace)*.75:aPlant.y;
        float wind=sin(uTime*.61+w.x*.073+w.z*.093)+.32*sin(uTime*1.59+w.x*.41);
        w.xz+=vec2(1.,.27)*wind*min(h.y,1.22)*.076*anchor;
    }
    if(mat>=36&&mat<=38&&tag<13){
        // Bending is a field of position. Adjacent parts with different
        // extents meet at the same displaced point on a swaying stem.
        float rise=abs(w.y-(iCenter.y>(SEA+SKYSEA)*.5?SKYSEA:SEA));
        float wind=.015*smoothstep(.0,.81,rise)*sin(1.17*uTime+.84*w.x+.57*w.z);
        w.xz+=wind*vec2(1.,.42);
    }
    vNormal=turn(normalize(n/h));
    vWorld=w;
    vec3 rel=w-uSC;
    vShadow=vec3(dot(rel,uSR),dot(rel,uSU),-dot(rel,uKey)*.31)*(.5*uSS.x)+.5;
    gl_Position=uPass==1?vec4(vShadow*2.-1.,1.):toClip(w-uEye);
}
