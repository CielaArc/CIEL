// 衔尾廊 · two pendulums measure the same instant. The only complete road
// between them has one side. All matrices here also enter the cutting BVH.
void circuit(){
    reset();
    const bool near=lod==0;
    const int sides=near?24:lod==1?14:8;
    // The terminal. A sloping series of paired iron arches frames the slit
    // between the pendulums from the very first step on the jetty.
    box({0,-1.48f,129},{9.66f,2.86f,22.4f},BASALT);
    box({0,-.124f,129},{9.57f,.248f,22.4f},STEEL);
    box({0,-1.77f,114},{21.3f,3.41f,15.8f},STONE);
    box({0,-.21f,114},{21.23f,.42f,15.74f},ROAD);
    box({0,.054f,116},{4.9f,.108f,5.36f},HULL);
    if(lod<2){
        const Q flat=axis(X,PI*.5f);
        ring({0,.13f,116},2.27f,.081f,.054f,GOLD,32,.97f,0,flat);
        ring({0,.139f,116},1.94f,.157f,.071f,inverted?EMBER:IVORY,32,.46f,0,flat);
        ring({0,.12f,116},1.54f,.053f,.04f,GOLD,4,.97f,0,flat);
        for(int s:signs){
            box({s*3.86f,.027f,128},{.154f,.052f,22.26f},GOLD,.86f);
            for(int l=0;l<5;l++){
                const float x=s*(4.72f+.26f*l), y=4.6f+l*2.53f,z=138.f-l*6.42f;
                const V top{x*.71f,y,z-1.34f};
                box({x,.69f,z},{1.13f,1.83f,1.59f},BASALT);
                beam({x,.6f,z},top,.71f,STEEL,.53f);
                beam({x,1.17f,z+.68f},top,.236f,RUST);
                beam(top,top+V{-x*.72f,y*.24f,-.47f},.35f,IRON);
                box(top,{.83f,.34f,.62f},GOLD);
                box({x*.22f,y*1.157f,z-1.71f},{.143f,.59f,.14f},inverted?EMBER:IVORY);
                if(l<4)chain(top,top+V{s*.185f,2.53f,-6.42f},1.67f,.084f,8);
                if(near){
                    box({x,.86f,z},{1.165f,.093f,1.61f},HULL);
                    for(int m=0;m<3;m++)
                        box({x-s*.589f,.54f,z-.29f+m*.29f},{.026f,.45f,.045f},GOLD);
                }
            }
            for(int l=0;l<14;l++){
                box({s*3.44f,.014f,138.15f-l*1.38f},{l%4?.34f:.75f,.033f,.09f},PALE);
                if(near)box({s*4.48f,.055f,138.15f-l*1.38f},{.14f,.11f,.21f},IRON);
            }
        }
        ring({0,10.84f,107.3f},8.1f,.36f,.72f,HULL,sides);
        ring({0,10.84f,107.3f},7.45f,.11f,.54f,GOLD,sides,.7f);
        for(int s:signs){
            box({s*7.96f,5.49f,107.31f},{1.37f,11.8f,1.52f},BASALT);
            box({s*7.96f,10.77f,107.31f},{1.45f,.48f,1.58f},RUST);
            beam({s*7.96f,12.f,107.36f},{s*7.96f,21.4f,107.36f},.14f);
            chain({s*7.96f,21.4f,107.36f},{s*12.6f,128,12},16,.13f);
        }
    }
    // Spear-thin paired towers. Each is readable from its own water plane,
    // but from the belt they frame the two broken faces of a single clock.
    for(int s:signs)for(int h:signs){
        const V toe{s*26.f,-8.f,h*26.f},heel{s*10.f,175,h*10.f},tip{s*2.83f,245,h*2.83f};
        beam(toe,heel,12.7f,BASALT,10.9f);
        beam(heel,tip,5.59f,STEEL,5.38f);
        if(lod>2)continue;
        beam({s*41.f,-4,h*41.f},{s*15.f,146,h*15.f},2.43f,HULL);
        beam({s*15.f,146,h*15.f},heel,2.2f,RUST);
        for(int l=0;l<10;l++){
            const float t=(l+.5f)/10;
            const V p=toe+(heel-toe)*t;
            box(p,{15.1f,l%3?2.8f:6.f,15.1f},l%3?STONE:STEEL,.83f);
            if(lod>1)continue;
            box(p+Y*(l%3?1.5f:3.07f),{15.25f,.31f,15.25f},l%3?RUST:PALE);
            beam(p+V{6.67f*s,0,0},p+V{-1.5f*s,15.f,7.5f*h},.61f,IRON);
            beam(p+V{7.1f*s,0,7.1f*h},p+V{5.4f*s,16.71f,5.4f*h},.39f,GOLD);
            for(int n=0;n<5;n++){
                V d=p+V{s*(7.98f-n*3.79f),2.13f,h*7.53f};
                box(d,{1.f,.42f,.26f},n==2&&l%3==0?IVORY:LOUVER);
            }
        }
        if(lod==2)continue;
        beam(toe+V{13.f*s,0,12.f*h},tip,.23f,CABLE);
        chain({s*54.f,-2,h*54.f},heel,24,.24f,16);
        beam(heel+V{4.f*s,0,4.f*h},tip+V{4.f*s,9,4.f*h},.41f,HULL);
        beam(tip+V{4.f*s,9,4.f*h},tip+V{4.f*s,32,4.f*h},.115f,GOLD);
    }
    for(int l=0;l<4;l++){
        float y=17.5f+l*44.3f,r=44.7f-l*7.1f;
        Q f=axis(X,PI*.5f);
        ring({0,y,0},r,5.94f,6.8f,STONE,sides,1,PI*.125f,f);
        if(lod>1)continue;
        ring({0,y+3.68f,0},r,6.13f,.55f,HULL,sides,1,PI*.125f,f);
        ring({0,y-3.62f,0},r+2.78f,1.14f,.49f,RUST,sides,1,PI*.125f,f);
        for(int b=0;b<sides;b++){
            Q q=axis(Y,b*TAU/sides);
            V d=q.rot({r+3.13f,y,0});
            box(d,{1.57f,9.16f,1.82f},STEEL,.74f,q);
            if((b&3)==0)box(d+Y*4.77f,{1.4f,.53f,1.57f},IVORY,.95f,q);
            if(near)box(d+q.rot({.8f,0,0}),{.13f,7.1f,.58f},LOUVER,1,q);
        }
    }
    box({0,209,0},{6,80,6},BASALT);
    beam({0,240,0},{0,282,0},2.28f,HULL);
    box({0,278,0},{3.7f,1.21f,3.7f},GOLD);
    box({0,286,0},{.358f,12,.358f},inverted?EMBER:IVORY);
    if(inverted)return;
    const V hub={0,300,0};
    const Q face=axis(Y,PI*.30f);
    ring(hub,37.47f,1.4f,2.31f,HULL,sides*2,1,0,face);
    ring(hub,34.12f,.25f,.78f,GOLD,sides*2,.976f,0,face);
    if(lod<2){
        for(int n=0;n<60;n++){
            Q q=face*axis(Z,n*TAU/60);
            const bool longHand=n%5==0;
            box(hub+q.rot({0,longHand?31.82f:33.35f,0}),{longHand?.67f:.28f,longHand?5.69f:1.65f,.61f},longHand?PALE:STEEL,1,q);
            if(longHand){
                V gem=hub+q.rot({0,37.64f,0});
                box(gem,{2.27f,2.27f,2.58f},GOLD,1,q*axis(Z,PI*.25f));
                box(gem,{1.17f,1.17f,2.66f},n==0?EMBER:IVORY,1,q*axis(Z,PI*.25f));
            }
        }
        ring(hub,4.21f,.57f,.59f,STEEL,24,1,0,face);
        ring(hub,2.54f,.23f,.56f,IVORY,24,1,0,face);
        for(int s:signs){
            beam(hub+face.rot({s*3.52f,s*2.46f,0}),hub+face.rot({s*23.46f,s*16.94f,0}),.43f,GOLD,.9f);
            beam(hub+face.rot({0,s*4.23f,0}),hub+V{0,s*16.f,0},.14f,STEEL);
        }
    }
    // The deck orientation is Q(y, t) Q(z, t/2). The seam at t = 2pi
    // exchanges port and starboard. Both faces carry their own trim and altar.
    const int count=lod>=2?48:144;
    const float step=TAU/count, chord=144*sine(.5f*step);
    for(int n=0;n<count;n++){
        const float t=(n+.5f)*step;
        const Q q=axis(Y,t)*axis(Z,t*.5f);
        const V c=hub+axis(Y,t).rot({72.f,0,0});
        auto slat=[&](V a,V d,int m,float e=1.f){box(c+q.rot(a),d,m,e,q);};
        const u32 wear=hash(n*19^key);
        slat(O,{10.82f,.84f,chord*1.094f},n%7==1?HULL:STEEL,.74f+(wear%203)*.001f);
        if(lod>=2)continue;
        for(int s:signs){
            const V edge={s*5.41f,0,0};
            const float limit=chord*(1.f+.076f*s*cosine(.5f*t));
            slat(edge,{.51f,1.61f,limit+.14f},(n+7*s)%13==0?RUST:BASALT);
            for(int h:signs){
                slat({s*5.4f,h*.8f,0},{.86f,.162f,limit+.096f},HULL);
                slat({s*3.61f,h*.443f,0},{.163f,.058f,chord*(1.f+.051f*s*cosine(.5f*t))+.04f},RUST);
                if(!near)continue;
                slat({s*3.87f,h*.45f,0},{.043f,.08f,chord*.96f},STEEL);
                slat({s*4.89f,.488f*h,0},{.43f,.139f,limit-.09f},LOUVER);
                slat({s*2.78f,h*.443f,0},{.126f,.059f,n%6?1.63f:2.85f},n%6?GOLD:PALE,.83f);
                slat({s*5.4f,h*.89f,0},{.44f,.068f,.327f},(n%6==0)?IVORY:RUST);
            }
            if(near){
                slat({0,.426f*s,1.28f},{5.87f,.054f,.105f},IRON);
                slat({0,.434f*s,0},{.078f,.05f,2.13f},GOLD,.77f);
                if(n%3==0)slat({0,.442f*s,0},{.55f,.072f,.112f},PALE);
            }
        }
        if(n%6==0){
            // Blunt whale ribs grow out of the rail. Many stop abruptly at
            // their old fracture line. The inner 9 metres stay clear.
            for(int s:signs)for(int h:signs){
                auto rib=[&](V a,V b,float w,int m){beam(c+q.rot(a),c+q.rot(b),w,m,.6f*w);};
                const bool broken=hash(wear+51*s+17*h)%8==1;
                const float height=(n%18==0?9.8f:6.5f)+(wear%17)*.063f;
                const V heel{s*5.58f,h*.41f,0}, knee{s*6.18f,h*3.18f,.11f}, shoulder{s*4.66f,h*5.81f,.24f}, cusp{s*.21f,h*height,-1.14f};
                rib(heel,knee,.815f,HULL);
                slat(knee,{1.01f,.67f,.94f},RUST);
                if(broken){rib(knee,knee+V{.17f*s,h*1.18f,.36f},.14f,IRON);continue;}
                rib(knee,shoulder,.65f,STEEL);
                rib(shoulder,cusp,.493f,STEEL);
                slat(cusp,{.59f,.76f,.61f},GOLD);
                if(!near)continue;
                rib({s*5.31f,h*.76f,0},{s*5.31f,h*4.78f,.26f},.116f,GOLD);
                rib(knee,cusp+Y*(h*1.07f),.146f,IRON);
                rib(shoulder,shoulder+V{s*1.24f,h*2.14f,0},.147f,STEEL);
                slat({s*5.198f,h*1.83f,0},{.18f,1.05f,.17f},(n%18==0)?EMBER:IVORY);
                if(n%18==0)slat({s*.3f,h*(height-.78f),-1.17f},{.19f,.87f,.21f},IVORY);
            }
        }
    }
    if(lod>1)return;
    for(int n=0;n<2;n++){
        const float t=n*PI;
        const Q basis=axis(Y,t)*axis(Z,t*.5f);
        const V mark=hub+axis(Y,t).rot({72,0,0});
        for(int s:signs){
            const Q horizontal=basis*axis(X,PI*.5f);
            const V under=mark+basis.rot({0,s*.533f,0});
            ring(under,2.41f,.119f,.103f,GOLD,32,1,0,horizontal);
            ring(under,2.17f,.17f,.104f,s>0?IVORY:EMBER,32,.47f,0,horizontal);
            ring(under,1.68f,.068f,.102f,GOLD,n?3:4,.98f,PI*.25f,horizontal);
            for(int m:signs){
                const V p=mark+basis.rot({m*4.91f,s*1.8f,0});
                box(p,{.54f,2.81f,.41f},STEEL,1,basis);
                box(p+basis.rot({0,s*1.465f,0}),{.43f,.42f,.4f},s>0?IVORY:EMBER,1,basis);
            }
        }
    }
}
