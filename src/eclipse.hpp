// The first meridian. All the fine brasswork, as well as the stone drums,
// belongs to the same solid model that receives impacts and casts shadows.
void lozenge(V p,float x,float y,float w,int material){
    for(int s:signs){
        beam(p+Y*y,p+X*(s*x),w,material);
        beam(p-Y*y,p+X*(s*x),w,material);
    }
}
void gnomon(V p,float radius,int n,int material,float thickness,float major,float minor){
    for(int t=0;t<n;t++){
        Q rot=axis(Z,TAU*t/n);
        float h=t%6==0?major:t%3==0?.42f*major:minor;
        box(p+rot.rot(Y*(radius+.5f*h)),{t%6?thickness:thickness*2.f,h,thickness},material,1,rot);
    }
}
// The near piers mark the ledge, with the same split almond seen in the sky.
void thresholdPier(int side){
    float x=side*8.62f;
    V foot={x,0,41};
    box(foot-Y*6.5f,{3.72f,36,3.5f},STONE,1.08f);
    box(foot-Y*1.09f,{4.71f,2.21f,4.18f},BASALT);
    box(foot+Y*6.1f+Z*1.92f,{2.03f,10.76f,.45f},BASALT);
    box(foot+Y*5.3f+Z*2.19f,{1.78f,10.24f,.16f},RELIEF,.87f);
    for(int s:signs){
        box(foot+V{s*1.434f,6.17f,1.68f},{.68f,12.43f,1.11f},SLATE);
        box(foot+V{s*.917f,5.3f,2.28f},{.043f,10.05f,.056f},GOLD);
    }
    V p=foot+V{0,6.61f,2.3f};
    box(p-Y*1.15f,{.076f,9.6f,.093f},GOLD);
    box(p-Y*2.18f,{.042f,4.05f,.038f},IVORY);
    lozenge(p,.71f,2.21f,.069f,GOLD);
    if(!lod){
        ring(p,.536f,.052f,.067f,GOLD,20);
        lozenge(p,.32f,.78f,.048f,PALE);
        for(int n=-1;n<=1;n++)box(p+V{n*.12f,-4.44f,0},{.041f,.36f,.09f},GOLD);
    }
    box(p+Z*.053f,{.164f,.164f,.092f},IVORY,1,axis(Z,PI*.25f));
    chain({x,11.33f,41},{side*16.2f,24.3f,13},5.32f,.066f);
    chain({x,11.33f,41},{side*11.5f,12.1f,66},3.61f,.045f);
}
void wheel(){
    reset();
    const V p{0,33,-8};
    for(int s:signs){
        // Endlessly layered abutments, separated by sky. The passage below
        // the axis stays open in both directions.
        box({s*37.8f,28,-10},{12.3f,201,16.6f},STONE,.91f);
        box({s*33.8f,28,-1.14f},{4.07f,154,1.42f},BASALT);
        box({s*32.35f,56,-3.62f},{4.9f,79,4.54f},SLATE,1.12f);
        box({s*34.61f,56,-1.31f},{.52f,79,.42f},LOUVER);
        box({s*39.75f,81,.55f},{3.84f,160,6.32f},STONE,1.07f);
        box({s*29.5f,48,-14.26f},{3.2f,133,3.89f},PALE,.86f);
        box({s*42.5f,80,-18},{22.14f,9.26f,12.2f},STONE);
        box({s*36.6f,7.8f,-5.82f},{13.62f,4.5f,8.11f},BASALT);
        box({s*29.f,32,-8},{7.2f,13.4f,7.34f},BASALT);
        box({s*29.13f,32,-4.16f},{4.92f,12.21f,.73f},IRON);
        box({s*29.13f,32,-3.67f},{2.73f,10.47f,.36f},SLATE);
        beam({s*34.f,31,-8},{s*14.f,2,-8},3.64f,STONE,4.95f);
        box({s*23.3f,1.4f,-8},{16.6f,3.24f,9},BASALT);
        box({s*16.f,-24,13},{4.1f,98,5.42f},STONE,1.04f);
        box({s*16.f,13.1f,15.78f},{2.2f,23.81f,.64f},BASALT);
        box({s*16.f,13.46f,16.11f},{.106f,18.1f,.15f},GOLD);
        box({s*16.f,22.8f,16.16f},{.24f,1.39f,.17f},IVORY);
        // Return galleries along each flank, far enough apart to keep the
        // sightline onto the summit clear at the end of the tether flight.
        box({s*27.6f,22.97f,13},{25.1f,2.4f,5.84f},STONE);
        box({s*27.76f,21.41f,13},{24.4f,.96f,3.7f},BASALT);
        box({s*31.5f,44.65f,18.6f},{18.1f,3.13f,6.66f},STONE);
        box({s*28.9f,43,18.6f},{11.67f,.45f,5.67f},IRON);
        box({s*34.f,44.64f,8.63f},{5.74f,3.17f,16.7f},STONE);
        box({s*28.73f,72,20.11f},{5.14f,55.7f,3.27f},STONE);
        box({s*28.73f,72,21.88f},{1.85f,54.38f,.38f},LOUVER);
        box({s*28.73f,65.14f,22.18f},{.215f,35.4f,.27f},GOLD);
        box({s*36.64f,110,16.3f},{12.84f,140,6.3f},SLATE);
        box({s*34.16f,96,10.44f},{15.21f,8.23f,23.61f},STONE);
        for(int n=0;n<4;n++){
            float h=89.3f-n*5.38f;
            chain({s*(32.2f+n*.8f),h,-4.24f+n*.18f},
                  {s*(7.6f+n*3.6f),58.48f-n*1.56f,-5.31f},8.2f+n*1.8f,.163f);
        }
        chain({s*34.f,68,-1.f},{s*16.f,24,13},15,.19f);
        chain({s*34.f,62,-1.f},{s*16.f,24,13},18,.106f);
        if(!lod){
            for(int n=0;n<5;n++){
                float x=s*(35.58f+n*.47f);
                box({x,44,-.81f},{.23f,143,2.39f},n==2?GOLD:SLATE);
            }
            for(int n=0;n<8;n++){
                float y=23.f+n*9.f;
                box({s*31.39f,y,-.83f},{2.48f,2.76f,1.27f},BASALT);
                box({s*31.39f,y,-.14f},{1.66f,1.42f,.18f},LOUVER);
            }
            for(int n=0;n<6;n++){
                float x=s*(17.9f+3.8f*n);
                box({x,24.7f,15.69f},{.18f,1.05f,.19f},IRON);
            }
            box({s*27.4f,25.2f,15.69f},{19.37f,.12f,.124f},GOLD);
            chain({s*34.f,78,-1},{s*38.f,90,32},17,.22f);
        }
    }

    // Stone outer drum and a recessed, graduated bronze annulus.
    int slices=lod?48:96;
    ring(p,26.7f,4.86f,7.1f,STONE,slices,.992f);
    ring(p+Z*3.56f,26.46f,2.91f,.86f,BASALT,slices);
    ring(p+Z*4.06f,25.19f,.25f,.31f,GOLD,slices);
    ring(p,23.31f,2.41f,3.54f,OBSIDIAN,slices);
    ring(p+Z*1.84f,22.07f,.245f,.22f,HALO,slices);
    ring(p+Z*1.89f,23.74f,.44f,.38f,GOLD,slices);
    ring(p+Z*4.08f,27.78f,.36f,.34f,GOLD,slices);
    ring(p+Z*.11f,20.91f,.145f,.19f,IRON,slices);
    if(!lod){
        gnomon(p+Z*4.12f,25.48f,216,GOLD,.093f,1.82f,.51f);
        gnomon(p+Z*1.96f,22.32f,144,PALE,.071f,1.22f,.34f);
        ring(p-Z*3.58f,26.87f,.75f,.34f,GOLD,72);
    }
    for(int n=0;n<24;n++){
        Q q=axis(Z,TAU*n/24);
        bool pin=n%3==0;
        box(p+q.rot(Y*27.95f)+Z*.91f,{pin?2.11f:.74f,pin?5.83f:3.14f,7.49f},BASALT,.87f,q);
        box(p+q.rot(Y*27.95f)+Z*4.76f,{pin?.37f:.17f,pin?4.74f:2.21f,.25f},GOLD,1,q);
        if(pin)box(p+q.rot(Y*26.4f)+Z*4.99f,{.56f,.56f,.23f},PALE,1,q*axis(Z,PI*.25f));
        box(p+q.rot(Y*21.91f),{.14f,2.31f,.51f},IRON,.97f,q);
    }

    // Two halves of a black solar disk on a fine luminous meridian. Nested
    // needles and an open diamond leave the vertical sky visible through it.
    box(p+Y*15.52f,{.68f,23.45f,.68f},IRON);
    for(int s:signs){
        box(p+Y*(s*11.8f),{2.13f,11.74f,2.42f},BASALT,1,axis(Y,PI*.25f));
        box(p+Y*(s*16.66f),{.81f,6.41f,.81f},GOLD,1,axis(Y,PI*.25f));
        beam(p+Y*(s*20.32f),p+V{2.7f,5.34f*s,0},.36f,IRON);
        beam(p+Y*(s*20.32f),p+V{-2.7f,5.34f*s,0},.36f,IRON);
    }
    int steps=lod?16:36;
    constexpr float radius=7.01f;
    for(int n=0;n<steps;n++){
        float k=(n+.5f)/steps,w=root(1.f-k*k)*radius;
        for(int s:signs){
            float x=s*(radius*k+.24f);
            box(p+X*x,{radius/steps+.008f,2*w,2.46f},OBSIDIAN,.88f);
            box(p+V{x,0,1.22f},{radius/steps*.83f,2*w,.41f},IRON,.54f);
        }
    }
    ring(p+Z*1.4f,7.11f,.54f,.91f,IRON,slices);
    ring(p+Z*1.92f,7.04f,.16f,.28f,IVORY,slices);
    ring(p+Z*1.19f,9.64f,.24f,.48f,GOLD,slices);
    ring(p,11.34f,.17f,.31f,IRON,slices);
    gnomon(p+Z*1.23f,7.44f,72,IRON,.165f,6.24f,1.18f);
    lozenge(p+Z*1.62f,15.2f,20.52f,.27f,IRON);
    lozenge(p+Z*1.93f,4.26f,6.41f,.21f,GOLD);
    box(p+Z*2.11f,{.137f,32.32f,.21f},IVORY);
    for(int s:signs){
        box(p+V{s*8.06f,0,1.91f},{15.89f,.21f,.31f},GOLD);
        box(p+V{s*15.2f,0,1.91f},{1.51f,1.51f,.74f},IRON,1,axis(Z,PI*.25f));
        box(p+V{s*15.2f,0,2.35f},{.62f,.62f,.24f},IVORY,1,axis(Z,PI*.25f));
    }
    if(!lod){
        ring(p+Z*1.63f,5.44f,.094f,.19f,GOLD,64);
        gnomon(p+Z*1.63f,5.61f,72,GOLD,.07f,.88f,.29f);
    }
    ring(p+Z*2.18f,2.63f,.38f,.58f,GOLD,40);
    box(p+Z*2.31f,{2.76f,2.76f,.49f},OBSIDIAN,1,axis(Z,PI*.25f));
    box(p+Z*2.65f,{1.54f,1.54f,.39f},IVORY,1,axis(Z,PI*.25f));
}
