/* Review integration: existing Top module owns DMX and calibration; GLB owns geometry. */
(() => {
const m=Module_MovingHead, old={html:m.getHTML,init:m.init,destroy:m.destroy,draw:m.drawCanvas,bind:m.bindEvents};
const clamp=(n,max=255)=>Math.max(0,Math.min(max,Math.round(n)));
const axisValue=(a)=>m[a+'Value'];
const axisFine=(a)=>m[a+'FineValue'];
const ratio=(a,bits=m.mode)=>bits==='16bit'?(axisValue(a)*256+axisFine(a))/65535:axisValue(a)/255;
m.axis='pan'; m.panFineValue=0; m.tiltFineValue=0;
m.getHTML=function(){return old.html.call(this)
.replace('Moving Head Calibration Test v1.2','Moving Head')
.replace('Calibration / Error / 16bit精度比較 / PAN540°回転','PAN 540° / TILT 270° / キャリブレーション')
.replace('<div class="mh-resolution-faders">','<div id="mh-axis-selector" style="display:none;gap:6px"><button class="mh-btn" id="mh-axis-pan">PAN</button><button class="mh-btn" id="mh-axis-tilt">TILT</button></div><div class="mh-resolution-faders">')
.replace('<canvas id="movinghead-canvas"></canvas>','<canvas id="movinghead-canvas"></canvas><div id="mh-3d-stage" style="display:none;position:relative;flex:1;min-height:0;width:100%;overflow:hidden;background:#151c26"><div id="mh-3d-viewbar" style="position:absolute;z-index:1;top:6px;left:6px;right:6px;display:flex;gap:4px;flex-wrap:wrap"><button class="mh-btn" data-mh-view="catalog">斜め</button><button class="mh-btn" data-mh-view="front">正面</button><button class="mh-btn" data-mh-view="side">側面</button><button class="mh-btn" data-mh-view="rear">背面</button><button class="mh-btn" data-mh-view="top">上</button></div><div id="mh-3d-overlay" style="position:absolute;z-index:1;bottom:6px;left:8px;right:8px;pointer-events:none;color:white;font-size:16px"></div></div><div id="mh-3d-status" role="status">3D読込待機</div>')
.replace('下段のエラー側が指令位置からズレる。','実位置が指令位置からズレる。半透明の目標姿勢と比較する。');};
m.bindEvents=function(){old.bind.call(this);for(const a of ['pan','tilt']){const b=document.getElementById('mh-axis-'+a);if(b)b.onclick=()=>{this.axis=a;this.updateSystem();};}};
m.setMode=function(mode){if(this.resolutionMode)return;this.mode=mode;this.updateSystem();};
m.toggleResolution=function(){this.resolutionMode=!this.resolutionMode;if(this.resolutionMode){this.powerOn=false;this.errorMode=false;this.mode='16bit';this.phase='resolution';this.status='16bit 精度比較中';this.resetCalibrationMarks();}else{this.phase='off';this.status='POWER OFF';}this.updateSystem();};
m.getPanRatio=function(){return ratio('pan');};m.getTiltRatio=function(){return ratio('tilt');};
m.setValueFromPointer=function(e,id){const touch=e.touches?e.touches[0]:e,rect=document.getElementById('mh-'+id+'-track').getBoundingClientRect();if(!rect.height)return;this.setByteForFader(id,clamp((1-(touch.clientY-rect.top)/rect.height)*255));};
m.setByteForFader=function(id,v){const a=id==='pan'||id==='tilt'?id:this.axis;this[a+(id==='rpanfine'?'FineValue':'Value')]=clamp(v);this.updateSystem();};
m.stepValue=function(id,d){const a=id==='pan'||id==='tilt'?id:this.axis,k=a+(id==='rpanfine'?'FineValue':'Value');this.setByteForFader(id,this[k]+d);};
m.updateSystem=function(){
const p=ratio('pan'),t=ratio('tilt'),pa=(p-.5)*540,ta=(t-.5)*270, is16=this.mode==='16bit', a=this.axis;
this.syncTopButtons();
const root=document.querySelector('.movinghead-root');if(root)root.classList.toggle('mh-resolution-mode',is16);
const sw=document.getElementById('mh-axis-selector');if(sw)sw.style.display=is16?'flex':'none';
for(const ax of ['pan','tilt']){const b=document.getElementById('mh-axis-'+ax);if(b){b.classList.toggle('active',a===ax);b.setAttribute('aria-pressed',String(a===ax));}}
const heads=document.querySelectorAll('.mh-resolution-faders .mh-fader-head span:first-child');if(heads[0])heads[0].textContent=a.toUpperCase()+' Coarse';if(heads[1])heads[1].textContent=a.toUpperCase()+' Fine';
for(const ax of ['pan','tilt']){this.text('mh-'+ax+'-dmx-label',ax.toUpperCase()+' DMX');this.text('mh-'+ax+'-angle-label',ax.toUpperCase());this.text('mh-'+ax+'-dmx',is16?axisValue(ax)+' / '+axisFine(ax):axisValue(ax));this.text('mh-'+ax+'-angle',((ratio(ax)-.5)*this[ax+'Range']).toFixed(is16?4:2)+'°');this.updateFader(ax,axisValue(ax)/255);this.text('mh-'+ax+'-percent',Math.round(axisValue(ax)/255*100)+'%');for(const side of ['start','end']){const k=ax+side[0].toUpperCase()+side.slice(1);this.updateIndicator(ax,side,this.cal[k],side==='end'&&this.cal[ax+'EndError']);this.updateLED(ax+'-'+side,this.cal[k],side==='end'&&this.cal[ax+'EndError']);}}
this.updateFader('rpan',axisValue(a)/255);this.updateFader('rpanfine',axisFine(a)/255);this.text('mh-rpan-percent',axisValue(a));this.text('mh-rpanfine-percent',axisFine(a));
this.text('mh-power-state',this.powerOn?'ON':'OFF');this.text('mh-status-state',this.status);this.text('mh-phase-state',this.phase.toUpperCase());this.updateErrorStopLines();
const card=document.querySelector('#panel-movinghead .common-teacher-card');
const lesson=this.resolutionMode?{pose:'T03',text:'Coarseは大きな段、Fineは段の間。PANとTILTを切り替えても両方の値は残るよ。'}:this.phase==='error'?{pose:'T01',text:'端を検出できなかったね。半透明の指令位置と実際の位置を比べよう。'}:this.phase==='ready'?{pose:'T10',text:'READYになったね。PANとTILTを動かしてみよう。'}:this.powerOn?{pose:'T05',text:'起動時の基準位置検出に注目しよう。検出方法は機種によって異なるよ。'}:{pose:'T12',text:'POWERを入れて、キャリブレーションから始めよう。'};
if(typeof TeacherController!=='undefined')TeacherController.show(card,lesson);
if(this._threeView){this._threeView.update();}else{this.updateCanvasMode();old.draw.call(this,p,t,pa,ta);}
};
let generation=0;
m.init=function(){if(this._threeView){this._threeView.dispose();this._threeView=null;}old.init.call(this);const ticket=++generation;const stage=document.getElementById('mh-3d-stage');if(!stage)return;import('./Module_MovingHead_3d_view.mjs?v=20261201-fix2').then(async mod=>{if(ticket!==generation||!stage.isConnected)return;const v=await mod.mountMovingHead(stage,this,ratio);if(ticket!==generation||!stage.isConnected){v.dispose();return;}this._threeView=v;this.canvas.style.display='none';stage.style.display='block';v.resize();this.text('mh-3d-status','3Dモデル読込完了');this.updateSystem();}).catch(e=>{if(ticket===generation){this.text('mh-3d-status','3D読込失敗：'+(e?.message||String(e)));console.error(e);}});};
m.destroy=function(){generation++;if(this._threeView){this._threeView.dispose();this._threeView=null;}if(this.canvas)this.canvas.style.display='';old.destroy.call(this);};
})();