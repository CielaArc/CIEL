uniform sampler2D uBeyond;
uniform float uOpen;
in vec2 vUV;
out vec4 color;
void main(){
    vec2 uv=gl_FragCoord.xy*uInvRes;
    vec2 border=min(vUV,1.-vUV);
    float edge=min(border.x,border.y*1.25);
    float band=.5+.5*sin(37.*vUV.y+uTime*1.34+sin(19.*vUV.x));
    vec2 wisp=vec2(sin(57.*vUV.y+uTime*2.),cos(vUV.x*26.+1.38*uTime));
    vec3 light=vec3(.586,.319,.949);
    vec3 c=vec3(.077,.056,.119);
    if(uOpen>0.){
        float offset=.00108+.012*exp(-edge*25.);
        c=texture(uBeyond,uv+wisp*offset).rgb;
        c=mix(c,c*vec3(.988,.826,1.12)+vec3(.038,.011,.063),.86);
    }
    float veil=(.52+.48*sin(uTime*1.53+vUV.y*20.3+vUV.x*9.))*exp(-edge*18.);
    float crease=exp(-edge*76.);
    c+=light*(.52*veil+1.26*crease+.018*band);
    color=vec4(c,1.);
}
