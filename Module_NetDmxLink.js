const Module_NetDmxLink = (() => {
    const interval=290, count=28, cycle=interval*count, pace=.83, from=511, to=141, trip=1550;
    const phase=t=>((t%cycle)+cycle)%cycle;
    const colors=['#429aff','#ff9943','#43cd7c','#b68aff','#ffda52','#5be5e9','#fa81b8'];
    const sends=Array.from({length:count},(_,i)=>[200+i*interval,(i%7)+1]);
    const waitFrom=2810, waitUntil=4210, clearance=198;
    const schedules=[false,true].map(congested=>{
        let previous=-Infinity;
        return sends.map(([send,u])=>{
            let release=congested ? Math.max(send,previous+clearance,send>=waitFrom&&send<waitUntil?waitUntil:0):send;
            previous=release;
            return {send,u,release,arrival:release+trip};
        });
    });
    let instance;

    function lane(mode,title,caption) {
        const id = (s) => 'dmxl-'+s+'-'+mode;
        return `<section class="dmx-link-lane" data-lane="${mode}" aria-label="${title}">
            <div class="dmx-link-lane-head"><h4>${title}</h4><span data-lane-status></span></div>
            <svg class="dmx-link-hardware" viewBox="0 0 640 145" role="img" aria-label="${title}。右の照明卓から左のNodeへ、1本のLANケーブルに複数のUniverseのパケットが流れます。">
                <defs>
                    <linearGradient id="${id('metal')}" x2="0" y2="1"><stop stop-color="#5c666e"/><stop offset=".28" stop-color="#333b40"/><stop offset="1" stop-color="#151c21"/></linearGradient>
                    <linearGradient id="${id('glass')}" x2="0" y2="1"><stop stop-color="#234e6a"/><stop offset="1" stop-color="#142c44"/></linearGradient>
                    <linearGradient id="${id('plug')}" x2="0" y2="1"><stop stop-color="#d9eef4"/><stop offset="1" stop-color="#7895a8"/></linearGradient>
                    <linearGradient id="${id('screen')}" x2="1" y2="1"><stop stop-color="#174153"/><stop offset="1" stop-color="#081924"/></linearGradient>
                    <clipPath id="${id('flow')}"><rect x="153" y="63" width="347" height="34" rx="13"/></clipPath>
                </defs>
                <text class="dmx-link-end" x="68" y="24" text-anchor="middle">Node</text>
                <text class="dmx-link-end" x="567" y="24" text-anchor="middle">照明卓</text>
                <g aria-hidden="true">
                    <image href="./assets/net/network_dmx_node.webp" x="3" y="32" width="120" height="78"/>
                    <image href="./assets/net/network_console.webp" x="503" y="31" width="131" height="85"/>
                    <circle cx="48" cy="117" r="4.1" data-led="link"/><text x="55" y="121" class="dmx-link-engraving">LINK</text>
                    <circle cx="48" cy="133" r="4.1" data-led="activity"/><text x="55" y="137" class="dmx-link-engraving">ACTIVITY</text>
                </g>
                <g data-link-cable>
                    <path d="M46 78v14q0 10 11 10h47q12 0 12-12v-3l10-4" fill="none" stroke="#101b29" stroke-width="5"/>
                    <path d="M46 78v14q0 10 11 10h47q12 0 12-12v-3l10-4" fill="none" stroke="#82a4b9" stroke-width="1.2"/>
                    <path d="M143 80H505" stroke="#07111c" stroke-width="14" stroke-linecap="round"/>
                    <path d="M143 78H505" stroke="#58768a" stroke-width="2" stroke-linecap="round"/>
                    <rect x="152" y="65" width="348" height="30" rx="14" fill="#132940" stroke="#607f9b" stroke-width="1.5"/>
                    <rect x="220" y="53" width="207" height="52" rx="26" fill="url(#${id('glass')})"/>
                    <g data-link-packets clip-path="url(#${id('flow')})"></g>
                    <path d="M415 99l27 24" stroke="#0b1521" stroke-width="11" stroke-linecap="round"/>
                    <path d="M415 99l27 24" stroke="#a6bac8" stroke-width="7" stroke-linecap="round"/>
                    <rect x="220" y="53" width="207" height="52" rx="26" fill="none" stroke="#b7d5e6" stroke-width="2.4"/>
                    <path d="M239 59h32m-27 39h18" stroke="#d6f4ff" stroke-opacity=".38" stroke-width="1.2" stroke-linecap="round"/>
                    <!-- Plug: translucent housing, blade contacts, spring latch and molded boot -->
                    <g data-rj45-plug>
                        <text x="142" y="115" text-anchor="middle" class="dmx-link-engraving">RJ45</text>
                        <path d="M141 74h14v13h-14z" fill="#293d50" stroke="#7794ab"/>
                        <path d="M144 75v11m3-11v11m3-11v11" stroke="#91a8b7" stroke-width="1"/>
                        <path d="M120 72h21l4 5v10l-4 4h-21z" fill="url(#${id('plug')})" fill-opacity=".92" stroke="#d3e7ee"/>
                        <path d="M122 76h12m-12 2h13m-13 2h13m-13 2h12" stroke="#ce9a47" stroke-width=".9"/>
                        <path d="M123 73l2-6h8l9 5" fill="none" stroke="#ebf8ff" stroke-width="1.4" stroke-linejoin="round"/>
                    </g>
                </g>
                <text x="322" y="42" text-anchor="middle" class="dmx-link-engraving">LANの中をのぞく</text>
                <path d="M286 120h77m-77 0l9-5m-9 5l9 5" fill="none" stroke="#a0bed1" stroke-width="1.8"/>
            </svg>
            <p>${caption}</p>
        </section>`;
    }

    function getHTML() {
        return `<section id="dmx-link-observation" class="dmx-link-lab" hidden aria-labelledby="dmx-link-title">
            <header class="dmx-link-head"><h3 id="dmx-link-title">1本のLAN、届く間隔は？</h3><span>観察用スロー・繰り返し</span></header>
            ${lane('normal','通常','色の違うパケットが、1本のLANを通る。')}
            ${lane('congestion','一時混雑','下だけ、パケットが続けて来る間隔が変わる。')}
            <footer class="dmx-link-footer">
                <div class="dmx-link-controls dmx-link-playback" role="group" aria-label="上下を同時に操作">
                    <button type="button" data-link-play>上下を再生</button>
                    <button type="button" data-link-step>コマ送り</button>
                    <button type="button" data-link-congest aria-pressed="false">一時混雑を入れる</button>
                </div>
                <div class="dmx-link-controls" role="group" aria-label="接続と通信">
                    <button type="button" data-link-toggle>プラグを抜く</button>
                    <button type="button" data-traffic-toggle>送信を止める</button>
                </div>
                <p class="dmx-link-message" data-link-message>パケットの速さは同じ。虫眼鏡で、次が来るまでの間隔を比べよう。</p>
            </footer>
        </section>`;
    }
    function init(root) {
        const ns='http://www.w3.org/2000/svg', by=q=>root.querySelector(q);
        const plug=by('[data-link-toggle]'), traffic=by('[data-traffic-toggle]');
        const congest=by('[data-link-congest]'), play=by('[data-link-play]'), step=by('[data-link-step]'), note=by('[data-link-message]');
        const reduced=matchMedia('(prefers-reduced-motion: reduce)');
        let attached=true,sending=true,congestion=false,visible=false,playing=false,anchor=0,time=0,frame=0;
        const xAt=age=>from+(to-from)*age/trip;
        function svgPacket(p) {
            const g=document.createElementNS(ns,'g'), r=document.createElementNS(ns,'rect'), label=document.createElementNS(ns,'text');
            for(const [k,v] of Object.entries({x:-19,y:60,width:38,height:26,rx:4,fill:colors[p.u-1]}))r.setAttribute(k,v);
            if(p.u===1){r.setAttribute('stroke','#cfeeff');r.setAttribute('stroke-width','1.8');}
            label.setAttribute('y','78');label.setAttribute('text-anchor','middle');label.textContent='U'+p.u;
            g.dataset.universe=String(p.u);
            g.append(r,label);return g;
        }
        const rows=[...root.querySelectorAll('[data-lane]')].map((el,i)=>{
            const nodes=schedules[i].map(p=>({p,g:svgPacket(p)}));
            el.querySelector('[data-link-packets]').replaceChildren(...nodes.map(x=>x.g));
            return {el,i,nodes,link:el.querySelector('[data-led="link"]'),activity:el.querySelector('[data-led="activity"]'),status:el.querySelector('[data-lane-status]')};
        });
        function render(t) {
            time=t;
            for(const row of rows) {
                const modified=row.i===1&&congestion;
                let active=false;
                for(const [index,{g}] of row.nodes.entries()) {
                    const p=schedules[modified?1:0][index];
                    // A packet near the left end can belong to the previous cycle.
                    const age=phase(t-p.release);
                    const moving=attached&&sending&&age<trip;
                    g.setAttribute('visibility',moving?'visible':'hidden');
                    if(moving)g.setAttribute('transform','translate('+xAt(age)+',0)');
                    if(attached&&sending&&age>=trip&&age-trip<125)active=true;
                }
                // A downstream observation: the delay is upstream, never in the lens.
                const look=(x)=>(from-x)*trip/(from-to);
                const gap=modified&&attached&&sending&&t>2520+look(201)&&t<waitUntil+look(448);
                const bunch=modified&&attached&&sending&&t>=waitUntil+look(448)&&t<waitUntil+4*clearance+look(201);
                row.el.classList.toggle('is-waiting',gap);
                row.el.classList.toggle('is-bunched',bunch);
                row.link.classList.toggle('is-lit',attached);
                row.activity.classList.toggle('is-lit',active);
                const status=!attached?'未接続':!sending?'接続あり・送信停止':gap?'次がまだ来ない':bunch?'続けて通過':'同じ速さで通過';
                if(row.status.textContent!==status)row.status.textContent=status;
            }
        }
        function stop() {
            if(frame)cancelAnimationFrame(frame);
            frame=0;playing=false;
            play.textContent=time>0?'再開':'上下を再生';
        }
        function tick(now) {
            frame=0;
            if(!visible||!playing)return;
            render(phase(Math.max(0,(now-anchor)*pace)));
            frame=requestAnimationFrame(tick);
        }
        function resume() {
            if(!visible||!sending||!attached||playing)return;
            playing=true;play.textContent='一時停止';anchor=performance.now()-time/pace;
            frame=requestAnimationFrame(tick);
        }
        function reset(run) {
            render(0);stop();
            root.dataset.connected=String(attached);
            plug.textContent=attached?'プラグを抜く':'プラグを差す';
            traffic.textContent=sending?'送信を止める':'送信する';
            play.disabled=step.disabled=congest.disabled=!attached||!sending;
            congest.setAttribute('aria-pressed',String(congestion));
            congest.textContent=congestion?'混雑を解除':'一時混雑を入れる';
            note.textContent=!attached?'ケーブルを抜くと、上下ともLINKが消えます。':!sending?'送信を止めても、接続中なら上下ともLINKは点いたまま。':congestion?'途中の機器で順番待ち。出てきたパケットの速さも、LINKも変わりません。':'パケットの速さは同じ。虫眼鏡で、次が来るまでの間隔を比べよう。';
            if(run&&!reduced.matches)resume();
        }
        function next() {
            if(!attached||!sending)return;
            const events=(congestion?[...schedules[0],...schedules[1]]:schedules[0]).flatMap(p=>[p.release,p.release+785,p.arrival].map(phase));
            const point=events.sort((a,b)=>a-b).find(v=>v>time+.25);
            render(point??Math.min(...events));stop();
        }
        plug.addEventListener('click',()=>{const wasPlaying=playing;attached=!attached;reset(wasPlaying);});
        traffic.addEventListener('click',()=>{sending=!sending;reset(sending);});
        play.addEventListener('click',()=>playing?stop():resume());
        step.addEventListener('click',next);
        congest.addEventListener('click',()=>{congestion=!congestion;reset(true);});
        reduced.addEventListener?.('change',()=>{if(reduced.matches)stop();});
        return {setVisible(v){if(visible===v)return;visible=v;if(v)reset(false);else stop();}};
    }

    return {getHTML, setVisible(value) {
        if(value&&!instance) {
            const root=document.getElementById('dmx-link-observation');
            if(root)instance=init(root);
        }
        instance?.setVisible(value);
    }};
})();


