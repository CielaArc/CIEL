// Original procedural score. A small bank of bell partials, air and resonators
// is shared by the acoustic events and the changing chord under each district.
class Resonance{
    constructor(options){
        this.o=options;this.ctx=null;this.state='title';this.area=0;this.nextNote=0;this.n=0;
        this.cool={};this.bay='';this.echoAt=0;this.rand=random(47219);this.ready=false;this.muted=false;
    }
    enable(){
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio)return;
        if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return}
        try{
            const c=this.ctx=new Audio({latencyHint:'interactive'});
            const gain=(val,dst)=>{let g=c.createGain();g.gain.value=val;g.connect(dst);return g};
            const limit=c.createDynamicsCompressor();
            limit.threshold.value=-12;limit.ratio.value=7;limit.knee.value=13;
            limit.attack.value=.006;limit.release.value=.27;limit.connect(c.destination);
            this.master=gain(.0001,limit);this.music=gain(.45,this.master);
            this.world=gain(1,this.master);this.sfx=gain(.94,this.master);
            const verb=c.createConvolver();
            let ir=c.createBuffer(2,Math.floor(c.sampleRate*2.84),c.sampleRate);
            for(let ch=0;ch<2;ch++){
                let d=ir.getChannelData(ch),x=0;
                for(let i=0;i<d.length;i++){
                    x=x*.62+(this.rand()*2-1)*.38;
                    d[i]=x*(1-i/d.length)**3.35*clamp(i/640);
                }
                for(let a of [.081,.174,.247,.611])d[floor(a*c.sampleRate)]+=1.3;
            }
            verb.buffer=ir;verb.connect(gain(.61,this.master));
            this.reverb=gain(.63,verb);
            this.fxSend=gain(.34,this.reverb);this.sfx.connect(this.fxSend);
            this.music.connect(this.reverb);
            const noise=c.createBuffer(1,c.sampleRate*5,c.sampleRate);
            let data=noise.getChannelData(0);
            for(let i=0;i<data.length;i++)data[i]=this.rand()*2-1;
            this.noise=noise;
            this.windGain=gain(.08,this.world);this.rushGain=gain(0,this.world);
            this.wind=this.breathe(213,1.13,this.windGain);
            this.rush=this.breathe(781,.85,this.rushGain);
            const bases=[36.7081,55.007,73.414,110.009,146.832,220.018];
            this.drone=[];
            for(let i=0;i<bases.length;i++){
                let osc=c.createOscillator(),g=gain([.081,.044,.05,.021,.018,.011][i],this.music);
                osc.type=i<3?'sine':'triangle';osc.frequency.value=bases[i];osc.connect(g);osc.start();
                let lfo=c.createOscillator(),amt=c.createGain();
                lfo.frequency.value=.021+i*.0091;amt.gain.value=g.gain.value*.61;
                lfo.connect(amt);amt.connect(g.gain);lfo.start();
                this.drone.push(osc);
            }
            this.ready=true;this.set();this.nextNote=c.currentTime+.6;
            c.resume().catch(()=>{});
        }catch(e){this.ready=false;console.warn('音频初始化失败',e.message)}
    }
    set(){
        if(!this.ready)return;
        const t=this.ctx.currentTime,o=this.o;
        this.master.gain.setTargetAtTime(this.muted?0:o.volume*.84,t,.069);
        this.music.gain.setTargetAtTime(o.music*(this.state==='pause'?.49:this.state==='cinema'?1.27:.86),t,.26);
    }
    scene(name){
        this.state=name;this.set();
        if(this.ready&&name==='cinema'){this.nextNote=this.ctx.currentTime+2.4;this.n=0}
    }
    breathe(f,q,to){
        const c=this.ctx,n=c.createBufferSource(),v=c.createBiquadFilter();
        n.buffer=this.noise;n.loop=true;n.playbackRate.value=.869+this.rand()*.21;
        v.type='bandpass';v.frequency.value=f;v.Q.value=q;n.connect(v);v.connect(to);n.start();
        return v;
    }
    playEnvelope(node,start,vol,attack,release,pan,to){
        const c=this.ctx,g=c.createGain(),env=g.gain;
        env.value=.00001;env.setValueAtTime(.00001,start);
        env.linearRampToValueAtTime(max(.00001,vol),start+attack);
        env.exponentialRampToValueAtTime(.000012,start+attack+release);
        node.connect(g);
        if(abs(pan)>.005&&c.createStereoPanner){
            let stereo=c.createStereoPanner();stereo.pan.value=clamp(pan,-1,1);
            g.connect(stereo);stereo.connect(to||this.sfx);
        }else g.connect(to||this.sfx);
    }
    tone(freq,end,vol,attack,release,delay=0,wave='sine',pan=0,to=null){
        const c=this.ctx,t=c.currentTime+delay,o=c.createOscillator();o.type=wave;
        o.frequency.setValueAtTime(max(freq,16),t);
        if(freq!==end)o.frequency.exponentialRampToValueAtTime(max(16,end),t+attack+release*.73);
        this.playEnvelope(o,t,vol,attack,release,pan,to);o.start(t);o.stop(t+attack+release+.07);
    }
    air(freq,end,vol,attack,release,delay=0,pan=0,q=1){
        const c=this.ctx,t=c.currentTime+delay,o=c.createBufferSource(),f=c.createBiquadFilter();
        o.buffer=this.noise;o.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;
        f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(max(15,end),t+attack+release);
        this.playEnvelope(f,t,vol,attack,release,pan,null);o.connect(f);
        o.start(t,this.rand()*2.4);o.stop(t+attack+release+.069);
    }
    chime(root,vol,duration,delay=0,pan=0,dst=null){
        const harmonics=[1,1.496,2.008,2.696,4.087,5.423,6.814];
        for(let i=0;i<7;i++){
            let f=root*harmonics[i];
            this.tone(f,f*(i%2?.998:1.001),vol*[1,.49,.33,.25,.18,.115,.067][i],.009+.004*i,duration/(1+.24*i),delay,'sine',pan,dst);
        }
    }
    play(sound,vol=1,pitch=1,pan=0){
        if(!this.ready||this.muted||this.o.volume===0)return;
        const c=this.ctx,t=c.currentTime;
        if(t<(this.cool[sound]||0))return;
        this.cool[sound]=t+(sound==='break'?.096:sound==='hit'?.031:.018);
        let A=(f,e,v,a,r,d=0,q=1)=>this.air(f*pitch,e*pitch,v*vol,a,r,d,pan,q);
        let B=(f,v,r,d=0)=>this.chime(f*pitch,v*vol,r,d,pan);
        let T=(f,e,v,r,d=0,a=.006,w='sine')=>this.tone(f*pitch,e*pitch,v*vol,a,r,d,w,pan);
        switch(sound){
            case 'ascent':
                B(146.83,.115,5.42);B(220,.071,4.9,.157);B(293.66,.082,4.4,.32);B(440,.067,3.6,.53);
                T(587,588,.031,3.2,.18,.56);T(739,740,.025,3.4,.26,.68);break;
            case 'tune':B(293.66,.13,3.12);B(440,.081,2.95,.093);T(587,586,.031,1.72,.13,.31);break;
            case 'wash':A(751,174,.232,.047,.53);A(1932,546,.14,.091,.56,.09);T(104,63,.074,.48);break;
            case 'tick':T(864,557,.049,.122);A(1200,380,.08,.001,.07);break;
            case 'select':B(367,.055,.79);T(184,114,.055,.19);break;
            case 'step':A(614,175,.29,.006,.14);T(121,51,.116,.145);A(3431,1570,.084,.013,.124,.052);break;
            case 'bracken':
                A(596,129,.227,.019,.176);A(4147,1846,.237,.008,.19,.047,.56);
                A(1241,549,.119,.035,.216,.128);T(102,57,.069,.136);break;
            case 'boards':
                T(181,83,.109,.217);A(617,263,.229,.006,.145);
                T(252,167,.054,.178,.032,.009,'triangle');A(1687,1837,.075,.034,.201,.066,11);break;
            case 'otherStep':
                T(183,77,.15,.26,.143);A(771,274,.18,.005,.17,.151,.58);
                T(281,272,.065,.384,.19,.029,'triangle');break;
            case 'ironStep':
                A(826,260,.264,.004,.105);T(171,73,.126,.122);T(294,276,.043,.211,.042);
                A(3432,2227,.149,.003,.151,.009);T(1371,1370,.021,.426,.032);
                T(377,376,.042,.465,.125,.008,'triangle');break;
            case 'answer':
                T(769,757,.052,.46,.056);T(212,207,.059,.73,.143);A(1585,797,.11,.004,.086,.13);
                T(86,77,.039,.91,.347);T(624,612,.031,.78,.627);break;
            case 'land':A(477,87,.96,.006,.49);T(102,33,.26,.49);A(2211,512,.32,.009,.35,.041);break;
            case 'wind':A(642,2431,.48,.059,.39);T(144,462,.045,.41);break;
            case 'hook':T(136,681,.13,.43);A(1764,522,.49,.048,.37);B(730,.046,.85,.051);break;
            case 'equip':A(2898,800,.17,.014,.24);B(487,.066,1.41);break;
            case 'scan':T(231,1574,.076,.92,0,.068);T(439,187,.037,1.6,.19,.179);B(586,.048,2.4,.074);break;
            case 'find':B(293.63,.112,2.39);B(440,.089,2.4,.107);B(729,.047,1.9,.27);break;
            case 'level':B(146.8,.149,3.4);B(330,.099,2.9,.24);B(440,.095,3.4,.46);B(587,.071,2.9,.71);break;
            case 'discover':B(110,.141,4.6);B(277.18,.062,3.1,.34);A(312,1342,.27,.41,1.54);break;
            case 'seam':T(278,51,.181,.91,0,.027);B(329.63,.096,3.6,.058);B(493.88,.071,3.1,.19);A(2245,93,.57,.091,.79);break;
            case 'warp':T(82,462,.113,1.4,.038,.34);B(182,.12,2.63,.38);A(441,1891,.23,.38,1.17);break;
            case 'die':T(93,26,.19,2.9);B(55,.15,4.9,.16);A(903,68,.43,.16,2.31);break;
            case 'needle':T(1082,194,.124,.183);T(222,66,.163,.164);A(3187,746,.154,.007,.23);break;
            case 'beam':T(779,528,.052,.215);T(1466,1208,.032,.14);A(2950,810,.083,.029,.192);break;
            case 'bell':B(183.54,.175,2.45);T(119,51,.207,.36);break;
            case 'wheel':T(937,313,.071,.46);A(2812,351,.296,.04,.57);break;
            case 'scatter':A(2311,224,.77,.005,.42);T(139,51,.276,.409);B(532,.063,1.071);break;
            case 'stone':T(135,35,.398,.73);B(62,.198,1.81);A(1507,91,.76,.017,.69);break;
            case 'petal':for(let i=0;i<3;i++)T(1164+i*212,526,.053,.433,i*.039);A(1132,2644,.217,.04,.31);break;
            case 'slash':A(3993,451,.59,.03,.38);T(466,101,.11,.38);B(695,.059,.72);break;
            case 'crack':A(631,114,.53,.007,.24);T(146,84,.19,.129);A(1942,1247,.163,.019,.14,.03);break;
            case 'break':A(1354,154,.74,.004,.5);T(119,44,.27,.54);
                for(let j=0;j<4;j++)A(1341+this.rand()*2700,344,.29,.007,.134,.051+this.rand()*.21);break;
            case 'shock':T(185,35,.39,1.13);B(91.7,.19,2.1);A(3138,94,.92,.008,1.11);break;
            case 'hit':T(549,171,.102,.163);B(814,.052,.477);break;
            case 'collapse':B(116.54,.143,2.8);T(221,29,.209,.93);A(1357,44,.62,.023,.833);break;
            case 'hostile':T(488,83,.13,.32);A(1493,714,.24,.041,.261);break;
            case 'hurt':T(88,31,.29,.56);A(615,83,.46,.008,.471);break;
            case 'warn':T(222,632,.089,.53,0,.283,'triangle');break;
            case 'firstChime':
                B(73.42,.193,4.4);B(146.83,.124,3.6,.071);B(220.3,.097,3.5,.33);
                A(386,93,.32,.076,1.34);break;
            case 'clockWarn':
                B(293.66,.112,1.63);B(440,.075,1.47,.33);T(82,392,.075,.89,0,.57,'triangle');break;
            case 'clockSweep':
                A(553,3100,.37,.115,1.24);T(313,61,.156,1.36,0,.046,'triangle');break;
            case 'lastChime':
                B(98,.142,4.8);B(196,.113,4.2,.24);B(293.66,.094,3.57,.52);
                B(493.88,.079,3.2,.71);B(587.33,.07,3.1,1.01);break;
            case 'page':A(948,3532,.18,.073,.341);A(2642,607,.21,.048,.39,.144);break;
            case 'plate':B(73.416,.176,6.42);A(172,718,.35,.319,2.42);T(58,33,.124,3.12,0,.13);break;
        }
    }
    environment(g,t,still){
        const region=g.inHouse?'home':g.garden>.54?'grove':g.area;
        if(this.bay!==region){this.bay=region;this.echoAt=t+1.8+this.rand()*2.6}
        // Station sounds come from a point in the scene, so turning away
        // reverses the stereo drift. The entire bed fades on standing still.
        if(t<this.echoAt||g.travel||still<.35)return;
        const p=g.player,u=g.cell[1]?-1:1;
        const locus=g.ribbon?seaPoint([g.cell[0],0,g.cell[2]],0,300,0):seaPoint(g.cell,region===11?34:region===10?-19:0,26,region==='home'?-107:0);
        const to=sub(locus,p.p),distance=len(to);
        const side=clamp(dot(norm(to),g.ribbon?rotate(g.ribbon.basis.q,forward(p.yaw+PI*.5,0)):[cos(p.yaw)*g.up,0,sin(p.yaw)*g.up]),-.86,.86);
        const amount=clamp(1-distance/346,.21,1);
        const partial=(f,x,vol,t0,length,wait=0,pan=side)=>
            this.tone(f,x,vol*amount,t0,length,wait,'sine',pan,this.world);
        this.echoAt=t+11+this.rand()*12;
        if(region==='home'){
            // A reply from higher up the well has a longer delay and lower pitch.
            partial(1254,1176,.083,.008,.51,0,-side*.69);
            partial(964,961,.025,.006,1.56,.217,side);
            partial(718,711,.014,.059,2.78,.71,-side*.41);
            return;
        }
        if(region==='grove'){
            for(let j=0;j<4;j++){
                const f=1551+371*this.rand();
                partial(f*.77,f,.042-j*.008,.004,.131+j*.103,j*.137,side*(1-j*.51));
            }
            this.echoAt=t+7+this.rand()*7;return;
        }
        if(region===16){
            partial(98,94,.072,.07,4.66);partial(147,149,.026,.008,3.7,.11,-side);
            partial(211,199,.036,.47,3.96,1.64,-side);
            this.echoAt=t+12;return;
        }
        if(region===10){
            for(let i=0;i<6;i++)for(const gap of [0,.144]){
                const gain=.045*sin((i+1)*PI/7);
                partial(132-i*3,71-i,gain,.017,.36,i*.66+gap,clamp(side-.5+i*.174,-1,1));
                partial(466-i*4,426-i,gain*.29,.06,.64,i*.66+gap,.71-i*.27);
            }
            partial(157,153,.031,.94,5.6,.3);partial(241,238,.013,1.12,4.81);return;
        }
        if(region===7||region===11){
            const f=region===7?43.68:57.93;
            partial(f,f*.79,.127,1.26,7.21);partial(f*1.507,f*1.295,.079,.77,5.72,.34);
            partial(f*5.29,f*5.193,.032,1.11,6.41,.71);
            this.chime(f*3,.035,5.4,2.74,-side*.78,this.world);return;
        }
        if(region===14){
            // A vessel at moorings. The other basin is utterly silent.
            for(let j=0;j<2;j++)partial(177+j*6,136,.043/(1+j),.39,1.67,j*.9,j?.57:-.71);
            return;
        }
        if(region===15||region===12)return;
        const f=(region===8?83:69)*(.97+.05*this.rand());
        partial(f,f*.991,.092,.82,7.69);partial(f*1.494,f*1.51,.031,1.22,4.53,1.16,-side*u);
    }
    tick(game){
        if(!this.ready||this.ctx.state!=='running')return;
        const c=this.ctx,t=c.currentTime;
        const active=this.state==='active',player=active?game?.player:null;
        const atSea=player&&game.sea;
        const altitude=atSea?clamp((player.p[1]-TIDE_ZERO)/320-1,-1,1):player?clamp(player.p[1]/200,-1,1):0;
        const still=atSea?1.-game.dream:1.;
        this.world.gain.setTargetAtTime(still*(atSea?.614:1.),t,.4);
        if(active)this.music.gain.setTargetAtTime(this.o.music*still*(atSea?.61:.86),t,.391);
        const velocity=player?clamp(len(player.v)/31):0;
        this.wind.frequency.setTargetAtTime(245+71*sin(t*.141)+altitude*42,t,.47);
        this.windGain.gain.setTargetAtTime((active?.167:.089)+.04*cos(t*.231)+altitude*.022,t,.45);
        this.rushGain.gain.setTargetAtTime(velocity*.31,t,.18);
        const area=game?.area||0;
        if(atSea)this.environment(game,t,still);
        if(area!==this.area){
            const steps=[0,3,-2,5,-5,-2,3,-7,-5,3,-9,-2,-12,0,-12,-12][area]??0;let shift=2**(steps/12);
            for(let i=0;i<this.drone.length;i++)this.drone[i].frequency.setTargetAtTime(shift*[36.708,55,73.416,110,146.83,220][i],t,3);
            this.area=area;
        }
        if(t>this.nextNote){
            const sequence=game?.tower?[7,12,16,19,21,19,14,7,12,19,24,19,16,14,12,7]:[0,7,12,19,15,10,3,7,0,-5,7,14,15,12,3,-2];
            const step=sequence[(this.n++ +this.area*3)%sequence.length];
            const f=146.8324*2**(step/12),pan=(this.rand()-.5)*1.34;
            const duration=5.8+this.rand()*4.3;
            this.tone(f,f*.997,.035,1.14,duration,0,'sine',pan,this.music);
            this.tone(f*1.499,f*1.502,.017,.83,duration*.82,0,'sine',-pan*.51,this.music);
            if(this.n%3===1)this.chime(f*.5,.065,6.7,0,-pan*.52,this.music);
            if(this.n%4===0)this.chime(73.416,.039,9,.69,pan*.6,this.music);
            this.nextNote=t+(atSea?8.73:active?2.93:2.29)+this.rand()*(atSea?8.63:1.92);
        }
    }
}
