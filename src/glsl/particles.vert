layout(location=0) in vec4 aPS;
layout(location=1) in vec4 aColor;
out vec4 vColor;
out vec2 vSlope;
void main(){
    vec3 v=aPS.xyz-uEye;
    vec4 p=toClip(v);
    gl_Position=p;
    gl_PointSize=clamp(abs(aPS.w)/(max(.1,p.w)*uTan.y*2.*uInvRes.y),1.,320.);
    vColor=aColor;
    vSlope=vec2(0.);
    if(aPS.w<0.){
        vec2 vertical=vec2(uRight.y,-uUp.y)-vec2(p.x*uTan.x,-p.y*uTan.y)*uFront.y/max(.01,p.w);
        vSlope=vertical/max(.001,length(vertical));
        gl_PointSize*=max(.2,min(1.,length(vertical)));
    }
}
