// A movable impression of the actual articulated mesh. Hatch directions are
// fixed to the printing plane while light and occlusion follow the metal.
in vec3 vWorld;
in vec3 vNormal;
in vec2 vFace;
in vec2 vExt;
flat in vec3 vMat;
out vec4 color;
uniform vec3 uPalette[51];
void main(){
    int m=int(vMat.x+.5);
    vec3 N=normalize(vNormal);
    vec3 eye=normalize(-vWorld);
    vec3 light=normalize(vec3(-.43,.74,.57));
    vec3 base=uPalette[m];
    float value=luma(base)*vMat.y;
    float facing=abs(dot(eye,N));
    vec3 ref=reflect(-eye,N);
    float glint=pow(sat(dot(ref,light)),23.)*.62+pow(sat(ref.y),3.)*.31;
    float fresnel=pow(1.-facing,2.6);
    float printed=pow(max(.015,value),.72)*(.49+.76*sat(dot(light,N)))+glint+.386*fresnel;
    vec2 edge=(1.-abs(vFace))*vExt;
    float rim=1.-smoothstep(.0,.003,min(edge.x,edge.y));
    printed+=rim*.173;
    bool lit=m==6||m==7||m==8||m==16||m==24||m==25;
    if(lit)printed=.94+.06*N.x;
    vec2 q=gl_FragCoord.xy;
    float noise=rand2(q);
    float curve=.74*sin(q.y*.035)+noise*.712;
    float stroke=sin(q.x*.836+q.y*1.173+curve);
    float crossCut=cos(q.x*1.49-q.y*.857-curve);
    printed+=.144*(stroke+crossCut*sat(.84-printed))+.068*(noise-.5);
    vec3 ink=mix(vec3(.045,.068,.084),vec3(.912,.903,.827),sat(printed));
    ink+=.36*(base-luma(base));
    if(lit)ink=mix(ink,base,.22);
    ink*=.46+.54*smoothstep(.0,.207,facing);
    color=vec4(ink,1.);
}
