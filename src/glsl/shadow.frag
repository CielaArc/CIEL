in vec2 vFace;
flat in vec3 vMat;
uniform sampler2D uLeaves;
void main(){
    int m=int(vMat.x+.5);
    if((m>=32&&m<=35)||m==39){
        vec2 tile=vec2(m==33||m==39?1.:0.,m>=34?1.:0.);
        if(texture(uLeaves,(tile+vec2(vFace.x,-vFace.y)*.5+.5)*.5).a<.48)discard;
    }
}
