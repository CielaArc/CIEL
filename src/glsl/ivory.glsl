// A carved edge goes from satin to polished without changing its pigment.
// The two sets of shallow intersecting lines are visible on the end grain.
uniform sampler2D uIvory;
float hairline(float x,float w,float dx){
    return (1.-smoothstep(w-.5*dx,w+.5*dx,abs(x)))*min(1.,w*2./max(.0001,dx));
}
vec3 ivoryGrain(vec3 p,vec3 n,float d){
    vec3 weights=pow(abs(n),vec3(4.));
    weights/=max(.00001,dot(weights,vec3(1.)));
    vec3 a=texture(uIvory,p.zy*vec2(.146,.063)).rgb;
    vec3 b=texture(uIvory,p.xz*.116).rgb;
    vec3 c=texture(uIvory,p.xy*vec2(.146,.063)).rgb;
    vec3 tooth=a*weights.x+b*weights.y+c*weights.z;
    // Uninterrupted grain around a curved moulding. A hard choice of axis
    // would leave a visible join on every diagonal of the turned stone.
    vec2 longitudinal=vec2(p.x*.81+p.z*.58,p.y-.19*p.z+.04*p.x);
    vec2 xy=mix(longitudinal,p.xz,smoothstep(.36,.87,abs(n.y)));
    vec2 warp=vec2(.076*tooth.r+.031*tooth.b,.046*tooth.b+.023*tooth.r);
    vec3 fibre=texture(uIvory,(xy+warp)*vec2(.67,.281)).rgb;
    vec2 bend=xy+warp+vec2(.019*fibre.r,.008*fibre.b);
    vec2 wave=vec2(bend.x*117.+bend.y*48.,bend.y*81.-bend.x*112.);
    vec2 fade=1.-smoothstep(vec2(.6),vec2(3.),fwidth(wave));
    float crosshatch=dot(fade,cos(wave))*.5*weights.y;
    float milk=tooth.r-.5+fibre.r*.31-.155;
    float growth=tooth.b-.5+.36*(fibre.b-.5);
    float thin=1.-smoothstep(4.,26.,d);
    float stria=texture(uIvory,bend*vec2(.086,.161)).b-.5;
    // The milky, translucent growth layers are visible at arm's length.
    // Keep the pores out of the silhouette when the tower fills the sky.
    float t=48.*bend.x+5.2*bend.y+4.1*sin(1.94*xy.y+.37*xy.x)+2.27*tooth.b;
    float lines=(sin(t)+.41*cos(3.*t+4.81*tooth.r))*(1.-smoothstep(.33,1.43,fwidth(t)));
    float vein=thin*((.012+.01*tooth.r)*lines+.041*(fibre.b-.5)-.038*fibre.g+.008*crosshatch);
    float relief=.105*milk+.112*growth+.093*stria-.046*tooth.g+vein;
    return vec3(relief,.0024*growth+.006*vein+.001*stria,.165*milk+.113*growth+vein);
}
float intaglio(vec3 p){
    vec2 st=p.xz;
    vec2 fw=max(fwidth(st),vec2(.00001));
    float pixel=max(fw.x,fw.y);
    vec2 tile=vec2(2.64,3.24);
    vec2 off=abs(fract(st/tile+.5)-.5)*tile;
    float L=min(off.x,off.y);
    float joint=max(hairline(off.x,.009,fw.x),hairline(off.y,.01,fw.y));
    float pin=hairline(abs(off.x-.25)+abs(off.y-.25)-.139,.013,pixel);
    float trim=hairline(L-.095,.008,pixel)+hairline(L-.129,.0045,pixel);
    float incise=.29*joint+.09*pin+.12*trim;
    bool bridge=uTower<1.5;
    vec2 q=st-vec2(0.,bridge?(st.y<585.?487.:684.):0.);
    float r=length(q);
    float angle=atan(q.y,q.x);
    if(bridge){
        float x=abs(st.x);
        incise+=.18*hairline(x-4.7,.048,fw.x)+.12*hairline(x-5.4,.036,fw.x);
        float leaf=length(vec2((x-5.05)*1.81,fract(st.y*.86)-.5));
        incise+=.31*hairline(leaf-.476,.031,pixel*1.5)*smoothstep(4.5,4.9,x);
    }
    float outer=bridge?6.1:12.;
    float band=hairline(r-outer,.031,pixel)+hairline(r-outer*.949,.017,pixel);
    float petals=hairline(r-outer*(.573+.34*cos(angle*8.)),.033,pixel*3.);
    return (incise*(.84+.16*smoothstep(outer-1.,outer,r))+.25*band+.18*petals)*(1.-smoothstep(.1,.46,pixel));
}
