layout(location=0) in vec3 aSkin;
layout(location=1) in vec3 aNormal;
uniform vec4 uTurn,uBody,uAction,uStretch,uImpact;
uniform vec3 uWest,uEast;
out vec3 vRest,vRay,vN;
out float vCrest;
vec3 twist(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
void main(){
    float t=uAction.w,fall=uAction.z;
    vec3 p=aSkin,n=aNormal;
    float side=abs(p.x);
    vec3 drag=p.x<0.?uWest:uEast;
    float bend=clamp((side-.265)/2.158,0.,1.);
    vec3 delta=drag*(sign(p.x)*6.*bend*(1.-bend)/2.158);
    n/=uStretch.xyz;
    n.x=(n.x*uStretch.x-dot(delta.yz,n.yz))/max(.31,uStretch.x+delta.x);
    n=normalize(n);
    vec3 x=p*uStretch.xyz+vec3(0.,uStretch.w,0.)+drag*bend*bend*(3.-2.*bend);
    vec3 a=vec3(2.16,-1.18,2.24),b=vec3(1.46,3.37,-.66),c=vec3(-3.62,2.91,2.19);
    float h=dot(p,a)+t*1.49;
    float i=dot(p,b)-t*1.01;
    float j=dot(p,c)-t*1.34;
    float pulse=1.+.71*uAction.x;
    x+=n*(.041*sin(h)+.03*sin(i)+.019*sin(j))*pulse;
    vec3 grad=(a*cos(h)*.041+b*cos(i)*.03+c*cos(j)*.019)*pulse;
    n=normalize(n-grad+dot(n,grad)*n);
    vCrest=0.;
    if(uImpact.w<1.){
        // A small indentation displaces a raised annulus. Use the radial
        // derivative of both profiles to bend the reflected light with it.
        vec3 offset=x-uImpact.xyz;
        float r=max(.001,length(offset)),age=uImpact.w;
        float dr=r-.264-1.85*age;
        float decay=(1.-age)*(1.-age);
        float ridge=exp(-dr*dr*22.)*decay;
        float dent=exp(-r*r*5.8-age*6.1);
        x+=n*(.055*ridge-.124*dent);
        vec3 slope=(1.4384*r*dent-2.42*dr*ridge)*offset/r;
        n=normalize(n-slope+dot(n,slope)*n);
        vCrest=ridge+.52*dent;
    }
    x.x+=.051*sin(t*2.57-2.31*p.y)*max(.0,-p.y-.36);
    float collapse=smoothstep(.012,1.,fall);
    x.xz*=1.+.64*collapse;
    x.y=mix(x.y,-1.58+.062*x.y,collapse);
    x.xz*=1.-smoothstep(.62,1.,fall);
    vRest=aSkin;
    vN=twist(uTurn,n);
    vRay=(uBody.xyz-uEye)+twist(uTurn,x)*uBody.w;
    gl_Position=toClip(vRay);
}
