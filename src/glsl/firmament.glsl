uniform sampler2D uVault;
vec3 skyRadiance(vec3 d){
    float alt=skyElevation(d);
    float dc=length(d-uSun);
    if(uVoid>=.96)return astral(d,alt,dc);
    vec2 uv=d.xz/(.24+abs(alt)*.94);
    vec3 t=texture(uVault,uv*.135+vec2(uTime*.00042,.04)).rgb;
    vec3 fine=texture(uVault,uv*.34-vec2(.01,uTime*.00031)).rgb;
    float cloud=.61*t.r+.27*t.g+.12*fine.b;
    float cover=smoothstep(.26,.72,cloud);
    if(uTower>0.){
        vec3 air=skyTint(d);
        vec2 field=d.xz/(.16+abs(d.y))*.114+vec2(.00131,.00038)*uTime;
        vec3 billow=texture(uVault,field).rgb;
        vec3 wisp=texture(uVault,field*2.86+.131).rgb;
        float base=1.-smoothstep(-.52,.21,d.y);
        float foam=smoothstep(.26,.74,.51*billow.r+.21*billow.b+.28*wisp.g);
        vec3 water=mix(uFog*.74,uHorizon*1.18,foam);
        air=mix(air,water,base);
        air=mix(air,uHorizon,smoothstep(.32,.83,cloud)*.49*(1.-base));
        float halo=abs(dc-.18),arc=abs(dc-.192);
        float sun=pow(sat(dot(d,uSun)),38.);
        vec3 blaze=uSeason==2.?vec3(.22,.29,.41):vec3(1.,.934,.807);
        air+=blaze*(.12*sun+.16*exp(-224.*halo)+.08*exp(-454.*arc));
        air+=blaze*(.72*exp(-19.*dc)+1.-smoothstep(.063,.071,dc));
        return min(air,vec3(1.));
    }
    vec3 c=skyTint(d);
    vec3 storm=mix(uZenith*.56,uHorizon*.94,.24+.61*(1.-alt));
    storm+=vec3(.697,.783,.871)*(.37+.5*fine.g)*.12;
    if(uCoast>.5){
        vec3 brush=texture(uVault,uv*vec2(.232,.544)+vec2(.003,-.00071)*uTime).rgb;
        float stratus=smoothstep(.31,.74,cloud*.76+brush.g*.21);
        c=mix(c,storm,.72*stratus*smoothstep(.035,.72,alt));
        c+=.074*(brush.r-.5)+.097*(fine.g-.5);
    }else c=mix(c,storm,.85*cover*smoothstep(-.17,.29,alt));
    float shaft=max(dot(d,uSun),0.);
    float glare=1.04-cover*.64;
    c+=uLight*(.097/(1.+8.*dc)+pow(shaft,48.)*.174+pow(shaft,220.)*.18)*glare;
    // Black winter sun and a prismatic ice halo. Both have a fixed angular
    // size and stay in the same direction as the real-time shadow caster.
    float rim=abs(dc-.074);
    float stroke=abs(dc-.183-.0031*(t.b-.5));
    float eclipse=1.-smoothstep(.070,.073,dc);
    vec3 disk=mix(vec3(.076,.136,.189),uFog,.21+.37*cover)+vec3(.19)*pow(sat(dc/.072),4.);
    c=mix(c,disk,eclipse);
    c+=uLight*(.817*exp(-rim*428.)+.18*exp(-rim*41.))*glare;
    c+=vec3(.54,.64,.759)*(.23*exp(-stroke*207.)+.08*exp(-abs(dc-.21)*294.))*(1.-cover*.71);
    if(uAir.y>.02){
        float corona=abs(dc-.183-.006*(t.b-.5));
        c+=vec3(.75,.851,.97)*uAir.y*(.092+.27*exp(-290.*corona))*smoothstep(.78,.99,shaft);
        vec2 cell=d.xz/max(.02,d.y)*104.;
        vec2 pt=floor(cell);
        float needle=smoothstep(.961,1.,rand2(pt));
        float star=1.-smoothstep(.0,.166,length(fract(cell)-.5));
        c+=vec3(.97,.99,1.)*needle*star*uAir.y*smoothstep(.32,.81,d.y)*(1.-cover);
    }
    c+=vec3(.126,.165,.195)*smoothstep(.48,.8,1.-dc)*(t.b-.32);
    c=mix(c,uFog,smoothstep(.16,.77,-alt));
    // Roll off the cloud line before the RGBA8 target clips the halo.
    vec3 excess=max(c-vec3(.728,.781,.81),0.);
    c=c-excess+excess/(1.+excess*4.64);
    c+=vec3(.27,.299,.303)*exp(-rim*440.);
    c=mix(c,c*vec3(.53,.76,.864),uAir.x);
    if(uVoid>.0001)c=mix(c,astral(d,alt,dc),smoothstep(.0,.96,uVoid));
    return c;
}
