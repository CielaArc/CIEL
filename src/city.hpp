#pragma once
// A cell owns one landing, its outgoing spans, and the positive X/Z corner mass.
// Geometry is generated at the same coordinates on both sides of an LOD seam.
static u32 keyOf(int i,int j,int k){return seed3(i,j,k,seed);}
static int district(int i,int j,int k){
    if(!i&&!j&&!k)return 0;
    return 1+int(keyOf(i,j,k)%6);
}
static int cornerType(int i,int k){
    if((i==-1||i==0)&&(k==-1||k==0))return mod(i+2*k,4);
    return int(keyOf(i,0,k)%5);
}
static bool chamber(int i,int j,int k){
    // Open vaults run through the primary mouths of the Menger blocks.
    if(cornerType(i,k)>2)return false;
    if(j>0&&((i==-1&&(k==-1||k==-2))||(mod(i,3)==1&&mod(k,3)==2)))return false;
    const u32 key=keyOf(i,j,k);
    if(mod(j+int((keyOf(i,0,k)>>4)%3),3)==1&&mod(i,3)==1&&mod(k,3)==1)return false;
    if((key>>8)%13<2&&j!=0&&cornerType(i,k)!=2)return false;
    return (i==0&&k==0&&j==0)||hash(key+980u)%5<=2;
}
static bool landing(int i,int j,int k){
    if(i==0 && j>0 && k<=0 && k>=-3)return false;
    if(j==0 || mod(i-j,3)==0 || mod(k+j,3)==0)return true;
    if(j!=0 && mod(i,3)==1 && mod(k,3)==2)return false;
    return keyOf(i,j,k)%9<4;
}
static bool route(int i,int j,int k,bool east){
    if(!j)return true;
    return landing(i,j,k)&&landing(i+int(east),j,k+int(!east))&&
        (mod((east?k:i)+(east?j:-j),3)==0 || hash(keyOf(i,j,k)^(east?241:372))%10<6);
}
API u32 cellKey(int x,int y,int z){return keyOf(x,y,z);}
API int cellInfo(int x,int y,int z){
    return district(x,y,z)*16+landing(x,y,z)+route(x,y,z,true)*2+route(x,y,z,false)*4+chamber(x,y,z)*8;
}
// Match two floors with an involution. A seam always leads back to its mate.
API int foldPair(int x,int y,int z){
    int side=mod(y,6)<3?-3:3;
    int top=side<0?y:y+3;
    if((x||top||z)&&hash(keyOf(x,top,z)^0x13a91u)%7>2)return 0;
    return landing(x,y,z)&&landing(x,y+side,z)?side:0;
}
// Plaster seals are real geometry. A lamp on the south span marks the branch.
API int inscription(int x,int y,int z){
    if(!x&&!y&&!z)return 0;
    u32 k=hash(keyOf(x,y,z)^0x7639b523);
    return route(x,y,z,false)&&k%9<4 ? int((k>>8)%6) : -1;
}
static constexpr int signs[2]={-1,1};
static constexpr float rails[2]={14.19f,18.81f};
static V perch(int district){
    constexpr V places[]={
        {0,65.22f,-5.29f},{0,80.94f,-7.18f},{25.7f,58.39f,0},{0,49.43f,14.22f},
        {8.34f,82.43f,9.65f},{21.9f,64.77f,0},{-10.71f,66.98f,18.55f}
    };
    return places[district];
}
API void summit(int i,int j,int k){
    V p=perch(district(i,j,k))+V{i*PITCH,j*HEIGHT,k*PITCH};
    report[0]=p.x;report[1]=p.y;report[2]=p.z;
}
struct City{
    int i,j,k,lod;
    V center;
    Q turn{};
    V origin{};
    int kind;
    u32 key;
    bool inverted=false;
    void reset(float angle=0,V local=O){
        turn=axis(Y,angle);origin=center+local;
    }
    void box(V p,V size,int mat=STONE,float tone=1,Q q={}){
        if(min1(size)<.008f)return;
        Box a{origin+turn.rot(p),float(mat),size*.5f,tone,turn*q};
        if(inverted){
            a.p.x=2*center.x-a.p.x;a.p.y=2*center.y-a.p.y;
            a.q=Q{Z,0}*a.q;
        }
        if(nearCount) applyFrom(a,0);else append(a);
    }
    void beam(V a,V b,float w,int mat=IRON,float depth=0,float tone=1){
        V d=b-a;
        box((a+b)*.5f,{w,len(d),depth>0?depth:w},mat,tone,fromY(unit(d)));
    }
    void chain(V a,V b,float sag,float width,int n=14){
        if(lod>1)return;
        V prev=a;
        if(lod)n/=2;
        for(int s=1;s<=n;s++){
            float t=float(s)/n;
            V next=a+(b-a)*t-Y*(4*sag*t*(1-t));
            beam(prev,next,width,CABLE);
            prev=next;
        }
    }
    void ring(V p,float r,float w,float depth,int mat,int n,float fill=1.f,float offset=0,Q q={}){
        float step=TAU/n;
        float l=2*r*sine(step*.5f)/cosine(step*.5f)*fill;
        for(int s=0;s<n;s++){
            float a=offset+step*s;
            V dir={-sine(a),cosine(a),0};
            box(p+q.rot(dir*r),{l,w,depth},mat,.90f+hash(s*7561u)%180*.001f,q*axis(Z,a));
        }
    }
    void standard(V top,float w,float h,int side=0){
        if(lod>1)return;
        Q q=axis(Y,side*PI*.5f);
        box(top,{w*1.28f,w*.05f,w*.072f},GOLD,1,q);
        box(top-Y*(h*.5f),{w,h,.06f},FLAG,1,q);
        if(!lod){
            for(int s:signs){
                box(top+q.rot(X*(w*.44f*s))+Y*(.13f*w),{w*.036f,w*.26f,w*.042f},GOLD,1,q);
            }
        }
    }
    void spire(V p,float width,float height,int mat,int variant=0){
        float w=width,h=height;
        box(p+Y*(h*.5f),{w,h,w*.91f},mat,.88f+variant*.027f);
        if(lod>1)return;
        for(int s:signs){
            box(p+V{s*w*.43f,h*.48f,w*.45f},{w*.19f,h*1.04f,w*.25f},mat,1.13f);
            box(p+V{s*w*.43f,h*.48f,-w*.45f},{w*.14f,h*1.04f,w*.25f},mat,1.04f);
            box(p+V{0,h*.52f,s*w*.461f},{w*.40f,h*.92f,w*.06f},LOUVER,.75f);
            if(!lod){
                box(p+V{s*w*.49f,h*.54f,0},{w*.14f,h*1.02f,w*.28f},IRON,.9f);
                for(int l=0;l<3;l++)
                    box(p+V{s*w*.29f,h*(.3f+l*.26f),w*.506f},{w*.022f,h*.23f,w*.043f},GOLD);
            }
        }
        box(p+Y*(h*.983f),{w*1.2f,h*.049f,w*1.14f},BASALT);
        box(p+Y*h,{w*.73f,h*.11f,w*.61f},mat);
        if(!lod){
            for(int n=0;n<7;n++){
                float l=h*(.03f+.015f*(hash(n+variant*51)%7));
                box(p+V{w*.094f*(n-3),h+l*.5f,0},{w*.047f,l,w*.11f},IRON);
            }
            box(p+Y*(h*.156f),{w*1.18f,w*.28f,w},mat);
        }
    }
    // A Menger leaf has twenty cubes, but its four runs parallel to X
    // can each share a single collider. This makes a third level affordable
    // along the gallery floors, where the four-metre ports are traversable.
    void sponge(V p,float s,int depth,int mat,u32 salt){
        float sub=s/3.f;
        for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)for(int c=-1;c<=1;c++){
            if((a==0)+(b==0)+(c==0)>=2)continue;
            V pos=p+V{a*sub,b*sub,c*sub};
            u32 val=hash(salt+u32((a+1)*9+(b+1)*3+c+1));
            if(depth>1){
                bool fine=!lod && s>62.f && b==0;
                sponge(pos,sub,depth-1+int(fine),mat,val);
            }else{
                if(b&&c&&a)continue;
                // Keep the structural bearing faces in contact. A hairline
                // across an entire level used to let surveys see through it.
                V size{b&&c?s:sub,sub,sub};
                box(pos,size,mat,.918f+(val%137)*.001f);
            }
        }
    }
    #include "viaduct.hpp"
    void mass(){
        // Corner blocks occupy the canyons between routes. Empty macro cells
        // form very tall voids inside the lattice.
        u32 towerKey=keyOf(i,0,k);
        int type=cornerType(i,k);
        int y0=mod(j+int((towerKey>>4)%3),3);
        if(y0==1&&mod(i,3)==1&&mod(k,3)==1)return;
        if((key>>8)%13<2 && j!=0 && type!=2)return;
        if(i==-1&&j>0&&(k==-1||k==-2))return;
        if(j>0 && mod(i,3)==1&&mod(k,3)==2)return;
        reset(0,{81,0,81});
        int mat=(towerKey>>11)%5==1?BASALT:STONE;
        float s=type==2&&!chamber(i,j,k)?81.f:108.f;
        if(type<3){
            sponge({0,40,0},s,lod<2?2:1,mat,key);
            if(lod>1)return;
            for(int q=0;q<4;q++){
                reset(q*PI*.5f,{81,0,81});
                for(int side:signs){
                    float a=side*s*.365f;
                    box({a,40,s*.502f},{s*.035f,HEIGHT,s*.055f},BASALT);
                    if(!lod){
                        box({a,40,s*.535f},{s*.023f,HEIGHT,.62f},LOUVER);
                        box({a+s*.022f,40,s*.523f},{.27f,HEIGHT,.35f},IRON);
                        if(q%2==0) box({a,52,s*.54f},{.13f,33,.13f},GOLD);
                    }
                }
                box({0,40-s*.18f,s*.52f},{s*.69f,1.3f,s*.067f},STONE);
                if(!lod){
                    // Recessed coffers along the external piers. The mouths
                    // of all three orthogonal cuts remain open.
                    for(int side:signs){
                        float a=side*s*.195f;
                        box({a,40,s*.499f},{s*.044f,s*.456f,2.68f},SLATE);
                        box({a,40,s*.512f},{s*.019f,s*.397f,.47f},LOUVER);
                        box({a,40,s*.514f},{.16f,s*.257f,.34f},GOLD);
                    }
                    box({0,40+s*.181f,s*.505f},{s*.443f,2.14f,2.11f},BASALT);
                    box({0,40+s*.21f,s*.502f},{s*.405f,4.17f,1.7f},STONE);
                    if(type==1&&q==2)box({0,40+s*.225f,s*.516f},{s*.09f,s*.11f,1.7f},SEAL);
                }
            }
        }else{
            Rand r{towerKey};
            float w=type==3?20.f:33.f;
            for(int a=-1;a<=1;a++)for(int c=-1;c<=1;c++){
                if((a+c==0&&type==3)||(a==0&&c!=0&&type==4))continue;
                float h=r.range(78,132),ww=r.range(.59f,1)*w;
                spire({a*34.f,-18,c*33.f},ww,h,mat,r.i(5));
            }
            if(lod>1)return;
            for(int a=-1;a<=1;a+=2){
                box({0,32,a*31.f},{98,5,20},STONE);
                box({a*31.f,66,0},{14,5,102},STONE);
                if(!lod)chain({a*39.f,70,36},{-a*39.f,47,38},23,.19f);
            }
        }
    }
    void lamp(V p,float h){
        box(p+Y*(h*.5f),{.24f,h,.24f},BASALT);
        box(p+Y*h,{.26f,.13f,.26f},IRON);
        box(p+Y*(h+.214f),{.098f,.352f,.098f},IVORY);
        if(!lod){
            box(p+Y*.082f,{.36f,.168f,.36f},IRON);
            box(p+Y*(h+.416f),{.17f,.083f,.17f},GOLD);
        }
    }
    void span(bool east){
        reset(east?PI*.5f:0);
        const bool intro=(!i&&!j&&!k&&!east);
        const bool annex=!east&&inscription(i,j,k)>=0;
        const int t=int(hash(key+east)%5);
        const float w=intro?8.8f:t==1?5.4f:t==2?8.f:t==3?10.8f:6.4f;
        // The upper surface is shared across LODs so a distant cut and a local
        // traversal have the same floor plane.
        box({0,-1.11f,81},{w,2.22f,122},ROAD,1);
        box({0,-2.9f,81},{w*.61f,1.4f,122},BASALT,.91f);
        if(lod>=2)return;
        for(int s:signs){
            float x=(w*.5f-.07f)*s;
            box({x,-1.5f,81},{1.2f,2.5f,122},STONE,1.15f);
            box({x-.61f*s,.009f,81},{.067f,.018f,122},GOLD);
            if(!lod)box({x-.82f*s,.009f,81},{.027f,.018f,122},IRON);
            if(!lod){
                box({x+s*.49f,-1.23f,81},{.38f,.84f,122},LOUVER);
                box({x+s*.51f,-2.39f,81},{.39f,.14f,122},GOLD);
            }
            for(int n=0;n<10;n++){
                float z=26+12*n;
                if((!intro||n!=4)&&!(east&&s==-1&&n==4&&chamber(i,j,k))){
                    if((n+t)%4!=2 || (intro&&n<=3)){
                        const float gap=annex&&s==-1&&(n==2||n==3)?3.46f:0.f;
                        const float mid=z+(n==2?-.5f:.5f)*gap;
                        box({x,.20f,mid},{.52f,.40f,11.77f-gap},STONE,1.15f);
                        box({x,.435f,mid},{.61f,.085f,11.82f-gap},IRON);
                        if(!lod){
                            box({x,.845f,mid},{.118f,.11f,11.95f-gap},GOLD,.73f);
                            for(int h=-1;h<=1;h++)box({x,.607f,mid+(3.85f-.31f*gap)*h},{.11f,.46f,.13f},IRON);
                        }
                    }
                }
                if((n%2==0||!lod)&&!(annex&&s==-1&&n==3)){
                    box({x,-1.23f,z-6},{1.04f,3.72f,1.21f},STONE);
                    if(n==0||n==8||(!intro&&n==4))lamp({x,.63f,z-6},.76f);
                }
                if(!lod&&n%2){
                    box({x-.36f*s,-3.26f,z},{2.5f,2.18f,2.9f},BASALT);
                    beam({x,-2.13f,z-6},{x,-5.4f,z},.59f,IRON);
                    beam({x,-2.13f,z+6},{x,-5.4f,z},.59f,IRON);
                }
            }
        }
        if(!lod){
            for(int n=0;n<=20;n++){
                float z=21+n*6.f;
                box({0,.006f,z},{w-.68f,.012f,.047f},IRON,.85f);
                if(n%3==1)for(int s:signs){
                    box({s*(w*.5f-.86f),.012f,z},{.48f,.02f,.24f},IRON);
                    box({s*(w*.5f-.85f),.025f,z},{.184f,.016f,.082f},GOLD);
                }
            }
        }
        if(intro){
            // The arrival terrace seen from the first-person camera.
            box({0,-2.11f,75},{28,4.2f,21},ROAD);
            box({0,-5.32f,75},{20,3,18},BASALT);
            for(int s:signs){
                box({s*13.f,-2.2f,75},{2.4f,5.5f,21.7f},STONE);
                for(int n=0;n<2;n++){
                    float z=65.5f+n*19;
                    box({s*11.4f,2.f,z},{2.29f,31,2.67f},STONE);
                    box({s*10.11f,4.f,z},{.44f,25,1.51f},BASALT);
                    box({s*9.84f,6.5f,z},{.08f,12,.219f},GOLD);
                    box({s*11.4f,.84f,z},{3.15f,1.71f,3.41f},BASALT);
                    if(!n)chain({s*11.4f,15,z},{s*8.6f,9,41},5.7f,.058f);
                }
                box({s*8.8f,.19f,65},{7.1f,.39f,.85f},STONE);
                lamp({s*5.65f,.39f,65},.77f);
                box({s*8.7f,-.46f,86},{7.9f,1.4f,1.5f},STONE);
                box({s*6.15f,-.84f,41},{6,1.65f,5},ROAD);
                thresholdPier(s);
            }
        }else{
            for(int n=0;n<(t==3?4:2);n++){
                float z=43+n*(t==3?25:77);
                for(int s:signs){
                    box({s*(w*.5f+1),-9,z},{2.4f,30,3.1f},STONE,.91f);
                    box({s*(w*.5f+1),5.5f,z},{2.76f,1,3.5f},BASALT);
                    if(!lod&&n==0)box({s*(w*.5f+1),2.84f,z+1.57f},{.24f,4.2f,.12f},IRON);
                    if(t==2||t==4)beam({s*(w*.5f+1),-4,z},{s*34.f,23,z},1.35f,STONE,1.48f);
                }
                if(t==1||t==3)box({0,6.3f,z},{w+5,1.9f,3.18f},BASALT);
                if(t==1)ring({0,4.48f,z},4,.68f,.84f,GOLD,28,.97f);
            }
        }
        if(!intro&&t==2){
            box({0,7.1f,81},{w+4,2.1f,81},STONE);
            for(int n=0;n<10;n++)for(int s:signs)
                if(!(annex&&s==-1&&n==1))box({s*(w*.5f+.5f),2.3f,46.f+n*8},{1.8f,9,1.8f},STONE);
        }
        for(int z=39;z<143;z+=83){
            float d=float(z);
            float edge=w*.5f+6.34f;
            box({0,-7,d},{w+17,3,7.2f},BASALT);
            for(int s:signs){
                float ex=s*edge;
                box({ex,-52,d},{3.15f,97,4.57f},STONE,.85f);
                box({ex,-8,d},{4.65f,4.42f,6.6f},BASALT);
                box({ex,-95,d},{4.39f,5.1f,5.34f},BASALT,.75f);
                beam({ex,-23,d},{0,-7,d},2.22f,STONE,3.82f);
                if(!lod){
                    box({ex-1.24f*s,-51,d+2.36f},{.38f,73,.53f},IRON,.81f);
                    box({ex-1.28f*s,-24,d+2.66f},{.064f,17,.088f},GOLD);
                    box({ex,-51,d+2.32f},{1.23f,69,.19f},LOUVER);
                    for(int q=0;q<3;q++)
                        box({ex,-37.f-q*22,d},{4.04f,1.91f,5.87f},BASALT);
                }
            }
        }
    }
    void lateral(int side){
        // Stairs out from each landing to a cantilevered observation gallery.
        reset(0);
        float s=float(side);
        for(int n=0;n<28;n++){
            float y=(n+1)*.25f;
            box({s*16.5f,y-1,-9.25f-n*.49f},{5.0f,2,.51f},STONE,.97f);
        }
        for(float x:rails)
            beam({s*x,-.6f,-9.f},{s*x,6.4f,-23},.52f,BASALT,.66f);
        box({s*24,5.89f,-27},{21,2.22f,8.2f},ROAD);
        box({s*32,5.89f,-47},{5.6f,2.22f,36},ROAD);
        box({s*24,7.32f,-31},{21,.68f,.68f},STONE);
        lamp({s*14,7,-24.4f},1.36f);
        if(!lod)lamp({s*31,7,-51},1.18f);
        box({s*32,-24,-27},{4.4f,60,4.4f},BASALT);
    }
    void lift(){
        V p{11.3f,0,11.34f};
        box(p-Y*.03f,{6.7f,.15f,6.7f},BASALT);
        if(lod!=0)return;
        ring(p+Y*.076f,2.52f,.22f,.064f,GOLD,32,.91f,0,axis(X,PI*.5f));
        ring(p+Y*.078f,1.96f,.075f,.058f,MINT,24,.87f,0,axis(X,PI*.5f));
        for(int s:signs){
            box(p+V{s*2.91f,1.62f,0},{.6f,3.6f,.62f},BASALT);
            box(p+V{s*2.91f,1.62f,.326f},{.13f,2.91f,.06f},MINT);
            box(p+V{s*2.91f,3.43f,0},{.72f,.22f,.72f},GOLD);
        }
    }
    void foldGate(){
        // Violet lintel on the south-west corner of a square. All joints and
        // keystones have collision and can be removed independently.
        reset(0,{-8.86f,0,8.135f});
        box({0,.045f,0},{6.83f,.12f,2.36f},BASALT);
        box({0,.119f,0},{4.68f,.035f,.85f},GOLD);
        box({0,.144f,0},{4.64f,.026f,.103f},GLASS);
        box({0,5.82f,0},{6.47f,.79f,1.71f},BASALT);
        box({0,6.32f,0},{6.86f,.22f,2.02f},GOLD);
        box({0,6.56f,0},{6.45f,.28f,1.54f},STONE);
        for(int s:signs){
            box({s*2.728f,2.71f,0},{.81f,5.41f,1.43f},BASALT);
            box({s*3.246f,2.73f,0},{.31f,5.34f,1.72f},PALE);
            box({s*2.24f,2.76f,0},{.16f,5.47f,.35f},GOLD);
            box({s*2.142f,2.76f,0},{.043f,5.47f,.083f},GLASS);
            box({s*2.93f,.42f,0},{1.46f,.61f,1.99f},STONE);
            box({s*2.93f,.81f,0},{1.46f,.16f,1.92f},GOLD);
            box({s*2.93f,5.16f,0},{1.46f,.54f,1.93f},STONE);
            box({s*2.93f,4.82f,0},{1.46f,.14f,1.92f},GOLD);
        }
        // The two bright keystones lie on the door plane on opposite jambs.
        for(int face:signs){
            const float d=float(face);
            box({0,5.53f,d*.87f},{5.69f,.088f,.106f},GOLD);
            box({0,5.66f,d*.89f},{4.76f,.032f,.06f},GLASS);
            box({0,5.95f,d*.881f},{1.02f,1.02f,.28f},GOLD,1,axis(Z,.785f));
            box({0,5.95f,d*1.04f},{.823f,.823f,.12f},OBSIDIAN,1,axis(Z,.785f));
            box({0,5.95f,d*1.13f},{.46f,.46f,.19f},GLASS,1,axis(Z,.785f));
            if(!lod){
                ring({0,5.95f,d*.92f},.87f,.058f,.09f,GOLD,24,.83f);
                for(int s:signs){
                    box({s*2.71f,2.78f,d*.744f},{.15f,3.87f,.094f},GOLD);
                    box({s*2.71f,2.78f,d*.804f},{.046f,3.82f,.04f},GLASS);
                    box({s*2.71f,2.78f,d*.85f},{.44f,.44f,.18f},GOLD,1,axis(Z,.785f));
                    box({s*2.71f,2.78f,d*.96f},{.242f,.242f,.1f},GLASS,1,axis(Z,.785f));
                    for(int j=0;j<7;j++)
                        box({s*(1.17f+j*.214f),5.93f,d*.91f},{.074f,j%3?.19f:.43f,.078f},GOLD,1,axis(Z,s*.32f));
                }
                for(int j=0;j<3;j++)
                    box({0,.022f,d*(1.67f+.349f*j)},{3.88f-.72f*j,.034f,.073f},j==1?GLASS:GOLD);
            }
        }
    }
    void plaza(){
        reset();
        box({0,-2,0},{42,4,42},ROAD);
        box({0,-6.1f,0},{34,4.2f,34},BASALT);
        box({0,-12,0},{25,8,25},STONE);
        if(lod<2)for(int n=0;n<4;n++){
            reset(n*PI*.5f);
            box({0,-51,10},{3,78,3},BASALT);
            beam({0,-42,10},{0,-8,18.8f},2,STONE);
            box({0,-93,10},{4.1f,7,4.1f},IRON);
        }
        if(lod>1)return;
        for(int q=0;q<4;q++){
            reset(q*PI*.5f);
            for(int s:signs){
                box({s*14.66f,-.85f,20.9f},{11.83f,2.46f,.91f},STONE);
                if(!lod){
                    box({s*14.66f,.44f,20.9f},{11.75f,.17f,.94f},IRON);
                    lamp({s*9.4f,.5f,20.9f},1.2f);
                }
            }
            box({18.8f,-52,18.8f},{3.16f,108,3.16f},STONE);
            if(!lod)box({18.8f,2.16f,18.8f},{3.4f,.59f,3.4f},BASALT);
            beam({7,-19,7},{18,-3,18},3.f,BASALT);
            if(!lod){
                box({0,.012f,18},{14,.024f,.085f},GOLD);
                box({0,.012f,17.7f},{14,.024f,.045f},GOLD);
            }
        }
        reset();
        lift();
        if(lod<2)lateral((key%2||!kind)?1:-1);
        reset();
        if(!lod){
            for(int q=0;q<4;q++)box({0,.018f,0},{16-q*.22f,.029f,.15f},GOLD,1,axis(Y,q*PI*.25f));
            ring({0,.015f,0},7.5f,.12f,.04f,GOLD,40,.94f,0,axis(X,PI*.5f));
        }
    }
    #include "eclipse.hpp"
    void landmark(){
        if(lod>=2)return;
        reset();
        if(kind==0){wheel();return;}
        if(kind==1){ // Counterweighted library
            for(int s:signs){
                spire({s*17.f,-24,-10},5.3f,78,PALE);
                for(int n=0;n<6;n++){
                    float x=s*(7.f+1.52f*n);
                    box({x,22,-8.f+.62f*n},{1.08f,23.f+n*3,2.4f},n%2?BASALT:STONE);
                    box({x,24,-6.73f+.62f*n},{.12f,12.f+n*2,.22f},GOLD);
                }
                box({s*17.f,28,-6.75f},{.26f,21,.21f},GOLD);
            }
            box({0,46,-9},{41,4,8},BASALT);
            chain({-17,49,-6},{17,49,-6},20,.21f);
        }else if(kind==2){ // Stacked, orthogonal aqueducts
            for(int q=0;q<4;q++){
                reset(q*PI*.5f);
                float y=8+q*8.f;
                box({0,y,-14},{38,3.2f,7},STONE);
                for(int s:signs){
                    box({s*5.41f,y*.5f,-14},{2.21f,y,3.31f},BASALT);
                    beam({s*5.41f,y-6,-14},{s*3.f,y-1,-14},1.78f,STONE,3.24f);
                }
                box({0,y+.45f,-10.4f},{37,.15f,.24f},MINT);
                box({0,y-.2f,-10.4f},{32,.77f,.24f},LOUVER);
            }
        }else if(kind==3){
            ring({0,19.84f,-3},15,3.45f,5.1f,STONE,24,.98f);
            ring({0,19.84f,-3},12.9f,.32f,5.6f,MINT,32,.925f);
            ring({0,19.84f,-3},17.4f,.68f,1.4f,GOLD,32,.95f,0,axis(Y,.53f));
            for(int s:signs)spire({s*16.f,-38,-3},4.5f,60,STONE,2);
        }else if(kind==4){
            for(int n=0;n<16;n++){
                float a=n*PI/8.f;
                if(n%4!=0&&n!=2)spire({16*sine(a),-12,16*cosine(a)},3,39.f+(n%3)*6,STONE,n%3);
            }
            ring({0,24,0},16,3.6f,4.4f,BASALT,16,1,0,axis(X,PI*.5f));
            ring({0,21.6f,0},15,.22f,.55f,EMBER,16,1,0,axis(X,PI*.5f));
        }else if(kind==5){
            sponge({0,25,0},36,lod?1:2,PALE,key);
            for(int s:signs)box({s*14.6f,4,-13},{2.72f,8.1f,3.16f},BASALT);
        }else{
            for(int n=0;n<23;n++){
                float y=6.f+1.27f*n;
                box({0,y,0},{29,.72f,3.8f},n%3==0?BASALT:STONE,1,axis(Y,n*.24f));
            }
            for(int s:signs)spire({s*17.f,-18,-11},4,76,STONE,2);
            chain({-17,55,-11},{17,55,-11},14,.28f);
        }
    }
    #include "vault.hpp"
    #include "ciel.hpp"
    #include "ferry.hpp"
    #include "circuit.hpp"
    #include "tailrace.hpp"
    #include "littoral.hpp"
    #include "leviathan.hpp"
    #include "seals.hpp"
    #include "skyworks.hpp"
    void generate(){
        key=keyOf(i,j,k);kind=district(i,j,k);
        mass();
        if(chamber(i,j,k)){
            arcade();
            if(lod<2){
                crossGallery(false);
                crossGallery(true);
            }
        }
        if(landing(i,j,k)){
            if(route(i,j,k,true))span(true);
            if(route(i,j,k,false))span(false);
            int sigil=inscription(i,j,k);
            if(sigil>=0)sealedHouse(sigil);
            plaza();
            landmark();
            upper();
            observatory();
            if(lod<=1&&foldPair(i,j,k))foldGate();
        }else suspended();
    }
};
