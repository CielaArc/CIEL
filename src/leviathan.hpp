// The Hospice is a pair of immense, immobile engine houses around a through
// hall. All positions, including those used by the catwalks, are station-local.
// Wear is a function of the part, not of the number of boxes emitted at a LOD.
void leviathan(int variant){
    reset();
    const bool fine=lod==0, close=lod<2, middle=lod<3;
    const bool wreck=variant&1, reversed=variant>=2;
    const float hand=reversed?-1.f:1.f;
    const Q flat=axis(X,PI*.5f);
    const u32 patina=seed3(i,j,k,0x7253u+u32(variant)*97);
    auto scar=[&](int a,int b,int c){return seed3(a,b,c,patina);};
    // Pairs of crossed plates produce a twelve-sided cast section without
    // a custom mesh. The overlap is solid and remains susceptible to carving.
    auto shaft=[&](V a,V b,float r,int mat,int sides=1,float tone=1.f){
        V d=b-a;
        const Q q=fromY(unit(d));
        const float w=r*(sides==1?1.65f:1.888f);
        const float h=r*(sides==1?1.65f:sides==2?.79f:.532f);
        for(int f=0;f<sides;f++){
            const Q rot=q*axis(Y,f*PI/(2*sides));
            box((a+b)*.5f,{w,len(d),h},mat,tone,rot);
            if(sides>1)box((a+b)*.5f,{h,len(d),w},mat,tone,rot);
        }
    };
    auto collar=[&](V p,V d,float r,float l,int mat,int sides=2,float tone=1.f){
        shaft(p-d*(l*.5f),p+d*(l*.5f),r,mat,sides,tone);
    };
    // A catwalk's centre line denotes its walking surface. The exposed
    // stringers, treads and rope guards don't protrude through that surface.
    auto ramp=[&](V a,V b,float width,int bars){
        const V d=b-a,mid=(a+b)*.5f;
        const Q slope=along(unit(d));
        const V up=slope.rot(Y);
        box(mid-up*.525f,{width,1.05f,len(d)+.12f},PLATE,1.02f,slope);
        if(!close)return;
        for(int side:signs){
            const V edge=X*(side*(width*.5f-.13f));
            box(mid+edge-up*.47f,{.51f,1.43f,len(d)+.1f},STEEL,.79f,slope);
            box(mid+edge+Y*1.21f,{.128f,.144f,len(d)},STEEL,1.18f,slope);
            if(fine)box(mid+edge+Y*.686f,{.064f,.067f,len(d)},CABLE,.97f,slope);
            for(int m=0;m<bars;m+=fine?1:3){
                V at=a+edge+d*((m+.5f)/bars);
                box(at+Y*.71f,{.118f,1.23f,.132f},m%4==0?RUST:STEEL);
                if(fine&&m%5==1){
                    box(at+Y*1.265f,{.214f,.212f,.233f},OBSIDIAN);
                    box(at+Y*1.404f,{.112f,.109f,.134f},CINDER,.72f);
                }
            }
        }
        for(int m=0;m<bars*2;m+=fine?1:4){
            V at=a+d*((m+.5f)/(bars*2));
            box(at-up*.045f,{width-.42f,.112f,.096f},IRON,.84f,slope);
            if(m%4==0)box(at-up*1.16f,{width+.78f,.61f,.47f},STEEL,.8f,slope);
        }
    };
    // Horizontal gaps between the two engine houses form the docking hall.
    // The landing at either end is level with its station's main walkway.
    for(int s:signs){
        const float z=float(s);
        box({0,-.68f,141*z},{7.42f,1.36f,8.08f},PLATE);
        ramp({0,0,137*z},{0,31.5f,48*z},6.35f,24);
        if(close)for(int m=0;m<4;m++){
            const float f=.162f+m*.222f,at=mix(137,48,f)*z,h=f*31.5f;
            box({0,h-2.36f,at},{9.46f,2.25f,2.28f},IRON);
            for(int side:signs){
                const V foot={4.02f*side,h-1.5f,at};
                beam(foot,{5.91f*side,-4,at},1.14f,STEEL);
                beam(foot,{3.51f*side,h-5.15f,at+z*8.3f},.57f,RUST);
                if(fine){
                    box(foot+Y*1.85f,{.416f,6.21f,.39f},STEEL);
                    box(foot+Y*4.98f,{.716f,.42f,.76f},IRON);
                    box(foot+Y*4.67f,{.25f,.294f,.26f},CINDER,.71f);
                    if(m<3)chain(foot+Y*4.91f,foot+V{0,11.903f,-19.758f*z},1.73f,.065f,6);
                }
            }
        }
    }
    box({0,29.51f,0},{46,3.98f,97},STEEL,.79f);
    box({0,79.5f,35},{44,4,14},PLATE,.97f);
    box({0,79.5f,-32},{44,4,20},PLATE,.97f);
    if(middle){
        // Twin return flights. Leave an open slot all the way through the roof
        // on the outer run and through the intermediate landing on the inner.
        for(int s:signs){
            const float x=float(s);
            ramp({x*10.5f,31.5f,28},{x*10.5f,56.5f,-28},4.928f,17);
            ramp({x*16.5f,56.5f,-28},{x*16.5f,81.5f,28},4.928f,17);
            box({x*13.5f,55.63f,-34.5f},{16,1.74f,13.1f},PLATE);
            box({x*10.45f,79.5f,0},{5.86f,4,44},STEEL);
            box({x*20.65f,79.5f,0},{2.46f,4,44},STEEL);
        }
    }
    // A cantilevered cable bridge above the docking throat. Pulley guides
    // are outboard of both the maintenance ramps and the returned landings.
    if(middle)for(int face:signs){
        const float z=41.74f*face;
        box({0,78.02f,z},{45.23f,1.58f,2.62f},IRON);
        box({0,86.48f,z},{44.91f,.46f,.82f},STEEL);
        for(int n=-4;n<4;n++){
            const float x=n*5.56f;
            beam({x,n%2?86.46f:78.13f,z},{x+5.56f,n%2?78.13f:86.46f,z},.531f,STEEL);
            box({x,82.24f,z},{.37f,8.33f,.51f},RUST,.841f);
        }
        if(fine)for(int s:signs){
            const V winch={s*5.94f,76.41f,z+face*1.48f};
            collar(winch,Z,1.862f,1.536f,STEEL,3);
            ring(winch+Z*(face*.86f),1.18f,.236f,.37f,IRON,11);
            for(int strand:signs){
                const float x=winch.x+strand*1.124f;
                const float drop=9.42f+(s<0?1.66f:5.21f);
                beam({x,winch.y,winch.z},{x,winch.y-drop,winch.z},.169f,CABLE);
                box({x,winch.y-drop,winch.z},{.49f,1.372f,.61f},RUST);
            }
        }
    }
    if(close){
        // The abandoned clock hangs well above the walking and reward lanes.
        // Its inner circle frames the open put-through skylight.
        const V bell={0,55,0};
        for(int n=0;n<3;n++){
            const Q q=axis(Y,.118f*n);
            ring(bell,5.61f+n*1.36f,n==1?.19f:.63f,n==1?.29f:1.21f,n==1?RUST:STEEL,fine?40:21,.971f,.14f*n,q);
        }
        for(int s:signs){
            beam({s*6.f,61,0},{s*9.8f,77.7f,0},.81f,STEEL);
            beam({s*1.8f,50,0},{s*1.8f,42,0},.32f,IRON);
            box({s*1.8f,41.38f,0},{.58f,1.72f,.59f},RUST);
            for(int j=-3;j<=3;j++){
                const float z=11.63f*j;
                box({s*21.15f,54,z},{2.34f,47,2.07f},STEEL,.97f);
                box({s*21.09f,35.01f,z},{3.43f,7.15f,3.86f},IRON);
                if(fine){
                    box({s*19.78f,54,z},{.53f,46,.54f},RUST);
                    for(int m=0;m<6;m++)
                        box({s*20.47f,38.9f+6.94f*m,z},{2.37f,.61f,2.81f},STEEL);
                }
            }
            for(int m=0;m<9;m++){
                float z=-45.5f+11.375f*m;
                box({s*6.206f,31.43f,z},{.268f,.204f,8.135f},IRON);
                if(fine)for(int j=0;j<7;j++)
                    box({s*6.783f,31.447f,z-3.6f+1.18f*j},{.64f,.148f,.118f},RUST);
            }
            for(int v:signs){
                box({s*6.4f,53.87f,v*43.23f},{2.92f,47.42f,5.31f},STEEL);
                box({s*6.4f,39.23f,v*43.93f},{3.39f,15.42f,5.53f},RUST,.71f);
                box({s*6.4f,45.41f,v*46.74f},{1.65f,22.78f,.42f},LOUVER);
                box({s*6.4f,44.36f,v*47.07f},{.164f,15.3f,.24f},CINDER,.62f);
                beam({s*6.41f,53.63f,v*43.51f},{s*20.9f,72.5f,v*43.51f},1.26f,STEEL);
                if(fine)chain({s*4.94f,67.41f,v*44.14f},{s*2.34f,46.72f,v*24.16f},4.26f,.082f,9);
            }
        }
        box(bell,{.33f,11.56f,.33f},CINDER,.67f);
        box(bell+Y*1.39f,{3.48f,3.48f,1.76f},OBSIDIAN,1,axis(Z,PI*.25f));
        box(bell+Y*1.39f,{1.36f,1.36f,1.87f},RUST,1,axis(Z,PI*.25f));
        if(fine){
            for(int m=0;m<32;m++){
                const Q q=axis(Z,m*PI/16);
                box(bell+q.rot(Y*6.32f),{.118f,m%4==0?1.67f:.81f,1.434f},m%8==0?CINDER:STEEL,.98f,q);
            }
            for(int s:signs)for(int n=0;n<6;n++){
                const float x=s*(3.82f+n*1.28f);
                box({x,26.63f,0},{.49f,2.14f,84.18f},STEEL);
            }
        }
    }
    // The skin follows a stack of changing waterlines. Each waterline has
    // an elliptical bow and stern. The slot is never filled in at lower detail.
    struct Strake {float low,high,half,end;};
    constexpr Strake profiles[]={
        {19,22,24,17},{22,26,33,23},{26,31.5f,39,28},{31.5f,38,44,32},
        {38,48,47,36},{48,60,48,38},{60,69,46,36},{69,75,43,33},
        {75,79,38,28},{79,81.5f,32,21}
    };
    for(int s:signs){
        float end=s*hand;
        if(!middle){
            box({s*53.f,53,0},{62,57,88},HULL);
            box({s*96.f,54,0},{24,45,68},HULL);
            box({s*110.5f,53,0},{7,30,46},STEEL);
            box({s*45.5f,23,0},{82,9,67},IRON);
            for(int v:signs){
                for(int m=0;m<3;m++)box({s*50.f,41.f+13*m,v*44.5f},{66,2.5f,3.27f},IRON);
                box({s*70.f,54,v*44.56f},{3.56f,49,3.5f},STEEL);
            }
        }else for(int m=0;m<10;m++){
            const auto& band=profiles[m];
            const float top=band.high,h=top-band.low,y=top-h*.5f,z=band.half;
            const float nose=band.end*(end<0?.87f:1.065f);
            int plate=m<3?IRON:m>=8?STEEL:HULL;
            const bool breached=wreck&&end<0&&m>=6;
            const float stop=breached?71.f:83.f;
            const float inner=m<=1?4.5f:22;
            box({s*(stop+inner)*.5f,y,0},{stop-inner,h,2*z},plate,m<4?.862f:.965f);
            const int n=fine?7:5;
            for(int f=0;f<n;f++){
                const float u=(f+.49f)/n;
                const float reach=z*root(1-u*u);
                const float x=stop+(f+.5f)*nose/n;
                const int mat=breached?RUST:plate;
                if(breached&&f>3&&m>6)break;
                box({s*x,y,0},{nose/n,h,reach*2},mat,.9f+.025f*(f%4));
                if(!close||m<2)continue;
                for(int v:signs){
                    const float beak=s*(stop+f*nose/n);
                    const float face=v*reach;
                    box({s*x,top-.41f,face},{nose/n+.22f,.81f,.818f},STEEL,1.012f);
                    if(fine){
                        box({beak+s*.38f,y,face},{.431f,h,.742f},RUST,.877f);
                        for(int w=1;w<=2;w++){
                            box({s*x,y-h*.5f+w*h*.303f,face+v*.37f},
                                {nose/n-.08f,.131f,.83f},STEEL,1.056f);
                        }
                    }
                }
            }
            if(!close)continue;
            for(int v:signs){
                float face=v*z;
                box({s*(stop+22)*.5f,top-.26f,face},{stop-21.24f,.668f,1.689f},STEEL,.99f);
                if(m>=3&&m<=8){
                    // Long segmented cooling fins follow the curvature of the hull.
                    const int louvres=fine?int(h/.91f):2;
                    for(int row=0;row<louvres;row++){
                        const float y0=band.low+.3f+(row+.25f)*(h-.67f)/louvres;
                        const int bays=fine?4:1;
                        for(int n=0;n<bays;n++){
                            u32 value=scar(v*(m+1),s*(row+1),n);
                            float bay=(stop-22)/bays;
                            float x=22+(n+.5f)*bay;
                            const bool broken=value%23<(wreck?5u:1u);
                            if(broken&&n%2==0)continue;
                            box({s*x,y0,face+v*.481f},{bay-.128f,.19f,1.04f},
                                broken?RUST:STEEL,.842f+float(value%181)*.001f,
                                axis(X,v*(broken?.819f:.26f)));
                        }
                    }
                }
            }
        }
        if(!middle)continue;
        // Rounded belt pavilions, daylight galleries and slotted observation
        // windows. Vertical service lines cross the long horizontal knife edges.
        for(int v:signs){
            for(int lane=0;lane<3;lane++){
                const float y=lane==0?39.58f:lane==1?56.35f:69.79f;
                const float z=v*(lane==0?47.97f:lane==1?48.96f:44.66f);
                const int count=close?4:1;
                for(int bay=0;bay<count;bay++){
                    if(wreck&&end<0&&lane==2&&bay>=3)continue;
                    float w=61.f/count,x=s*(22+(bay+.5f)*w);
                    box({x,y,z},{w-.28f,2.9f,1.98f},IRON,.89f);
                    if(!close)continue;
                    box({x,y,z+v*1.036f},{w-.76f,1.636f,.309f},OBSIDIAN,.92f);
                    box({x,y+1.293f,z+v*.962f},{w+.16f,.38f,1.52f},STEEL,1.064f);
                    if(fine){
                        box({x,y-.986f,z+v*1.056f},{w-.026f,.17f,1.034f},STEEL,.862f);
                        for(int bar=-3;bar<=3;bar++){
                            box({x+bar*1.92f,y,z+v*1.257f},{.117f,1.97f,.126f},STEEL,1.023f);
                            if(scar(s*(bar+4),lane+1,v*(bay+1))%29==2)
                                box({x+bar*1.92f-.93f,y,z+v*1.201f},{1.51f,.415f,.112f},CINDER,.623f);
                        }
                    }
                }
            }
            if(!close)continue;
            for(int rib=0;rib<=4;rib++){
                if(wreck&&rib==4&&end<0)continue;
                const float x=s*(22.13f+rib*15.18f);
                const int mat=rib%2?IRON:STEEL;
                const float w=rib%2?.37f:1.47f;
                V last={x,27.5f,v*41.03f};
                for(int m=3;m<10;m++){
                    V next={x,profiles[m].high,v*(profiles[m].half+2.54f)};
                    if(m==3||m>=7)next.z+=1.29f*v;
                    beam(last,next,w,mat,w*1.34f);
                    if(fine&&rib%2==0){
                        V out={s*1.182f,0,v*.23f};
                        beam(last+out,next+out,.296f,RUST);
                        box(next,{2.34f,.57f,2.14f},STEEL);
                    }
                    last=next;
                }
            }
            // Deeply recessed circular inspection ports, black faces with narrow
            // irises; visibly unlit except for the occasional pilot ember.
            for(int row=0;row<2;row++)for(int m=0;m<4;m++){
                const float x=s*(28.72f+15.42f*m),y=row?64.7f:51.18f;
                if(wreck&&end<0&&row&&m==3)continue;
                const float r=(m%3==1?2.1f:1.54f)*(row?.82f:1.f);
                V p={x,y,v*(row?47.94f:50.04f)};
                box(p-Z*(v*.739f),{r*1.77f,r*1.792f,2.279f},IRON);
                box(p+Z*(v*.462f),{r*1.46f,r*1.46f,.317f},OBSIDIAN,.82f);
                if(fine){
                    ring(p+Z*(v*.442f),r,.273f,.742f,STEEL,11);
                    if(m==1)box(p+Z*(v*.665f),{r*.178f,r*1.083f,.082f},CINDER,.628f);
                }
            }
        }
        const float capX=s*(83+38*(end<0?.87f:1.065f));
        if(close){
            box({capX,54.16f,0},{2.72f,14.5f,26.54f},IRON);
            for(int v:signs){
                const V lens={capX+s*1.57f,53.181f,v*6.28f};
                box(lens,{1.27f,7.46f,7.46f},OBSIDIAN);
                ring(lens,4.87f,.93f,2.39f,STEEL,fine?17:9,.991f,.106f,axis(Y,PI*.5f));
                if(fine){
                    ring(lens+X*(s*.72f),3.81f,.23f,.29f,RUST,15,.928f,.103f,axis(Y,PI*.5f));
                    for(int m=-3;m<=3;m++)
                        box(lens+V{s*.736f,m*.83f,0},{.31f,.146f,6.89f},STEEL);
                }
            }
            // Missing bow panels expose snapped struts instead of a new wall.
            if(wreck&&end<0)for(int m=0;m<13;m++){
                V root={s*(68+1.24f*m),61.37f,m*4.59f-28};
                const float drop=5.f+float(scar(m,0,2)%18);
                beam(root,root+V{s*(8.f+m*.93f),drop,3.217f},1.063f,m%2?RUST:STEEL);
            }
        }
    }
    // Four paired outriggers. A leg is three separate members with an offset
    // knee and a deep telescoping ankle. Collar planes follow the local axis.
    for(int side:signs)for(int leg=0;leg<4;leg++){
        const float z=float(side),x=(leg<2?-1.f:1.f);
        const bool outer=(leg==0||leg==3);
        const float swing=(leg%2?1.f:-1.f)*(reversed?-1.f:1.f);
        const V hip={x*(outer?78.5f:31.15f),37.34f,z*38.13f};
        const V elbow={hip.x+x*(outer?12.03f:4.91f),31.1f+1.72f*swing,z*(68.86f+2.94f*swing)};
        const V knee={elbow.x+x*(outer?7.23f:5.f),15.624f+swing*2.14f,z*(87.86f+3.74f*swing)};
        const V foot={knee.x+x*(outer?4.61f:2.41f),-7.21f,z*(99.55f+swing*6.7f)};
        const bool failed=wreck&&leg==(reversed?3:0)&&side==(variant==1?1:-1);
        V joint[]={hip,elbow,knee,foot};
        constexpr float radius[]={9.73f,6.12f,3.15f};
        for(int n=0;n<3;n++){
            if(failed&&n==2)break;
            const V start=joint[n],end=joint[n+1],span=end-start;
            const float r=radius[n],l=len(span);
            const V u=unit(span),across=unit(cross(Y,u)),up=unit(cross(u,across));
            const int mat=n==0?STEEL:n==1?IRON:STEEL;
            shaft(start,end,r,mat,close?(fine?3:2):1,n==1?.863f:1.086f);
            if(!middle)continue;
            collar(start+u*(n==0?10.87f:2.24f),u,r*1.192f,n?4.18f:6.23f,IRON,fine?2:1);
            collar(end-u*1.82f,u,r*1.071f,2.93f,RUST,fine?2:1);
            if(!close)continue;
            for(int v:signs){
                const V off=across*(v*r*.9f)+up*(r*.614f);
                const V root=start+off+u*(n==0?6.342f:2.23f),tip=end+off-u*1.24f;
                beam(root,tip,r*.142f,STEEL);
                beam(root,root+(tip-root)*.55f,r*.262f,IRON);
                if(fine){
                    beam(start+up*(r*.853f)+across*(v*r*.547f),
                         end+up*(r*.853f)+across*(v*r*.547f),r*.084f,STEEL);
                    const V p=tip-u*2.46f;
                    collar(p,u,r*.139f,.64f,RUST,1);
                }
            }
            if(fine){
                for(int band=0;band<4;band++){
                    const V p=start+u*(l*(.272f+.169f*band));
                    collar(p,u,r*1.024f,.56f,band==2?RUST:STEEL,2,band==2?.98f:.823f);
                }
            }
        }
        {
            collar(elbow,X,9.75f,16.94f,STEEL,fine?3:middle?2:1);
            collar(knee,X,6.23f,11.93f,IRON,fine?3:middle?2:1);
            if(!failed)collar(foot+Y*4.372f,Y,4.516f,1.647f,STEEL,close?2:1);
        }
        if(!close)continue;
        for(int v:signs){
            for(int j=0;j<2;j++){
                const float r=j?4.846f:7.163f;
                const V p=joint[j+1]+X*(v*(j?5.97f:8.51f));
                collar(p,X,r,1.24f,IRON,fine?2:1);
                collar(p+X*(v*.64f),X,r*.47f,.51f,STEEL,fine?2:1);
                if(fine){
                    ring(p+X*(v*.361f),r*.783f,.38f,.906f,RUST,13,.966f,0,axis(Y,PI*.5f));
                    for(int tick=0;tick<6;tick++){
                        float a=tick*PI/3;
                        const V pos=p+V{v*.928f,.543f*r*sine(a),.543f*r*cosine(a)};
                        box(pos,{.711f,.422f,.471f},STEEL,1.193f);
                    }
                }
            }
        }
        const V spine={x*(outer?67.f:29.f),46.37f,z*48.014f};
        beam(spine,elbow+Y*7.74f,2.14f,IRON);
        if(fine){
            chain(spine,elbow+X*(x*7.84f),8.372f,.446f,10);
            chain(elbow-X*(x*6.07f),knee-X*(x*4.16f),6.718f,.294f,9);
        }
        if(failed)for(int n=0;n<8;n++){
            float h=6.74f+float(scar(n,1,19)%8);
            chain(knee+X*(n-4.f),knee+V{n*1.091f-4.f,-h,6.f},4.72f,.168f,8);
        }
    }
    // Two roof collectors. Meridians and horizontal hoops are independent
    // geometry. A missing section leaves a lacework of old ribs behind.
    for(int s:signs){
        const bool main=hand*s>0,ruin=wreck&&!main;
        const float r=main?30.26f:23.49f;
        const float rise=main?(variant==2?35.f:26.73f):21.36f;
        const V seat={s*(main?54.86f:60.f),84,main?-1.91f:2.24f};
        if(!middle){
            for(int h=0;h<3;h++){
                if(ruin&&h==2)break;
                float span=r*(1.78f-.36f*h);
                box(seat+Y*(rise*(h+.5f)/3),{span,rise/3,span},h==0?STEEL:IRON);
            }
            continue;
        }
        collar(seat-Y*1.26f,Y,r,4.66f,STEEL,close?3:2);
        const int meridians=fine?26:close?16:11;
        const int parallels=fine?9:close?6:4;
        const bool open=main||variant==2;
        auto shell=[&](float a,float b){
            return seat+V{r*cosine(b)*sine(a),rise*sine(b),r*cosine(b)*cosine(a)};
        };
        for(int n=0;n<meridians;n++){
            const float a=n*TAU/meridians;
            V last=shell(a,0);
            for(int m=1;m<=parallels;m++){
                if(ruin&&n*3<meridians&&m>parallels*.507f)break;
                const float lat=m*PI*.5f/parallels;
                const V next=shell(a,lat);
                beam(last,next,close?(n%4?.493f:.891f):1.118f,n%3?STEEL:IRON);
                if(close&&m<parallels){
                    V edge=shell(a+TAU/meridians,lat);
                    beam(next,edge,m%3?.39f:.621f,STEEL);
                    if(fine&&open&&(n+m)%2==0)
                        beam(last,edge,.179f,CABLE);
                }
                last=next;
            }
        }
        // The dark receiver sits behind the grille, leaving a silhouette gap.
        if(!ruin){
            const int levels=fine?13:close?7:3;
            for(int n=0;n<levels;n++){
                float f=(n+.5f)/levels;
                const float rad=r*root(1-f*f)*(open?.756f:.949f);
                const float high=rise*(open?.773f:.916f)/levels;
                collar(seat+Y*(high*(n+.5f)),Y,rad,high,open?OBSIDIAN:IRON,close?3:1,.83f);
            }
            collar(seat+Y*rise,Y,3.81f,1.89f,STEEL,close?2:1);
        }
        if(!close)continue;
        ring(seat+Y*.47f,r+.48f,.877f,.681f,STEEL,fine?40:22,1,0,flat);
        ring(seat-Y*2.14f,r+.31f,1.051f,1.486f,RUST,fine?40:22,.976f,0,flat);
        if(main&&fine){
            for(int n=0;n<11;n++){
                const V p=seat+Y*(6.77f+n*1.246f);
                box(p,{32.418f,.266f,1.742f},STEEL,.913f,axis(Y,.744f));
            }
        }
    }
    // Asymmetric forest of aerials. Posts stand over the vertical load paths,
    // with a shared beacon suspended on an unbroken pair of wires.
    V tops[8];
    for(int s:signs)for(int v:signs)for(int m=0;m<2;m++){
        const int id=(s>0?4:0)+(v>0?2:0)+m;
        float h=m==0?24.64f:41.15f;
        if(m==1&&v==1&&s*hand>0)h=59.14f;
        if(reversed&&m==0)h+=11.46f;
        const bool broken=wreck&&s*hand<0&&v>0;
        if(broken)h*=.42f;
        const V root={s*(m?82.46f:25.21f),79.81f,v*(m?26.41f:36.17f)};
        const V tip=root+V{broken?s*8.677f:0,h,0};
        const V dir=unit(tip-root);
        tops[id]=tip;
        beam(root,tip,m?1.623f:1.374f,STEEL);
        box(tip,{4.39f,2.32f,4.47f},IRON);
        if(!middle)continue;
        collar(root+dir*5.47f,dir,2.51f,14.27f,IRON,close?2:1);
        box(tip+Y*3.79f,{.347f,6.851f,.41f},IRON);
        if(!close)continue;
        const V crow=tip-dir*4.106f;
        box(crow,{6.671f,1.83f,5.16f},HULL);
        box(crow+Y*1.004f,{7.03f,.258f,5.737f},STEEL);
        box(tip+Y*7.415f,{.64f,.88f,.641f},CINDER,.692f);
        for(int n:signs){
            beam(root+X*(n*5.476f),root+dir*15.45f,.617f,STEEL);
            if(fine){
                beam(root+X*(n*1.183f),crow+X*(n*.81f),.18f,RUST);
                for(int r=0;r<5;r++)
                    box(crow+V{n*2.843f,1.77f,r-2.f},{.105f,1.26f,.117f},STEEL);
            }
        }
        if(m){
            box(tip-dir*11.332f,{11.26f,.641f,.72f},IRON);
            for(int q=-2;q<=2;q++)
                box(tip-dir*10.86f+X*(q*2.17f),{.133f,3.249f,.124f},STEEL);
        }
    }
    if(close){
        for(int n=0;n<8;n++){
            if(n%2==0){
                chain(tops[n],tops[n+1],7.1f,.194f,16);
                if(fine)chain(tops[n]-Y*3.79f,tops[n+1]-Y*4.1f,10.12f,.142f,16);
            }
            if(n%4<2)chain(tops[n],tops[n+2],8.73f,.169f,16);
            if(n==0||n==2)chain(tops[n],tops[n+4],5.76f,.184f,16);
        }
        // Machinery below the keel. Hanging condensers are well clear of the
        // inner ramp and let the water show through between adjacent banks.
        for(int s:signs)for(int n=0;n<6;n++){
            const float x=s*(27.281f+11.46f*n);
            const V base={x,18.76f,n%2?-5.41f:5.41f};
            const float drop=4.41f+float(scar(s,n,7)%51)*.11f;
            shaft(base,base-Y*drop,3.76f,IRON,fine?3:1);
            collar(base-Y*(drop-.626f),Y,3.93f,1.12f,STEEL,fine?2:1);
            if(fine){
                collar(base-Y*(drop+.48f),Y,2.37f,1.43f,RUST,2);
                for(int v:signs)
                    beam(base+V{0,-drop*.627f,v*3.332f},base+V{0,3.61f,v*17.74f},.87f,STEEL);
                if(n%3==1)chain(base-Y*drop,base+V{s*7.f,-drop-1,7},6.347f,.16f,9);
            }
        }
    }
}
