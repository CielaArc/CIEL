// Resolve jittered samples at a stable pixel centre. History stores log depth in
// alpha, so new surfaces revealed by destruction can reject old light at once.
in vec2 vUv;
out vec4 color;
uniform sampler2D uScene,uDepth,uLast;
uniform vec3 uLastRight,uLastUp,uLastFront,uMotion;
uniform float uWeight;
float encode(float d){return log2(d+1.)*.088;}
void main(){
    vec3 now=texture(uScene,vUv).rgb;
    float z=texture(uDepth,vUv).r, d=depthMeters(z);
    color=vec4(now,encode(d));
    // View-space clothing and instruments have their own lens and animation.
    if(z<.35||uWeight==0.)return;
    vec2 q=(vUv*2.-1.)*uTan;
    vec3 point=(uFront+q.x*uRight+q.y*uUp)*d+uMotion;
    float lastD=dot(point,uLastFront);
    vec2 coord=vec2(dot(point,uLastRight),dot(point,uLastUp))/max(.0001,lastD)+.5;
    if(lastD<.06||any(greaterThan(abs(coord-.5),vec2(.4998))))return;
    vec4 history=texture(uLast,coord);
    float motion=length((coord-vUv)/uInvRes);
    float tolerance=mix(.055,.010,smoothstep(.05,4.,motion));
    float w=uWeight*(1.-smoothstep(tolerance,.035+tolerance,abs(encode(lastD)-history.a)));
    if(w<.01)return;
    vec2 dx=vec2(uInvRes.x,0.),dy=vec2(0.,uInvRes.y);
    vec3 left=texture(uScene,vUv-dx).rgb, right=texture(uScene,vUv+dx).rgb;
    vec3 top=texture(uScene,vUv+dy).rgb, bottom=texture(uScene,vUv-dy).rgb;
    vec3 lo=min(now,min(min(left,right),min(top,bottom)));
    vec3 hi=max(now,max(max(left,right),max(top,bottom)));
    vec3 centre=(hi+lo)*.5;
    vec3 halfWidth=(hi-lo)*.5+.004;
    vec3 diff=history.rgb-centre;
    vec3 v=abs(diff)/halfWidth;
    vec3 clipped=centre+diff/max(1.,max(v.x,max(v.y,v.z)));
    float change=abs(luma(now)-luma(clipped));
    w*=1.-.24*smoothstep(.13,.58,change)*smoothstep(.7,23.,motion);
    vec3 result=mix(now,clipped,w);
    vec3 detail=now-(left+right+top+bottom)*.25;
    color.rgb=result+clamp(detail*.125,vec3(-.018),vec3(.018));
}
