// A plane has affine hardware depth in screen coordinates. Clip the
// triangle at the actual horizon so opaque masonry rejects hidden waves
// before the costly reflection and sky shader runs.
out vec2 vUv;
void main(){
    vec2 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    vec2 ndc=uv*2.-1.;
    vec2 p=(ndc-2.*uJitter)*uTan;
    float dy=uFront.y+uRight.y*p.x+uUp.y*p.y;
    float level=uHalf>0.?SEA-2.6:SKYSEA+2.6;
    gl_Position=vec4(ndc,clipA+clipB*(dy/(level-uEye.y)),1.);
    vUv=uv;
}
