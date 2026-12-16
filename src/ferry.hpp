// The ferry left in the empty basin. A clinker hull around a weathered,
// walkable deck. Fore is -Z. Each plank, bolt, stair, stay and frame is a
// normal world primitive in the same cut archive as the stations.
void ferry(){
    reset();
    Rand rng{hash(key^0x44455347u)};
    constexpr float bow=10.32f, stern=9.29f, beamWidth=3.08f;
    auto width=[](float z){
        float t=ab(z)/(z<0?bow:stern);
        return beamWidth*hi(.019f,1-t*t*(.647f+.353f*t));
    };
    auto rise=[](float z){
        float t=z/(z<0?bow:stern);
        return t*t*t*t*(z<0?1.49f:.89f);
    };
    auto hull=[&](int sign,float z,float y){
        float h=clamp((y+3.46f)/3.56f,0.f,1.f);
        float w=width(z)*(.111f+.889f*(1-sq(1-h)));
        return V{sign*w,y+rise(z),z};
    };
    auto plank=[&](V a,V b,float w,float h,int m,float tone,Q rot=Q{}){
        V d=unit(b-a);
        float q=root(hi(.00001f,(1+d.z)*.5f));
        Q yaw{cross(Z,d)*(.5f/q),q};
        box((a+b)*.5f,{w,h,len(b-a)+.018f},m,tone,yaw*rot);
    };
    int sections=lod>1?10:lod?16:30;
    int strakes=lod>1?3:lod?6:12;
    float dy=3.89f/strakes;
    for(int side:signs)for(int k=0;k<sections;k++){
        float a=mix(-bow,stern,float(k)/sections),b=mix(-bow,stern,float(k+1)/sections);
        for(int j=0;j<strakes;j++){
            float y=-3.46f+dy*(j+.5f);
            if(lod>1&&y< -2.74f)continue;
            V start=hull(side,a,y),end=hull(side,b,y);
            float bevel=clamp((.16f-y)*.31f,0.f,1.f);
            plank(start,end,.156f,dy*(1.106f+.79f*bevel),TIMBER,
                .654f+.048f*mod(j,4)+.09f*rng.f(),axis(Z,-bevel*side));
        }
        for(int j=0;j<(lod>1?1:3);j++){
            float h=j==0?.421f:j==1?-.36f:-1.96f;
            V start=hull(side,a,h)+X*(.064f*side),end=hull(side,b,h)+X*(.064f*side);
            plank(start,end,j?.114f:.272f,j?.101f:.141f,j==0?STEEL:j==1?GOLD:RUST,.888f);
            if(!lod&&j==0){
                plank(start+Y*.073f,end+Y*.073f,.044f,.013f,GOLD,1.28f);
                plank(start+X*(side*.131f),end+X*(side*.131f),.026f,.021f,GOLD,1.11f);
            }
        }
        if(!lod){
            V base=hull(side,a,-.19f);
            if(k%3==0){
                for(int r=0;r<5;r++){
                    V bottom=hull(side,a,-3.42f+.761f*r)+X*(side*.086f);
                    V top=hull(side,a,-3.42f+.761f*(r+1))+X*(side*.086f);
                    beam(bottom,top,.127f,r==4?STEEL:RUST,.131f);
                    box(top-X*(side*.021f),{.24f,.078f,.087f},GOLD,.88f);
                }
            }
            for(int r=0;r<6;r++)
                box(hull(side,a,-.022f-.317f*r)+X*(side*.074f),{.077f,.039f,.046f},STEEL,1.27f);
            if(k%2==0&&ab(a)<8.7f){
                V p=base-X*(.188f*side),high=p+Y*1.11f;
                box((high+p)*.5f,{.14f,1.21f,.151f},TIMBER,.72f);
                box(high,{.195f,.086f,.207f},GOLD);
                box(high-Y*.122f,{.153f,.077f,.166f},STEEL);
                if(k+2<sections&&!(side<0&&a>2.5f&&a<5.2f)){
                    V next=hull(side,a+2*(b-a),.92f)-X*(.188f*side);
                    chain(high,next,.139f,.041f,8);
                    chain(high-Y*.209f,next-Y*.209f,.212f,.019f,8);
                }
            }
        }
    }
    // The keel and the two raised ends continue to the submerged part.
    box({0,-3.39f,-.43f},{.278f,.49f,17.06f},TIMBER,.59f);
    for(int s:signs){
        float z=s<0?-bow:stern;
        V top={0,rise(z)+(s<0?1.04f:.75f),z+s*.18f};
        V foot={0,-3.33f,z*.879f};
        beam(foot,top,.31f,TIMBER,.274f,.72f);
        beam(foot+Z*(s*.132f),top+Z*(s*.132f),.101f,GOLD);
        box(top,{.359f,.13f,.348f},STEEL);
    }
    // Whole deck planks are clipped at the curved waterline. Neighbouring
    // boards touch at y=0, so the controller never bounces on a seam.
    int rows=lod?6:14;
    float step=beamWidth/(rows+.5f);
    for(int r=-rows;r<=rows;r++){
        float x=step*r;
        float t=0;
        for(float n=.5f;n>.0001f;n*=.5f)if(width(bow*-(t+n))>ab(x)+step*.27f)t+=n;
        float nose=-bow*t,tail=stern*t;
        int pieces=lod?1:r%2?3:4;
        float prev=nose;
        for(int k=0;k<pieces;k++){
            float end=k+1==pieces?tail:mix(nose,tail,(k+1+rng.range(-.24f,.24f))/pieces);
            V mid={x,-.093f,(prev+end)*.5f};
            box(mid,{step,.186f,end-prev},TIMBER,rng.range(.81f,1.16f));
            if(!lod&&end-prev>.53f){
                for(int s:signs)for(int j:signs)
                    box({x+s*.051f,.002f,(j<0?prev+.078f:end-.078f)},{.022f,.009f,.024f},STEEL,.82f);
            }
            prev=end;
        }
    }
    if(lod>1)return;
    for(int n=-8;n<=7;n++){
        float z=n+.25f;
        box({0,-.339f,z},{width(z)*1.988f,.283f,.221f},TIMBER,.759f);
    }
    // The bell is hung between two stanchions, outboard of the central walk.
    for(int side:signs){
        V foot={1.9f+side*.673f,.03f,0};
        box(foot+Y*1.175f,{.12f,2.388f,.143f},STEEL,.83f);
        box(foot+Y*.148f,{.27f,.289f,.31f},RUST);
        for(int j=0;j<4;j++)box(foot+Y*(.33f+.636f*j),{.179f,.066f,.177f},GOLD);
        beam(foot+Y*1.91f,foot+V{-side*.456f,2.37f,0},.077f,STEEL);
        beam(foot+Y*2.39f,{1.9f,2.859f,0},.084f,GOLD);
    }
    box({1.9f,2.448f,0},{1.66f,.151f,.211f},TIMBER);
    box({1.9f,2.218f,0},{.075f,.36f,.102f},GOLD);
    ring({1.9f,2.67f,0},.164f,.029f,.043f,GOLD,18);
    // A physical return bell. Its clapper disappears with the rest of the
    // geometry, so shooting through it also interrupts the passage.
    const V lip={1.9f,1.39f,0};
    const Q flat=axis(X,PI*.5f);
    for(int j=0;j<11;j++){
        const float h=j*.065f;
        float radius=.203f+.217f*sq(1-j*.1f)*sq(1-j*.1f)+.035f*sine(.29f*j);
        ring(lip+Y*h,radius,.058f,.071f,j==0||j==2||j==9?GOLD:STEEL,lod?12:24,1.015f,0,flat);
    }
    ring(lip-Y*.03f,.427f,.07f,.04f,GOLD,24,1,0,flat);
    box(lip+Y*.323f,{.057f,.732f,.057f},GOLD);
    box(lip-Y*.068f,{.139f,.139f,.139f},CINDER,1,axis(Z,.786f)*axis(X,.641f));
    if(!lod){
        for(int j=0;j<16;j++){
            float a=j*TAU/16;
            box(lip+V{.265f*cosine(a),.337f,.265f*sine(a)},{.015f,.172f,.015f},GOLD);
        }
    }
    // A pierced brass astrolabe sights along the keel. The horizon can
    // be seen straight through its nested rings from the stern.
    V sight={0,1.32f,-6.94f};
    ring(sight,.764f,.066f,.112f,STEEL,48);
    ring(sight,.672f,.018f,.026f,GOLD,48);
    ring(sight,.58f,.031f,.049f,GOLD,48,1,0,axis(Y,1.18f)*axis(Z,-.384f));
    ring(sight,.49f,.021f,.034f,STEEL,36,1,0,axis(X,-.94f));
    ring(sight,.137f,.018f,.019f,GOLD,24);
    for(int j=0;j<36;j++){
        float a=TAU*j/36;
        V d={cosine(a),sine(a),0};
        beam(sight+d*.76f,sight+d*(j%9==0?1.001f:j%3==0?.897f:.816f),j%3==0?.026f:.014f,GOLD);
        if(j%9==0)beam(sight+d*.146f,sight+d*.719f,.015f,GOLD);
    }
    for(int s:signs){
        V p=sight+V{.44f*s,-.622f,0};
        beam(p,V{.617f*s,.049f,-6.94f},.139f,STEEL);
        box({.616f*s,.08f,-6.94f},{.284f,.164f,.383f},GOLD);
    }
    if(lod)return;
    // The boarding ladder descends past the water on the port quarter.
    for(int i:signs)beam({-2.51f,.534f,4.24f+i*.56f},{-3.59f,-2.96f,4.24f+i*.56f},.099f,STEEL);
    for(int i=0;i<10;i++)box({-2.56f-.12f*i,.451f-.36f*i,4.24f},{.283f,.062f,1.2f},TIMBER);
    for(int s:signs){
        // Ribbed lockers, broken oars and little glass lights along the rail.
        for(int station:signs){
            float z=station<0?-3.38f:3.57f;
            float x=s*1.914f;
            if(z<0||s>0){
                box({x,.225f,z},{.603f,.457f,2.64f},TIMBER,.68f);
                for(int j=0;j<4;j++)box({x+(j-1.5f)*.18f,.514f,z},{.177f,.102f,2.78f},TIMBER,.88f);
                for(int j:signs)box({x,.271f,z+j*.961f},{.621f,.52f,.084f},STEEL);
                box({x-.317f*s,.341f,z},{.051f,.18f,.13f},GOLD);
            }
        }
        for(int k:signs){
            float z=k*5.689f;
            V p={s*(width(z)-.29f),.44f+rise(z),z};
            box(p+Y*.37f,{.114f,.981f,.124f},STEEL);
            box(p+Y*.756f,{.194f,.294f,.192f},CINDER);
            for(int a:signs)for(int b:signs)
                box(p+V{a*.103f,.756f,b*.099f},{.033f,.326f,.03f},IRON);
            for(int a:signs)box(p+Y*(.756f+.169f*a),{.265f,.081f,.28f},GOLD);
            ring(p+Y*1.069f,.109f,.021f,.022f,GOLD,14);
        }
    }
    for(int j=0;j<9;j++)
        ring({-1.37f+.014f*j,.033f+.031f*j,1.34f},.416f-.011f*j,.039f,.039f,WRAP,32,1.08f,.27f*j,axis(X,PI*.5f));
    chain({-1.58f,.272f,1.66f},{-2.81f,.845f,1.26f},.298f,.047f,12);
    // Remnants of a second, larger frame at the stern.
    for(int s:signs){
        V base={1.063f*s,0,6.89f},end=base+V{.23f*s,2.599f,.471f};
        beam(base,end,.152f,STEEL,.183f);
        beam(base-Y*.031f+Z*.91f,end-Y*.68f,.083f,RUST);
        beam(end,{0,3.63f,7.41f},.145f,TIMBER);
        chain(end,{.12f*s,2.78f,7.44f},.149f,.023f,14);
        chain(end,{2.56f*s,1.06f,2.82f},.366f,.021f,26);
    }
    ring({0,2.94f,7.42f},.566f,.037f,.054f,GOLD,38);
    ring({0,2.94f,7.42f},.397f,.021f,.024f,STEEL,31);
    beam({0,3.71f,7.41f},{0,2.87f,7.41f},.028f,IRON);
    box({0,2.914f,7.41f},{.238f,.238f,.238f},HALO,.97f,axis(Z,PI*.25f));
}
