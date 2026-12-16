let renderer,game;
(async()=>{
    loadWorld(WASM);W.start(1709,0,2,0,0,74);
    renderer=new Renderer($('game'));
    await renderer.load();
    let save=freshSave();save.luck=371;game=new CityGame(save,{...DEFAULT_OPTS,quality:2,fov:68},renderer,()=>{});
    window.shot=(pos=[0,1.72,74],yaw=0,pitch=.155,fov=68,t=10,quality=2,id=-1,lamp=0,sea=false,side=1,garden=0,wake=-1)=>{
        W.setSea(+sea);
        if(W.stream(...pos,quality)) renderer.dirty=true;
        const c=frame(pos,yaw,pitch*side,fov,innerWidth/innerHeight,side<0?PI:0);
        renderer.climate=CLIMATES[areaAt(cellAt(pos))];
        renderer.begin();
        if(id>=0){
            game.activeId=id;
            game.player.pitch=pitch;game.player.yaw=yaw;game.player.ground=true;game.eye=pos;game.dir=c.f;game.player.p=plus(pos,Y,-1.64);
            game.repopulate();game.drawEntities(c,t);
        }
        renderer.render(c,t,{quality,grain:true},{lamp,garden,dormitory:[...seaPoint(seaCell(pos)),wake],polarity:side,water:sea?0:areaAt(cellAt(pos))===2?1:0,gate:id>=0&&game.checkPortal()?game.portal:null});
        return {draw:renderer.objects,total:W.blockCount(),shadows:renderer.shadowCount,gl:renderer.gl.getError()};
    };
    console.log(JSON.stringify(shot()));window.ready=true;
    window.spireShot=(floor=0,pos=[0,1.7,728],yaw=0,pitch=.48,fov=70,quality=2,t=30,season=0)=>{
        W.setTower(floor);W.start(1709,0,quality,...pos);
        renderer.begin();renderer.render(frame(pos,yaw,pitch,fov,innerWidth/innerHeight),t,
            {quality,grain:true},{tower:floor+1,season});
        return {draw:renderer.objects,total:W.blockCount(),errors:W.capacityErrors(),gl:renderer.gl.getError()};
    };
})().catch(e=>{console.error(e.stack);window.failed=true});
