in vec4 vColor;
out vec4 color;
uniform sampler2D uVault;
void main(){
    vec2 uv=(gl_PointCoord-.5)*2.;
    float r2=dot(uv,uv);
    if(r2>1.)discard;
    vec2 p=gl_PointCoord*.39+vec2(vColor.x,vColor.x*.724+vColor.y*.083);
    vec3 field=texture(uVault,p).rgb;
    float d=.64*field.g+.36*field.r+(1.-r2)*.51;
    float cover=smoothstep(.47,.93,d)*(1.-r2);
    vec3 c=mix(vec3(.249,.305,.354),vec3(.694,.751,.779),field.b);
    c*=mix(vec3(1.),vec3(.31,.536,.62),uAir.x);
    color=vec4(c,vColor.a*cover);
}
