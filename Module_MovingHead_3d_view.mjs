import * as THREE from './experiments/moving-head-3d/vendor/three.module.js';
import {OrbitControls} from './experiments/moving-head-3d/vendor/addons/controls/OrbitControls.js';
import {GLTFLoader} from './experiments/moving-head-3d/vendor/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from './experiments/moving-head-3d/vendor/addons/environments/RoomEnvironment.js';
export async function mountMovingHead(stage,m,ratio){
const scene=new THREE.Scene();scene.background=new THREE.Color('#151c26');
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.4;
const canvas=renderer.domElement;Object.assign(canvas.style,{width:'100%',height:'100%',display:'block',touchAction:'none'});stage.prepend(canvas);
const camera=new THREE.PerspectiveCamera(34,1,.01,30),orbit=new OrbitControls(camera,canvas);orbit.target.set(0,.36,0);orbit.minDistance=.4;orbit.maxDistance=4;orbit.enableDamping=true;
const views={catalog:[1.1,.94,1.55],front:[0,.36,1.9],side:[1.9,.36,0],rear:[0,.36,-1.9],top:[0,2.1,.001]};
function view(k){camera.position.set(...views[k]);orbit.target.set(0,.36,0);orbit.update();}view('catalog');
for(const b of stage.querySelectorAll('[data-mh-view]'))b.onclick=()=>view(b.dataset.mhView);
const light=new THREE.DirectionalLight(0xe4efff,4);light.position.set(.8,1.8,1.2);scene.add(light,new THREE.HemisphereLight(0xd1e7ff,0x485062,1.2));
const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.04);scene.environment=env.texture;room.dispose();pmrem.dispose();
let model,ghost;try{model=(await new GLTFLoader().loadAsync(new URL('./experiments/moving-head-3d/model/aster-p400.glb',import.meta.url).href)).scene;if(!model.getObjectByName('YOKE')||!model.getObjectByName('HEAD'))throw Error('Missing GLB joints');}catch(e){orbit.dispose();env.dispose();renderer.dispose();canvas.remove();throw e;}
scene.add(model);ghost=model.clone(true);ghost.traverse(o=>{if(o.isMesh)o.material=new THREE.MeshBasicMaterial({color:0x91d2de,transparent:true,opacity:.18,depthWrite:false,wireframe:true});});scene.add(ghost);
function pose(obj,p,t){obj.getObjectByName('YOKE').rotation.y=THREE.MathUtils.degToRad((p-.5)*540);obj.getObjectByName('HEAD').rotation.x=THREE.MathUtils.degToRad((t-.5)*270);}
// Two PAN rings distinguish the first full turn and the remaining half turn.
// Guides use the actual joint position, not the DMX command during calibration.
function guide(parent,center,radius,range,color,plane){
  const group=new THREE.Group();group.position.copy(center);parent.add(group);
  const material=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95,depthTest:false});
  const faint=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.16,depthTest:false});
  const green=new THREE.MeshBasicMaterial({color:0x36ef84,depthTest:false});
  const red=new THREE.MeshBasicMaterial({color:0xff6347,depthTest:false});
  const point=(deg,ring=0)=>{const a=THREE.MathUtils.degToRad(deg),r=radius+ring*.035;return plane==='pan'?new THREE.Vector3(r*Math.sin(a),0,r*Math.cos(a)):new THREE.Vector3(0,-r*Math.sin(a),r*Math.cos(a));};
  const paths=[];
  function tube(from,to,ring,mat,width){if(Math.abs(to-from)<.001)return null;const pts=[];for(let i=0;i<=64;i++)pts.push(point(from+(to-from)*i/64,ring));const mesh=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),64,width,6,false),mat);mesh.renderOrder=5;group.add(mesh);return mesh;}
  const split=range===540?360:range;
  tube(-range/2,-range/2+split,0,faint,.003);
  if(range>split)tube(-range/2+split,range/2,1,faint,.003);
  const markers=[-range/2,range/2].map((d,i)=>{const mesh=new THREE.Mesh(new THREE.SphereGeometry(.013,12,8),faint);mesh.position.copy(point(d,i&&range>split?1:0));mesh.renderOrder=6;group.add(mesh);return mesh;});
  const arrow=new THREE.Mesh(new THREE.ConeGeometry(.013,.045,12),material);arrow.renderOrder=7;group.add(arrow);
  let last=-1,wasActive=null,lastDirection=1;
  return {update(value,active,marks,err){
    const v=THREE.MathUtils.clamp(value,0,1);material.opacity=active?1:.55;faint.opacity=active?.28:.13;
    markers[0].material=marks[0]?green:faint;markers[1].material=err?red:marks[1]?green:faint;
    if(v===last&&active===wasActive)return;
    if(last>=0&&Math.abs(v-last)>1e-7)lastDirection=Math.sign(v-last);
    last=v;wasActive=active;
    for(const mesh of paths){group.remove(mesh);mesh.geometry.dispose();}paths.length=0;
    const deg=-range/2+v*range,first=Math.min(deg,-range/2+split);
    const p1=tube(-range/2,first,0,material,active?.006:.0035);if(p1)paths.push(p1);
    if(deg>-range/2+split){const p2=tube(-range/2+split,deg,1,material,active?.006:.0035);if(p2)paths.push(p2);}
    const ring=deg>-range/2+split?1:0,dir=point(deg+.3*lastDirection,ring).sub(point(deg,ring)).normalize();arrow.position.copy(point(deg,ring));arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);arrow.visible=true;
  }};
}
const yoke=model.getObjectByName('YOKE'),head=model.getObjectByName('HEAD');
const panGuide=guide(scene,new THREE.Vector3(0,.16,0),.30,540,0x00e5ff,'pan');
const tiltGuide=guide(yoke,new THREE.Vector3(.25,head.position.y,head.position.z),.29,270,0xffca28,'tilt');
const overlay=stage.querySelector('#mh-3d-overlay');
function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(w>0&&h>0){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}}
const observer=new ResizeObserver(resize);observer.observe(stage);
function update(){const p=ratio('pan'),t=ratio('tilt'),active=m.powerOn&&!['ready','error','off'].includes(m.phase);
const ap=m.actualRatio('pan'),at=m.actualRatio('tilt');
panGuide.update(ap,active&&(m.phase.startsWith('pan_')||m.phase==='home'),[m.cal.panStart,m.cal.panEnd],m.cal.panEndError);
tiltGuide.update(at,active&&(m.phase.startsWith('tilt_')||m.phase==='home'),[m.cal.tiltStart,m.cal.tiltEnd],m.cal.tiltEndError);
pose(model,ap,at);ghost.visible=(m.powerOn&&m.errorMode)||m.resolutionMode;
if(m.resolutionMode){pose(ghost,m.axis==='pan'?ratio('pan','8bit'):p,m.axis==='tilt'?ratio('tilt','8bit'):t);}else pose(ghost,p,t);
const a=m.axis,range=m[a+'Range'],d=(ratio(a,'16bit')-ratio(a,'8bit'))*range;
overlay.textContent='PAN '+((ap-.5)*540).toFixed(3)+'° ／ TILT '+((at-.5)*270).toFixed(3)+'°'+(m.resolutionMode?' ｜ '+a.toUpperCase()+' 8/16bit理論差 '+Math.abs(d).toFixed(5)+'°（半透明：8bit）':m.powerOn&&m.errorMode?' ｜ 半透明：指令位置':!m.powerOn?' ｜ POWER OFF・機械位置保持':'');
orbit.update();renderer.render(scene,camera);}
function dispose(){observer.disconnect();orbit.dispose();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){for(const mat of (Array.isArray(o.material)?o.material:[o.material]))mat.dispose();}});env.dispose();renderer.dispose();canvas.remove();}
return {update,resize,dispose};
}