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
        "pointHead": "IPアドレスは機器の住所",
        "pointText": "IPv4の4組の数字を、国・都道府県・市区町村・番地にたとえてみよう。照明卓やNodeには、それぞれ異なる住所を設定します。",
        "bottomNote": "住所の区切りはたとえです。どこまでを同じ町として見るかはMaskで決まります。",
        "simMode": "address"
    },
    {
        "title": "2. 同じ町内？ 別の町内？",
        "pointHead": "Subnet Maskは住所のどこまでを見るかを決める",
        "pointText": "255.255.255.0なら市区町村まで、255.255.0.0なら都道府県までを見るイメージ。この例では255の部分が同じか確認します。",
        "bottomNote": "全機器共通のMaskで、同じLAN内を比較します。NodeはLANと灯具のDMXをつなぐ機器です。",
        "simMode": "same"
    },
    {
        "title": "3. あれ？ 灯具が点かない！",
        "pointHead": "IPとSubnet Maskを両方確認しよう",
        "pointText": "Node Bだけ別の町内にいる状態で、全機器のMaskを変更するとどうなるかな？ IPアドレスはそのままで比較してみよう。",
        "bottomNote": "同じLAN・ルーターなしのUnicastを比較します。Switchから各NodeへLANでつなぎ、Nodeから灯具へはDMXを送ります。現場では指定のIP・Maskに合わせよう。",
        "simMode": "subnet"
    },
    {
        "title": "4. 同じ住所が2つある！",
        "pointHead": "同じIPアドレスは使わない",
        "pointText": "Node AとNode Bの住所が同じだと、送り先が混乱して通信が不安定になることがあります。",
        "bottomNote": "Node AとBに別々のIPを設定しよう。NodeはLANと灯具のDMXをつなぐ機器です。",
        "simMode": "duplicate"
    },
    {
        "title": "5. IPv4 と IPv6",
        "pointHead": "照明機器の対応を確認しよう",
        "pointText": "IPv4は32bit、IPv6は128bit。両方に対応する機器もあります。卓とNodeで共通のIP方式を使えるか確認しよう。",
        "bottomNote": "NodeはLANと灯具のDMXをつなぐ機器です。卓とNodeに共通のIP方式があっても、照明プロトコルとIP設定の確認が必要です。",
        "simMode": "version"
    }
],

  getHTML() {
    return `
      <section class="net-ip-root" id="${this.id}">
        ${this.getStageHTML()}
      </section>
    `;
  },

  getStageHTML() {
    const firstSlide = this.slides[0];

    return `
      <div class="net-ip-stage">
        ${this.getLeftPaneHTML(firstSlide)}
        ${this.getRightPaneHTML(firstSlide.simMode)}
      </div>
    `;
  },

  getLeftPaneHTML(slide) {
    return `
      <div class="net-ip-left">
        ${this.getSlideHeadHTML(slide)}
        <div class="image-comic-board" data-role="comic-board" aria-label="挿絵。左右スワイプで問題を切り替え">
          ${this.getComicHTML(slide.simMode)}
        </div>
        <section class="ip-guide common-bottom-card" aria-labelledby="ip-guide-title">
          ${window.NextUiLessonShell.teacherImage()}
          <div class="common-teacher-speech" id="netipaddress-teacher-speech" role="status"></div>
          <div class="ip-guide-scroll common-explain-list" tabindex="0"
               role="region" aria-labelledby="ip-guide-title"><div class="ip-guide-copy"></div></div>
          <div class="ip-guide-elevator">
            <input type="range" min="0" max="0" value="0" aria-label="解説のスクロール位置" aria-orientation="vertical">
            <button type="button" aria-label="解説の続きを表示">↓ 続き</button>
          </div>
        </section>
      </div>
    `;
  },

  getSlideHeadHTML(slide) {
    return `
      <div class="slide-head">
        <h2 data-role="slide-title">${this.getSlideTitle(slide)}</h2>

        <div class="slide-pager" aria-label="IP教材ページ切替">
          <span class="ip-swipe-hint">↔ スワイプ</span>
          ${this.getPagerButtonsHTML()}
        </div>
      </div>
    `;
  },

  getSlideTitle(slide) {
    return `CHALLENGE ${slide.title.replace(". ", "｜")}`;
  },

  getPagerButtonsHTML() {
    return this.slides
      .map((_, index) => {
        const activeClass = index === 0 ? "active" : "";

        return `
          <button class="slide-btn ${activeClass}" type="button" data-slide="${index}" aria-pressed="${index === 0}" aria-label="CHALLENGE ${index + 1}">
            ${index + 1}
          </button>
        `;
      })
      .join("");
  },

  getEquipmentImage(device, className = "") {
    const file = device === "console" ? "network_console.webp" : "network_dmx_node.webp";
    return `<img class="${className}" src="assets/net/${file}" alt="" draggable="false">`;
  },

  getComicHTML(mode) {
    const imageMap = {
      address: "assets/net/net_ip_01_address_v2.webp",
      same: "assets/net/net_ip_02_same_network_v2.webp",
      subnet: "assets/net/net_ip_03_subnet_mask_v2.webp",
      duplicate: "assets/net/net_ip_04_duplicate_v2.webp",
      version: "assets/net/net_ip_05_version_v2.webp"
    };

    const altMap = {
      address: "IPアドレスの住所札を配るイラスト",
      same: "Node Bだけ別の町内にいるイラスト",
      subnet: "Maskを変えると見える範囲が変わるイラスト",
      duplicate: "同じ住所札が2枚あって混乱するイラスト",
      version: "IPv4とIPv6の住所表記と、照明卓とNodeの対応方式を比べるイラスト"
    };

    const src = imageMap[mode] || imageMap.address;
    const alt = altMap[mode] || "IPアドレス教材イラスト";

    // Positions are measured on a 480 × 320 view of each original illustration.
    // The actual Network Switch in questions 3 and 4 stays visible.
    const equipment = {
      address: [
        ["console",143,191,113,71,"desk"], ["node",264,203,90,60,"desk"], ["node",367,202,91,61,"desk"]
      ],
      same: [
        ["console",144,79,60,31,"blue"], ["node",254,91,54,20,"blue"], ["node",390,92,52,19,"rose"]
      ],
      subnet: [
        ["console",46,115,63,34,"scene"], ["console",347,115,64,34,"scene"],
        ["node",39,171,25,13,"inline"], ["node",123,171,25,13,"inline"],
        ["node",334,171,25,13,"inline"], ["node",419,171,25,13,"inline"]
      ],
      duplicate: [
        ["console",237,43,107,66,"behind-card"], ["node",190,198,66,22,"cream"], ["node",316,198,80,22,"cream"]
      ],
      version: [
        ["console",15,218,56,29,"blue"], ["node",105,227,50,19,"blue"],
        ["console",165,218,56,29,"rose"], ["node",260,227,51,19,"rose"],
        ["console",320,218,55,29,"green"], ["node",413,227,52,19,"green"]
      ]
    };
    return `
      <div class="ip-comic-art">
        <img class="lesson-comic-image" draggable="false" src="${src}" alt="${alt}" loading="eager">
        ${equipment[mode].map(([device,x,y,w,h,backdrop]) => `
          <span class="ip-comic-equipment ip-comic-${backdrop}" aria-hidden="true"
                style="left:${x/4.8}%;top:${y/3.2}%;width:${w/4.8}%;height:${h/3.2}%">
            ${this.getEquipmentImage(device)}
          </span>`).join("")}
      </div>`;
  },

  getRightPaneHTML(mode) {
    return `<div class="net-ip-right" data-role="interactive-layer">
      ${this.getInteractiveHTML(mode)}
    </div>`;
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
    this.bindGuideElevator(host);
    this.bindInteractive(host);
    this.updateInteractive(host);
  },

  bindSlideButtons(host) {
    const board = host.querySelector('[data-role="comic-board"]');
    if (board.dataset.bound) return;
    board.dataset.bound = "true";
    const buttons = [...host.querySelectorAll(".slide-btn")];
    const select = (index) => {
      if (!buttons[index]) return;
      this.renderSlide(host, index);
      buttons.forEach((button, position) => {
        button.classList.toggle("active", position === index);
        button.setAttribute("aria-pressed", String(position === index));
      });
      this.bindInteractive(host);
      this.updateInteractive(host);
    };
    buttons.forEach((button, index) => button.addEventListener("click", () => select(index)));

    let start;
    board.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      start = { id: event.pointerId, x: event.clientX, y: event.clientY };
      board.setPointerCapture(event.pointerId);
    });
    board.addEventListener("lostpointercapture", () => { start = undefined; });
    board.addEventListener("pointerup", (event) => {
      if (start?.id !== event.pointerId) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      start = undefined;
      if (Math.abs(dx) < 48 || Math.abs(dx) < 1.4 * Math.abs(dy)) return;
      const index = buttons.findIndex((button) => button.classList.contains("active"));
      select(index + (dx < 0 ? 1 : -1));
    });
  },

  bindGuideElevator(host) {
    const scroll = host.querySelector(".ip-guide-scroll");
    if (scroll.dataset.elevatorBound) return;
    scroll.dataset.elevatorBound = "true";
    const rail = host.querySelector(".ip-guide-elevator");
    const range = rail.querySelector("input");
    const more = rail.querySelector("button");
    const sync = () => {
      const max = Math.max(0, scroll.scrollHeight - scroll.clientHeight);
      if (max === 0 && (document.activeElement === range || document.activeElement === more)) {
        scroll.focus({preventScroll: true});
      }
      range.disabled = max === 0;
      range.max = max;
      range.value = scroll.scrollTop;
      more.hidden = max === 0 || scroll.scrollTop >= max - 1;
      rail.style.visibility = max > 0 ? "visible" : "hidden";
    };
    range.addEventListener("input", () => { scroll.scrollTop = range.valueAsNumber; });
    more.addEventListener("click", () => {
      scroll.focus({preventScroll: true});
      scroll.scrollBy({top: Math.max(24, scroll.clientHeight - 24)});
    });
    scroll.addEventListener("scroll", sync, {passive: true});
    const observer = new ResizeObserver(sync);
    observer.observe(scroll);
    observer.observe(scroll.firstElementChild);
    sync();
  },

  bindInteractive(host) {
    host.querySelectorAll("[data-ip-version]").forEach(button => {
      if (button.dataset.networkVersionBound) return;
      button.dataset.networkVersionBound = "true";
      button.addEventListener("click", () => {
        this.versionState[button.dataset.ipVersion] = button.value;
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
      this.getSlideTitle(slide);

    this.updateLessonChrome(host, slide);
    host.querySelector(".ip-guide-scroll").scrollTop = 0;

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
      networkText: this.getNetworkPartText(this.state.consoleIp, this.state.mask)
    };

    Object.entries(map).forEach(([role, text]) => {
      host.querySelectorAll(`[data-role="${role}"]`).forEach((el) => {
        el.textContent = text;
      });
    });
  },

  updateResult(host, status) {
    const result = host.querySelector(".ip-network-result");
    result.dataset.status = status.kind;
    result.textContent = status.title;
    host.querySelector("[data-ip-diagnosis]").textContent = status.message;

    const teacher = host.querySelector("#netipaddress-teacher-speech");
    const mode = this.slides[Number(host.querySelector(".slide-btn.active").dataset.slide)].simMode;
    if (status.kind === "error") {
      teacher.textContent = status.message.split("。")[0] + "。";
    } else if (mode === "subnet" && status.kind === "ok") {
      teacher.textContent = "Maskだけで範囲が変わったね。現場では指定の設定に合わせよう。";
    } else if (status.title.startsWith("OK")) {
      const target = this.state.activeTarget === "nodeA" ? "A" : "B";
      teacher.textContent = `Node ${target}は同じ範囲だね。次はリンク・Universe・送受信設定を確認しよう。`;
    } else {
      teacher.textContent = status.message.split("。")[0] + "。";
    }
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

    aLine.className = `interactive-line ${status.nodeAClass}`;
    bLine.className = `interactive-line ${status.nodeBClass}`;
    const labels = {ok:"同一", ng:status.title.startsWith("NG") || status.kind === "ok" ? "別範囲" : "判定不可", error:"要確認"};
    aNode.querySelector(".ip-node-state").textContent = labels[status.nodeAClass];
    bNode.querySelector(".ip-node-state").textContent = labels[status.nodeBClass];
    aNode.className = `interactive-node node-a ${status.nodeAClass}`;
    bNode.className = `interactive-node node-b ${status.nodeBClass}`;

    if (aPacket) {
      aPacket.className = this.getPacketClassName(status.nodeAClass);
      aPacket.textContent = this.getPacketLabel(status.nodeAClass, "A");
    }

    if (bPacket) {
      bPacket.className = this.getPacketClassName(status.nodeBClass);
      bPacket.textContent = this.getPacketLabel(status.nodeBClass, "B");
    }
  },

  getPacketClassName(statusClass) {
    if (statusClass === "ng") {
      return `packet-dot blocked`;
    }

    if (statusClass === "error") {
      return `packet-dot error-packet`;
    }

    return `packet-dot ok-packet`;
  },

  getPacketLabel(statusClass, defaultLabel) {
    if (statusClass === "error") {
      return "?";
    }

    return defaultLabel;
  },

  updateTargetButtons(host) {
    host.querySelectorAll("[data-target]").forEach((button) => {
      const selected = button.dataset.target === this.state.activeTarget;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  },


  versionState: {console:"v4",node:"dual"},

  getVersionControlsHTML() {
    const choices = [["v4", "IPv4のみ"], ["v6", "IPv6のみ"], ["dual", "両方に対応"]];
    const device = (key, label) => `
      <fieldset class="ip-version-device">
        <legend>${label}</legend>
        <div class="ip-version-options">
          ${choices.map(([value, name]) => `
            <button type="button" data-ip-version="${key}" value="${value}"
                    aria-pressed="${this.versionState[key] === value}">${name}</button>
          `).join("")}
        </div>
      </fieldset>`;
    const lane = (version) => `
      <div class="ip-version-lane" data-version-lane="${version}">
        <span class="ip-version-badge" data-device="console"></span>
        <div class="ip-version-route">
          <span class="ip-version-packet" aria-hidden="true" hidden></span>
          <strong class="ip-version-mark"></strong>
        </div>
        <span class="ip-version-badge" data-device="node"></span>
      </div>`;
    return `<div class="ip-version-lab">
      <section class="ip-version-settings" aria-labelledby="ip-version-heading">
        <h3 id="ip-version-heading">対応するIP方式</h3>
        ${device("console","照明卓")}
        ${device("node","DMX Node")}
      </section>
      <section class="ip-version-comparison" aria-labelledby="ip-version-result-heading">
        <div class="ip-result-head">
          <h3 id="ip-version-result-heading">通信判定</h3>
          <div class="ip-network-result" data-version-result role="status"></div>
        </div>
        <div class="ip-version-diagram" aria-label="同じEthernet上で使えるIP方式の比較">
          <figure class="ip-version-gear">
            ${this.getEquipmentImage("console")}
            <figcaption>照明卓</figcaption>
          </figure>
          <span class="ip-version-medium">同じ<br>Ethernet</span>
          <figure class="ip-version-gear">
            ${this.getEquipmentImage("node")}
            <figcaption>DMX Node</figcaption>
          </figure>
          ${lane("IPv4")}
          ${lane("IPv6")}
        </div>
        <p>2本の線は同じLAN上の方式を表します。実際に使う方式と照明制御の可否は、プロトコル・IP設定・接続状態によります。</p>
      </section>
    </div>`;
  },

  getVersionCompatibility(a,b) {
    const supported = {v4:["IPv4"],v6:["IPv6"],dual:["IPv4","IPv6"]};
    return (supported[a]||[]).filter(v=>(supported[b]||[]).includes(v));
  },

  updateVersionResult(host) {
    const result = host.querySelector("[data-version-result]");
    if (!result) return;
    const common = this.getVersionCompatibility(this.versionState.console,this.versionState.node);
    host.querySelectorAll("[data-ip-version]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.value === this.versionState[button.dataset.ipVersion]));
    });
    result.textContent = common.length ? "共通のIP方式あり" : "共通のIP方式なし";
    result.dataset.status = common.length ? "ok" : "ng";

    host.querySelectorAll("[data-version-lane]").forEach(lane => {
      const version = lane.dataset.versionLane;
      const available = common.includes(version);
      lane.dataset.available = String(available);
      lane.querySelectorAll("[data-device]").forEach(badge => {
        const supports = this.getVersionCompatibility(this.versionState[badge.dataset.device], "dual").includes(version);
        badge.dataset.supported = String(supports);
        badge.textContent = version + (supports ? " 対応" : " 非対応");
      });
      lane.querySelector(".ip-version-mark").textContent = available ? "OK" : "×";
      // Animate one example path so dual support does not imply simultaneous traffic.
      lane.querySelector(".ip-version-packet").hidden = common[0] !== version;
    });

    const teacher = host.querySelector("#netipaddress-teacher-speech");
    if (common.length === 2) {
      teacher.textContent = "両方に対応している機器もあるよ。実際に使う方式を確認しよう！";
    } else if (common.length === 1) {
      teacher.textContent = "共通のIP方式があるね。次は照明プロトコルとIP設定も確認しよう！";
    } else {
      teacher.textContent = "LANケーブルがつながっていても、共通のIP方式がないと直接通信できないよ。";
    }
    host.querySelector("[data-ip-diagnosis]").textContent = teacher.textContent;
  },

  getInteractiveHTML(mode) {
    if (mode === "version") return this.getVersionControlsHTML();
    return `
      <div class="interactive-main mode-${mode}">
        ${this.getInputPanelHTML(mode)}
        ${this.getNetworkDiagramHTML(mode)}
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
    const explain = host.querySelector(".ip-guide-copy");
    host.dataset.challenge = slide.simMode;
    const checkerTitle = page.querySelector('[data-role="checker-title"]');
    const checkerSub = page.querySelector('[data-role="checker-sub"]');
    const [title, sub] = this.getCheckerTitles(slide.simMode);

    if (checkerTitle) checkerTitle.textContent = title;
    if (checkerSub) checkerSub.textContent = sub;
    const {action, goal, hint} = this.getChallengeData(slide.simMode);
    explain.innerHTML = `
      <h3 id="ip-guide-title">${slide.pointHead}</h3>
      <p><strong>操作</strong>　${action}。<br>${goal}。</p>
      <p>${slide.pointText}</p>
      <div class="ip-guide-notes">
        <h4>ヒントと補足</h4>
        <p>${hint}</p>
        <p>${slide.bottomNote}</p>
        <p data-ip-diagnosis></p>
      </div>`;
  },

  getInputPanelHTML(mode) {
    return `
      <div class="ip-control-panel">
        <section aria-labelledby="ip-mask-heading">
          <h3 id="ip-mask-heading">Subnet Mask設定</h3>
          ${this.getIpRowHTML("共通Mask", "mask", this.state.mask)}
        </section>
        <section aria-labelledby="ip-address-heading">
          <h3 id="ip-address-heading">IPアドレス設定</h3>
          <div class="input-rows">
            ${this.getIpRowHTML("Console", "consoleIp", this.state.consoleIp)}
            ${this.getIpRowHTML("Node A", "nodeAIp", this.state.nodeAIp)}
            ${this.getIpRowHTML("Node B", "nodeBIp", this.state.nodeBIp)}
          </div>
        </section>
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
        action: "各機器の<strong class='ip-action-word'>最後の数字</strong>を変えてみよう",
        goal: "機器ごとに<strong>違う住所</strong>を持つことを確認する",
        hint: "最後の数字を変える"
      },
      same: {
        action: "Node Bの<strong class='ip-action-word'>3番目の数字</strong>を <strong>1 → 0</strong> に変えてみよう",
        goal: "<strong>同じ町内</strong>に変更すると判定が変わることを確認する",
        hint: "Node Bの3番目：1→0"
      },
      subnet: {
        action: "<strong>IPはそのまま</strong>、<strong class='ip-action-word'>Mask /16 と /24</strong> を切り替えてみよう",
        goal: "見える<strong>範囲が広がる</strong>ことを確認する",
        hint: "プリセット：Mask /16"
      },
      duplicate: {
        action: "Node Bの<strong class='ip-action-word'>最後の数字</strong>を <strong>21 → 22</strong> に変えてみよう",
        goal: "<strong>IP重複が解消</strong>することを確認する",
        hint: "Node Bの最後：21→22"
      },
      version: {
        action: "照明卓とNodeの<strong class='ip-action-word'>対応するIP方式</strong>を選ぼう",
        goal: "<strong>共通して使えるIP方式</strong>があるか確かめる",
        hint: "一方をIPv4のみ、もう一方をIPv6のみにしてから、両方に対応へ変えてみよう。"
      }
    };

    return challenges[mode] || challenges.address;
  },

  getIpRowHTML(label, group, values) {
    return `
      <div class="ip-row-control ${this.getIpRowRoleClass(label)}">
        <span class="ip-device-label">${label}</span>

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
                  aria-label="${label} ${index + 1}番目の数字"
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
    const node = (key, label, ip) => `
      <div class="ip-node-branch">
        <div class="interactive-line" data-role="line-${key}" aria-hidden="true">
          <span class="packet-dot" data-role="packet-${key}">${label}</span>
        </div>
        <div class="interactive-node node-${key}" data-role="node-${key}-box">
          <b class="ip-result-device">${this.getEquipmentImage("node")}Node ${label}</b>
          <span class="ip-node-state"></span>
          <span class="ip-node-address" data-role="node${label}IpText">${this.ipToString(ip)}</span>
          <button type="button" data-target="node${label}">${label}を判定</button>
          ${mode === "subnet" ? `<span class="ip-fixture" data-fixture="${key}" aria-label="灯具の模式表示"></span>` : ""}
        </div>
      </div>`;
    return `
      <section class="ip-result-panel" aria-labelledby="ip-result-heading">
        <div class="ip-result-head">
          <h3 id="ip-result-heading">通信判定</h3>
          <div class="ip-network-result" role="status"></div>
        </div>
        <div class="interactive-diagram">
          <div class="diagram-console">
            <b class="ip-result-device">${this.getEquipmentImage("console")}Console</b>
            <span data-role="consoleIpText">${this.ipToString(this.state.consoleIp)}</span>
          </div>
          <div class="interactive-line" aria-hidden="true"><span class="packet-dot">IP</span></div>
          <div class="judge-block">
            <b>照明卓の範囲</b>
            <span data-role="networkText">${this.getNetworkPartText(this.state.consoleIp, this.state.mask)}</span>
          </div>
          <div class="ip-node-branches">
            ${node("a", "A", this.state.nodeAIp)}
            ${node("b", "B", this.state.nodeBIp)}
          </div>
        </div>
      </section>
    `;
  },

  updateFixtureStatus(host,status) {
    for (const [key,cls] of [["a",status.nodeAClass],["b",status.nodeBClass]]) {
      const el=host.querySelector(`[data-fixture="${key}"]`);
      if(el) {
        el.textContent = cls === "ok" ? "● 点灯" : cls === "error" ? "？ 不安定" : "○ 不点灯";
        el.dataset.status=cls;
      }
    }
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
