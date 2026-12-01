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
function arc(radius,y,color){const pts=[];for(let i=0;i<=48;i++){const a=(-.8+i/48*1.6)*Math.PI;pts.push(new THREE.Vector3(radius*Math.cos(a),y,radius*Math.sin(a)));}const g=new THREE.Group();g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color})));const end=pts[48],dir=end.clone().sub(pts[47]).normalize();g.add(new THREE.ArrowHelper(dir,end,.07,color,.04,.025));return g;}
const panArc=arc(.28,.16,0x00e5ff);scene.add(panArc);
const tiltArc=arc(.29,0,0xffca28);tiltArc.rotation.z=Math.PI/2;tiltArc.position.set(.25,.51,0);model.getObjectByName('YOKE').add(tiltArc); // YOKE origin is not necessarily world origin; correct below
tiltArc.position.set(.25,.365,0);
const overlay=stage.querySelector('#mh-3d-overlay');
function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(w>0&&h>0){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}}
const observer=new ResizeObserver(resize);observer.observe(stage);
function update(){const p=ratio('pan'),t=ratio('tilt'),active=m.powerOn&&!['ready','error','off'].includes(m.phase);
let ap=active?m.calPosition.pan:p,at=active?m.calPosition.tilt:t;
if(m.errorMode&&!active){ap=Math.max(0,ap-.16);at=Math.max(0,at-.22);}
pose(model,ap,at);ghost.visible=m.errorMode||m.resolutionMode;
if(m.resolutionMode){pose(ghost,m.axis==='pan'?ratio('pan','8bit'):p,m.axis==='tilt'?ratio('tilt','8bit'):t);}else pose(ghost,p,t);
const a=m.axis,range=m[a+'Range'],d=(ratio(a,'16bit')-ratio(a,'8bit'))*range;
overlay.textContent='PAN '+((ap-.5)*540).toFixed(3)+'° ／ TILT '+((at-.5)*270).toFixed(3)+'°'+(m.resolutionMode?' ｜ '+a.toUpperCase()+' 8/16bit理論差 '+Math.abs(d).toFixed(5)+'°（半透明：8bit）':m.errorMode?' ｜ 半透明：指令位置':'');
orbit.update();renderer.render(scene,camera);}
function dispose(){observer.disconnect();orbit.dispose();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){for(const mat of (Array.isArray(o.material)?o.material:[o.material]))mat.dispose();}});env.dispose();renderer.dispose();canvas.remove();}
return {update,resize,dispose};
}