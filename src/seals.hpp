// Side chapels. Local +Z looks east, onto the bridge. The door has no special
// code path. Players may enter through any hole cut into the walls or roof.
void sealedHouse(int type){
    reset(PI*.5f,{-19,0,56});
    constexpr int hues[6]={EMBER,IVORY,MINT,GLASS,HALO,GLOW};
    const int ink=hues[type];
    box({0,-1.07f,0},{14,2.14f,14},ROAD);
    box({0,-.98f,11.42f},{6.82f,1.95f,9.95f},ROAD);
    box({0,-3.27f,0},{11.45f,2.3f,12},BASALT);
    box({0,11.27f,0},{14.7f,2.54f,14.5f},STONE);
    box({0,5,-6.34f},{14,10,1.32f},STONE);
    box({0,3.4f,6.48f},{7.32f,6.8f,1.07f},PALE);
    box({0,8.4f,6.3f},{8,3.2f,1.39f},BASALT);
    for(int s:signs){
        box({6.18f*s,5,0},{1.64f,10,12.6f},STONE);
        box({s*5.32f,5,6.4f},{3.37f,10,1.42f},STONE);
        box({s*5.52f,-7,0},{1.58f,16,3.1f},BASALT);
    }
    if(lod>1)return;
    // A broken orbit and inlaid hairline point to the soft centre of the panel.
    V disk={0,2.31f,7.054f};
    ring(disk,1.54f,.104f,.067f,IRON,28,.983f);
    ring(disk+Z*.027f,1.45f,.035f,.042f,GOLD,28,.76f,.072f);
    ring(disk,1.04f,.057f,.092f,GOLD,24,.92f);
    Q q=axis(Z,.785398f);
    box(disk,{1.124f,1.124f,.094f},BASALT,1,q);
    box(disk+Z*.069f,{.92f,.92f,.08f},GOLD,1,q);
    box(disk+Z*.117f,{.79f,.79f,.053f},OBSIDIAN,1,q);
    box(disk+Z*.155f,{.322f,.322f,.079f},ink,1,q);
    for(int s:signs){
        box({s*4.11f,5.67f,7.34f},{.91f,13.68f,1.26f},BASALT);
        box({s*4.11f,5.01f,7.991f},{.094f,8.4f,.111f},GOLD);
        box({s*3.69f,4.22f,7.6f},{.1f,8.6f,.19f},GOLD);
        box({s*3.69f,4.22f,7.709f},{.091f,1.02f,.081f},IVORY);
        box({s*6.f,4.82f,7.236f},{1.56f,8.16f,.22f},LOUVER);
        beam({s*2.92f,-1.8f,16.1f},{s*2.92f,-7.9f,5.3f},.93f,STONE,1.1f);
        box({s*3.26f,.26f,10.61f},{.32f,.64f,7.33f},BASALT);
        box({s*3.26f,.62f,10.61f},{.38f,.081f,7.33f},GOLD);
        lamp({s*3.25f,.38f,13.96f},1.29f);
        for(int n=0;n<3;n++){
            float z=-3.84f+n*3.72f;
            box({s*4.91f,5,z},{.86f,10,1.01f},BASALT);
            box({s*4.45f,4.9f,z},{.097f,7.66f,.115f},ink);
            box({s*4.9f,.48f,z},{1.54f,.96f,1.55f},STONE);
            beam({s*5.05f,5.62f,z},{s*1.22f,10.15f,z},.52f,STONE,.71f);
            box({s*3.44f,2.1f+n*.63f,-5.52f},{.55f,6.f+n,.62f},GOLD);
        }
    }
    box({0,7.23f,7.21f},{8.12f,.44f,.49f},GOLD);
    box({0,9.51f,7.01f},{11.4f,.82f,1.22f},STONE);
    for(int i=-4;i<=4;i++){
        float h=1.51f+float((4-(i<0?-i:i)))*.87f;
        box({i*1.03f,11.43f+h*.5f,5.9f},{.76f,h,1.59f},BASALT);
        box({i*1.03f,11.54f+h*.5f,6.735f},{.082f,h,.19f},GOLD);
    }
    for(int n=0;n<3;n++){
        ring({0,.055f+n*.064f,-2.32f},2.33f-n*.26f,.17f,.117f,n==1?ink:GOLD,24,.91f,0,axis(X,PI*.5f));
        ring({0,7.7f+n*.5f,-2.32f},2.35f+n*.29f,.18f,.25f,n==0?ink:IRON,24,.9f,0,axis(X,PI*.5f));
    }
    box({0,.243f,-2.32f},{2.05f,.483f,2.05f},BASALT,1,axis(Y,.785398f));
    box({0,.517f,-2.32f},{1.83f,.073f,1.83f},GOLD,1,axis(Y,.785398f));
    if(lod)return;
    // Suspended city of houses lining the ceiling, with a different street plan
    // in each vault. A rosace identifying its former occupant is set in the rear.
    Rand r{hash(key+2371)};
    for(int z=0;z<7;z++)for(int x=-3;x<=3;x++){
        float h=r.range(.41f,3.31f);
        if(z<4&&x>-2&&x<2)h*=.4f;
        V p={x*1.21f,10.f-h*.5f,4.3f-z*1.41f};
        box(p,{.61f,h,.74f},x%2?STONE:BASALT);
        box(p-Y*(h*.52f),{.43f,.15f,.48f},GOLD);
        if(r.i(4)==0)box(p-Y*(h*.57f),{.14f,.2f,.14f},ink);
    }
    gnomon(disk+Z*.058f,1.56f,48,GOLD,.021f,.44f,.102f);
    lozenge(disk+Y*1.27f+Z*.031f,2.22f,3.08f,.044f,IRON);
    lozenge(disk+Y*1.27f+Z*.034f,2.41f,3.18f,.021f,GOLD);
    box(disk+Y*3.03f+Z*.049f,{.048f,2.46f,.049f},GOLD);
    for(int s:signs){
        V inset={s*2.87f,3.42f,7.064f};
        box(inset,{.064f,5.71f,.068f},IRON);
        lozenge(inset+Y*1.62f,.28f,.91f,.041f,GOLD);
    }
    V core={0,4.77f,-5.36f};
    ring(core-Z*.18f,3.48f,.25f,.37f,BASALT,48);
    ring(core+Z*.026f,3.56f,.069f,.067f,GOLD,48);
    ring(core,1.52f,.16f,.16f,GOLD,36);
    ring(core-Z*.18f,1.88f,.27f,.37f,BASALT,36);
    gnomon(core+Z*.05f,3.54f,60,GOLD,.038f,.59f,.19f);
    for(int n=0;n<5+type;n++){
        float a=TAU*n/(5.f+type);Q spin=axis(Z,a);
        V tip=core+spin.rot(Y*3.42f);
        V root=core+spin.rot(Y*.61f);
        for(int side:signs){
            V wing=core+spin.rot(V{side*.58f,1.86f,0});
            beam(wing,tip,.108f,GOLD,.18f);
            beam(wing,root,.095f,SLATE,.14f);
        }
        box(core+spin.rot(Y*1.87f),{.14f,2.49f,.25f},GOLD,1,spin);
        box(core+spin.rot(Y*2.17f)+Z*.14f,{.048f,1.61f,.064f},ink,1,spin);
        box(tip,{.28f,.28f,.24f},PALE,1,spin*axis(Z,PI*.25f));
    }
    for(int side:signs){
        V prev=disk;
        for(int n=0;n<9;n++){
            V next={side*(n+1)*.376f,2.28f+r.range(-.37f,.37f)+n*.124f,disk.z+.023f};
            beam(prev,next,.048f,OBSIDIAN,.052f);
            beam(prev+Y*.039f,next+Y*.039f,.021f,ink,.031f);
            prev=next;
        }
    }
}
