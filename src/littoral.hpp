// The waterline is 2.6 m below the rail bed. The subway passes straight
// through both types. A transverse platform leads to the outer ring.
void quay(float berth,float pier,int variant){
    box({0,-.68f,0},{7.34f,1.36f,289},SLATE);
    box({0,-.75f,0},{52,1.49f,14},ROAD);
    if(lod>2)return;
    box({0,-2.36f,0},{35.7f,3.6f,29.1f},BASALT);
    ring({0,-.97f,0},20.3f,10.7f,1.91f,STEEL,lod==2?12:24,1.042f,0,axis(X,PI*.5f));
    for(int sign:signs){
        float s=float(sign);
        // A shallow lip leaves a clear line of sight to the recovery point.
        // Its top and centre stay at (0,62,+/-berth) throughout play.
        float length=berth+.42f-pier;
        box({0,61.07f,s*(pier+length*.5f)},{14.2f,1.86f,length},STEEL);
        box({0,59.72f,s*(berth-6.52f)},{12.1f,.94f,11.63f},BASALT);
        for(int e:signs){
            float x=e*6.46f;
            box({x*.83f,61.09f,s*(berth+2.63f)},{3.46f,1.82f,5.86f},STEEL);
            beam({x,60.4f,s*(berth+3)},{x,21.84f,s*pier},1.19f,SLATE,1.76f);
            if(lod>=2)continue;
            box({x,60.02f,s*(pier+length*.5f)},{.67f,2.47f,length},IRON);
            box({x,63.94f,s*(berth+4.59f)},{.44f,4.53f,.48f},STEEL);
            box({x,66.24f,s*(berth+4.59f)},{.25f,.26f,.26f},IVORY);
            box({x,61.41f,s*(berth+5.63f)},{1.27f,.41f,.27f},GOLD);
            if(!lod){
                for(int m=0;m<7;m++){
                    float z=berth+4.46f-m*2.03f;
                    box({x,62.48f,s*z},{.1f,.96f,.12f},m==2?RUST:STEEL);
                    box({x*.77f,62.018f,s*z},{.67f,.036f,.13f},IRON);
                }
                box({x,62.97f,s*(berth-1.61f)},{.11f,.11f,12.51f},GOLD);
                beam({x,65.02f,s*(berth+4.59f)},{x,62.03f,s*(berth+1.65f)},.152f,IRON);
            }
        }
        if(lod>=2)continue;
        for(int m=0;m<6;m++){
            float z=32.5f+m*19.52f;
            box({0,-1.7f,s*z},{9.54f,1.48f,1.84f},STEEL);
            for(int e:signs){
                float x=e*3.61f;
                box({x,-3.43f,s*z},{1.36f,7.82f,1.38f},BASALT);
                if(lod)continue;
                box({x,-.31f,s*z},{1.38f,.87f,1.43f},RUST,.77f);
                bool torn=mod(3*variant+sign+e+5*m,7)<2;
                box({x,.75f,s*z},{.33f,1.55f,.37f},STEEL);
                box({x,.12f,s*(z+9.76f)},{.36f,.26f,19.53f},IRON);
                for(int l=1;l<5;l++){
                    if(torn&&l>2)continue;
                    box({x,.49f,s*(z+3.9f*l)},{.101f,.98f,.113f},l==2?RUST:STEEL);
                }
                box({x,.97f,s*(z+(torn?3.91f:9.76f))},{.103f,.094f,torn?7.85f:19.53f},STEEL);
                if(torn)beam({x,.97f,s*(z+7.8f)},{x+.78f*e,.05f,s*(z+9.47f)},.103f,RUST);
                if((m+variant)%3==0)box({x,1.58f,s*z},{.21f,.16f,.23f},m?CINDER:IVORY);
                if(m<5&&!torn)chain({x,1.43f,s*z},{x,1.43f,s*(z+19.52f)},.88f,.047f,7);
            }
        }
    }
    if(lod<2)for(int e:signs){
        box({e*2.96f,-.82f,0},{.54f,1.5f,288},IRON);
        if(!lod){
            box({e*2.57f,.012f,0},{.056f,.027f,288},STEEL);
            for(int n=-16;n<=16;n++){
                box({e*2.22f,.011f,n*8.53f},{1.06f,.024f,.22f},IRON);
                box({e*1.76f,.027f,n*8.53f},{.15f,.036f,.17f},GOLD);
            }
        }
    }
}
// A few faceted pressure shells, some stripped down to the iron hoops.
// Build them in the enclosing coil's coordinate system.
void cistern(V p,float r,float h,int sections,bool bare){
    box(p+Y*(h*.3f),{r*1.19f,h*.61f,r*1.23f},HULL,.8f);
    if(lod>1){
        box(p+Y*(h*.58f),{r*1.05f,h*.53f,r*1.08f},SLATE);
        return;
    }
    int rings=lod?3:6;
    for(int i=0;i<sections;i++){
        float a=TAU*i/sections;
        Q q=axis(Y,a);
        V d=q.rot(Z);
        bool open=bare&&(i%5==0||i%5==1);
        V prior=p+d*r;
        for(int j=1;j<=rings;j++){
            float b=j*(PI*.5f/rings);
            V next=p+d*(r*cosine(b))+Y*(h*sine(b));
            if(open)beam(prior,next,.24f,IRON);
            else{
                float w=2.04f*cosine((j-1)*(PI*.5f/rings))*r*sine(PI/sections)/cosine(PI/sections);
                V t=unit(next-prior);
                box((prior+next)*.5f,{w,len(next-prior)+.25f,.53f},j==1?STEEL:SLATE,
                    .91f+.047f*(i%4),q*fromY({0,t.y,dot(t,d)}));
            }
            prior=next;
        }
    }
    ring(p+Y*.11f,r,.86f,1.77f,IRON,sections,1,0,axis(X,PI*.5f));
    box(p+Y*h,{r*.38f,.87f,r*.38f},STEEL);
    box(p+Y*(h+1.19f),{r*.21f,1.78f,r*.21f},LOUVER);
}
// Far impostors use the exact outline of an octagonal plate. Four crossed
// solid strips cover it, and each strip can be independently cut.
void octagon(float y,float r,float height,int material){
    for(int i=0;i<4;i++)box({0,y,0},{2*r,height,r*.829f},material,.97f,axis(Y,PI*.25f*i));
}
float flare(float level,int variant,int count){
    float t=level/count;
    constexpr float delta[]={92,99,106,104};
    float slope=variant==1?.66f:variant==2?.24f:variant==3?.51f:.38f;
    return 19.5f+delta[variant]*t*(slope+(1-slope)*t);
}
V spiralPoint(int variant,int count,float level){
    float angle=PI*.5f+(variant%2?-1.f:1.f)*level*(TAU*.25f);
    float r=flare(level,variant,count)+10.41f;
    return {sine(angle)*r,level*15.5f,cosine(angle)*r};
}
// A continuous outside route, one revolution to each four transfer floors.
// Landing bridges are attached on the east, keeping the signal decks clear.
void coil(int variant,int count){
    if(lod>1)return;
    int samples=lod?10:19;
    int n=count*samples;
    V a=spiralPoint(variant,count,0);
    for(int i=0;i<n;i++){
        float step=float(count)/n,level=step*(i+.5f);
        V b=spiralPoint(variant,count,step*(i+1));
        V m=(a+b)*.5f;
        V radial=unit({m.x,0,m.z});
        Q q=along(unit(b-a));
        float length=len(b-a);
        box(m-q.rot(Y*.55f),{6.68f,1.11f,length*1.134f},STEEL,1.08f,q);
        if(!lod){
            V rim=m+radial*3.2f;
            bool broken=hash(i+variant*497u)%29<3;
            box(rim-Y*.64f,{.38f,1.46f,length*1.123f},broken?RUST:SLATE,1,q);
            if(!broken){
                box(rim+Y*.89f,{.119f,.135f,length*1.12f},GOLD,1,q);
                box(rim+Y*.47f,{.102f,1.07f,.103f},IRON);
            }
            if(i%2==1){
                V root=m-radial*19.3f-Y*6.32f;
                beam(rim-Y*1.05f,root,.49f,IRON,.62f);
                beam(rim-Y*.97f,m-radial*16-Y*1.36f,.44f,STEEL,.52f);
            }
        }
        if(i%samples==0){
            float l=step*i;
            V outer=spiralPoint(variant,count,l);
            V v=unit({outer.x,0,outer.z});
            box(outer-v*8.f-Y*.51f,{5.52f,1.02f,11.82f},SLATE,1,headingZ(v));
        }
        a=b;
    }
    V v=unit({a.x,0,a.z});
    box(a-v*8.f-Y*.51f,{5.52f,1.02f,11.82f},SLATE,1,headingZ(v));
}
void chalice(int variant){
    reset();
    variant=mod(variant,4);
    int floors=variant==1?13:variant==2?14:12;
    float height=15.5f*floors;
    quay(72,18,variant);
    if(lod>=3){
        for(int f=0;f<floors;f++){
            float r=flare(f,variant,floors);
            octagon(f*15.5f+7.75f,r-5,15.51f,HULL);
            if(f>0)for(int i=0;i<2;i++)
                box({0,f*15.5f,0},{r*1.91f,1.88f,r*1.29f},STONE,1,axis(Y,i*PI*.5f));
        }
        float r=flare(floors,variant,floors);
        octagon(height-1,r,2.84f,STONE);
        octagon(height+5.76f,r*.85f,11.63f,HULL);
        box({r*.34f,height+14,0},{r*.43f,29,r*.36f},SLATE);
        box({-r*.36f,height+11,0},{r*.28f,23,r*.49f},STEEL);
        for(int s:signs)box({r*.62f*s,height+18,0},{3.4f,36,6.51f},IRON);
        return;
    }
    // A hollow core lifts through the bowl. The four buttresses divide
    // under the lower throat, leaving the central promenade naturally lit.
    for(int s:signs)for(int e:signs){
        V foot={s*8.12f,-5,e*8.62f};
        box(foot+Y*(.5f*height+2.5f),{5.73f,height+5,5.71f},BASALT);
        box(foot+V{3.26f*s,height*.5f,0},{1.32f,height+5,3.53f},STEEL);
        if(lod>1)continue;
        box(foot+V{0,14.61f,e*3.22f},{2.13f,28.95f,1.16f},LOUVER);
        beam(foot+Y*15.41f,foot+V{6.19f*s,35,7.76f*e},2.45f,STONE,2.61f);
        if(!lod)for(int n=0;n<5;n++){
            V p=foot+V{.49f*n-1,13.7f,e*3.9f};
            box(p,{.29f,27.21f,.36f},n==4?RUST:STEEL);
            box(p-Y*7.23f,{.39f,.41f,.47f},IRON);
            box(p+Y*2.15f,{.39f,.34f,.47f},GOLD);
        }
    }
    for(int f=0;f<=floors;f++){
        float y=f*15.5f,r=flare(f,variant,floors),rn=flare(f+1,variant,floors);
        bool cap=f==floors;
        int n=lod==2?12+(r>68?4:0):lod?16+4*int(r/35):20+4*int(r/17);
        float tangent=sine(PI/n)/cosine(PI/n);
        float sector=TAU/n;
        float gapAngle=2.12f+variant*1.49f-.052f*f;
        for(int l=0;l<n;l++){
            Q q=axis(Y,l*sector);
            V d=q.rot(Z),t=q.rot(X);
            auto at=[&](float x,float h,float z){return V{0,y+h,0}+d*z+t*x;};
            float w=2*r*tangent;
            Rand dice{hash(key^seed3(variant,f,l,0x5d300a1u))};
            float loss=cosine(l*sector-gapAngle);
            bool fracture=f>4&&f<floors-1&&loss>.921f+.038f*cosine(f*2.f);
            bool absent=fracture&&loss>.956f+.029f*cosine(f*1.7f);
            float radius=absent?r*.78f:r;
            float inward=hi(9.2f,r*.63f-4);
            // At the damaged cutaway only the inner gallery and bare joists
            // remain. Wider residential plates span beneath the roof.
            if(f){
                float inner=cap?9.68f:inward;
                box(at(0,cap?-1.34f:-.78f,(radius+inner)*.5f),
                    {radius*tangent*2.01f,cap?2.68f:1.56f,radius-inner},cap?PALE:STONE,.973f,q);
            }
            if(cap)continue;
            if(!f&&(ab(d.x)<.49f||d.x>.94f))continue;
            float depth=lo(14.2f,r*.26f);
            float face=r-(f?6.14f:1.83f);
            bool bay=fracture||dice.i(11)<2;
            float width=face*tangent*2.0f;
            if(!bay){
                box(at(0,7.58f,face-depth*.5f),{width*.976f,15.49f,depth},HULL,dice.range(.77f,1.14f),q);
            }else{
                beam(at(-width*.4f,0,face-depth*.31f),at(width*.39f,15.31f,face-depth*.38f),
                    fracture?.57f:1.24f,fracture?RUST:STEEL);
            }
            if(lod>1)continue;
            float ledge=dice.range(6.73f,8.31f);
            if(!absent){
                box(at(0,ledge,r-4.6f),{w,.62f,9.3f},SLATE,1.06f,q);
                box(at(width*.459f,7.34f,face-.09f),{.91f,15.2f,1.91f},
                    dice.i(11)==0?RUST:STEEL,.93f,q);
            }
            if(f&&l%2==0){
                beam(at(width*.26f,1.72f,face-3),at(w*.29f,14.32f,rn-1.1f),1.41f,STEEL,1.73f);
            }
            if(lod)continue;
            if(absent){
                V joint=at(w*.11f,1.24f,r*.754f);
                V broken=joint+d*dice.range(5.37f,14.6f)-Y*dice.range(1.78f,7.51f);
                beam(joint,broken,1.24f,SLATE,1.45f);
                for(int i=0;i<4;i++){
                    V a=joint+t*(i*.24f-.42f);
                    beam(a,broken+V{dice.range(-3,3),dice.range(-9,-1),dice.range(-1,1)},.18f,RUST);
                }
                if(l%2==0){
                    chain(broken,at(w*.82f,12,r-5),11,.16f,9);
                    beam(broken,broken-Y*dice.range(7,19),.13f,CABLE);
                }
                continue;
            }
            // An intermediate window strip sits behind the rail. Shutters
            // are missing in related groups, exposing the steel mullions.
            if(f){
                box(at(0,-.82f,r+.08f),{w*.988f,.43f,.29f},STEEL,.92f,q);
                box(at(0,-1.86f,r-2.48f),{w,.78f,.82f},IRON,1,q);
            }
            if(!bay){
                float offset=width*dice.range(-.24f,.24f);
                box(at(offset,ledge-.96f,face+.31f),{width*.43f,1.16f,.83f},LOUVER,1,q);
                box(at(-offset,13.86f,face+.24f),{width*.62f,1.36f,.71f},IRON,1,q);
                if(dice.i(15)==0)box(at(offset,ledge-.84f,face+.77f),{width*.24f,.26f,.14f},CINDER,1,q);
                if(dice.i(4)==0){
                    box(at(-width*.25f,3.31f,face+1.57f),{width*.39f,6.62f,3.71f},STONE,1,q);
                    box(at(-width*.25f,4.86f,face+3.52f),{width*.38f,1.68f,.27f},LOUVER,1,q);
                }
            }else{
                box(at(-width*.41f,7.48f,face),{.39f,15.4f,1.37f},IRON,1,q);
                beam(at(width*.34f,.15f,face),at(-width*.4f,14.88f,face),.25f,STEEL);
            }
            if(f&&!fracture){
                box(at(0,ledge+1.31f,r-.22f),{w*.99f,.18f,.21f},STEEL,1,q);
                for(int e:signs)box(at(e*w*.34f,ledge+.68f,r-.22f),{.14f,1.3f,.19f},IRON,1,q);
            }
            if(f%4==1&&l%3==0)
                chain(at(-w*.45f,-1.4f,r-.77f),at(w*.92f,-1.4f,r-1.2f),dice.range(2.1f,12),.11f,8);
        }
        if(f>0&&!cap&&lod<2){
            // Eight radial landings tie the exterior to the
            // machinery in the throat across the vertical interior air well.
            for(int j=0;j<8;j++){
                Q q=axis(Y,j*PI*.25f);
                float dist=r*.74f;
                box(q.rot({0,y-.84f,dist*.5f+4.07f}),{4.9f,1.67f,dist-8},SLATE,1,q);
                if(j%2)beam(q.rot({0,y-14.66f,12}),q.rot({0,y-1.69f,dist-4}),1.1f,STEEL,1.43f);
            }
        }
    }
    coil(variant,floors);
    float radius=flare(floors,variant,floors);
    cistern({radius*.32f,height,-radius*.27f},radius*.31f,27.14f,!lod?22:12,true);
    cistern({-radius*.49f,height,radius*.07f},radius*.18f,15.61f,!lod?16:10,false);
    if(lod==2)return;
    for(int i=0;i<22;i++){
        Q q=axis(Y,(i+.15f)*TAU/22);
        V p=q.rot({0,height,radius*.85f});
        Rand dice{seed3(i,floors,7,0x77d34u)};
        float h=dice.range(3,15),w=radius*dice.range(.098f,.218f);
        if(i%5!=1){
            box(p+Y*(h*.5f),{w,h,11.38f},HULL,.94f,q);
            box(p+Y*h,{w+1.13f,.77f,12.07f},STEEL,1,q);
        }
        if(i%4==1){
            float peak=25+(i%3)*7.f;
            V top=p+Y*peak;
            box(p+Y*(peak*.5f),{1.91f,peak,2.12f},IRON,1,q);
            box(top-Y*2.12f,{7.84f,1.11f,4.77f},STEEL,1,q);
            if(lod)continue;
            box(top+Y*3.11f,{.44f,6.43f,.44f},STEEL,1,q);
            box(top+Y*6.41f,{.49f,.42f,.51f},CINDER,1,q);
            for(int s:signs){
                V foot=p+q.rot(X*(s*12.68f));
                beam(top-Y*5.25f,foot,.44f,SLATE);
                chain(foot,top,4.9f,.137f,8);
            }
        }else if(!lod){
            for(int m=0;m<3;m++){
                float dh=dice.range(2.36f,6);
                box(p+q.rot({m*2.1f-2,h+dh*.5f,2}),{1.12f,dh,1.38f},STEEL,.88f,q);
            }
        }
    }
}
// Four concrete stepped walls around an open tidal court. Each slope
// carries a different set of residential cuts and inlet works.
void tenement(int variant){
    reset();
    variant=mod(variant,4);
    quay(93,45,variant);
    const int rises=variant==0?8:variant==1?7:9;
    const float top=15.5f*rises;
    if(lod>=3){
        for(int f=0;f<rises;f++){
            float back=105-6.48f*f;
            box({0,15.5f*f+7.73f,0},{back*2.08f,15.54f,back*2},HULL);
            box({0,15.5f*f,0},{back*2.09f+5,2.27f,back*2+5},STONE);
        }
    }
    // Three lift houses face different directions. Articulated galleries
    // bridge between the lanterns, with the whole centre left open below.
    for(int m=0;m<3;m++){
        float x=m==2?0:m==1?32.f:-32.f;
        float z=m==2?-32.f:22.f;
        float h=top+25.f+((variant*11+m*17)%23);
        V head={x,h,z};
        float sill=m==2?12.24f:-4.f;
        box({x,(h+sill)*.5f,z},{19.1f,h-sill,19.65f},STONE,.96f);
        box(head-Y*5.22f,{20.76f,9.82f,20.74f},HULL);
        if(lod>1)continue;
        box(head+Y*.32f,{21.3f,1.24f,21.59f},STEEL);
        for(int e:signs){
            V p=head+X*(e*9.54f);
            box(p-Y*(h*.5f),{2.47f,h,4.36f},SLATE);
            box(p-Y*(h*.5f)+X*(e*1.25f),{.57f,h,2.31f},LOUVER);
            if(!lod){
                for(int l=0;l<8;l++){
                    float t=(l+.5f)*h/8;
                    box(p-Y*t+Z*10.34f,{2.26f,h*.115f,1.37f},STEEL);
                    box(p-Y*t+Z*11.09f,{.27f,h*.083f,.26f},IRON);
                    box(p-Y*t+Z*11.09f-X*(e*5.31f),{6.02f,.21f,.36f},STEEL);
                }
            }
        }
        if(!lod){
            for(int l=0;l<5;l++){
                float w=9+l*1.88f;
                V p=head+V{-6.23f+l*2.42f,w*.5f,0};
                box(p,{1.63f,w,1.87f},l==2?RUST:STEEL);
                box(p+Y*(w*.43f),{1.9f,.87f,2.23f},IRON);
            }
            box(head+V{6.11f,4,0},{.51f,8,.57f},IRON);
            box(head+V{6.11f,8.28f,0},{.61f,.54f,.65f},CINDER);
        }
    }
    box({0,top+9,22},{57,4.18f,5.43f},SLATE);
    for(int s:signs){
        Q q=axis(Y,s*.532f);
        box({s*16.f,top+12,-5},{4.96f,2.99f,53.86f},STEEL,1,q);
        if(lod<2)chain({s*32.f,top+24,22},{0,top+22,-32},18.17f,.26f,12);
    }
    if(lod>2)return;
    for(int e:signs){
        float x=8.47f*e;
        box({x,4.12f,0},{4.37f,19.74f,203.21f},BASALT);
        box({x,10.52f,0},{5.03f,4.14f,213.26f},STONE);
        box({x*.74f,6.84f,0},{.38f,.57f,205.56f},STEEL);
        box({x+.67f*e,-1.51f,0},{15.46f,2.97f,217.31f},ROAD);
        if(lod>1)continue;
        for(int i=-8;i<=8;i++){
            float z=i*11.84f;
            box({x*.66f,6.12f,z},{1.72f,12.31f,2.37f},STEEL);
            beam({x*.68f,6.14f,z},{x*.18f,13.64f,z},1.16f,SLATE,2.44f);
            if(i%3==1)box({x*.603f,4.22f,z+1.29f},{.24f,.68f,.15f},CINDER);
            if(lod)continue;
            box({x*.667f,1.17f,z},{1.98f,2.33f,2.71f},IRON);
            box({x*.57f,4.28f,z},{.27f,3.84f,.84f},LOUVER);
            if(i%4==0){
                box({x*.667f,8.87f,z},{1.83f,.58f,2.71f},GOLD,.81f);
                chain({x*.66f,9.11f,z},{x*.66f,9.11f,z+22.12f},2.84f,.074f,8);
            }
        }
    }
    for(int edge=0;edge<4;edge++){
        reset(edge*PI*.5f);
        // A dark undercroft of inclined braces at the tideline.
        box({0,-2.07f,98.43f},{220,4.11f,23.74f},BASALT);
        if(lod<2)for(int s:signs){
            for(int m=0;m<9;m++){
                float x=s*(14.84f+m*11.44f);
                beam({x-4.1f,-2.8f,104.81f},{x+4.1f,14.79f,100.35f},3.84f,STONE,5.43f);
                if(!lod){
                    beam({x+3.47f,-2.51f,103.81f},{x-3.47f,14.42f,102.54f},.87f,STEEL,1.51f);
                    box({x,1.53f,98.51f},{8.21f,7.43f,5.56f},IRON);
                }
            }
        }
        for(int f=0;f<rises;f++){
            float y=f*15.5f;
            float face=105.f-f*6.48f;
            float inner=lo(face-12,38.f+3.47f*cosine(f*.67f));
            int count=hi(5,int(face/9.04f));
            bool gate=(edge==0||edge==2)&&f==0;
            bool terrace=(edge==0||edge==2)&&f==4;
            bool cutback=mod(variant+edge*3+f,7)==3;
            float gap=gate?6.91f:0.f;
            for(int s:signs){
                float width=face-gap;
                float x=s*(width*.5f+gap);
                box({x,y+6.75f,(inner+face-6)*.5f},{width,13.53f,face-inner-6},HULL,.81f);
                box({x,y+14.47f,(inner+face)*.5f},{width+1.57f,2.06f,face-inner+4},STONE,.97f);
                if(f==0)box({x,-1.93f,(inner+face)*.5f},{width,3.82f,face-inner+3.8f},STONE,.93f);
                if(lod>1)continue;
                box({x,y+13.25f,face+.92f},{width,.56f,1.47f},SLATE);
                box({x,y+.33f,face-6.f},{width,.65f,5.44f},IRON);
                if(f==0)continue;
                for(int m=0;m<count;m++){
                    float w=width/count;
                    float x=s*(m+.5f)*w;
                    Rand r{seed3(edge*127+s,f,m,key+17*variant)};
                    float z=face-4.82f;
                    bool snapped=(cutback&&m<count/2)||(edge==variant&&f>1&&f<rises-1&&m>count*.5f&&m<count*.81f&&s>0);
                    bool open=snapped||r.i(9)<2;
                    if(terrace&&m==0)continue;
                    if(!open){
                        float front=z+r.range(-.69f,2.18f);
                        box({x,y+6.89f,front-1.69f},{w-.41f,13.71f,4.61f},HULL,r.range(.77f,1.23f));
                        box({x,y+6.64f,front+.95f},{w-.25f,.72f,4.58f},STONE);
                        box({x-w*.43f,y+6.31f,front+.82f},{.78f,13.12f,3.22f},r.i(13)==0?RUST:STONE);
                        if(lod)continue;
                        for(int row=0;row<2;row++){
                            float h=y+row*6.75f;
                            box({x,h+4.67f,front+.73f},{w*.77f,2.12f,.37f},LOUVER);
                            box({x+.27f*w,h+4.67f,front+.94f},{.22f,2.19f,.49f},STEEL);
                            box({x,h+1.42f,front+2.86f},{w-.67f,.173f,.268f},STEEL);
                            box({x+.34f*w,h+.73f,front+2.86f},{.18f,1.44f,.22f},IRON);
                            if(r.i(23)==0)box({x,h+4.51f,front+.94f},{w*.29f,.37f,.11f},CINDER);
                        }
                        if(r.i(4)==0)box({x+.24f*w,y+7.41f,front+1.76f},{w*.31f,1.38f,2.37f},SLATE);
                    }else{
                        V foot={x-w*.4f,y+.13f,face+1.59f};
                        V lip={x+w*.41f,y+13.51f,face-1.16f};
                        beam(foot,lip,.83f,snapped?RUST:STEEL,1.12f);
                        if(lod)continue;
                        box({x,y+6.57f,z+.21f},{w*.89f,.41f,3.96f},IRON);
                        beam(foot+X*(w*.81f),lip-X*(w*.85f),.31f,STEEL);
                        if(snapped){
                            float spin=r.range(-.74f,.74f);
                            box({x,y+3.84f,z+2.52f},{w*.84f,.58f,5.83f},STEEL,1,axis(X,1.12f)*axis(Y,spin));
                            for(int l=0;l<4;l++){
                                V a=lip+X*(-w*.17f*l);
                                beam(a,a+V{r.range(-.84f,.21f),-r.range(2.8f,7.14f),r.range(1.1f,4.3f)},.105f,RUST);
                                float h=r.range(.33f,1.33f);
                                box({x+r.range(-2,2),y+.49f*h,face+r.range(-2,1)},{r.range(.71f,2.1f),h,r.range(.82f,2.31f)},SLATE,.89f,axis(Y,r.range(-1,1)));
                            }
                            if(m%3==0)chain(lip,lip+X*9.11f,8.18f,.088f,7);
                        }
                    }
                }
                if((f==2||f==rises-1)&&edge!=variant){
                    // Long parapets break the cellular facade into parks.
                    float xa=s*face*.48f;
                    box({xa,y+.28f,face+3.16f},{face*.77f,.68f,7.86f},STEEL);
                    box({xa,y+1.44f,face+6.81f},{face*.77f,.14f,.28f},IRON);
                    if(!lod)for(int m=0;m<14;m++)
                        box({s*face*(.12f+m*.055f),y+.91f,face+6.81f},{.144f,1.19f,.24f},STEEL);
                }
            }
        }
        if(lod<2){
            float x=(edge%2?-1:1)*(36+variant*4.36f);
            V a={x,-2,109.24f},b={x,top+4,110-rises*6.48f};
            beam(a,b,4.18f,STONE,4.89f);
            beam(a+X*5.51f,b+X*5.51f,1.24f,STEEL,2.21f);
            if(!lod){
                for(int s:signs)beam(a+X*(s*2.09f)+Z*2.11f,b+X*(s*2.09f)+Z*2.11f,.46f,STEEL);
                for(int l=1;l<rises;l++){
                    V p=a+(b-a)*(float(l)/rises);
                    box(p,{5.98f,2.13f,6.33f},STEEL);
                    box(p+Z*3.26f,{1.74f,.36f,.31f},LOUVER);
                    if(l%3==0)chain(p,b+X*5.51f,18.71f,.128f,10);
                }
            }
        }
    }
    reset();
    if(lod<2){
        for(int s:signs){
            box({s*27.f,top-.82f,0},{11.7f,1.62f,78},SLATE);
            box({0,top-.87f,s*27.f},{76,1.71f,10.81f},SLATE);
        }
        cistern({-42,top,-23},12,13.86f,lod?9:15,true);
        cistern({42,top,-17},10.7f,9.71f,lod?9:15,false);
    }
}
