"use strict";
const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {runInNewContext} = require("node:vm");
const {createHash} = require("node:crypto");
const path = require("node:path");
const read = file => readFileSync(path.join(__dirname,"..",file),"utf8");
const hash = value => createHash("sha256").update(value).digest("hex");

const window={THREE:require("../vendor/three/three.min.js")};
const kit=read("shared/arcade-kit.js"), evidence=JSON.parse(read("docs/forge.json"));
runInNewContext(kit,{window});
const {models,atlas}=window.ArcadeKit;
assert.equal(hash(kit),evidence.kit);
assert.equal(hash(Buffer.from(atlas.gray,"base64")),evidence.atlas);
for (const [name,parts] of Object.entries(models)) {
  assert.equal(parts.length*12,evidence.receipts[name].triangles);
  for (const p of parts) assert.ok(p.length===7 && p.every(Number.isFinite) && p[6]>=0 && p[6]<4);
}
runInNewContext(read("shared/route.js"),{window});
const {find,corridor,mine}=window.CircuitRoute;
const start={x:0,y:0,z:0}, up={x:0,y:1,z:0}, forward={x:0,y:0,z:1};
const pass=p=>p.x===0 && p.y===0 && p.z===1;
assert.equal(find(start,[up],pass,false).length,0);
assert.equal(find(start,[forward],pass,false).length,0);
assert.equal(find(start,[forward],pass,true).length,2);
const blackstar=require("../BLACKSTAR_AGA/core.js"), vector=require("../VECTOR_ZERO/core.js");
const stage={camera:{matrixWorldInverse:new window.THREE.Matrix4()},item(...args){
  assert.ok(args.slice(2,8).every(Number.isFinite));
}};
for (let seed=1;seed<=100;seed++) {
  const run=blackstar.createRun(seed), room={stage};
  const before=blackstar.stateDigest(run);
  assert.equal(corridor(room,run,blackstar),"CIPHER");
  assert.ok(room.route.length>1);
  const dest=room.route.at(-1);
  assert.ok(run.pickups.some(e=>e.kind==="key" && Math.floor(e.x/blackstar.FP)===dest.x && Math.floor(e.y/blackstar.FP)===dest.y));
  assert.equal(blackstar.stateDigest(run),before);
  const flight=vector.createRun(seed), cave={stage};
  const digest=vector.stateDigest(flight);
  mine(cave,flight,vector);
  const last=cave.route.at(-1);
  assert.ok(last && flight.pickups.some(e=>{
    const cell=vector.worldCell(e);
    return e.kind==="core" && ["x","y","z"].every(axis=>cell[axis]===last[axis]);
  }));
  for (const cell of cave.route) assert.ok(vector.isOpenCell(flight.blueprint,cell.x,cell.y,cell.z));
  assert.equal(vector.stateDigest(flight),digest);
  flight.pickups=[];
  mine(cave,flight,vector);
  for(const axis of ["x","y","z"]) assert.equal(cave.route.at(-1)[axis],flight.blueprint.exit.cell[axis]);
}
console.log("PASS asset hashes, geometry and routes through 100 seeds in each game");

const storage=new Map();
const localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
function game(id,store){
  const ui={}, bar={querySelector:k=>ui[k]??={setAttribute(){},blur(){}},addEventListener:(_,cb)=>ui.click=cb};
  const document={body:{dataset:{cabinet:id},prepend(){}},createElement:()=>bar,
    currentScript:{src:"file:///GAMES/shared/tour.js"}};
  const ctx={window:{},URL,URLSearchParams,location:{search:""},performance:{now:()=>20},document,localStorage:store};
  runInNewContext(read("shared/tour.js"),ctx);
  return {tour:ctx.window.Tour,ui};
}
const links=[...read("index.html").matchAll(/class="game" href="\.\/([^/]+)\//g)];
assert.equal(links.length,10);
for (const [,id] of links) {
  const {tour,ui}=game(id,localStorage);
  assert.equal(ui[".rank"].textContent,"★ 0/3");
  tour.track(0,0,0);
  assert.equal(ui[".rank"].textContent,"★ 0/3");
  tour.track(9999,0,0);
  assert.equal(ui[".rank"].textContent,"★ 1/3");
  ui.click({target:ui[".guide"]});
  assert.equal(tour.enabled,false);
  tour.track(0,9999,9999);
  const restored=game(id,localStorage);
  assert.equal(restored.tour.enabled,false);
  assert.equal(restored.ui[".rank"].textContent,"★ 3/3");
  const blocked=game(id,{getItem(){throw Error()},setItem(){throw Error()}});
  blocked.tour.track(1e4,1e4,1e4);
  assert.equal(blocked.ui[".rank"].textContent,"★ 3/3");
}
console.log("PASS 30 challenge slots, preference isolation, persistence and unavailable storage");

// Check the real extruded dart and instance transforms. Only GPU and DOM setup
// are stubbed. Stage.shape flips the source outline's Y axis before extrusion.
const T={...window.THREE,WebGLRenderer:class {}};
const host={THREE:T, Tour:{enabled:true},addEventListener(){},matchMedia:()=>({addEventListener(){}})};
const surface={window:host, document:{body:{dataset:{cabinet:"LATTICE_CORSAIR"}},createElement:()=>({})}};
for(const file of ["afterglow","qsol-native"]) runInNewContext(read("shared/"+file+".js"),surface);
const view=new host.QsolNative.Stage({width:640,height:480,addEventListener(){},parentElement:{appendChild(){}}});
const position=view.geometries.get("dart").attributes.position;
const tip=new T.Vector3(0,-Infinity,0);
for(let i=0;i<position.count;i++) if(position.getY(i)>tip.y) tip.fromBufferAttribute(position,i);
assert.ok(tip.y>=1 && Math.abs(tip.x)<.01);
for(const [x,y] of [[100,0],[-100,0],[0,100],[0,-100],[-100,100]]) {
  view.begin();
  host.Afterglow.pointer(view,0,0,1,{x,y},32,"#ffcc00");
  const {mesh,used}=view.batches.get("bearing/dart/glow");
  assert.equal(used,1);
  const matrix=new T.Matrix4();
  mesh.getMatrixAt(0,matrix);
  const center=new T.Vector3().setFromMatrixPosition(matrix);
  const dir=new T.Vector3(x,-y,0).normalize();
  assert.ok(center.dot(dir)>31.99);
  assert.ok(tip.clone().applyMatrix4(matrix).sub(center).dot(dir)>6.99);
}
console.log("PASS objective bearings point at their targets in all quadrants");
