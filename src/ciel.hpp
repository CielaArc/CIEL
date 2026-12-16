// CIEL. A fault in the old seawall has weathered away into a forest floor.
// Behind the curtain of vines every tree is supported by the same concrete
// as the bare side of the wall. The exposed roots end on the original pour.
void creeper(V p,float height,float scale,Rand& r){
    int n=hi(2,int(height/(1.9f*scale)));
    V prev=p;
    float step=height/n;
    for(int k=1;k<=n;k++){
        V end=p+V{sine(k*1.64f)*.29f*scale,-step*k,r.range(-.1f,.25f)};
        beam(prev,end,.041f*scale,BARK);
        if(k<n||!lod){
            box((prev+end)*.5f,{1.33f*scale,step*1.42f,.047f},IVY,r.range(.69f,1.14f),
                axis(Z,r.range(-.23f,.21f))*axis(Y,r.range(-.34f,.31f)));
        }
        prev=end;
    }
}
// Share the tree's segmented skeleton with the collision and cutting system.
// The visual tube narrows toward +Y and extends into the following joint.
void woody(V a,V b,float width,float tone=1.f,float flatten=.94f){
    V d=unit(b-a);
    float overlap=lo(width*.24f,len(b-a)*.195f);
    beam(a-d*overlap,b+d*overlap,width,BARK,width*flatten,tone);
}
void ancientTree(V o,float h,float diameter,Rand& r,bool close){
    const float angle=r.range(-PI,PI),lean=r.range(.042f,.166f),shade=r.range(.72f,1.13f);
    const V dir={cosine(angle),0,sine(angle)},side=cross(Y,dir);
    auto along=[=](float t){
        return o+dir*(t*t*h*lean)+side*(h*.021f*sine(t*7.1f)*t)+Y*(h*t);
    };
    V crown=along(1);
    if(!close){
        woody(o,crown,diameter,1.04f);
        for(int i=0;i<3;i++)box(crown-Y*.112f*h,{h*.76f,h*.64f,.13f},LEAF,shade,axis(Y,angle+i*1.041f));
        return;
    }
    constexpr float levels[]={0,.081f,.237f,.421f,.588f,.727f,.865f,1};
    constexpr float widths[]={1.855f,1.47f,1.232f,1.042f,.844f,.621f,.442f};
    for(int j=0;j<7;j++)
        woody(along(levels[j]),along(levels[j+1]),diameter*widths[j],j==0?.681f:j<4?.849f:.976f);
    // Paired shoulders fan out low on the stem. The taper changes at each
    // knee and the last root penetrates the soil rather than ending above it.
    for(int j=0;j<7;j++){
        float a=angle+TAU*(j+r.range(-.24f,.24f))/7;
        V d={cosine(a),0,sine(a)},s=cross(d,Y);
        float bend=r.range(-.65f,.65f);
        V knee=o+d*(diameter*r.range(.79f,1.28f))+Y*r.range(.39f,.72f);
        V ankle=knee+d*r.range(.62f,1.69f)+s*bend;
        ankle.y=o.y+.226f;
        V tip=ankle+d*r.range(.4f,1.34f)-s*(bend*.6f)-Y*.417f;
        woody(along(r.range(.043f,.103f)),knee,diameter*.791f,1.18f,.76f);
        woody(knee,ankle,diameter*.475f,1.08f,.86f);
        woody(ankle,tip,diameter*.226f,1.23f);
    }
    // A primary bough splits in and out of the crown plane. Each terminal
    // fork carries its own folded spray so the canopy has visible parallax.
    int n=6+int(h/12);
    for(int i=0;i<n;i++){
        float t=angle+i*2.3999f,level=.294f+.529f*i/n;
        V d{cosine(t),0,sine(t)},across=cross(d,Y),p=along(level);
        V elbow=p+d*(h*r.range(.067f,.137f))+Y*(h*r.range(.047f,.131f));
        V tip=elbow+d*(h*r.range(.07f,.141f))+Y*(h*r.range(.053f,.176f))+across*(h*r.range(-.043f,.043f));
        float w=diameter*(.61f-.294f*level);
        woody(p,elbow,w,1.027f);
        woody(elbow,tip,w*.641f,1.18f);
        float spread=h*r.range(.207f,.337f);
        for(int j=-1;j<=1;j++){
            V start=j<0?elbow:tip;
            V end=start+d*(spread*r.range(.14f,.285f))+across*(spread*j*.361f)+Y*(spread*r.range(.106f,.355f));
            woody(start,end,w*(j<0?.294f:.213f),1.184f);
            Q q=axis(Y,-t+j*1.09f)*axis(X,r.range(-1.23f,1.26f))*axis(Z,r.range(-.59f,.59f));
            box(end,{spread*1.19f,spread,.069f},LEAF,shade*r.range(.81f,1.19f),q);
        }
        if(r.i(5)==0)creeper(tip,h*.21f,.69f,r);
    }
    for(int j=0;j<4;j++){
        float phase=angle+j*2.4f;
        V tip=crown+V{cosine(phase)*h*.091f,h*(j*.044f-.022f),sine(phase)*h*.091f};
        woody(crown,tip,diameter*.194f,1.17f);
        box(tip,{h*.448f,h*.348f,.08f},LEAF,shade*1.14f,axis(Y,-phase)*axis(X,j*.442f));
    }
}
// Local Y runs from the claw to the lip. The +Z face points out of the cup.
Q bladeFrame(float angle,float elevation){
    return axis(Y,-angle)*axis(Z,elevation-PI*.5f)*axis(Y,-PI*.5f);
}
void wildFlower(V foot,float height,float angle,int mat){
    bool scarlet=mat==SCARLET,vase=foot.y>1.f;
    V lateral=V{cosine(angle),0,sine(angle)};
    // The indoor stalk only bends after it clears the neck of the vase.
    V base=foot+Y*(height*(vase?.415f:.29f))+lateral*(vase?.009f:.051f);
    V neck=foot+Y*(height*.71f)+lateral*(vase?.065f:.13f);
    V center=foot+Y*height+lateral*.104f;
    beam(foot,base,.016f,STEM);beam(base,neck,.013f,STEM);beam(neck,center,.011f,STEM);
    for(int j=0;j<5;j++){
        float theta=angle+j*2.399963f;
        V start=base+(neck-base)*(vase?j*.24f:hi(j-1,0)/3.f);
        Q q=bladeFrame(theta,.39f+.19f*sine(theta*3.1f)+j*.065f);
        float length=(.239f-.023f*j)*(.719f+height*.39f);
        box(start+q.rot(Y*(length*.5f)),{length*.349f,length,length*.141f},STEM,1.29f,q);
    }
    float rad=scarlet?.123f:.054f+.03f*height;
    Q tilt=axis(X,scarlet?.76f:.43f+.36f*sine(angle*3.1f))*axis(Z,.267f*cosine(angle));
    int outer=scarlet?8:7;
    for(int ring=0;ring<2;ring++){
        int n=outer-ring*2;
        for(int i=0;i<n;i++){
            float phase=angle+TAU*(i+ring*.47f)/n+.067f*sine(i*71.f+angle);
            float elev=(ring?.593f:.188f)+.137f*cosine(4.f*phase+angle);
            Q q=tilt*bladeFrame(phase,elev)*axis(Y,.137f*sine(phase*3.12f));
            float length=rad*(ring?.83f:1.045f)*(1.f+.061f*sine(phase*5.21f));
            float width=rad*(ring?.703f:.872f);
            V start=center+tilt.rot(Y*(rad*(ring?.068f:-.036f)));
            box(start+q.rot(Y*(length*.52f)),{width,length,rad*.294f},mat,
                .946f+.118f*sine(phase*3.75f+angle)+.046f*ring,q);
        }
    }
    // One hit volume for the entire seed head, including the anthers.
    box(center+tilt.rot(Y*(rad*.178f)),{rad*.56f,rad*.508f,rad*.56f},FLAX,1.44f,tilt);
    for(int j=0;j<5;j++){
        Q q=tilt*bladeFrame(angle+TAU*j/5,-.25f);
        box(center+q.rot(Y*(rad*.228f))-tilt.rot(Y*(rad*.081f)),{rad*.25f,rad*.58f,rad*.105f},STEM,1.27f,q);
    }
}
#include "interval.hpp"

// A separate seed keeps the existing red flower, trees and memory triggers
// at their original coordinates. Each clump is a single soft, rotated plant.
void understoryBeds(){
    Rand r{hash(key^0xceb529f1u)};
    auto grow=[&](int which,float x,float z,float height,float angle){
        float tone=(which+r.range(.09f,.91f))*.125f;
        box({x,height*.493f,z},{height,height,height},STEM,tone,axis(Y,angle));
    };
    // The first eye looks diagonally across the path from the break in the wall.
    grow(WATCHWOOD,43.16f,28.78f,5.36f,.55f);
    grow(RIBFERN,45.22f,31.17f,2.11f,.81f);
    grow(RIBFERN,44.08f,32.16f,1.47f,-.19f);
    grow(LUNG_VINE,40.21f,30.31f,3.51f,.87f);
    grow(TOOTH_LEAF,45.71f,33.6f,1.18f,.52f);
    grow(TOOTH_LEAF,44.95f,33.87f,.68f,-.12f);
    grow(LUNG_VINE,52.83f,31.29f,4.24f,-.85f);
    grow(LUNG_VINE,54.82f,29.78f,2.54f,-1.26f);
    grow(RIBFERN,52.92f,27.44f,2.73f,-.94f);
    grow(RIBFERN,51.64f,28.13f,1.62f,-.72f);
    grow(RIBFERN,50.97f,27.42f,1.31f,.14f);
    grow(TOOTH_LEAF,51.22f,32.68f,1.39f,-.45f);
    grow(TOOTH_LEAF,51.77f,33.42f,.89f,-1.24f);
    grow(TOOTH_LEAF,52.29f,32.51f,1.03f,-.69f);
    // Landmarks along the westward walk and at the return to the inner wall.
    grow(WATCHWOOD,53.04f,6.36f,6.31f,-.68f);
    grow(WATCHWOOD,20.32f,-7.04f,7.42f,.46f);
    grow(WATCHWOOD,-6.68f,-17.2f,5.84f,.97f);
    grow(WATCHWOOD,-36.1f,18.05f,8.51f,2.13f);
    grow(WATCHWOOD,-52.f,-30.f,5.76f,-.57f);
    grow(LUNG_VINE,12.99f,2.92f,4.43f,1.09f);
    grow(LUNG_VINE,7.35f,-6.03f,5.68f,-.21f);
    grow(LUNG_VINE,-4.75f,-25.56f,3.81f,1.46f);
    grow(RIBFERN,6.51f,-15.66f,3.27f,-.99f);
    // Patches spill around the outside corner of the seawall. Keep the
    // concrete causeway and the approach to the sealed room unobstructed.
    grow(LUNG_VINE,42.04f,61.37f,4.92f,1.02f);
    grow(RIBFERN,43.08f,64.62f,2.18f,.39f);
    grow(RIBFERN,42.12f,65.47f,1.39f,.86f);
    grow(TOOTH_LEAF,43.01f,62.9f,1.37f,.94f);
    grow(WATCHWOOD,55.74f,62.29f,6.66f,-1.24f);
    for(int i=0;i<65;i++){
        float x=r.range(-74,73),z=r.range(-41,41);
        if(ab(x-48)<10.f||ab(x)<5.6f||(z>-1&&z<11&&x>0))continue;
        if(sq(x-43)+sq(z-29)<64||sq(x-20)+sq(z+7)<34)continue;
        int plant=i%5==0?LUNG_VINE:i%2==0?TOOTH_LEAF:RIBFERN;
        float h=r.range(.78f,1.25f)*(plant==LUNG_VINE?3.81f:plant==RIBFERN?2.48f:1.28f);
        float a=r.range(-PI,PI);
        grow(plant,x,z,h,a);
        int count=1+r.i(3);
        for(int j=0;j<count;j++){
            float d=a+2.39f*j;
            grow(plant==LUNG_VINE?RIBFERN:plant,x+cosine(d)*h*.49f,z+sine(d)*h*.49f,
                 h*r.range(.32f,.68f),a+r.range(-1.29f,1.15f));
        }
    }
}
void garden(int variant){
    reset();
    // A high, empty concrete elevation faces the approach. It bends around
    // the seedbed. The last panel is cracked open, its steel ties exposed.
    for(int s:signs){
        V origin={0,0,51.f*s};
        for(int col=-6;col<=6;col++){
            if(col==2)continue;
            float height=304.f+(hash(u32(col+7))%3)*22.f;
            float x=col*24.f;
            if(s<0&&col==0&&lod<2){
                // The crack in the inner face of the wall has been plastered
                // over. Behind it the entire space is modelled at full scale.
                box(origin+V{x,height*.5f-3.75f,0},{24,height-18.5f,8},STONE,.922f);
                for(int d:signs)
                    box(origin+V{d*7.28f,-3.75f,0},{9.44f,18.5f,8},STONE,.924f);
                box(origin+V{0,2.75f,3.72f},{5.12f,5.5f,.556f},STONE,.885f);
                box(origin+V{0,-6.5f,0},{5.12f,13,8},STONE);
            }else box(origin+V{x,height*.5f-13,0},{24,height,8},STONE,.922f+.036f*mod(col,4));
            if(lod>=2)continue;
            box(origin+V{x+11.73f,122,4.11f*s},{.49f,298,.33f},SLATE);
            if(!lod){
                for(int k=0;k<8;k++){
                    float y=k*37.2f+2.33f;
                    box(origin+V{x+11.67f,y,4.24f*s},{.16f,10,.061f},STEEL);
                    box(origin+V{x-3.6f,y,4.009f*s},{15,.093f,.07f},BASALT);
                }
            }
        }
        box(origin+V{48,178,0},{24,286,8},STONE);
        box(origin+V{48,29,0},{26,12,8.06f},SLATE);
        if(lod<2){
            box(origin+V{40.2f,16,0},{8.7f,16.4f,8.31f},STONE,1,axis(Z,.32f));
            box(origin+V{57.1f,16,0},{7.54f,22.07f,8.3f},BASALT,.76f,axis(Z,-.176f));
            Rand rr{hash(key+34)};
            for(int t=0;t<10;t++){
                V start=origin+V{rr.range(43,53),23,rr.range(-3.8f,3.8f)};
                beam(start,start+V{rr.range(-1.8f,2.f),rr.range(-8,-1.2f),rr.range(-1,1.6f)},.136f,RUST);
            }
            if(!lod){
                for(int col=0;col<11;col++){
                    float x=34+col*2.2f;
                    creeper(origin+V{x,rr.range(14,28),s*4.38f},rr.range(5.1f,13.2f),1.61f,rr);
                }
                for(int i=-7;i<=7;i++)if(i||s>0)creeper(origin+V{i*14.f,rr.range(19,44),-s*4.33f},rr.range(12,35),1.81f,rr);
            }
        }
    }
    auto earth=[&](float x,float z,float w,float d){
        box({x,-4.8f,z},{w,6.28f,d},STONE);
        box({x,-.826f,z},{w,1.652f,d},LOAM);
    };
    earth(0,44,313,198);
    earth(0,-127.5f,313,31);
    for(int s:signs)earth(s*89.25f,-83.5f,134.5f,57);
    for(int s:signs){
        if(s<0){
            box({0,-.43f,-137},{8.44f,.87f,18},ROAD);
            box({24,-.43f,-131},{56.41f,.87f,7.17f},SLATE);
            box({48,-.43f,-88},{7.1f,.87f,84},ROAD);
            continue;
        }
        box({0,-.43f,s*109.f},{8.44f,.87f,74},ROAD);
        box({24,-.38f,s*74.f},{56.41f,.77f,7.17f},SLATE);
        box({48,-.43f,s*61.f},{7.1f,.87f,30.05f},ROAD);
    }
    interval();
    if(lod>=2)return;
    // Position and stature are generated independently of the detail level.
    Rand plants{hash(key^7662u)};
    for(int i=-9;i<=9;i++)for(int z=-3;z<=3;z++){
        float x=i*14.73f+plants.range(-5,5),d=z*12.79f+plants.range(-3,3);
        if(ab(x-48)<5.88f||(ab(x)<9&&ab(d)<12))continue;
        float h=plants.range(12.44f,36.24f);
        Rand r{plants.next()};
        if(ab(x)<5&&d<0)x+=x<0?-5.f:5.f;
        ancientTree({x,-.16f,d},h,h*.032f,r,!lod&&ab(x)<94);
    }
    if(lod)return;
    Rand r{hash(key^147)};
    for(int i=0;i<1451;i++){
        float x=r.range(-76,78),d=r.range(-47,47);
        if(ab(x-48)<2.23f&&i%9)continue;
        float height=r.range(.4f,1.83f);
        V foot{x,height*.403f,d};
        float a=r.range(0,TAU);
        int sides=ab(x)<74&&ab(d)<40?3:2;
        for(int j=0;j<sides;j++)box(foot,{height*1.53f,height,.022f},FERN,r.range(.69f,1.29f),
            axis(Y,a+j*PI/sides)*axis(X,r.range(-.62f,.89f))*axis(Z,r.range(-.18f,.17f)));
    }
    // Albino colonies near the break. One vermilion flower in a family of white.
    wildFlower({47.39f,.003f,39.7f},.826f,.61f,SCARLET);
    for(int i=0;i<46;i++){
        float x=r.range(45,51),z=r.range(36,43);
        if(ab(x-47.39f)+ab(z-39.7f)<.74f||r.i(5)==0)continue;
        wildFlower({x,.006f,z},r.range(.32f,.67f),r.range(-PI,PI),FLAX);
    }
    // A separate stream keeps every flower address and the path through
    // the gap stable as we vary the density of the low, soft ground cover.
    Rand lawn{hash(key^0x94c02u)};
    for(int i=0;i<1090;i++){
        bool meadow=i<252;
        float x=meadow?lawn.range(43,52):lawn.range(-71,72);
        float z=meadow?lawn.range(34,45):lawn.range(-44,43);
        float h=lawn.range(.094f,.32f)*(meadow?.77f:1.39f);
        if(ab(x-47.47f)+ab(z-39.76f)<.22f)continue;
        if(!meadow&&ab(x-48)<1.48f)continue;
        if(!meadow&&(lawn.i(7)==1))wildFlower({x,0,z},h+.225f,lawn.range(-PI,PI),FLAX);
        box({x,h*.446f,z},{h*2.31f,h,h*2.31f},STEM,lawn.range(1.53f,1.87f),axis(Y,lawn.range(0,TAU)));
    }
    for(int i=0;i<72;i++){
        V cluster={r.range(13,57),0,r.range(-43,46)};
        if(i==0)cluster={44.2f,0,39.2f};
        if(i==1)cluster={51.37f,0,40.56f};
        if(ab(cluster.x-47.39f)+ab(cluster.z-39.7f)<5.63f)continue;
        for(int j=0;j<3;j++){
            V foot=cluster+V{r.range(-1.17f,1.19f),0,r.range(-1.37f,1.28f)};
            V mid=foot+Y*r.range(.26f,.61f);
            int m=(i==48&&j==0)?REDPETAL:FLOWER;
            for(int k=0;k<2;k++)box(mid,{.89f,mid.y*2,.016f},m,r.range(.87f,1.23f),axis(Y,k*1.5f+.26f*i));
        }
    }
    // Long, uneven buttress roots pry up the floor where organic material
    // has worn away. Leave a clear aisle in front of the first red flower.
    for(int i=0;i<18;i++){
        float x=-14+r.range(.3f,2.1f)*i;
        if(ab(x)<3.7f)continue;
        V foot{x,r.range(-.64f,-.19f),r.range(-16,14)};
        box(foot,{r.range(1.84f,5.f),1.13f,r.range(1.14f,4.29f)},STONE,.83f,axis(Y,.32f)*axis(X,r.range(-.16f,.16f)));
        box(foot+V{.61f,.51f,-.35f},{r.range(.91f,2.85f),.15f,1.63f},LOAM,.82f,axis(Y,.32f));
        V end=foot+V{r.range(-1.3f,1.3f),.68f,r.range(-2.4f,2.4f)};
        beam(end,foot+Y*.55f,.17f,BARK);
        beam(end,end+V{.38f,-1.27f,.37f},.099f,BARK);
    }
    for(int i=0;i<77;i++){
        V v{r.range(-79,82),r.range(-.75f,-.21f),r.range(-46,48)};
        if(ab(v.x-48)<3.21f||ab(v.x)<3)continue;
        box(v,{r.range(1.93f,6),r.range(.29f,1.66f),r.range(.87f,4.1f)},LOAM,1,axis(Y,r.range(0,3))*axis(X,r.range(-.23f,.24f)));
    }
    understoryBeds();
}
