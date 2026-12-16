in vec2 vUv;
out vec4 color;
uniform float uAquarium;
// A dark cyclorama with a cool, broad key for the rotatable specimens.
vec3 aquarium(vec2 p){
    vec2 q=p-vec2(.53,.477);
    q.x*=uTan.x/uTan.y;
    float g=texture(uVault,p*vec2(.33,.47)+.14).r;
    float glow=exp(-2.27*dot(q,q));
    float veil=smoothstep(-.4,.42,q.y);
    vec3 a=mix(vec3(.027,.042,.062),vec3(.112,.177,.232),glow*(.44+.62*veil));
    float panel=exp(-6.*pow(abs(q.x+.29-.45*q.y),1.64));
    a+=vec3(.091,.153,.216)*panel*veil*(.428+.72*g);
    float floorLight=exp(-2.91*abs(q.y+.256))*glow;
    a+=vec3(.023,.064,.09)*floorLight*(.467+g);
    return a;
}
void main(){
    if(uAquarium>.5)color=vec4(aquarium(vUv),1.);
    else color=vec4(skyRadiance(direction(vUv)),1.);
}
