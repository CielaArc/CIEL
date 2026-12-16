#include "math.hpp"
#ifdef __wasm__
// Compiler generated aggregate copies have no libc in the freestanding build.
extern "C" void *memcpy(void *out,const void *in,__SIZE_TYPE__ n){
    auto *a=(u8*)out;auto *b=(const u8*)in;for(__SIZE_TYPE__ i=0;i<n;i++)a[i]=b[i];return out;
}
extern "C" void *memset(void *out,int c,__SIZE_TYPE__ n){
    auto *a=(u8*)out;for(__SIZE_TYPE__ i=0;i<n;i++)a[i]=u8(c);return out;
}
#endif

// Coordinates are in metres. Each instance is also its own oriented collider.
// This is the interleaved GPU layout. Keep it in sync with render.js.
enum Material { STONE, PALE, BASALT, IRON, GOLD, CARMINE, IVORY, EMBER, MINT,
                FLAG, SEAL, LOUVER, ROAD, RELIEF, CABLE, PLATE, HALO, SLATE,
                RUNE, MIST, OBSIDIAN, CERAMIC, CLOTH, WRAP, GLOW, GLASS, STEEL, HULL, RUST, CINDER, LOAM, BARK, LEAF, IVY, FLOWER, REDPETAL, FLAX, SCARLET, STEM, FERN, TIMBER, WINDOW,
                ALABASTER, GILT, LAPIS, NACRE, CELADON, MOSAIC, AUREOLE, PORPHYRY, PAVEMENT, COUNT_MAT };
struct Box { V p; float mat; V h; float tone; Q q; };
// Low tones of the soft stem material are reserved for whole understory
// plants. Three high fractional bits select a species, the rest vary its habit.
enum Understory { WATCHWOOD, RIBFERN, LUNG_VINE, TOOTH_LEAF, UNDERSTORY_COUNT };
static bool understory(const Box& b){return b.mat==float(STEM)&&b.tone<.5f;}
static int species(const Box& b){return int(b.tone*8.f);}
struct Bounds {
    V a,b;
    void add(V c,V h){a=min3(a,c-h);b=max3(b,c+h);}
    V center()const{return (a+b)*.5f;}
    V half()const{return (b-a)*.5f;}
    bool intersects(V l,V u)const{return a.x<=u.x && a.y<=u.y && a.z<=u.z && b.x>=l.x && b.y>=l.y && b.z>=l.z;}
};
static V extent(const Box& b){
    return abs3(b.q.rot(X))*b.h.x+abs3(b.q.rot(Y))*b.h.y+abs3(b.q.rot(Z))*b.h.z;
}
static constexpr int CAP=310000, GROUP=40, MAX_GROUPS=CAP/GROUP+8000, MAX_CUTS=65536;
static constexpr float PITCH=162, HEIGHT=108, TIDE0=3456, ROOF=600, STRAIT=324;
static u32 seed;
static inline bool plant(float m){return m>=float(LEAF)&&m<=float(FERN);}
static bool seascape, generatedAtSea, ready;
static int tower=-1,generatedTower=-1;
API void setSea(int value){seascape=value!=0;tower=-1;}
API void setTower(int floor){seascape=false;tower=lo(8,hi(0,floor));}
API int isSea(){return seascape?1:0;}
// Between inhabited coasts there are empty basins thousands of metres wide.
// Even ceiling rails disappear. Seeded offsets repeat only the broad rhythm.
static float oceanDistance(float x,float z){
    int i=floori(x/23.f+.5f),k=floori((z-7.f)/23.f+.5f);
    u32 h=seed3(i,151,k,seed^0x4aceu);
    float dx=x-i*23.f, dz=z-(7.f+23.f*k);
    if(i||k){dx+=int(h%7)-3;dz+=int((h>>5)%7)-3;}
    return root(dx*dx+dz*dz);
}
API float quietSea(float x,float z){return oceanDistance(x/STRAIT,z/STRAIT);}
static int coastKind(int x,int upper,int z){
    float d=oceanDistance(float(x),float(z));
    if(d<5.36f)return d<.51f&&!upper?7:8;
    if(!upper){
        if(z==0&&x==0)return 0;
        if(z==0&&x==-1)return 1;
        if(z==1&&x==1)return 2;
        if(z==-1&&x==1)return 1;
        if(z==-1&&x==0)return 3;
        if(z==1&&x==0)return 4;
        if(z==0&&x==1)return 6;
    }else{
        if(!x&&!z)return 1;
        if(coastKind(x,0,z)==6)return 5;
        if(x==-1&&z==0)return 4;
        if(!x&&z==1)return 2;
    }
    constexpr int kinds[]={0,1,2,3,4,5,6,5,5,4,1,2,3};
    return kinds[seed3(x,upper,z,seed^0x13ea601u)%13];
}
// A loop occupies the entire gap between both water planes. Keep all
// inhabited harbours, grove roofs, and the empty sky above the ferry clear.
static int seaStation(int x,int upper,int z){
    if(x==-2&&z==1)return 9;
    const int kind=coastKind(x,upper,z);
    if(kind==5 && (sq(float(x+2))+sq(float(z-1)))>49 && seed3(x,0,z,seed^0xf996435u)%9==0
            && coastKind(x,!upper,z)==5)return 9;
    return kind;
}
API int station(int x,int upper,int z){return seaStation(x,upper,z);}
static Box world[CAP], visible[CAP];
// A small, conservative depth fill avoids shading solid walls behind the
// nearest slabs. Plant cards and the flags have non-solid silhouettes.
static constexpr int BLOCKERS=3072;
static Box blockers[BLOCKERS];
API Box* blockerData(){return blockers;}
API int blockersForView(int n,float x,float y,float z,float threshold){
    int written=0;
    const V eye{x,y,z};
    for(int i=0;i<n&&written<BLOCKERS;i++){
        const Box& b=visible[i];
        if(plant(b.mat)||b.mat==float(FLAG)||b.mat==float(BARK))continue;
        const V s=b.h;
        const float area=s.x*s.y+s.y*s.z+s.x*s.z;
        if(area>threshold*len2(b.p-eye))blockers[written++]=b;
    }
    return written;
}
static Box removed[192];
static int removedCount;
static V sizes[CAP];
struct Bucket {int first,end; Bounds bb;};
static Bucket buckets[MAX_GROUPS];
static int num,groups,dead,first,detail=2,overflows;
static Bounds bb;
static int homeX,homeY,homeZ;
struct Cut {V c;float radius;};
static Cut cuts[MAX_CUTS];
static int totalCuts,nearby[48],nearCount;
// A sparse uniform grid preserves the order of impacts within each bin. Broad
// chronological bounds cheaply reject cells that have never been damaged.
static constexpr int BINS=1<<16, BATCH=64;
static constexpr float BIN=9.75f;
static int cutHeads[BINS],cutNext[MAX_CUTS];
static Bounds cutBounds[MAX_CUTS/BATCH];
static float maxRadius;
static bool dense;
static int slot(int x,int y,int z){return int(seed3(x,y,z,0x91cb7e43u)&(BINS-1));}
static void indexCuts(){
    for(int &head:cutHeads)head=-1;
    maxRadius=0;
    for(int j=totalCuts-1;j>=0;j--){
        const Cut& c=cuts[j];
        int key=slot(floori(c.c.x/BIN),floori(c.c.y/BIN),floori(c.c.z/BIN));
        cutNext[j]=cutHeads[key];cutHeads[key]=j;
        maxRadius=hi(maxRadius,c.radius);
        V s=ONE*c.radius;
        if(j/BATCH!=(j+1)/BATCH || j==totalCuts-1)cutBounds[j/BATCH]={c.c-s,c.c+s};
        else cutBounds[j/BATCH].add(c.c,s);
    }
}
static void queryCuts(V center,V offset={55,41,55},V span={160,165,160}){
    nearCount=0;dense=false;
    const V mid=center+offset;
    for(int batch=0;batch*BATCH<totalCuts;batch++){
        if(!cutBounds[batch].intersects(mid-span,mid+span))continue;
        int end=lo(totalCuts,(batch+1)*BATCH);
        for(int i=batch*BATCH;i<end;i++){
            if(max1(abs3(cuts[i].c-mid)-span)<=cuts[i].radius){
                if(nearCount==48){dense=true;return;}
                nearby[nearCount++]=i;
            }
        }
    }
}
static bool building;
static float report[32];
static void flush(){
    if(num==first)return;
    if(groups<MAX_GROUPS)buckets[groups++]={first,num,bb};
    else overflows++;
    first=num;
}
static void append(const Box &b){
    if(num>=CAP || groups>=MAX_GROUPS-1){overflows++;return;}
    V ext=extent(b);
    // Include the folded profile and wind in broad-phase culling. Surface
    // queries and carving still intersect the original oriented box.
    if(b.mat>=float(BARK)&&b.mat<=float(FERN)&&b.tone<2.f){
        const int m=int(b.mat);
        if(m==LEAF||m==IVY||m==FERN||m==FLOWER||m==REDPETAL){
            float depth=b.h.x*(m==LEAF?.81f:m==IVY?.13f:m==FERN?.46f:.32f);
            ext+=abs3(b.q.rot(Z))*depth+ONE*.135f;
        }else if(understory(b))ext+=ONE*(b.h.y*.15f);
        else if(m==BARK)ext+=V{1,0,1}*(b.h.x*.18f);
        else ext+=ONE*.033f;
    }
    if(first==num)bb={b.p-ext,b.p+ext};
    else bb.add(b.p,ext);
    world[num]=b;
    sizes[num++]=ext;
    if(num-first==GROUP)flush();
}

// Adaptive CSG. Intersect a spherical impact with the OBB, then cut up to six
// non-overlapping offcuts in its own basis. Untouched surfaces stay single draws.
static bool overlaps(const Box& b,const Cut& c,V& local){
    local=b.q.inv(c.c-b.p);
    V outside=max3(abs3(local)-b.h,O);
    return len2(outside)<sq(c.radius);
}
static void applyFrom(Box b,int k);
static void emitFragment(const Box& base,V a,V d,int next){
    V h=(d-a)*.5f;
    if(min1(h)<.009f || max1(h)<.075f)return;
    // Pack the six freshly exposed fracture faces above the fractional tone.
    int mask=int(base.tone*.5f);
    float tone=base.tone-float(mask)*2;
    for(int k=0;k<3;k++){
        if(a[k]>-base.h[k]+.0001f)mask|=1<<(k*2);
        if(d[k]< base.h[k]-.0001f)mask|=2<<(k*2);
    }
    Box piece{base.p+base.q.rot((a+d)*.5f),base.mat,h,tone+float(mask)*2,base.q};
    if(building)applyFrom(piece,next);else append(piece);
}
static void split(const Box& b,V at,const Cut& c,int next){
    // Pull a soft clump out whole. Cutting its bounding box into six opaque
    // prisms would leave a solid slab hanging between the individual vines.
    if(understory(b))return;
    V a=-b.h,d=b.h;
    V outside=max3(abs3(at)-b.h,O);
    V diff=outside*outside;
    // Scale each cut by the distance from the other two slabs.
    V r=ONE*(c.radius*c.radius-len2(outside))+diff;
    V rad={root(hi(r.x,0.f)),root(hi(r.y,0.f)),root(hi(r.z,0.f))};
    V l=max3(a,at-rad), u=min3(d,at+rad);
    if(!building&&removedCount<192){
        // Return the solids missing from the real collision mesh. The renderer
        // breaks these prisms into smaller tumbling pieces in the same basis.
        V h=(u-l)*.5f;
        if(min1(h)>.018f&&max1(h)>.11f)
            removed[removedCount++]={b.p+b.q.rot((u+l)*.5f),b.mat,h,1,b.q};
    }
    int major=(b.h.x>b.h.y?(b.h.x>b.h.z?0:2):(b.h.y>b.h.z?1:2));
    for(int i=0;i<3;i++){
        int m=(major+i)%3;
        float sliver=lo(.12f,c.radius*.095f);
        if(l[m]>a[m]+sliver){V edge=d;edge[m]=l[m];emitFragment(b,a,edge,next);}
        if(u[m]<d[m]-sliver){V edge=a;edge[m]=u[m];emitFragment(b,edge,d,next);}
        a[m]=l[m];d[m]=u[m];
    }
}
static int firstCut(const Box& b,int begin,V& local){
    V ext=extent(b);
    V slop=ext+ONE*maxRadius;
    V low=b.p-slop,high=b.p+slop;
    const int x0=floori(low.x/BIN),x1=floori(high.x/BIN);
    const int y0=floori(low.y/BIN),y1=floori(high.y/BIN);
    const int z0=floori(low.z/BIN),z1=floori(high.z/BIN);
    int best=totalCuts;
    for(int x=x0;x<=x1;x++)for(int y=y0;y<=y1;y++)for(int z=z0;z<=z1;z++){
        int index=cutHeads[slot(x,y,z)];
        for(;index!=-1&&index<best;index=cutNext[index]){
            if(index<begin)continue;
            const Cut& c=cuts[index];
            if(max1(abs3(c.c-b.p)-ext)>c.radius)continue;
            V v;
            if(overlaps(b,c,v)){
                best=index;local=v;
                if(best==begin)return best;
                break;
            }
        }
    }
    return best;
}
static void applyFrom(Box b,int k){
    if(dense){
        V at;
        int id=firstCut(b,k,at);
        if(id<totalCuts)split(b,at,cuts[id],id+1);
        else append(b);
        return;
    }
    for(;k<nearCount;k++){
        const Cut& c=cuts[nearby[k]];
        if(max1(abs3(c.c-b.p))>max1(b.h)*1.733f+c.radius)continue;
        V local;
        if(overlaps(b,c,local)){split(b,local,c,k+1);return;}
    }
    append(b);
}

#include "city.hpp"
#include "tide.hpp"
#include "tower.hpp"

static void build(int x,int y,int z){
    building=true;num=groups=dead=first=overflows=0;
    indexCuts();
    homeX=x;homeY=y;homeZ=z;
    generatedAtSea=seascape;
    generatedTower=tower;
    ready=true;
    if(tower>=0){IvoryTower{tower}.build();flush();building=false;return;}
    if(seascape){buildTide(x,y,z);building=false;return;}
    int horizon=detail==0?4:detail==1?5:6;
    int levels=detail==0?3:4;
    // Generate the player's cell first. Distant solids use a coarser Menger recursion.
    for(int shell=0;shell<=horizon;shell++)for(int j=-lo(levels,shell);j<=lo(levels,shell);j++)
    for(int i=-shell;i<=shell;i++)for(int k=-shell;k<=shell;k++){
        if(hi(hi(i<0?-i:i,k<0?-k:k),j<0?-j:j)!=shell)continue;
        V delta{(i+.4f)*PITCH,(j+.35f)*HEIGHT,(k+.36f)*PITCH};
        float distance=len(delta);
        if(distance>PITCH*(horizon+.55f))continue;
        int cx=x+i,cy=y+j,cz=z+k;
        int lod=distance<215.f?0:distance<(detail==0?300.f:386.f)?1:distance<580?2:3;
        // Keep both ends of the nearby walk-through gate at traversal detail.
        if(!i&&!k&&j!=0&&j==foldPair(x,y,z))lod=0;
        V center{cx*PITCH,cy*HEIGHT,cz*PITCH};
        queryCuts(center);
        City city{cx,cy,cz,lod,center};
        city.generate();
        flush();
    }
    building=false;
}
API Box* output(){return visible;}
// Partition a culled copy, never the collision world. Keep the relative order
// of the architecture, including coplanar decals, in both colour and depth.
// End offsets correspond to the instanced shapes in botany.js.
static constexpr int PLANT_GROUPS=14+2*UNDERSTORY_COUNT;
static int plantEnds[PLANT_GROUPS];
API int* plantGroups(int count,float x,float y,float z,float quality){
    int solids=0;
    for(int i=0;i<count;i++){
        Box& b=visible[i];
        if(b.mat>=float(BARK)&&b.mat<=float(FERN)&&b.tone<2.f)continue;
        if(i!=solids){Box tmp=visible[solids];visible[solids]=b;b=tmp;}
        solids++;
    }
    plantEnds[0]=solids;
    for(int j=1;j<PLANT_GROUPS;j++)plantEnds[j]=solids;
    if(solids==count)return plantEnds;
    const V eye{x,y,z};
    auto shape=[&](const Box& b){
        int m=int(b.mat);
        if(m==BARK){
            const float reach=lo(54.f,hi(7.f,b.h.x*133.f))*quality;
            return len2(b.p-eye)<sq(reach)?2:1;
        }
        if(m==FLAX||m==SCARLET){
            // At a few pixels across use a domed disc in place of the
            // pollen grains. Keep the full silhouette of nearby petals.
            bool close=len2(b.p-eye)<sq(b.h.x*230.f*quality);
            if(b.tone>1.37f)return close?3:4;
            return close?5:6;
        }
        if(m==STEM){
            if(understory(b)){
                float range=lo(46.f,hi(13.f,b.h.y*17.f))*quality;
                return 14+2*species(b)+int(len2(b.p-eye)>=sq(range));
            }
            if(b.tone>1.49f)return 11;
            if(b.tone>1.17f)return len2(b.p-eye)<sq(b.h.y*127.f*quality)?7:8;
            return 1;
        }
        if((m==FLOWER||m==REDPETAL)&&len2(b.p-eye)<sq(18.f*quality))return 12;
        if(m==FERN&&len2(b.p-eye)<sq((3.8f+8.7f*b.h.y)*quality))return 13;
        return m==LEAF?9:10;
    };
    int next[PLANT_GROUPS]={};
    for(int i=solids;i<count;i++)next[shape(visible[i])]++;
    for(int j=1;j<PLANT_GROUPS;j++){
        plantEnds[j]=plantEnds[j-1]+next[j];
        next[j]=plantEnds[j-1];
    }
    for(int j=1;j<PLANT_GROUPS-1;j++)while(next[j]<plantEnds[j]){
        Box& b=visible[next[j]];
        int dst=shape(b);
        if(dst==j){next[j]++;continue;}
        Box& other=visible[next[dst]++];
        Box tmp=b;b=other;other=tmp;
    }
    return plantEnds;
}
// Only rigid boxes have a single, constant facing per side. Keep bent
// cloth and any trimmed foliage in a separate six-face batch.
API int rigidPrefix(int count){
    int n=0;
    for(int i=0;i<count;i++){
        Box& b=visible[i];
        if(b.mat==float(FLAG)||plant(b.mat))continue;
        if(i!=n){Box moved=visible[n];visible[n]=b;b=moved;}
        n++;
    }
    return n;
}
API Cut* damageData(){return cuts;}
API int damageCount(){return totalCuts;}
API float* result(){return report;}
API int blockCount(){return num-dead;}
API int capacityErrors(){return overflows;}
API int currentSeed(){return (int)seed;}
API void start(u32 s,int savedCount,int quality,float x,float y,float z){
    int a=floori(x/PITCH+.5f),b=floori(y/HEIGHT+.5f),c=floori(z/PITCH+.5f);
    // Reuse the title view for a clean arrival. Cuts are never cached.
    if(ready&&generatedAtSea==seascape&&generatedTower==tower&&seed==s&&!savedCount&&!totalCuts&&quality==detail&&
       a==homeX&&b==homeY&&c==homeZ&&!overflows)return;
    seed=s;totalCuts=lo(hi(savedCount,0),MAX_CUTS);detail=quality;
    build(a,b,c);
}
API int stream(float px,float py,float pz,int quality){
    if(tower>=0&&generatedTower==tower&&quality==detail)return 0;
    int x=homeX,y=homeY,z=homeZ;
    // Hysteresis avoids a rebuild loop when the player straddles a seam.
    if(ab(px-x*PITCH)>PITCH*.58f)x=floori(px/PITCH+.5f);
    if(ab(py-y*HEIGHT)>HEIGHT*.58f)y=floori(py/HEIGHT+.5f);
    if(ab(pz-z*PITCH)>PITCH*.58f)z=floori(pz/PITCH+.5f);
    if(seascape==generatedAtSea&&generatedTower==tower&&x==homeX&&y==homeY&&z==homeZ&&detail==quality&&dead<12400&&groups<MAX_GROUPS-640&&num<CAP-8000)return 0;
    detail=quality;build(x,y,z);return 1;
}
API Box* looseBoxes(){return removed;}
API int looseCount(){return removedCount;}
API int carve(float x,float y,float z,float radius){
    removedCount=0;
    // The sanctum and its narrow crossings are load-bearing for a whole run.
    if(tower>=0)return 0;
    if(totalCuts>=MAX_CUTS||num>CAP-1500)return 0;
    Cut c={{x,y,z},clamp(radius,.08f,32.f)};
    V l=c.c-ONE*c.radius,u=c.c+ONE*c.radius;
    int old=groups, hits=0;
    for(int h=0;h<old;h++){
        Bucket& b=buckets[h];
        if(!b.bb.intersects(l,u))continue;
        for(int i=b.first;i<b.end;i++){
            Box& a=world[i]; if(a.mat<0)continue;
            if(max1(abs3(a.p-c.c)-sizes[i])>c.radius)continue;
            V point;
            if(overlaps(a,c,point)){
                split(a,point,c,0);a.mat=-1;dead++;hits++;
            }
        }
    }
    flush();
    if(hits)cuts[totalCuts++]=c;
    return hits;
}

struct Plane{V n,an;float d;};
static Plane planes[7];
static int planeCount;
static void addPlane(V n,V eye,float d=0){
    planes[planeCount++]={n,abs3(n),d-dot(n,eye)};
}
static inline bool keep(V p,V h){
    for(int j=0;j<planeCount;j++){
        const Plane& a=planes[j];
        if(dot(a.n,p)+dot(a.an,h)+a.d<0)return false;
    }
    return true;
}
static int collect(V eye,float limit,float pixel,bool shadow){
    int out=0;
    for(int k=0;k<groups;k++){
        Bucket b=buckets[k];
        V mid=b.bb.center(),h=b.bb.half();
        if(!keep(mid,h))continue;
        if(len2(max3(abs3(mid-eye)-h,O))>sq(limit))continue;
        for(int i=b.first;i<b.end;i++){
            const Box& a=world[i];
            if(a.mat<0 || !keep(a.p,sizes[i]))continue;
            V r=a.h;
            float dist2=len2(a.p-eye);
            if(a.mat==float(STEM)&&a.tone>1.49f&&a.tone<2.f&&
               (shadow||dist2>sq(detail==0?16.f:30.f)))continue;
            if(dist2>sq(limit+max1(r)*1.733f))continue;
            float maxSize=max1(r);
            if(shadow){
                if(maxSize<pixel || a.mat==float(MIST))continue;
            } else if(sq(maxSize)<pixel*pixel*dist2)continue;
            visible[out++]=a;
        }
    }
    return out;
}
API int view(float x,float y,float z,float dx,float dy,float dz,float tanX,float tanY,float limit,float px){
    V eye{x,y,z},f{dx,dy,dz},r=unit(cross(f,Y)),u=cross(r,f);
    planeCount=0;
    addPlane(f,eye,.15f);
    addPlane(f*tanX+r,eye,.25f);addPlane(f*tanX-r,eye,.25f);
    addPlane(f*tanY+u,eye,.25f);addPlane(f*tanY-u,eye,.25f);
    return collect(eye,limit,px,false);
}
// A horizontal face beneath the eye removes a cone of downward rays from
// both water passes. Use live geometry rather than a station or a height map.
// Even a fresh hole or an isolated fragment changes the cone in this frame.
API float waterSlope(float x,float y,float z,float side){
    float water=side>0?TIDE0-2.6f:TIDE0+ROOF+2.6f;
    float limit=1.f;
    for(int k=0;k<groups;k++){
        const Bucket& b=buckets[k];
        if(x<b.bb.a.x||x>b.bb.b.x||z<b.bb.a.z||z>b.bb.b.z||
           b.bb.b.y<lo(water,y)||b.bb.a.y>hi(water,y))continue;
        for(int i=b.first;i<b.end;i++){
            const Box& a=world[i];
            if(a.mat<0||a.mat>float(LOAM)||a.mat==float(FLAG)||a.h.x<5||a.h.z<5)continue;
            // Only undistorted horizontal decks, well outside near clipping.
            if(a.q.v.x!=0.f||a.q.v.z!=0.f||a.h.y>128)continue;
            V local=a.q.inv(V{x,0,z}-V{a.p.x,0,a.p.z});
            float radius=lo(a.h.x-ab(local.x),a.h.z-ab(local.z))-.45f;
            if(radius<3.f)continue;
            float face=a.p.y+side*a.h.y,height=(y-face)*side;
            if(height<.65f||(face-water)*side<.05f)continue;
            height+=.04f;
            limit=lo(limit,height/root(sq(height)+sq(radius)));
        }
    }
    return limit;
}
API int orientedView(float x,float y,float z,float dx,float dy,float dz,float rx,float ry,float rz,
                     float tanX,float tanY,float limit,float px,int mirrorSide=0,float reflectionLimit=0){
    V eye{x,y,z},f{dx,dy,dz},r{rx,ry,rz},u=cross(r,f);
    planeCount=0;
    addPlane(f,eye,.15f);
    addPlane(f*tanX+r,eye,.25f);addPlane(f*tanX-r,eye,.25f);
    addPlane(f*tanY+u,eye,.25f);addPlane(f*tanY-u,eye,.25f);
    // The virtual camera is on the dry scene's opposite side. Reject whole
    // underwater groups here; the fragment clip handles straddling surfaces.
    if(mirrorSide){
        float water=mirrorSide>0?TIDE0-2.6f:TIDE0+ROOF+2.6f;
        addPlane({0,float(mirrorSide),0},{x,water,z},.18f);
        if(reflectionLimit>0.f)addPlane(f*reflectionLimit-Y*float(mirrorSide),eye,.53f);
    }
    return collect(eye,limit,px,false);
}
API int shadows(float x,float y,float z,float sx,float sy,float sz,float scale,float small){
    V eye{x,y,z},f{sx,sy,sz},r=unit(cross(f,Y)),u=cross(r,f);
    planeCount=0;
    addPlane(r,eye,scale);addPlane(-r,eye,scale);
    addPlane(u,eye,scale);addPlane(-u,eye,scale);
    addPlane(f,eye,scale*1.4f);addPlane(-f,eye,scale*2.7f);
    return collect(eye,scale*3.5f,small,true);
}

static bool intersect(V o,V d,V h,float& t,V& norm){
    float near=-1.e8f,far=t;
    int side=0;
    for(int k=0;k<3;k++){
        if(ab(d[k])<1.e-7f){
            if(ab(o[k])>h[k])return false;
        }else{
            float inv=1/d[k];
            float center=-o[k]*inv, ext=h[k]*ab(inv);
            if(center-ext>near){near=center-ext;side=k;}
            far=lo(far,center+ext);
            if(far<near)return false;
        }
    }
    if(far<.002f || near>=t)return false;
    t=hi(near,.001f);norm=O;norm[side]=d[side]>0?-1.f:1.f;
    return true;
}
// Soft foliage never blocks a body or a grapple. A strike, on the other
// hand, can remove it. Sample a small CPU copy of the same cutout mask so a
// target seen between two leaves is still reachable.
static u8 coverage[256*256];
API u8* plantAlpha(){return coverage;}
static float traceSurface(float x,float y,float z,float dx,float dy,float dz,float maxDistance,float sweep,bool foliage){
    V o{x,y,z},d{dx,dy,dz},n=O;
    float t=maxDistance;
    int hit=-1;
    V end=o+d*t,s=ONE*sweep;
    V a=min3(o,end)-s,b=max3(o,end)+s;
    for(int k=0;k<groups;k++){
        const Bucket& cell=buckets[k];
        if(!cell.bb.intersects(a,b))continue;
        V tmp;
        float bound=t;
        if(!intersect(o-cell.bb.center(),d,cell.bb.half()+s,bound,tmp))continue;
        for(int i=cell.first;i<cell.end;i++){
            const Box& obj=world[i];
            if(obj.mat<0||(!foliage&&plant(obj.mat)))continue;
            V normal;
            float nt=t;
            if(intersect(obj.q.inv(o-obj.p),obj.q.inv(d),obj.h+s,nt,normal)){
                int m=int(obj.mat);
                if(m==FERN||(m>=LEAF&&m<=REDPETAL)){
                    V xy=obj.q.inv(o+d*nt-obj.p);
                    int a=int(clamp((1.f+xy.x/obj.h.x)*64.f,0.f,127.f))+128*int(m==IVY||m==FERN);
                    int b=int(clamp((1.f-xy.y/obj.h.y)*64.f,0.f,127.f))+128*int(m>=FLOWER);
                    if(coverage[a+b*256]<87)continue;
                }
                t=nt;hit=i;n=obj.q.rot(normal);
                end=o+d*t;a=min3(o,end)-s;b=max3(o,end)+s;
            }
        }
    }
    V p=o+d*t;
    report[0]=p.x;report[1]=p.y;report[2]=p.z;report[3]=t;
    report[4]=n.x;report[5]=n.y;report[6]=n.z;report[7]=hit<0?-1:world[hit].mat;
    return hit<0?-1:t;
}

API float ray(float x,float y,float z,float dx,float dy,float dz,float limit,float sweep){
    return traceSurface(x,y,z,dx,dy,dz,limit,sweep,false);
}
API float surfaceRay(float x,float y,float z,float dx,float dy,float dz,float limit,float sweep){
    return traceSurface(x,y,z,dx,dy,dz,limit,sweep,true);
}

// The controller and hostile attacks share a 67 cm wide capsule. Short
// substeps keep a grapple from skipping thin railings.
static constexpr float BODY_R=.335f;
API float bodyRadius(){return BODY_R;}
static int candidates[1536],candidateCount;
static void query(V p,V slack){
    candidateCount=0;
    for(int k=0;k<groups;k++){
        Bucket& cell=buckets[k];
        if(!cell.bb.intersects(p-slack,p+slack))continue;
        for(int i=cell.first;i<cell.end;i++){
            if(world[i].mat<0||plant(world[i].mat) || max1(abs3(world[i].p-p)-sizes[i]-slack)>0)continue;
            if(candidateCount<1536)candidates[candidateCount++]=i;
        }
    }
}
// Match the expanded box used by traceSurface's sweep. A flier whose
// starting point became solid cannot get a useful normal from a forward
// ray. Back it out across the nearest local face before steering again.
API int freeFlier(float x,float y,float z,float radius){
    V start{x,y,z},p=start;
    query(p,ONE*(2*radius+.1f));
    for(int pass=0;pass<4;pass++){
        bool changed=false;
        for(int n=0;n<candidateCount;n++){
            const Box& b=world[candidates[n]];
            V at=b.q.inv(p-b.p),gap=b.h+ONE*radius-abs3(at);
            if(min1(gap)<0.f)continue;
            int k=gap.x<gap.y?(gap.x<gap.z?0:2):(gap.y<gap.z?1:2);
            V offset=O;
            offset[k]=(gap[k]+.01f)*(at[k]<0.f?-1.f:1.f);
            p+=b.q.rot(offset);
            if(len2(p-start)>sq(radius+.1f))return 0;
            changed=true;
        }
        if(!changed){
            report[0]=p.x;report[1]=p.y;report[2]=p.z;
            return pass>0;
        }
    }
    return 0;
}
// Find the closest point of the capsule spine to an oriented box in its
// local frame. On each interval between face crossings the squared distance
// is a quadratic. Its derivative increases monotonically along the spine.
static V spinePoint(V mid,V arm,V h){
    if(ab(arm.x)+ab(arm.z)<1.e-7f){
        mid.y-=clamp(mid.y,-ab(arm.y),ab(arm.y));
        return mid;
    }
    float t=-1.f;
    for(int pass=0;pass<7;pass++){
        float next=1.f;
        for(int k=0;k<3;k++)if(ab(arm[k])>1.e-7f){
            float a=(-h[k]-mid[k])/arm[k],b=(h[k]-mid[k])/arm[k];
            if(a>t)next=lo(next,a);
            if(b>t)next=lo(next,b);
        }
        V p=mid+arm*((t+next)*.5f);
        float slope=0,offset=0;
        for(int k=0;k<3;k++)if(ab(p[k])>h[k]){
            slope+=sq(arm[k]);
            offset+=arm[k]*(mid[k]-(p[k]>0?h[k]:-h[k]));
        }
        if(offset+slope*next>=0.f){
            return mid+arm*(slope>1.e-12f?clamp(-offset/slope,t,next):t);
        }
        if(next>=1.f)break;
        t=next;
    }
    return mid+arm;
}
static bool clearCapsule(V mid,float half){
    V extent={BODY_R,half,BODY_R};
    for(int n=0;n<candidateCount;n++){
        int i=candidates[n];
        const Box& b=world[i];
        if(max1(abs3(mid-b.p)-sizes[i]-extent)>=0.f)continue;
        V at=spinePoint(b.q.inv(mid-b.p),b.q.inv(Y*(half-BODY_R)),b.h);
        if(len2(max3(abs3(at)-b.h,O))<sq(BODY_R-.0005f))return false;
    }
    return true;
}
API int bodyClear(float x,float y,float z,float height){
    V mid={x,y+.5f*height,z};
    query(mid,{BODY_R,.5f*ab(height),BODY_R});
    return clearCapsule(mid,.5f*ab(height));
}
static bool push(V& p,V& vel,float half,const Box& a,float r,bool& ground,bool& wall,float up){
    V mid=a.q.inv(p-a.p+Y*(half*up)),arm=a.q.inv(Y*(half-r));
    V at=spinePoint(mid,arm,a.h);
    V sep=at-min3(max3(at,-a.h),a.h);
    float d2=len2(sep);
    if(d2>=r*r)return false;
    V n;float depth;
    if(d2<1.e-10f){
        V ext=a.h+abs3(arm)-abs3(mid);
        int k=ext.x<ext.y?(ext.x<ext.z?0:2):(ext.y<ext.z?1:2);
        n=O;n[k]=mid[k]<0?-1.f:1.f;depth=r+ext[k];
    }else{
        float d=root(d2);
        n=sep*(1/d);depth=r-d;
    }
    const bool face=ab(n.y)>.9999f;
    n=a.q.rot(n);
    if(n.y*up>.61f)ground=true;
    // A continuous pitched deck and its shallow cross-strips are a walking
    // surface. Resolving each tread along the contact normal used to remove
    // the uphill component of velocity ninety times per second. Resolve the
    // height along gravity here. Large impacts, walls and rail edges still
    // use the full normal response below.
    const float ny=n.y*up;
    if(ny>.62f&&depth<.124f&&vel.y*up<=.002f&&vel.y*up>-5.25f&&
            ((face&&a.h.x>.53f&&a.h.z>.53f)||
             (a.h.y<.074f&&a.h.x>1.25f&&a.h.z<.19f&&ny>.63f))){
        p.y+=(depth+.000045f)/n.y;vel.y=0;return true;
    }
    // Static friction. Gravity alone must not carry a still observer down a
    // ramp. Correct a shallow resting penetration vertically on either face.
    if(n.y*up>.72f&&depth<.037f&&vel.y*up<=0&&vel.y*up>-2.8f&&
       vel.x*vel.x+vel.z*vel.z<.0121f){
        p.y+=(depth+.000041f)/n.y;vel=O;return true;
    }
    if(ab(n.y)<.45f)wall=true;
    p+=n*(depth+.00003f);
    float dp=dot(vel,n);
    if(dp<0){
        float previousY=vel.y;
        vel-=n*dp;
        // Glancing contacts on a narrow rail should not act as a springboard.
        if(n.y*up>0 && n.y*up<.92f) vel.y=up*lo(vel.y*up,hi(previousY*up,.0f));
    }
    return true;
}
API int moveBody(float x,float y,float z,float vx,float vy,float vz,float dt,float height){
    V p{x,y,z},v{vx,vy,vz};
    // A signed capsule changes the foot, the walkable normal and the step test
    // together. The physical roof can be walked even after a partial collapse.
    float up=height<0?-1.f:1.f;
    height=ab(height);
    constexpr float R=BODY_R;
    int it=lo(48,hi(1,1+int(len(v)*dt/(R*.5f))));
    float step=dt/it;
    query(p+Y*(height*up*.5f),V{R+.38f,height*.5f+.44f,R+.38f}+abs3(v)*dt);
    bool ground=false,wall=false;
    for(int i=0;i<it;i++){
        p+=v*step;
        ground=false;
        for(int pass=0;pass<3;pass++){
            bool any=false;
            for(int n=0;n<candidateCount;n++){
                int idx=candidates[n];
                const Box& b=world[idx];
                V ext=sizes[idx];
                if(ab(b.p.x-p.x)>ext.x+R||ab(b.p.z-p.z)>ext.z+R)continue;
                // Walk up architectural treads and expansion joints.
                float top=b.p.y*up+ext.y;
                float tilt=sq(b.q.v.x)+sq(b.q.v.z);
                if((tilt<1.e-8f||tilt>.9999998f)&&v.y*up<=.001f&&v.y*up>-4.f&&
                   top>=p.y*up-.012f&&top<p.y*up+.302f){
                    V d=abs3(b.q.inv(p-b.p))-b.h;
                    if(d.x<R&&d.z<R&&sq(hi(d.x,0.f))+sq(hi(d.z,0.f))<sq(R)&&
                       (top-p.y*up<.04f||clearCapsule({p.x,up*(top+.5f*height),p.z},height*.5f))){
                        p.y=up*hi(top,p.y*up);v.y=0;ground=true;continue;
                    }
                }
                any|=push(p,v,.5f*height,b,R,ground,wall,up);
            }
            if(!any)break;
        }
    }
    report[0]=p.x;report[1]=p.y;report[2]=p.z;report[3]=v.x;report[4]=v.y;report[5]=v.z;
    return (ground?1:0)|(wall?2:0);
}
