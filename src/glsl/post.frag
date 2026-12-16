in vec2 vUv;
out vec4 color;
uniform sampler2D uScene,uDepth,uBloom,uMist,uNearLayer;
uniform bool uSeparate;
uniform float uPrint,uDissolve;
uniform vec2 uSunPos;
uniform float uHurt, uFade, uPulse, uGrain, uExposure;
float aoPair(vec2 stepUV,float d){
    // Paired slopes cancel on continuous planes. Reject distant depth breaks.
    float a=depthMeters(texture(uDepth,vUv+stepUV).x);
    float b=depthMeters(texture(uDepth,vUv-stepUV).x);
    float r=d*length(2.*stepUV*uTan);
    vec2 delta=(d-vec2(a,b))/max(.002,r);
    vec2 horizon=delta*inversesqrt(1.+delta*delta);
    horizon*=1.-smoothstep(vec2(3.),vec2(14.),abs(delta));
    return max(0.,horizon.x+horizon.y-.092);
}
vec3 aa(vec2 uv){
    vec3 c=texture(uScene,uv).rgb;
    // High quality already resolves world subpixels temporally.
    if(uQuality==2&&texture(uDepth,uv).r>.35)return c;
    vec3 nw=texture(uScene,uv+uInvRes*vec2(-.65,.65)).rgb;
    vec3 ne=texture(uScene,uv+uInvRes*.65).rgb;
    vec3 sw=texture(uScene,uv-uInvRes*.65).rgb;
    vec3 se=texture(uScene,uv+uInvRes*vec2(.65,-.65)).rgb;
    float a=luma(nw),b=luma(ne),e=luma(sw),d=luma(se),m=luma(c);
    float low=min(min(a,b),min(e,d)),high=max(max(a,b),max(e,d));
    if(max(high,m)-min(low,m)<.073)return c;
    vec2 dir=vec2(e+d-a-b,a+e-b-d);
    float reduce=max((a+b+e+d)*.024,.008);
    dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+reduce),vec2(-5.),vec2(5.))*uInvRes;
    vec3 inner=.5*(texture(uScene,uv+dir*.17).rgb+texture(uScene,uv-dir*.17).rgb);
    vec3 outer=.5*inner+.25*(texture(uScene,uv+dir*.5).rgb+texture(uScene,uv-dir*.5).rgb);
    float lum=luma(outer);
    return mix(c,(lum<low||lum>high)?inner:outer,.82);
}
void main(){
    vec2 uv=vUv;
    vec3 v=aa(uv);
    if(uDissolve>.003){
        vec2 shift=vec2(.018+.019*(uv.y-.5),.014)*uDissolve;
        vec3 twin=texture(uScene,mix(uv,1.-uv,.08*uDissolve)-shift).rgb;
        vec3 ghost=texture(uScene,uv+shift*vec2(1.94,1.)).rgb;
        v=mix(v,.48*twin+.52*ghost,.47*uDissolve);
        v=mix(v,vec3(luma(v))*vec3(.84,.96,1.1),.72*uDissolve);
    }
    float z=texture(uDepth,uv).r;
    float d=depthMeters(z);
    float occ=0.;
    if(uQuality>0&&z>.35&&d<185.){
        float r=clamp(.78/d/uTan.y,4.*uInvRes.y,.049);
        float a=rand2(floor(gl_FragCoord.xy))*.88;
        vec2 s=vec2(cos(a),sin(a)),b=vec2(-s.y,s.x);
        vec2 ratio=vec2(uInvRes.x/uInvRes.y,1.)*r;
        occ=aoPair(s*ratio*.27,d)+aoPair(b*ratio*.26,d);
        occ+=aoPair((s+b)*ratio*.55,d)+aoPair((s-b)*ratio*.52,d);
        if(uQuality==2){
            occ+=aoPair(s*ratio*1.51,d)+aoPair(b*ratio*1.68,d);
            occ*=.70;
        }
        occ*=.184*(1.-smoothstep(47.,169.,d));
    }
    v*=1.-min(.51,occ);
    vec3 bloom=texture(uBloom,uv).rgb;
    vec2 du=uv-uSunPos;
    vec3 rays=vec3(0.);
    if(uQuality!=0&&dot(du,du)<1.8){
        float seed=rand2(gl_FragCoord.yx)*.035;
        for(int i=0;i<8;i++)rays+=texture(uBloom,uv-du*(float(i)*.065+seed)).rgb;
        rays*=.010;
    }
    if(uQuality>0&&z>.35){
        vec3 rd=direction(uv);
        float r=d/max(.001,dot(rd,uFront));
        vec4 vapour=texture(uMist,uv);
        float match=1.-smoothstep(.017,.086,abs(vapour.a-.083*log2(1.+r)));
        float scatter=vapour.r-.38;
        float transition=1.-exp(-r*.022);
        float shaft=pow(sat(dot(uKey,rd)),6.);
        float intensity=transition*(.071+.213*shaft)*(.17+vapour.g)*scatter;
        intensity*=1.-.62*smoothstep(.68,.91,luma(v));
        v+=uLight*(intensity+.052*transition*(vapour.g-.59))*(.68+.32*match);
        if(uGrove>.001){
            float backlight=(1.-exp(-r*.064))*(1.-.68*smoothstep(.58,.97,luma(v)));
            v+=vec3(.803,.878,.887)*backlight*uGrove*
                (.021+(vapour.r*.216+.052*vapour.g)*(.38+.62*shaft))*(.55+.45*match);
        }
        v+=vapour.b*mix(uFog,vec3(.94,.985,1.),.57)*match*.54;
    }
    v+=(bloom*.196+rays*.67)*(1.-.48*smoothstep(.68,.96,luma(v)));
    if(uSeparate){
        vec4 hands=texture(uNearLayer,uv);
        float partial=fwidth(hands.a);
        if(hands.a>0.||partial>0.){
            // Premultiplied coverage from a transparent off-screen target.
            // A native 2x target resolves with one bilinear sample. At lower
            // ratios, integrate four taps around the resampled pixel centre.
            if(textureSize(uNearLayer,0).x<textureSize(uScene,0).x*2){
                vec2 a=uInvRes*vec2(.204,.204),b=vec2(-a.x,a.y);
                hands=.25*(texture(uNearLayer,uv+a)+texture(uNearLayer,uv-a)+
                           texture(uNearLayer,uv+b)+texture(uNearLayer,uv-b));
            }
            v=hands.rgb+v*(1.-hands.a);
        }
    }
    vec2 p=(uv-.5)*2.;
    float vig=dot(p,p);
    float lens=smoothstep(.13,2.,vig);
    v=(v-vec3(.36))*1.102+vec3(.374);
    v=mix(v,vec3(luma(v)),uTower>0.?.19:.177);
    v=max(vec3(0.),v)*uExposure;
    v=v*(1.-.333*lens)+vec3(.016,.024,.035);
    float br=luma(v);
    v=mix(v,vec3(br),(uTower>0.?.12:.37)*smoothstep(.61,1.,br));
    vec3 over=max(v-.786,0.);
    v=v-over+over/(1.+over*2.01);
    if(uCoast>.5){
        float shadow=1.-smoothstep(.167,.57,br);
        v+=uVoid*vec3(.009,.006,.004);
        v*=mix(vec3(.989,.985,.959),vec3(.798,.929,1.01),shadow);
        v+=vec3(.003,.012,.016)*shadow;
    }
    if(uPrint>.5){
        // Burin marks follow the long values of the moving relief. Separate,
        // finer cuts in the perpendicular direction deepen the shadow wells.
        float shade=smoothstep(.055,.932,br);
        vec2 q=gl_FragCoord.xy*min(1.05,uInvRes.y*1010.);
        float ripple=.72*sin(.032*q.x+.009*q.y)+.49*sin(q.x*.011);
        float noise=rand2(gl_FragCoord.yx);
        float cut=cos(1.996*(q.y+.31*q.x+ripple)+noise*.91);
        float crossCut=sin(1.51*(q.x-.31*q.y-.64*ripple)-noise*.89);
        float ink=shade+.168*(cut+.78*(.66-shade)*crossCut)*smoothstep(.03,.28,shade)*
            (1.-smoothstep(.7,1.,shade))+(noise-.5)*.086;
        ink=clamp(ink,0.,1.);
        vec3 wash=mix(vec3(.026,.048,.071),vec3(.901,.926,.926),ink);
        v=mix(v,wash,.79);
    }
    v+=uHurt*(.06+lens)*vec3(.84,-.06,-.04)+uPulse*vec3(.60,.79,.81)*(.22+lens);
    float grain=rand2(gl_FragCoord.xy+mod(uTime*57.,313.))-.5;
    v+=grain*uGrain;
    color=vec4(v*uFade,1.);
}
