const Module_NetDmxLink = (() => {
    // Observation clock, not Ethernet line speed. Same U1 transmissions in both cases.
    const period = 4800;
    const sent = [450, 1450, 2450, 3450];
    const arrived = {
        normal: sent.map(t => t + 180),
        congestion: sent.map((t, i) => t + [180, 180, 820, 180][i])
    };
    const color = ['#429aff','#ff9943','#43cd7c','#b68aff','#ffda52','#5be5e9','#fa81b8'];
    let instance;

    function getHTML() {
        return `<section id="dmx-link-observation" class="dmx-link-lab" hidden aria-labelledby="dmx-link-title">
            <header class="dmx-link-head"><h3 id="dmx-link-title">LANの先で、通信を確かめよう</h3><span>観察用スロー</span></header>
            <svg class="dmx-link-hardware" viewBox="0 0 640 210" role="img" aria-label="照明データは右の送信側から左のNodeへ。LINKとACTIVITYは別の表示です。">
                <defs>
                    <linearGradient id="dmxl-case" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#29384a"/><stop offset="1" stop-color="#101821"/></linearGradient>
                    <linearGradient id="dmxl-plug" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#d3edfa" stop-opacity=".9"/><stop offset="1" stop-color="#66849d" stop-opacity=".6"/></linearGradient>
                    <clipPath id="dmxl-window"><rect x="222" y="115" width="417" height="36" rx="7"/></clipPath>
                </defs>
                <rect x="8" y="34" width="188" height="159" rx="12" fill="url(#dmxl-case)" stroke="#788d9d" stroke-width="2"/>
                <circle cx="25" cy="52" r="4" fill="#8593a0"/><circle cx="177" cy="176" r="4" fill="#8593a0"/>
                <text x="26" y="68" class="dmx-link-node">受信側 · Node</text>
                <circle cx="35" cy="92" r="7" data-led="link"/><text x="48" y="97" class="dmx-link-engraving">LINK</text>
                <circle cx="98" cy="92" r="7" data-led="activity"/><text x="111" y="97" class="dmx-link-engraving">ACTIVITY</text>
                <path d="M124 110H193V156H124V147H118V119H124Z" fill="#090d14" stroke="#acbdca" stroke-width="3"/>
                <g data-link-plug>
                    <path d="M189 108h451v50H189Z" fill="#0a0f17" stroke="#50657b" stroke-width="2"/>
                    <rect x="222" y="115" width="417" height="36" rx="7" fill="#172c42" stroke="#42678b"/>
                    <path d="M137 119h51l12 6h37v18h-37l-12 7h-51z" fill="url(#dmxl-plug)" stroke="#c9e4f4" stroke-width="2"/>
                    <path d="M145 119v-11l42 5 14 11" fill="none" stroke="#c9e4f4" stroke-width="2"/>
                    <g data-link-packets clip-path="url(#dmxl-window)"></g>
                </g>
                <path d="M226 83l20-10v7h49v6h-49v7z" fill="#c4e3fd"/>
                <text x="311" y="88" class="dmx-link-end">照明データ</text>
                <text x="620" y="88" text-anchor="end" class="dmx-link-end">送信側 · 照明卓</text>
            </svg>
            <div class="dmx-link-controls">
                <button type="button" data-link-toggle>プラグを抜く</button>
                <button type="button" data-traffic-toggle>通信を止める</button>
            </div>
            <div class="dmx-link-controls dmx-link-traffic" role="group" aria-label="経路の状態">
                <button type="button" data-link-mode="normal" aria-pressed="true">通常</button>
                <button type="button" data-link-mode="congestion" aria-pressed="false">一時混雑</button>
            </div>
            <figure class="dmx-link-trace">
                <figcaption><strong>U1だけを追う</strong><span>あと　←　はじめ</span></figcaption>
                <div class="dmx-link-trace-row"><span>送信側</span><div data-link-trace="tx" aria-label="送信側の到着図"></div></div>
                <div class="dmx-link-trace-row"><span>受信側</span><div data-link-trace="rx" aria-label="受信側の到着図"></div></div>
                <div data-link-clock aria-hidden="true"></div>
            </figure>
            <div class="dmx-link-message" role="status"></div>
        </section>`;
    }
    function init(root) {
        const ns = 'http://www.w3.org/2000/svg';
        const by = q => root.querySelector(q);
        const plug = by('[data-link-toggle]'), traffic = by('[data-traffic-toggle]');
        const modes = [...root.querySelectorAll('[data-link-mode]')];
        const link = by('[data-led="link"]'), activity = by('[data-led="activity"]');
        const packets = by('[data-link-packets]'), clock = by('[data-link-clock]');
        const reduced = matchMedia('(prefers-reduced-motion: reduce)');
        const sentMarks = by('[data-link-trace="tx"]'), receivedMarks = by('[data-link-trace="rx"]');
        const message = by('[role="status"]');
        let attached = true, sending = true, mode = 'normal', visible = false, frame = 0, start = 0;
        const units = [...color, '#9dafbf'].map((paint, i) => {
            const g = document.createElementNS(ns,'g'), rect = document.createElementNS(ns,'rect'), label = document.createElementNS(ns,'text');
            for (const [k,v] of Object.entries({width:43,height:24,x:0,y:121,rx:5,fill:paint})) rect.setAttribute(k,v);
            label.setAttribute('x','21.5'); label.setAttribute('y','137'); label.setAttribute('text-anchor','middle');
            label.textContent = i === 7 ? '…' : 'U' + (i+1);
            g.append(rect,label); packets.append(g); return g;
        });
        // Non-U1 Ethernet traffic can still reach the port during the U1 gap.
        const otherArrivals = [310, 960, 1220, 2050, 2350, 2760, 3060, 3770, 4150, 4520];
        const hasSignal = () => attached && sending;
        function readout() {
            if (!attached) return 'リンクなし。Nodeにパケットは届きません。';
            if (!sending) return '通信を止めてもLINKは点いたまま。ACTIVITYは消えます。';
            if (mode === 'congestion') return '送信は等間隔。途中で待たされ、受信側だけ間隔が乱れます。';
            return '照明データを右から左へ。ACTIVITYはこのポートの通信を示します。';
        }
        function marks(target, timings) {
            target.replaceChildren(...timings.map(t => {
                const dot = document.createElement('i');
                dot.className = 'dmx-link-mark'; dot.style.right = (t/period*100) + '%';
                return dot;
            }));
        }
        function render(now) {
            const time = ((now - start) % period + period) % period;
            const still = reduced.matches;
            const playing = hasSignal();
            const phased = (t, offset) => ((t - offset) % period + period) % period;
            // The graphic is a representative cutaway, including Universes past U5.
            units.forEach((unit,i) => {
                const shift = still ? 0 : (now - start) / 14;
                // Wrap outside the cutaway, never jump backwards inside it.
                const x = still ? 233 + i * 51 : 178 + (((55 + i * 57 - shift) % 469) + 469) % 469;
                unit.setAttribute('transform',`translate(${x},0)`);
            });
            packets.style.visibility = playing ? 'visible' : 'hidden';
            const passing = playing && (still || [...arrived[mode], ...otherArrivals].some(t => phased(time,t) < 154));
            activity.classList.toggle('is-lit',passing);
            clock.style.right = 'calc(var(--dmxl-edge) + (100% - var(--dmxl-edge) - var(--dmxl-gutter)) * ' + (time/period) + ')';
            clock.hidden = !playing || still;
        }
        function tick(now) {
            frame = 0;
            render(now);
            if (visible && hasSignal() && !reduced.matches) frame = requestAnimationFrame(tick);
        }
        function refresh() {
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
            start = performance.now();
            root.dataset.connected = String(attached);
            root.dataset.scenario = mode;
            link.classList.toggle('is-lit',attached);
            plug.textContent = attached ? 'プラグを抜く' : 'プラグを差す';
            traffic.textContent = sending ? '通信を止める' : '通信を流す';
            modes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.linkMode === mode)));
            marks(sentMarks, sending ? sent : []);
            marks(receivedMarks, hasSignal() ? arrived[mode] : []);
            sentMarks.setAttribute('aria-label',sending ? '等間隔にU1を送信' : '送信なし');
            receivedMarks.setAttribute('aria-label',!hasSignal() ? 'U1の受信なし' : mode === 'normal' ? 'U1を等間隔に受信' : 'U1の受信間隔が途中で伸び、直後に短くなる');
            message.textContent = readout();
            if (visible) tick(start);
        }
        plug.addEventListener('click',() => {attached = !attached;refresh();});
        traffic.addEventListener('click',() => {sending = !sending;refresh();});
        modes.forEach(b => b.addEventListener('click',() => {mode = b.dataset.linkMode;refresh();}));
        reduced.addEventListener?.('change',refresh);
        return {setVisible(next) {if (visible === next) return; visible = next;refresh();}};
    }
    return {getHTML, setVisible(value) {
        if (value && !instance) {
            const root = document.getElementById('dmx-link-observation');
            if (root) instance = init(root);
        }
        instance?.setVisible(value);
    }};
})();
