const Module_SimDmx = {
    // --- 内部状態管理 ---
    dmxChannels: [191, 128, 64, 255, 0, 191, 42, 128, 0, 255],
    MAX_BOTTOM_DMX: 69,
    draggingFaderId: null,
    startY: 0,
    startBottom: 0,
    trainPosition: 0,
    speedFactor: 0.05,
    lastTime: 0,
    canvas: null,
    ctx: null,
    animationFrameId: null,

    // --- 定数定義 ---
    chColors: ['#ffca28', '#00e5ff', '#00e676', '#ff4081', '#ff6d00', '#b388ff', '#aeea00', '#00b0ff', '#f50057', '#ffffff'],
    CAR_BODY_W: 80,
    CAR_MARGIN: 4,
    CAR_TOTAL_W: 84, 
    LAST_CAR_W: 120,
    loopWidth: 1464,

    // --- HTMLテンプレート（ミニフェーダーの各識別ラインを完全復元） ---
    getHTML() {
        let fadersHTML = '';
        for(let c=1;c<=10;c++){
            const color=this.chColors[c-1],id='dmx'+c;
            fadersHTML += `<div class="fader-cell-wrap" style="display:flex;flex:1;flex-direction:column;align-items:center;justify-content:space-between;gap:2px;min-width:0">
              <div id="simdmx-label-${id}" style="font-size:13px;color:${color};font-weight:800">CH${c}</div>
              <button id="simdmx-btn-up-${id}" class="step-btn" style="color:${color};background:#192532;border:1px solid #445;cursor:pointer">▲</button>
              <div id="simdmx-boundary-${id}" class="fader-area" data-fader="${id}" style="height:115px;width:34px;position:relative;touch-action:none">
                <div class="fader-track-container" style="position:absolute;left:5px;top:5px;width:24px;height:105px">
                  <div style="position:absolute;left:10px;width:4px;height:100%;background:${color}55"></div>
                  <div id="simdmx-knob-${id}" class="fader-knob" style="position:absolute;left:0;width:24px;height:28px;bottom:0;border:2px solid ${color};background:#344254;border-radius:5px;z-index:2;cursor:grab"></div>
                </div>
              </div>
              <button id="simdmx-btn-down-${id}" class="step-btn" style="color:${color};background:#192532;border:1px solid #445;cursor:pointer">▼</button>
              <output id="simdmx-fader-value-${c}" style="font-size:15px;color:#fff;font-weight:700;font-variant-numeric:tabular-nums">0</output>
            </div>`;
        }
        return `<style>
.simdmx-v2{height:100%;min-height:0;display:grid;grid-template-rows:minmax(138px,1.05fr) minmax(122px,.83fr) minmax(185px,1.42fr);gap:8px;color:#e8edf5;font-family:inherit}
.simdmx-v2 *{box-sizing:border-box}
.simdmx-v2 .sd-panel{background:linear-gradient(180deg,#121d2a,#080f17);border:1px solid #27546d;border-radius:9px;min-height:0;overflow:hidden}
.simdmx-v2 .sd-title{font-size:18px;font-weight:800;letter-spacing:.02em;color:#f5f7ff}
.simdmx-v2 .sd-teacher{display:grid;grid-template-columns:minmax(80px,14%) minmax(250px,32%) minmax(0,1fr);align-items:center;gap:12px;padding:10px 14px;border-color:#bf338f}
.simdmx-v2 .sd-teacher img{max-width:100%;max-height:100%;height:100%;object-fit:contain;align-self:end}
.simdmx-v2 .sd-teacher-copy{font-size:clamp(15px,1.15vw,18px);line-height:1.5;color:#f3e8c9;overflow:auto;max-height:100%;min-width:0}
.simdmx-v2 .sd-teacher-copy strong{display:block;color:#ffdd91;font-size:19px;margin-bottom:5px}
.simdmx-v2 .sd-wave-panel{height:100%;min-width:0;display:flex;flex-direction:column;gap:5px}
.simdmx-v2 .sd-wave-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:clamp(14px,1.1vw,17px)}
.simdmx-v2 .sd-wave{width:100%;flex:1;min-height:50px;background:#050b13;border:1px solid #354d63;border-radius:6px}
.simdmx-v2 .sd-wave-caption{font-size:clamp(12px,1vw,15px);color:#b7c9dc;display:flex;justify-content:space-between;gap:8px}
.simdmx-v2 .sd-train{display:flex;flex-direction:column;padding:8px 12px;gap:5px}
.simdmx-v2 .sd-train-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.simdmx-v2 .sd-train-head .sd-note{font-size:14px;color:#a7bfd2}
.simdmx-v2 .sd-go{margin-left:auto;background:#086ba6;border:1px solid #33c7ff;color:white;border-radius:7px;font-weight:800;padding:7px 18px;cursor:pointer}
.simdmx-v2 .sd-track{flex:1;min-height:92px;position:relative;overflow:hidden;background:linear-gradient(180deg,#060c12,#0c1420);border:1px solid #344653;border-radius:6px}
.simdmx-v2 .sd-rails{position:absolute;bottom:2px;height:6px;width:100%;background:repeating-linear-gradient(90deg,#59626a 0 14px,#242a32 14px 23px);border-top:2px solid #92979c}
.simdmx-v2 .sd-consist{display:flex;align-items:flex-end;gap:4px;position:absolute;bottom:9px;left:12px;will-change:transform;white-space:nowrap}
.simdmx-v2 .sd-engine{width:185px;height:73px;position:relative;flex:none;display:flex;align-items:center;gap:5px;padding:7px 10px 7px 5px;border-bottom:5px solid #5a626c}
.simdmx-v2 .sd-engine-art{font-size:53px;line-height:1;filter:drop-shadow(0 0 8px #e08a32)}
.simdmx-v2 .sd-engine-note{font-size:12px;color:#ffdfae;line-height:1.25;background:#111b28df;border:1px solid #b67b37;padding:4px;border-radius:5px}
.simdmx-v2 .sd-car{height:82px;min-width:102px;border:2px solid var(--car);background:#0d1b2b;border-radius:7px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;position:relative;flex:none}
.simdmx-v2 .sd-car::before{content:'';position:absolute;left:-6px;top:32px;width:5px;height:6px;background:#a9aeb6}
.simdmx-v2 .sd-car .sd-ch{font-size:14px;color:var(--car);font-weight:800}
.simdmx-v2 .sd-car svg{width:94px;height:34px;display:block}
.simdmx-v2 .sd-car .sd-value{font-size:16px;letter-spacing:.025em;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}
.simdmx-v2 .sd-car.sd-selected{box-shadow:0 0 0 2px #fff4,0 0 12px var(--car)}
.simdmx-v2 .sd-caboose{width:132px;height:69px;border:2px solid #bc5d51;border-radius:8px;background:#381d21;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;font-size:11px;flex:none}
.simdmx-v2 .sd-caboose span{font-size:9px;color:#e4bcb8}
.simdmx-v2 .sd-bottom{display:grid;grid-template-columns:minmax(0,2fr) minmax(200px,.8fr);gap:8px;min-height:0}
.simdmx-v2 .sd-faders{padding:8px 10px;display:flex;flex-direction:column;gap:6px}
.simdmx-v2 .sd-fader-row{display:flex;gap:2px;justify-content:space-around;flex:1;min-height:0}
.simdmx-v2 .fader-cell-wrap{min-width:0}
.simdmx-v2 .sd-bulb{padding:8px;position:relative;display:flex;flex-direction:column}
.simdmx-v2 .sd-bulb-content{position:relative;flex:1;min-height:0;display:grid;grid-template-columns:minmax(88px,40%) minmax(0,60%);align-items:center;gap:4px}
.simdmx-v2 .sd-bulb-value{font-size:17px;color:#ffcf80;position:relative;z-index:4;min-width:0;font-variant-numeric:tabular-nums}
.simdmx-v2 .sd-bulb-value b{font-size:36px;display:block;font-variant-numeric:tabular-nums}
.simdmx-v2 .bulb-image-container{position:relative;height:100%;width:100%;min-width:0;display:flex;align-items:center;justify-content:center}
.simdmx-v2 .large-bulb-img{width:100%;height:100%;object-fit:contain;position:relative;z-index:1}
.simdmx-v2 .ambient-glow{position:absolute;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,#ff980055,transparent 70%);pointer-events:none;opacity:0}
.simdmx-v2 .internal-gas-glow{position:absolute;top:7%;left:12%;width:76%;height:55%;border-radius:50%;background:radial-gradient(circle,#ffde66aa,transparent 72%);mix-blend-mode:screen;z-index:2;opacity:0;pointer-events:none}
.simdmx-v2 .filament-glow-layer{position:absolute;top:25%;left:36%;width:28%;height:12%;border-radius:50%;z-index:3;mix-blend-mode:screen;opacity:0;pointer-events:none}
.simdmx-v2 .sd-overlay{position:absolute;z-index:12;top:22%;left:50%;transform:translateX(-50%);max-width:390px;width:calc(100% - 24px);background:#0b1b2bf5;border:2px solid #25baf0;border-radius:10px;box-shadow:0 10px 35px #000b;padding:18px;text-align:center;font-size:13px;line-height:1.6}
.simdmx-v2 .sd-overlay button{margin-top:10px;background:#127cae;color:#fff;border:1px solid #51d3ff;border-radius:6px;padding:7px 15px;cursor:pointer}
@media(max-width:850px){.simdmx-v2 .sd-teacher{grid-template-columns:70px minmax(185px,35%) minmax(0,1fr);gap:6px;padding:7px}.simdmx-v2 .sd-teacher-copy{font-size:15px}.simdmx-v2 .sd-title{font-size:16px}.simdmx-v2 .sd-bottom{grid-template-columns:minmax(0,2fr) minmax(160px,.8fr)}}
/* Landscape fit: scoped to this module; shared outer canvas stays unchanged. */
@media (orientation:landscape) and (min-width:960px){
#panel-simdmx > .simdmx-v2{min-height:0;grid-template-rows:minmax(0,1.05fr) minmax(0,.83fr) minmax(0,1.42fr);gap:8px}
#panel-simdmx .sd-teacher{grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(80px,14%) minmax(0,35%) minmax(0,1fr);padding:8px 12px;gap:10px}
#panel-simdmx .sd-teacher-copy{min-height:0;overflow:visible;line-height:1.4}
#panel-simdmx .sd-teacher img{min-height:0;min-width:0;width:100%;height:100%;max-height:100%;object-fit:contain}
#panel-simdmx .sd-wave-panel{min-height:0;min-width:0}
#panel-simdmx .sd-wave{min-height:0}
#panel-simdmx .sd-train{position:relative}
#panel-simdmx .sd-track{min-height:0}
#panel-simdmx .sd-overlay{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1100;width:min(480px,90vw);max-width:none;padding:16px;line-height:1.4}
#panel-simdmx .sd-bottom{grid-template-rows:minmax(0,1fr)}
#panel-simdmx .sd-bulb-content{grid-template-rows:minmax(0,1fr)}
#panel-simdmx .bulb-image-container{min-height:0;max-height:100%;overflow:hidden}
#panel-simdmx .large-bulb-img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
}
/* Speed mode: reuse the lower-left slot; do not resize the approved three rows. */
#panel-simdmx .sd-mode-buttons{margin-left:auto;display:flex;gap:8px;align-items:center}
#panel-simdmx .sd-mode-buttons .sd-go{margin-left:0;white-space:nowrap}
#panel-simdmx .sd-mode-buttons .sd-go[aria-pressed="true"]{background:#086ba6;border-color:#33c7ff}
#panel-simdmx .sd-mode-buttons .sd-go[aria-pressed="false"]{background:#192532;border-color:#52616e}
#panel-simdmx .sd-mode-content[hidden],#panel-simdmx .sd-overlay[hidden]{display:none!important}
#panel-simdmx .sd-fader-view{display:flex;flex-direction:column;flex:1;min-height:0;gap:6px}
#panel-simdmx .sd-speed-view{display:flex;flex-direction:column;flex:1;min-height:0;gap:6px;font-size:16px;line-height:1.3}
#panel-simdmx .sd-timing-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#panel-simdmx .sd-timing-card{background:#202a34;border-radius:6px;padding:6px 8px;min-width:0;display:flex;flex-direction:column;gap:2px}
#panel-simdmx .sd-timing-card h3{font-size:18px;line-height:1.2;margin:0 0 2px}
#panel-simdmx .sd-timing-card span{font-size:16px;line-height:1.3}
#panel-simdmx .sd-timing-card strong{font-size:22px;line-height:1.15;font-variant-numeric:tabular-nums;margin-top:auto}
#panel-simdmx .sd-speed-rate{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:center;gap:8px;border-top:1px solid #52616e;padding-top:5px}
#panel-simdmx .sd-speed-rate strong{font-size:clamp(24px,2.5vw,34px);line-height:1.1;color:#ffcf80;font-variant-numeric:tabular-nums}
#panel-simdmx .sd-speed-rate small{display:block;font-size:14px;color:#c3d2de}
#panel-simdmx .sd-second-diagram{display:block;width:100%;height:36px;flex:0 0 36px}
#panel-simdmx .sd-speed-summary{font-size:16px;font-weight:bold;color:#ffcf80}
#panel-simdmx .sd-speed-foot{font-size:14px;color:#c3d2de;line-height:1.25}
#panel-simdmx .sd-fast-flow{position:absolute;inset:auto 0 8px;height:82px;pointer-events:none;background:repeating-linear-gradient(90deg,#58dfff00 0 24px,#58dfff26 24px 45px,#58dfff00 45px 74px);opacity:0}
#panel-simdmx .sd-fast .sd-fast-flow{opacity:.7;animation:sd-flow .24s linear infinite}
@keyframes sd-flow{to{background-position:-74px 0}}
@media(prefers-reduced-motion:reduce){#panel-simdmx .sd-fast .sd-fast-flow{animation:none}}
@media(max-width:760px){#panel-simdmx .sd-speed-view{min-height:230px}#panel-simdmx .sd-timing-cards{grid-template-columns:repeat(3,minmax(0,1fr))}#panel-simdmx .sd-mode-buttons{margin-left:0}}
</style>
        <div class="simdmx-v2" id="simdmx-v2">
          <section class="sd-panel sd-teacher">
            <img src="assets/wave_teacher_transparent.svg" alt="先生">
            <div class="sd-teacher-copy"><strong>先生の解説</strong>8bitのデータが客車に乗っているよ。入口はStart 1bit（LOW）、データはLSBから送る。後ろの連結器はStop 2bit（HIGH）で、受信側が終端を確認するよ。<br><b>1＋8＋2＝11bit</b>で次の客車へ続くんだ。<br><a href="Top.html?tab=sim8bit" style="color:#71dfff">前の8bit教材を見る ↗</a><br><button id="simdmx-details" style="margin-top:5px;background:#18374d;color:#dff;border:1px solid #367e9b;border-radius:4px;cursor:pointer">機関車と車掌車の詳しい説明</button></div>
            <div class="sd-wave-panel">
              <div class="sd-wave-head"><b>選択CHの信号を拡大（11bit）</b><span id="simdmx-wave-label">CH1 / 191</span></div>
              <svg id="simdmx-detail-wave" class="sd-wave" viewBox="0 0 560 112" preserveAspectRatio="none" aria-label="スタートビット、8データビット、2ストップビットの波形"></svg>
              <div class="sd-wave-caption"><span>入口：Start 1bit（LOW）</span><span>客車：Data 8bit（LSBから送信）</span><span>連結器：Stop 2bit（HIGH・スロット終端）</span></div>
            </div>
          </section>
          <section class="sd-panel sd-train">
            <div class="sd-train-head"><span class="sd-title">🚂 DMX通信列車</span><span class="sd-note">機関車 → 客車（最大512CH） → 車掌車｜発車すると右から左へ</span><div class="sd-mode-buttons"><button class="sd-go" id="simdmx-depart" type="button" aria-pressed="true">▶ 走行</button><button class="sd-go" id="simdmx-real-speed" type="button" aria-pressed="false">実際の速度</button></div></div>
            <div class="sd-track"><div class="sd-rails"></div><div class="sd-fast-flow" aria-hidden="true"></div><div id="simdmx-train-wagon-line" class="sd-consist"></div><div id="simdmx-speed-overlay" class="sd-overlay" hidden><b>この列車は、どれ位の速さで走る？</b><br>512CHの送信例では約44回／秒。実際の速さを体験してみよう。<br><button id="simdmx-speed-continue" type="button">実際の速度</button></div></div>
          </section>
          <section class="sd-bottom">
            <div class="sd-panel sd-faders"><div id="simdmx-fader-view" class="sd-mode-content sd-fader-view"><div class="sd-title">フェーダーを動かして、客車の8bit波形を変えてみよう</div><div id="simdmx-multi-fader-container" class="sd-fader-row">${fadersHTML}</div></div><div id="simdmx-speed-view" class="sd-mode-content sd-speed-view" hidden>
              <div class="sd-title">DMX通信列車の走行時間</div>
              <div class="sd-timing-cards">
                <div class="sd-timing-card"><h3 style="color:#ffcf80">🚂 機関車</h3><span>BREAK　92 µs</span><span>MAB　12 µs</span><span>START CODE　44 µs</span><strong style="color:#ffcf80">148 µs</strong></div>
                <div class="sd-timing-card"><h3 style="color:#58dfff">🚃 客車</h3><span>1両（11bit）＝44 µs</span><span>最大512両</span><span>44 × 512</span><strong style="color:#58dfff">22,528 µs</strong></div>
                <div class="sd-timing-card"><h3 style="color:#e9a5a5">🚃 車掌車</h3><span>MBB</span><span>次の送信までの間隔</span><span>今回は間隔なし</span><strong style="color:#e9a5a5">0 µs</strong></div>
              </div>
              <div class="sd-speed-rate"><div><small>1編成の送信時間</small><strong>約0.023秒</strong></div><div><small>1秒間に通過する列車</small><strong>約44編成</strong></div><div><small>直近1秒の模擬送信回数</small><strong id="simdmx-rate-count">0</strong><span> 回</span></div></div>
              <svg class="sd-second-diagram" viewBox="0 0 352 30" preserveAspectRatio="none" role="img" aria-label="1秒間に約44編成が通過する模式図"><rect x="0.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="0.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="8.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="8.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="16.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="16.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="24.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="24.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="32.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="32.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="40.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="40.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="48.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="48.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="56.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="56.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="64.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="64.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="72.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="72.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="80.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="80.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="88.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="88.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="96.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="96.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="104.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="104.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="112.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="112.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="120.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="120.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="128.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="128.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="136.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="136.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="144.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="144.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="152.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="152.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="160.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="160.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="168.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="168.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="176.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="176.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="184.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="184.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="192.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="192.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="200.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="200.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="208.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="208.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="216.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="216.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="224.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="224.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="232.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="232.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="240.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="240.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="248.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="248.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="256.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="256.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="264.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="264.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="272.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="272.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="280.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="280.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="288.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="288.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="296.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="296.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="304.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="304.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="312.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="312.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="320.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="320.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="328.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="328.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="336.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="336.5" y="2" width="1.4" height="15" fill="#ffcf80"/><rect x="344.5" y="2" width="6.5" height="15" rx="1" fill="#319abd"/><rect x="344.5" y="2" width="1.4" height="15" fill="#ffcf80"/><path d="M1 20 V23 H351 V20" fill="none" stroke="#c3d2de"/><text x="176" y="29" text-anchor="middle" fill="#e5edf4" font-size="8">1秒間</text></svg>
              <div class="sd-speed-summary">512CH分の数字が、1秒間に約44回も届く！</div>
              <div class="sd-speed-foot">250kbit/s・最小BREAK／MAB・追加MARKなしの例（正確には22.676ms）。<a href="https://tsp.esta.org/tsp/documents/docs/ANSI%20E1.11%20-%202024.pdf" target="_blank" rel="noopener noreferrer" style="color:#71dfff">規格出典</a>　列車は疑似速度表現。同じ値なら電球は点滅しない。</div>
            </div></div>
            <div class="sd-panel sd-bulb"><div class="sd-title">受信側：裸電球</div><div class="sd-bulb-content">
              <div class="sd-bulb-value">CH<span id="simdmx-selected-ch">1</span><div style="font-size:14px;color:#c3d2de">DMX値（0〜255）</div><b id="simdmx-selected-value">191</b><span id="simdmx-selected-percent">約75%</span></div>
              <div class="bulb-image-container"><div id="simdmx-ambient-glow" class="ambient-glow"></div><img src="assets/Light.webp" class="large-bulb-img" alt="裸電球"><div id="simdmx-gas-glow" class="internal-gas-glow"></div><div id="simdmx-filament-glow" class="filament-glow-layer"></div></div>
            </div></div>
          </section>
        </div>`;
    },

    init() {
        this.running=false;this.realSpeed=false;this.speedElapsed=0;this.trainPosition=0;this.speedFactor=1;this.selectedChannel=1;
        this.buildTrainWagons();
        this.bindFaderEvents(Array.from({length:10},(_,i)=>'dmx'+(i+1)));
        this.syncPositionsFromValues();this.updateSystem();
        document.getElementById('simdmx-depart')?.addEventListener('click',()=>this.depart());
        document.getElementById('simdmx-details')?.addEventListener('click',()=>{
          alert('機関車：BREAK → MAB → START CODE（通常0）。START CODEもスタート1bit・データ8bit・ストップ2bitの11bitスロットです。\n客車：各CHの入口がスタート1bit、内部が8bit、後部連結器がストップ2bit。\n車掌車：次のBREAKまでのMARK区間（MBB）の比喩。END CODEはありません。MBBの長さは0の場合もあります。');
        });
        document.getElementById('simdmx-speed-continue')?.addEventListener('click',()=>this.setRealSpeed(true));
        document.getElementById('simdmx-real-speed')?.addEventListener('click',()=>this.setRealSpeed(true));
        this._visibilityHandler=()=>{this.lastTime=null};document.addEventListener('visibilitychange',this._visibilityHandler);
        this.lastTime=performance.now();
        const loop=t=>{this.animationLoop(t);this.animationFrameId=requestAnimationFrame(loop)};
        this.animationFrameId=requestAnimationFrame(loop);
    },
    depart(){
      const wasFast=this.realSpeed;
      this.setRealSpeed(false);
      this.running=true;
      const overlay=document.getElementById('simdmx-speed-overlay');
      if(overlay&&!wasFast){overlay.hidden=false;overlay.style.display='block'}
    },
    setRealSpeed(on){
      this.handleGlobalEnd();
      this.realSpeed=on;
      this.running=true;
      this.speedElapsed=0;
      this.lastTime=null;
      this.trainPosition=0;
      const root=document.getElementById('simdmx-v2');
      root?.classList.toggle('sd-fast',on);
      const normal=document.getElementById('simdmx-fader-view');
      const speed=document.getElementById('simdmx-speed-view');
      if(normal)normal.hidden=on;
      if(speed)speed.hidden=!on;
      const overlay=document.getElementById('simdmx-speed-overlay');
      if(overlay){overlay.hidden=true;overlay.style.display='none'}
      const go=document.getElementById('simdmx-depart'),fast=document.getElementById('simdmx-real-speed');
      if(go){go.disabled=false;go.textContent=on?'▶ 走行':'走行中';go.setAttribute('aria-pressed',String(!on))}
      if(fast)fast.setAttribute('aria-pressed',String(on));
      const count=document.getElementById('simdmx-rate-count');
      if(count)count.textContent='0';
      this.syncPositionsFromValues();this.updateSystem();
    },

    destroy() {
        if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
        document.removeEventListener("visibilitychange",this._visibilityHandler);
        window.removeEventListener('mousemove', this._moveHandler);
        window.removeEventListener('touchmove', this._moveHandler);
        window.removeEventListener('mouseup', this._endHandler);
        window.removeEventListener('touchend', this._endHandler);
    },

    buildTrainWagons() {
        const line=document.getElementById('simdmx-train-wagon-line');
        if(!line)return;
        let html='<div class="sd-engine"><span class="sd-engine-art" aria-label="蒸気機関車">🚂</span><span class="sd-engine-note"><b>START CODE：通常0</b><br>BREAK → MAB<br>→ START CODE</span></div>';
        for(let i=1;i<=10;i++){
          html+=`<div class="sd-car" data-ch="${i}" style="--car:${this.chColors[i-1]}"><span class="sd-ch">CH${i}</span><svg class="sd-car-wave" viewBox="0 0 96 34" aria-label="CH${i}の8bitデータ波形"></svg><span class="sd-value simdmx-pct-ch${i}" aria-label="8bitデータ">00000000</span></div>`;
        }
        html+='<div class="sd-car" style="--car:#87919d"><span class="sd-ch">… CH11〜511 …</span></div><div class="sd-car" style="--car:#6cbdff"><span class="sd-ch">CH512</span><span class="sd-value">8bit</span></div><div class="sd-caboose"><b>🚃 車掌車</b><b>MBB</b><span>次のBREAKまでのMARK</span></div>';
        line.innerHTML=html;
    },
    bitWave(value,full){
      const bits=full?[0,...Array.from({length:8},(_,i)=>(value>>i)&1),1,1]:Array.from({length:8},(_,i)=>(value>>i)&1);
      const x0=full?10:4,step=full?48:11,high=full?29:7,low=full?78:28;
      let d='M'+x0+' '+(bits[0]?high:low);
      bits.forEach((bit,i)=>{const x=x0+i*step,y=bit?high:low;d+=' H'+x+' V'+y+' H'+(x+step)});
      return d;
    },
    updateWaves(){
      document.querySelectorAll('#simdmx-train-wagon-line .sd-car[data-ch]').forEach(car=>{
        const i=Number(car.dataset.ch),val=this.dmxChannels[i-1],svg=car.querySelector('svg'),color=this.chColors[i-1];
        const grid=Array.from({length:9},(_,j)=>`<line x1="${4+j*11}" y1="2" x2="${4+j*11}" y2="32" stroke="#9acde4" stroke-opacity=".76" stroke-width="1" ${j===0||j===8?'':'stroke-dasharray="2 2"'}/>`).join('');
        svg.innerHTML=`${grid}<path d="${this.bitWave(val,false)}" fill="none" stroke="${color}" stroke-width="2.3" stroke-linejoin="miter"/>`;
        car.classList.toggle('sd-selected',i===this.selectedChannel);
        car.querySelector('.sd-value').textContent=Array.from({length:8},(_,bit)=>(val>>bit)&1).join('');
      });
      const i=this.selectedChannel-1,val=this.dmxChannels[i],svg=document.getElementById('simdmx-detail-wave');
      if(svg){
        const bits=[0,...Array.from({length:8},(_,b)=>(val>>b)&1),1,1];
        let labels=bits.map((b,j)=>`<text x="${34+j*48}" y="103" text-anchor="middle" fill="${j===0?'#ff799d':j>=9?'#b99dff':'#ffce76'}" font-size="14">${b}</text>`).join('');
        const grid=Array.from({length:12},(_,j)=>`<line x1="${10+j*48}" y1="9" x2="${10+j*48}" y2="86" stroke="#a3c5dc" stroke-opacity=".7" stroke-width="1.2" ${j===0||j===11?'':'stroke-dasharray="3 4"'}/>`).join('');
        svg.innerHTML=`<rect x="10" y="9" width="48" height="77" fill="#e8386420"/><rect x="58" y="9" width="384" height="77" fill="#f4a62612"/><rect x="442" y="9" width="96" height="77" fill="#8777ff24"/>${grid}<path d="${this.bitWave(val,true)}" fill="none" stroke="#ffc04d" stroke-width="3"/>${labels}`;
      }
      document.getElementById('simdmx-wave-label').textContent='CH'+this.selectedChannel+' / '+val+' ('+Array.from({length:8},(_,bit)=>(val>>bit)&1).join('')+'：送信順)';
      document.getElementById('simdmx-selected-ch').textContent=this.selectedChannel;
      document.getElementById('simdmx-selected-value').textContent=val;
      document.getElementById('simdmx-selected-percent').textContent='約'+Math.round(val/255*100)+'%';
    },

    resizeCanvas() {
        if (this.canvas) {
            this.canvas.width = this.canvas.clientWidth * window.devicePixelRatio;
            this.canvas.height = this.canvas.clientHeight * window.devicePixelRatio;
            this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        }
    },

    bindFaderEvents(ids) {
        ids.forEach(id => {
            const knob = document.getElementById(`simdmx-knob-${id}`);
            const boundary = document.getElementById(`simdmx-boundary-${id}`);
            const btnUp = document.getElementById(`simdmx-btn-up-${id}`);
            const btnDown = document.getElementById(`simdmx-btn-down-${id}`);

            const startHandler = (e) => {
                this.draggingFaderId = id;
                this.startY = e.touches ? e.touches[0].clientY : e.clientY;
                this.startBottom = parseInt(knob.style.bottom) || 0;
                e.preventDefault();
                const label = document.getElementById(`simdmx-label-${id}`);
                if(label) label.style.color = '#aaa';
            };

            knob.addEventListener('mousedown', startHandler);
            knob.addEventListener('touchstart', startHandler, { passive: false });

            const jumpHandler = (e) => {
                if (e.target === knob) return;
                const rect = boundary.getBoundingClientRect();
                const clickY = e.touches ? e.touches[0].clientY : e.clientY;
                const relY = clickY - rect.top - 13;
                let targetBottom = this.MAX_BOTTOM_DMX - relY + 13;
                if (targetBottom < 0) targetBottom = 0;
                if (targetBottom > this.MAX_BOTTOM_DMX) targetBottom = this.MAX_BOTTOM_DMX;
                knob.style.bottom = targetBottom + 'px';
                this.calculateValueFromPosition(id, targetBottom);
                startHandler(e);
            };

            boundary.addEventListener('mousedown', jumpHandler);
            boundary.addEventListener('touchstart', jumpHandler, { passive: false });

            btnUp.addEventListener('click', () => this.adjustFaderValue(id, 1));
            btnDown.addEventListener('click', () => this.adjustFaderValue(id, -1));
        });

        this._moveHandler = (e) => this.handleGlobalMove(e);
        this._endHandler = () => this.handleGlobalEnd();
        window.addEventListener('mousemove', this._moveHandler, { passive: false });
        window.addEventListener('touchmove', this._moveHandler, { passive: false });
        window.addEventListener('mouseup', this._endHandler);
        window.addEventListener('touchend', this._endHandler);
    },

    handleGlobalMove(e) {
        if (!this.draggingFaderId) return;
        e.preventDefault();
        const knob = document.getElementById(`simdmx-knob-${this.draggingFaderId}`);
        const currentY = e.touches ? e.touches[0].clientY : e.clientY;
        const deltaY = this.startY - currentY;
        let targetBottom = this.startBottom + deltaY;
        if (targetBottom < 0) targetBottom = 0;
        if (targetBottom > this.MAX_BOTTOM_DMX) targetBottom = this.MAX_BOTTOM_DMX;
        knob.style.bottom = targetBottom + 'px';
        this.calculateValueFromPosition(this.draggingFaderId, targetBottom);
    },

    handleGlobalEnd() {
        if (!this.draggingFaderId) return;
        const label = document.getElementById('simdmx-label-' + this.draggingFaderId);
        if(label) label.style.color = this.chColors[parseInt(this.draggingFaderId.replace('dmx', '')) - 1] + 'aa';
        this.draggingFaderId = null;
    },

    calculateValueFromPosition(id, position) {
        const ratio = position / this.MAX_BOTTOM_DMX;
        let chIndex = parseInt(id.replace('dmx', '')) - 1;
        this.dmxChannels[chIndex] = Math.round(ratio * 255); this.selectedChannel=chIndex+1;
        this.updateSystem();
    },

    syncPositionsFromValues() {
        for(let c=1; c<=10; c++) {
            let id = `dmx${c}`;
            let val = this.dmxChannels[c-1];
            const b = Math.round((val / 255) * this.MAX_BOTTOM_DMX);
            const knob = document.getElementById(`simdmx-knob-${id}`);
            if(knob) knob.style.bottom = b + 'px';
        }
    },

    adjustFaderValue(id, delta) {
        let chIndex = parseInt(id.replace('dmx', '')) - 1;
        this.dmxChannels[chIndex] = Math.max(0, Math.min(255, this.dmxChannels[chIndex] + delta)); this.selectedChannel=chIndex+1;
        this.syncPositionsFromValues();
        this.updateSystem();
    },

    updateSystem() {
        for(let c=1;c<=10;c++){
          const out=document.getElementById('simdmx-fader-value-'+c);
          if(out)out.textContent=this.dmxChannels[c-1];
        }
        this.updateWaves();
        const factor=this.dmxChannels[this.selectedChannel-1]/255;
        this.updateBulb(factor,factor*100);
    },

    updateBulb(factor, voltage) {
        const filamentGlow = document.getElementById('simdmx-filament-glow');
        const gasGlow = document.getElementById('simdmx-gas-glow');
        const ambientGlow = document.getElementById('simdmx-ambient-glow');
        if (voltage === 0) {
            filamentGlow.style.opacity = 0; gasGlow.style.opacity = 0; ambientGlow.style.opacity = 0;
        } else {
            let r = 255, g = 0, b = 0, shadowColor = '';
            if (factor < 0.2) { g = Math.floor(factor * 5 * 100); shadowColor = `rgba(255, 30, 0, ${0.4 + factor * 2})`; } 
            else if (factor < 0.6) { g = Math.floor(100 + ((factor - 0.2) / 0.4) * 100); b = Math.floor(((factor - 0.2) / 0.4) * 50); shadowColor = `rgba(255, 143, 0, ${0.6 + factor})`; } 
            else { g = Math.floor(200 + ((factor - 0.6) / 0.4) * 45); b = Math.floor(50 + ((factor - 0.6) / 0.4) * 110); shadowColor = `rgba(255, 235, 59, 1)`; }
            filamentGlow.style.opacity = (0.25 + factor * 0.75).toString();
            filamentGlow.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
            filamentGlow.style.boxShadow = `0 0 ${8 + factor * 28}px ${shadowColor}, 0 0 ${3 + factor * 12}px #fff`;
            gasGlow.style.opacity = Math.min(factor * 1.1, 1.0).toString();
            ambientGlow.style.opacity = factor.toString();
            ambientGlow.style.transform = `scale(${0.3 + (factor * 0.9)})`;
        }
    },

    animationLoop(timestamp) {
        if(this.lastTime==null)this.lastTime=timestamp;
        const elapsed=Math.max(0,timestamp-this.lastTime);
        const delta=Math.min(.05,elapsed/1000);this.lastTime=timestamp;
        if(!this.running||document.hidden)return;
        const line=document.getElementById('simdmx-train-wagon-line');
        const track=document.querySelector('.simdmx-v2 .sd-track');
        if(!line||!track)return;
        // 約44Hzは512データスロット・250kbit/s・追加MARKなしの送信例。画面更新速度とは異なる。
        const width=line.scrollWidth;
        if(this.realSpeed){
          const packetMs=(92+12+513*44)/1000;
          this.speedElapsed+=elapsed;
          const n=Math.floor(this.speedElapsed/packetMs)-Math.floor(Math.max(0,this.speedElapsed-1000)/packetMs);
          const counter=document.getElementById('simdmx-rate-count');
          if(counter)counter.textContent=String(n);
          // 44Hz packet cadence is simulated in time; visible motion is a rapid, non-flashing proxy.
          if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
            const travel=width+track.clientWidth;
            this.trainPosition=track.clientWidth-((this.speedElapsed*2.8)%Math.max(1,travel));
          }else this.trainPosition=0;
        }else{
          this.trainPosition-=210*delta;
          if(this.trainPosition < -width)this.trainPosition=track.clientWidth;
        }
        line.style.transform='translateX('+this.trainPosition+'px)';
    }
};