const Module_NetDmxFixtureCatalog = (() => {
    const universeCapacity = 512;
    const visibleTrains = 8;
    const minimumFixtures = 1;
    const faderLimits = [120, 512, 1024, 2048, 4096, 10000];
    const maximumFixtures = faderLimits.at(-1);
    const trainsPerPage = 24;
    const initialFixtures = 24;
    const universeColors = ['#72beff', '#ffa660', '#78dc9f', '#c7a4ff', '#f8d96a'];
    const groups = [
        {
            label: 'Fresnel',
            image: 'assets/dmx_on_lan/fixture-fresnel.webp',
            fixtures: [
                { maker: 'ARRI', name: '650 Plus', channels: 1, externalDimmer: true, url: 'https://www.arri.com/en/lighting/daylight-tungsten/tungsten/arri-junior/arri-650-plus' },
                { maker: '丸茂電機', name: 'LSF2-605-WW', channels: 1, url: 'https://www.marumo.co.jp/lineup/lsf2_lsc2_605/' },
                { maker: 'ARRI', name: 'L7-C Plus', channels: 42, url: 'https://www.arri.com/en/lighting/led-spotlights/l-series-plus/tech-specs' }
            ]
        },
        {
            label: 'PAR',
            image: 'assets/dmx_on_lan/fixture-par.webp',
            fixtures: [
                { maker: '丸茂電機', name: 'SPH3-1000-AL', channels: 1, externalDimmer: true, url: 'https://www.marumo.co.jp/lineup_category/parlight/' },
                { maker: 'ETC', name: 'Source Four PAR EA', channels: 1, externalDimmer: true, url: 'https://www.etcconnect.com/Products/Legacy/Legacy-Lighting-Fixtures.aspx' },
                { maker: 'ETC', name: 'ColorSource PAR', channels: 6, url: 'https://www.etcconnect.com/Products/Entertainment-Fixtures/ColorSource-PAR/Tech-Specs.aspx' },
                { maker: 'ROBE', name: 'ParFect 150 RGBA', channels: 17, url: 'https://www.robe.cz/parfect-150-rgba' },
                { maker: 'CHAUVET Professional', name: 'COLORado 2-Quad Zoom', channels: 17, url: 'https://chauvetprofessional.com/product/colorado-2-quad-zoom/' }
            ]
        },
        {
            label: 'Moving Head',
            image: 'assets/dmx_on_lan/fixture-moving-head.webp',
            fixtures: [
                { maker: 'Martin', name: 'MAC Aura', channels: 25, url: 'https://adn.harmanpro.com/site_elements/executables/6756_1526699610/UM_MACAura_EN_B_original.pdf' },
                { maker: 'ROBE', name: 'MegaPointe', channels: 39, url: 'https://www.robe.cz/megapointe' },
                { maker: 'ROBE', name: 'T1 Profile', channels: 53, url: 'https://www.robe.cz/t1-profile' },
                { maker: 'Martin', name: 'MAC Ultra Performance', channels: 58, url: 'https://adn.harmanpro.com/site_elements/resources/24235_1700224338/Martin_MACUltraPerformance_SpecSheet%20%281%29_original.pdf' },
                { maker: 'Martin', name: 'MAC Aura PXL', channels: 512, url: 'https://adn.harmanpro.com/site_elements/resources/25982_1758233728/Martin_MACAuraPXL_SpecSheet_9_25_original.pdf' }
            ]
        }
    ];

    function getHTML() {
        return `
            <section id="dmx-fixture-catalog" class="dmx-fixture-catalog" aria-labelledby="dmx-fixture-title">
                <h2 id="dmx-fixture-title">なぜDMXが増えていったの？</h2>
                <div class="dmx-fixture-groups">
                    ${groups.map(group => `
                        <section class="dmx-fixture-group" aria-label="${group.label}">
                            <div class="dmx-fixture-group-head">
                                <h3>${group.label}</h3>
                                <button type="button" data-step="-1" aria-label="${group.label}の前の機種">▲</button>
                                <button type="button" data-step="1" aria-label="${group.label}の次の機種">▼</button>
                            </div>
                            <button type="button" class="dmx-fixture-choice" aria-pressed="false">
                                <img src="${group.image}" draggable="false" alt="">
                                <span class="dmx-fixture-maker"></span>
                                <strong class="dmx-fixture-name"></strong>
                                <span class="dmx-fixture-ch"></span>
                            </button>
                            <a class="dmx-fixture-official" target="_blank" rel="noopener noreferrer">公式資料 ↗</a>
                        </section>`).join('')}
                </div>
                <p class="dmx-fixture-note">上下スワイプ・▲▼で機種切替。画像は種類ごとの代表姿図。</p>
                <div class="dmx-fixture-count">
                    <label for="dmx-fixture-number">灯具台数</label>
                    <input type="number" inputmode="numeric" id="dmx-fixture-number" min="${minimumFixtures}" max="${maximumFixtures}" step="1" value="${initialFixtures}" aria-describedby="dmx-fixture-range-hint">
                    <span id="dmx-fixture-range-hint" title="1〜10,000台を入力できます">台</span>
                    <input type="range" id="dmx-fixture-quantity" min="${minimumFixtures}" max="${faderLimits[0]}" value="${initialFixtures}" aria-label="灯具台数フェーダー">
                </div>
                <section class="dmx-fixture-result-panel" aria-label="計算結果">
                    <div class="dmx-fixture-results">
                        <div><span>必要ch数</span><strong data-total="channels"></strong></div>
                        <div><span>1 Universeの収容台数</span><strong data-total="capacity"></strong></div>
                        <div><span>必要Universe数</span><output class="dmx-fixture-train-count" for="dmx-fixture-number dmx-fixture-quantity"></output></div>
                    </div>
                    <div class="dmx-fixture-train-label">
                        <span>DMX通信列車 · 1本で1 Universe</span>
                        <button type="button" class="dmx-fixture-train-toggle" aria-controls="dmx-fixture-train-region" aria-expanded="false" hidden></button>
                    </div>
                    <div class="dmx-fixture-train-pages" hidden>
                        <label for="dmx-fixture-train-page">列車のページ</label>
                        <input type="range" id="dmx-fixture-train-page" min="1" value="1">
                        <output for="dmx-fixture-train-page"></output>
                    </div>
                    <div id="dmx-fixture-train-region" class="dmx-fixture-train-scroll" role="region" aria-label="UniverseごとのDMX通信列車">
                        <ol class="dmx-fixture-trains"></ol>
                    </div>
                    <details class="dmx-fixture-note dmx-fixture-rules">
                        <summary>計算式と条件</summary>
                        <div class="dmx-fixture-formulas">
                            <span>必要ch数 <strong data-result="channels"></strong></span>
                            <span>収容台数 <strong data-result="capacity"></strong></span>
                            <span>Universe数 <strong data-result="universes"></strong></span>
                        </div>
                        <p class="dmx-fixture-conditions"></p>
                    </details>
                </section>
            </section>`;
    }

    function init(root, teacher) {
        const cards = [...root.querySelectorAll('.dmx-fixture-group')];
        const quantity = root.querySelector('#dmx-fixture-quantity');
        const number = root.querySelector('#dmx-fixture-number');
        const trainToggle = root.querySelector('.dmx-fixture-train-toggle');
        const trainPage = root.querySelector('#dmx-fixture-train-page');
        const trainPageLabel = trainPage.parentElement.querySelector('output');
        const conditions = root.querySelector('.dmx-fixture-conditions');
        const trains = root.querySelector('.dmx-fixture-trains');
        const trainCount = root.querySelector('.dmx-fixture-train-count');
        const totalChannels = root.querySelector('[data-total="channels"]');
        const totalCapacity = root.querySelector('[data-total="capacity"]');
        const channelResult = root.querySelector('[data-result="channels"]');
        const capacityResult = root.querySelector('[data-result="capacity"]');
        const universeResult = root.querySelector('[data-result="universes"]');
        const positions = groups.map(() => 0);
        let activeGroup = 0;
        let count = initialFixtures;
        let showAllTrains = false;

        function renderResults() {
            const fixture = groups[activeGroup].fixtures[positions[activeGroup]];
            const channels = fixture.channels;
            const perUniverse = Math.floor(universeCapacity / channels);
            const required = Math.ceil(count / perUniverse);
            totalChannels.textContent = (channels * count).toLocaleString('ja-JP');
            totalCapacity.textContent = `${perUniverse}台`;
            channelResult.textContent = `${channels} × ${count} = ${(channels * count).toLocaleString('ja-JP')}ch`;
            capacityResult.textContent = `512 ÷ ${channels} → ${perUniverse}台`;
            universeResult.textContent = `${count} ÷ ${perUniverse} → ${required}`;
            trainCount.textContent = `${required.toLocaleString('ja-JP')}本`;
            const fixtureCondition = fixture.externalDimmer
                ? '外部調光器で1灯ずつ制御する教材例。'
                : '単一Universeに収まる最大chのモード。';
            conditions.textContent = `${fixtureCondition} 数字欄は1〜10,000台。収容台数はアドレス上の上限（切り捨て）。入り切らない灯具は次のUniverseへ。`;

            teacher.replaceChildren();
            const emphasis = (value, cls) => { const el = document.createElement('strong'); el.className = cls; el.textContent = value; return el; };
            teacher.append(fixture.name, 'を', emphasis(`${count.toLocaleString('ja-JP')}台`, 'key-value'), '、1台', emphasis(`${channels}ch`, 'key-term'), 'で使うと、1 Universeには', emphasis(`${perUniverse}台`, 'key-value'), '分まで入るね。', document.createElement('br'), 'DMXが', emphasis(`${required.toLocaleString('ja-JP')}系統`, 'key-term'), required === 1 ? 'で足りるよ。機種や台数を変えてみよう。' : '必要になるよ。');
            const remaining = Math.max(0, required - visibleTrains);
            if (!remaining) showAllTrains = false;
            trainToggle.hidden = !remaining;
            trainToggle.setAttribute('aria-expanded', String(showAllTrains));
            trainToggle.textContent = showAllTrains ? `先頭${visibleTrains}本に戻す` : `残り${remaining.toLocaleString('ja-JP')}本を表示`;
            trains.parentElement.tabIndex = 0;
            trains.classList.toggle('is-expanded', showAllTrains);

            const pages = Math.max(1, Math.ceil(required / trainsPerPage));
            trainPage.max = String(pages);
            trainPage.parentElement.hidden = !showAllTrains || pages === 1;
            const page = trainPage.valueAsNumber;
            trainPageLabel.textContent = `${page} / ${pages}`;
            const first = showAllTrains ? (page - 1) * trainsPerPage : 0;
            const displayed = Math.min(required - first, showAllTrains ? trainsPerPage : visibleTrains);
            trains.innerHTML = Array.from({ length: displayed }, (_, index) => {
                const i = first + index;
                const allocated = Math.min(perUniverse, count - i * perUniverse);
                const used = allocated * channels;
                const color = universeColors[i] ?? '#a3b5c1';
                return `
                    <li style="--train-color:${color}">
                        <strong>U${i + 1}</strong>
                        <span class="dmx-fixture-train" aria-hidden="true">
                            <b></b>${Array.from({ length: 4 }, (_, wagon) => {
                                const fill = Math.max(0, Math.min(100, (used / universeCapacity * 4 - wagon) * 100));
                                return `<i style="--wagon-fill:${fill}%"></i>`;
                            }).join('')}
                        </span>
                        <span class="dmx-fixture-allocation">${allocated}台 · ${used}ch</span>
                    </li>`;
            }).join('');
        }

        function renderCard(index) {
            const card = cards[index];
            const fixture = groups[index].fixtures[positions[index]];
            card.querySelector('.dmx-fixture-maker').textContent = fixture.maker;
            card.querySelector('.dmx-fixture-name').textContent = fixture.name;
            card.querySelector('.dmx-fixture-ch').textContent = `${fixture.channels}ch`;
            const official = card.querySelector('a');
            official.href = fixture.url;
            official.setAttribute('aria-label', `${fixture.maker} ${fixture.name}のメーカー公式資料（新しいタブ）`);
        }

        function selectGroup(index) {
            activeGroup = index;
            showAllTrains = false;
            cards.forEach((card, i) => {
                card.querySelector('.dmx-fixture-choice').setAttribute('aria-pressed', String(i === index));
            });
            trains.parentElement.scrollTop = 0;
            renderResults();
        }

        cards.forEach((card, index) => {
            const choice = card.querySelector('.dmx-fixture-choice');
            const cycle = step => {
                const length = groups[index].fixtures.length;
                positions[index] = (positions[index] + step + length) % length;
                renderCard(index);
                selectGroup(index);
            };

            let swipe;
            let suppressClick = false;
            choice.addEventListener('pointerdown', event => {
                if (!event.isPrimary || event.button !== 0) return;
                suppressClick = false;
                swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
                choice.setPointerCapture(event.pointerId);
            });
            choice.addEventListener('lostpointercapture', () => { swipe = undefined; });
            choice.addEventListener('pointerup', event => {
                if (swipe?.id !== event.pointerId) return;
                const dx = event.clientX - swipe.x;
                const dy = event.clientY - swipe.y;
                swipe = undefined;
                if (Math.abs(dy) < 30 || Math.abs(dy) < 1.25 * Math.abs(dx)) return;
                suppressClick = true;
                cycle(dy < 0 ? 1 : -1);
            });
            choice.addEventListener('click', event => {
                if (!suppressClick || event.detail === 0) selectGroup(index);
                suppressClick = false;
            });
            card.querySelectorAll('[data-step]').forEach(button => {
                button.addEventListener('click', () => cycle(Number(button.dataset.step)));
            });
            renderCard(index);
        });

        function updateCount(value) {
            count = value;
            quantity.value = String(count);
            quantity.setAttribute('aria-valuetext', `${count}台`);
            renderResults();
        }

        function updateFromNumber(value) {
            quantity.max = String(faderLimits.find(limit => value <= limit));
            updateCount(value);
        }

        function commitNumber() {
            if (Number.isFinite(number.valueAsNumber)) {
                updateFromNumber(Math.min(maximumFixtures, Math.max(minimumFixtures, Math.round(number.valueAsNumber))));
            }
            number.value = String(count);
            number.removeAttribute('aria-invalid');
        }

        quantity.addEventListener('input', () => {
            updateCount(quantity.valueAsNumber);
            number.value = String(count);
            number.removeAttribute('aria-invalid');
        });
        number.addEventListener('input', () => {
            if (number.validity.valid && Number.isInteger(number.valueAsNumber)) {
                number.removeAttribute('aria-invalid');
                updateFromNumber(number.valueAsNumber);
            } else if (number.value || number.validity.badInput) {
                number.setAttribute('aria-invalid', 'true');
            } else {
                number.removeAttribute('aria-invalid');
            }
        });
        number.addEventListener('blur', commitNumber);
        number.addEventListener('keydown', event => {
            if (event.key === 'Enter') {
                event.preventDefault();
                commitNumber();
            }
        });
        trainPage.addEventListener('input', () => {
            trains.parentElement.scrollTop = 0;
            renderResults();
        });
        trainToggle.addEventListener('click', () => {
            trainPage.value = '1';
            showAllTrains = !showAllTrains;
            trains.parentElement.scrollTop = 0;
            renderResults();
        });
        quantity.setAttribute('aria-valuetext', `${count}台`);
        selectGroup(0);
        return renderResults;
    }

    return { getHTML, init };
})();
