const Module_NetDmxLink = (() => {
    const end = 6250, pace = .66;
    const route = {from:579, switch:338, to:150, inTime:450, outTime:450};
    const colors = ['#429aff','#ff9943','#43cd7c','#b68aff','#ffda52','#5be5e9','#fa81b8'];
    // The two examples use exactly the same applications' send events.
    // The lower path has one illustrative wait at the Switch. Nothing overtakes it.
    const sends = [[260,1],[510,2],[830,3],[1130,4],[1660,1],[1950,5],[2250,6],[2580,7],[3060,1],[4460,1],[4810,2],[5110,3]];
    const schedules = [false,true].map(congested => sends.map(([send,u]) => {
        const atSwitch = send + route.inTime;
        const release = atSwitch + (congested && send === 3060 ? 1150 : 0);
        return {send,u,atSwitch,release,arrival:release+route.outTime};
    }));
    let instance;
    function lane(mode,title,caption) {
        return `<section class="dmx-link-lane" data-lane="${mode}" aria-label="${title}">
            <div class="dmx-link-lane-head"><h4>${title}</h4><span data-lane-status></span></div>
            <svg class="dmx-link-hardware" viewBox="0 0 640 154" role="img" aria-label="${title}。右の照明卓からSwitchを通り、左のNodeへ。">
                <defs>
                    <linearGradient id="dmxl-case-${mode}" x2="0" y2="1"><stop stop-color="#293b52"/><stop offset="1" stop-color="#131d2a"/></linearGradient>
                    <clipPath id="dmxl-path-${mode}"><rect x="136" y="55" width="464" height="36" rx="7"/></clipPath>
                </defs>
                <text class="dmx-link-end" x="20" y="28">Node</text>
                <text class="dmx-link-end" x="338" y="28" text-anchor="middle">Switch</text>
                <text class="dmx-link-end" x="618" y="28" text-anchor="end">照明卓</text>
                <rect x="10" y="41" width="148" height="68" rx="9" fill="url(#dmxl-case-${mode})" stroke="#748fa6" stroke-width="2"/>
                <circle cx="25" cy="62" r="6" data-led="link"/><text x="35" y="66" class="dmx-link-engraving">LINK</text>
                <circle cx="25" cy="88" r="6" data-led="activity"/><text x="35" y="92" class="dmx-link-engraving">ACTIVITY</text>
                <path d="M127 58H155V88H127V81H122V65H127Z" fill="#07121c" stroke="#91aabf" stroke-width="2"/>
                <rect x="578" y="42" width="53" height="67" rx="7" fill="url(#dmxl-case-${mode})" stroke="#748fa6" stroke-width="2"/>
                <path d="M586 58h33v11h-33zm1 21h6m5 0h6m5 0h6" fill="none" stroke="#91b5d1" stroke-width="2"/>
                <g data-link-cable>
                    <rect x="146" y="55" width="451" height="36" rx="7" fill="#142a42" stroke="#527699" stroke-width="2"/>
                    <path d="M135 64h31v18h-31z" fill="#709cb5" stroke="#bfdae9"/>
                    <path d="M147 64v-6l20 2 5 5" fill="none" stroke="#bfdae9"/>
                    <g data-link-switch>
                        <rect x="303" y="40" width="70" height="66" rx="7" fill="#2b4761" fill-opacity=".65" stroke="#678ba8" stroke-width="2"/>
                        <rect x="307" y="56" width="62" height="34" rx="5" fill="#203a51"/>
                        <path d="M315 48h5m6 0h5m6 0h5m6 0h5" stroke="#c2d8e9" stroke-width="1.2"/>
                    </g>
                    <g data-link-packets clip-path="url(#dmxl-path-${mode})"></g>
                </g>
                <path d="M202 127l14-8v5h74v6h-74v5z" fill="#9ebbd5"/>
                <path d="M413 127l14-8v5h76v6h-76v5z" fill="#9ebbd5"/>
                <text x="338" y="132" text-anchor="middle" class="dmx-link-queue" data-wait-note visibility="hidden">順番待ち</text>
            </svg>
            <p>${caption}</p>
        </section>`;
    }

    function getHTML() {
        return `<section id="dmx-link-observation" class="dmx-link-lab" hidden aria-labelledby="dmx-link-title">
            <header class="dmx-link-head"><h3 id="dmx-link-title">同じ青いU1、届き方は？</h3><span>観察用スロー</span></header>
            ${lane('normal','通常','青いU1はSwitchをそのまま通る。')}
            ${lane('congestion','一時混雑','青いU1はSwitchで順番を待つことがある。')}
            <footer class="dmx-link-footer">
                <div class="dmx-link-controls dmx-link-playback" role="group" aria-label="上下を同時に操作">
                    <button type="button" data-link-play>上下を再生</button>
                    <button type="button" data-link-step>コマ送り</button>
                </div>
                <div class="dmx-link-controls" role="group" aria-label="接続と通信">
                    <button type="button" data-link-toggle>プラグを抜く</button>
                    <button type="button" data-traffic-toggle>送信を止める</button>
                </div>
                <p class="dmx-link-message" data-link-message>上下とも右から同じタイミングで送信。違うのはSwitchでの待ち時間。</p>
            </footer>
        </section>`;
    }
    function init(root) {
        const ns='http://www.w3.org/2000/svg', by=q=>root.querySelector(q);
        const plug=by('[data-link-toggle]'), traffic=by('[data-traffic-toggle]');
        const play=by('[data-link-play]'), step=by('[data-link-step]'), note=by('[data-link-message]');
        const reduced=matchMedia('(prefers-reduced-motion: reduce)');
        let attached=true,sending=true,visible=false,playing=false,anchor=0,time=0,frame=0;
        const lerp=(a,b,f)=>a+(b-a)*f;
        function xAt(p,t) {
            if(t<p.atSwitch)return lerp(route.from,route.switch,(t-p.send)/route.inTime);
            if(t<p.release)return route.switch;
            return lerp(route.switch,route.to,(t-p.release)/route.outTime);
        }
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
            return {el,nodes,link:el.querySelector('[data-led="link"]'),activity:el.querySelector('[data-led="activity"]'),wait:el.querySelector('[data-wait-note]'),status:el.querySelector('[data-lane-status]')};
        });
        function statusLabel(waiting,blue,active) {
            if(!attached)return '未接続';
            if(!sending)return '接続あり・送信停止';
            if(waiting)return 'U1が順番待ち';
            if(blue)return 'U1が到着';
            if(active)return '接続あり・通信中';
            return time>=end?'再生終了':'接続あり';
        }
        function render(t) {
            time=t;
            for(const row of rows) {
                let waiting=false,active=false,blue=false;
                for(const {p,g} of row.nodes) {
                    const moving=attached&&sending&&t>=p.send&&t<p.arrival;
                    g.setAttribute('visibility',moving?'visible':'hidden');
                    if(moving) {
                        g.setAttribute('transform','translate('+xAt(p,t)+',0)');
                        if(t>=p.atSwitch && t<p.release)waiting=true;
                    }
                    if(attached&&sending&&t>=p.arrival&&t-p.arrival<300) {
                        active=true;if(p.u===1)blue=true;
                    }
                }
                row.el.classList.toggle('is-waiting',waiting);
                row.wait.setAttribute('visibility',waiting?'visible':'hidden');
                row.link.classList.toggle('is-lit',attached);
                // Illustrative pulse for port activity, not a packet counter.
                row.activity.classList.toggle('is-lit',active);
                const status=statusLabel(waiting,blue,active);
                if(row.status.textContent!==status)row.status.textContent=status;
            }
        }
        function stop() {
            if(frame)cancelAnimationFrame(frame);
            frame=0;playing=false;
            play.textContent=time>=end?'もう一度再生':time>0?'再開':'上下を再生';
        }
        function tick(now) {
            frame=0;
            if(!visible||!playing)return;
            render(Math.min(end,Math.max(0,(now-anchor)*pace)));
            if(time<end)frame=requestAnimationFrame(tick);
            else stop();
        }
        function resume() {
            if(!visible||!sending||!attached||playing)return;
            if(time>=end)render(0);
            playing=true;play.textContent='一時停止';anchor=performance.now()-time/pace;
            frame=requestAnimationFrame(tick);
        }
        function reset(run) {
            render(0);stop();
            root.dataset.connected=String(attached);
            plug.textContent=attached?'プラグを抜く':'プラグを差す';
            traffic.textContent=sending?'送信を止める':'送信する';
            play.disabled=step.disabled=!attached||!sending;
            note.textContent=!attached?'ケーブルを抜くと、上下ともLINKが消えます。':!sending?'送信を止めても、接続中なら上下ともLINKは点いたまま。':'上下で送信は同じ。下で青いU1が待つ間も、LINKは点いたまま。';
            if(run&&!reduced.matches)resume();
        }
        function next() {
            if(!attached||!sending)return;
            const events=schedules.flatMap(a=>a.flatMap(p=>[p.send,p.arrival,...(p.release>p.atSwitch?[p.atSwitch,p.release]:[])]));
            const point=events.sort((a,b)=>a-b).find(v=>v>time+.25);
            render(point??(time<end?end:0));stop();
        }
        plug.addEventListener('click',()=>{const wasPlaying=playing;attached=!attached;reset(wasPlaying);});
        traffic.addEventListener('click',()=>{sending=!sending;reset(sending);});
        play.addEventListener('click',()=>playing?stop():resume());
        step.addEventListener('click',next);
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
