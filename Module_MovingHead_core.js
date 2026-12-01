const Module_MovingHead = {
    panValue: 128,
    tiltValue: 128,
    panFineValue: 255,
    tiltFineValue: 128,
    mode: '8bit',
    resolutionMode: false,
    panRange: 540,
    tiltRange: 270,
    powerOn: false,
    errorMode: false,
    status: 'POWER OFF',
    phase: 'off',
    phaseStart: 0,
    animId: null,
    dragging: null,
    cal: {
        panStart: false,
        panEnd: false,
        tiltStart: false,
        tiltEnd: false,
        panEndError: false,
        tiltEndError: false
    },
    calPosition: { pan: 0.5, tilt: 0.5 },

    getHTML() {
        return `
            <div class="movinghead-root">
                <div class="mh-topbar">
                    <div>
                        <div class="mh-title">Moving Head Calibration Test v1.2</div>
                        <div class="mh-subtitle">Calibration / Error / 16bit精度比較 / PAN540°回転</div>
                    </div>
                    <div class="mh-top-controls">
                        <button class="mh-btn power" id="mh-power-btn">POWER OFF</button>
                        <button class="mh-btn error" id="mh-error-btn">CAL ERROR OFF</button>
                        <button class="mh-btn compare" id="mh-resolution-btn">精度比較 OFF</button>
                        <div class="mh-mode-switch">
                            <button id="mh-mode-8" class="mh-mode-btn active">8-bit</button>
                            <button id="mh-mode-16" class="mh-mode-btn">16-bit</button>
                        </div>
                    </div>
                </div>

                <div class="mh-layout">
                    <div class="mh-panel mh-control-panel">
                        <div class="mh-panel-title">1. DMX FADER + CAL INDICATOR</div>
                        <div class="mh-fader-bank mh-normal-faders">
                            ${this.createFaderHTML('pan', 'PAN', '#00e5ff')}
                            ${this.createFaderHTML('tilt', 'TILT', '#ffca28')}
                        </div>
                        <div class="mh-resolution-faders">
                            ${this.createResFaderHTML('rpan', 'PAN Coarse', '#00e5ff')}
                            ${this.createResFaderHTML('rpanfine', 'PAN Fine', '#fff176')}
                        </div>
                        <div class="mh-readout-grid mh-compact-readouts">
                            <div class="mh-readout-row"><span id="mh-pan-angle-label">PAN</span><strong id="mh-pan-dmx">128</strong><strong id="mh-pan-angle">0.0°</strong><span id="mh-pan-dmx-label" class="mh-readout-caption">DMX</span></div>
                            <div class="mh-readout-row"><span id="mh-tilt-angle-label">TILT</span><strong id="mh-tilt-dmx">128</strong><strong id="mh-tilt-angle">0.0°</strong><span id="mh-tilt-dmx-label" class="mh-readout-caption">DMX</span></div>
                        </div>
                    </div>

                    <div class="mh-panel mh-canvas-panel">
                        <div class="mh-panel-title">2. NORMAL / ERROR / 精度比較 VIEW</div>
                        <div id="mh-3d-stage" style="display:block;position:relative;flex:1;min-height:0;width:100%;overflow:hidden;background:#151c26"><div id="mh-3d-loading" role="status" aria-live="polite" style="position:absolute;inset:0;z-index:3;display:grid;place-content:center;text-align:center;padding:20px;background:#151c26;color:#e5edf4;font-size:17px;overflow-wrap:anywhere">3Dモデル読み込み中…</div><div id="mh-3d-viewbar" style="position:absolute;z-index:1;top:6px;left:6px;right:6px;display:none;gap:4px;flex-wrap:wrap"><button class="mh-btn" data-mh-view="catalog">斜め</button><button class="mh-btn" data-mh-view="front">正面</button><button class="mh-btn" data-mh-view="side">側面</button><button class="mh-btn" data-mh-view="rear">背面</button><button class="mh-btn" data-mh-view="top">上</button></div><div id="mh-3d-overlay" style="position:absolute;z-index:1;bottom:6px;left:8px;right:8px;pointer-events:none;color:white;font-size:16px"></div></div><div id="mh-3d-status" role="status">3Dモデル読み込み中…</div>
                    </div>

                    <div class="mh-panel mh-info-panel">
                        <div class="mh-panel-title">3. CALIBRATION STATE</div>
                        <div class="mh-status-box">
                            <div class="mh-status-line"><b>POWER</b><span class="mh-status-value" id="mh-power-state">OFF</span></div>
                            <div class="mh-status-line"><b>STATUS</b><span class="mh-status-value" id="mh-status-state">POWER OFF</span></div>
                            <div class="mh-status-line"><b>PHASE</b><span class="mh-status-value" id="mh-phase-state">---</span></div>
                            <div class="mh-status-line"><b>RANGE（例）</b><span class="mh-status-value">PAN 540° / TILT 270°</span></div>
                        </div>
                        <div class="mh-mini-leds">
                            <div class="mh-led" id="mh-led-pan-start">PAN START</div>
                            <div class="mh-led" id="mh-led-pan-end">PAN END</div>
                            <div class="mh-led" id="mh-led-tilt-start">TILT START</div>
                            <div class="mh-led" id="mh-led-tilt-end">TILT END</div>
                        </div>
                        <div class="mh-note">
                            <strong>狙い：</strong><br>
                            この教材では端の検出で基準を確認する機構例を示す。実機の原点検出・可動域・初期化方式は機種による。PAN 540°の理論刻みは8bit約2.118°、16bit約0.00824°。位置決め精度とは異なる。
                        </div>
                        <div class="mh-note mh-error-note">
                            <strong>エラー：</strong><br>
                            CAL ERROR ONでは、下段のエラー側が指令位置からズレる。Endを検出できない状態も表示する。
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    createFaderHTML(id, label, color) {
        return `
            <div class="mh-fader-block">
                <div class="mh-fader-head"><span id="mh-${id}-label">${label}</span><span id="mh-${id}-percent">50%</span></div>
                <div class="mh-fader-wrap">
                    <div class="mh-cal-indicator">
                        <div class="mh-cal-mark end" id="mh-${id}-end-mark">END</div>
                        <div class="mh-cal-error-stop" id="mh-${id}-error-stop">END ×</div>
                        <div class="mh-cal-mark start" id="mh-${id}-start-mark">START</div>
                    </div>
                    <div class="mh-fader-track-wrap" id="mh-${id}-track" data-fader="${id}">
                        <div class="mh-fader-track"></div>
                        <div class="mh-fader-fill" id="mh-${id}-fill" style="background:${color};"></div>
                        <div class="mh-fader-knob" id="mh-${id}-knob"><div style="background:${color};"></div></div>
                    </div>
                    <div class="mh-step-stack">
                        <button class="mh-step-btn" id="mh-${id}-up">▲</button>
                        <button class="mh-step-btn" id="mh-${id}-down">▼</button>
                    </div>
                </div>
            </div>
        `;
    },


    createResFaderHTML(id, label, color) {
        return `
            <div class="mh-fader-block mh-res-fader-block">
                <div class="mh-fader-head"><span>${label}</span><span id="mh-${id}-percent">50%</span></div>
                <div class="mh-res-fader-wrap">
                    <div class="mh-res-scale"><span>255</span><span>128</span><span>0</span></div>
                    <div class="mh-fader-track-wrap mh-res-track" id="mh-${id}-track" data-fader="${id}">
                        <div class="mh-fader-track"></div>
                        <div class="mh-fader-fill" id="mh-${id}-fill" style="background:${color};"></div>
                        <div class="mh-fader-knob" id="mh-${id}-knob"><div style="background:${color};"></div></div>
                    </div>
                    <div class="mh-step-stack mh-res-step">
                        <button class="mh-step-btn" id="mh-${id}-up">▲</button>
                        <button class="mh-step-btn" id="mh-${id}-down">▼</button>
                    </div>
                </div>
            </div>
        `;
    },

    init() { this.text('mh-3d-status','3Dモデル読み込み中…'); },
    resizeCanvas() {},
    updateSystem() {},
    
    destroy() {
        if (this.animId) cancelAnimationFrame(this.animId);
        this.animId = null;
        window.removeEventListener('resize', this._resizeHandler);
        window.removeEventListener('mousemove', this._moveHandler);
        window.removeEventListener('mouseup', this._upHandler);
        window.removeEventListener('touchmove', this._moveHandler);
        window.removeEventListener('touchend', this._upHandler);
    },

    bindEvents() {
        this._resizeHandler = () => this.resizeCanvas();
        window.addEventListener('resize', this._resizeHandler);
        const bindButton = (id, fn) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.onclick = null;
            el.onpointerdown = (e) => {
                e.preventDefault();
                e.stopPropagation();
                fn();
            };
        };
        bindButton('mh-power-btn', () => this.togglePower());
        bindButton('mh-error-btn', () => this.toggleError());
        bindButton('mh-resolution-btn', () => this.toggleResolution());
        bindButton('mh-mode-8', () => this.setMode('8bit'));
        bindButton('mh-mode-16', () => this.setMode('16bit'));
        ['pan', 'tilt', 'rpan', 'rpanfine'].forEach(id => {
            const track = document.getElementById(`mh-${id}-track`);
            if (!track) return;
            track.addEventListener('mousedown', e => this.startDrag(e, id));
            track.addEventListener('touchstart', e => this.startDrag(e, id), { passive: false });
            const upBtn = document.getElementById(`mh-${id}-up`);
            const downBtn = document.getElementById(`mh-${id}-down`);
            if (upBtn) upBtn.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); this.stepValue(id, 1); };
            if (downBtn) downBtn.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); this.stepValue(id, -1); };
        });
        this._moveHandler = e => this.onDrag(e);
        this._upHandler = () => this.endDrag();
        window.addEventListener('mousemove', this._moveHandler);
        window.addEventListener('mouseup', this._upHandler);
        window.addEventListener('touchmove', this._moveHandler, { passive: false });
        window.addEventListener('touchend', this._upHandler);
    },

    togglePower() {
        this.powerOn = !this.powerOn;
        if (this.powerOn && this.resolutionMode) this.toggleResolution();
        if (this.powerOn) this.startCalibration();
        else {
            this.phase = 'off';
            this.status = 'POWER OFF';
            this.calPosition = { pan: 0.5, tilt: 0.5 };
            this.resetCalibrationMarks();
        }
        this.updateSystem();
    },

    syncTopButtons() {
        const pbtn = document.getElementById('mh-power-btn');
        if (pbtn) {
            pbtn.classList.toggle('active', this.powerOn);
            pbtn.textContent = this.powerOn ? 'POWER ON' : 'POWER OFF';
        }
        const ebtn = document.getElementById('mh-error-btn');
        if (ebtn) {
            ebtn.classList.toggle('active', this.errorMode);
            ebtn.textContent = this.resolutionMode ? 'CAL ERROR OFF' : (this.errorMode ? 'CAL ERROR ON' : 'CAL ERROR OFF');
        }
        const rbtn = document.getElementById('mh-resolution-btn');
        if (rbtn) {
            rbtn.classList.toggle('active', this.resolutionMode);
            rbtn.textContent = this.resolutionMode ? '精度比較中' : '精度比較 OFF';
        }
        const m8 = document.getElementById('mh-mode-8');
        const m16 = document.getElementById('mh-mode-16');
        if (m8 && m16) {
            if (this.resolutionMode) {
                m8.classList.remove('active');
                m16.classList.add('active');
                m8.setAttribute('aria-disabled', 'true');
                m16.setAttribute('aria-disabled', 'true');
            } else {
                m8.removeAttribute('aria-disabled');
                m16.removeAttribute('aria-disabled');
                m8.classList.toggle('active', this.mode === '8bit');
                m16.classList.toggle('active', this.mode === '16bit');
            }
        }
    },

    toggleError() {
        if (this.resolutionMode) {
            // 比較モードとキャリブレーションエラーは混ぜない。
            this.toggleResolution();
            this.phase = this.powerOn ? this.phase : 'off';
            this.status = this.powerOn ? this.status : 'POWER OFF';
        }
        this.errorMode = !this.errorMode;
        this.syncTopButtons();
        if (this.powerOn) this.startCalibration();
        this.updateCanvasMode();
        this.updateSystem();
    },

    toggleResolution() {
        this.resolutionMode = !this.resolutionMode;
        if (this.resolutionMode) {
            // v0.15 FIX:
            // 8/16比較では、キャリブレーション／エラー表示を完全に切り離す。
            // 左フェーダー＝Coarse、右フェーダー＝Fine。
            this.powerOn = false;
            this.errorMode = false;
            const oldMax = this.getMaxValue();
            const pan16 = Math.round(this.panValue / oldMax * 65535);
            const tilt16 = Math.round(this.tiltValue / oldMax * 65535);
            this.mode = '16bit';
            this.phase = 'resolution';
            this.status = '16bit 精度比較中';
            this.resetCalibrationMarks();
            this.panValue = pan16 >> 8;
            this.tiltValue = tilt16 >> 8;
            this.panFineValue = pan16 & 255;
            this.tiltFineValue = tilt16 & 255;
        } else {
            this.panValue = this.panValue * 256 + this.panFineValue;
            this.tiltValue = this.tiltValue * 256 + this.tiltFineValue;
            this.phase = 'off';
            this.status = 'POWER OFF';
        }
        this.syncTopButtons();
        this.updateCanvasMode();
        this.updateSystem();
    },

    startCalibration() {
        this.resetCalibrationMarks();
        this.phase = 'pan_start';
        this.status = 'CALIBRATING';
        this.phaseStart = performance.now();
        this.calPosition = { pan: 0.5, tilt: 0.5 };
    },

    resetCalibrationMarks() {
        this.cal = { panStart: false, panEnd: false, tiltStart: false, tiltEnd: false, panEndError: false, tiltEndError: false };
    },

    setMode(mode) {
        if (this.resolutionMode) return;
        const oldMax = this.getMaxValue();
        this.mode = mode;
        const max = this.getMaxValue();
        this.panValue = Math.max(0, Math.min(max, Math.round(this.panValue / oldMax * max)));
        this.tiltValue = Math.max(0, Math.min(max, Math.round(this.tiltValue / oldMax * max)));
        document.getElementById('mh-mode-8').classList.toggle('active', mode === '8bit');
        document.getElementById('mh-mode-16').classList.toggle('active', mode === '16bit');
        this.updateSystem();
    },

    startDrag(e, id) { e.preventDefault(); this.dragging = id; this.setValueFromPointer(e, id); },
    onDrag(e) { if (!this.dragging) return; e.preventDefault(); this.setValueFromPointer(e, this.dragging); },
    endDrag() { this.dragging = null; },

    setValueFromPointer(e, id) {
        const touch = e.touches ? e.touches[0] : e;
        const rect = document.getElementById(`mh-${id}-track`).getBoundingClientRect();
        const y = Math.max(0, Math.min(rect.height, touch.clientY - rect.top));
        const ratio = 1 - (y / rect.height);
        const value = Math.round(ratio * (this.resolutionMode ? 255 : this.getMaxValue()));
        if (id === 'pan' || id === 'rpan') this.panValue = value;
        if (id === 'tilt' || id === 'rtilt') this.tiltValue = value;
        if (id === 'rpanfine') this.panFineValue = value;
        if (id === 'rtiltfine') this.tiltFineValue = value;
        this.updateSystem();
    },

    stepValue(id, direction) {
        const max = this.resolutionMode ? 255 : this.getMaxValue();
        const step = 1; // 1 DMX count in the active resolution
        if (id === 'pan' || id === 'rpan') this.panValue = Math.max(0, Math.min(max, this.panValue + direction * step));
        if (id === 'tilt' || id === 'rtilt') this.tiltValue = Math.max(0, Math.min(max, this.tiltValue + direction * step));
        if (id === 'rpanfine') this.panFineValue = Math.max(0, Math.min(max, this.panFineValue + direction * step));
        if (id === 'rtiltfine') this.tiltFineValue = Math.max(0, Math.min(max, this.tiltFineValue + direction * step));
        this.updateSystem();
    },

    getMaxValue() { return this.mode === '8bit' ? 255 : 65535; },
    ratioToCenteredAngle(ratio, range) { return (ratio - 0.5) * range; },
    getPanRatio() { return this.panValue / this.getMaxValue(); },
    getTiltRatio() { return this.tiltValue / this.getMaxValue(); },

    loop(now) {
        this.updateCalibration(now);
        this.updateSystem();
        this.animId = requestAnimationFrame(t => this.loop(t));
    },

    updateCalibration(now) {
        if (!this.powerOn || this.phase === 'ready' || this.phase === 'error' || this.phase === 'off') return;
        const t = Math.min(1, (now - this.phaseStart) / 950);
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

        if (this.phase === 'pan_start') {
            this.calPosition.pan = 0.5 + (0 - 0.5) * ease;
            if (t >= 1) { this.cal.panStart = true; this.nextPhase('pan_end', now); }
        } else if (this.phase === 'pan_end') {
            const target = this.errorMode ? 0.84 : 1;
            this.calPosition.pan = 0 + (target - 0) * ease;
            if (t >= 1) {
                if (this.errorMode) { this.cal.panEndError = true; this.nextPhase('tilt_start', now); }
                else { this.cal.panEnd = true; this.nextPhase('tilt_start', now); }
            }
        } else if (this.phase === 'tilt_start') {
            this.calPosition.tilt = 0.5 + (0 - 0.5) * ease;
            if (t >= 1) { this.cal.tiltStart = true; this.nextPhase('tilt_end', now); }
        } else if (this.phase === 'tilt_end') {
            const target = this.errorMode ? 0.78 : 1;
            this.calPosition.tilt = 0 + (target - 0) * ease;
            if (t >= 1) {
                if (this.errorMode) { this.cal.tiltEndError = true; this.nextPhase('home', now); }
                else { this.cal.tiltEnd = true; this.nextPhase('home', now); }
            }
        } else if (this.phase === 'home') {
            this.calPosition.pan = this.calPosition.pan + (0.5 - this.calPosition.pan) * 0.08;
            this.calPosition.tilt = this.calPosition.tilt + (0.5 - this.calPosition.tilt) * 0.08;
            if (now - this.phaseStart > 1100) {
                this.phase = this.errorMode ? 'error' : 'ready';
                this.status = this.errorMode ? 'CALIBRATION ERROR' : 'READY';
            }
        }
    },

    nextPhase(phase, now) {
        this.phase = phase;
        this.phaseStart = now;
    },

    text(id, value) { const el = document.getElementById(id); if (el) el.textContent = value; },

    formatTilt(angle) {
        const digits=this.mode === '16bit' ? 4 : 2;
        if (Math.abs(angle) < 0.5 * Math.pow(10,-digits)) return '正面 0°';
        return angle < 0 ? `下 ${Math.abs(angle).toFixed(digits)}°` : `上 ${angle.toFixed(digits)}°`;
    },

    updateFader(id, ratio) {
        const knob = document.getElementById(`mh-${id}-knob`);
        const fill = document.getElementById(`mh-${id}-fill`);
        if (!knob || !fill) return;
        const y = ratio * 100;
        knob.style.bottom = `calc(${y}% - 23px)`;
        fill.style.height = `${y}%`;
    },

    updateIndicator(axis, side, ok, err) {
        const el = document.getElementById(`mh-${axis}-${side}-mark`);
        if (!el) return;
        if (this.resolutionMode) {
            el.classList.remove('active', 'error', 'current');
            el.textContent = side === 'start' ? (axis === 'pan' ? '0' : 'Fine 0') : (axis === 'pan' ? '255' : 'Fine 255');
            return;
        }
        const current = this.powerOn && this.phase === `${axis}_${side}`;
        const isEndError = side === 'end' && err;
        el.classList.toggle('active', ok && !isEndError);
        el.classList.toggle('error', false);
        el.classList.toggle('current', current && !isEndError);
        const label = side.toUpperCase();
        el.textContent = isEndError ? `${label} 本来位置` : ok ? `${label} ✓` : current ? `${label} ...` : label;
    },

    updateErrorStopLines() {
        const setStop = (axis, visible, ratio) => {
            const el = document.getElementById(`mh-${axis}-error-stop`);
            if (!el) return;
            el.classList.toggle('visible', !!visible);
            el.style.top = `${100 - ratio * 100}%`;
        };
        const panVisible = !this.resolutionMode && this.errorMode && (this.phase === 'pan_end' || this.cal.panEndError || this.phase === 'tilt_start' || this.phase === 'tilt_end' || this.phase === 'home' || this.phase === 'error');
        const tiltVisible = !this.resolutionMode && this.errorMode && (this.phase === 'tilt_end' || this.cal.tiltEndError || this.phase === 'home' || this.phase === 'error');
        setStop('pan', panVisible, 0.84);
        setStop('tilt', tiltVisible, 0.78);
    },

    updateLED(name, ok, err) {
        const el = document.getElementById(`mh-led-${name}`);
        if (!el) return;
        if (this.resolutionMode) {
            el.classList.remove('ok', 'err');
            el.textContent = name.includes('start') ? '8bit STEP' : '16bit FINE';
            return;
        }
        el.classList.toggle('ok', ok);
        el.classList.toggle('err', err);
        const base = name.toUpperCase().replace('-', ' ');
        el.textContent = err ? `${base} ×` : ok ? `${base} ✓` : base;
    }
};
