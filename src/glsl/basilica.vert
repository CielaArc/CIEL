layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aN;
layout(location=2) in vec4 iCenter;
layout(location=3) in vec4 iExtent;
layout(location=4) in vec4 iRot;
layout(location=5) in vec3 aDetail;
uniform int uPass;
uniform vec3 uSC,uSR,uSU;
uniform vec2 uSS;
out vec3 vP,vN,vSC;
out vec2 vRelief;
vec3 rotateStone(vec3 v){
    return v+2.*cross(iRot.xyz,cross(iRot.xyz,v)+iRot.w*v);
}
void main(){
    vec3 p=iCenter.xyz+rotateStone(iExtent.xyz*aPos);
    vP=p;
    vN=normalize(rotateStone(aN/iExtent.xyz));
    vRelief=vec2(aDetail.x*iExtent.w,aDetail.y);
    vec3 q=p-uSC;
    vSC=vec3(dot(q,uSR),dot(q,uSU),-dot(q,uKey)*.31)*(.5*uSS.x)+.5;
    gl_Position=uPass==1?vec4(vSC*2.-1.,1.):toClip(p-uEye);
}
