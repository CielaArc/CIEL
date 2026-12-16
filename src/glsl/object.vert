layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aN;
layout(location=2) in vec4 iCenter;
layout(location=3) in vec4 iExtent;
layout(location=4) in vec4 iRot;
uniform int uPass;
uniform vec3 uSC, uSR, uSU;
uniform vec2 uSS;
out vec3 vWorld;
out vec3 vLocal;
out vec3 vNormal;
out vec2 vFace;
out vec2 vExt;
out vec3 vShadow;
flat out vec3 vMat;
vec3 rot(vec4 q,vec3 x){
    return x+2.*cross(q.xyz,cross(q.xyz,x)+q.w*x);
}
void main(){
    // The length-two normals encode three pairs of opposing faces. Pick
    // the camera-facing side before projection. Also flip the second tangent
    // so winding, UVs, cut bits and the shadow silhouette remain identical.
    vec3 vertex=aPos;
    vec3 normal=aN;
    if(dot(aN,aN)>2.){
        vec3 axis=aN*.5;
        // The shadow camera stores back faces to limit self-shadow acne.
        vec3 toward=uPass==1?-uKey:uEye-iCenter.xyz;
        float side=dot(rot(iRot,axis),toward)<0.?-1.:1.;
        vertex*=vec3(1.)+(side-1.)*(axis+axis.yzx);
        normal=axis*side;
    }
    vec3 original=normal;
    vec3 p=vertex*iExtent.xyz;
    float tone=iExtent.w;
    if(tone<0.){
        // Dynamic props use the rounded cube's existing vertex grid. A negative
        // tone selects an ellipsoid, a Y drum or a taper (see models.js).
        int profile=int(-tone*.5);
        tone=-tone-2.*float(profile);
        if(profile==0){
            vec3 sphere=normalize(mix(aPos,aN,.45));
            p=sphere*iExtent.xyz;
            normal=normalize(sphere/iExtent.xyz);
        }else{
            vec2 spoke=mix(aPos.xz,aN.xz,.43);
            vec2 axis=spoke*inversesqrt(max(dot(spoke,spoke),1.e-8));
            float slope=profile==2?.38:0.;
            float y=sign(aPos.y)*(.47+.53*abs(aPos.y));
            float cap=abs(aN.y);
            float rim=1.-.20*cap*cap;
            p.xz=axis*rim*(1.-slope*(1.+y))*iExtent.xz;
            p.y=y*iExtent.y;
            vec2 flank=axis*sqrt(max(0.,1.-cap*cap));
            vec3 side=vec3(flank.x,aN.y+slope*length(flank),flank.y);
            normal=normalize(side/iExtent.xyz);
        }
    }
    int m=int(iCenter.w+.5);
    if(m==9){
        float t=1.-(aPos.y*.5+.5);
        p.z+=iExtent.x*t*(.14+.2*sin(uTime*1.6+iCenter.z+aPos.x*3.2));
        p.x+=iExtent.x*t*(.14*sin(iCenter.x+uTime*.8));
    }
    if(m==36||m==37){
        p.x*=.74+.25*aPos.y;
        normal=normalize(aN+vec3(aPos.x*.28,-aPos.y*.11,0.));
    }
    vec3 w=rot(iRot,p)+iCenter.xyz;
    if(m>=36&&m<=38)w.x+=.011*sin(.71*uTime+w.x*1.42+w.z*.61);
    if(m>=32&&m<=35||m==39){
        float breath=sin(uTime*.61+w.x*.073+w.z*.093)+.33*sin(uTime*1.53+w.x*.39);
        w.x+=breath*min(iExtent.y,.88)*.052*(m==33?1.-aPos.y:aPos.y+1.);
    }
    vec3 n=rot(iRot,normal);
    vWorld=w;
    vLocal=p;
    vNormal=n;
    vec3 face=abs(original);
    if(face.x>max(face.y,face.z)){vFace=vertex.zy;vExt=iExtent.zy;}
    else if(face.y>face.z){vFace=vertex.xz;vExt=iExtent.xz;}
    else {vFace=vertex.xy;vExt=iExtent.xy;}
    int flags=int(tone*.5);
    int faceId=face.x>.5?0:face.y>.5?2:4;
    faceId+=int(dot(original,vec3(1.))>0.);
    vMat=vec3(iCenter.w,tone-float(flags)*2.,float((flags>>faceId)&1));
    vec3 sv=w-uSC;
    vShadow=vec3(dot(sv,uSR),dot(sv,uSU),-dot(sv,uKey)*.31)*(.5*uSS.x)+.5;
    if(uPass==1)gl_Position=vec4(vShadow*2.-1.,1.);
    else if(uPass==2){
        gl_Position=vec4(w.x/uTan.x,w.y/uTan.y,-w.z*clipA+clipB,-w.z);
        gl_Position.z=gl_Position.z*.29-gl_Position.w*.71;
    }else gl_Position=toClip(w-uEye);
}
