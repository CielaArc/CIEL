precision highp float;
precision highp int;
uniform vec3 uEye, uRight, uUp, uFront, uSun, uKey;
uniform vec2 uTan, uInvRes, uAir, uJitter;
uniform vec3 uZenith, uHorizon, uFog, uLight;
uniform float uTime, uFogScale;
uniform float uTower; // 0 outside, 1 at the foot, 2..9 on the eight landings
uniform float uSeason;
uniform int uQuality;
uniform float uCoast, uHalf, uGrove, uReflection, uVoid, uQuiet;
const float SEA=3456.,SKYSEA=4056.;
const float NEAR = .065, FAR = 2600.;
const float clipA = (FAR+NEAR)/(FAR-NEAR);
const float clipB = -2.*FAR*NEAR/(FAR-NEAR);
vec4 toClip(vec3 delta){
    float d=dot(delta,uFront);
    return vec4(vec2(dot(delta,uRight),dot(delta,uUp))/uTan+2.*d*uJitter,clipA*d+clipB,d);
}
vec3 direction(vec2 uv){
    vec2 p=(2.*(uv-uJitter)-1.)*uTan;
    return normalize(uFront+uRight*p.x+uUp*p.y);
}
float depthMeters(float depth){return clipB/(depth*2.-1.-clipA);}
float luma(vec3 c){return dot(c,vec3(.21,.68,.11));}
float sat(float x){return clamp(x,0.,1.);}
float rand2(vec2 co){return fract(52.9822*fract(dot(co,vec2(.06711056,.00583715))));}
// Near the plane of symmetry, the sky wraps around both oceans. Keep the
// exterior of a reflection in the atmospheric frame of the original eye.
float skyElevation(vec3 d){
    if(uCoast<.5)return d.y;
    float h=abs(uEye.y-.5*(SEA+SKYSEA));
    return mix(abs(d.y),d.y*uHalf,smoothstep(0.,153.,h));
}
vec3 skyTint(vec3 rd){
    float alt=skyElevation(rd);
    float horizon=pow(1.-sat(alt),2.05);
    float sunDot=max(0.,dot(rd,uSun));
    vec3 h=mix(uZenith,uHorizon,horizon);
    h=mix(h,uFog,smoothstep(-.02,.43,-alt));
    h+=uLight*(pow(sunDot,4.)*.092+pow(sunDot,21.)*.135)*(1.-uVoid);
    if(uCoast>.5)h=mix(h,mix(uHorizon,uZenith,smoothstep(.04,1.32,alt)),.46);
    return h;
}
