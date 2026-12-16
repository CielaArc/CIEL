// Upper works. Each section of the continuous bands has the same collision
// model as a plaza slab. The half turn joins the two edges of a Möbius strip.
Q headingZ(V dir){
    if(dir.z<-.99999f)return axis(Y,PI);
    float w=root(.5f+.5f*dir.z);
    return {cross(Z,dir)*(.5f/w),w};
}
Q along(V dir){
    float flat=root(sq(dir.x)+sq(dir.z));
    if(flat<.0001f)return headingZ(dir);
    return headingZ({dir.x/flat,0,dir.z/flat})*headingZ({0,dir.y,flat});
}
V pathPoint(int form,float a,float altitude){
    if(form==0){
        float radius=22.f+3.7f*cosine(2*a);
        return {radius*cosine(a),altitude+5.3f*sine(2*a),radius*sine(a)};
    }
    if(form==1){
        float r=18.1f+7.4f*cosine(3*a);
        return {r*cosine(2*a),altitude+8.7f*sine(3*a),r*sine(2*a)};
    }
    return {21.9f*cosine(a),altitude+9.38f*sine(a),17.9f*sine(2*a)};
}
void twistedBridge(int form,float altitude){
    reset();
    int n=(form==1?138:100)/(lod?2:1);
    float breadth=form==1?3.86f:7.7f;
    V prev=pathPoint(form,0,altitude);
    for(int step=0;step<n;step++){
        float a=(step+.5f)*TAU/n;
        V next=pathPoint(form,(step+1)*TAU/n,altitude);
        V d=next-prev,p=(next+prev)*.5f;
        float l=len(d);
        Q frame=along(unit(d))*axis(Z,(form==0?a*.5f:.12f*sine(3*a)));
        int mat=form==2?BASALT:PALE;
        box(p,{breadth,1.34f,l*1.075f},mat,.9f+float(step%7)*.019f,frame);
        for(int sign:signs){
            V at=p+frame.rot(X*(float(sign)*breadth*.5f));
            box(at,{.38f,1.64f,l*1.13f},BASALT,.89f,frame);
            if(!lod){
                box(at+frame.rot(X*(.219f*sign)),{.151f,.149f,l*1.16f},form==2?MINT:HALO,1,frame);
                if(step%9==2)box(at,{.71f,2.14f,.69f},GOLD,1,frame);
            }
        }
        if(!lod&&step%6==1)
            box(p+frame.rot(Y*.702f),{breadth-.32f,.043f,.056f},GOLD,1,frame);
        prev=next;
    }
    for(int side:signs){
        float h=side*23.4f;
        box({h,altitude*.52f,0},{3.22f,altitude-2,3.71f},BASALT);
        box({h,altitude*.52f,2.1f},{.74f,altitude*.83f,.58f},LOUVER);
        box({h,altitude*.47f,2.46f},{.125f,altitude*.48f,.22f},GOLD);
        if(!lod){
            chain({h,altitude-5,0},{side*9.7f,altitude+8,13},9.66f,.095f);
        }
    }
}
void witness(){
    // A cliff-sized, split stone mask hung above the ring of columns.
    reset(0,{0,47,0});
    for(int j=0;j<24;j++){
        float f=j/23.f,y=f*23-11.5f;
        float w=9.83f+6.18f*sine(PI*f*.917f)+4.21f*f;
        float d=6.9f+f*1.8f+3.3f*sine(f*PI);
        for(int s:signs){
            box({s*(w*.25f+.41f),y,-.8f},{w*.5f,.94f,d},PALE,.8f+.18f*sine(f*2.7f));
            box({s*(w*.5f-.28f),y,3.16f},{2.49f,.92f,3.3f},GOLD,.77f,axis(Y,s*.4f));
        }
    }
    for(int s:signs){
        box({s*4.16f,2.37f,5.56f},{7,2.55f,2.18f},BASALT,.81f,axis(Z,s*.159f));
        box({s*4.16f,2.66f,6.73f},{5.1f,.33f,.34f},IVORY,1,axis(Z,s*.16f));
        box({s*4.38f,-1,5.05f},{.26f,4.71f,.58f},GOLD);
        box({s*11.44f,3,-5.51f},{4.88f,27,9.18f},BASALT,.88f,axis(Z,-s*.15f));
        box({s*11.52f,4,-.91f},{.42f,21,1.19f},GOLD,1,axis(Z,-s*.15f));
        for(int n=0;n<4;n++){
            float x=s*(15.4f+n*1.68f),h=26.f-n*2.66f;
            box({x,-.86f,-4.3f},{1.09f,h,1.68f},n%2?BASALT:STONE);
            box({x,h*-.5f-1.97f,-4.3f},{.64f,2.76f,.67f},GOLD);
        }
        chain({s*19.4f,11,-4},{s*12.12f,21,-4},6.12f,.24f);
        beam({s*11.f,9,-4},{s*20.3f,47,-4},.9f,IRON);
    }
    ring({0,5,-6.6f},22.16f,2.11f,2.33f,BASALT,40,.967f);
    ring({0,5,-5.34f},21.81f,.36f,.5f,GOLD,40,.925f);
    box({0,.51f,5.9f},{1.59f,8.04f,2.61f},PALE,.93f,axis(X,.144f));
    box({0,-5.43f,4.79f},{5.81f,.54f,1.12f},BASALT);
    box({0,8.33f,5.2f},{4.55f,4.55f,2.63f},GOLD,1,axis(Z,PI*.25f));
    box({0,8.33f,6.65f},{3.46f,3.46f,.58f},OBSIDIAN,1,axis(Z,PI*.25f));
    box({0,8.33f,7.31f},{1.47f,1.47f,.82f},IVORY,1,axis(Z,PI*.25f));
    if(!lod){
        V brow={0,8.33f,6.83f};
        ring(brow,3.61f,.17f,.32f,IRON,48);
        gnomon(brow,3.66f,36,GOLD,.114f,1.71f,.46f);
        lozenge(brow,4.62f,6.23f,.17f,GOLD);
        for(int s:signs){
            // Ribbed cheeks follow the taper of the mask. The split down
            // its centre is left open between nose, lips and chin.
            for(int m=0;m<5;m++){
                float x=(3.39f+.72f*m)*s;
                V upper={x,1.4f,5.97f};
                V lower={x*.72f,-9.41f+.71f*m,3.36f};
                beam(upper,lower,.39f,m==2?GOLD:BASALT,.46f);
                if(m==2)beam(upper+Z*.22f,lower+Z*.22f,.11f,IVORY);
            }
            beam({s*.73f,1.54f,6.51f},{s*4.98f,-1.23f,5.67f},.36f,SLATE);
            beam({s*4.98f,-1.23f,5.67f},{s*8.27f,2.27f,5.9f},.36f,SLATE);
            beam({s*2.43f,-6.86f,4.89f},{s*1.08f,-10.24f,3.62f},.38f,GOLD);
            box({s*14.14f,.34f,-4.36f},{13.79f,2.68f,1.77f},IRON);
            ring({s*12.3f,-7.14f,1.78f},4.86f,.56f,.92f,IRON,36);
            ring({s*12.3f,-7.14f,2.32f},4.81f,.17f,.25f,GOLD,36);
            lozenge({s*12.3f,-10.f,2.48f},2.36f,6.94f,.21f,GOLD);
        }
    }
    for(int j=-5;j<=5;j++){
        float a=j*.151f,h=17.f-ab(float(j))*2.1f;
        Q q=axis(Z,a);
        box(q.rot(Y*(14.f+h*.5f))-Z*5.4f,{1.49f,h,4.6f},GOLD,.82f,q);
        box(q.rot(Y*(17.f+h*.45f))-Z*5.4f,{.62f,h+5.62f,5.2f},IRON,1,q);
    }
}
void armillary(){
    reset();
    V p{0,48,-5};
    ring(p,19.24f,1.12f,2.26f,BASALT,40,.932f,0,axis(X,PI*.5f));
    ring(p,19.13f,.32f,.29f,HALO,40,.946f,0,axis(X,PI*.5f-.068f));
    ring(p,16.64f,1.4f,1.91f,STONE,40,.96f,0,axis(Y,.64f));
    ring(p,13.17f,.57f,.86f,GOLD,36,.959f,0,axis(Y,-.78f));
    for(int j=0;j<13;j++){
        float a=TAU*j/13;
        V q{cosine(a)*7.83f,0,sine(a)*7.83f};
        box(p+q,{1.62f,14.44f,1.38f},BASALT,1,axis(Y,-a));
        box(p+q*1.11f,{.21f,10.2f,.23f},MINT);
    }
    box(p,{3.6f,21.33f,3.6f},OBSIDIAN,1,axis(Y,PI*.25f));
    for(int j:signs){
        V a=p+Y*(10.4f*j);
        box(a,{4.86f,4.86f,4.86f},GOLD,.94f,axis(Z,.785f));
        box(a+Z*2.52f,{3.67f,3.67f,.41f},BASALT,1,axis(Z,.785f));
        box(a+Z*2.87f,{1.81f,1.81f,.38f},IVORY,1,axis(Z,.785f));
    }
    lineAbove(p);
}
void lineAbove(V p){
    for(int s:signs){
        V dst{22.7f*s,72,-5};
        box(dst-Y*22.f,{3.5f,48.f,5},STONE);
        chain(dst,p+X*(s*14.f),5.9f,.23f);
        chain(dst,p+Y*15.f,4.3f,.13f);
    }
}
void upper(){
    if(lod>=2||kind==0)return;
    if(kind==1){
        reset();
        spire({0,39,-11},9,35,OBSIDIAN,3);
        for(int n:signs){
            box({n*16.f,44,-8},{3.41f,39,5.08f},STONE);
            beam({n*16.f,43,-8},{0,71,-8},1.95f,STONE,2.5f);
            beam({n*16.f,45,-8},{n*6.1f,60,-8},1.16f,GOLD,1.7f);
        }
        for(int n=0;n<6;n++){
            float y=6+n*6.14f;
            for(int side:signs){
                box({side*11.71f,y,-.96f},{10.26f,.65f,4.1f},ROAD);
                box({side*11.71f,y+.7f,1.16f},{10.26f,.179f,.132f},GOLD);
                if(!lod){
                    for(int k=-2;k<=2;k++)
                        box({side*11.71f+k*2.f,y+.31f,1.13f},{.099f,.85f,.12f},IRON);
                }
            }
        }
        ring({0,24,-4},8.92f,.47f,1.03f,GOLD,32,.949f);
        ring({0,24,-4},9.61f,.14f,.22f,HALO,32,.79f);
        lozenge({0,24,-3.89f},7.36f,19.1f,.25f,IRON);
        if(!lod){
            gnomon({0,24,-3.65f},8.68f,72,GOLD,.093f,1.91f,.48f);
            for(int n=-2;n<=2;n++){
                V head={n*1.22f,45,-4};
                beam(head,head-Y*(16.f+n*n*1.16f),.109f,IRON);
                lozenge(head-Y*(16.f+n*n*1.16f),.49f,1.88f,.11f,GOLD);
            }
        }
    }
    if(kind==2)twistedBridge(0,57.44f);
    if(kind==3)armillary();
    if(kind==4)witness();
    if(kind==5)twistedBridge(2,63.28f);
    if(kind==6)twistedBridge(1,58.16f);
}
// Long vertical chasms also contain horizontal galleries which terminate at
// upper works, instead of an open lattice of parallel bridges at every height.
void suspended(){
    if(lod>1||(!i&&k<=0&&k>=-3&&j>0))return;
    u32 val=hash(key^812319u);
    if(val%7>=3)return;
    reset();
    float ht=19.f+float((val>>4)%19);
    if(val%7==0){
        twistedBridge(1,ht+7);
        for(int s:signs)spire({s*18.55f,-42,0},5.5f,ht+46,STONE,1);
    }else{
        ring({0,ht,0},17.6f,2.61f,5.1f,STONE,36,.978f,0,axis(X,PI*.5f));
        ring({0,ht+2.43f,0},16.7f,.23f,.29f,MINT,36,.94f,0,axis(X,PI*.5f));
        box({0,ht,0},{3.41f,4.1f,36},ROAD);
        box({0,ht,0},{36,4.1f,3.41f},ROAD);
        for(int h=0;h<8;h++){
            float a=TAU*h/8.f,s=sine(a),c=cosine(a);
            spire({s*17.55f,ht-51,c*17.55f},3.1f,53,STONE,h%3);
            beam({s*17.55f,ht,c*17.55f},{0,ht+26,0},.18f,IRON);
        }
    }
}

void observatory(){
    if(lod>1)return;
    const V p=perch(kind);
    if(kind==4){
        // The dial projects out from the crown, beyond the next plaza's piers.
        reset();
        for(int s:signs){
            beam(p+V{s*3.f,-1.26f,2},V{s*5.2f,68,-4.4f},1.1f,BASALT,1.41f);
            beam(p+V{s*3.f,-1.17f,-2},V{s*4.6f,73,-4.4f},.51f,GOLD,.54f);
        }
    }
    reset(0,p);
    // An exposed perch bridges the local cap and the upper air routes.
    box({0,-.69f,0},{8.14f,1.38f,8.14f},ROAD);
    box({0,-1.69f,0},{6.33f,.81f,6.33f},BASALT);
    box({0,-2.48f,0},{4.12f,1.2f,4.12f},IRON);
    ring({0,-.12f,0},4.01f,.92f,.22f,GOLD,12,.981f,0,axis(X,PI*.5f));
    for(int s:signs){
        box({s*3.72f,1.31f,-3.24f},{.54f,5.81f,.54f},BASALT);
        box({s*3.72f,2.07f,-2.96f},{.093f,3.81f,.094f},IVORY);
        box({s*3.72f,4.26f,-3.24f},{.65f,.35f,.65f},GOLD);
        beam({s*3.72f,4.39f,-3.24f},{s*5.97f,8.21f,-3.24f},.27f,GOLD);
        beam({s*3.72f,2.73f,-3.24f},{s*5.97f,5.2f,-3.24f},.19f,IRON);
    }
    if(!lod){
        ring({0,.059f,0},2.27f,.25f,.091f,GOLD,24,.87f,0,axis(X,PI*.5f));
        ring({0,.08f,0},2.7f,.13f,.11f,HALO,20,.87f,0,axis(X,PI*.5f));
    }
}
