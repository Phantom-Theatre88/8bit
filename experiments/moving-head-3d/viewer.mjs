import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {makeState,angles,angle,setByte,advance,ranges} from './control.mjs';
const $=s=>document.getElementById(s),state=makeState();
const scene=new THREE.Scene();scene.background=new THREE.Color('#151c26');
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.4;$('stage').appendChild(renderer.domElement);
const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.04).texture;room.dispose();pmrem.dispose();
const camera=new THREE.PerspectiveCamera(34,1,.01,30);camera.position.set(1.1,.94,1.55);const orbit=new OrbitControls(camera,renderer.domElement);orbit.target.set(0,.36,0);orbit.minDistance=.4;orbit.maxDistance=4;orbit.enableDamping=true;
const light=new THREE.DirectionalLight(0xe4efff,4);light.position.set(.8,1.8,1.2);light.castShadow=true;light.shadow.mapSize.set(2048,2048);light.shadow.camera.left=-1;light.shadow.camera.right=1;light.shadow.camera.top=1;light.shadow.camera.bottom=-1;light.shadow.camera.near=.1;light.shadow.camera.far=5;light.shadow.bias=-.00015;scene.add(light);scene.add(new THREE.HemisphereLight(0xd1e7ff,0x485062,1.2));
const floor=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshStandardMaterial({color:0x283340,roughness:.72}));floor.rotation.x=-Math.PI/2;floor.position.y=-.009;floor.receiveShadow=true;scene.add(floor);
let model,yoke,head,sweeping=false,start=0,last=0,actual={pan:0,tilt:0};
new GLTFLoader().load('./model/aster-p400.glb',g=>{model=g.scene;yoke=model.getObjectByName('YOKE');head=model.getObjectByName('HEAD');if(!yoke||!head)throw new Error('Missing required rigid nodes');model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(model);$('status').textContent='モデル読込完了 · 独立実験版';},undefined,e=>{$('status').textContent='モデルを読み込めません。HTTPサーバーで開いてください。';console.error(e);});
function sync(){for(const a of ['pan','tilt'])$(a).setAttribute('aria-pressed',state.axis===a);for(const b of [8,16])$('b'+b).setAttribute('aria-pressed',state.bits===b);for(const [k,n] of [['coarse','cn'],['fine','fn']]){$(k).value=$(n).value=state[state.axis][k];$(k).disabled=$(n).disabled=k==='fine'&&state.bits===8;}}
for(const a of ['pan','tilt'])$(a).onclick=()=>{state.axis=a;sync();};for(const b of [8,16])$('b'+b).onclick=()=>{state.bits=b;sync();};
for(const [k,n] of [['coarse','cn'],['fine','fn']])for(const id of [k,n])$(id).oninput=()=>{setByte(state,k,$(id).value);sweeping=false;$('sweep').textContent='全域・同時動作';sync();};
$('sweep').onclick=()=>{sweeping=!sweeping;start=performance.now();$('sweep').textContent=sweeping?'動作を停止':'全域・同時動作';};
$('reset').onclick=()=>{sweeping=false;state.pan={coarse:128,fine:0};state.tilt={coarse:128,fine:0};$('sweep').textContent='全域・同時動作';sync();};
const views={catalog:[1.1,.94,1.55],front:[0,.36,1.9],rear:[0,.36,-1.9],top:[0,2.1,.001]};document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{camera.position.set(...views[b.dataset.view]);orbit.target.set(0,.36,0);orbit.update();});
new ResizeObserver(()=>{const r=$('stage').getBoundingClientRect();renderer.setSize(r.width,r.height);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();}).observe($('stage'));
function frame(now){const dt=(now-last)/1000;last=now;let target=angles(state);if(sweeping){const t=(now-start)/1000;target={pan:270*Math.sin(t*Math.PI/12),tilt:135*Math.sin(t*Math.PI/8)};}for(const a of ['pan','tilt'])actual[a]=$('motor').checked?advance(actual[a],target[a],dt,a==='pan'?90:70):target[a];if(yoke){yoke.rotation.y=THREE.MathUtils.degToRad(actual.pan);head.rotation.x=THREE.MathUtils.degToRad(actual.tilt);}
$('readouts').innerHTML=['pan','tilt'].map(a=>`<div class="readout">${a.toUpperCase()} · DMX ${state[a].coarse} / ${state[a].fine}<b>${actual[a].toFixed(4)}°</b><small>指令 ${target[a].toFixed(4)}°</small></div>`).join('');const a=state.axis,v=state[a];$('compare').textContent=`${a.toUpperCase()} 同じCoarseの理論差：${Math.abs(angle(v.coarse,v.fine,16,a)-angle(v.coarse,0,8,a)).toFixed(5)}°｜1刻み：8bit ${(ranges[a]/255).toFixed(5)}° / 16bit ${(ranges[a]/65535).toFixed(5)}°`;
orbit.update();renderer.render(scene,camera);requestAnimationFrame(frame);}sync();requestAnimationFrame(frame);
