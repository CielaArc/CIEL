precision highp float;
out vec2 vUv;
void main(){
    vec2 pos=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    vUv=pos;
    gl_Position=vec4(pos*2.-1.,1.,1.);
}
