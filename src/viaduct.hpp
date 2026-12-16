// A chamber on the east/south side of the lattice owns the continuation
// to its west and north neighbours. Each link crosses OVER a ground route,
// with an oblique middle span and a second, lower walk to the side.
void crossGallery(bool west){
    int x=i-int(west),z=k-int(!west);
    if(!chamber(x,j,z))return;
    reset(west?PI*.5f:0,{81,22,81});
    int hand=(hash(key+(west?3:9))&1)?1:-1;
    // Preserve the independent stair to the northern mouth on the right.
    if(!west&&route(i,j,k,true))hand=-1;
    float side=float(hand);
    V points[]={{0,0,-37.75f},{0,0,-56},{side*7.4f,4.8f,-73},
                {side*7.4f,4.8f,-89},{0,0,-106},{0,0,-124.25f}};
    for(int n=0;n<5;n++){
        V a=points[n],b=points[n+1],d=b-a;
        Q q=along(unit(d));
        V mid=(a+b)*.5f;
        box(mid-q.rot(Y*.72f),{5.16f,1.44f,len(d)+.66f},ROAD,1,q);
        box(mid-q.rot(Y*1.85f),{3.43f,1.21f,len(d)+.81f},BASALT,1,q);
        for(int s:signs){
            // Leave the two landings onto the side walk open.
            if((n==0||n==4)&&s==(west?-hand:1))continue;
            V edge=mid+q.rot(X*(s*2.55f));
            box(edge,{.33f,.73f,len(d)+.74f},SLATE,.94f,q);
            box(edge+Y*.61f,{.092f,.092f,len(d)+.48f},IRON,1,q);
            if(!lod)for(int l=-2;l<=2;l++)
                box(edge+d*(l*.195f)+Y*.44f,{.104f,.52f,.103f},IRON);
        }
    }
    for(int n:signs){
        float d=-81+n*27.f;
        box({0,-3.53f,d},{41.7f,3.25f,6.83f},STONE);
        for(int s:signs){
            box({s*19.85f,7.51f,d},{3.7f,47.6f,4.67f},SLATE);
            beam({s*20.f,-14,d},{s*6.f,-4,d},2.3f,BASALT,3.6f);
            beam({s*20.f,25,d},{s*16.f,18,d-8*n},1.46f,STONE,2.27f);
            if(!lod)chain({s*19.86f,29,d},{side*7.42f+s*2.41f,4.66f,-81.f+n*8},5.72f,.17f);
        }
    }
    // A low walk slips below the sloping crossings. The floor is continuous
    // with the outer lip, so both paths can be run in either direction.
    float x2=(west?side:-1.f)*13.45f;
    box({x2,-.66f,-81},{3.47f,1.32f,59.92f},STONE);
    for(int n:signs)box({x2*.5f,-.71f,-81.f+n*28},{14.9f,1.41f,4.62f},STONE);
    box({x2,-1.89f,-81},{1.84f,1.49f,57.14f},BASALT);
    if(!lod){
        for(int l=-2;l<=2;l++){
            box({x2,-1.78f,-81.f+l*9},{4.1f,2.32f,1.91f},BASALT);
            box({x2-side*1.62f,.24f,-81.f+l*9},{.51f,1.23f,.83f},SLATE);
            box({x2-side*1.62f,.98f,-81.f+l*9},{.13f,.29f,.21f},IVORY);
        }
    }
}
