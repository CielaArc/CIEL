// A closed pleated surface, parameterised by azimuth and distance from the
// shoulder. All six residents share the same three small index buffers.
uniform vec2 uLattice;
uniform vec4 uDrape;  // shoulder half width, hem, pleat count, depth
uniform vec4 uPivot;  // origin, kind
uniform vec2 uSwivel;
out vec3 vN,vRay;
out vec2 vUV;
out float vEase;
const float TAU=6.283185307;
vec3 turn(vec3 q){
    return vec3(dot(q.xz,uSwivel),q.y,q.z*uSwivel.x-q.x*uSwivel.y);
}
vec3 robe(vec2 uv,out float fold){
    float a=uv.x,t=uv.y;
    int k=int(uPivot.w);
    float phase=uTime*.93+uPivot.w;
    float body=smoothstep(.0,.345,t);
    float fall=t*t;
    float freeEdge=smoothstep(.27,.95,t);
    float breath=sin(phase+cos(a)*2.1+3.*t);
    float wave=sin(2.*a+1.1*t-phase);
    float angle=a+.105*fall*sin(3.*a+.8*t)+.056*freeEdge*breath;
    float seam=a*uDrape.z+.7*sin(5.*a+2.*t)+.411*sin(6.*a-3.2*t+.4)+.694*t;
    if(k==1)seam-=1.46*t;
    fold=sin(seam)+.328*sin(2.*seam+.83)+.149*sin(3.*seam-.352);
    float front=cos(angle),side=sin(angle);
    float chest=max(0.,front);
    float opening=sin(t*3.14159);
    float hem=1.808-.2*side*side+.069*sin(7.*a+uPivot.w);
    float mantle=mix(.397,uDrape.x+.05,body);
    float width=mix(mantle,uDrape.y,freeEdge)-.163*opening*body;
    float depth=.368+.168*body+.221*fall;
    float drift=0.;
    // The silhouette of each hem continues its owner's device.
    if(k==0){
        hem+=.118*cos(11.*a)+.037*sin(22.*a);
        width-=.13*smoothstep(.39,.76,t);
    }else if(k==1){
        drift=(-.506+.138*wave)*fall;
        hem+=.213*side+.148*sin(9.*a+.8*t)+.107*wave;
        width+=.063*wave*fall;
    }else if(k==2){
        hem-=.211+.127*abs(cos(7.*a));
        width+=.131*cos(t*6.283)*body;
    }else if(k==3){
        hem+=.096*wave+.094*sin(4.*a+phase);
        drift=.109*breath*fall;
        depth+=.072*fall*wave;
    }else if(k==4){
        hem-=.16*cos(2.*a);
        width+=.141*opening;
    }else{
        hem+=.14*cos(8.*a)+.048*sin(19.*a);
        drift=.134*wave*fall;
        depth+=.092*sin(6.*a+.85)*fall;
    }
    float amp=uDrape.w*(.315+.84*t)*(.84+.16*sin(5.*a+.7));
    float pleat=amp*fold+.044*freeEdge*breath;
    float collar=k==4?-.255:.35-.551*chest*chest;
    float y=mix(collar,-hem,t)+.048*breath*fall;
    float x=(width+pleat)*side+drift;
    // The seam is pinned behind the clasp. Leave clearance for both hands.
    float z=(depth+pleat)*front-.14-.059*side*side-.064*max(0.,-front);
    z-=.065*exp(-26.*(t-.397)*(t-.397))*chest;
    return vec3(x,y,z);
}
void main(){
    float i=float(gl_VertexID),a=uLattice.x+1.;
    vec2 uv=vec2(mod(i,a),floor(i/a))/uLattice;
    uv.x=TAU*(uv.x-.5);
    float fold,unused;
    vec3 p=robe(uv,fold);
    vec3 da=robe(uv+vec2(.0011,0.),unused)-p;
    vec3 dt=robe(uv+vec2(0.,.0016),unused)-p;
    vN=turn(normalize(cross(dt,da)));
    vRay=uPivot.xyz-uEye+turn(p);
    vUV=uv;
    vEase=fold;
    gl_Position=toClip(vRay);
}
