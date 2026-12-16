#pragma once
// Uncut proxies for the close walkable area. Basilica meshes are built once
// per landing in basilica.js. Units, arc radii and floor datum agree in both.
struct IvoryTower {
    int floor;
    // Keep the bridge at human scale. In the sanctuary one plan unit is
    // sqrt(20) metres on both axes, matching Basilica.interior.
    static constexpr float span=4.472135955f;
    void box(V o,V size,float yaw=0)const{
        if(floor){o=o*span;size=size*span;}
        append({o,float(PAVEMENT),size*.5f,1,axis(Y,yaw)});
    }
    void drum(V center,float r,float h)const{
        // Diametric strips inscribed in the circle, plus a solid core.
        const int count=r>4?16:6;
        for(int i=0;i<count;i++){
            float a=PI/(count*2);
            box(center,{2*r*sine(a),h,2*r*cosine(a)},i*PI/count);
        }
        box(center,{1.41f*r,h,1.41f*r});
    }
    void disc(float x,float z,float r)const{drum({x,-2,z},r,4);}
    void path(float x,float z,float w,float l,float yaw=0)const{box({x,-1.1f,z},{w,2.2f,l},yaw);}
    void post(float x,float z,float r,float h)const{
        drum({x,h*.5f,z},r,h);
        drum({x,r*.63f,z},1.31f*r,1.26f*r);
    }
    // The altar and inner colonnade are dimensioned in human-scale metres
    // after the plan enlargement. Match the seeded fallen bays in shrine().
    void shrine()const{
        constexpr float ends[]={0,-24,-24,-30,0,-19,-29,-21,-18};
        constexpr float entries[]={0,30,25,30,26,24,31,26,0};
        auto column=[this](float x,float z,float r,float h){
            drum({x/span,h/(2*span),z/span},r/span,h/span);
        };
        float exit=ends[floor]*span,altar=exit-8;
        column(0,altar,4,.91f);
        box({0,1.62f/span,altar/span},V{4.63f,1.43f,2.41f}*(1/span));
        for(int s:signs){
            for(int i=0;i<3;i++)column(s*(i==1?7.65f:6.2f),altar+4-i*4,1.02f,15);
            column(9.72f*s,altar+3,1.82f,11);
            if(floor==7)for(int i=0;i<3;i++)column(8.38f*s,(12-i*8)*span,1.08f,13);
        }
        if(floor!=1&&floor!=3&&floor!=5&&floor!=8)return;
        const float a=(floor==8?29:entries[floor]*span)+4,b=exit+9;
        const int count=hi(1,floori((a-b)/18+.5f));
        const bool ruined=hash(seed^u32(floor)*0x51da321bu)%10==6;
        for(int i=0;i<=count;i+=2)for(int s:signs){
            const bool fallen=ruined&&hash(u32(floor*197+i*13+s))%10<4;
            const float z=mix(a,b,float(i)/count);
            column(s*28,z,2.42f,fallen?5:44);
            if(!fallen)column(s*23.36f,z,1.14f,8.2f);
        }
    }
    void build()const{
        if(!floor){
            path(0,585,14,370);
            for(int s:signs){
                box({s*6.74f,.61f,585},{.51f,1.22f,370});
                for(int j=0;j<15;j++)post(s*6.68f,746-j*22.f,.73f,3.3f);
            }
            return;
        }
        switch(floor){
        case 1:
            disc(0,0,40);
            for(int s:signs)for(int j=0;j<5;j++)post(17.f*s,28.f-14*j,1.88f,33);
            break;
        case 2:
            for(int s:signs){
                disc(0,24.f*s,12);disc(19.f*s,0,10);
                for(int t:signs){
                    path(9.5f*s,12.f*t,6.4f,31,-.6696f*s*t);
                    post(26.f*s,4.f*t,1.25f,23);
                }
            }
            break;
        case 3:
            path(0,2,32,77);
            for(int s:signs)box({s*17.3f,15,0},{2.64f,34,76});
            break;
        case 4:disc(0,0,32);break;
        case 5:
            disc(0,0,39);
            for(int j=0;j<10;j++){
                float theta=(j+.5f)*TAU/10;
                post(29*sine(theta),29*cosine(theta),1.41f,17);
            }
            break;
        case 6:
            path(0,0,9,82);disc(0,0,12);
            for(int s:signs){disc(0,s*27.f,11);path(s*10.f,0,7,12,PI*.5f);disc(s*18.f,0,8);}
            break;
        case 7:
            disc(0,26,8);disc(0,-21,13);
            for(int j=0;j<3;j++)disc(0,12-j*8.f,2.59f);
            break;
        case 8:disc(0,0,33);break;
        }
        shrine();
        const float r=54;
        for(int j=0;j<20;j++){
            const float theta=(j+.5f)*TAU/20;
            post(r*sine(theta),r*cosine(theta),1.67f,34);
        }
    }
};
