/* Review integration: existing Top module owns DMX and calibration; GLB owns geometry. */
(() => {
const m=Module_MovingHead, old={html:m.getHTML,init:m.init,destroy:m.destroy,bind:m.bindEvents};
const clamp=(n,max=255)=>Math.max(0,Math.min(max,Math.round(n)));
const axisValue=(a)=>m[a+'Value'];
const axisFine=(a)=>m[a+'FineValue'];
const ratio=(a,bits=m.mode)=>bits==='16bit'?(axisValue(a)*256+axisFine(a))/65535:axisValue(a)/255;
const calibrating=()=>m.powerOn&&['pan_start','pan_end','tilt_start','tilt_end','home'].includes(m.phase);
// Command bytes and physical motor position are independent.
m.motorPosition={pan:.5,tilt:.5};
m.actualRatio=function(a){return this.resolutionMode?ratio(a):this.motorPosition[a];};
m.syncMotorPosition=function(){
  if(!this.powerOn||this.resolutionMode)return;
  for(const a of ['pan','tilt']){
    if(calibrating())this.motorPosition[a]=this.calPosition[a];
    else if(this.phase==='ready'||this.phase==='error'){
      const offset=this.phase==='error'&&this.errorMode?(a==='pan'?.16:.22):0;
      this.motorPosition[a]=Math.max(0,Math.min(1,ratio(a)-offset));
    }
  }
};
const originalStart=m.startCalibration;
m.startCalibration=function(){const from={...this.motorPosition};originalStart.call(this);this.calPosition={...from};this.calStartPosition=from;};
m.togglePower=function(){
  if(this.resolutionMode){this.resolutionMode=false;this.powerOn=false;}
  this.powerOn=!this.powerOn;
  if(this.powerOn)this.startCalibration();
  else{this.phase='off';this.status='POWER OFF';this.resetCalibrationMarks();}
  this.updateSystem();
};
m.toggleError=function(){
  if(this.resolutionMode){this.resolutionMode=false;this.phase='off';this.status='POWER OFF';}
  this.errorMode=!this.errorMode;
  if(this.powerOn)this.startCalibration();
  this.updateSystem();
};
m.axis='pan'; m.panFineValue=0; m.tiltFineValue=0;
m.getHTML=function(){return old.html.call(this)
.replace('Moving Head Calibration Test v1.2','Moving Head')
.replace('Calibration / Error / 16bit精度比較 / PAN540°回転','PAN 540° / TILT 270° / キャリブレーション')
.replace('<div class="mh-resolution-faders">','<div id="mh-axis-selector"><button class="mh-btn" id="mh-axis-pan">PAN</button><button class="mh-btn" id="mh-axis-tilt">TILT</button></div><div class="mh-resolution-faders">')

.replace('下段のエラー側が指令位置からズレる。','実位置が指令位置からズレる。半透明の目標姿勢と比較する。');};
m.bindEvents=function(){old.bind.call(this);for(const a of ['pan','tilt']){const b=document.getElementById('mh-axis-'+a);if(b)b.onclick=()=>{this.axis=a;this.updateSystem();};}};
m.setMode=function(mode){if(calibrating()||this.resolutionMode)return;this.mode=mode;this.updateSystem();};
m.toggleResolution=function(){if(calibrating())return;this.resolutionMode=!this.resolutionMode;if(this.resolutionMode){this.powerOn=false;this.errorMode=false;this.mode='16bit';this.phase='resolution';this.status='16bit 精度比較中';this.resetCalibrationMarks();}else{this.phase='off';this.status='POWER OFF';}this.updateSystem();};
m.getPanRatio=function(){return ratio('pan');};m.getTiltRatio=function(){return ratio('tilt');};
m.setValueFromPointer=function(e,id){const touch=e.touches?e.touches[0]:e,rect=document.getElementById('mh-'+id+'-track').getBoundingClientRect();if(!rect.height)return;this.setByteForFader(id,clamp((1-(touch.clientY-rect.top)/rect.height)*255));};
m.setByteForFader=function(id,v){if(calibrating())return;const a=id==='pan'||id==='tilt'?id:this.axis;this[a+(id==='rpanfine'?'FineValue':'Value')]=clamp(v);this.updateSystem();};
m.stepValue=function(id,d){const a=id==='pan'||id==='tilt'?id:this.axis,k=a+(id==='rpanfine'?'FineValue':'Value');this.setByteForFader(id,this[k]+d);};
m.updateSystem=function(){
this.syncMotorPosition();
const p=ratio('pan'),t=ratio('tilt'),pa=(p-.5)*540,ta=(t-.5)*270, demo=calibrating(), is16=this.mode==='16bit'&&!demo, a=this.axis;
this.syncTopButtons();
for(const id of ['mh-mode-8','mh-mode-16','mh-resolution-btn']){const el=document.getElementById(id);if(el)el.disabled=demo;}
const root=document.querySelector('.movinghead-root');if(root){root.classList.toggle('mh-resolution-mode',is16);root.classList.toggle('mh-calibrating',demo);for(const el of root.querySelectorAll('.mh-step-btn'))el.disabled=demo;}
const sw=document.getElementById('mh-axis-selector');if(sw)sw.style.display=is16?'flex':'none';
for(const ax of ['pan','tilt']){const b=document.getElementById('mh-axis-'+ax);if(b){b.classList.toggle('active',a===ax);b.setAttribute('aria-pressed',String(a===ax));}}
const heads=document.querySelectorAll('.mh-resolution-faders .mh-fader-head span:first-child');if(heads[0])heads[0].textContent='Coarse';if(heads[1])heads[1].textContent='Fine';
for(const ax of ['pan','tilt']){this.text('mh-'+ax+'-dmx-label',demo?'機械位置':'DMX');this.text('mh-'+ax+'-angle-label',ax.toUpperCase());this.text('mh-'+ax+'-dmx',demo?Math.round(this.actualRatio(ax)*100)+'%':is16?axisValue(ax)+' / '+axisFine(ax):axisValue(ax));this.text('mh-'+ax+'-angle',((this.actualRatio(ax)-.5)*this[ax+'Range']).toFixed(is16?4:2)+'°');this.updateFader(ax,demo?this.actualRatio(ax):axisValue(ax)/255);this.text('mh-'+ax+'-percent',Math.round((demo?this.actualRatio(ax):axisValue(ax)/255)*100)+'%');for(const side of ['start','end']){const k=ax+side[0].toUpperCase()+side.slice(1);this.updateIndicator(ax,side,this.cal[k],side==='end'&&this.cal[ax+'EndError']);this.updateLED(ax+'-'+side,this.cal[k],side==='end'&&this.cal[ax+'EndError']);}}
this.updateFader('rpan',axisValue(a)/255);this.updateFader('rpanfine',axisFine(a)/255);this.text('mh-rpan-percent',axisValue(a));this.text('mh-rpanfine-percent',axisFine(a));
this.text('mh-power-state',this.resolutionMode?'DEMO':this.powerOn?'ON':'OFF');this.text('mh-status-state',this.status);this.text('mh-phase-state',this.phase.toUpperCase());this.updateErrorStopLines();
const card=document.querySelector('#panel-movinghead .common-teacher-card');
const phaseText={pan_start:'PANのSTARTを探しているよ。水色の矢印とフェーダーを見よう。',pan_end:'PANが反対端へ回るよ。全範囲は540°、一周半だね。',tilt_start:'今度はTILTのSTART。黄色の矢印とヘッドの回転を見よう。',tilt_end:'TILTの反対端を探すよ。全範囲は270°。',home:'両軸を中央へ戻してから、指令位置へ移るよ。'};
const lesson=demo?{pose:'T05',text:phaseText[this.phase]+' フェーダーは機械位置の表示で、DMX値は変えていないよ。'}:this.resolutionMode?{pose:'T03',text:'これは精度比較専用の仮想動作だよ。Coarseは大きな段、Fineは段の間。PANとTILTを切り替えても両方の値は残るよ。'}:this.phase==='error'?{pose:'T01',text:'端を検出できなかったね。半透明の指令位置と実際の位置を比べよう。'}:this.phase==='ready'?{pose:'T10',text:'READYになったね。PANとTILTを動かしてみよう。'}:this.powerOn?{pose:'T05',text:'起動時の基準位置検出に注目しよう。検出方法は機種によって異なるよ。'}:{pose:'T12',text:'電源OFFでも卓のDMX値は変えられるけれど、灯具は動かないよ。POWERを入れてキャリブレーションを見よう。'};
if(typeof TeacherController!=='undefined')TeacherController.show(card,lesson);
if(this._threeView)this._threeView.update();
};
let generation=0;
m.resizeCanvas=function(){this._threeView?.resize();};
m.init=function(){
  this.destroy();
  const ticket=++generation,stage=document.getElementById('mh-3d-stage');
  if(!stage)return;
  const loading=stage.querySelector('#mh-3d-loading'),bar=stage.querySelector('#mh-3d-viewbar');
  loading.style.display='grid';loading.textContent='3Dモデル読み込み中…';bar.style.display='none';
  stage.setAttribute('aria-busy','true');
  this.text('mh-3d-status','3Dモデル読み込み中…');
  this.bindEvents();this.updateSystem();this.loop(performance.now());
  import('./Module_MovingHead_3d_view.mjs?v=20261201-motor10').then(async mod=>{
    if(ticket!==generation||!stage.isConnected)return;
    const v=await mod.mountMovingHead(stage,this,ratio);
    if(ticket!==generation||!stage.isConnected){v.dispose();return;}
    this._threeView=v;
    v.resize();v.update();
    loading.style.display='none';bar.style.display='flex';stage.setAttribute('aria-busy','false');
    this.text('mh-3d-status','3Dモデル読込完了');
  }).catch(e=>{
    if(ticket!==generation||!stage.isConnected)return;
    if(this._threeView){this._threeView.dispose();this._threeView=null;}
    loading.style.display='grid';loading.textContent='3Dモデル読み込み失敗：'+(e?.message||String(e));
    bar.style.display='none';stage.setAttribute('aria-busy','false');
    this.text('mh-3d-status','3D読込失敗');console.error(e);
  });
};
m.destroy=function(){
  generation++;
  if(this._threeView){this._threeView.dispose();this._threeView=null;}
  this.dragging=null;old.destroy.call(this);
};
})();