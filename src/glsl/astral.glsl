// A single direction lookup is shared by the firmament, the night fog and
// both views of the water. Distant towers dissolve into the actual stars.
uniform sampler2D uCosmos;
vec3 astral(vec3 d,float alt,float dc){
    // Equidistant sky coordinates keep the river of stars fixed to the
    // heavens. A single sky is also used in the mirrored camera.
    vec2 uv=vec2(atan(d.x,-d.z)*.159154943+.5,asin(clamp(alt,-1.,1.))*.318309886+.5);
    vec3 river=texture(uCosmos,uv).rgb;
    float sep=smoothstep(-.048,.162,alt);
    float scatter=smoothstep(.024,.74,luma(river));
    river+=vec3(.114,.085,.053)*scatter*.42;
    float hair=abs(dc-.127);
    float moon=1.-smoothstep(.124,.128,dc);
    river=mix(river,vec3(.005,.008,.011),moon*.943);
    river+=vec3(.684,.732,.79)*(.21*exp(-hair*59.)+.83*exp(-hair*647.)+
        .071*exp(-abs(dc-.289)*446.));
    vec3 ink=mix(vec3(.145,.206,.257),river,sep);
    ink+=vec3(.139,.161,.173)*exp(-abs(alt)*96.);
    return ink;
}
