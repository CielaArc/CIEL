precision mediump float;
in vec4 vColor;
in vec2 vSlope;
out vec4 color;
void main(){
    vec2 v=(gl_PointCoord-.5)*2.;
    float sq=dot(v,v);
    if(dot(vSlope,vSlope)>.5){
        vec2 across=vec2(-vSlope.y,vSlope.x);
        float dx=dot(v,across),dy=dot(v,vSlope);
        sq=dx*dx*34.+dy*dy*.52;
        if(sq>1.)discard;
        color=vec4(vColor.rgb,vColor.a*(1.-sq)*(.68+.32*dy));return;
    }
    if(sq>1.)discard;
    float a=exp(-sq*4.)*(1.-sq);
    color=vec4(vColor.rgb,vColor.a*a);
}
