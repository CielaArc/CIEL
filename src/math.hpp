#pragma once
// Small freestanding vector library, shared by the world builder and the controller.
using u32 = unsigned int;
using u16 = unsigned short;
using u8 = unsigned char;
#ifdef __wasm__
#define API extern "C" __attribute__((visibility("default")))
#define HOST(name) __attribute__((import_module("math"),import_name(name)))
extern "C" float sine(float) HOST("sin");
extern "C" float cosine(float) HOST("cos");
#else
#define API extern "C"
inline float sine(float a){ return __builtin_sinf(a); }
inline float cosine(float a){ return __builtin_cosf(a); }
#endif
constexpr float PI=3.141592653589793f, TAU=2*PI;
inline float ab(float x){ return __builtin_fabsf(x); }
inline float sq(float x){ return x*x; }
inline float root(float x){return __builtin_sqrtf(x);}
inline int floori(float x){ return int(__builtin_floorf(x)); }
template<class T> inline T lo(T a,T b){return a<b?a:b;}
template<class T> inline T hi(T a,T b){return a>b?a:b;}
inline float clamp(float a,float l,float h){return lo(hi(a,l),h);}
inline float mix(float a,float b,float f){return a+(b-a)*f;}
inline int mod(int x,int y){return (x%y+y)%y;}
struct V {
    float x,y,z;
    float operator[](int n)const{return n==0?x:(n==1?y:z);}
    float& operator[](int n){return n==0?x:(n==1?y:z);}
    V operator-()const{return {-x,-y,-z};}
    V operator+(V a)const{return {x+a.x,y+a.y,z+a.z};}
    V operator-(V a)const{return {x-a.x,y-a.y,z-a.z};}
    V operator*(float f)const{return {x*f,y*f,z*f};}
    V operator*(V a)const{return {x*a.x,y*a.y,z*a.z};}
    V& operator+=(V a){return *this=*this+a;}
    V& operator-=(V a){return *this=*this-a;}
};
constexpr V X{1,0,0},Y{0,1,0},Z{0,0,1},O{0,0,0}, ONE{1,1,1};
inline V abs3(V a){return {ab(a.x),ab(a.y),ab(a.z)};}
inline V max3(V a,V b){return {hi(a.x,b.x),hi(a.y,b.y),hi(a.z,b.z)};}
inline V min3(V a,V b){return {lo(a.x,b.x),lo(a.y,b.y),lo(a.z,b.z)};}
inline float max1(V a){return hi(a.x,hi(a.y,a.z));}
inline float min1(V a){return lo(a.x,lo(a.y,a.z));}
inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
inline V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline float len2(V a){return dot(a,a);}
inline float len(V a){return root(dot(a,a));}
inline V unit(V a){return a*(1/hi(1e-10f,len(a)));}
struct Q{
    V v{0,0,0}; float w=1;
    V rot(V a)const{return a+cross(v,cross(v,a)+a*w)*2;}
    V inv(V a)const{return a+cross(v,cross(v,a)-a*w)*2;}
    Q operator*(Q b)const{return {b.v*w+v*b.w+cross(v,b.v),w*b.w-dot(v,b.v)};}
};
inline Q axis(V a,float t){return {a*sine(t*.5f),cosine(t*.5f)};}
inline Q fromY(V d){
    if(d.y<-.99999f)return {X,0};
    float w=root(.5f+.5f*d.y);
    return {cross(Y,d)*(.5f/w),w};
}
inline u32 hash(u32 x){
    x^=x>>16; x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16; return x;
}
inline u32 seed3(int x,int y,int z,u32 seed){
    return hash(u32(x)*0x9e3779b9u^u32(y)*0xc2b2ae35u^u32(z)*0x27d4eb2fu^seed);
}
struct Rand{
    u32 v;
    u32 next(){ v+=0x9e3779b9u;return hash(v); }
    float f(){return (next()>>8)*(1.f/16777216);}
    int i(int n){return int(next()%n);}
    float range(float l,float h){return mix(l,h,f());}
};
