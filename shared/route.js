// Shortest walk through the live door grid or an open, six-connected mine.
// Rebuild only on a cell, objective or passability change.
(function(root) {
  function find(start, goals, pass, vertical) {
    const key = p=>p.x+","+p.y+","+(p.z||0);
    const targets = new Set(goals.map(key)), visited = new Set([key(start)]);
    const queue = [{...start,z:start.z||0,back:-1}];
    const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]];
    if (vertical) dirs.push([0,0,1],[0,0,-1]);
    for(let i=0;i<queue.length;i++){
      const cell=queue[i];
      if(targets.has(key(cell))){
        const route=[];
        for(let j=i;j>=0;j=queue[j].back) route.push(queue[j]);
        return route.reverse();
      }
      for(const [dx,dy,dz] of dirs){
        const next={x:cell.x+dx,y:cell.y+dy,z:cell.z+dz,back:i};
        const id=key(next);
        if(visited.has(id)||!pass(next))continue;
        visited.add(id);queue.push(next);
      }
    }
    return [];
  }
  function corridor(scene,state,c) {
    const p=state.player, x=Math.floor(p.x/c.FP), y=Math.floor(p.y/c.FP);
    const keys=state.pickups.filter(o=>o.kind==="key");
    const hostiles=state.enemies.filter(e=>state.missionIndex===1 || e.kind==="warden");
    const targets=keys.length?keys:hostiles;
    const goals=targets.length?targets.map(o=>({x:Math.floor(o.x/c.FP),y:Math.floor(o.y/c.FP)})):[state.blueprint.exit];
    const stamp=[x,y,p.keys,...goals.map(g=>g.x+","+g.y),...state.doors.map(d=>d.locked),...state.secrets.map(d=>d.open)].join("|");
    if(scene.layout!==state.blueprint||scene.stamp!==stamp){
      scene.layout=state.blueprint;scene.stamp=stamp;
      scene.route=find({x,y},goals,cell=>{
        const door=state.doors.find(d=>d.x===cell.x&&d.y===cell.y);
        return door?(!door.locked||p.keys>0):!c.isBlockingCell(state,cell.x,cell.y);
      },false);
    }
    const path=scene.route;
    for(let i=1;i<Math.min(path.length,7);i++) {
      const a=path[i-1],b=path[i],dx=b.x-a.x,dy=b.y-a.y;
      for(const side of [-1,1])scene.stage.item("route","box",a.x+.5+dx*.4+dy*side*.045,.003,
        a.y+.5+dy*.4-dx*side*.045,.15,.006,.032,"#4de8d3",0,-Math.atan2(dy,dx)+side*.65,0,"glow");
    }
    return keys.length?"CIPHER":hostiles.length?"GUARDS":"EXIT";
  }
  function mine(scene,state,c) {
    const p=c.worldCell(state.player), bp=state.blueprint;
    const cores=state.pickups.filter(e=>e.kind==="core");
    const stamp=[p.x,p.y,p.z,cores.length].join("/");
    if(scene.layout!==bp || scene.stamp!==stamp) {
      scene.stamp=stamp;scene.layout=bp;
      const goals=cores.length?cores.map(c.worldCell):[c.worldCell(bp.exit)];
      scene.route=find(p,goals,({x,y,z})=>c.isOpenCell(bp,x,y,z),true);
    }
    const route=scene.route;
    for(let i=1;i<Math.min(5,route.length);i++){
      const a=c.cellCenter(route[i-1]), b=c.cellCenter(route[i]);
      for(let k=1;k<=4;k++){
        const t=k/5;
        scene.stage.item("route","diamond",(a.x+(b.x-a.x)*t)/c.FP,(a.y+(b.y-a.y)*t)/c.FP,
          (a.z+(b.z-a.z)*t)/c.FP,.026,.026,.026,"#7affea",0,0,0,"glow");
      }
    }
    const next=route[1];
    if(!next)return "HERE";
    const v=c.cellCenter(next);
    const bearing=new root.THREE.Vector3(v.x/c.FP,v.y/c.FP,v.z/c.FP).applyMatrix4(scene.stage.camera.matrixWorldInverse);
    return bearing.z>0?"TURN BACK":Math.max(Math.abs(bearing.x),Math.abs(bearing.y))<.7?"AHEAD":
      Math.abs(bearing.x)>Math.abs(bearing.y)?(bearing.x<0?"LEFT":"RIGHT"):(bearing.y>0?"UP":"DOWN");
  }
  root.CircuitRoute={find,corridor,mine};
})(window);
