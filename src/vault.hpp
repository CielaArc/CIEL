// Intersections in the Menger carpet are large enough to house independent
// rooms. Their galleries join the three orthogonal through-passages.
void arcade(){
    reset();
    const bool entry=route(i,j,k,true);
    if(entry){
        // Four returning flights, 22 risers of 25 cm per flight.
        for(int n=0;n<4;n++){
            const float x=74.1f+n*4.52f,y=n*5.5f,run=12.1f;
            const float start=n%2?17.85f:5.75f,dir=n%2?-1.f:1.f;
            if(lod<2){
                for(int step=0;step<22;step++){
                    float t=(step+.5f)/22.f;
                    box({x,y+(step+1)*.25f-.54f,start+dir*run*t},{4.29f,1.08f,.551f},STONE,step%4==0?1.04f:.97f);
                }
                for(int s:signs){
                    float x1=x+s*2.12f;
                    V from{x1,y,start},to{x1,y+5.5f,start+dir*run};
                    beam(from-Y*.41f,to-Y*.41f,.42f,BASALT,.92f);
                    beam(from+Y*.71f,to+Y*.71f,.083f,GOLD);
                    for(int m=0;m<4;m++){
                        float t=(m+.47f)/4.f;
                        V p=from+(to-from)*t;
                        box(p,{.116f,1.48f,.116f},IRON);
                    }
                }
            }else beam({x,y-.54f,start},{x,y+4.96f,start+dir*run},4.3f,STONE,1.14f);
            float z=n%2?3.82f:19.79f;
            box({x+2.26f,y+4.83f,z},{8.81f,1.34f,3.95f},ROAD);
            box({x+2.26f,y+5.81f,z+dir*1.91f},{8.81f,.62f,.28f},STONE);
            if(!lod)lamp({x+2.26f,y+5.95f,z+dir*1.9f},.73f);
        }
        box({74.1f,-.5f,4.1f},{4.4f,1,3.31f},ROAD);
        box({92.21f,21.32f,28.1f},{4.18f,1.36f,46},ROAD);
        box({86.57f,21.32f,49.5f},{15.8f,1.36f,4.4f},ROAD);
        if(lod<2){
            box({89.88f,22.42f,29.63f},{.16f,.84f,34},IRON);
            box({94.22f,22.42f,27.34f},{.16f,.84f,43},IRON);
            box({71.46f,3.92f,5.91f},{.76f,11.4f,.76f},BASALT);
            box({71.46f,8.72f,5.91f},{.89f,.52f,.87f},GOLD);
            box({71.46f,4.67f,5.51f},{.14f,5.9f,.17f},MINT);
            ring({71.46f,6.76f,5.36f},1.16f,.156f,.22f,GOLD,12,.975f);
            for(int s:signs){
                box({83.13f+s*11.f,-14.3f,19.84f},{2.12f,73,2.6f},BASALT);
                beam({83.13f+s*11.f,-6,19.84f},{83.13f+s*9.f,11,5},1.24f,STONE,2.11f);
            }
            chain({71.46f,9.6f,5.9f},{72.13f,22.16f,19.84f},3.7f,.071f);
            lamp({92,22,24},1.62f);
        }
    }
    if(lod>1)return;
    // A walkable cruciform cloister, plus a second route below its floor.
    for(int n=0;n<4;n++){
        reset(PI*.5f*n,{81,22,81});
        box({0,-.86f,21.4f},{6.01f,1.72f,34.8f},ROAD);
        box({0,-2.2f,21.4f},{3.6f,1.06f,34.8f},BASALT);
        box({0,-.85f,14},{30,1.7f,4.95f},ROAD);
        for(int s:signs){
            box({s*2.88f,.017f,24.4f},{.121f,.034f,23.8f},GOLD);
            box({s*2.88f,.03f,8.26f},{.118f,.049f,6.42f},GOLD);
            const bool door=n==2&&s==-1&&entry;
            if(door)box({s*2.94f,.41f,22.f},{.22f,.82f,9.75f},BASALT);
            else box({s*2.94f,.41f,25.9f},{.22f,.82f,17.6f},BASALT);
            if(!lod){
                lamp({s*2.83f,.79f,17.68f},1.19f);
                box({s*2.98f,.87f,door?22.f:26.f},{.16f,.07f,door?9.8f:17.77f},MINT);
            }
            if(n!=2||!entry||s==1){
                box({s*4.79f,15.84f,18.4f},{1.75f,38.6f,2.29f},BASALT);
                box({s*4.79f,12.73f,17.19f},{.66f,21,.19f},LOUVER);
                box({s*4.79f,12.74f,17.04f},{.1f,16,.15f},MINT);
                beam({s*4.71f,10,18.4f},{0,16,18.4f},1.39f,STONE,2.01f);
            }
        }
        if(!lod){
            box({12.16f,13.7f,13.74f},{2.41f,28.72f,2.41f},PALE);
            box({12.16f,5.3f,13.74f},{2.88f,.62f,2.88f},BASALT);
            V tablet={12.16f,14.52f,12.49f};
            box(tablet,{1.85f,17.66f,.36f},RELIEF,1.02f);
            lozenge(tablet-Z*.21f,.734f,5.9f,.095f,GOLD);
            box(tablet-Z*.22f,{.11f,6.21f,.12f},IVORY);
            chain({4.7f,24,18.42f},{12.21f,24,13.72f},5.1f,.078f,8);
        }
        // A cantilever across the lower axial void.
        box({0,-24.93f,9},{6.2f,1.86f,16.1f},BASALT);
        box({7.31f,-25.f,7.31f},{11.37f,1.96f,3.9f},STONE,1,axis(Y,-.7854f));
        box({2.54f,-23.97f,9},{.14f,.072f,14},MINT);
        box({0,18.8f,12.81f},{25.42f,.89f,3.57f},BASALT);
        box({0,19.3f,11.24f},{25.42f,.23f,.19f},GOLD);
    }
    reset(0,{81,22,81});
    box({0,-1,0},{10.01f,2,10.01f},BASALT);
    ring({0,.04f,0},4.4f,.27f,.08f,GOLD,32,.946f,0,axis(X,PI*.5f));
    ring({0,.068f,0},3.73f,.067f,.091f,MINT,32,.69f,0,axis(X,PI*.5f));
    ring({0,15,0},8.3f,1.21f,1.63f,STONE,28,.96f,0,axis(X,PI*.5f));
    ring({0,14.14f,0},7.97f,.15f,.1f,MINT,28,.925f,0,axis(X,PI*.5f));
    ring({0,24.f,0},12.7f,2.5f,4.26f,BASALT,32,.964f,0,axis(X,PI*.5f));
    if(!lod){
        for(int n=0;n<12;n++){
            float a=n*TAU/12.f;
            V p{sine(a)*8.1f,15,cosine(a)*8.1f};
            beam(p,{p.x*1.54f,25,p.z*1.54f},.26f,GOLD);
            box({p.x*1.54f,19,p.z*1.54f},{.57f,8.6f,.57f},IRON);
            box({p.x*1.54f,14.6f,p.z*1.54f},{.36f,.61f,.37f},IVORY);
            box(p-Y*1.54f,{.068f,3.16f,.068f},GOLD);
            // The open oculus above the voice. Each pendant belongs to a
            // rib of the dome, in turn pinned to the four high galleries.
            V spoke={p.x*.516f,14.09f,p.z*.516f};
            beam(spoke,p,.27f,BASALT);
            beam(spoke,p+Y*5.84f,.14f,IRON);
            if(n%3==0)beam(p+Y*5.84f,{p.x*1.54f,19,p.z*1.54f},.53f,BASALT);
        }
        Q overhead=axis(X,PI*.5f);
        ring({0,14.09f,0},4.18f,.46f,.53f,BASALT,48,1,0,overhead);
        ring({0,13.74f,0},4.18f,.114f,.19f,IVORY,48,1,0,overhead);
        ring({0,20.84f,0},8.1f,.27f,.39f,GOLD,48,1,0,overhead);
        for(int n=0;n<20;n++){
            float a=n*TAU/20.f;
            V p{sine(a)*4.18f,11.39f,cosine(a)*4.18f};
            box(p,{.39f,5.7f,.39f},n%2?GOLD:IRON);
            box(p-Y*2.68f,{.194f,2.77f,.184f},n%2?MINT:HALO);
        }
        // Keep the broad edge of each tread radial as the landing climbs.
        // A simple beam rotates that edge onto its side halfway around.
        V prev=Z*15.31f;
        for(int n=0;n<72;n++){
            float a=TAU*(n+1)/72.f;
            V next={15.31f*sine(a),(n+1)*(19.245f/72),15.31f*cosine(a)};
            Q frame=along(unit(next-prev));
            V mid=(prev+next)*.5f;
            box(mid-Y*.43f,{2.78f,.86f,1.59f},STONE,1,frame);
            V rim=mid+frame.rot(X*-1.33f);
            box(rim-Y*.17f,{.19f,.45f,1.65f},IRON,1,frame);
            if(n%6==0)box(rim+Y*.19f,{.18f,.45f,.17f},GOLD);
            prev=next;
        }
    }
}
