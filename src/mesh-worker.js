// Only immutable geometry runs here. No renderer, player, timer or save data.
let REEF_LENSES,REEF_BROW,GEL_MASSES,KEEPER;
self.onmessage=({data})=>{
    if(data.sockets){
        REEF_LENSES=data.sockets;REEF_BROW=data.brow;
        GEL_MASSES=data.masses;KEEPER=data.keeper;return;
    }
    for(const id of data.ids)buildGeometry(id);
};
function buildGeometry(id){
    if(id===GEL_DENSITY){
        const density=gelDensity();
        self.postMessage({id,density},[density.buffer]);return;
    }
    if(id===24){
        const shapes=groveMeshes({cube:null,mesh:shape=>shape}).slice(1);
        self.postMessage({id,shapes},shapes.flatMap(s=>[s.data.buffer,s.indices.buffer]));
        return;
    }
    if(id>=GEL_OFFSET){
        const key=id-GEL_OFFSET;
        const {data:vertices,indices}=gelMesh(floor(key/3),key%3);
        self.postMessage({id,vertices,indices},[vertices.buffer,indices.buffer]);return;
    }
    const mesh=growMantle(floor(id/3),id%3);
    // Functions cannot be transferred. Their pivot frames are cheaply
    // reconstructed from the identical rig recipe on the render thread.
    const {indices}=mesh,vertices=mesh.data;
    self.postMessage({id,vertices,indices,count:mesh.joints.length},[vertices.buffer,indices.buffer]);
}
