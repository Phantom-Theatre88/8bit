const Module_NetDmxLink = (() => {
    // One observation clock. TX, motion, RX and LINK/ACTIVITY all sample it.
    const period = 5100;
    const path = {source:618, queue:430, destination:187, before:410, after:410};
    const schedule = [
        [330,1,1],[510,2],[810,3],[1050,4],[1320,1,2],[1540,5],[1790,6],
        [2060,7],[2310,1,3],[3300,1,4],[3700,2],[3910,3]
    ];
    function packetEvents(mode) {
        return schedule.map(([send,u,id]) => {
            const arriveAtQueue=send+path.before;
            const queueExit=arriveAtQueue+(mode==='congestion' && id===3 ? 650 : 0);
            return {send,u,id,arriveAtQueue,queueExit,receive:queueExit+path.after};
        });
    }
    const color = ['#429aff','#ff9943','#43cd7c','#b68aff','#ffda52','#5be5e9','#fa81b8'];
    let instance;

    function getHTML() {
        return `<section id="dmx-link-observation" class="dmx-link-lab" hidden aria-labelledby="dmx-link-title">
            <header class="dmx-link-head"><h3 id="dmx-link-title">LANの先で、通信を確かめよう</h3><span>観察用スロー</span></header>
            <svg class="dmx-link-hardware" viewBox="0 0 640 210" role="img" aria-label="照明データは右の送信側から左のNodeへ。LINKとACTIVITYは別の表示です。">
                <defs>
                    <linearGradient id="dmxl-case" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#29384a"/><stop offset="1" stop-color="#101821"/></linearGradient>
                    <linearGradient id="dmxl-plug" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#d3edfa" stop-opacity=".9"/><stop offset="1" stop-color="#66849d" stop-opacity=".6"/></linearGradient>
                    <clipPath id="dmxl-window"><rect x="158" y="115" width="481" height="36" rx="7"/></clipPath>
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
                    <g data-link-wait visibility="hidden">
                        <path d="M430 151v18" stroke="#ffcb77" stroke-width="2"/>
                        <text x="430" y="187" text-anchor="middle" class="dmx-link-queue">Switchで順番待ち</text>
                    </g>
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
                <figcaption><strong>同じ青いU1を追う</strong><span>あと　←　はじめ</span></figcaption>
                <div class="dmx-link-trace-row"><span>送信側</span><div data-link-trace="tx" role="list" aria-label="U1が出た時刻"></div></div>
                <div class="dmx-link-trace-row"><span>受信側</span><div data-link-trace="rx" role="list" aria-label="同じU1が着いた時刻"></div></div>
                <div data-link-clock aria-hidden="true"></div>
            </figure>
            <footer class="dmx-link-footer">
                <div class="dmx-link-playback">
                    <button type="button" data-link-replay>最初から</button>
                    <button type="button" data-link-pause>一時停止</button>
                    <button type="button" data-link-step>コマ送り</button>
                </div>
                <div class="dmx-link-message" role="status"></div>
            </footer>
        </section>`;
    }
    function init(root) {
        const ns='http://www.w3.org/2000/svg', by=q=>root.querySelector(q);
        const plug=by('[data-link-toggle]'), traffic=by('[data-traffic-toggle]');
        const modes=[...root.querySelectorAll('[data-link-mode]')];
        const link=by('[data-led="link"]'), activity=by('[data-led="activity"]');
        const packets=by('[data-link-packets]'), clock=by('[data-link-clock]');
        const queue=by('[data-link-wait]');
        const sentMarks=by('[data-link-trace="tx"]'), receivedMarks=by('[data-link-trace="rx"]');
        const replay=by('[data-link-replay]'), pause=by('[data-link-pause]'), step=by('[data-link-step]');
        const message=by('[role="status"]'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
        let attached=true,sending=true,mode='normal',visible=false,playing=false,frame=0,anchor=0,time=0;
        let events=[], views=[];
        const normalPace=.56; // explicitly a slow visualization, not actual link speed.
        const tracked=()=>events.filter(p=>p.id);
        const lerp=(a,b,f)=>a+(b-a)*f;
        function position(p,t) {
            if(t<p.arriveAtQueue) return lerp(path.source,path.queue,(t-p.send)/path.before);
            if(t<p.queueExit) return path.queue;
            return lerp(path.queue,path.destination,(t-p.queueExit)/path.after);
        }
        function svgView(p) {
            const g=document.createElementNS(ns,'g'),r=document.createElementNS(ns,'rect'),label=document.createElementNS(ns,'text');
            const span=p.id?60:40;
            for(const [k,v] of Object.entries({x:-span/2,y:119,width:span,height:28,rx:5,fill:color[p.u-1]}))r.setAttribute(k,v);
            if(p.id){r.setAttribute('stroke','#d3efff');r.setAttribute('stroke-width','2');g.dataset.u1Id=String(p.id);}
            label.setAttribute('y','138');label.setAttribute('text-anchor','middle');
            label.textContent=p.id?'U1 '+['①','②','③','④'][p.id-1]:'U'+p.u;
            g.dataset.universe=String(p.u);
            g.append(r,label); return g;
        }
        function marker(p,lane) {
            const el=document.createElement('span'), at=lane==='tx'?p.send:p.receive;
            el.className='dmx-link-mark';
            el.setAttribute('role','listitem');
            el.setAttribute('aria-label','U1 '+p.id+'番 '+(lane==='tx'?'送信':'到着'));
            el.dataset.u1Id=String(p.id);
            el.style.right=(at/period*100)+'%';
            el.textContent=String(p.id);
            return el;
        }
        function readout() {
            if(!attached) return 'リンクなし。照明卓から送ってもNodeには届きません。';
            if(!sending) return '通信を止めても接続は残るので、LINKは点いたまま。';
            if(mode==='congestion') return 'U1の③が途中で待つ。③がNodeに着くまで、下の受信欄に③は付かない。';
            return '同じ番号に注目。青いU1が右を出ると送信、左へ着くと受信に点が付きます。';
        }
        function render(t) {
            time=t;
            let waiting=false, activityOn=false;
            for(const v of views) {
                const p=v.p, sent=sending&&t>=p.send, arrived=attached&&sending&&t>=p.receive;
                const moving=attached&&sent&&!arrived;
                v.g.setAttribute('visibility',moving?'visible':'hidden');
                if(moving)v.g.setAttribute('transform','translate('+position(p,t)+',0)');
                if(moving&&t>=p.arriveAtQueue&&t<p.queueExit)waiting=true;
                if(arrived&&t-p.receive<185)activityOn=true;
                if(v.tx)v.tx.hidden=!sent;
                if(v.rx)v.rx.hidden=!arrived;
            }
            queue.setAttribute('visibility',waiting?'visible':'hidden');
            // A short activity pulse is illustrative; it represents port traffic including non-U1.
            activity.classList.toggle('is-lit',activityOn);
            clock.style.right='calc(var(--dmxl-edge) + (100% - var(--dmxl-edge) - var(--dmxl-gutter)) * '+t/period+')';
            clock.hidden=!sending;
        }
        function stop() {
            if(frame)cancelAnimationFrame(frame);
            frame=0;playing=false;pause.textContent='再生'; 
        }
        function tick(now) {
            frame=0;
            if(!visible||!playing)return;
            render(Math.min(period,Math.max(0,(now-anchor)*normalPace)));
            if(time<period)frame=requestAnimationFrame(tick);
            else {stop();pause.textContent='もう一度見る';}
        }
        function resume() {
            if(!visible||!sending||playing)return;
            if(time>=period)render(0);
            playing=true;pause.textContent='一時停止';anchor=performance.now()-time/normalPace;
            frame=requestAnimationFrame(tick);
        }
        function reset(run) {
            stop();
            root.dataset.connected=String(attached);
            root.dataset.scenario=mode;
            link.classList.toggle('is-lit',attached);
            plug.textContent=attached?'プラグを抜く':'プラグを差す';
            traffic.textContent=sending?'通信を止める':'通信を流す';
            modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.linkMode===mode)));
            events=packetEvents(mode);
            views=events.map(p=>({p,g:svgView(p),tx:p.id?marker(p,'tx'):null,rx:p.id?marker(p,'rx'):null}));
            packets.replaceChildren(...views.map(v=>v.g));
            sentMarks.replaceChildren(...views.map(v=>v.tx).filter(Boolean));
            receivedMarks.replaceChildren(...views.map(v=>v.rx).filter(Boolean));
            pause.disabled=replay.disabled=step.disabled=!sending;
            message.textContent=readout();
            render(0);
            if(run&&!reduced.matches)resume();
        }
        function next() {
            stop();
            const points=tracked().flatMap(p=>[p.send,...(attached?(p.queueExit>p.arriveAtQueue?[p.arriveAtQueue,p.queueExit,p.receive]:[p.receive]):[])]);
            const target=points.sort((a,b)=>a-b).find(p=>p>time+.25);
            render(target??(time<period?period:0));
        }
        plug.addEventListener('click',()=>{attached=!attached;reset(true);});
        traffic.addEventListener('click',()=>{sending=!sending;reset(true);});
        modes.forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.linkMode;reset(true);}));
        replay.addEventListener('click',()=>reset(true));
        pause.addEventListener('click',()=>playing?stop():resume());
        step.addEventListener('click',next);
        reduced.addEventListener?.('change',()=>reset(false));
        return {setVisible(value){if(visible===value)return;visible=value;if(value)reset(true);else stop();}};
    }
    return {getHTML, setVisible(value) {
        if (value && !instance) {
            const root = document.getElementById('dmx-link-observation');
            if (root) instance = init(root);
        }
        instance?.setVisible(value);
    }};
})();
