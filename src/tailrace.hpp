// Both faces of the ocean share the same structural rules. The upper face is
// built with the inverted local frame in City::box, including every bolt and rail.
void strandPylon(V p,float height,float radius,bool broken){
    const int tiers=hi(2,int(height/12));
    float step=height/tiers;
    for(int side:signs){
        for(int along:signs){
            V base=p+V{side*radius,0,along*radius*.77f};
            if(broken&&side==1&&along==1){
                box(base+Y*(height*.41f),{radius*.19f,height*.82f,radius*.22f},RUST);
                beam(base+Y*(height*.82f),base+V{radius*.41f,height*.91f,-.28f},.37f,STEEL);
            }else{
                box(base+Y*(height*.5f),{radius*.22f,height,radius*.22f},STEEL);
                if(!lod)for(int k:signs)box(base+V{k*radius*.093f,height*.5f,0},{.11f,height,radius*.29f},IRON);
            }
        }
    }
    if(lod>1)return;
    for(int k=0;k<tiers;k++){
        V v=p+Y*(step*k);
        for(int side:signs){
            if(broken&&k==tiers-1&&side>0)continue;
            float w=k%2?radius:-radius;
            int mat=k%4==0?RUST:STEEL;
            beam(v+V{w,0,side*radius*.77f},v+V{-w,step,side*radius*.77f},.258f,mat);
            beam(v+V{side*radius,0,w*.77f},v+V{side*radius,step,-w*.77f},.239f,mat);
            if(!lod)beam(v+V{-w,0,side*radius*.77f},v+V{w,step,side*radius*.77f},.143f,IRON);
        }
        box(v,{radius*2.39f,.417f,radius*1.93f},STEEL);
    }
}
void ironRoad(){
    // Rail viaducts, braced every 18 metres. There is always a narrow line
    // between platforms even if one carriageway has fallen into the sea.
    reset(0,{0,0,162});
    box({0,-1.72f,0},{42,3.39f,28},BASALT);
    box({0,-.216f,0},{41.9f,.432f,27.9f},ROAD);
    box({0,-.54f,-18},{10.3f,1.08f,9.22f},STEEL);
    box({0,-.54f,18},{10.3f,1.08f,9.22f},STEEL);
    if(lod>=2){
        box({162,-.93f,0},{282,1.84f,8.8f},STEEL);
        return;
    }
    Rand r{hash(key^0x67f02u)};
    for(int s:signs){
        box({s*14.35f,-.63f,-9.97f},{12.5f,1.25f,6.91f},SLATE);
        box({s*15.4f,-.86f,10.6f},{10.7f,1.7f,5.17f},STEEL);
        box({s*19.4f,1.75f,-12.52f},{1.21f,5.27f,1.04f},BASALT);
        beam({s*19.4f,4.14f,-12.54f},{s*18.7f,6.05f,-12.48f},.29f,STEEL);
        box({s*18.7f,6.08f,-12.47f},{.5f,.186f,.5f},IVORY);
        if(!lod){
            for(int n=0;n<10;n++){
                float x=s*(6.84f+n*1.28f);
                if(n==2||n==3)continue;
                box({x,.58f,-13.42f},{.092f,1.16f,.096f},n%3?STEEL:RUST);
            }
            box({s*14.76f,1.11f,-13.42f},{7.04f,.067f,.091f},STEEL);
            box({s*7.47f,1.11f,-13.42f},{1.49f,.073f,.091f},RUST);
            box({s*14.76f,.56f,-13.42f},{7.04f,.048f,.058f},RUST);
            for(int n=0;n<5;n++){
                float x=s*(6.21f+n*2.19f);
                box({x,.011f,-11.46f},{1.21f,.033f,.143f},GOLD,.82f);
            }
            for(int n=0;n<21;n++){
                V p{s*r.range(9.04f,19.05f),.036f,r.range(5.54f,11.67f)};
                box(p,{r.range(.08f,1.41f),r.range(.11f,.53f),r.range(.14f,.7f)},n%4?SLATE:RUST,
                    r.range(.61f,1.f),axis(Y,r.range(-2,2))*axis(X,r.range(-.38f,.41f)));
            }
        }
    }
    // An accessible relay on the shore. It is instanced with its platform
    // so a missing slab leaves a real break beneath the resonator.
    box({6.4f,.077f,3.7f},{3.95f,.154f,3.87f},BASALT);
    ring({6.4f,.17f,3.7f},1.71f,.11f,.077f,GOLD,16,.91f,0,axis(X,PI*.5f));
    box({-6.7f,.13f,4.2f},{2.4f,.26f,1.98f},STEEL);
    if(!lod){
        for(int s:signs)for(int track:signs){
            float z=s*1.95f+track*.76f;
            box({0,.058f,z},{41.92f,.116f,.114f},STEEL);
            for(int n=-8;n<=8;n++)box({n*2.39f,.025f,z},{.233f,.05f,1.16f},IRON);
        }
        for(int n=-4;n<=4;n++){
            box({2.48f*n,.011f,8.17f},{1.91f,.024f,.084f},GOLD,.65f);
            box({2.48f*n,.015f,-7.27f},{1.97f,.029f,.082f},GOLD,.61f);
        }
        for(int a=0;a<3;a++){
            V p{-14.8f+a*1.16f,.53f,6.9f+a*.59f};
            box(p,{.89f,1.04f,.85f},HULL,.73f,axis(Y,.09f*a));
            box(p+Y*.51f,{.97f,.06f,.92f},STEEL);
        }
    }
    const float period=282.f/16;
    int ruin=3+r.i(9);
    for(int q=0;q<16;q++){
        float mid=21+(q+.5f)*period,left=mid-period*.5f;
        bool torn=q==ruin||q==ruin+1;
        box({mid,-.476f,-1.94f},{period,.952f,4.11f},STEEL);
        if(!torn)box({mid,-.41f,2.13f},{period,.82f,4.09f},SLATE);
        else{
            for(int s:signs){
                V p{mid+s*period*.24f,-.97f,1.78f};
                box(p,{period*.41f,.68f,3.69f},STEEL,.86f,axis(X,r.range(-.89f,-.45f)));
                if(!lod){
                    for(int n=0;n<7;n++)beam(p+X*r.range(-2.83f,2.83f),p+V{r.range(-3.2f,3.2f),r.range(-2.f,.7f),3.1f},.064f,RUST);
                }
            }
        }
        for(int s:signs){
            if(s>0&&torn)continue;
            box({mid,-1.18f,s*3.74f},{period,1.7f,.342f},IRON);
            if(!lod){
                box({mid,-.318f,s*3.74f},{period,.097f,.59f},STEEL);
                for(int rail:signs)box({mid,.058f,s*1.95f+rail*.76f},{period,.116f,.114f},STEEL);
                for(int cut=0;cut<7;cut++){
                    float x=left+period*(cut+.5f)/7;
                    box({x,.018f,s*1.95f},{.25f,.045f,3.02f},IRON);
                    if((cut&1)==0&&r.i(7)!=1)box({x,.38f,s*3.96f},{.087f,.76f,.081f},RUST);
                }
                box({mid,.777f,s*3.96f},{period-.087f,.076f,.05f},STEEL);
            }
        }
        if(q%2==0&&!torn){
            float h=r.range(7.67f,9.3f);
            for(int s:signs)box({left,h*.5f-1.7f,s*4.84f},{.31f,h+3.41f,.38f},STEEL);
            if(!lod){
                for(int s:signs)beam({left,h-3.68f,s*4.84f},{left,h-1.7f,s*1.85f},.116f,STEEL);
                for(int s:signs)chain({left,h-2,s*2.09f},{left+period*2,h-2,s*2.09f},.67f,.046f,7);
            }
            box({left,h-1.76f,0},{.47f,.42f,11.14f},IRON);
            box({left,-2.09f,0},{3.91f,3.22f,11.3f},BASALT);
        }
    }
}
void seaCrown(int variant){
    // Two railway yards, one on the sea bed and the other 68 m above it.
    // A steel footbridge and the remains of the station clock mark the ascent.
    reset();
    const bool near=lod<2,fine=!lod;
    const u32 age=key^0x3167aa73u;
    auto wear=[&](int a,int b,int c){return seed3(a,b,c,age);};
    box({0,-1,0},{8.8f,2,289},ROAD);
    box({0,26.9f,76},{110,2.2f,10},STONE);
    box({0,67.24f,-21},{52,1.52f,8.3f},SLATE);
    // Each approach has a clear 4 m lane. The service stairs beyond the
    // clock climb to the strip of continuous floor between missing panels.
    auto ramp=[&](float x,float y,float z,float rise,float run){
        V a{x,y,z},d{0,rise,-run},m=a+d*.5f;
        Q q=along(unit(-d));
        V up=q.rot(Y);
        float length=len(d);
        box(m-up*.42f,{5.4f,.84f,length+.086f},STEEL,1.15f,q);
        if(!near)return;
        for(int e:signs){
            V edge=X*(e*2.57f);
            box(m+edge-up*.84f,{.32f,2.15f,length},IRON,1,q);
            box(m+edge+Y*1.19f,{.15f,.14f,length},STEEL,1.21f,q);
            box(m+edge*.83f+up*.018f,{.13f,.037f,length},GOLD,.87f,q);
            if(fine)box(m+edge+Y*.68f,{.078f,.071f,length},RUST,1,q);
            for(int n=0;n<24;n+=fine?1:3){
                V p=a+d*((n+.5f)/24)+edge;
                box(p+Y*.69f,{.134f,1.07f,.134f},n%5?STEEL:RUST);
                if(!fine||n%3!=1)continue;
                box(p+Y*1.19f,{.297f,.22f,.3f},IRON);
                box(p+Y*1.34f,{.158f,.112f,.164f},IVORY);
                box(p-up*1.45f,{.48f,1.12f,.41f},STEEL,1,q);
            }
        }
        if(fine)for(int n=0;n<68;n++)
            box(a+d*((n+.5f)/68)+up*.012f,{4.46f,.031f,.093f},n%8?IRON:GOLD,.8f,q);
    };
    for(int s:signs){
        box({s*8.6f,-.68f,138.5f},{10,1.36f,9},SLATE);
        ramp(s*10,0,134,28,53);
        ramp(s*21,28,71,40,87.85f);
        box({s*21.f,67.16f,-73.5f},{6.94f,1.68f,105},STEEL);
        box({s*21.f,67.2f,78},{7,1.6f,12},STEEL);
        // The heavy portal frames repeat every third bay. Tall machinery
        // houses sit behind the first pair, clear of the lateral view.
        for(int n=0;n<=5;n++){
            float z=84-n*42.f;
            float x=56.f*s;
            box({x,30,z},{7.5f,72,9.6f},BASALT);
            beam({x,39,z},{x-20*s,64,z},3.14f,STEEL,4.47f);
            if(lod>2)continue;
            beam({x,43,z},{x+21*s,64,z},2.41f,STEEL,3.07f);
            box({x,2,z},{12.1f,13,14},STONE,.76f);
            box({x,61,z},{15,6,11},STEEL);
            box({x,43,z},{11,2.88f,13},SLATE);
            if(!near)continue;
            for(int e:signs){
                box({x,28,z+4.9f*e},{4.14f,46,.54f},LOUVER);
                box({x,28,z+5.2f*e},{.46f,45,.35f},STEEL,1.28f);
                box({x-s*3.82f,31,z+e*3.72f},{1.62f,53,2.04f},STONE,.84f);
                beam({x-1.64f*s,46,z+e*3.8f},{x-21*s,65,z+e*3.8f},.8f,IRON);
                if(!fine)continue;
                box({x-4.6f*s,26,z+e*3.34f},{.36f,36,.51f},RUST);
                for(int b=0;b<6;b++){
                    V p{x,10+b*5.8f,z+e*5.12f};
                    box(p,{7.67f,.28f,.52f},STEEL);
                    box(p+X*(3.67f*s),{.23f,.47f,.52f},GOLD,.84f);
                }
            }
            if(n<5){
                chain({x-s*4,43,z},{x-s*4,43,z-42},8.28f,.26f,10);
                if(fine)chain({x-s*4.36f,43,z},{x-s*4.36f,43,z-42},9.69f,.122f,12);
            }
        }
        for(int n=0;n<3;n++){
            V p{s*(53.f+4*n),-4,63.f-84*n};
            float h=39+wear(s,n,4)%19;
            box(p+Y*(h*.5f),{20,h,29.1f},HULL,.94f);
            box(p+V{s*7.f,h*.61f,4},{9.42f,h*1.21f,16},SLATE);
            if(lod>2)continue;
            box(p+Y*h,{23.4f,1.35f,31},STONE);
            box(p+V{-6.f*s,h+3,6},{9,6,14},HULL);
            if(!near)continue;
            int floors=int(h/6);
            for(int l=0;l<floors;l++){
                V m=p+Y*((l+.5f)*h/floors);
                box(m-X*(s*10.07f),{.48f,3.13f,25.1f},LOUVER,.78f);
                box(m+Z*14.67f,{18,2.78f,.37f},LOUVER);
                box(m+Y*1.99f,{21.69f,.52f,30.85f},STONE,.79f);
                if(fine)for(int b=-4;b<5;b++){
                    V a=m+V{-10.28f*s,0,b*2.66f};
                    box(a,{.31f,3.2f,.18f},STEEL);
                    if(wear(l,s*n,b)%9==0)box(a+Z*1.23f,{.08f,2.38f,2.15f},WINDOW);
                }
            }
            for(int e:signs){
                box(p+V{-10.6f*s,h*.5f,e*12.93f},{1.6f,h,2.67f},STONE,.87f);
                box(p+V{e*8.34f,h*.5f,15.55f},{1.8f,h,1.96f},SLATE);
                if(!fine)continue;
                for(int b=0;b<3;b++){
                    float ht=h+13.f-b*5.1f;
                    V foot=p+V{e*6.29f,0,15+b*.67f};
                    box(foot+Y*(ht*.5f),{.68f,ht,.59f},b?STEEL:RUST);
                    box(foot+Y*ht,{.92f,.66f,.78f},IRON);
                }
            }
        }
    }
    // A 14 m module shared by the Warren girders and the patchwork of
    // chalk-white soffits. Reserve two open shafts for the inclined tracks.
    for(int n=0;n<=15;n++){
        float z=84-n*14.f;
        bool main=n%3==0;
        auto chord=[&](float y,float thickness,float width,int mat){
            if(n==6||n==7){
                box({0,y,z},{28,thickness,width},mat);
                for(int s:signs)box({s*56.f,y,z},{56,thickness,width},mat);
            }else box({0,y,z},{168,thickness,width},mat);
        };
        if(main||lod<3)chord(main?62.8f:65.5f,main?2.08f:.88f,main?1.54f:.52f,STEEL);
        if(lod>2)continue;
        if(main&&near){
            chord(60.36f,.68f,1.16f,IRON);
            chord(66.36f,.83f,1.04f,SLATE);
            for(int a=-12;a<12;a++){
                float x=a*7.f;
                if(n==6&&ab(x+3.5f)>14&&ab(x+3.5f)<28)continue;
                beam({x,60.36f,z},{x+3.5f,66.4f,z},.45f,STEEL,.63f);
                beam({x+3.5f,66.4f,z},{x+7,60.36f,z},.45f,STEEL,.63f);
                if(fine){
                    box({x,60.36f,z},{1.32f,1.04f,1.44f},STEEL);
                    box({x+3.5f,66.36f,z},{1.29f,1.27f,1.47f},STEEL);
                }
            }
        }
        if(n==15)continue;
        for(int a=-6;a<6;a++){
            float x=14*a+7.f;
            const u32 h=wear(a,n,11);
            bool shaft=ab(x)==21;
            bool torn=(h%10<4)||(ab(x)<14&&n+variant>9&&n+variant<13);
            if(!shaft&&!torn){
                bool deep=(h>>10)%8==1;
                float t=deep?5.7f:1.35f;
                box({x,68-t*.5f,z-7},{13.77f,t,13.77f},deep?HULL:PALE,.86f+.017f*((h>>4)%16));
                if(!near)continue;
                box({x,67.81f-t,z-7},{12.41f,.47f,12.44f},deep?STEEL:STONE,1.13f);
                if(!fine)continue;
                for(int e:signs){
                    box({x+e*5.49f,67.54f-t,z-7},{.21f,.24f,12.68f},IRON);
                    box({x,67.51f-t,z-7+e*5.92f},{12.31f,.32f,.27f},STEEL);
                }
                if(deep){
                    box({x,67.31f-t,z-7},{8.73f,.74f,7.15f},LOUVER);
                    for(int e=-4;e<=4;e++)box({x+e*.93f,66.87f-t,z-7},{.18f,.26f,7.31f},STEEL);
                }
            }else if(near&&(!shaft||n<1||n>7)){
                beam({x-7,65.51f,z},{x+7,65.51f,z-14},.29f,STEEL);
                if(fine||h%3)beam({x+7,65.51f,z},{x-7,65.51f,z-14},.25f,IRON);
                if(fine&&!shaft&&(h>>8)%5==1){
                    chain({x-7,65,z-14},{x+7,65,z-14},7.f+(h>>12)%12,.12f,12);
                    beam({x+5.21f,65,z-14},{x+6.37f,56,z-10},.46f,RUST);
                }
            }
        }
    }
    // Box rails and diagonal ties run in the long direction. The two
    // tall outer trusses cast a serrated shadow onto the upper train bed.
    for(int a=-6;a<=6;a++){
        float x=14.f*a;
        if(lod>2&&a%2)continue;
        bool outer=ab(x)>68;
        box({x,65.1f,-21},{outer?1.52f:.8f,2.98f,210},STEEL);
        if(!near)continue;
        box({x,63.65f,-21},{1.8f,.31f,210},IRON);
        box({x,66.48f,-21},{1.76f,.32f,210},SLATE);
        if(outer)box({x,78.11f,-21},{1.84f,1.22f,210},STEEL);
        for(int n=0;n<15;n++){
            float z=84-14.f*n;
            if(outer){
                box({x,71.81f,z},{1.07f,12.67f,1.21f},IRON);
                beam({x,78.1f,z},{x,66.1f,z-14},.76f,STEEL);
                if(fine)beam({x,78.1f,z-14},{x,66.1f,z},.51f,RUST);
            }else if(fine){
                box({x,65.14f,z},{1.62f,3.17f,1.73f},STEEL);
                box({x,64.38f,z-7},{1.18f,1.57f,.31f},IRON);
            }
        }
    }
    if(lod>2){
        for(int s:signs)box({s*51.f,66.9f,-21},{59,2.1f,210},SLATE);
        return;
    }
    // A two-ribbed arch in repeated cast segments. The light clock face
    // under it is a sight line to the bridge from the station forecourt.
    for(int s:signs){
        float x=38.f*s;
        box({x,10,76},{6.76f,32,11.74f},STONE);
        box({x,8.65f,76},{9.54f,4.82f,12.63f},BASALT);
        box({x,26.5f,76},{9.42f,3.91f,11.29f},SLATE);
        if(!near)continue;
        box({x,25.78f,76},{10.41f,.47f,12.44f},IRON);
        box({x,15.61f,82},{3.8f,11.1f,.58f},LOUVER);
        for(int e:signs){
            box({x+e*2.69f,15.47f,81.85f},{.98f,26,.87f},SLATE);
            box({x+e*2.69f,14.93f,82.28f},{.178f,18.96f,.22f},GOLD);
            float z=76+e*4.85f;
            box({0,25.87f,z},{110,.73f,1.14f},STEEL);
            for(int a=0;a<12;a++){
                float u=a/12.f,v=(a+1)/12.f;
                V from{x*u,24.38f-13*u*u,z},to{x*v,24.38f-13*v*v,z};
                beam(from,to,1.86f,STONE,1.67f,1.12f);
                float rise=26-from.y;
                box(from+Y*(.5f*rise),{1.19f,rise,1.37f},STONE,.93f);
                if(!fine)continue;
                beam(from-Y*.94f,to-Y*.94f,.29f,IRON,2.05f);
                beam(from+Y*.76f,to+Y*.76f,.23f,STEEL,1.89f);
                box(from,{1.02f,2.17f,2.11f},SLATE,1.16f);
                if(e==1&&a%2==1)box(from-Z*4.85f,{1.11f,.89f,9.71f},STEEL);
            }
        }
        // Signal gantry. Two lit semaphore arms flank the clear central pad.
        float q=4.92f*s;
        box({q,30.64f,79.24f},{.56f,7.42f,.57f},STEEL);
        box({q,28.43f,79.24f},{1.09f,1.31f,1.11f},BASALT);
        box({q,33.74f,79.24f},{1.45f,2.42f,1.32f},IRON);
        box({q,34.23f,79.24f},{.89f,.82f,1.39f},MINT);
        box({q,33.23f,79.24f},{.73f,.71f,1.41f},OBSIDIAN);
        Q arm=axis(Z,s*.47f);
        box({q+s*1.72f,32.64f,79.68f},{4.2f,.61f,.21f},CARMINE,1,arm);
        box({q+s*2.76f,33.17f,79.68f},{.62f,.64f,.23f},PALE,1,arm);
        for(int e:signs){
            float z=76+e*4.76f;
            // Gaps in the parapet line up with the two pairs of ramps.
            float lane=e>0?10:21;
            for(int a=0;a<2;a++){
                float left=a?lane+2.89f:0,right=a?39.f:lane-2.89f;
                float mid=.5f*(right+left)*s;
                box({mid,28.15f,z},{right-left,.31f,.43f},STEEL);
                box({mid,29.07f,z},{right-left,.13f,.17f},GOLD);
                if(fine){
                    box({mid,28.67f,z},{right-left,.076f,.092f},IRON);
                    int bars=int((right-left)*.74f);
                    for(int l=0;l<=bars;l++)
                        box({s*mix(left,right,float(l)/bars),28.61f,z},{.108f,.91f,.105f},STEEL);
                }
            }
        }
    }
    V face{0,22.63f,82.58f};
    for(int a=0;a<4;a++)box(face,{2.57f,6.2f,.94f},SLATE,1.11f,axis(Z,a*PI*.25f));
    if(!near)return;
    ring(face,3.26f,.52f,1.43f,IRON,fine?32:16);
    ring(face+Z*.68f,3.06f,.13f,.18f,GOLD,fine?32:16);
    for(int n=0;n<12;n++){
        Q q=axis(Z,n*PI/6);
        box(face+q.rot(Y*2.52f)+Z*.54f,{.134f,n%3?.41f:.79f,.19f},IVORY,.97f,q);
    }
    for(int s:signs){
        Q q=axis(Z,s>0?1.14f:-.39f);
        float l=s>0?1.74f:2.31f;
        box(face+q.rot(Y*(l*.5f))+Z*.66f,{.17f,l,.19f},IRON,1,q);
        box({s*1.8f,25.88f,81.74f},{.6f,2.7f,1.91f},STEEL);
    }
    box(face+Z*.82f,{.52f,.52f,.19f},GOLD);
    ring({0,28.014f,76},2.61f,.142f,.036f,GOLD,fine?36:18,.83f,0,axis(X,.5f*PI));
    // Switches feather out across the drowned sidings. The central pair
    // remains clear on both sides of the paper and the seal.
    for(int s:signs){
        for(int t=0;t<4;t++){
            bool roof=t==3;
            float x=s*(roof?21.f:t==0?2.56f:t==1?17.3f:26.2f);
            float y=roof?68.f:0.f;
            float z=roof?-73.5f:t?-31.f:0;
            float length=roof?105.f:t?190.f:285.f;
            if(t&&!roof)box({x,-.78f,z},{5.28f,1.51f,length},STEEL);
            for(int e:signs){
                box({x+e*.84f,y+.086f,z},{.117f,.16f,length},STEEL,1.3f);
                box({x+e*(t?2.2f:1.72f),y-(t?.49f:.79f),z},{.39f,1.61f,length},IRON);
                if(!fine)continue;
                box({x+e*.84f,y+.164f,z},{.14f,.041f,length},SLATE,1.31f);
            }
            if(!fine)continue;
            int ties=int(length/(t?1.54f:1.29f));
            for(int n=0;n<ties;n++){
                V p{x,y+.014f,z+((n+.5f)/ties-.5f)*length};
                if(wear(s,n,t)%17==1)continue;
                box(p,{2.71f,.085f,.267f},n%6?IRON:RUST);
                if(!t)for(int e:signs)box(p+X*(e*1.023f)+Y*.043f,{.21f,.089f,.18f},STEEL);
            }
        }
        for(int n=0;n<2;n++){
            V start{s*17.3f,-.87f,47-n*89.f},end=start+V{s*8.9f,0,-41};
            Q q=along(unit(end-start));
            box((start+end)*.5f,{4.25f,1.59f,42},BASALT,1,q);
            for(int e:signs)box((start+end)*.5f+V{e*.84f,1.01f,0},{.11f,.11f,42},STEEL,1,q);
        }
        box({s*9.62f,-.34f,-32},{8.12f,1.34f,184},SLATE);
        box({s*36.12f,1.46f,-31.5f},{13.2f,8.58f,189},HULL);
        box({s*36.12f,5.81f,-31.5f},{14.92f,1.31f,189},STONE);
        for(int n=0;n<7;n++){
            V p{s*30.1f,0,56-29.f*n};
            box(p+Y*7,{.83f,19,.96f},STEEL);
            beam(p+Y*8,p+V{-5.f*s,13,0},.46f,STEEL);
            box(p+V{-7.31f*s,13,0},{15.4f,.42f,.55f},IRON);
            for(int e:signs){
                V a=p+V{s*(-8.35f+4.45f*e),11.07f,0};
                box(a+Y*.93f,{.26f,2.02f,.28f},IRON);
                if(n<6)chain(a,a-Z*29,1.12f,.083f,8);
            }
            if(!fine)continue;
            box(p+V{s*6.02f,16,0},{12.91f,.37f,29},STEEL);
            beam(p+V{s*6.f,6,0},p+V{s*3.f,15.9f,0},.32f,IRON);
            box(p+V{-s*.68f,6,0},{.76f,13,1.25f},RUST);
            for(int l=0;l<5;l++){
                V tie=p+V{-s*(l*3.f),13.48f,0};
                beam(tie,tie+V{-3.f*s,-.97f,0},.16f,STEEL);
            }
            box(p+V{-7.5f*s,12.51f,0},{15.67f,.12f,.17f},RUST);
            box(p+V{-19.82f*s,.36f,-1},{.146f,.04f,28.86f},GOLD);
            box(p+V{-23.54f*s,.36f,-1},{.13f,.04f,28.81f},PALE);
            for(int e:signs){
                V a=p+V{-24.3f*s,0,e*10.f};
                box(a-Y*.87f,{3.61f,2.18f,3.41f},STEEL);
                box(a+V{-1.6f*s,-.62f,0},{.38f,.99f,2.82f},IRON);
            }
        }
        // Catenary standards cross the through line. Some spans have
        // lost the actual contact wire; the hanging dropper ends remain.
        for(int n=0;n<7;n++){
            V p{s*5.91f,0,57-30.f*n};
            box(p+Y*5.1f,{.29f,11.61f,.39f},STEEL);
            box(p+Y*.18f,{1.32f,2.7f,1.34f},BASALT);
            box(p+V{-s*2.96f,9.72f,0},{6.29f,.39f,.37f},STEEL);
            beam(p+Y*6.72f,p+V{-2.45f*s,9.72f,0},.245f,IRON);
            V wire=p+V{-3.35f*s,9.24f,0};
            if(n<6)chain(wire,wire-Z*30,1.47f,.08f,12);
            if(!fine)continue;
            box(wire+Y*.39f,{.29f,.78f,.36f},IRON);
            box(p+V{-.73f*s,4.46f,.17f},{.65f,1.86f,.51f},IRON);
            box(p+V{-.73f*s,4.8f,.48f},{.36f,.38f,.17f},n%4?OBSIDIAN:CINDER);
            box(p+V{-.73f*s,4.19f,.48f},{.36f,.38f,.17f},n%4==1?IVORY:OBSIDIAN);
            if(n==6||n==variant+1)continue;
            box(wire+V{0,-1.51f,-15},{.069f,.077f,30},RUST);
            for(int l=0;l<6;l++){
                float t=l/6.f,h=1.52f-5.88f*t*(1-t);
                box(wire+V{0,-1.51f+h*.5f,-30*t},{.058f,h,.056f},IRON);
            }
        }
        // An empty elevated platform, open at both ends. The folded
        // signal arms and wires above the rails end in mid-air.
        for(int n=0;n<5;n++){
            V p{s*21.f,68,-25-24.f*n};
            for(int e:signs){
                box(p+V{2.98f*e,4,0},{.42f,8.7f,.38f},STEEL);
                beam(p+V{2.98f*e,5.18f,0},p+V{.67f*e,7.38f,0},.185f,IRON);
            }
            box(p+Y*7.46f,{7.3f,.32f,.36f},STEEL);
            if(n<4)chain(p+Y*7.46f,p+V{0,7.46f,-24},1.26f,.094f,9);
        }
    }
}
void wreck(int variant){
    // The western lift bridge has torn out of its bearing. A flight of
    // overturned deck plates still leads up to the solitary harbour light.
    reset();
    const bool near=lod<2,fine=lod==0;
    const u32 rust=key^0x7add343u;
    auto scar=[&](int a,int b,int c){return seed3(a,b,c,rust);};
    box({0,-.86f,0},{10,1.72f,288},SLATE);
    box({0,-.87f,0},{72,1.63f,7.73f},STEEL);
    box({-16,-.83f,67},{27,1.66f,9.07f},SLATE);
    box({-33,21.86f,12},{32,2.28f,12},STONE);
    box({-40,8,12},{8,28,11},BASALT);
    box({-24,8,12},{6,26,7},BASALT);
    // The tie bars leave the fractured concrete in parallel, then kink.
    // Derive their shape from the joint so LOD never changes a silhouette.
    auto bars=[&](V p,V axis,V edge,int count,float length,u32 seed){
        if(!near)return;
        Rand r{seed};
        V across=cross(axis,edge);
        V out=unit(across);
        for(int c=0;c<count;c++){
            V a=p+edge*((c+.5f)/count-.5f);
            V b=a+axis*(length*r.range(.21f,.51f));
            V end=b+(axis*r.range(.12f,.97f)+out*r.range(-.51f,.44f)+unit(edge)*r.range(-.19f,.23f))*length;
            if(!fine&&c%3)continue;
            beam(a-axis*.37f,b,.124f,RUST);
            beam(b,end,c%3?.127f:.165f,c%4?RUST:IRON);
        }
        if(fine&&count>4){
            V v=p+axis*(length*.157f);
            beam(v-edge*.49f,v+edge*.49f,.071f,STEEL);
        }
    };
    const V start{-24,0,62.46f},top{-24,23,18},d=top-start;
    const Q slope=along(unit(-d));
    V up=slope.rot(Y),mid=(start+top)*.5f;
    box(mid-up*.69f,{7.15f,1.38f,len(d)+.12f},ROAD,.78f,slope);
    for(int s:signs){
        V edge=X*(s*3.32f);
        box(mid+edge-up*.88f,{.57f,2.04f,len(d)},STEEL,1,slope);
        beam(start+edge,top+edge-Y*7,.76f,RUST);
        if(!near)continue;
        for(int a=0;a<15;a++){
            float t=a/15.f;
            V p=start+edge+d*t;
            beam(p-up*.7f,p-Y*(7*t),.38f,IRON);
            if(a>0)beam(p-d*(1.f/15)-up*.9f,p-Y*(7*t),.28f,STEEL);
            bool torn=scar(a,2,s)%9<2;
            if(torn){
                beam(p,p+V{s*.51f,.48f,-.27f},.152f,RUST);
                continue;
            }
            box(p+Y*.56f,{.138f,1.19f,.147f},STEEL);
            beam(p+Y*1.16f,p+Y*1.16f+d*(1.f/15),.14f,STEEL);
            if(!fine)continue;
            box(p+Y*1.25f,{.21f,.13f,.23f},a%4?RUST:CINDER);
            box(p+up*.032f-edge*.18f,{.16f,.034f,2.83f},GOLD,.87f,slope);
        }
    }
    // Broken opposing spans. Below the remaining hinge the east leaf
    // disappears under water, lit by the lamp on the surviving abutment.
    V hinge{40,17,12},sink{14,-5,12};
    Q roll=along(unit(hinge-sink));
    box((hinge+sink)*.5f,{11.4f,2.65f,len(hinge-sink)},SLATE,.96f,roll);
    box({43,5.6f,12},{8.82f,26,10},BASALT);
    box({52,17.24f,12},{24,2.5f,11.5f},STONE);
    for(int s:signs){
        V edge=Z*(s*5.4f);
        beam(hinge+edge-Y*1.08f,sink+edge-Y*1.08f,1.17f,STEEL);
        if(!near)continue;
        box(V{-32.91f,21.29f,12}+edge,{32.83f,1.74f,.73f},STEEL);
        beam(V{-40,8,12}+edge,V{-19,21,12}+edge,.9f,STEEL);
        beam(V{-24,8,12}+edge,V{-40,21,12}+edge,.8f,IRON);
        box(V{-40,10,12}+edge,{1.47f,23,1.45f},STONE,.81f);
        beam(hinge+edge+Y*1.55f,sink+edge+Y*1.55f,.41f,RUST);
        for(int a=0;a<11;a++){
            V p=hinge+edge+(sink-hinge)*(a*.1f);
            beam(p-Y*.23f,p+Y*1.46f,.24f,STEEL);
            if(fine){
                box(p-Z*(s*1.83f),{1.13f,2.93f,3.31f},STEEL,.87f,roll);
                box({-17.72f-a*2.82f,21.34f,12+5.82f*s},{.35f,2.25f,.16f},RUST);
            }
        }
        bars({-17.16f,21.91f+s*.59f,12},X,Z*10.6f,19,5.1f,scar(99,12,s));
        chain({-17.1f,21.51f,12+s*5.4f},{39,17.6f,12+s*5.4f},s>0?13.48f:10.2f,.19f,16);
    }
    // An octagonal glazed lantern with intact copper gallery and a
    // bent lightning conductor. Its light is visible from both shores.
    V beacon{-30.8f,23,9.46f};
    for(int a=0;a<4;a++){
        Q rot=axis(Y,a*PI*.25f);
        box(beacon+Y*4.7f,{1.59f,9.4f,3.84f},STEEL,1.22f,rot);
        box(beacon+Y*11.96f,{1.11f,4.36f,2.68f},CINDER,1,rot);
        box(beacon+Y*9.44f,{2.66f,.68f,6.42f},IRON,1,rot);
        box(beacon+Y*14.22f,{2.39f,.47f,5.77f},STEEL,1,rot);
    }
    if(near){
        Q flat=axis(X,.5f*PI);
        ring(beacon+Y*1.09f,2.08f,.46f,2.18f,BASALT,8,1,0,flat);
        ring(beacon+Y*5.01f,1.99f,.28f,2.17f,CARMINE,8,1,0,flat);
        ring(beacon+Y*10.93f,3.08f,.118f,.13f,GOLD,12,1,0,flat);
        ring(beacon+Y*12.1f,1.67f,.117f,.26f,IVORY,12,1,0,flat);
        ring({-24,23.013f,12},2.38f,.139f,.03f,GOLD,fine?32:16,.81f,0,flat);
        for(int n=0;n<12;n++){
            Q q=axis(Y,n*PI/6);
            V v=q.rot(Z);
            box(beacon+v*1.58f+Y*12,{.169f,4.71f,.19f},IRON,1,q);
            box(beacon+v*3.08f+Y*10.29f,{.094f,1.27f,.108f},STEEL,1,q);
            beam(beacon+v*2.53f+Y*14.47f,beacon+Y*16.47f,.48f,RUST,1.31f);
            if(fine)beam(beacon+v*1.9f+Y*7.83f,beacon+v*3.1f+Y*9.19f,.19f,IRON);
        }
        beam(beacon+Y*16,beacon+V{.32f,19.62f,0},.17f,STEEL);
        box(beacon+V{0,2.16f,1.97f},{1.43f,3.71f,.31f},LOUVER);
        box(beacon+V{0,4.12f,2.2f},{1.91f,.24f,.84f},RUST);
    }
    // A reinforced-concrete frame failed at one transfer storey. Everything
    // above it pitches as a single assembly, while the floor ends peel off
    // separately. The lift core is intentionally visible from the water.
    auto block=[&](V foot,int floors,int hinge,float lean,float yaw,int id){
        const float step=8.42f;
        Q facing=axis(Y,yaw);
        float fall=lean*(.93f+.045f*variant);
        Q fold=facing*axis(Z,fall)*axis(X,fall*.21f);
        V joint=foot+facing.rot(Y*(step*hinge));
        int side=foot.x>0?1:-1;
        for(int n=0;n<floors;n++){
            Q q=n>=hinge?fold:facing;
            V p=joint+q.rot(Y*((n-hinge)*step));
            auto v=[&](float x,float y,float z){return p+q.rot({x,y,z});};
            auto tile=[&](V local,V size,int mat,float tone=1.f){box(p+q.rot(local),size,mat,tone,q);};
            const bool upper=n>=hinge;
            const bool breakage=n+1==hinge||n==floors-1;
            Rand r{scar(n,id,101)};
            const float tail=upper?r.range(3.66f,15.58f):r.range(9.77f,17.81f);
            const float start=15.91f,end=tail+1.65f;
            float x=(start-end)*side*.5f,w=start+end;
            float depth=r.range(17.48f,26.88f);
            // Intersecting shafts and solid stubs also form the distant LOD.
            tile({side*6.8f,step*.5f,-4.01f},{10.4f,step+.15f,11.14f},BASALT,.94f);
            tile({x,.04f,0},{w,1.53f,depth},STONE,.77f+r.range(0,.23f));
            if(lod>2)continue;
            tile({side*11.2f,step*.46f,2.31f},{3.81f,step*.92f,16},HULL,.91f);
            tile({x,-.79f,depth*.49f},{w+.22f,.91f,.85f},STEEL,.9f);
            tile({side*1.2f,step*.5f,-8.51f},{9.57f,step,1.21f},SLATE);
            for(int e:signs){
                float dx=side*(e<0?-.7f:12.32f);
                float ht=breakage?r.range(2.18f,5.77f):step;
                tile({dx,ht*.5f,8.31f},{1.67f,ht,1.87f},STONE,.91f);
                if(!near)continue;
                if(breakage){
                    bars(v(dx,ht,8.39f),q.rot(Y),q.rot(X*1.62f),6,6.87f,scar(id,e,n));
                    bars(v(6.8f*side,step,-9.23f),q.rot(Y),q.rot(Z*6.74f+X*(e*4.12f)),8,9.58f,scar(n,e,id));
                }else{
                    tile({dx,6.72f,8.88f},{2.4f,1.61f,1.16f},BASALT);
                    tile({dx+e*.85f,4.21f,8.91f},{.27f,step,1.02f},RUST);
                }
            }
            if(!near)continue;
            // Egg-crate windows have lost whole bays. Leave an occasional
            // pane in the back row behind the exposed slabs and partitions.
            tile({side*6.34f,3.57f,1.87f},{6.18f,6.41f,.69f},LOUVER);
            tile({side*3.47f,6.68f,1.84f},{5.82f,1.09f,.99f},STEEL);
            tile({side*12.5f,3.51f,-9.55f},{3.07f,7.04f,1.59f},SLATE);
            for(int j=0;j<6;j++){
                float dx=side*(1.24f+j*1.69f);
                if((scar(id,j,n)%8)<(upper?4u:2u))continue;
                tile({dx,4.19f,8.74f},{.29f,7.24f,.44f},IRON);
                if(!fine)continue;
                tile({dx+.74f*side,6.91f,8.66f},{1.61f,.18f,.29f},STEEL);
                if((scar(id,j,n)&32)&&!breakage)tile({dx+.77f*side,5.26f,8.56f},{1.4f,3.02f,.11f},WINDOW,.72f);
            }
            if(!breakage)tile({side*6.61f,1.46f,8.88f},{11.73f,1.71f,.61f},HULL);
            V lip=v(-side*end,.01f,0);
            V inward=q.rot(X*float(-side)),crossway=q.rot(Z);
            float sign=side>0?1.f:-1.f;
            // The exposed core retains its longitudinal pipes. Across the
            // break each pair ends either side of a torn bell-shaped socket.
            for(int e:signs){
                V a=v(side*1.32f,step*.5f,e*2.41f-3.8f);
                box(a,{.57f,step+.29f,.61f},e>0?RUST:STEEL,1,q);
                box(a+q.rot(Y*1.61f),{.79f,.61f,.76f},STEEL,1,q);
            }
            bool snapped=breakage||scar(id,n,32)%4==0;
            if(snapped){
                Q broken=q*axis(Z,sign*r.range(.19f,.63f));
                V reach=broken.rot(X*(-sign*r.range(4.f,11.71f)));
                float span=depth*.64f;
                box(lip+reach*.5f,{len(reach)+.5f,1.49f,span},SLATE,.88f,broken);
                bars(lip+reach,unit(reach),crossway*span,14,5.56f,scar(n,3,id));
                beam(lip+crossway*(span*.48f),lip+reach+crossway*(span*.48f),.58f,RUST);
                if(fine)chain(lip-crossway*5,lip+reach+crossway*3,9.37f,.11f,9);
            }else{
                bars(lip,inward,crossway*depth,15,4.72f,scar(n,id,72));
                if(fine){
                    for(int u=0;u<4;u++){
                        V edge=lip+crossway*((u-1.5f)*4.26f);
                        Q crack=q*axis(Z,sign*r.range(.06f,.38f));
                        box(edge+inward*r.range(.19f,1.19f),{r.range(1.4f,3.86f),1.16f,3.91f},STONE,.78f,crack);
                    }
                }
            }
            if(!fine)continue;
            for(int m=0;m<5;m++){
                V edge=v(x-w*.43f+w*.22f*m,.24f,depth*.5f);
                Q fracture=q*axis(X,r.range(.13f,1.83f));
                box(edge+fracture.rot(Z*.71f),{r.range(.82f,4.71f),1.06f,r.range(1.96f,4.6f)},SLATE,.88f,fracture);
                if(m%2)bars(edge,q.rot(Z),q.rot(X*4.2f),6,4.51f,scar(id,n,m));
            }
            if(n%3!=2){
                V a=v(side*14.88f,2.06f,depth*.5f+.15f);
                V b=v(side*6.11f,1.38f,depth*.5f+.08f);
                chain(a,b,r.range(1.67f,5.4f),.098f,9);
                box(a,{.21f,2.85f,.24f},IRON,1,q);
                box(b,{.23f,1.94f,.28f},RUST,1,q);
            }
            if(!upper&&!breakage){
                for(int m=0;m<5;m++){
                    V a=v(side*r.range(-end+.9f,6.84f),1.13f,r.range(-6.55f,6.57f));
                    box(a,{r.range(.61f,2.81f),r.range(.56f,1.87f),r.range(.53f,1.66f)},
                        m%2?SLATE:STONE,.83f,q*axis(Y,r.range(-1,1))*axis(Z,r.range(-.34f,.49f)));
                }
            }
        }
    };
    block({-47,-5,-45},15,8,.245f,.16f,1);
    block({43,-6,-86},12,6,-.43f,-.29f,2);
    block({57,-5,59},7,3,-.86f,.31f,3);
    block({-74,-4,52},6,3,.38f,-.23f,4);
    block({-39,-6,-102},8,5,-.65f,-.41f,5);
    // A severed run of high-level conveyor still hangs from the upper
    // north abutment. Keep a generous open channel below the falling end.
    V shore{-45,54,-47},broken{-7,22,-65};
    V track=broken-shore;
    Q heading=along(unit(track));
    V side=heading.rot(X),rise=heading.rot(Y);
    box((shore+broken)*.5f,{10,2.37f,len(track)},STEEL,1,heading);
    for(int e:signs){
        V a=shore+side*(4.86f*e);
        beam(a+rise*6,a+track+rise*6,.91f,STEEL);
        beam(a-rise*.46f,a+track-rise*.46f,1.16f,IRON);
        if(!near)continue;
        for(int b=0;b<10;b++){
            V p=a+track*(b*.1f);
            beam(p,p+rise*6,.49f,STEEL);
            beam(p+rise*(b%2?6:0),p+track*.1f+rise*(b%2?0:6),.43f,b%3?STEEL:RUST);
            if(e>0&&fine)beam(p+rise*6,p+rise*6-side*9.72f,.36f,STEEL);
        }
        bars(broken+rise*.61f*e,unit(track),side*9.7f,14,5.51f,scar(8,e,6));
        chain(a+rise*6+track,a+rise*6,22.67f,.18f,14);
    }
    chain({-51,78,-42},{32,52,-87},23.56f,.4f,18);
    chain({-52,77,-41},{32,52,-87},30.27f,.18f,18);
    // The dry dock once lifted whole decks. Two rings, heavy paired
    // spokes and a hollow, keyed shaft survive on each salt-stuck drum.
    auto drum=[&](V p,Q q,float r,int id){
        V z=q.rot(Z);
        int parts=lod>=2?16:near&&!fine?32:48;
        int spokes=8;
        auto at=[&](float u,float v,float t){return p+q.rot({r*u,r*v,r*t});};
        for(int e:signs){
            V center=at(0,0,.144f*e);
            ring(center,r*.937f,r*.12f,r*.11f,RUST,parts,1.01f,0,q);
            if(lod>2)continue;
            ring(center-z*(e*r*.048f),r*.804f,r*.043f,r*.071f,STEEL,parts,.994f,0,q);
            ring(center+z*(e*r*.033f),r*.209f,r*.106f,r*.38f,IRON,parts/2,1.04f,0,q);
            if(!near)continue;
            ring(center+z*(e*r*.052f),r*.947f,r*.039f,r*.033f,STEEL,parts,.95f,0,q);
            ring(at(0,0,e*.349f),r*.228f,r*.062f,r*.054f,STEEL,parts/2,1.02f,0,q);
            if(fine){
                ring(at(0,0,e*.291f),r*.171f,r*.037f,r*.131f,RUST,24,1.02f,0,q);
                ring(at(0,0,e*.197f),r*.854f,r*.019f,r*.036f,GOLD,48,.74f,0,q);
            }
        }
        for(int a=0;a<spokes;a++){
            float angle=TAU*(a+.21f)/spokes;
            Q rot=q*axis(Z,angle);
            V d=rot.rot(Y),t=rot.rot(X);
            if(a!=id)box(p+d*(.54f*r),{r*.089f,r*.731f,r*.26f},STEEL,.8f,rot);
            if(!near)continue;
            for(int e:signs){
                V end=p+z*(e*r*.141f);
                if(a==id){
                    beam(end+d*(r*.24f),end+d*(r*.51f)+t*(r*.07f*e),r*.05f,RUST);
                    bars(end+d*(r*.86f),-d,t*(r*.11f),4,r*.2f,scar(id,e,a));
                }else{
                    box(end+d*(r*.51f),{r*.13f,r*.71f,r*.042f},RUST,1,rot);
                    box(end+d*(r*.77f),{r*.167f,r*.151f,r*.078f},STEEL,1,rot);
                    beam(end+d*(r*.28f),end+d*(r*.75f)+t*(r*.32f),r*.024f,IRON);
                    box(end+d*(r*.32f),{r*.156f,r*.18f,r*.084f},STEEL,1,rot);
                }
                box(p+z*(r*.38f*e)+d*(r*.209f),{r*.033f,r*.031f,r*.052f},GOLD,.88f,rot);
            }
        }
        if(lod>1)return;
        for(int b=0;b<48;b++){
            Q rot=q*axis(Z,b*(TAU/48));
            V d=rot.rot(Y);
            if((scar(id,b,35)%17)<2)continue;
            box(p+d*(r*.95f),{r*.081f,r*.175f,r*.316f},b%6?STEEL:RUST,1,rot);
            if(!fine)continue;
            box(p+d*(r*1.036f),{r*.068f,r*.036f,r*.27f},IRON,.91f,rot);
            for(int e:signs){
                box(p+z*(e*r*.208f)+d*(r*.94f),{r*.031f,r*.03f,r*.024f},IRON,.9f,rot);
                box(p+z*(e*r*.208f)+d*(r*.982f),{r*.023f,r*.019f,r*.021f},STEEL,1.24f,rot);
            }
        }
        for(int e:signs){
            V foot=at(e*.48f,-.91f,-.37f);
            beam(foot,at(e*.1f,0,-.37f),r*.17f,STEEL,r*.19f);
            beam(foot,at(e*.1f,0,-.53f),r*.081f,RUST);
        }
        box(at(0,-.9f,-.39f),{r*1.49f,r*.234f,r*.64f},BASALT,1,q);
        if(!fine)return;
        for(int b=0;b<19;b++){
            Q rot=q*axis(Z,(b+4)*PI/24);
            V d=rot.rot(Y);
            box(p+d*(r*.324f),{r*.101f,r*.131f,r*.496f},STEEL,.9f,rot);
        }
        chain(at(-.73f,.63f,.19f),at(-.51f,.86f,.19f),1.19f*r,.14f,20);
    };
    drum({32,15,-38},axis(Y,-.37f)*axis(X,-.049f),22.41f,2);
    drum({59,7,-25},axis(Y,-.47f)*axis(X,.089f),8.6f,1);
    drum({-20.6f,5.24f,-17},axis(Y,.49f)*axis(X,-.65f),12.4f,6);

    // Derelict hammerhead crane. The end of its hoisting rope has
    // wound itself back around the pulley in a long, narrow loop.
    V base{-55,-5,44},pivot=base+Y*58;
    Q jib=axis(Y,.38f);
    V dir=jib.rot(X),normal=jib.rot(Z);
    box(base+Y*5,{18,11,17},BASALT);
    box(pivot,{16,6,12},HULL,.9f,jib);
    box(pivot+Y*5+dir*13,{83,2.91f,6.2f},STEEL,1,jib);
    box(pivot-dir*21+Y*9,{13,6,9.74f},HULL,.91f,jib);
    for(int e:signs){
        V a=base+X*(e*6.7f);
        beam(a,pivot+X*(e*3.47f),2.83f,STEEL);
        if(lod>2)continue;
        V cap=pivot+Y*25+normal*(2.85f*e);
        beam(pivot+dir*8+normal*(2.85f*e),cap,1.23f,STEEL);
        beam(pivot-dir*8+normal*(2.85f*e),cap,1.33f,STEEL);
        beam(cap,cap+dir*53-Y*14.8f,.32f,CABLE);
        beam(cap,cap-dir*24-Y*13,.41f,CABLE);
        box(pivot+dir*13+Y*10+normal*(e*2.86f),{83,.69f,.83f},IRON,1,jib);
        beam(pivot+dir*44+normal*(1.17f*e)+Y*5,pivot+dir*44+normal*(1.17f*e)-Y*24,.163f,CABLE);
        if(!near)continue;
        for(int l=0;l<15;l++){
            V p=pivot+dir*(l*5.49f-28)+normal*(e*2.85f)+Y*6;
            beam(p,p+Y*4,.48f,IRON);
            beam(p+Y*4,p+dir*5.49f,.32f,l%3?STEEL:RUST);
            if(fine)beam(p,p+dir*5.49f+Y*4,.21f,RUST);
        }
        for(int m=0;m<7;m++){
            V p=base+Y*(m*7.94f)+Z*(e*3.8f);
            float x=7.1f-.48f*m;
            beam(p-X*x,p+Y*8-X*(x-.48f),1.31f,STEEL);
            beam(p+X*x,p+Y*8+X*(x-.48f),1.31f,STEEL);
            beam(p-X*x,p+X*x+Y*8,.69f,RUST);
            beam(p+X*x,p-X*x+Y*8,.53f,STEEL);
            box(p,{x*2,.74f,1.4f},IRON);
        }
    }
    if(!near)return;
    V hook=pivot+dir*44-Y*24;
    box(hook,{2.73f,2.12f,3.41f},RUST,1,jib);
    ring(hook-Y*2.31f,1.37f,.42f,.57f,STEEL,16,1,0,jib);
    box(pivot+V{0,25,0},{2.71f,1.16f,7.41f},IRON,1,jib);
    chain(pivot+dir*52+Y*5,hook,27,.11f,16);
    chain(pivot+Y*.06f,{-71,25,46},13,.35f,12);
    // Near the tide line a reinforced skin is peeling off the road.
    // Only the edges are displaced; the whole central aisle stays clear.
    for(int s:signs)for(int n=0;n<18;n++){
        float z=128-n*15.f;
        V p{4.91f*s,-.92f,z};
        bool torn=scar(s,n,21)%7<3;
        Q sag=axis(Z,torn?s*(-.48f):.0f);
        box(p+sag.rot(X*(s*1.26f)),{2.9f,1.71f,14.82f},torn?STEEL:STONE,.84f,sag);
        box(p-X*(s*.63f)+Y*.946f,{.107f,.063f,14.87f},GOLD,.85f);
        if(n==4||n==9)continue;
        box(p+X*(s*1.27f)-Y*.94f,{1.68f,4.21f,1.83f},BASALT);
        if(torn){
            bars(p+Y*.73f,X*float(s)+Y*.21f,Z*10.5f,9,3.14f,scar(n,s,35));
            beam(p+Y*.73f,p+V{s*2.34f,2.36f,.74f},.21f,RUST);
        }else{
            V a=p+V{s*1.1f,.86f,-6.91f};
            for(int b=0;b<6;b++)box(a+V{0,.59f,2.81f*b},{.131f,1.27f,.152f},b%2?STEEL:RUST);
            box(a+V{0,1.19f,7.01f},{.14f,.139f,14.24f},STEEL);
            if(fine)chain(a+Y*.91f,a+V{0,.91f,14},.79f,.066f,9);
        }
        if(!fine||ab(z)>91)continue;
        Rand r{scar(s,n,81)};
        for(int a=0;a<13;a++){
            float x=s*r.range(7.61f,40),height=r.range(.61f,4.92f);
            if(x<0&&x>-30&&z>4)continue;
            V center{x,-2.92f,z+r.range(-6.9f,6.9f)};
            box(center,{r.range(.39f,6.16f),height,r.range(.76f,6.54f)},a%3?SLATE:RUST,
                r.range(.69f,1.18f),axis(Y,r.range(-1.5f,1.2f))*axis(Z,r.range(-.86f,.98f)));
        }
    }
}
void ebb(){
    reset();
    Rand r{hash(key^0x83721u)};
    int n=r.i(4)+3;
    if(lod<2)for(int k=0;k<n;k++){
        float z=r.range(-122,135),x=r.range(-92,83);
        V p{x,-1.68f,z};
        box(p,{r.range(1.8f,9),r.range(.8f,3),r.range(4.f,9.f)},IRON,.86f,axis(X,r.range(-.82f,.93f)));
        if(k==1)strandPylon(p-Y*4,34,2.9f,true);
        else if(!lod)for(int j=0;j<3;j++)
            beam(p,p+V{r.range(-8,8),r.range(0,9),r.range(-6,7)},.24f,j%2?RUST:STEEL);
    }
}
void shore(){
    key=seed3(i,j,k,seed^0x42d4a517u);
    int variant=(key>>14)%4;
    int type=seaStation(i,j,k);
    if(type==8)return;
    if(type==7){ferry();return;}
    ironRoad();
    if(type==0)leviathan(variant);
    if(type==1)chalice(variant);
    if(type==2)tenement(variant);
    if(type==3)seaCrown(variant);
    if(type==4)wreck(variant);
    if(type==5)ebb();
    if(type==6)garden(variant);
}
