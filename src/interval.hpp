// This chamber is seen through the back of the high wall. The things in
// it have the scale, orientation and wear of belongings in an ordinary home.
// Beyond the table, the households continue up to the light and into the sea.
void interval(){
    reset();
    float H=119.f+float((key>>8)%4)*13.f;
    for(int s:signs){
        box({s*21.34f,H*.5f-7,-83.5f},{1.32f,H+14,57},BASALT);
        box({s*2.04f,1.91f,-51.f},{1.04f,3.82f,8.02f},BASALT);
        box({s*1.582f,1.87f,-47.71f},{.27f,3.74f,.77f},STEEL);
    }
    box({0,H*.5f-7,-111.29f},{44,H+14,1.42f},SLATE);
    if(lod>=2)return;
    box({0,4.76f,-51.f},{3.23f,1.57f,8},SLATE);
    // One collapsed aerial connection above the external, windowless facade.
    for(int n=0;n<9;n++){
        int s=n%2?1:-1;
        float z=-60.f-5.61f*n;
        box({s*7.52f,H-1.5f,z},{27.23f,1.56f,.75f},STEEL);
        beam({s*19.5f,H-8,z},{s*5.04f,H-1.25f,z},.56f,RUST);
        if(n%3)box({s*14.69f,H-.34f,z},{11,1,5.51f},SLATE,.96f,axis(Z,s*.18f));
        if(!lod&&n%2)chain({18,H-3,z},{-19,H-4,z-4},9.7f,.132f);
    }
    // The walk is slightly wider than the plaster panel and never has a
    // raised threshold. Pilings disappear below the water surface.
    box({0,-.582f,-58.6f},{4.23f,1.164f,8.34f},SLATE,.98f);
    for(int s:signs){
        box({s*1.94f,-1.15f,-58.4f},{.298f,2.56f,8.8f},RUST);
        beam({s*1.95f,.023f,-58.86f},{s*1.95f,-3.9f,-62.2f},.32f,STEEL);
        box({s*7.948f,-.546f,-72.54f},{3.08f,1.04f,21},SLATE);
    }
    box({0,-.717f,-69.21f},{13.21f,1.434f,13.63f},BASALT,.924f);
    box({0,-.55f,-86.86f},{2.544f,1.094f,22},STEEL,.84f);
    box({0,-.587f,-103.2f},{41.38f,1.17f,13.55f},SLATE);
    for(int s:signs){
        box({s*15.94f,-.784f,-83.16f},{10.26f,1.57f,55.87f},BASALT);
        box({s*14.36f,-.47f,-69.5f},{9.84f,.926f,3.7f},STEEL);
        box({s*4.58f,-.64f,-81.4f},{7.5f,1.28f,2.12f},STEEL);
    }
    // A narrow neighbourhood with no lateral horizon. Sixteen floors up,
    // the furniture hangs from the undersides of these floors.
    Rand strata{hash(key^0x731DBu)};
    int stories=int(H/5.25f);
    for(int s:signs){
        for(int f=0;f<stories;f++){
            float y=f*5.25f;
            float x=s*(f%6==4?14.17f:15.421f);
            bool over=f>=stories/2;
            if(f){
                box({x,y-.358f,-83.f},{11.19f,.716f,54.8f},f%4==0?SLATE:STONE,over?.73f:.626f);
                if(!lod){
                    box({x-s*5.4f,y+.956f,-83.f},{.071f,.076f,54.7f},STEEL);
                    box({x-s*5.6f,y-.279f,-83.f},{.077f,.097f,54.7f},f%5?STEEL:GOLD);
                }
            }
            if(lod)continue;
            for(int k=0;k<8;k++){
                float z=-59.f-k*6.68f;
                bool erased=strata.i(9)==2;
                V at={s*17.64f,y+2.296f,z};
                if(!erased){
                    box(at+Z*3.22f,{6.79f,4.59f,.274f},SLATE,.71f);
                    box({x-s*5.4f,y+.522f,z-3.1f},{.08f,1.171f,.082f},STEEL);
                    // Small glass panels on the rail indicate the vast scale.
                    // The tint encodes an address that survives CSG cuts.
                    int lit=int(hash(key^u32(k+s*23+183*f))%23u);
                    if(lit<8){
                        float h=over?3.78f:.85f;
                        V edge{x-s*5.58f,y+h,z};
                        float w=lit==0?3.61f:1.41f;
                        box(edge,{.11f,1.13f,w+.18f},IRON);
                        box(edge-X*(s*.065f),{.038f,.972f,w},WINDOW,.304f+lit*.062f);
                        box(edge-X*(s*.093f),{.044f,1.09f,.076f},IRON);
                        box(edge+Z*(w*.49f),{.141f,2.16f,.081f},STEEL);
                    }
                }
                if(erased)continue;
                box(at,{.33f,4.59f,6.16f},OBSIDIAN);
                for(int n:signs)box(at+V{-.28f*s,.174f,n*2.71f},{.31f,4.2f,.276f},BASALT);
                V window=at-X*(s*.226f);
                float tint=strata.range(.45f,1.25f);
                box(window,{.169f,2.43f,4.55f},WINDOW,tint);
                for(int k:signs)box(window+V{-.14f*s,0,k*.81f},{.17f,2.58f,.083f},CABLE);
                box(window+V{-.14f*s,.32f,0},{.208f,.11f,4.76f},IRON);
                if(strata.i(7)<4){
                    float edge=over?y+4.58f:y,side=over?-1.f:1.f;
                    V place={s*12.14f,edge+.58f*side,z-.45f};
                    box(place,{2.32f,.24f,1.05f},WRAP,.75f);
                    box(place+Y*(side*.11f),{1.92f,.18f,.95f},CERAMIC,.754f);
                    box(place+X*(s*.82f)+Y*(side*.26f),{.488f,.25f,.822f},CLOTH);
                    for(int n:signs)box(place+V{n*1.11f,.057f*side,0},{.114f,1.31f,1.18f},RUST);
                }
            }
            if(f==4||f==9||f==15){
                float z=f==4?-94.f:f==9?-72.f:-85.f;
                box({s*6.46f,y-.3f,z},{12,.633f,2.55f},STEEL,.76f,axis(Z,-s*.019f));
                chain({s*16.f,y+7.7f,z+1.56f},{-s*14.f,y+9.3f,z-1.39f},13.f,.066f);
            }
        }
    }
    for(int j=0;j<7;j++){
        float x=(j-3)*3.33f;
        box({x,H*.51f-6,-108.88f},{1.42f,H,.93f},j%2?STEEL:IRON);
        if(lod)continue;
        for(int y=0;y<stories;y++){
            box({x,5.25f*y+2.16f,-108.25f},{1.06f,3.96f,.44f},HULL,.691f);
            if(y>3&&hash(u32(j+159*y)^key)%9<5){
                box({x+1.673f,5.25f*y+1.53f,-110.04f},{1.271f,2.23f,.13f},WINDOW,.41f+j*.11f);
                box({x+1.673f,5.25f*y+1.93f,-109.91f},{1.393f,.073f,.229f},IRON);
            }
            box({x,5.25f*y-.53f,-108.11f},{1.75f,.13f,.85f},STEEL);
        }
    }
    if(lod)return;
    // A band of cold glass and a thin zigzag crack. Cutting the plaster opens
    // a view all the way down the aisle. There is no separate unlock state.
    box({0,3.967f,-47.85f},{3.21f,.161f,.431f},STEEL);
    V tip={-.43f,3.81f,-46.953f};
    Rand rr{key^0x3529u};
    for(int j=0;j<13;j++){
        V low={rr.range(-.27f,.32f),3.6f-j*.283f,-46.944f};
        beam(tip,low,.037f,OBSIDIAN);
        beam(tip+Z*.027f,low+Z*.027f,.014f,j>4&&j<9?HALO:IRON);
        if(j%2==0){
            V end=tip+V{rr.range(-.56f,.61f),.23f,0};
            beam(tip,end,.015f,BASALT);
        }
        tip=low;
    }
    // The stopping clock at the far end has a circle where its hands met.
    V dial={0,12.33f,-107.67f};
    for(int j=0;j<4;j++)ring(dial+Z*(.079f*j),6.54f-.36f*j,.166f,.193f,j==1?GOLD:j==3?IVORY:STEEL,64,.97f);
    for(int i=0;i<72;i++){
        float a=TAU*i/72;
        V d={sine(a),cosine(a),0};
        beam(dial+d*4.99f,dial+d*(i%6==0?6.47f:5.67f),i%6==0?.091f:.048f,i%6==0?CERAMIC:GOLD);
    }
    for(int s:signs)beam(dial+Y*(s*7.226f),dial+X*(s*5.11f),.163f,GOLD);
    ring(dial,1.19f,.185f,.351f,GOLD,27);
    box(dial,{.77f,.77f,.411f},HALO,1,axis(Z,PI*.25f));
    for(int k=0;k<9;k++){
        float x=(k-4)*1.36f;
        box({x,.016f,-69.09f},{1.343f,.03f,12.13f},TIMBER,.893f);
    }
    for(int s:signs)for(int n:signs){
        V p={s*6.23f,-1.45f,-69.28f+n*6.37f};
        box(p,{.542f,7.81f,.541f},RUST);
        for(int j=0;j<4;j++)
            box(p+Y*(2.51f+.434f*j),{.629f,.079f,.633f},GOLD);
        box(p+Y*3.958f,{.843f,.126f,.817f},STEEL);
        box({s*6.23f,2.451f,-69.28f+n*6.37f},{.87f,.161f,.91f},GOLD);
        box({s*6.23f,2.666f,-69.28f+n*6.37f},{.579f,.352f,.558f},WINDOW,1.74f);
    }
    // A meal set for two. Identical chairs on the floor and overhead.
    for(int half=0;half<2;half++){
        const int sign=half?-1:1;
        const float base=half?6.44f:.041f;
        auto h=[&](float y){return base+sign*y;};
        box({0,h(.84f),-69.3f},{2.4f,.122f,1.36f},TIMBER);
        if(half)box({0,h(-.149f),-69.3f},{6.86f,.29f,4.9f},ROAD,.942f);
        for(int i:signs)for(int k:signs)
            box({1.083f*i,h(.398f),-69.3f+.53f*k},{.117f,.83f,.127f},TIMBER,.75f);
        for(int i:signs){
            V plate={i*.58f,h(.918f),-69.3f};
            for(int n=0;n<5;n++)ring(plate+Y*(sign*n*.019f),.129f+n*.016f,.034f,.038f,CERAMIC,18,.999f,0,axis(X,PI*.5f));
            for(int j=0;j<2;j++)box({i*.89f+j*.017f,h(.935f),-69.33f},{.012f,.014f,.312f},GOLD);
            V v={1.668f*i,h(.51f),-69.32f};
            box(v,{.638f,.083f,.627f},TIMBER);
            for(int a:signs)for(int k:signs){
                V q=v+V{.259f*a,0,.266f*k};
                beam(q,q-Y*(sign*.53f),.062f,STEEL);
                if(a==i)beam(q,q+Y*(sign*.66f),.061f,TIMBER);
            }
            for(int j=0;j<3;j++)
                box(v+V{.259f*i,sign*(.17f+j*.192f),0},{.065f,.096f,.55f},TIMBER,.93f);
        }
        for(int j=0;j<7;j++)ring({0,h(.934f+j*.051f),-69.336f},.083f+.026f*sine(j*.94f),.022f,.061f,PALE,16,.96f,0,axis(X,PI*.5f));
    }
    wildFlower({0,1.09f,-69.335f},.528f,.29f,SCARLET);
    // The vase overhead has been emptied. Its red petals have come to rest
    // on the underside of the other floor, a few metres above the flower.
    for(int j=0;j<24;j++){
        float a=rr.range(-PI,PI);
        V foot{rr.range(-2.67f,2.66f),6.42f,rr.range(-71.54f,-67.18f)};
        box(foot,{.046f,.072f,.016f},SCARLET,.786f,axis(Y,a)*axis(X,-PI*.5f));
    }
    // Suspended root forks occlude different windows as the eye moves.
    for(int root=0;root<11;root++){
        int s=root%2?-1:1;
        V tip={s*rr.range(2,9),H,rr.range(-101,-65)};
        float bottom=rr.range(1.46f,21.f);
        for(int n=0;n<20;n++){
            float y=mix(H,bottom,(n+1)/20.f);
            V next={s*clamp(s*tip.x+rr.range(-1.55f,1.6f),2.76f,11.5f),y,tip.z+rr.range(-2,2)};
            float w=.531f*(1-n*.044f);
            beam(tip,next,w,BARK,.88f*w,.83f);
            if(n>8&&n%3==0){
                V end=tip+V{rr.range(-3,3),-rr.range(6,11),rr.range(-3,3)};
                beam(tip,end,w*.53f,BARK);
                if(rr.i(4)==0)creeper(end,5.3f,.94f,rr);
            }
            tip=next;
        }
        beam(tip,tip-Y*bottom,.067f,BARK);
    }
    for(int s:signs)for(int k:signs){
        V p={s*3.19f,6.62f,-69.3f+k*2.22f};
        beam(p,p+V{s*1.6f,H-6.81f,0},.094f,CABLE);
        ring(p,.24f,.049f,.04f,GOLD,14);
    }
}
