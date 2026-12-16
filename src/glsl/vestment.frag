// Embroidery is drawn in rest coordinates, so the chains and borders
// bend and fray with the cloth. Thin lines fade before subpixel shimmer.
in vec3 vN,vRay;
in vec2 vUV;
in float vEase;
uniform vec4 uPivot,uDye;
uniform vec3 uThread;
uniform sampler2D uFinish;
uniform float uLamp,uScan;
uniform vec3 uScanOrigin;
out vec4 color;
float stitch(float d,float radius){
    float aa=max(.00012,fwidth(d));
    return (1.-smoothstep(radius-.43*aa,radius+.56*aa,abs(d)))*sat(2.28*radius/aa);
}
float tiling(float u){return abs(fract(u+.5)-.5);}
void main(){
    int kind=int(uPivot.w);
    vec3 eye=normalize(-vRay),n=normalize(vN);
    if(dot(n,eye)<0.)n=-n;
    float t=vUV.y,u=abs(vUV.x),edge=1.-t;
    float fibre=texture(uFinish,vUV*vec2(.977,2.33)).b-.5;
    float line=tiling(u*2.54648);
    float daylight=dot(n,normalize(vec3(.42,.707,.52)));
    float sheen=pow(sat(dot(n,normalize(eye+vec3(-.74,.538,.371)))),13.);
    float rim=pow(1.-sat(dot(n,eye)),2.79);
    float relief=.81+.194*vEase+.23*fibre;
    vec3 pigment=uDye.rgb;
    // Wide split stole and fine rectangular or scalloped borders.
    float w=uDye.w+.039*sin(t*4.18);
    float scarf=1.-smoothstep(w,w+.031,u);
    pigment=mix(pigment,uThread.rgb*.311,.63*scarf);
    float band=stitch(u-w,.009)+stitch(u-w+.052,.005)+stitch(edge-.029,.006)+stitch(edge-.116,.003);
    float f=u*3.819719;
    float weave=stitch(tiling(f)+abs(edge-.074)*8.5-.306,.067);
    float seam=stitch(tiling(2.*f)-.24,.051);
    float stem=stitch(u,.005)*smoothstep(.22,.54,t);
    float a=abs(t-.654);
    if(kind==0){
        float ashlars=tiling(1.91*u+.5*floor(t*12.));
        weave=stitch(max(tiling(t*12.),ashlars)-.41,.046)*.87;
        stem+=stitch(max(a*2.3,u)-.153,.011);
    }else if(kind==1){
        float silk=abs(t-.793+.157*sin(4.*u-.8)+.098*sin(u*2.));
        pigment+=vec3(.372,.029,.021)*stitch(silk,.009);
        stem+=stitch(a*2.4+u-.197,.013);
    }else if(kind==2){
        weave=stitch(edge-.093+.039*cos(u*14.),.009);
        stem+=stitch(abs(a-.043)+u*.277-.064,.005);
    }else if(kind==3){
        weave=stitch(edge-.083+.041*cos(u*9.),.007)+stitch(edge-.054-.024*cos(u*9.),.004);
        stem+=stitch(abs(t-.7)-.128*max(0.,1.-u*u*12.),.004)*scarf;
    }else if(kind==4){
        float scale=length(vec2(a*2.1,u));
        stem+=stitch(scale-.19,.009)+stitch(scale-.121,.006);
        weave=stitch(edge-.12+.072*sqrt(max(0.,1.-3.99*line*line)),.006);
    }else{
        stem+=stitch(tiling(2.413*(a*2.6+u)),.028)*scarf;
        float stain=sin(29.*u+sin(u*61.)*.7+.63*t)*.5+.5;
        pigment*=.41+.59*smoothstep(.044,.091,edge-.147*stain);
    }
    float trim=sat(band+.8*weave*(1.-smoothstep(.123,.149,edge))+.816*stem);
    float facets=stitch(u-.476,.036)+stitch(u-.574,.011);
    float glint=stitch(tiling(t*21.),.238)*facets*.56;
    float fringe=seam*(1.-smoothstep(.034,.085,edge))*.42;
    trim=max(trim,sat(glint+fringe));
    vec3 bright=uThread.rgb*(.409+.42*sat(daylight)+.39*sheen+.211*vEase);
    float lamp=uLamp*sat(1.-length(vRay)/18.);
    vec3 cloth=pigment*(.652+.521*daylight+.21*lamp)+vec3(.043,.063,.087)*sheen;
    cloth+=rim*vec3(.074,.126,.171);
    vec3 rgb=mix(cloth*relief,bright,trim)*(.69+.31*smoothstep(.06,.53,t));
    rgb*=mix(vec3(1.),uLight,.137);
    if(uScan>0.)rgb+=vec3(.16,.44,.53)*(1.-smoothstep(0.,2.,abs(length(vRay+uEye-uScanOrigin)-uScan)));
    float fog=1.-exp(-pow(length(vRay)*.0054*uFogScale,1.23));
    color=vec4(mix(rgb,uFog,fog),1.);
}
