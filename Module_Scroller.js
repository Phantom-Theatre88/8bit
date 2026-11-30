const Module_Scroller = (() => {
  const S = {
    dmx: 128,
    filmDmx: 128, // 実機位置を指令値と分離する教材モデル
    power: false,
    calibrating: false,
    ready: false,
    phase: 'POWER OFF',
    calStep: 0,
    calPos: 'normal',
    dragging: false,
    animTimer: null,
    detectedStart: false,
    detectedEnd: false,
    sensorFrame: null,
    sensorHits: {}
  };

  const COLORS24 = [
    '#ed4a44','#f06b35','#f58d32','#f0b73c','#d9cf35','#a7c93b',
    '#65bd4b','#39ad72','#2aa99d','#2d9ebc','#3889cf','#4772cb',
    '#5b60c7','#7652bf','#934cb3','#ad4fa2','#c15491','#cf5b7d',
    '#d86c69','#d47d55','#be8d48','#9f9b49','#7ea25a','#5aa16e'
  ];

  const SEGMENT_RATIO = 0.34;

  const css = `
    #main-tab-scroller{background:#1e1a17;border:2px solid #3a322d;color:#8b7d72}
    #main-tab-scroller.active{background:#161616;color:#fff;border-color:#ffb300;border-bottom-color:#161616;box-shadow:0 -4px 12px rgba(255,179,0,.38),inset 0 1px 3px rgba(255,179,0,.28);text-shadow:0 0 7px rgba(255,179,0,.7)}
    #panel-scroller{height:100%}
    .master-console-container.scroller-active{gap:8px}
    .master-console-container.scroller-active .console-main-screen{aspect-ratio:1200/650;flex-shrink:0}
    .master-console-container.scroller-active .console-help-display{flex:0 0 94px;min-height:78px;padding:9px 18px}
    .master-console-container.scroller-active .help-text-content{font-size:12.5px;line-height:1.48}
    .scr-root{width:100%;height:100%;display:grid;grid-template-columns:185px minmax(0,1fr);grid-template-rows:minmax(0,1fr) 150px;gap:9px;background:#0a0f14;border:2px solid #263643;border-radius:14px;padding:10px;overflow:hidden;color:#e9f4fb}
    .scr-panel{background:linear-gradient(180deg,#071018,#03070b);border:2px solid #21445c;border-radius:10px;box-shadow:inset 0 0 18px rgba(0,0,0,.72);overflow:hidden}
    .scr-left{grid-row:1/3;padding:10px 8px;display:flex;flex-direction:column;align-items:center;gap:7px}
    .scr-left-title{width:100%;padding:7px 4px;text-align:center;background:#07346c;color:#fff;font-weight:900;font-size:13px;letter-spacing:.04em;border-radius:5px}
    .scr-big-value{font-family:'Roboto Mono',monospace;font-size:32px;font-weight:900;color:#ffd54f;line-height:1;margin-top:4px}.scr-big-value small{font-size:15px;color:#bac3ca}
    .scr-percent{font:900 16px 'Roboto Mono',monospace;color:#00d9ff}
    .scr-fader-row{flex:1;min-height:0;width:100%;display:grid;grid-template-columns:34px 52px;justify-content:center;gap:6px;align-items:center}
    .scr-scale{height:300px;display:flex;flex-direction:column;justify-content:space-between;text-align:right;color:#b8c2cb;font:800 11px 'Roboto Mono',monospace}
    .scr-trackbox{position:relative;width:46px;height:300px;touch-action:none;cursor:ns-resize}
    .scr-track{position:absolute;left:20px;top:0;width:5px;height:100%;background:#020202;border:1px solid #2a2a2a;border-radius:3px}
    .scr-fill{position:absolute;left:20px;bottom:0;width:5px;background:#0d5acb;box-shadow:0 0 9px rgba(40,120,255,.45)}
    .scr-knob{position:absolute;left:1px;width:43px;height:50px;background:linear-gradient(#ededed,#9c9c9c);border:3px solid #444;border-radius:4px;box-shadow:0 5px 10px #000b;display:flex;align-items:center;z-index:3}.scr-knob:after{content:'';width:100%;height:3px;background:#ff3d00}
    .scr-step-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:112px}.scr-step{height:30px;background:#23272b;border:2px solid #41474d;color:#eee;border-radius:6px;font-weight:900}
    .scr-readouts{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:6px}.scr-read{background:#05080a;border:1px solid #2d5268;border-radius:6px;padding:5px;text-align:center}.scr-read span{display:block;color:#8fa4b2;font-size:9px}.scr-read b{font:900 15px 'Roboto Mono',monospace;color:#eaf8ff}
    .scr-power{width:100%;height:34px;border:2px solid #4c5258;background:#1d2226;color:#ddd;border-radius:7px;font-weight:900}.scr-power.on{border-color:#00e676;color:#b8ffd3;box-shadow:0 0 10px rgba(0,230,118,.3)}
    .scr-main{grid-column:2;display:grid;grid-template-rows:1fr 1fr;gap:8px;min-height:0}
    .scr-deck{position:relative;padding:9px 12px;display:grid;grid-template-columns:145px minmax(0,1fr);gap:10px;align-items:stretch}.scr-deck.red{border-color:#763232}.scr-deck.green{border-color:#376c3a}
    .scr-meta h3{margin:0 0 7px;font-size:16px}.scr-deck.red h3{color:#ff7676}.scr-deck.green h3{color:#8ce884}.scr-meta p{margin:3px 0;color:#d5dee5;font-size:11px;line-height:1.35}.scr-meta strong{color:#fff}
    .scr-stage{position:relative;min-width:0;display:grid;grid-template-rows:1fr 22px;gap:4px}
    .scr-window{position:relative;overflow:hidden;border:5px solid #424951;border-radius:7px;background:#171b1f;box-shadow:inset 0 0 16px #000,0 3px 10px #0007}
    .scr-axis{position:absolute;left:50%;top:0;bottom:0;border-left:2px dashed #ffd400;z-index:8;pointer-events:none}.scr-axis-label{position:absolute;left:50%;top:2px;transform:translateX(-50%);z-index:9;color:#ffd400;font-size:10px;font-weight:900;white-space:nowrap;background:#111a;padding:2px 5px;border-radius:4px}
    .scr-film{position:absolute;top:0;height:100%;display:flex;align-items:stretch;will-change:transform;transition:transform .10s linear}
    .scr-film.cal-move{transition:transform .55s ease-in-out}
    .scr-seg{height:100%;flex:0 0 auto;border-right:1px solid rgba(0,0,0,.42);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:15px;text-shadow:0 1px 2px #000;position:relative;color:white}
    .scr-ref{background:linear-gradient(90deg,rgba(255,255,255,.94),rgba(225,239,246,.78));color:#111;text-shadow:none}.scr-seal{position:absolute;left:50%;top:11%;bottom:11%;width:25%;transform:translateX(-50%);background:#151515;border:1px solid #555;box-shadow:0 0 0 2px rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;color:#ff5757;font:900 9px 'Roboto Mono',monospace;writing-mode:vertical-rl}.scr-ref-label{position:absolute;left:4px;bottom:4px;font-size:8px;color:#333}
    .scr-sensor{position:absolute;left:50%;bottom:-5px;transform:translate(-50%,100%);z-index:12;text-align:center;color:#44eaff;font-size:9px;font-weight:900}.scr-sensor:before{content:'';display:block;margin:auto;width:22px;height:10px;border:2px solid #29dfff;border-radius:4px;background:#09202a;box-shadow:0 0 8px rgba(41,223,255,.45)}.scr-sensor.detect:before{background:#ffca28;border-color:#fff176;box-shadow:0 0 15px #ffca28}.scr-sensor.detect{color:#ffe86a}
    .scr-direction{display:flex;justify-content:space-between;align-items:center;color:#9db0bc;font-size:10px}.scr-direction b{color:#eafaff;font:800 10px 'Roboto Mono',monospace}.scr-direction span{letter-spacing:.14em}
    .scr-bottom{grid-column:2;padding:9px 11px;display:grid;grid-template-columns:1.35fr .8fr;gap:10px}.scr-cal{min-width:0}.scr-cal h3{margin:0 0 4px;color:#24dfff;font-size:15px}.scr-cal p{margin:0 0 7px;color:#dbe7ed;font-size:10.5px}.scr-steps{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}.scr-stepcard{min-width:0;background:#071018;border:1px solid #28536a;border-radius:6px;padding:5px;text-align:center;font-size:8.5px;color:#c9d7df;line-height:1.25}.scr-stepcard b{display:block;color:#fff;font-size:10px;margin-bottom:3px}.scr-stepcard.active{border-color:#ffd54f;box-shadow:0 0 10px rgba(255,213,79,.28)}.scr-stepcard.done{border-color:#00e676;color:#baffd2}
    .scr-sense-note{border-left:1px solid #2b4656;padding-left:10px;font-size:10px;line-height:1.45;color:#d2e0e6}.scr-sense-note h3{margin:0 0 5px;color:#ffd54f;font-size:14px}.scr-legend{display:flex;gap:7px;align-items:center;margin:5px 0}.scr-demo-transparent,.scr-demo-seal{width:34px;height:13px;border:1px solid #94a7b3}.scr-demo-transparent{background:#eaf7fc}.scr-demo-seal{background:#111}.scr-status{margin-top:5px;padding:5px 7px;border-radius:5px;background:#05090c;border:1px solid #345361;color:#a7bed0}.scr-status.ready{border-color:#00e676;color:#adffd0}.scr-status.run{border-color:#ffd54f;color:#ffe99a}
    @media(max-width:1050px){.scr-root{grid-template-columns:160px 1fr}.scr-deck{grid-template-columns:120px 1fr}.scr-steps{grid-template-columns:repeat(3,1fr)}}
    .scr-mechanism{position:relative;display:grid;grid-template-columns:52px minmax(0,1fr) 52px;gap:3px;min-height:0;padding:5px;background:linear-gradient(#35424c,#171f27);border:1px solid #687986;border-radius:6px;box-shadow:inset 0 0 0 2px #202a32}.scr-housing-top{position:absolute;inset:1px 5px auto;height:3px;background:#81919b;pointer-events:none}.scr-roller{position:relative;min-width:0;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}.scr-roller svg{width:100%;height:100%;min-height:0;flex:1}.scr-roller span{font-size:14px;color:#e7f1f6;line-height:1.1;white-space:nowrap}.scr-mechanism .scr-window{border:2px solid #53616a;min-height:0}.scr-aperture{position:absolute;inset:3px 32%;border:2px solid #e3e9edaa;border-radius:50%;box-shadow:0 0 0 1000px #0a11152e;pointer-events:none;z-index:5}.scr-stage{min-height:0}.scr-mechanism .scr-sensor{bottom:3px;transform:translateX(-50%);background:#111c24;padding:2px 4px;border-radius:4px}.scr-mechanism .scr-sensor:before{display:inline-block;vertical-align:middle;margin-right:4px;width:12px;height:8px}.scr-mechanism .scr-axis-label{top:4px}.scr-mechanism .scr-seg{font-size:16px}
    /* Transparent edge lane, separate from the illuminated aperture. */
    #panel-scroller .scr-mechanism .scr-film{box-sizing:border-box;border-bottom:0}
    #panel-scroller .scr-mechanism .scr-seg{isolation:isolate}
    #panel-scroller .scr-mechanism .scr-seg::after{content:"";position:absolute;left:0;right:0;bottom:0;height:24%;background:repeating-linear-gradient(135deg,#e5eff3 0 5px,#c5d8df 5px 10px);border-top:1px solid #fff;z-index:1}
    #panel-scroller .scr-mechanism .scr-ref{background:repeating-linear-gradient(135deg,#edf5f8 0 8px,#d1e2e8 8px 16px)}
    #panel-scroller .scr-mechanism .scr-ref-label{bottom:auto;top:26%;left:50%;transform:translateX(-50%);font-size:14px;white-space:nowrap;color:#25353d}
    #panel-scroller .scr-mechanism .scr-seal{top:76%;bottom:0;left:50%;width:34%;height:auto;z-index:3;writing-mode:horizontal-tb;font-size:12px;color:#fff;background:#101316;box-shadow:none;border:1px solid #56616a}
    #panel-scroller .scr-mechanism .scr-aperture{inset:5px 32% 27%;box-shadow:none}
    #panel-scroller .scr-sensor-line{position:absolute;bottom:12%;left:0;right:0;border-top:1px dashed #557984;pointer-events:none;z-index:4}
    #panel-scroller .scr-mechanism .scr-sensor{position:absolute;left:50%;bottom:0;transform:translateX(-50%);z-index:12;padding:0;background:none;color:#76e7ff;white-space:nowrap;font-size:14px;pointer-events:none}
    #panel-scroller .scr-mechanism .scr-sensor::before{display:none}
    #panel-scroller .scr-sensor-beam{position:absolute;left:50%;bottom:100%;width:10px;height:14px;transform:translateX(-50%);border:2px solid #72e8ff;background:#133e49;border-radius:2px}
    #panel-scroller .scr-sensor.detect .scr-sensor-beam{background:#ffcc59;border-color:#fff0ac}
    #panel-scroller .scr-sensor.detect{color:#ffdf80}
    #panel-scroller .scr-sensor-label{display:block;background:#111c24e8;padding:1px 4px;border-radius:3px}
    #panel-scroller .scr-mechanism .scr-axis{bottom:24%}
  `;

  function insertStyle(){
    if(document.getElementById('scroller-style')) return;
    const el=document.createElement('style'); el.id='scroller-style'; el.textContent=css; document.head.appendChild(el);
  }

  function buildFilm(id,count){
    const colors=count===2?['#d74444','#275ec7']:COLORS24;
    return `<div class="scr-film" id="scr-film-${id}">
      <div class="scr-seg scr-ref" data-kind="start"><span class="scr-ref-label">#00 / CLEAR</span><div class="scr-seal" aria-label="START 遮断シール">START</div></div>
      ${colors.map((c,i)=>`<div class="scr-seg" style="background:${c}">${count===2?(i===0?'色 A':'色 B'):(i+1)}</div>`).join('')}
      <div class="scr-seg scr-ref" data-kind="end"><span class="scr-ref-label">#00 / CLEAR</span><div class="scr-seal" aria-label="END 遮断シール">END</div></div>
    </div>`;
  }

  // Front cutaway, inspired by Coloram II drive/spring roller arrangement.
  // Roll diameter is a schematic indication of stored film, not measured dimensions.
  function roller(id,side){
    const drive=side==='left';
    return `<div class="scr-roller ${side}" aria-label="${drive?'駆動ローラー':'スプリングローラー'}"><svg viewBox="0 0 60 120" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="scr-metal-${id}-${side}"><stop stop-color="#384550"/><stop offset=".45" stop-color="#c1cbd2"/><stop offset="1" stop-color="#46535e"/></linearGradient></defs><rect x="3" y="3" width="54" height="114" rx="5" fill="#151d24" stroke="#657581"/><rect x="26" y="8" width="8" height="102" fill="#b8c3cb"/><rect id="scr-roll-${id}-${side}" x="12" y="16" width="36" height="80" rx="5" fill="url(#scr-metal-${id}-${side})" stroke="#95a5b0"/><g id="scr-roll-lines-${id}-${side}" stroke="#263746" opacity=".7"><path d="M22 20V92 M30 20V92 M38 20V92" stroke-width="2"/></g><ellipse cx="30" cy="12" rx="16" ry="5" fill="#8999a4" stroke="#25323c"/><ellipse cx="30" cy="100" rx="16" ry="5" fill="#8999a4" stroke="#25323c"/>${drive?'<rect x="12" y="102" width="36" height="15" rx="3" fill="#344451" stroke="#a2b4be"/><path d="M18 105v9m6-9v9m6-9v9m6-9v9m6-9v9" stroke="#14212a"/>':'<path d="M14 108h4l4-6 5 12 5-12 5 12 5-6h4" fill="none" stroke="#ffcc76" stroke-width="2"/>'}</svg><span>${drive?'駆動':'ばね'}</span></div>`;
  }
  function deck(id,count,title,cls){
    return `<div class="scr-panel scr-deck ${cls}">
      <div class="scr-meta"><h3>${title}</h3><p>フィルム構成：<strong>${count}色</strong></p><p>色枠の幅：<strong>共通</strong></p><p>${count===2?'短いフィルム。':'長いフィルム。巻取り量に注目。'}</p></div>
      <div class="scr-stage"><div class="scr-mechanism"><div class="scr-housing-top"></div>${roller(id,"left")}<div class="scr-window" id="scr-window-${id}"><div class="scr-axis"></div><div class="scr-axis-label" id="scr-axis-label-${id}">現在位置 DMX 128</div>${buildFilm(id,count)}<div class="scr-sensor-line" aria-hidden="true"></div><div class="scr-sensor" id="scr-sensor-${id}"><span class="scr-sensor-beam" aria-hidden="true"></span><span class="scr-sensor-label">透過センサー</span></div><div class="scr-aperture" aria-hidden="true"></div></div>${roller(id,"right")}</div><div class="scr-direction"><b>START</b><span>← FILM MOVE →</span><b>END</b></div></div>
    </div>`;
  }

  function html(){
    return `<div class="scr-root">
      <div class="scr-panel scr-left">
        <div class="scr-left-title">DMX VALUE (8-bit)</div>
        <div class="scr-big-value"><span id="scr-dmx">128</span><small> / 255</small></div><div class="scr-percent" id="scr-percent">50%</div>
        <div class="scr-fader-row"><div class="scr-scale"><span>255</span><span>192</span><span>128</span><span>64</span><span>0</span></div><div class="scr-trackbox" id="scr-track"><div class="scr-track"></div><div class="scr-fill" id="scr-fill"></div><div class="scr-knob" id="scr-knob"></div></div></div>
        <div class="scr-step-row"><button class="scr-step" id="scr-down">▼</button><button class="scr-step" id="scr-up">▲</button></div>
        <div class="scr-readouts"><div class="scr-read"><span>出力値 (8bit)</span><b id="scr-read-dmx">128</b></div><div class="scr-read"><span>2進数</span><b id="scr-binary">1000 0000</b></div></div>
        <button class="scr-power" id="scr-power">POWER OFF / 電源投入</button>
      </div>
      <div class="scr-main">${deck('2',2,'2色スクローラー','red')}${deck('24',24,'24色スクローラー','green')}</div>
      <div class="scr-panel scr-bottom"><div class="scr-cal"><h3>キャリブレーション（基準出し）とは？</h3><p>この教材の機構例では、電源投入後にSTART・ENDの基準を検出して移動範囲を覚えます。検出方式・動作順序は機種により異なります。</p><div class="scr-steps">
        <div class="scr-stepcard" data-phase="1"><b>1 電源ON</b>CAL開始</div><div class="scr-stepcard" data-phase="2"><b>2 STARTへ</b>横移動</div><div class="scr-stepcard" data-phase="3"><b>3 START検出</b>両方同じ位置</div><div class="scr-stepcard" data-phase="4"><b>4 ENDへ</b>反対端へ</div><div class="scr-stepcard" data-phase="5"><b>5 END検出</b>2色 / 24色で距離差</div><div class="scr-stepcard" data-phase="6"><b>6 READY</b>DMX制御へ</div>
      </div></div><div class="scr-sense-note"><h3>START / END シールと透過センサー</h3><div class="scr-legend"><span class="scr-demo-transparent"></span>透明フィルム＝光が通る</div><div class="scr-legend"><span class="scr-demo-seal"></span>シール＝光を遮る</div><div>両端の#00と下端の透明検出ライン。遮断シールを固定センサーで読む教材例。</div><div class="scr-status" id="scr-status">POWER OFF</div></div></div>
    </div>`;
  }

  function inject(){
    insertStyle();
    const panel=document.getElementById('panel-scroller');
    if(!panel) return;
    if(!panel.querySelector('.scr-root')) {
      panel.innerHTML=html();
      bindControls();
    }
    render();
  }

  function bindControls(){
    const track=document.getElementById('scr-track');
    const setFrom=e=>{if(S.calibrating)return;const p=e.touches?e.touches[0]:e;const r=track.getBoundingClientRect();const ratio=1-Math.max(0,Math.min(1,(p.clientY-r.top)/r.height));S.dmx=Math.round(ratio*255);render()};
    track.addEventListener('pointerdown',e=>{S.dragging=true;track.setPointerCapture?.(e.pointerId);setFrom(e)});track.addEventListener('pointermove',e=>{if(S.dragging)setFrom(e)});track.addEventListener('pointerup',()=>S.dragging=false);track.addEventListener('pointercancel',()=>S.dragging=false);
    document.getElementById('scr-up').onclick=()=>{if(!S.calibrating){S.dmx=Math.min(255,S.dmx+1);render()}};
    document.getElementById('scr-down').onclick=()=>{if(!S.calibrating){S.dmx=Math.max(0,S.dmx-1);render()}};
    document.getElementById('scr-power').onclick=togglePower;
  }
  function togglePower(){
    if(S.calibrating)return;
    if(S.power){clearTimeout(S.animTimer);S.power=false;S.ready=false;S.phase='POWER OFF';S.calStep=0;S.calPos='normal';S.detectedStart=false;S.detectedEnd=false;S.sensorHits={};if(S.sensorFrame!==null){cancelAnimationFrame(S.sensorFrame);S.sensorFrame=null}render();return}
    S.power=true;S.ready=false;S.detectedStart=false;S.detectedEnd=false;S.sensorHits={};runCalibration();
  }

  function runCalibration(){
    clearTimeout(S.animTimer);S.calibrating=true;
    const seq=[
      {p:1,phase:'POWER ON / CAL START',pos:'center',ms:500},
      {p:2,phase:'MOVING TO START',pos:'startApproach',ms:850},
      {p:3,phase:'START SEAL DETECTED',pos:'start',ms:700,start:true},
      {p:4,phase:'MOVING TO END',pos:'endApproach',ms:1450},
      {p:5,phase:'END SEAL DETECTED',pos:'end',ms:750,end:true},
      {p:6,phase:'READY',pos:'normal',ms:500,ready:true}
    ];
    let i=0;
    const next=()=>{const x=seq[i++];if(!x){S.calibrating=false;S.ready=true;S.phase='READY';S.calPos='normal';render();return}S.phase=x.phase;S.calPos=x.pos;S.calStep=x.p;if(x.ready){S.ready=S.detectedStart&&S.detectedEnd;S.calibrating=false;if(!S.ready)S.phase='CAL ERROR / 基準未検出'}render();if(x.ready){S.animTimer=null;return}S.animTimer=setTimeout(next,x.ms)};next();
  }

  function segmentWidth(windowW){return windowW*SEGMENT_RATIO}
  function normalOffset(count,windowW){const segW=segmentWidth(windowW);const idx=1+(S.filmDmx/255)*(count-1);return windowW*.5-(idx+.5)*segW}
  function calibrationOffset(count,windowW,pos){
    const segW=segmentWidth(windowW),sensorX=windowW*.5;
    let idx=1+(S.dmx/255)*(count-1);
    if(pos==='center')idx=1;
    if(pos==='startApproach')idx=.28;
    if(pos==='start')idx=0;
    if(pos==='endApproach')idx=count+.72;
    if(pos==='end')idx=count+1;
    if(pos==='normal')return normalOffset(count,windowW);
    return sensorX-(idx+.5)*segW;
  }

  function updateFilm(id,count){
    const win=document.getElementById(`scr-window-${id}`),film=document.getElementById(`scr-film-${id}`);if(!win||!film)return;
    const w=win.clientWidth||600,segW=segmentWidth(w);film.querySelectorAll('.scr-seg').forEach(s=>s.style.width=`${segW}px`);
    const off=S.calibrating?calibrationOffset(count,w,S.calPos):normalOffset(count,w);film.style.transform=`translateX(${off}px)`;film.classList.toggle('cal-move',S.calibrating);
    // Leader is attached to the right spring roller; trailer to the left drive roller.
    // More film is wound onto the right as the displayed frame approaches END.
    const travel=Math.max(0,Math.min(1,(-off+w*.5-segW*.5)/(segW*(count+1))));
    const maxRadius=count===2?14:23;
    for(const side of ['left','right']){
      const fraction=side==='left'?1-travel:travel;
      const radius=Math.sqrt(7*7+(maxRadius*maxRadius-49)*fraction);
      const roll=document.getElementById(`scr-roll-${id}-${side}`);
      if(roll){roll.setAttribute('x',30-radius);roll.setAttribute('width',radius*2);}
      const lines=document.getElementById(`scr-roll-lines-${id}-${side}`);
      if(lines)lines.setAttribute('opacity',String(.3+.5*fraction));
    }
    const label=document.getElementById(`scr-axis-label-${id}`);if(label)label.textContent=S.calibrating?S.phase:(S.power?`位置 DMX ${S.filmDmx}`:`電源OFF / 位置保持 ${S.filmDmx}`);
    sampleSensor(id);
  }

  function sealAtPosition(x,rects){
    return rects.find(r=>x>=r.left&&x<=r.right)?.kind||null;
  }
  function sampleSensor(id){
    const win=document.getElementById(`scr-window-${id}`),sensor=document.getElementById(`scr-sensor-${id}`);
    if(!win||!sensor)return;
    const beam=sensor.querySelector('.scr-sensor-beam'),br=beam?.getBoundingClientRect();
    const wr=win.getBoundingClientRect();
    const x=br&&br.width>0?br.left+br.width/2:wr.left+wr.width/2;
    const rects=Array.from(win.querySelectorAll('.scr-seal')).map(el=>{const r=el.getBoundingClientRect();return {kind:el.closest('.scr-ref').dataset.kind,left:r.left,right:r.right,top:r.top,bottom:r.bottom}});
    // The sensor is on the transparent edge lane; evaluate the actual animated seal position.
    const laneY=wr.top+win.clientTop+win.clientHeight*.88;
    const hit=S.power&&wr.width>0?sealAtPosition(x,rects.filter(r=>laneY>=r.top&&laneY<=r.bottom)):null;
    sensor.classList.toggle('detect',!!hit);
    const label=sensor.querySelector('.scr-sensor-label');
    if(label)label.textContent=!S.power?'透過センサー OFF':hit?'遮断 '+hit.toUpperCase():'透過センサー';
    if(S.calibrating&&hit){
      S.sensorHits[id+'-'+hit]=true;
      S.detectedStart=!!(S.sensorHits['2-start']&&S.sensorHits['24-start']);
      S.detectedEnd=!!(S.sensorHits['2-end']&&S.sensorHits['24-end']);
    }
  }
  function sensorLoop(){
    S.sensorFrame=null;
    if(!S.power)return;
    sampleSensor('2');sampleSensor('24');
    const st=document.getElementById('scr-status');
    if(st)st.textContent=`${S.phase}${S.detectedStart?' / START ✓':''}${S.detectedEnd?' / END ✓':''}`;
    if(S.power&&(S.calibrating||performance.now()<S.sensorUntil))S.sensorFrame=requestAnimationFrame(sensorLoop);
  }
  const teacherStates = Object.freeze({
    off: { pose: 'T12', text: '電源を入れてみよう。最初にフィルムの移動範囲を確認するよ。' },
    calibrating: { pose: 'T05', text: '透明な #00 の検出ラインに注目。黒い遮断シールが固定センサーを通過すると、基準位置を検出するよ。' },
    error: { pose: 'T01', text: '基準位置を検出できなかったよ。電源を入れ直して確認しよう。' },
    ready: { pose: 'T10', text: 'READYになったね。フェーダーを動かそう。同じDMX値の変化でも、2色と24色ではフィルムの移動距離が違うよ。' }
  });

  function renderTeacher() {
    const card = document.querySelector('#panel-scroller .common-teacher-card');
    const state = !S.power ? 'off' : S.calibrating ? 'calibrating' : S.ready ? 'ready' : 'error';
    if (state === 'off' && document.getElementById('panel-scroller')?.classList.contains('active')) {
      TeacherController.preload(Object.values(teacherStates).map(({ pose }) => pose));
    }
    TeacherController.show(card, teacherStates[state]);
  }

  function render(){
    if(!document.querySelector('.scr-root'))return;
    const pct=Math.round(S.dmx/255*100),bin=S.dmx.toString(2).padStart(8,'0').replace(/(.{4})/g,'$1 ').trim();
    document.getElementById('scr-dmx').textContent=S.dmx;document.getElementById('scr-percent').textContent=`${pct}%`;document.getElementById('scr-read-dmx').textContent=S.dmx;document.getElementById('scr-binary').textContent=bin;
    const knob=document.getElementById('scr-knob'),fill=document.getElementById('scr-fill'),y=S.dmx/255*100;knob.style.bottom=`calc(${y}% - 25px)`;fill.style.height=`${y}%`;
    if(S.power && S.ready && !S.calibrating) S.filmDmx=S.dmx;
    updateFilm('2',2);updateFilm('24',24);
    renderTeacher();
    if(S.power){S.sensorUntil=performance.now()+750;if(S.sensorFrame===null)S.sensorFrame=requestAnimationFrame(sensorLoop);}
    const pb=document.getElementById('scr-power');pb.classList.toggle('on',S.power);pb.textContent=S.power?(S.calibrating?'POWER ON / CALIBRATING…':'POWER ON / 電源OFF'):'POWER OFF / 電源投入';
    const st=document.getElementById('scr-status');st.textContent=`${S.phase}${S.detectedStart?' / START ✓':''}${S.detectedEnd?' / END ✓':''}`;st.classList.toggle('ready',S.ready);st.classList.toggle('run',S.calibrating);
    document.querySelectorAll('.scr-stepcard').forEach((el,i)=>{const n=i+1;el.classList.toggle('active',S.calibrating&&S.calStep===n);el.classList.toggle('done',S.ready||S.calStep>n)});
  }

  window.addEventListener('resize',()=>{if(document.getElementById('panel-scroller')?.classList.contains('active'))render()});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inject);else inject();
  return {inject,render,init:inject,destroy(){S.dragging=false}};
})();
