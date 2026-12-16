// The fold-out atlas is a local orthographic projection of the same C++
// cells used to construct the city. Keep the parchment still while studying it.
function drawAtlas(ui){
    const g=ui.game,canvas=$('atlas');if(!canvas)return;
    const [rw,rh]=fitCanvas(canvas,2.5),b=canvas.getBoundingClientRect();
    const w=canvas.clientWidth,h=canvas.clientHeight,m=ui.mapSelected;
    if(!rw||!rh)return;
    const rx=rw/w,ry=rh/h,infoKey=idOf(...m),mark=g.activeMark;
    const prev=ui.mapImage;
    const key=[rw,rh,w,h,ui.angle,ui.mapTilt,ui.zoom,infoKey,ui.mapType,mark?.cell,mark?.type,b.x,b.y].join(':');
    if(prev?.canvas===canvas&&prev.key===key)return;
    ui.mapImage={canvas,key};
    const ctx=canvas.getContext('2d');
    ctx.setTransform(rx,0,0,ry,0,0);ctx.clearRect(0,0,w,h);
    ctx.lineJoin='round';ctx.lineCap='round';ctx.textBaseline='middle';ctx.textAlign='center';
    const scale=min(w/(w<494?3.2:4.58),h/3.22)*ui.zoom,tilt=ui.mapTilt;
    const rise=sqrt(1-tilt*tilt)*.91,s=sin(ui.angle),c=cos(ui.angle);
    const size=clamp(min(h/529,w/755),.84,1.62),tight=w<450||h<330;
    const mapCenter=h*(tight?.501:.536);
    const proj=(x,y,z)=>{
        let dx=x-m[0],dy=y-m[1],dz=z-m[2];
        return [w*.5+scale*(c*dx-s*dz),mapCenter+scale*((s*dx+c*dz)*tilt-dy*rise)];
    };
    const projectSite=(a,type)=>{
        if(g.sea)return proj(a[0],a[1],a[2]-(pierStation(W.station(...a))?0:.5));
        const point=wayPoint(a,type);
        return proj(point[0]/WORLD_PITCH,(point[1]-1.7)/LEVEL_STEP,point[2]/WORLD_PITCH);
    };
    const path=(points,col,lw=.8,bg='',dash=false)=>{
        ctx.beginPath();for(let [x,y] of points)ctx.lineTo(x,y);
        if(bg){ctx.closePath();ctx.fillStyle=bg;ctx.fill()}
        if(!col)return;
        if(dash)ctx.setLineDash([3*size,4*size]);
        ctx.strokeStyle=col;ctx.lineWidth=lw*size;ctx.stroke();
        if(dash)ctx.setLineDash([]);
    };
    const ellipse=(x,y,r,a,col,lw=.74,fill='')=>{
        ctx.beginPath();ctx.ellipse(x,y,r,r*a,0,0,TAU);
        if(fill){ctx.fillStyle=fill;ctx.fill()}
        if(col){ctx.lineWidth=lw*size;ctx.strokeStyle=col;ctx.stroke()}
    };
    const diamond=(x,y,r,col,fill,aspect=1)=>path([[x-r,y],[x,y-r*aspect],[x+r,y],[x,y+r*aspect]],col,1,fill);
    const edge=(x,y)=>min(x,y,w-x,h-y);
    const pointing=ui.pointing=[];
    const hot=(cell,type,p,r=16)=>{
        if(edge(...p)>=0)pointing.push({cell,type,x:b.x+p[0],y:b.y+p[1],r});
    };
    const bridge=(p,q,color,back)=>{
        if(back){path([p,q],color,.69);return}
        const dx=q[0]-p[0],dy=q[1]-p[1],l=max(.001,hypot(dx,dy));
        const nx=-dy/l,ny=dx/l,th=clamp(.014*scale,1.4,4.7);
        const at=(pos,k)=>[p[0]+dx*pos+nx*th*k,p[1]+dy*pos+ny*th*k];
        path([at(0,-1),at(1,-1),at(1,1),at(0,1)],color,.64,'#172832');
        if(scale>106)for(let j=1;j<=3;j++)path([at(j/4,-1.72),at(j/4,1.72)],color,.61);
    };
    // The seven silhouettes correspond to the landmark above each landing.
    const profile=(type,line,paper,shade,accent)=>{
        const pen=(pts,k=.91)=>path(pts,line,k);
        const block=(x,y,w,h)=>path([[x,y],[x+w,y],[x+w,y-h],[x,y-h]],line,.8,shade);
        if(type>=7){
            const k=type-7;
            if(k===0){
                for(let a of [-1,1]){
                    pen([[a*4,-10],[a*12,-8],[a*16,1]],1.65);
                    pen([[a*3,-11],[a*5,-6],[a*6,0]],1.42);
                    ellipse(a*6,-13,4,1,line,.79,shade);
                }
                block(-11,-7,22,6);
                pen([[-10,-10],[10,-10]]);
            }else if(k===1){
                for(let j=0;j<6;j++){
                    const r=3+j*2;
                    path([[-r,-j*3.5],[-r-1,-j*3.5-3.5],[r+1,-j*3.5-3.5],[r,-j*3.5]],line,.72,shade);
                }
                ellipse(0,-21,14,.21,line,.81,paper);
            }else if(k===2){
                for(let j=0;j<5;j++)block(-13+2*j,-j*3.48,26-4*j,3.3);
                for(let j of [-1,1])block(j*4-2,-17.4,4,4.2);
            }else if(k===3){
                for(let q of [-1,1]){
                    block(q*8-1.5,0,3,15);
                    for(let k=0;k<4;k++)pen([[q*8-2,-3.5*k],[q*8+2,-3.5*(k+1)]],.72);
                }
                block(-14,-15,28,3);pen([[-10,-18],[0,-21],[12,-18]]);
            }else if(k===4){
                block(-11,0,4,18);block(6,0,4,9);
                pen([[-11,-18],[-9,-22],[-7,-18],[1,-14],[6,-9]],.72);
                pen([[0,-3],[3,-11],[8,-9]],1.4);
            }else if(k===5){
                for(let h=0;h<3;h++){
                    let v=[];for(let i=0;i<17;i++)v.push([i*1.44-12,-4-4*h+1.26*sin(i*.81)]);
                    pen(v);
                }
            }else if(k===9){
                ellipse(0,-12,13.4,.33,line,.9,shade);
                for(let s of [-1,1]){
                    pen([[s*5,-25],[0,-14],[s*5,0]],1.04);
                    pen([[s*3,-24],[0,-14],[s*3,0]],.57);
                }
                ellipse(0,-12,6.4,1,accent,.9);
                pen([[-13,-11],[-4,-14],[4,-10],[13,-13]],1.29);
            }else if(k===7){
                path([[-14,-7],[-7,-1],[8,-1],[14,-7]],line,1,shade);
                pen([[0,-7],[0,-22],[8,-10],[0,-10]]);pen([[0,-21],[-6,-11],[0,-11]]);
            }else{
                block(-11,0,15,22);block(6,0,5,22);pen([[-5,-22],[-5,0]]);
                pen([[1,-22],[1,-11],[4,-11]]);
                for(let q of [6,9,12])pen([[q,0],[q,-6],[q-3,-8],[q,-6],[q+3,-9]],1.18);
            }
            return;
        }
        if(type===0||type===3){
            ellipse(0,-11,10,1,line,1.16,paper);
            ellipse(0,-11,7.7,1,line,.71);
            if(type===0){
                diamond(0,-11,5.8,line,shade,2.35);diamond(0,-11,2.9,line,accent);
                pen([[-15,-11],[15,-11]],.46);
            }else{
                ctx.save();ctx.translate(0,-11);ctx.rotate(.58);ellipse(0,0,4.4,2.8,line,.92);ctx.restore();
                diamond(0,-11,2,line,accent);
            }
        }else if(type===1){
            block(-11,0,3.1,20);block(7.9,0,3.1,20);block(-12,-18,24,2.6);
            for(let i=-2;i<=2;i++)pen([[i*3,-17],[i*3,-9+2*abs(i)]],1);
            path([[-8,-16],[0,-10],[8,-16]],line,.63);
        }else if(type===2){
            for(let q=0;q<2;q++){
                const z=q?-8:-4,y=q?-14:-6;
                block(z-2,0,2.3,-y);block(z+11,0,2.3,-y);block(z-5,y,22,2.6);
                pen([[z,y+3],[z+5,y+.7],[z+10,y+3]],.54);
            }
        }else if(type===4){
            for(let i of [-1,1]){block(i*8-1.1,0,2.2,18);block(i*3-1.1,2,2.2,14)}
            ellipse(0,-14,10.4,.31,line,.96,shade);ellipse(0,-14,7.41,.295,line,.55,paper);
        }else if(type===5){
            path([[-10,-15],[0,-21],[10,-15],[0,-10]],line,.8,shade);
            path([[-10,-15],[0,-10],[0,1],[-10,-4]],line,.9,paper);
            path([[10,-15],[0,-10],[0,1],[10,-4]],line,.9,shade);
            for(let i of [-1,1])path([[i*3,-10],[i*7,-12],[i*7,-8],[i*3,-6]],line,.56,paper);
            diamond(0,-15.2,3.7,line,paper,.51);
        }else{
            block(-1,0,2,17);
            for(let i=0;i<7;i++){
                const k=3.4+abs(sin(i*.81+.57))*7.2;
                pen([[-k,-3*i-1.5],[k,-3*i+.72]],1.24);
            }
        }
    };
    const deck=(a,kind,lit,selected,back)=>{
        let [x,y,z]=a;
        if(g.sea&&kind===14)z-=.5;
        let v=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([q,r])=>proj(x+q*.144,y,z+r*.144));
        let p=proj(x,y,z),line=selected?'#f5deb0':lit?'#d6be8e':'#8aa0a8',paper=selected?'#282621':lit?'#3e3830':'#10212b';
        const shade=selected?'#594c37':lit?'#604e39':'#304650';
        if(back){path(v,'#92a5aa',.72,'#101a228c');return}
        let base=v.map(([x,y])=>[x,y+scale*.053]);
        for(let i=0;i<4;i++){
            let k=(i+1)%4;
            if(v[k][0]<v[i][0])continue;
            path([base[i],base[k],v[k],v[i]],line,.76,paper);
            if(scale>110)for(let n=1;n<5;n++){
                let start=[mix(v[i][0],v[k][0],n/5),mix(v[i][1],v[k][1],n/5)];
                path([start,[start[0],start[1]+scale*.052]],line,.4);
            }
        }
        path(v,line,.86,shade);
        const k=clamp(scale/154,.53,2.61);
        if(k>.57||selected||lit){
            ctx.save();ctx.translate(...p);
            ctx.scale(k,g.sea&&a[1]?-k:k);profile(kind,line,paper,shade,selected?'#fff7d5':'#a8b5ab');ctx.restore();
        }
        if(selected||lit){
            ellipse(...p,scale*.213,tilt,line,.9);
            if(selected){
                ellipse(...p,scale*.247,tilt,line,.67);
                for(let i of [-1,1])diamond(p[0]+i*scale*.247,p[1],2.8*size,line,line);
            }
        }
        hot(a,0,p,clamp(scale*.15,13,42));
    };
    const sites=[];
    const count=clamp(Math.ceil((w+h/tilt)*.37/scale),4,10);
    for(let j of [-1,1,0]){
        const y=m[1]+j,nodes=[],back=j!==0;
        if(g.sea&&(y<0||y>1))continue;
        ctx.globalAlpha=back?(j===1?.119:.145):1;
        for(let x=m[0]-count;x<=m[0]+count;x++)for(let z=m[2]-count;z<=m[2]+count;z++){
            let a=[x,y,z],p=proj(...a);
            if(edge(...p)<-scale*1.42)continue;
            if(g.sea){
                const name=idOf(...a),selected=name===infoKey,lit=g.harbors.has(name);
                const kind=W.station(...a);
                const ink=back?'#809499':lit?'#c3ae89cc':'#91aeb99e';
                if(kind===8){
                    if(!back){
                        const spot=proj(x,y,z-.5);
                        path([[spot[0]-3,spot[1]],[spot[0]+3,spot[1]]],'#b3c9d465',.78);
                        hot(a,0,spot,clamp(scale*.22,13,42));
                    }
                    continue;
                }
                if(pierStation(kind))bridge(p,pierStation(W.station(x+1,y,z))?proj(x+1,y,z):proj(x+.5,y,z),ink,back);
                if(pierStation(kind)&&kind!==5)path([p,proj(x,y,z-.48)],ink,.83,'',true);
                if(!back&&selected)path([p,proj(x,1-y,z)],'#e2d4ac73',.74,'',true);
                if(edge(...p)>-scale*.36)nodes.push({a,v:kind+7,p,lit,selected});
                continue;
            }
            const value=W.cellInfo(x,y,z),name=idOf(...a),lit=g.visited.has(name)||g.peaks.has(name),selected=name===infoKey;
            if(!back&&(value&8)){
                const room=projectSite(a,2);
                if(value&2)path([proj(x+.46,y,z),room],'#c7a7d555',.76,'',true);
                sites.push([a,2,room]);
            }
            if(!(value&1))continue;
            const ink=back?'#91a4ad':lit?'#daba84b0':'#93a6ac8a';
            if(value&2)bridge(p,proj(x+1,y,z),ink,back);
            if(value&4)bridge(p,proj(x,y,z+1),ink,back);
            if(!back){
                for(let sign of [-1,1])if(W.cellInfo(x,y+sign,z)&1)
                    path([p,proj(x,y+sign,z)],selected?'#d7c59794':'#b7d6d41e',.71,'',true);
                if(scale>105&&W.inscription(...a)>=0)sites.push([a,4,projectSite(a,4)]);
            }
            if(edge(...p)>-scale*.32)nodes.push({a,v:value>>4,p,lit,selected});
        }
        nodes.sort((a,b)=>a.p[1]-b.p[1]);
        for(let {a,v,p,lit,selected} of nodes)deck(a,v,lit,selected,back);
    }
    for(let [a,type,p] of sites){
        if(edge(...p)<0)continue;
        const [x,y]=p,r=size*(tight?4.02:5.26);
        if(type===2){
            diamond(x,y,r,'#c9b4da','#201d2d',1.15);
            diamond(x,y,r*.38,null,'#e5c9ed');
        }else{
            const dot=g.picked.has(idOf(...a)+':sigil')?'#79868c':'#c7bca4';
            ellipse(x,y,r*.84,1,dot,.95,'#0f1923');
            path([[x-r*.5,y],[x+r*.5,y]],dot,.9);path([[x,y-r*.5],[x,y+r*.5]],dot,.9);
        }
        hot(a,type,p,11.4);
    }
    // Fade only the edges of the drawing, leaving the index and the rose legible.
    for(let axis=0;axis<2;axis++){
        const grad=ctx.createLinearGradient(0,0,axis?w:0,axis?0:h);
        grad.addColorStop(0,'#071019d9');grad.addColorStop(axis?.13:.21,'#07101900');
        grad.addColorStop(axis?.87:.79,'#07101900');grad.addColorStop(1,'#071019d9');
        ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    }
    const pl=g.player,pp=g.sea?proj(pl.p[0]/STRAIT,(pl.p[1]-TIDE_ZERO)/TIDE_SPAN,pl.p[2]/STRAIT-.5):
        proj(pl.p[0]/WORLD_PITCH,pl.p[1]/LEVEL_STEP,pl.p[2]/WORLD_PITCH);
    if(edge(...pp)>=0){
        const right=g.bearing+ui.angle;
        ctx.save();ctx.translate(...pp);ctx.rotate(atan2(sin(right),cos(right)*tilt));
        ctx.scale(size,size);ellipse(0,0,11.1,1,'#9eddd64c',1,'#10212799');
        path([[0,-12.4],[-7,9],[0,5],[7,9]],'#082129',1.31,'#b3efe6');ctx.restore();
    }
    const flag=(a,type,col,isMark)=>{
        const p=projectSite(a,type);
        if(type>0)path([proj(...a),p],col+'ba',.94,'',true);
        const label=(isMark?'路标 · ':'')+(g.sea?shoreName(a):wayTitle(a,type));
        ctx.save();ctx.font=(13.9*size)+'px CitySerif,SimSun,serif';
        const r=ctx.measureText(label).width/2+12*size;
        let x=clamp(p[0],r+7,w-r-7),offset=type===0?clamp(scale*.32,30,100):29*size;
        let y=p[1]-offset;
        if(y<(tight?39:57)*size)y=p[1]+offset;
        y=clamp(y,19*size,h-33*size);
        path([[x,y],[p[0],p[1]+(y>p[1]?7:-7)*size]],col+'a6',.87);
        if(type>0||isMark){
            diamond(...p,7.6*size,col,'#0c171e',1.56);
            diamond(...p,2.5*size,col,col,1.21);
            hot(a,type,p,13);
        }
        const v=12.3*size;
        path([[x-r-v*.51,y],[x-r,y-v],[x+r,y-v],[x+r+v*.51,y],[x+r,y+v],[x-r,y+v]],col+'a6',.8,'#0b141df5');
        ctx.fillStyle=col;ctx.fillText(label,x,y-.68*size);ctx.restore();
    };
    const markedCell=mark?idOf(...mark.cell):'';
    const hasMark=mark&&markedCell===infoKey&&mark.type===ui.mapType;
    if(ui.mapType>=0)flag(m,ui.mapType,hasMark?'#ffbe9e':'#f9e3b8',hasMark);
    if(mark&&!hasMark&&edge(...projectSite(mark.cell,mark.type))>15){
        const pt=projectSite(mark.cell,mark.type);
        diamond(...pt,7*size,'#ffbd9f','#301e16',1.4);diamond(...pt,2*size,null,'#ffbd9f');
        hot(mark.cell.slice(),mark.type,pt,13);
    }
    if(!tight){
        ctx.save();ctx.translate(w-47*size,49*size);ctx.scale(size,size);
        ellipse(0,0,22.5,1,'#dddbc278',.78,'#071219bb');ellipse(0,0,20,1,'#dddbc278',.68);
        ctx.rotate(atan2(s,c*tilt));
        for(let i=0;i<32;i++){
            path([[0,18],[0,i%4===0?13:16.3]],'#c9caba',.64);ctx.rotate(TAU/32);
        }
        path([[-4,0],[0,-19],[4,0],[0,17]],'#e2d7b4',.69,'#3f5059');
        path([[-4,0],[0,-19],[4,0],[0,-3]],null,0,'#eee7d2');
        ctx.translate(0,-31);ctx.rotate(-atan2(s,c*tilt));ctx.fillStyle='#f2e7c6';ctx.font='12px Cinzel,serif';ctx.fillText('N',0,0);ctx.restore();
    }
}
