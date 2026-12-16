// Half-metre to hundred-metre light paths through the same depth and shadow
// buffers as the city. Cut a hole in the masonry and the shaft follows it.
precision highp sampler2DShadow;
in vec2 vUv;
out vec4 color;
uniform sampler2D uDepth,uScene,uVault;
uniform sampler2DShadow uShadow;
uniform vec3 uSC,uSR,uSU;
uniform vec2 uSS;
vec3 projectSun(vec3 v){
    return vec3(dot(v,uSR),dot(v,uSU),-.31*dot(v,uKey))*(.5*uSS.x);
}
float reflection(vec3 point,vec3 ray,float jitter){
    vec3 rd=reflect(ray,vec3(0.,1.,0.));
    float here=length(point);
    if(rd.y*uHalf<.015||here>51.)return .0;
    float fog=luma(uFog)*.47;
    float last=0.;
    for(int i=0;i<14;i++){
        float k=(float(i)+1.+.7*jitter);
        float travel=.125*k+.026*k*k*k;
        vec4 clip=toClip(point+rd*travel);
        vec2 uv=clip.xy/clip.w*.5+.5;
        if(clip.w<.08||any(greaterThan(abs(uv-.5),vec2(.494))))break;
        float surface=depthMeters(textureLod(uDepth,uv,0.).r);
        float behind=clip.w-surface;
        if(behind>0.&&surface>.4&&behind<1.2+travel-last){
            float trust=smoothstep(.006,.15,.5-max(abs(uv.x-.5),abs(uv.y-.5)));
            float l=luma(textureLod(uScene,uv,0.).rgb);
            return mix(fog,l,trust);
        }
        last=travel;
    }
    return fog;
}
void main(){
    float depth=texture(uDepth,vUv).x;
    vec3 rd=direction(vUv);
    float distanceToSurface=depthMeters(depth)/max(.001,dot(rd,uFront));
    float jitter=rand2(gl_FragCoord.xy);
    float limit=min(mix(134.,66.,uGrove),distanceToSurface);
    vec3 start=projectSun(uEye-uSC)+.5;
    vec3 span=projectSun(rd*limit);
    float trans=0.,air=0.;
    int samples=uQuality==2?18:10;
    float inv=1./float(samples);
    vec3 mid=uEye+rd*limit*.57;
    vec2 flow=mid.xz*.0032+vec2(.0027,.0011)*uTime;
    float drift=texture(uVault,flow+mid.y*.0047).r;
    for(int i=0;i<18;i++){
        if(i>=samples)break;
        float f=(float(i)+jitter)*inv;
        vec3 pos=start+span*f;
        float visible=textureLod(uShadow,pos,0.);
        float edge=max(abs(pos.x-.5),abs(pos.y-.5));
        visible=mix(visible,.67,smoothstep(.44,.49,edge));
        // A denser horizontal band clings to each service level.
        float height=uEye.y+rd.y*(f*limit);
        float bed=abs(fract((height+4.5+drift*3.1)/108.+.5)-.5)*108.;
        float fog=1.-smoothstep(0.,13.,bed);
        float density=(.61+fog*.65)*(1.-.49*f);
        float mist=1.-smoothstep(4.,24.,min(abs(height-SEA),abs(height-SKYSEA)));
        density+=uGrove*.51*mist*(1.-.62*f);
        trans+=visible*density;
        air+=density;
    }
    float gloss=1.-texture(uScene,vUv).a;
    float ref=.0;
    if(gloss>.025&&uQuality==2)ref=reflection(rd*distanceToSurface,rd,jitter)*gloss;
    color=vec4(trans/max(.001,air),air*inv*mix(.73,1.21,drift),ref,
               log2(distanceToSurface+1.)*.083);
}
