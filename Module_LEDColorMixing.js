/**
 * Module_LEDColorMixing.js
 * 新人向け照明教材：LEDの色混ぜ
 *
 * v0.2 Top style test
 * - Top.html風の1教材タブとして表示するための単体Module
 * - CIE色度図風の概念地図 + RGB/W/WW/CW/Amber/Lime/Cyan操作
 * - 実測色ではなく「考え方の地図」
 */

window.Module_LEDColorMixing = {
  id: "led-color-mixing",
  title: "LED Color Mixing",
  label: "LEDの色混ぜ",
  version: "production-top-1.0",

  state: {
    mode: "rgb",
    values: {
      r: 255,
      g: 255,
      b: 255,
      w: 0,
      ww: 0,
      cw: 0,
      a: 0,
      l: 0,
      c: 0
    }
  },

  modes: {
    rgb: {
      tab: "RGB",
      title: "RGB｜3色で色を作る",
      subtitle: "Red / Green / Blue の3点を結んだ三角形で、色を考える。",
      enabled: ["r", "g", "b"],
      preset: { r: 255, g: 255, b: 255, w: 0, ww: 0, cw: 0, a: 0, l: 0, c: 0 },
      pointTitle: "RGBだけでも「白っぽい」は作れる",
      pointText: "RGBを全部点けると、白に近い色は作れます。でも、その白は「どんな白でも自然に見える」という意味ではありません。人物の肌、衣裳、淡い色では、RGBだけだと不自然に見えることがあります。",
      note: "入口：RGBは色作りの基本。ただし人物の肌、衣裳、淡い色では、RGBだけでは不自然に見えることがある。",
      whiteScore: "RGB混色",
      skinScore: "機種依存",
      rangeScore: "基本"
    },
    rgbw: {
      tab: "RGBW",
      title: "RGBW｜白チャンネルを足す",
      subtitle: "Whiteは外側の派手な色ではなく、中央寄りの白・淡色を補うチャンネル。",
      enabled: ["r", "g", "b", "w"],
      preset: { r: 120, g: 120, b: 120, w: 180, ww: 0, cw: 0, a: 0, l: 0, c: 0 },
      pointTitle: "Whiteは白の質と明るさを補う",
      pointText: "RGBで作った白っぽさにWhiteを足すと、白や淡色の安定感を出しやすくなります。",
      note: "注意：White LEDの色味や演色性は機種によって違う。",
      whiteScore: "補助色あり",
      skinScore: "機種依存",
      rangeScore: "RGB + 白"
    },
    whiteTemp: {
      tab: "WW/CW",
      title: "Warm White / Cool White｜白にも方向がある",
      subtitle: "Warmは赤〜黄寄り、Coolは青寄り。白の印象を分けて考える。",
      enabled: ["r", "g", "b", "ww", "cw"],
      preset: { r: 60, g: 60, b: 80, w: 0, ww: 150, cw: 90, a: 0, l: 0, c: 0 },
      pointTitle: "Warm / Cool は白の色味を分ける",
      pointText: "Warm Whiteは電球っぽい暖かい白、Cool Whiteは青白い白として感じられやすい方向です。",
      note: "現場では、白の色温度が人物・衣裳・空間の印象に直結する。",
      whiteScore: "補助色あり",
      skinScore: "機種依存",
      rangeScore: "白の幅"
    },
    rgbal: {
      tab: "RGBAL",
      title: "RGBAL｜Amber / Limeで穴を埋める",
      subtitle: "Amberは赤〜黄〜肌色方向、Limeは黄緑〜白っぽさ・淡色方向を助ける。",
      enabled: ["r", "g", "b", "a", "l"],
      preset: { r: 130, g: 90, b: 35, w: 0, ww: 0, cw: 0, a: 140, l: 80, c: 0 },
      pointTitle: "Amber / Limeは肌色・淡色を助ける",
      pointText: "RGBだけでは作りにくい赤〜黄の間や、黄緑〜白寄りのニュアンスを補いやすくします。",
      note: "“色が増える”だけではなく、弱い部分を補うためのチャンネルとして見る。",
      whiteScore: "補助色あり",
      skinScore: "機種依存",
      rangeScore: "補助色あり"
    },
    seven: {
      tab: "多色LED",
      title: "多色LED｜表現の道具が増える",
      subtitle: "RGBにWhite系、Amber、Lime、Cyanなどが加わると、白・淡色・色域の考え方が変わる。",
      enabled: ["r", "g", "b", "w", "ww", "cw", "a", "l", "c"],
      preset: { r: 90, g: 90, b: 100, w: 90, ww: 90, cw: 65, a: 80, l: 80, c: 55 },
      pointTitle: "多色LEDは“派手な色が増える”だけではない",
      pointText: "色の点が増えると、RGBだけでは作りにくい白、肌色、淡い色、Cyan方向などを補いやすくなります。",
      note: "9チャンネルの比較用モデル。実機の色数・構成・分光特性とは異なります。",
      whiteScore: "補助色あり",
      skinScore: "機種依存",
      rangeScore: "概念色域"
    }
  },

  channelColors: {
    r: [255, 0, 0],
    g: [0, 255, 0],
    b: [0, 0, 255],
    w: [255, 255, 255],
    ww: [255, 198, 118],
    cw: [205, 238, 255],
    a: [255, 132, 0],
    l: [190, 255, 70],
    c: [0, 220, 255]
  },

  // CIE 1931 2° CMFs: Colour Science dataset (colour/colorimetry/datasets/cmfs.py).
  // x=X/(X+Y+Z), y=Y/(X+Y+Z), 380–780 nm at 5 nm intervals.
  // CIE reference: https://doi.org/10.25039/CIE.DS.xvudnb9b
  spectralLocus: [[380,0.1741122,0.0049637],[385,0.1740079,0.0049805],[390,0.1738008,0.0049154],[395,0.1735599,0.0049232],[400,0.1733369,0.0047967],[405,0.173021,0.0047751],[410,0.1725766,0.0047993],[415,0.1720866,0.0048325],[420,0.1714074,0.0051022],[425,0.170301,0.0057885],[430,0.1688775,0.0069002],[435,0.1668953,0.0085556],[440,0.1644118,0.0108576],[445,0.1611046,0.0137934],[450,0.1566409,0.0177048],[455,0.1509854,0.0227402],[460,0.1439604,0.029703],[465,0.1355027,0.0398791],[470,0.1241185,0.0578025],[475,0.1095943,0.0868425],[480,0.0912935,0.132702],[485,0.0687059,0.2007232],[490,0.0453907,0.294976],[495,0.0234599,0.4127035],[500,0.008168,0.5384231],[505,0.0038585,0.6548232],[510,0.0138702,0.7501864],[515,0.0388518,0.812016],[520,0.0743024,0.8338031],[525,0.1141607,0.826207],[530,0.1547221,0.8058635],[535,0.1928761,0.7816292],[540,0.2296197,0.7543291],[545,0.2657751,0.7243239],[550,0.3016038,0.6923078],[555,0.3373633,0.6588483],[560,0.3731015,0.6244509],[565,0.4087363,0.5896069],[570,0.4440625,0.5547139],[575,0.4787748,0.5202023],[580,0.5124864,0.4865908],[585,0.5447865,0.4544341],[590,0.5751513,0.4242322],[595,0.6029328,0.3964966],[600,0.6270366,0.3724911],[605,0.6482331,0.3513949],[610,0.6657636,0.3340107],[615,0.6800788,0.3197472],[620,0.691504,0.3083423],[625,0.7006061,0.2993007],[630,0.7079178,0.2920271],[635,0.7140316,0.2859289],[640,0.7190329,0.280935],[645,0.7230316,0.2769484],[650,0.7259923,0.2740077],[655,0.7282717,0.2717283],[660,0.729969,0.270031],[665,0.7310894,0.2689106],[670,0.7319933,0.2680067],[675,0.7327189,0.2672811],[680,0.733417,0.266583],[685,0.7340473,0.2659527],[690,0.7343902,0.2656098],[695,0.7345917,0.2654083],[700,0.73469,0.26531],[705,0.73469,0.26531],[710,0.73469,0.26531],[715,0.73469,0.26531],[720,0.73469,0.26531],[725,0.73469,0.26531],[730,0.73469,0.26531],[735,0.73469,0.26531],[740,0.73469,0.26531],[745,0.73469,0.26531],[750,0.73469,0.26531],[755,0.73469,0.26531],[760,0.73469,0.26531],[765,0.7346899,0.2653101],[770,0.73469,0.26531],[775,0.73469,0.26531],[780,0.73469,0.26531]],
  planckLocus: [[2000,0.5266775,0.413297],[2500,0.4769945,0.4136754],[3000,0.436931,0.404074],[3500,0.4053035,0.3907157],[4000,0.3804395,0.3767468],[5000,0.3451012,0.351608],[6500,0.3135259,0.3236283],[8000,0.295187,0.3047652],[10000,0.2806336,0.2882878]],
  // Illustrative LED chromaticities; not measured fixture data. RGB uses sRGB primaries.
  mapPoints: {r:[.64,.33],g:[.30,.60],b:[.15,.06],w:[.3127,.3290],ww:[0.436931,0.404074],cw:[0.3135259,0.3236283],a:[.57,.42],l:[.42,.53],c:[.10,.45]},
  // Relative tristimulus sum per full-scale channel; illustrative, RGB calibrated to D65.
  strengths: {r:.2126/.33,g:.7152/.60,b:.0722/.06,w:1.5,ww:1.5,cw:1.5,a:1.2,l:1.2,c:1.2},
  plotXY(p){return [48+420*p[0],410-420*p[1]]},
  plotPair(p){return this.plotXY(p).join(',')},
  xyRgb(x,y,level=1){
    if(y<=0||level<=0)return [0,0,0];
    const X=x/y,Z=(1-x-y)/y;
    const rgb=[3.2406*X-1.5372-.4986*Z,-.9689*X+1.8758+.0415*Z,.0557*X-.2040+1.0570*Z];
    const max=Math.max(1,...rgb);
    return rgb.map(v=>{v=Math.max(0,v/max)*Math.min(1,level);return this.clamp(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055))});
  },
  getCieSVG(){
    const boundary=this.spectralLocus.map(p=>this.plotPair(p.slice(1))).join(' ');
    const grid=Array.from({length:9},(_,i)=>{const v=i/10,x=48+420*v,y=410-420*v;return '<path d="M'+x+' 32 V410 M48 '+y+' H384" stroke="#53616e" stroke-width=".5"/><text x="'+x+'" y="429" text-anchor="middle">'+v.toFixed(1)+'</text><text x="39" y="'+(y+5)+'" text-anchor="end">'+v.toFixed(1)+'</text>'}).join('');
    let cells='';for(let ix=0;ix<40;ix++)for(let iy=0;iy<45;iy++){const x=ix*.02,y=iy*.02;const rgb=this.xyRgb(x+.01,y+.01);cells+='<rect x="'+(48+420*x)+'" y="'+(410-420*(y+.02))+'" width="8.5" height="8.5" fill="rgb('+rgb.join(',')+')"/>'}
    const labels=[380,460,480,490,500,510,520,540,560,580,600,620,700].map(n=>{const p=this.spectralLocus.find(v=>v[0]===n),[x,y]=this.plotXY(p.slice(1));const left=n<=520;return '<circle cx="'+x+'" cy="'+y+'" r="1.8" fill="#fff"/><text x="'+(x+(left?-7:7))+'" y="'+(y+(n===380?15:n===520?-6:4))+'" text-anchor="'+(left?'end':'start')+'">'+n+'</text>'}).join('');
    const planck=this.planckLocus.map(p=>this.plotPair(p.slice(1))).join(' ');
    const pts=Object.entries(this.mapPoints).map(([ch,p])=>{const [x,y]=this.plotXY(p);const labels={r:'R',g:'G',b:'B',w:'W',ww:'WW',cw:'CW',a:'A',l:'L',c:'C'};const offsets={w:[-15,19],ww:[9,17],cw:[-15,-10],r:[10,5],g:[10,-7],b:[8,17],a:[10,-8],l:[10,-6],c:[-10,-9]};const [dx,dy]=offsets[ch];return '<g data-point="'+ch+'"><circle cx="'+x+'" cy="'+y+'" r="5" fill="rgb('+this.channelColors[ch].join(',')+')" stroke="#fff" stroke-width="2"/><text x="'+(x+dx)+'" y="'+(y+dy)+'" text-anchor="middle" class="cie-point-label">'+labels[ch]+'</text></g>'}).join('');
    return '<svg class="ledmix-cie-svg" data-role="cie-picker" viewBox="0 0 430 450" preserveAspectRatio="xMidYMid meet" role="img" aria-label="CIE 1931 xy色度図。タップまたはドラッグで色を選択" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="ledmix-spectral-clip"><polygon points="'+boundary+'"/></clipPath></defs><g fill="#cbd5e1" font-size="13">'+grid+'<text x="400" y="429">x</text><text x="38" y="25">y</text></g><g clip-path="url(#ledmix-spectral-clip)">'+cells+'</g><polygon points="'+boundary+'" fill="none" stroke="#eee" stroke-width="1.5"/><g fill="#e8edf4" font-size="12">'+labels+'</g><polyline points="'+planck+'" fill="none" stroke="#222" stroke-width="2" stroke-dasharray="4 3"/><polygon points="'+['r','g','b'].map(k=>this.plotPair(this.mapPoints[k])).join(' ')+'" fill="none" stroke="#fff" stroke-width="1.8"/><polygon data-role="extended-poly" fill="none" stroke="#131313" stroke-width="2" stroke-dasharray="5 3"/>'+pts+'<g data-role="current-point"><circle r="8" fill="none" stroke="#111" stroke-width="5"/><circle r="8" fill="none" stroke="#fff" stroke-width="2.5"/><circle r="2" fill="#fff"/></g></svg>';
  },
  selectXY(x,y){
    const keys=this.modes[this.state.mode].enabled, P=keys.map(k=>this.mapPoints[k]);
    const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const target=[x,y];let best=null;
    const current=keys.map(k=>this.state.values[k]/255*this.strengths[k]);
    const total=current.reduce((a,b)=>a+b,0)||1;
    const consider=(ids,weights)=>{if(weights.some(v=>v< -1e-8))return;weights=weights.map(v=>Math.max(0,v));const p=[0,0];ids.forEach((id,i)=>{p[0]+=P[id][0]*weights[i];p[1]+=P[id][1]*weights[i]});const dist=(p[0]-x)**2+(p[1]-y)**2;const cap=Math.min(total,...ids.map((id,i)=>weights[i]>1e-10?this.strengths[keys[id]]/weights[i]:Infinity));const out=keys.map(()=>0);ids.forEach((id,i)=>out[id]=cap*weights[i]/this.strengths[keys[id]]);const cost=out.reduce((sum,v,i)=>sum+(v-current[i]/this.strengths[keys[i]])**2,0);if(!best||dist<best.dist-1e-10||(Math.abs(dist-best.dist)<1e-10&&cost<best.cost))best={dist,cost,out};};
    for(let i=0;i<P.length;i++){consider([i],[1]);for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],dx=b[0]-a[0],dy=b[1]-a[1];const t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));consider([i,j],[1-t,t]);for(let k=j+1;k<P.length;k++){const c=P[k],den=cross(a,b,c);if(Math.abs(den)<1e-10)continue;consider([i,j,k],[cross(target,b,c)/den,cross(a,target,c)/den,cross(a,b,target)/den]);}}}
    if(best){Object.keys(this.state.values).forEach(k=>this.state.values[k]=0);keys.forEach((k,i)=>this.state.values[k]=this.clamp(best.out[i]*255));}
    return best;
  },

  getHTML() {
    return `
      <section class="ledmix-root" id="${this.id}">
        ${this.getHeaderHTML()}
        <div class="ledmix-stage">
          ${this.getControlPaneHTML()}
          ${this.getMapPaneHTML()}
        </div>
      </section>
    `;
  },

  getHeaderHTML() {
    return `
      <header class="ledmix-header">
        <div>
          <h1>LED Color Mixing｜RGBで白は作れるのか</h1>
          <p>右上のボタンでLEDのチャンネル構成を切り替え、RGB、White、Amber、Lime、Cyanなどの位置を色地図で見る。</p>
        </div>
        ${this.getModeControlsHTML()}
      </header>
    `;
  },

  getModeControlsHTML() {
    return `
      <div class="ledmix-mode-area" aria-label="LED構成選択">
        <div class="ledmix-mode-label">LED構成を選ぶ</div>
        <div class="ledmix-mode-tabs">
          ${Object.entries(this.modes).map(([key, mode]) => {
            return `<button class="ledmix-mode-btn ${key === this.state.mode ? "active" : ""}" data-mode="${key}">${mode.tab}</button>`;
          }).join("")}
        </div>
      </div>
    `;
  },

  getMapPaneHTML() {
    return `
      <div class="ledmix-right map-side">
        <div class="ledmix-panel-head">
          <h2>CIE 1931 xy色度図</h2><span>標準外周・教材用LED座標／画面色は近似</span>
        </div>

        <div class="ledmix-cie-card">${this.getCieSVG()}</div>
        <div class="ledmix-xy-readout" data-role="xy-readout">タップ・ドラッグで色を選択</div>


      </div>
    `;
  },

  getColorPointsHTML() {
    const points = [
      ["r", "Red", "p-r"],
      ["g", "Green", "p-g"],
      ["b", "Blue", "p-b"],
      ["w", "White", "p-w"],
      ["ww", "Warm W", "p-ww"],
      ["cw", "Cool W", "p-cw"],
      ["a", "Amber", "p-a"],
      ["l", "Lime", "p-l"],
      ["c", "Cyan", "p-c"]
    ];

    return points.map(([ch, label, cls]) => {
      return `<div class="ledmix-point ${cls}" data-point="${ch}" data-label="${label}"></div>`;
    }).join("");
  },

  getControlPaneHTML() {
    const mode = this.modes[this.state.mode];

    return `
      <div class="ledmix-left fader-side">
        <div class="ledmix-output-card">
          <div class="ledmix-swatch-wrap">
            <div class="ledmix-swatch" data-role="swatch"></div>
            <div class="ledmix-readout" data-role="rgb-readout">rgb(255,255,255)</div>
          </div>

          <div class="ledmix-output-info">
            <h3 data-role="mode-title">${mode.title}</h3>
            <p data-role="mode-text">${mode.subtitle}</p>


          </div>
        </div>

        <div class="ledmix-channel-bank">
          <div class="ledmix-channel-head">
            <b>FADER BANK</b>
            <span data-role="fader-mode-label">選択中のLED構成で使うチャンネル</span>
          </div>

          <div class="ledmix-channel-grid">
            ${this.getChannelFaderHTML("r", "Red")}
            ${this.getChannelFaderHTML("g", "Green")}
            ${this.getChannelFaderHTML("b", "Blue")}
            ${this.getChannelFaderHTML("w", "White")}
            ${this.getChannelFaderHTML("ww", "Warm W")}
            ${this.getChannelFaderHTML("cw", "Cool W")}
            ${this.getChannelFaderHTML("a", "Amber")}
            ${this.getChannelFaderHTML("l", "Lime")}
            ${this.getChannelFaderHTML("c", "Cyan")}
          </div>
        </div>

      </div>
    `;
  },

  getChannelFaderHTML(ch, label) {
    return `
      <div class="ledmix-channel-cell ch-${ch}" data-channel-row="${ch}">
        <div class="ledmix-channel-label">${label}</div>
        <div class="ledmix-channel-value" data-channel-output="${ch}">${this.state.values[ch]}</div>
        <div class="ledmix-channel-slot" data-channel-slot="${ch}" role="slider" aria-label="${label}" aria-valuemin="0" aria-valuemax="255" aria-valuenow="${this.state.values[ch]}" tabindex="0">
          <div class="ledmix-channel-track"></div>
          <div class="ledmix-channel-fill" data-channel-fill="${ch}"></div>
          <div class="ledmix-channel-knob" data-channel-knob="${ch}"></div>
        </div>
        <div class="ledmix-channel-zero">0</div>
      </div>
    `;
  },

  getSliderHTML(ch, label) {
    return `
      <div class="ledmix-fader-cell ch-${ch}" data-slider-row="${ch}">
        <div class="ledmix-fader-label">${label}</div>
        <div class="ledmix-fader-value" data-output="${ch}">${this.state.values[ch]}</div>
        <div class="ledmix-fader-slot" data-fader-slot="${ch}" role="slider" aria-label="${label}" aria-valuemin="0" aria-valuemax="255" aria-valuenow="${this.state.values[ch]}" tabindex="0">
          <div class="ledmix-fader-track"></div>
          <div class="ledmix-fader-fill" data-fader-fill="${ch}"></div>
          <div class="ledmix-fader-knob" data-fader-knob="${ch}"></div>
        </div>
        <div class="ledmix-fader-zero">0</div>
      </div>
    `;
  },

  init(root = document) {
    const host = root.querySelector(`#${this.id}`);

    if (!host) {
      return;
    }

    const page = host.closest(".common-lesson-page") || host;
    if(host.dataset.cieBound){this.update(host);return;}host.dataset.cieBound="1";
    const picker=host.querySelector('[data-role="cie-picker"]');
    if(picker){let active=null;const pick=e=>{const p=picker.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=picker.getScreenCTM();if(!m)return;const q=p.matrixTransform(m.inverse());this.selectXY((q.x-48)/420,(410-q.y)/420);this.update(host);};picker.addEventListener("pointerdown",e=>{e.preventDefault();active=e.pointerId;picker.setPointerCapture(active);pick(e)});picker.addEventListener("pointermove",e=>{if(active===e.pointerId)pick(e)});for(const type of ["pointerup","pointercancel","lostpointercapture"])picker.addEventListener(type,()=>active=null);}

    page.querySelectorAll("[data-mode]").forEach((button) => {
      button.addEventListener("click", () => {
        this.state.mode = button.dataset.mode;
        Object.assign(this.state.values, this.modes[this.state.mode].preset);
        this.update(host);
      });
    });

    host.querySelectorAll("[data-channel-slot]").forEach((slot) => {
      const ch = slot.dataset.channelSlot;

      const setFromPointer = (event) => {
        const mode = this.modes[this.state.mode];

        if (!mode.enabled.includes(ch)) {
          return;
        }

        const rect = slot.getBoundingClientRect();
        const y = event.clientY - rect.top;
        const ratio = 1 - Math.max(0, Math.min(1, y / rect.height));

        this.state.values[ch] = this.clamp(ratio * 255);
        this.update(host);
      };

      slot.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        slot.setPointerCapture(event.pointerId);
        setFromPointer(event);
      });

      slot.addEventListener("pointermove", (event) => {
        if (event.buttons !== 1) return;
        event.preventDefault();
        setFromPointer(event);
      });

      slot.addEventListener("keydown", (event) => {
        const mode = this.modes[this.state.mode];

        if (!mode.enabled.includes(ch)) {
          return;
        }

        let delta = 0;

        if (event.key === "ArrowUp") delta = 1;
        if (event.key === "ArrowDown") delta = -1;
        if (event.key === "PageUp") delta = 10;
        if (event.key === "PageDown") delta = -10;
        if (event.key === "Home") {
          this.state.values[ch] = 0;
          this.update(host);
          event.preventDefault();
          return;
        }
        if (event.key === "End") {
          this.state.values[ch] = 255;
          this.update(host);
          event.preventDefault();
          return;
        }

        if (delta !== 0) {
          this.state.values[ch] = this.clamp(this.state.values[ch] + delta);
          this.update(host);
          event.preventDefault();
        }
      });
    });

    this.update(host);
  },

  update(host) {
    const mode = this.modes[this.state.mode];

    const page = host.closest(".common-lesson-page") || host;

    page.querySelectorAll("[data-mode]").forEach((button) => {
      button.classList.toggle("active", button.dataset.mode === this.state.mode);
    });

    host.querySelector('[data-role="mode-title"]').textContent = mode.title;
    host.querySelector('[data-role="mode-text"]').textContent = mode.subtitle;
    const explain = page.querySelector('[data-ledmix-explain]');
    const concept = page.querySelector('[data-ledmix-concept]');
    const teacher = page.querySelector('#ledmix-teacher-speech');
    const teaching = {
      rgb: ['RGBの光を重ねると白に近い光を作れます。ただし白く見えることと演色性は別です。','まずR・G・Bを1本ずつ下げてみよう。色がどう変わる？ 次にRGBWと比べてみよう。'],
      rgbw: ['Whiteを加えると白や淡色の混色の選択肢が増えます。白の色味や演色性は灯具によって異なります。','RGBを下げてWhiteだけを上げてみよう。色の地図と混色結果を見比べてね。'],
      whiteTemp: ['Warm Whiteは暖かい白、Cool Whiteは青白い方向の光。白の色味を調整できます。','WWとCWを交互に上げてみよう。舞台の朝と夕方では、どちらの白を使いたい？'],
      rgbal: ['AmberとLimeは赤〜黄、黄緑〜淡色方向の混色を補います。効果は実機の分光特性によります。','AmberとLimeを1本ずつ動かして、現在色がどちらへ移動するか見てみよう。'],
      seven: ['多色LEDは混色の選択肢を増やします。これは9CHの比較モデルで、実機の構成や色域は機種ごとに異なります。','同じような色を別のチャンネルの組み合わせで作ってみよう。実機の光の質は照らした物でも確かめてね。']
    }[this.state.mode];
    if(explain) explain.innerHTML=teaching[0].replace(/Warm White|Cool White|White|Amber|Lime|RGB|多色LED|演色性/g,v=>'<b>'+v+'</b>');
    if(concept) concept.innerHTML='<b>色度</b>＝光の色味　<b>色域</b>＝作れる色の範囲<br><b>演色性</b>＝照らされた物の色の見え方。色度図だけでは判断できません。';
    if(teacher) teacher.textContent=teaching[1];

    host.querySelectorAll("[data-channel-row]").forEach((row) => {
      const ch = row.dataset.channelRow;
      const enabled = mode.enabled.includes(ch);
      const value = this.state.values[ch];
      const ratio = Math.max(0, Math.min(1, value / 255));
      const knob = row.querySelector(`[data-channel-knob="${ch}"]`);
      const fill = row.querySelector(`[data-channel-fill="${ch}"]`);
      const slot = row.querySelector(`[data-channel-slot="${ch}"]`);
      const output = row.querySelector(`[data-channel-output="${ch}"]`);

      row.classList.toggle("disabled", !enabled);

      if (output) {
        output.textContent = value;
      }

      if (knob) {
        const slotHeight = slot ? slot.clientHeight : 0;
        const knobHeight = knob ? knob.offsetHeight : 18;
        const travel = Math.max(0, slotHeight - knobHeight);
        knob.style.bottom = `${travel * ratio}px`;
      }

      if (fill) {
        fill.style.height = `${ratio * 100}%`;
      }

      if (slot) {
        slot.setAttribute("aria-valuenow", String(value));
        slot.classList.toggle("disabled", !enabled);
      }
    });

    host.querySelectorAll("[data-point]").forEach((point) => {
      const ch = point.dataset.point;
      point.style.display=mode.enabled.includes(ch)?"":"none";
    });

    const extended = host.querySelector('[data-role="extended-poly"]');
    extended.style.opacity = this.state.mode === "rgb" ? "0" : "1";
    const points = mode.enabled.map(ch => this.mapPoints[ch]).filter(Boolean);
    const sorted = points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const cross = (o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
    const half = list => { const h=[]; for(const p of list){while(h.length>=2 && cross(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p);} return h; };
    const hull = half(sorted).slice(0,-1).concat(half(sorted.slice().reverse()).slice(0,-1));
    extended.setAttribute("points",hull.map(p=>this.plotPair(p)).join(" "));

    const [r, g, b] = this.mixColor();
    const swatch = host.querySelector('[data-role="swatch"]');
    swatch.style.background = `rgb(${r}, ${g}, ${b})`;
    swatch.style.boxShadow = `0 0 0 1px rgba(0,0,0,.65), 0 0 38px rgba(${r},${g},${b},.56)`;

    host.querySelector('[data-role="rgb-readout"]').textContent =
      `rgb(${[r,g,b].map(v=>String(v).padStart(3,"0")).join(",")})`;

    const currentPoint=host.querySelector('[data-role="current-point"]');
    const position=this.mixMapPosition();
    const readout=host.querySelector('[data-role="xy-readout"]');
    if(readout)readout.textContent=position?'x '+position[0].toFixed(3)+' / y '+position[1].toFixed(3)+'　｜　タップ・ドラッグで色を選択':'消灯（色度なし）｜ タップで色を選択';
    if(currentPoint){currentPoint.style.display=position?'':'none';currentPoint.setAttribute('aria-hidden',String(!position));if(position)currentPoint.setAttribute('transform','translate('+this.plotXY(position).join(' ')+')');}
  },

  mixMapPosition(){
    let total=0,x=0,y=0;
    for(const ch of this.modes[this.state.mode].enabled){const w=this.state.values[ch]/255*this.strengths[ch];total+=w;x+=w*this.mapPoints[ch][0];y+=w*this.mapPoints[ch][1];}
    return total>0?[x/total,y/total]:null;
  },
  mixColor(){
    const p=this.mixMapPosition();if(!p)return [0,0,0];
    const level=this.modes[this.state.mode].enabled.reduce((sum,k)=>sum+this.state.values[k]/255*this.strengths[k]*this.mapPoints[k][1],0);
    return this.xyRgb(p[0],p[1],level);
  },

  clamp(value) {
    return Math.max(0, Math.min(255, Math.round(value)));
  }
};
