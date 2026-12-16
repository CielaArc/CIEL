in vec2 vUv;
out vec4 color;
uniform sampler2D uScene;
void main(){
    vec2 o=uInvRes*1.16;
    vec3 a=texture(uScene,vUv+o).rgb;
    vec3 b=texture(uScene,vUv-o).rgb;
    vec3 c=texture(uScene,vUv+vec2(o.x,-o.y)).rgb;
    vec3 d=texture(uScene,vUv+vec2(-o.x,o.y)).rgb;
    vec3 h=(a+b+c+d)*.17+max(max(a,b),max(c,d))*.32;
    float q=max(h.r,max(h.g,h.b));
    color=vec4(h*smoothstep(.67,1.,q)*(.44+.56*luma(h)),1.);
}
