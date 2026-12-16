uniform vec3 uSeam;
out vec2 vUV;
void main(){
    vec2 uv=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);
    vec3 delta=uSeam-uEye+vec3((uv.x-.5)*4.29,.12+uv.y*5.351,0.);
    vUV=uv;
    gl_Position=toClip(delta);
}
