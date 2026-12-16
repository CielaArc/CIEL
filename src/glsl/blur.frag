in vec2 vUv;
out vec4 color;
uniform vec2 uStep;
uniform sampler2D uScene;
void main(){
    vec2 a=uStep*1.384615,b=uStep*3.230769;
    vec3 s=texture(uScene,vUv).rgb*.227027;
    s+=(texture(uScene,vUv-a).rgb+texture(uScene,vUv+a).rgb)*.316216;
    s+=(texture(uScene,vUv-b).rgb+texture(uScene,vUv+b).rgb)*.07027;
    color=vec4(s,1.);
}
