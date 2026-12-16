// The sea and city occupy separate damage archives. Only the loaded world is
// resident in the collision kernel, even when a crossing changes the up axis.
static void buildTide(int hx,int hy,int hz){
    const V viewer={hx*PITCH,hy*HEIGHT,hz*PITCH};
    int cx=floori(hx*.5f+.5f),cz=floori(hz*.5f+.5f);
    int horizon=detail==2?6:detail==1?5:4;
    for(int shell=0;shell<=horizon;shell++)for(int j=0;j<2;j++)
        for(int i=-shell;i<=shell;i++)for(int k=-shell;k<=shell;k++){
            if(hi(i<0?-i:i,k<0?-k:k)!=shell)continue;
            int x=cx+i,z=cz+k;
            V center{x*STRAIT,TIDE0+j*ROOF,z*STRAIT};
            V delta=center-viewer;
            float horizontal=root(delta.x*delta.x+delta.z*delta.z);
            if(horizontal>STRAIT*(horizon+.36f))continue;
            float v=hi(0.f,ab(delta.y)-196.f);
            float distance=root(horizontal*horizontal+v*v);
            int lod=distance<296.f?0:distance<(detail==0?417.f:529.f)?1:distance<(detail==0?689.f:852.f)?2:3;
            City city{x,j,z,lod,center};city.inverted=(j!=0);
            queryCuts(center,{55,j?-81.f:81.f,56},{267,274,255});
            city.shore();
            if(seaStation(x,j,z)==9)city.circuit();
            flush();
        }
}
