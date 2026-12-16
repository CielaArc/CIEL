// Integrate a rising volume from each eye, including the one under the sea.
// No camera-facing sheet passes through the eye or rotates with the horizon.
in vec3 vRay;
flat in vec4 vPyre;
out vec4 color;
uniform sampler2D uVault;
void main(){
    float scale=abs(vPyre.w),pole=sign(vPyre.w);
    vec3 axis=vec3(1.,pole,1.);
    vec3 rd=normalize(vRay)*axis;
    vec3 eye=(uEye-vPyre.xyz)*axis/scale;
    vec3 inv=1./(rd+vec3(.000001));
    vec3 a=(vec3(-.375,.003,-.375)-eye)*inv;
    vec3 b=(vec3(.375,1.02,.375)-eye)*inv;
    vec3 lo=min(a,b),hi=max(a,b);
    float t0=max(max(max(lo.x,lo.z),lo.y),.0);
    float t1=min(min(hi.x,hi.z),hi.y);
    if(t0>=t1)discard;
    // Choose the first visible point along the ray for depth testing.
    float depth=max(NEAR,t0*scale/max(.0001,length(vRay)));
    gl_FragDepth=.5+.5*(clipA+clipB/depth);
    float farFade=1.-smoothstep(109.,605.,depth);
    float count=uQuality==2?17.:uQuality==1?12.:8.;
    count-=floor(4.*smoothstep(36.,312.,depth));
    float ds=(t1-t0)/count;
    vec3 stepV=rd*ds;
    vec3 p=eye+rd*(t0+ds*(.15+.7*rand2(gl_FragCoord.xy)));
    float t=uTime*.133;
    vec2 seed=fract(vPyre.xz*.037);
    float lava=0.,flame=0.,aura=0.,wisp=0.,crown=0.;
    for(int i=0;i<17;i++){
        if(float(i)>=count)break;
        float y=p.y;
        vec2 uv=vec2(p.x+.23*p.z,.27*y-.12*p.z);
        vec3 eddy=textureLod(uVault,seed+uv*.64-vec2(.035*t,t),1.5).rgb-.5;
        vec2 q=vec2(p.z-.52*p.x,y*.25-.15*p.x)+eddy.yz*.106;
        float thread=textureLod(uVault,q*1.56-vec2(.11*t,1.87*t),1.).g-.5;
        vec2 lean=vec2(.083*y,.023*y*y)+eddy.rg*(.121+.283*y);
        float radius=length(p.xz+lean);
        vec2 field=(p.xz+lean)*vec2(1.69,1.27)+vec2(.19,-.15)*y+vec2(t*.019,t*.03);
        float plume=textureLod(uVault,field,1.).g-.5;
        float heat=1.-5.71*radius-1.25*y+thread*.867+eddy.b*.55+plume*1.14;
        float fade=(1.-smoothstep(.73,1.,y))*(1.-smoothstep(.275,.375,length(p.xz)));
        lava+=smoothstep(.18,.77,heat)*fade;
        flame+=smoothstep(.0,.27,heat)*fade;
        crown=max(crown,smoothstep(.167,.52,heat)*fade);
        wisp=max(wisp,smoothstep(.0,.22,heat)*fade);
        aura+=exp(-6.4*radius-3.47*y)*fade;
        p+=stepV;
    }
    float f=.63*(1.-exp(-flame*ds*11.93))+.37*wisp;
    float core=.68*(1.-exp(-lava*ds*7.97))+.32*crown;
    float cap=smoothstep(.02,.33,length(vec3(eye.x,max(0.,abs(eye.y-.23)-.34),eye.z)));
    vec3 fire=vec3(.733,.125,.016)*f+vec3(.631,.478,.156)*core+vec3(.381,.097,.017)*aura*ds;
    fire+=vec3(.036,.221,.33)*core*core*core;
    color=vec4(fire,.957*f)*farFade*mix(.34,1.,cap);
}
