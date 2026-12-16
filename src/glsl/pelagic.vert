// All skin coordinates are local. A pair of vec4s per joint stores its
// translation/scale and quaternion, relative to the creature's centre.
layout(location=0) in vec3 aSkin;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec4 aPatch;
layout(location=3) in vec2 aFlex;
uniform vec4 uJoint[96],uBody,uTurn,uState;
uniform float uSwim;
out vec3 vN,vRay,vRest;
out vec2 vUV;
flat out int vPart;
vec3 swivel(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
void main(){
    int j=int(aPatch.w+.5)*2;
    vec4 offset=uJoint[j],q=uJoint[j+1];
    vec3 skin=aSkin;
    float wave=uSwim*1.96+aFlex.y;
    float w=aFlex.x;
    skin+=w*vec3(sin(wave),.65*cos(wave*1.23),.79*sin(wave*.93+.64));
    vec3 p=swivel(q,skin*offset.w)+offset.xyz;
    vec3 n=swivel(q,aNormal);
    // A spent organism releases its mantle in a radial current.
    p+=uState.w*(.088*n+vec3(.106*sin(p.y*5.+wave),.194*length(p.xz),0.));
    vRest=aSkin;
    vN=swivel(uTurn,n);
    vRay=(uBody.xyz-uEye)+swivel(uTurn,p)*uBody.w;
    vUV=aPatch.xy;vPart=int(aPatch.z+.5);
    gl_Position=toClip(vRay);
}
