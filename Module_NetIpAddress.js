/**
 * Module_NetIpAddress.js
 * Network教材：IPアドレス
 *
 * v0.13.1 role color fixed
 * - 右側を Interactive IP Checker 化
 * - IP / Subnet Mask を触って OK / NG / ERROR を確認できる
 */

window.Module_NetIpAddress = {
  id: "net-ip-address",
  title: "IP Address",
  label: "IPアドレス",
  version: "top-style-test-0.15-challenge-guide",

  state: {
    consoleIp: [192, 168, 0, 10],
    nodeAIp: [192, 168, 0, 21],
    nodeBIp: [192, 168, 0, 22],
    mask: [255, 255, 255, 0],
    activeTarget: "nodeA"
  },

  slides: [
    {
        "title": "1. IPアドレスは住所",
        "imageTitle": "国・都道府県・市区町村・番地",
        "pointTitle": "NETWORK / IP ADDRESS POINT 1",
        "pointHead": "IPアドレスは機器の住所",
        "pointText": "IPv4の4組の数字を、国・都道府県・市区町村・番地にたとえてみよう。照明卓やNodeには、それぞれ異なる住所を設定します。",
        "bottomNote": "住所の区切りはたとえです。どこまでを同じ町として見るかはMaskで決まります。",
        "simMode": "address"
    },
    {
        "title": "2. 同じ町内？ 別の町内？",
        "imageTitle": "住所とSubnet Mask",
        "pointTitle": "NETWORK / IP ADDRESS POINT 2",
        "pointHead": "Subnet Maskは住所のどこまでを見るかを決める",
        "pointText": "255.255.255.0なら市区町村まで、255.255.0.0なら都道府県までを見るイメージ。この例では255の部分が同じか確認します。",
        "bottomNote": "全機器共通Mask・同一LAN・ルーターなしの例。",
        "simMode": "same"
    },
    {
        "title": "3. あれ？ 灯具が点かない！",
        "imageTitle": "Maskを変えたときの比較",
        "pointTitle": "NETWORK / IP ADDRESS POINT 3",
        "pointHead": "IPとSubnet Maskを両方確認しよう",
        "pointText": "Node Bだけ別の町内にいる状態で、全機器のMaskを変更するとどうなるかな？ IPアドレスはそのままで比較してみよう。",
        "bottomNote": "Unicastの模式実験。現場では指定されたネットワーク設定に合わせよう。",
        "simMode": "subnet"
    },
    {
        "title": "4. 同じ住所が2つある！",
        "imageTitle": "同じ町内に同じ番地",
        "pointTitle": "NETWORK / IP ADDRESS POINT 4",
        "pointHead": "同じIPアドレスは使わない",
        "pointText": "Node AとNode Bの住所が同じだと、送り先が混乱して通信が不安定になることがあります。",
        "bottomNote": "重複した機器に別々のIPを割り当てよう。",
        "simMode": "duplicate"
    },
    {
        "title": "5. IPv4 と IPv6",
        "imageTitle": "2つの住所方式",
        "pointTitle": "NETWORK / IP ADDRESS POINT 5",
        "pointHead": "照明機器の対応を確認しよう",
        "pointText": "IPv4は32bit、IPv6は128bit。両方に対応する機器もあります。卓とNodeで共通のIP方式を使えるか確認しよう。",
        "bottomNote": "IP方式だけの比較です。照明プロトコルとIP設定も確認しよう。",
        "simMode": "version"
    }
],

  getHTML() {
    return `
      <section class="net-ip-root" id="${this.id}">
        ${this.getHeaderHTML()}
        ${this.getStageHTML()}
      </section>
    `;
  },

  getHeaderHTML() {
    return `
      <header class="net-ip-titlebar">
        <div>
          <h1>IP Address｜IPアドレス</h1>
          <p>照明卓・Node・PCが同じネットワークで通信するための住所を理解する。</p>
        </div>
      </header>
    `;
  },

  getStageHTML() {
    const firstSlide = this.slides[0];

    return `
      <div class="net-ip-stage">
        ${this.getLeftPaneHTML(firstSlide, 0)}
        ${this.getRightPaneHTML(firstSlide.simMode)}
      </div>
    `;
  },

  getLeftPaneHTML(slide, index) {
    return `
      <div class="net-ip-left">
        ${this.getSlideHeadHTML(slide)}
        ${this.getLessonVisualHTML(slide, index)}
      </div>
    `;
  },

  getSlideHeadHTML(slide) {
    return `
      <div class="slide-head">
        <h2 data-role="slide-title">${slide.title}</h2>

        <div class="slide-pager" aria-label="IP教材ページ切替">
          ${this.getPagerButtonsHTML()}
        </div>
      </div>
    `;
  },

  getPagerButtonsHTML() {
    return this.slides
      .map((_, index) => {
        const activeClass = index === 0 ? "active" : "";

        return `
          <button class="slide-btn ${activeClass}" data-slide="${index}">
            ${index + 1}
          </button>
        `;
      })
      .join("");
  },

  getLessonVisualHTML(slide, index) {
    return `
      <div class="lesson-visual-card image-asset-card">
        <div class="visual-number" data-role="visual-number">${index + 1}</div>

        <div class="visual-caption">
          <b data-role="image-title">${slide.imageTitle}</b>
        </div>

        <div class="comic-board image-comic-board" data-role="comic-board">
          ${this.getComicHTML(slide.simMode)}
        </div>
      </div>
    `;
  },

  getPointCardHTML(slide) {
    return `
      <div class="point-card">
        <div class="point-label" data-role="point-title">
          ${slide.pointTitle}
        </div>

        <h3 data-role="point-head">
          ${slide.pointHead}
        </h3>

        <p data-role="point-text">
          ${slide.pointText}
        </p>

        <div class="bottom-note" data-role="bottom-note">
          ${slide.bottomNote}
        </div>
      </div>
    `;
  },

  getComicHTML(mode) {
    if (mode === "version") return this.getVersionVisualHTML();
    const imageMap = {
      address: "assets/net/net_ip_01_address.webp",
      same: "assets/net/net_ip_02_same_network.webp",
      subnet: "assets/net/net_ip_03_subnet_mask.webp",
      duplicate: "assets/net/net_ip_04_duplicate.webp"
    };

    const altMap = {
      address: "IPアドレスの住所札を配るイラスト",
      same: "Node Bだけ別の町内にいるイラスト",
      subnet: "Maskを変えると見える範囲が変わるイラスト",
      duplicate: "同じ住所札が2枚あって混乱するイラスト"
    };

    const src = imageMap[mode] || imageMap.address;
    const alt = altMap[mode] || "IPアドレス教材イラスト";

    return `
      <img
        class="lesson-comic-image"
        src="${src}"
        alt="${alt}"
        loading="eager"
      />
    `;
  },

  getAddressComicHTML() {
    return `
      <div class="teacher-card">
        <div class="avatar">卓</div>
        <div class="bubble">みんなに住所をつけるよ！</div>
      </div>

      <div class="mini-devices">
        <div>
          <b>Console</b>
          <code>192.168.0.10</code>
        </div>

        <div>
          <b>Node A</b>
          <code>192.168.0.21</code>
        </div>

        <div>
          <b>PC</b>
          <code>192.168.0.50</code>
        </div>
      </div>

      <div class="comic-note">
        IPアドレス＝ネットワーク上の住所
      </div>
    `;
  },

  getSameNetworkComicHTML() {
    return `
      <div class="teacher-card">
        <div class="avatar">確認</div>
        <div class="bubble">Mask込みで同じ範囲を見るよ！</div>
      </div>

      <div class="mini-devices">
        <div class="ok">
          <b>Console</b>
          <code>192.168.0.10</code>
        </div>

        <div class="ok">
          <b>Node A</b>
          <code>192.168.0.21</code>
        </div>

        <div class="ng">
          <b>Node B</b>
          <code>192.168.1.21</code>
        </div>
      </div>

      <div class="comic-note">
        Subnet Mask：255.255.255.0
      </div>
    `;
  },

  getSubnetComicHTML() {
    return `
      <div class="teacher-card">
        <div class="avatar">Mask</div>
        <div class="bubble">255.255.255.0 は前3つを見る！</div>
      </div>

      <div class="subnet-strip">
        <span class="hi">192</span>
        <span class="hi">168</span>
        <span class="hi">0</span>
        <span>10</span>
      </div>

      <div class="mask-strip">
        <span>255</span>
        <span>255</span>
        <span>255</span>
        <span>0</span>
      </div>

      <div class="comic-note">
        同じネットワークを見るための物差し
      </div>
    `;
  },

  getDuplicateComicHTML() {
    return `
      <div class="teacher-card">
        <div class="avatar">重複</div>
        <div class="bubble">同じ住所が2台あるぞ！</div>
      </div>

      <div class="mini-devices">
        <div class="ng">
          <b>Node A</b>
          <code>192.168.0.21</code>
        </div>

        <div class="ng">
          <b>Node B</b>
          <code>192.168.0.21</code>
        </div>

        <div class="ok">
          <b>Console</b>
          <code>192.168.0.10</code>
        </div>
      </div>

      <div class="comic-note">
        同じIPは通信不安定の原因
      </div>
    `;
  },

  getRightPaneHTML(simMode) {
    return `
      <div class="net-ip-right">
        <div class="sim-frame">
          <div class="grid-bg"></div>

          <div class="interactive-layer" data-role="interactive-layer">
            ${this.getInteractiveHTML(simMode)}
          </div>
        </div>
      </div>
    `;
  },

  init(root = document) {
    const host = root.querySelector(`#${this.id}`);

    if (!host) {
      return;
    }

    const activeButton = host.querySelector('.slide-btn.active');
    const index = activeButton ? Number(activeButton.dataset.slide) : 0;
    this.updateLessonChrome(host, this.slides[index] || this.slides[0]);
    this.bindSlideButtons(host);
    this.bindInteractive(host);
    this.updateInteractive(host);
  },

  bindSlideButtons(host) {
    const buttons = host.querySelectorAll(".slide-btn");

    buttons.forEach((button) => {
      if (button.dataset.networkSlideBound) return;
      button.dataset.networkSlideBound = "true";
      button.addEventListener("click", () => {
        const index = Number(button.dataset.slide);

        this.renderSlide(host, index);

        buttons.forEach((btn) => {
          btn.classList.toggle("active", btn === button);
        });

        this.bindInteractive(host);
        this.updateInteractive(host);
      });
    });
  },

  bindInteractive(host) {
    host.querySelectorAll("[data-ip-version]").forEach(select => {
      if (select.dataset.networkVersionBound) return;
      select.dataset.networkVersionBound = "true";
      select.addEventListener("change", () => {
        this.versionState[select.dataset.ipVersion] = select.value;
        this.updateVersionResult(host);
      });
    });
    const inputs = host.querySelectorAll("[data-ip-field]");
    const presetButtons = host.querySelectorAll("[data-preset]");
    const targetButtons = host.querySelectorAll("[data-target]");

    inputs.forEach((input) => {
      if (input.dataset.networkInputBound) return;
      input.dataset.networkInputBound = "true";
      input.addEventListener("input", () => {
        const group = input.dataset.group;
        const index = Number(input.dataset.index);
        const value = this.clampOctet(Number(input.value));

        input.value = value;
        this.state[group][index] = value;
        this.updateInteractive(host);
      });
    });

    presetButtons.forEach((button) => {
      if (button.dataset.networkPresetBound) return;
      button.dataset.networkPresetBound = "true";
      button.addEventListener("click", () => {
        this.applyPreset(button.dataset.preset);
        this.renderInteractiveOnly(host);
      });
    });

    targetButtons.forEach((button) => {
      if (button.dataset.networkTargetBound) return;
      button.dataset.networkTargetBound = "true";
      button.addEventListener("click", () => {
        this.state.activeTarget = button.dataset.target;
        this.updateInteractive(host);
      });
    });
  },

  renderSlide(host, index) {
    const slide = this.slides[index];
    // Each challenge starts in the state shown in its illustration.
    const preset = {address:"normal",same:"differentNetwork",subnet:"differentNetwork",duplicate:"duplicate"}[slide.simMode];
    if (preset) this.applyPreset(preset);
    if (slide.simMode === "version") this.versionState = {console:"v4",node:"v4"};

    host.querySelector('[data-role="slide-title"]').textContent =
      slide.title;

    host.querySelector('[data-role="visual-number"]').textContent =
      String(index + 1);

    host.querySelector('[data-role="image-title"]').textContent =
      slide.imageTitle;

    this.updateLessonChrome(host, slide);

    host.querySelector('[data-role="comic-board"]').innerHTML =
      this.getComicHTML(slide.simMode);

    host.querySelector('[data-role="interactive-layer"]').innerHTML =
      this.getInteractiveHTML(slide.simMode);
  },

  renderInteractiveOnly(host) {
    const activeButton = host.querySelector(".slide-btn.active");
    const index = activeButton ? Number(activeButton.dataset.slide) : 0;
    const slide = this.slides[index];

    host.querySelector('[data-role="interactive-layer"]').innerHTML =
      this.getInteractiveHTML(slide.simMode);

    this.bindInteractive(host);
    this.updateInteractive(host);
  },

  updateInteractive(host) {
    if (host.querySelector("[data-version-result]")) { this.updateVersionResult(host); return; }
    const status = this.getNetworkStatus();

    this.updateIpText(host);
    this.updateResult(host, status);
    this.updateLines(host, status);
    this.updateTargetButtons(host);
    this.updateFixtureStatus(host, status);
  },

  updateIpText(host) {
    const map = {
      consoleIpText: this.ipToString(this.state.consoleIp),
      nodeAIpText: this.ipToString(this.state.nodeAIp),
      nodeBIpText: this.ipToString(this.state.nodeBIp),
      maskText: this.ipToString(this.state.mask),
      networkText: this.getNetworkPartText(this.state.consoleIp, this.state.mask)
    };

    Object.entries(map).forEach(([role, text]) => {
      host.querySelectorAll(`[data-role="${role}"]`).forEach((el) => {
        el.textContent = text;
      });
    });
  },

  updateResult(host, status) {
    const page = host.closest(".common-lesson-page") || host;
    const teacher = page.querySelector("#netipaddress-teacher-speech");

    if (!teacher) {
      return;
    }

    const mode = this.slides[Number(host.querySelector(".slide-btn.active")?.dataset.slide || 0)]?.simMode;
    teacher.dataset.status = status.kind;
    teacher.innerHTML = `
      <strong class="ip-teacher-status ${status.kind}">${status.title}</strong>
      <span>${mode === "subnet" && status.kind === "ok" ? "Maskだけ変えて、通信範囲が変わったね。現場では指定のIP・Maskに合わせよう。" : status.message}</span>
    `;
  },

  updateLines(host, status) {
    const aLine = host.querySelector('[data-role="line-a"]');
    const bLine = host.querySelector('[data-role="line-b"]');
    const aNode = host.querySelector('[data-role="node-a-box"]');
    const bNode = host.querySelector('[data-role="node-b-box"]');
    const aPacket = host.querySelector('[data-role="packet-a"]');
    const bPacket = host.querySelector('[data-role="packet-b"]');

    if (!aLine || !bLine || !aNode || !bNode) {
      return;
    }

    aLine.className = `interactive-line line-a ${status.nodeAClass}`;
    bLine.className = `interactive-line line-b ${status.nodeBClass}`;
    aNode.className = `interactive-node node-a ${status.nodeAClass}`;
    bNode.className = `interactive-node node-b ${status.nodeBClass}`;

    if (aPacket) {
      aPacket.className = this.getPacketClassName("packet-to-a", status.nodeAClass, "A");
      aPacket.textContent = this.getPacketLabel(status.nodeAClass, "A");
    }

    if (bPacket) {
      bPacket.className = this.getPacketClassName("packet-to-b", status.nodeBClass, "B");
      bPacket.textContent = this.getPacketLabel(status.nodeBClass, "B");
    }
  },

  getPacketClassName(baseClass, statusClass) {
    if (statusClass === "ng") {
      return `packet-dot ${baseClass} blocked`;
    }

    if (statusClass === "error") {
      return `packet-dot ${baseClass} error-packet`;
    }

    return `packet-dot ${baseClass} ok-packet`;
  },

  getPacketLabel(statusClass, defaultLabel) {
    if (statusClass === "error") {
      return "?";
    }

    return defaultLabel;
  },

  updateTargetButtons(host) {
    host.querySelectorAll("[data-target]").forEach((button) => {
      button.classList.toggle(
        "active",
        button.dataset.target === this.state.activeTarget
      );
    });
  },


  versionState: {console:"v4",node:"dual"},

  getVersionVisualHTML() {
    return `<div class="ip-version-visual">
      <section><h3>IPv4 <span>32bit</span></h3><div class="ip-version-groups">${[192,168,0,10].map(x=>`<b>${x}</b>`).join("")}</div><p>8bit × 4組・10進数</p></section>
      <section><h3>IPv6 <span>128bit</span></h3><div class="ip-version-groups v6">${["2001","0db8","0000","0000","0000","0000","0000","0010"].map(x=>`<b>${x}</b>`).join("")}</div><p>16bit × 8組・16進数</p><p>省略表記：2001:db8::10（説明用アドレス）</p></section>
    </div>`;
  },

  getVersionControlsHTML() {
    const selector = (key,label) => `<label>${label}<select data-ip-version="${key}">${[["v4","IPv4のみ"],["v6","IPv6のみ"],["dual","両方に対応"]].map(([v,t])=>`<option value="${v}" ${this.versionState[key]===v?"selected":""}>${t}</option>`).join("")}</select></label>`;
    return `<div class="ip-version-lab"><h3>CHALLENGE 5｜機器の対応を変えてみよう</h3><div class="ip-version-devices">${selector("console","照明卓")}<span aria-hidden="true">↔</span>${selector("node","Node")}</div><div class="ip-version-path" data-version-path></div><div class="ip-version-result" data-version-result role="status"></div><p>同じLANに接続し、変換機器なしとした模式モデル。IPの対応だけを比較します。</p></div>`;
  },

  getVersionCompatibility(a,b) {
    const supported = {v4:["IPv4"],v6:["IPv6"],dual:["IPv4","IPv6"]};
    return (supported[a]||[]).filter(v=>(supported[b]||[]).includes(v));
  },

  updateVersionResult(host) {
    const result = host.querySelector("[data-version-result]");
    if (!result) return;
    const common = this.getVersionCompatibility(this.versionState.console,this.versionState.node);
    const path = host.querySelector("[data-version-path]");
    const ok = common.length>0;
    result.textContent = ok ? "共通のIP方式："+common.join("・") : "共通のIP方式なし";
    result.dataset.status = ok?"ok":"ng";
    if(path) path.textContent = ok ? "Console ━ "+common.join(" / ")+" ━ Node" : "Console ━ × ━ Node";
    const teacher = (host.closest(".common-lesson-page")||host).querySelector("#netipaddress-teacher-speech");
    if(teacher) teacher.textContent = ok ? "共通のIP方式が見つかったね。次は照明プロトコルとIP設定が対応しているか確認しよう。" : "LANケーブルがつながっていても、共通のIP方式がなければ直接IP通信できないよ。";
  },

  getInteractiveHTML(mode) {
    if (mode === "version") return this.getVersionControlsHTML();
    return `
      <div class="interactive-root mode-${mode}">
        <div class="interactive-main">
          ${this.getInputPanelHTML(mode)}
          <div class="interactive-diagram-wrap">
            ${this.getNetworkDiagramHTML(mode)}
          </div>
        </div>
      </div>
    `;
  },

  getCheckerTitles(mode) {
    const titles = {
      address: ["IP ADDRESS CHECKER", "IPはネットワーク上の住所"],
      same: ["SAME NETWORK CHECK", "同じネットワークにいるか判定する"],
      subnet: ["SUBNET MASK CHECK", "Maskが見る範囲を決める"],
      duplicate: ["IP DUPLICATE CHECK", "同じIPが2台ないか確認する"],
      version: ["IPv4 / IPv6", "機器が共通のIP方式に対応しているか"]
    };

    return titles[mode] || titles.address;
  },

  getCheckerTitleHTML(mode = "address") {
    const [title, sub] = this.getCheckerTitles(mode);
    return `
      <div class="net-ip-checker-title" aria-label="IP判定モード">
        <b data-role="checker-title">${title}</b>
        <span data-role="checker-sub">${sub}</span>
      </div>
    `;
  },

  updateLessonChrome(host, slide) {
    const page = host.closest(".common-lesson-page") || host;
    const explain = page.querySelector("#netipaddress-common-explain");
    const checkerTitle = page.querySelector('[data-role="checker-title"]');
    const checkerSub = page.querySelector('[data-role="checker-sub"]');
    const [title, sub] = this.getCheckerTitles(slide.simMode);

    if (checkerTitle) checkerTitle.textContent = title;
    if (checkerSub) checkerSub.textContent = sub;
    if (explain) {
      explain.innerHTML = `
        <div class="network-panel-title">${slide.pointHead}</div>
        <div class="network-panel-body">${slide.pointText}</div>
        <div class="network-panel-map">${slide.bottomNote}</div>
      `;
    }
  },


  getChallengeHTML(mode) {
    const challenges = {
      address: {
        title: "CHALLENGE 1",
        action: "Console / Node A / Node B の数字を変えてみる",
        goal: "機器ごとに違う住所を持つことを確認する",
        hint: "最後の数字を変える"
      },
      same: {
        title: "CHALLENGE 2",
        action: "Node B の3番目の数字を変えてみる",
        goal: "別ネットワークになると NG になることを確認する",
        hint: "プリセット：別ネットワーク"
      },
      subnet: {
        title: "CHALLENGE 3",
        action: "Mask を 255.255.255.0 から 255.255.0.0 に変える",
        goal: "見える範囲が広がることを確認する",
        hint: "IPはそのまま、Maskだけ変更"
      },
      duplicate: {
        title: "CHALLENGE 4",
        action: "Node B の最後の数字を22に戻してみる",
        goal: "IP重複を解消できることを確認する",
        hint: "プリセット：IP重複"
      }
    };

    const item = challenges[mode] || challenges.address;

    return `
      <div class="sim-challenge">
        <div class="challenge-badge">${item.title}</div>
        <div class="challenge-main">
          <b>${item.action}</b>
          <span>${item.goal}</span>
        </div>
        <div class="challenge-hint">${item.hint}</div>
      </div>
    `;
  },

  getInteractiveHeaderHTML(mode) {
    const [title, sub] = this.getCheckerTitles(mode);

    return `
      <div class="interactive-header">
        <b>${title}</b>
        <span>${sub}</span>
      </div>
    `;
  },

  getInputPanelHTML(mode) {
    const modeHelp = {
      address: "各機器のIPを触って、住所が変わることを確認する。",
      same: "NodeのIPを変えると、同じ範囲かどうかが変わる。",
      subnet: "Maskを変えると、見る範囲が変わる。",
      duplicate: "Node A と Node B を同じIPにすると ERROR になる。"
    };
    const challenge = this.getChallengeData(mode);

    return `
      <div class="ip-control-panel role-input">
        <div class="control-title">
          <b>IP INPUT <em>${challenge.title}</em></b>
          <span>${challenge.action}｜${modeHelp[mode]}</span>
        </div>

        <div class="input-rows">
          ${this.getIpRowHTML("Console", "consoleIp", this.state.consoleIp)}
          ${this.getIpRowHTML("Node A", "nodeAIp", this.state.nodeAIp)}
          ${this.getIpRowHTML("Node B", "nodeBIp", this.state.nodeBIp)}
          ${this.getIpRowHTML("Subnet", "mask", this.state.mask)}
        </div>

        <div class="subnet-readout role-subnet">
          <span>Subnet Mask</span>
          <b data-role="maskText">${this.ipToString(this.state.mask)}</b>
          <em>ネットワーク：<i data-role="networkText">${this.getNetworkPartText(this.state.consoleIp, this.state.mask)}</i></em>
        </div>

        <div class="preset-row">
          <button data-preset="normal">正常</button>
          <button data-preset="differentNetwork">別ネットワーク</button>
          <button data-preset="duplicate">IP重複</button>
          <button data-preset="mask16">Mask /16</button>
          <button data-preset="${mode === "subnet" ? "mask24" : "reset"}">${mode === "subnet" ? "Mask /24" : "初期化"}</button>
        </div>
      </div>
    `;
  },

  getChallengeData(mode) {
    const challenges = {
      address: {
        title: "CHALLENGE 1",
        action: "各機器の最後の数字を変えてみる",
        goal: "機器ごとに違う住所を持つことを確認する",
        hint: "最後の数字を変える"
      },
      same: {
        title: "CHALLENGE 2",
        action: "Node B を 192.168.1.22 にしてみる",
        goal: "別ネットワークになると NG になることを確認する",
        hint: "プリセット：別ネットワーク"
      },
      subnet: {
        title: "CHALLENGE 3",
        action: "Mask /16 と /24 を切り替えてみる",
        goal: "見える範囲が広がることを確認する",
        hint: "プリセット：Mask /16"
      },
      duplicate: {
        title: "CHALLENGE 4",
        action: "Node A と Node B を同じIPにしてみる",
        goal: "ERROR：IP重複になることを確認する",
        hint: "プリセット：IP重複"
      }
    };

    return challenges[mode] || challenges.address;
  },

  getIpRowHTML(label, group, values) {
    return `
      <div class="ip-row-control ${this.getIpRowRoleClass(label)}">
        <label>${label}</label>

        <div class="octet-inputs">
          ${values
            .map((value, index) => {
              return `
                <input
                  type="number"
                  min="0"
                  max="255"
                  step="1"
                  value="${value}"
                  data-ip-field
                  data-group="${group}"
                  data-index="${index}"
                />
              `;
            })
            .join("<span>.</span>")}
        </div>
      </div>
    `;
  },

  getIpRowRoleClass(label) {
    if (label === "Console") {
      return "row-console";
    }

    if (label === "Node A" || label === "Node B") {
      return "row-node";
    }

    return "row-subnet";
  },

  getNetworkDiagramHTML(mode) {
    return `
      <div class="interactive-diagram role-diagram">
        <div class="diagram-console role-console">
          <b>CONSOLE</b>
          <span data-role="consoleIpText">${this.ipToString(this.state.consoleIp)}</span>
        </div>

        <div class="judge-block role-check">
          <b>CHECK</b>
          <span>Mask：<i data-role="maskText">${this.ipToString(this.state.mask)}</i></span>
          <em>Network：<i data-role="networkText">${this.getNetworkPartText(this.state.consoleIp, this.state.mask)}</i></em>
        </div>

        <div class="interactive-node node-a" data-role="node-a-box">
          <b>NODE A</b>
          <span data-role="nodeAIpText">${this.ipToString(this.state.nodeAIp)}</span>
          <button data-target="nodeA">Aを判定</button>${mode === "subnet" ? '<span data-fixture="a" aria-live="polite">灯具 A</span>' : ""}
        </div>

        <div class="interactive-node node-b" data-role="node-b-box">
          <b>NODE B</b>
          <span data-role="nodeBIpText">${this.ipToString(this.state.nodeBIp)}</span>
          <button data-target="nodeB">Bを判定</button>${mode === "subnet" ? '<span data-fixture="b" aria-live="polite">灯具 B</span>' : ""}
        </div>

        <div class="interactive-line line-console"></div>
        <div class="interactive-line line-a" data-role="line-a"></div>
        <div class="interactive-line line-b" data-role="line-b"></div>

        <div class="packet-dot packet-to-check">IP</div>
        <div class="packet-dot packet-to-a" data-role="packet-a">A</div>
        <div class="packet-dot packet-to-b" data-role="packet-b">B</div>
      </div>
    `;
  },

  updateFixtureStatus(host,status) {
    for (const [key,cls] of [["a",status.nodeAClass],["b",status.nodeBClass]]) {
      const el=host.querySelector(`[data-fixture="${key}"]`);
      if(el) {
        el.textContent = cls === "ok" ? "● 点灯（模式）" : cls === "error" ? "？ 不安定" : "○ 不点灯（模式）";
        el.dataset.status=cls;
      }
    }
  },

  getResultHTML() {
    return `
      <div class="interactive-result wait" data-role="interactive-result">
        <b>CHECK</b>
        <span>IPを変更すると判定が変わります。</span>
      </div>
    `;
  },

  getNetworkStatus() {
    const {consoleIp, nodeAIp: nodeA, nodeBIp: nodeB, mask, activeTarget} = this.state;
    const result = (kind, title, message, nodeAClass, nodeBClass) =>
      ({kind, title, message, nodeAClass, nodeBClass});
    const prefix = this.maskPrefix(mask);
    if (prefix === null) return result("error", "ERROR：Maskの設定を確認",
      "Maskは左から1が連続する形にします。例：255.255.255.0。", "ng", "ng");
    if (prefix === 0 || prefix > 30) return result("ng", "この教材の対象外のMask",
      "この教材は3台の機器を同一LANで使う例です。/0・/31・/32は対象外です。", "ng", "ng");
    const ca = this.sameIp(consoleIp,nodeA), cb = this.sameIp(consoleIp,nodeB), ab = this.sameIp(nodeA,nodeB);
    const valid = ip => this.isHostAddress(ip,mask);
    const consoleValid = valid(consoleIp);
    const cls = (ip, conflict) => conflict ? "error" : !consoleValid || !valid(ip) ? "error" :
      this.sameNetwork(consoleIp,ip,mask) ? "ok" : "ng";
    const ac = cls(nodeA,ca||cb||ab), bc = cls(nodeB,ca||cb||ab);
    if (ca || cb || ab) return result("error","ERROR：IPが重複しています",
      this.getDuplicateMessage(ca,cb,ab)+" 重複を解消してから再判定しよう。",ac,bc);
    if (!consoleValid || !valid(nodeA) || !valid(nodeB)) {
      const invalid = [[consoleIp,"Console"],[nodeA,"Node A"],[nodeB,"Node B"]].filter(([ip])=>!valid(ip)).map(([,name])=>name);
      return result("error","ERROR：機器のIPを確認",
        invalid.join("・")+" に通常の機器用として使えないアドレスがあります。ネットワーク番号やBroadcastアドレスなどは避けよう。",ac,bc);
    }
    const name = activeTarget === "nodeA" ? "Node A" : "Node B";
    const selected = activeTarget === "nodeA" ? ac : bc;
    return selected === "ok" ?
      result("ok","OK：同一ネットワーク",name+" はConsoleと同じ範囲です。次はリンク・Universe・送受信設定を確認しよう。",ac,bc) :
      result("ng","NG：別ネットワーク",name+" はConsoleと別の範囲です。この教材のルーターなしの接続では直接通信できません。",ac,bc);
  },

  getDuplicateMessage(duplicateConsoleA, duplicateConsoleB, duplicateAB) {
    if (duplicateConsoleA) {
      return "Console と Node A が同じIPです。";
    }

    if (duplicateConsoleB) {
      return "Console と Node B が同じIPです。";
    }

    if (duplicateAB) {
      return "Node A と Node B が同じIPです。";
    }

    return "同じIPを持つ機器があります。";
  },

  applyPreset(name) {
    const presets = {
      normal: {
        consoleIp: [192, 168, 0, 10],
        nodeAIp: [192, 168, 0, 21],
        nodeBIp: [192, 168, 0, 22],
        mask: [255, 255, 255, 0],
        activeTarget: "nodeA"
      },
      differentNetwork: {
        consoleIp: [192, 168, 0, 10],
        nodeAIp: [192, 168, 0, 21],
        nodeBIp: [192, 168, 1, 22],
        mask: [255, 255, 255, 0],
        activeTarget: "nodeB"
      },
      duplicate: {
        consoleIp: [192, 168, 0, 10],
        nodeAIp: [192, 168, 0, 21],
        nodeBIp: [192, 168, 0, 21],
        mask: [255, 255, 255, 0],
        activeTarget: "nodeB"
      },
      reset: {
        consoleIp: [192, 168, 0, 10],
        nodeAIp: [192, 168, 0, 21],
        nodeBIp: [192, 168, 0, 22],
        mask: [255, 255, 255, 0],
        activeTarget: "nodeA"
      }
    };

    // Mask comparison changes ONLY the shared mask, never a device address.
    if (name === "mask16" || name === "mask24") {
      this.state.mask = name === "mask16" ? [255,255,0,0] : [255,255,255,0];
      return;
    }
    if (presets[name]) Object.assign(this.state, presets[name]);
  },

  sameIp(a, b) {
    return a.every((value, index) => value === b[index]);
  },

  maskPrefix(mask) {
    if (!Array.isArray(mask) || mask.length !== 4 || mask.some(n=>!Number.isInteger(n)||n<0||n>255)) return null;
    const bits = mask.map(n=>n.toString(2).padStart(8,"0")).join("");
    return /^1*0*$/.test(bits) ? bits.indexOf("0") === -1 ? 32 : bits.indexOf("0") : null;
  },

  sameNetwork(a, b, mask) {
    return this.maskPrefix(mask) !== null && a.every((value,index)=>
      (value & mask[index]) === (b[index] & mask[index]));
  },

  getNetworkPartText(ip, mask) {
    const prefix = this.maskPrefix(mask);
    return prefix === null ? "Mask不正" : ip.map((n,i)=>n & mask[i]).join(".") + "/" + prefix;
  },

  isHostAddress(ip, mask) {
    if (ip.length !== 4 || ip.some(n=>!Number.isInteger(n)||n<0||n>255)) return false;
    if (ip[0] === 0 || ip[0] === 127 || ip[0] >= 224) return false;
    const host = ip.map((n,i)=>n & (255-mask[i]));
    return !host.every(n=>n===0) && !host.every((n,i)=>n===255-mask[i]);
  },

  ipToString(ip) {
    return ip.join(".");
  },

  clampOctet(value) {
    if (!Number.isFinite(value)) {
      return 0;
    }

    return Math.max(0, Math.min(255, Math.trunc(value)));
  }
};
