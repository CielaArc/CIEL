uniform vec4 uPyres[12];
flat out vec4 vPyre;
out vec3 vRay;
void main(){
    vec4 a=uPyres[gl_InstanceID];
    vec3 v=a.xyz+vec3(0.,a.w*.52,0.)-uEye;
    float z=dot(v,uFront),r=abs(a.w)*.792;
    vec2 p=vec2(float(gl_VertexID&1)*2.-1.,float(gl_VertexID>>1)*2.-1.);
    // Bound the plume in screen space even as the eye passes through it.
    vec2 st=p*uTan;
    if(z>r+NEAR){
        vec2 center=vec2(dot(v,uRight),dot(v,uUp))/z;
        st=center+p*r*(1.+abs(center))/(z-r);
    }else if(z< -r)st=vec2(-3.)*uTan;
    gl_Position=vec4(st/uTan+uJitter*2.,.0,1.);
    vRay=uFront+st.x*uRight+st.y*uUp;
    vPyre=a;
}
