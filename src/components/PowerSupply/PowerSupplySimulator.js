import { useState, useEffect, useRef, useMemo } from 'react';
import { html } from '../../utilities/reactHtml.js';
import { REGULATOR_MODELS, solvePowerSupply } from '../../engines/powerSupplyEngine/psuSolver.js';

const PSU_DEFAULTS = {
  vsRms: 9,
  mainsFreq: 50,
  capUf: 1000,
  regulatorType: 'LM7805',
  loadMa: 350,
  ambientC: 25,
  heatsink: false
};

const COMPONENT_INFO = {
  transformer: {
    title: 'Step-Down Mains Transformer (T1)',
    body: 'Steps AC mains down to safe low-voltage secondary Vs(rms). Peak secondary amplitude is Vp = Vs × √2 (e.g. 9 Vrms × 1.414 = 12.73 Vp).'
  },
  bridge: {
    title: 'Full-Wave Bridge Rectifier (4 × 1N4007)',
    body: 'Two silicon diodes conduct on each half-cycle, folding negative cycles upward into 2f pulsating DC: Vrect(t) = max(|Vp·sin(ωt)| − 1.4 V, 0).'
  },
  capacitor: {
    title: 'Reservoir Filter Capacitor (C1 Electrolytic)',
    body: 'Charges near Vrect peak and supplies load current between mains peaks. Ripple approximates Vr(pp) ≈ I / (2·f·C). Note (+) polarity on DC rail.'
  },
  regulator: {
    title: '5 V Voltage Regulator Stage (IC1)',
    body: 'LM7805 (2.0 V dropout) & AMS1117-5.0 (1.15 V LDO) drop excess voltage as heat Pd = (Vin−5V)·IL. LM2596-5.0 buck switches at ~88% efficiency with minimal heat.'
  },
  load: {
    title: 'DC Output Load (RL = 5 V / IL)',
    body: 'Draws steady current IL from the regulated 5 V bus. Higher load current increases capacitor ripple, diode drop stress, and regulator junction temperature.'
  }
};

const PRACTICAL_PRESETS = [
  {
    id: 'normal',
    label: '1. Clean 5 V Regulation',
    desc: '9 Vrms AC, 1000 µF, 350 mA, LM7805 → Clean flat 5.00 V with safe margin above 7.0 V dropout threshold.',
    patch: { vsRms: 9, mainsFreq: 50, capUf: 1000, regulatorType: 'LM7805', loadMa: 350, heatsink: false }
  },
  {
    id: 'ripple',
    label: '2. Under-Sized Cap (Dropout Ripple)',
    desc: '9 Vrms AC, 220 µF, 650 mA → Large capacitor droop Vr(pp) ≈ 29 V? Clamped to trough; Vcap dips below 7 V and 5 V rail suffers dropout notch.',
    patch: { vsRms: 9, mainsFreq: 50, capUf: 220, regulatorType: 'LM7805', loadMa: 650, heatsink: false }
  },
  {
    id: 'ldo',
    label: '3. LDO Low-Headroom Advantage',
    desc: '6.3 Vrms AC (Vp=8.91V → 7.51V rectified, Vcap_min≈6.52V), 2200 µF, 300 mA: AMS1117-5.0 (6.15V min) stays REGULATED at 5.00 V while LM7805 (7.00V min) drops out.',
    patch: { vsRms: 6.3, mainsFreq: 50, capUf: 2200, regulatorType: 'AMS1117', loadMa: 300, heatsink: false }
  },
  {
    id: 'thermal',
    label: '4. Thermal Overload & Heatsink Test',
    desc: '18 Vrms AC (~24 V DC!), 900 mA into LM7805 → Pd ≈ 16 W! Toggle Heatsink or switch to LM2596 Buck to rescue Tj.',
    patch: { vsRms: 18, mainsFreq: 50, capUf: 2200, regulatorType: 'LM7805', loadMa: 900, heatsink: false }
  }
];

function PsuOscilloscopeCanvas({ waveforms, cursorIdx, simPhase, metrics, showAc = false, mainsFreq = 50 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !waveforms?.t?.length) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, rect.width || 620);
    const h = 250;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    ctx.fillStyle = isLight ? '#f8fafc' : '#050a14';
    ctx.fillRect(0, 0, w, h);

    const padL = 46, padR = 14, padT = 18, padB = 26;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const peakNeed = Math.max(8, (metrics.vp || 12.73) * 1.05);
    const gridChoices = [
      { step: 2, divs: 5 },
      { step: 2.5, divs: 6 },
      { step: 5, divs: 4 },
      { step: 5, divs: 5 },
      { step: 5, divs: 6 },
      { step: 10, divs: 4 }
    ];
    const chosen = gridChoices.find((g) => g.step * g.divs >= peakNeed) || { step: 10, divs: 4 };
    const maxV = chosen.step * chosen.divs;
    const minV = showAc ? -maxV : 0;
    const spanV = maxV - minV;
    const valToY = (v) => padT + ((maxV - Math.max(minV, Math.min(maxV, v))) / spanV) * plotH;

    // Grid
    ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.1)' : 'rgba(56,189,248,0.12)';
    ctx.lineWidth = 1;
    const totalDivs = showAc ? chosen.divs * 2 : chosen.divs;
    for (let i = 0; i <= totalDivs; i++) {
      const vTick = maxV - i * chosen.step;
      const y = valToY(vTick);
      const isZero = Math.abs(vTick) < 1e-6;
      const isFive = Math.abs(vTick - 5) < 1e-6;
      ctx.strokeStyle = isZero
        ? (isLight ? 'rgba(15,23,42,0.3)' : 'rgba(56,189,248,0.32)')
        : isFive
          ? 'rgba(16,185,129,0.22)'
          : (isLight ? 'rgba(15,23,42,0.1)' : 'rgba(56,189,248,0.12)');
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = isFive ? '#34d399' : (isLight ? '#475569' : '#94a3b8');
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.textAlign = 'right';
      const lbl = `${Number.isInteger(vTick) ? vTick : vTick.toFixed(1)}V`;
      ctx.fillText(lbl, padL - 6, y + 3);
    }
    for (let i = 0; i <= 8; i++) {
      const x = padL + (i / 8) * plotW;
      ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.1)' : 'rgba(56,189,248,0.12)';
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      const tMs = (i / 8) * waveforms.tMax * 1000;
      ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${tMs.toFixed(0)}ms`, x, h - 7);
    }

    // Min required Vin dropout reference dashed line
    const reqY = valToY(metrics.minRequiredVin);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = isLight ? 'rgba(225,29,72,0.55)' : 'rgba(251,113,133,0.55)';
    ctx.beginPath();
    ctx.moveTo(padL, reqY);
    ctx.lineTo(padL + plotW, reqY);
    ctx.stroke();
    ctx.restore();
    const minTxt = `Min Vin (${metrics.minRequiredVin.toFixed(2)}V)`;
    ctx.font = '9px JetBrains Mono, monospace';
    const tw = ctx.measureText(minTxt).width + 8;
    ctx.fillStyle = isLight ? 'rgba(248,250,252,0.92)' : 'rgba(5,10,20,0.92)';
    ctx.fillRect(padL + 6, reqY - 13, tw, 12);
    ctx.fillStyle = isLight ? '#be123c' : '#fb7185';
    ctx.textAlign = 'left';
    ctx.fillText(minTxt, padL + 10, reqY - 4);

    const drawSeries = (arr, color, lineWidth = 2, dashed = false) => {
      ctx.save();
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      for (let i = 0; i < arr.length; i++) {
        const x = padL + (i / (arr.length - 1)) * plotW;
        const y = valToY(arr[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    if (showAc) {
      const vacArr = waveforms.t.map((ti) => metrics.vp * Math.sin(2 * Math.PI * mainsFreq * ti));
      drawSeries(vacArr, isLight ? '#7c3aed' : '#a78bfa', 1.4, true);
    }
    drawSeries(waveforms.vrect, isLight ? '#d97706' : '#f59e0b', 1.7, true);
    drawSeries(waveforms.vcap, isLight ? '#0284c7' : '#22d3ee', 2.2, false);
    drawSeries(waveforms.vout, isLight ? '#059669' : '#10b981', 2.6, false);

    // Cursor marker
    const idx = Math.max(0, Math.min(waveforms.t.length - 1, cursorIdx));
    const cx = padL + (idx / (waveforms.t.length - 1)) * plotW;
    ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.5)' : 'rgba(226,232,240,0.55)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx, padT);
    ctx.lineTo(cx, padT + plotH);
    ctx.stroke();

    const dot = (val, col) => {
      const cy = valToY(val);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    };
    dot(waveforms.vrect[idx], '#f59e0b');
    dot(waveforms.vcap[idx], '#22d3ee');
    dot(waveforms.vout[idx], '#10b981');
  }, [waveforms, cursorIdx, simPhase, metrics, showAc, mainsFreq]);

  return html`<canvas ref=${canvasRef} className="w-full rounded-lg border" style=${{ height: '250px', borderColor: 'var(--border-subtle)' }} />`;
}

export function PowerSupplySimulator({ onBack }) {
  const [params, setParams] = useState({ ...PSU_DEFAULTS });
  const [playing, setPlaying] = useState(true);
  const [cursorFrac, setCursorFrac] = useState(0.25);
  const [selectedPart, setSelectedPart] = useState('regulator');
  const [experimentMode, setExperimentMode] = useState(false);
  const [showAc, setShowAc] = useState(false);

  const sim = useMemo(() => solvePowerSupply(params), [params]);
  const m = sim.metrics;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setCursorFrac((f) => (f + dt * 0.18) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const cursorIdx = Math.round(cursorFrac * (sim.waveforms.t.length - 1));
  const tCursorMs = (sim.waveforms.t[cursorIdx] || 0) * 1000;
  const vRectCursor = sim.waveforms.vrect[cursorIdx] || 0;
  const vCapCursor = sim.waveforms.vcap[cursorIdx] || 0;
  const vOutCursor = sim.waveforms.vout[cursorIdx] || 0;

  const badgeCol = m.dropoutStatus === 'REGULATED' ? '#34d399' : m.dropoutStatus === 'DROPOUT RIPPLE' ? '#fbbf24' : '#fb7185';
  const thermalCol = m.thermalStatus === 'SAFE' ? '#34d399' : m.thermalStatus.startsWith('HOT') ? '#fbbf24' : '#fb7185';

  return html`
    <div className="space-y-4 page-enter">
      <!-- Header -->
      <div className="lab-card glow-amber p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            ${onBack && html`<button onClick=${onBack} className="lab-btn lab-btn-ghost px-2.5 py-1 text-xs">← Back</button>`}
            <span className="lab-badge badge-l2">Level 2 • Power Supply Design</span>
            <span className="lab-badge" style=${{ background: 'rgba(16,185,129,0.14)', color: badgeCol, border: `1px solid ${badgeCol}55` }}>${m.dropoutStatus}</span>
            <span className="lab-badge" style=${{ background: 'rgba(245,158,11,0.12)', color: thermalCol, border: `1px solid ${thermalCol}55` }}>Tj = ${m.tjC.toFixed(1)} °C (${m.thermalStatus})</span>
          </div>
          <h2 className="font-display font-bold text-xl sm:text-2xl" style=${{ color: 'var(--text-primary)' }}>
            5 V DC Regulated Power Supply Simulator
          </h2>
          <p className="text-xs" style=${{ color: 'var(--text-secondary)' }}>
            Full AC-to-DC Conversion Chain: Step-Down Transformer → 4-Diode Bridge → Reservoir Capacitor → Linear/LDO/Buck Regulator → Load & Thermal Analysis
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick=${() => setExperimentMode(!experimentMode)}
            className=${`lab-btn text-xs ${experimentMode ? 'lab-btn-purple' : 'lab-btn-ghost'}`}
          >
            ⚗ ${experimentMode ? 'Hide Experiment Presets' : 'Practical Experiment Mode'}
          </button>
          <button onClick=${() => setPlaying(!playing)} className="lab-btn lab-btn-primary text-xs">
            ${playing ? '❚❚ Pause' : '▶ Play'}
          </button>
          <button onClick=${() => { setParams({ ...PSU_DEFAULTS }); setCursorFrac(0.25); }} className="lab-btn lab-btn-ghost text-xs">
            ↺ Reset
          </button>
        </div>
      </div>

      ${experimentMode && html`
        <div className="lab-card p-4 space-y-2.5">
          <div className="font-display font-semibold text-sm" style=${{ color: '#c4b5fd' }}>Guided Practical Power Supply Experiments</div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5">
            ${PRACTICAL_PRESETS.map((pr) => html`
              <button
                key=${pr.id}
                onClick=${() => setParams({ ...PSU_DEFAULTS, ...pr.patch })}
                className="p-3 rounded-xl text-left transition-all hover:border-cyan-400/50"
                style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}
              >
                <div className="font-semibold text-xs mb-1" style=${{ color: 'var(--accent-cyan-bright)' }}>${pr.label}</div>
                <div className="text-[11px] leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>${pr.desc}</div>
              </button>
            `)}
          </div>
        </div>
      `}

      <!-- Main Workspace -->
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <!-- Left Controls -->
        <div className="lg:col-span-4 space-y-4">
          <div className="lab-card glow-cyan p-4 space-y-3">
            <h3 className="font-display font-bold text-sm" style=${{ color: 'var(--accent-cyan-bright)' }}>Circuit & Component Controls</h3>

            <div className="space-y-1">
              <label className="text-xs font-mono" style=${{ color: 'var(--text-secondary)' }}>5 V Regulator IC Topology</label>
              <select
                className="lab-select w-full text-xs"
                value=${params.regulatorType}
                onChange=${(e) => setParams((p) => ({ ...p, regulatorType: e.target.value }))}
              >
                <option value="LM7805">LM7805 (Linear, Vdrop = 2.0 V)</option>
                <option value="AMS1117">AMS1117-5.0 (LDO, Vdrop = 1.15 V)</option>
                <option value="LM2596">LM2596-5.0 (Buck Switcher, 88% η)</option>
              </select>
              <div className="text-[11px] font-mono" style=${{ color: 'var(--text-muted)' }}>${sim.reg.pinout}</div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span style=${{ color: 'var(--text-secondary)' }}>Transformer Secondary (Vs)</span>
                <strong style=${{ color: 'var(--accent-cyan-bright)' }}>${params.vsRms} Vrms (Vp=${m.vp.toFixed(2)}V)</strong>
              </div>
              <input type="range" className="lab-slider" min="5" max="24" step="0.5" value=${params.vsRms}
                     onInput=${(e) => setParams((p) => ({ ...p, vsRms: Number(e.target.value) }))} />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span style=${{ color: 'var(--text-secondary)' }}>Reservoir Capacitor (C1)</span>
                <strong style=${{ color: 'var(--accent-cyan-bright)' }}>${params.capUf} µF</strong>
              </div>
              <input type="range" className="lab-slider" min="47" max="4700" step="10" value=${params.capUf}
                     onInput=${(e) => setParams((p) => ({ ...p, capUf: Number(e.target.value) }))} />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span style=${{ color: 'var(--text-secondary)' }}>Load Current (IL)</span>
                <strong style=${{ color: 'var(--accent-cyan-bright)' }}>${params.loadMa} mA (${(5000 / params.loadMa).toFixed(1)} Ω)</strong>
              </div>
              <input type="range" className="lab-slider" min="20" max="1500" step="10" value=${params.loadMa}
                     onInput=${(e) => setParams((p) => ({ ...p, loadMa: Number(e.target.value) }))} />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <div className="text-[11px] font-mono mb-1" style=${{ color: 'var(--text-secondary)' }}>Mains Freq</div>
                <div className="flex gap-1.5">
                  ${[50, 60].map((f) => html`
                    <button
                      key=${f}
                      onClick=${() => setParams((p) => ({ ...p, mainsFreq: f }))}
                      className="lab-btn flex-1 py-1 text-xs"
                      style=${params.mainsFreq === f
                        ? { background: 'rgba(6,182,212,0.2)', borderColor: 'var(--accent-cyan)', color: 'var(--accent-cyan-bright)' }
                        : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                    >${f} Hz</button>
                  `)}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono mb-1" style=${{ color: 'var(--text-secondary)' }}>Cooling Mode</div>
                <button
                  onClick=${() => setParams((p) => ({ ...p, heatsink: !p.heatsink }))}
                  className="lab-btn w-full py-1 text-xs"
                  style=${params.heatsink
                    ? { background: 'rgba(16,185,129,0.2)', borderColor: '#10b981', color: '#34d399' }
                    : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >${params.heatsink ? 'Heatsink ON' : 'Bare IC'}</button>
              </div>
            </div>
          </div>

          <!-- Selected Component Explanation -->
          <div className="lab-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold" style=${{ color: '#a78bfa' }}>COMPONENT INSPECTOR</span>
              <span className="text-[10px] font-mono" style=${{ color: 'var(--text-muted)' }}>Click any block in schematic</span>
            </div>
            <div className="text-sm font-semibold" style=${{ color: 'var(--text-primary)' }}>${COMPONENT_INFO[selectedPart].title}</div>
            <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>${COMPONENT_INFO[selectedPart].body}</p>
          </div>
        </div>

        <!-- Right: Interactive SVG + Oscilloscope + Math/Thermal -->
        <div className="lg:col-span-8 space-y-4">
          <!-- Interactive SVG Power Supply Schematic -->
          <div className="lab-card p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs font-mono font-semibold" style=${{ color: 'var(--text-secondary)' }}>
                Live AC-to-5V DC Power Supply Schematic (Click components to inspect)
              </span>
              <span className="text-[11px] font-mono" style=${{ color: '#34d399' }}>
                Vin(cap) = ${m.vCapAvg.toFixed(2)} V → Vout = ${m.vOutAvg.toFixed(3)} V
              </span>
            </div>

            <svg viewBox="0 0 640 185" className="w-full rounded-xl border" style=${{ background: '#050914', borderColor: 'var(--border-subtle)' }}>
              <!-- Primary Mains Coil -->
              <text x="26" y="24" fill="#94a3b8" fontSize="10" textAnchor="middle">MAINS</text>
              <text x="26" y="36" fill="#64748b" fontSize="9" textAnchor="middle">${params.mainsFreq}Hz</text>
              <path d="M 26 52 L 42 52 L 42 64 C 50 66, 50 74, 42 76 C 50 78, 50 86, 42 88 C 50 90, 50 98, 42 100 C 50 102, 50 110, 42 112 L 42 126 L 26 126"
                    fill="none" stroke="#f59e0b" strokeWidth="2.2" className="circuit-node-interactive" onClick=${() => setSelectedPart('transformer')} />
              <!-- Core bars -->
              <line x1="56" y1="52" x2="56" y2="128" stroke="#64748b" strokeWidth="2" />
              <line x1="62" y1="52" x2="62" y2="128" stroke="#64748b" strokeWidth="2" />
              <!-- Secondary Coil -->
              <path d="M 92 48 L 76 48 L 76 64 C 68 66, 68 74, 76 76 C 68 78, 68 86, 76 88 C 68 90, 68 98, 76 100 C 68 102, 68 110, 76 112 L 76 130 L 92 130"
                    fill="none" stroke="#22d3ee" strokeWidth="2.2" className="circuit-node-interactive" onClick=${() => setSelectedPart('transformer')} />
              <text x="60" y="148" fill="#22d3ee" fontSize="10" textAnchor="middle" fontWeight="bold">${params.vsRms}V AC</text>
              <text x="60" y="160" fill="#94a3b8" fontSize="9" textAnchor="middle">(Vp=${m.vp.toFixed(1)}V)</text>

              <!-- Wires AC -> Bridge AC terminals (154,50) & (154,128) -->
              <path d="M 92 48 L 154 48 M 92 130 L 154 130" fill="none" stroke="#38bdf8" strokeWidth="2.1" className=${playing ? 'animate-current-flow' : ''} />

              <!-- Bridge Diamond -->
              <g className="circuit-node-interactive" onClick=${() => setSelectedPart('bridge')}>
                <polygon points="154,48 196,89 154,130 112,89" fill="rgba(139,92,246,0.16)" stroke="#a78bfa" strokeWidth="2.4" />
                <text x="154" y="85" fill="#e2e8f0" fontSize="10" fontWeight="bold" textAnchor="middle">BRIDGE</text>
                <text x="154" y="99" fill="#fbbf24" fontSize="8.5" textAnchor="middle">4×1N4007</text>
                <text x="154" y="146" fill="#a78bfa" fontSize="9" textAnchor="middle">Vrect=${m.vCapPeak.toFixed(1)}Vp</text>
              </g>

              <!-- Bridge DC(-) to Ground Rail & DC(+) to Cap + Reg IN -->
              <path d="M 112 89 L 112 162 L 605 162" fill="none" stroke="#64748b" strokeWidth="2.2" />
              <path d="M 196 89 L 222 89 L 222 52 L 330 52" fill="none" stroke="#22d3ee" strokeWidth="2.2" className=${playing ? 'animate-current-flow' : ''} />
              <text x="242" y="40" fill="#22d3ee" fontSize="9.5" fontWeight="bold">Vcap = ${m.vCapAvg.toFixed(2)} V</text>

              <!-- Reservoir Capacitor C1 -->
              <g className="circuit-node-interactive" onClick=${() => setSelectedPart('capacitor')}>
                <line x1="246" y1="52" x2="246" y2="96" stroke="#38bdf8" strokeWidth="2.2" />
                <line x1="232" y1="96" x2="260" y2="96" stroke="#38bdf8" strokeWidth="3.2" />
                <line x1="232" y1="106" x2="260" y2="106" stroke="#38bdf8" strokeWidth="3.2" />
                <line x1="246" y1="106" x2="246" y2="162" stroke="#38bdf8" strokeWidth="2.2" />
                <text x="226" y="92" fill="#38bdf8" fontSize="10" fontWeight="bold">+</text>
                <text x="264" y="118" fill="#38bdf8" fontSize="10" fontWeight="bold">${params.capUf}µF</text>
                <text x="264" y="130" fill="#94a3b8" fontSize="8.5">Vr=${m.vrPpSim.toFixed(2)}Vpp</text>
              </g>

              <!-- Regulator IC Block -->
              <g className="circuit-node-interactive" onClick=${() => setSelectedPart('regulator')}>
                <rect x="330" y="34" width="122" height="68" rx="8" fill="rgba(6,182,212,0.16)" stroke=${m.thermalStatus === 'OVERHEATING' ? '#f43f5e' : '#22d3ee'} strokeWidth="2.4" />
                <text x="391" y="60" fill="#e2e8f0" fontSize="12" fontWeight="bold" textAnchor="middle">${params.regulatorType}</text>
                <text x="391" y="75" fill=${thermalCol} fontSize="9.5" textAnchor="middle">Pd=${m.pdReg.toFixed(2)}W • Tj=${m.tjC.toFixed(0)}°C</text>
                <text x="337" y="55" fill="#22d3ee" fontSize="8.5">IN</text>
                <text x="445" y="55" fill="#10b981" fontSize="8.5" textAnchor="end">OUT</text>
                <text x="391" y="95" fill="#94a3b8" fontSize="8.5" textAnchor="middle">GND</text>
                <line x1="391" y1="102" x2="391" y2="162" stroke="#64748b" strokeWidth="2" />
                ${params.heatsink && html`<rect x="349" y="24" width="84" height="8" rx="2" fill="#94a3b8" /><text x="391" y="20" fill="#cbd5e1" fontSize="8" textAnchor="middle">HEATSINK</text>`}
              </g>

              <!-- Regulated Output Rail + Output Cap + Load -->
              <path d="M 452 52 L 605 52" fill="none" stroke="#10b981" strokeWidth="2.4" className=${playing && m.vOutAvg > 1 ? 'animate-current-flow' : ''} />
              <line x1="494" y1="52" x2="494" y2="162" stroke="#38bdf8" strokeWidth="2" />
              <rect x="482" y="98" width="24" height="8" fill="#050914" />
              <line x1="484" y1="98" x2="504" y2="98" stroke="#38bdf8" strokeWidth="2.8" />
              <line x1="484" y1="106" x2="504" y2="106" stroke="#38bdf8" strokeWidth="2.8" />
              <text x="508" y="106" fill="#38bdf8" fontSize="9">10µF</text>

              <!-- Load Resistor -->
              <g className="circuit-node-interactive" onClick=${() => setSelectedPart('load')}>
                <line x1="564" y1="52" x2="564" y2="162" stroke="#10b981" strokeWidth="2" />
                <rect x="556" y="82" width="16" height="44" fill="#050914" stroke="#f59e0b" strokeWidth="2" rx="3" />
                <text x="577" y="100" fill="#f59e0b" fontSize="10" fontWeight="bold">LOAD</text>
                <text x="577" y="114" fill="#10b981" fontSize="9.5">${params.loadMa} mA</text>
              </g>

              <circle cx="605" cy="52" r="4.5" fill="#10b981" />
              <text x="605" y="40" fill="#10b981" fontSize="11" fontWeight="bold" textAnchor="end">Vout = ${m.vOutAvg.toFixed(3)} V</text>
            </svg>
          </div>

          <!-- 3-Trace Oscilloscope + Time Slider -->
          <div className="lab-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-display font-semibold text-sm" style=${{ color: 'var(--text-primary)' }}>
                3-Channel Power Supply Oscilloscope
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
                ${showAc && html`<span style=${{ color: '#a78bfa' }}>--- Vac: ${(m.vp * Math.sin(2 * Math.PI * params.mainsFreq * (tCursorMs / 1000))).toFixed(2)} V</span>`}
                <span style=${{ color: '#f59e0b' }}>--- Vrect: ${vRectCursor.toFixed(2)} V</span>
                <span style=${{ color: '#22d3ee' }}>— Vcap: ${vCapCursor.toFixed(2)} V</span>
                <span style=${{ color: '#10b981' }}>— Vout: ${vOutCursor.toFixed(3)} V</span>
                <span style=${{ color: 'var(--text-muted)' }}>t = ${tCursorMs.toFixed(2)} ms</span>
                <button
                  onClick=${() => setShowAc((s) => !s)}
                  className="lab-btn px-2 py-0.5 text-[10px]"
                  style=${showAc
                    ? { background: 'rgba(139,92,246,0.22)', borderColor: '#8b5cf6', color: '#c4b5fd' }
                    : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >${showAc ? 'Hide AC (Vac)' : '+ Show AC (Vac)'}</button>
              </div>
            </div>

            <${PsuOscilloscopeCanvas} waveforms=${sim.waveforms} cursorIdx=${cursorIdx} simPhase=${cursorFrac} metrics=${m} showAc=${showAc} mainsFreq=${params.mainsFreq} />

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span style=${{ color: 'var(--text-secondary)' }}>Time-Slider Inspection Cursor</span>
                <strong style=${{ color: 'var(--accent-cyan-bright)' }}>${tCursorMs.toFixed(2)} ms / ${(sim.waveforms.tMax * 1000).toFixed(1)} ms</strong>
              </div>
              <input type="range" className="lab-slider" min="0" max="1" step="0.005" value=${cursorFrac}
                     onInput=${(e) => { setPlaying(false); setCursorFrac(Number(e.target.value)); }} />
            </div>
          </div>

          <!-- Live Measurements & Engineering Equations -->
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="lab-card p-4 space-y-2">
              <h4 className="font-display font-semibold text-sm" style=${{ color: 'var(--accent-cyan-bright)' }}>Electrical, Ripple & Dropout Telemetry</h4>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 rounded" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Vp = Vs·√2:</span><br/><strong style=${{ color: 'var(--text-primary)' }}>${m.vp.toFixed(2)} V</strong></div>
                <div className="p-2 rounded" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Bridge Peak (-1.4V):</span><br/><strong style=${{ color: 'var(--text-primary)' }}>${m.vCapPeak.toFixed(2)} V</strong></div>
                <div className="p-2 rounded" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Cap Ripple I/(2fC):</span><br/><strong style=${{ color: '#22d3ee' }}>${m.vrPpFormula.toFixed(2)} Vpp (Sim: ${m.vrPpSim.toFixed(2)} V)</strong></div>
                <div className="p-2 rounded" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Regulated Vout:</span><br/><strong style=${{ color: badgeCol }}>${m.vOutAvg.toFixed(3)} V (Ripple ${m.vOutRipplePp.toFixed(3)} V)</strong></div>
              </div>
              <div className="p-2.5 rounded-lg text-[11px] font-mono" style=${{ background: 'var(--bg-input)', color: 'var(--text-secondary)' }}>
                Model Equations: Vp = Vs√2 | Vrect = max(|Vp sin ωt| − 1.4, 0) | Vr ≈ I/(2fC) | Vout = min(5, max(0, Vcap − ${sim.reg.vDropout}V))
              </div>
            </div>

            <div className="lab-card p-4 space-y-2">
              <h4 className="font-display font-semibold text-sm" style=${{ color: '#fbbf24' }}>Power, Efficiency & Thermal Design</h4>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 rounded" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Output Load Power:</span><br/><strong style=${{ color: '#34d399' }}>${m.pOut.toFixed(2)} W</strong></div>
                <div className="p-2 rounded" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Regulator Heat (Pd):</span><br/><strong style=${{ color: thermalCol }}>${m.pdReg.toFixed(2)} W</strong></div>
                <div className="p-2 rounded" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Reg / System Eff (η):</span><br/><strong style=${{ color: 'var(--accent-cyan-bright)' }}>${m.regEfficiencyPct.toFixed(1)}% / ${m.systemEfficiencyPct.toFixed(1)}%</strong></div>
                <div className="p-2 rounded" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Junction Temp (Tj):</span><br/><strong style=${{ color: thermalCol }}>${m.tjC.toFixed(1)} °C (θJA=${m.thetaJA}°C/W)</strong></div>
              </div>
              <div className="p-2.5 rounded-lg text-xs" style=${{ background: 'var(--bg-input)', color: thermalCol }}>
                ${m.tjC > sim.reg.tjMax
                  ? `⚠ Thermal Limit Exceeded (${m.tjC.toFixed(0)}°C > ${sim.reg.tjMax}°C)! Add heatsink (≤ ${m.recommendedThetaMax.toFixed(1)} °C/W), lower Vs, or switch to LM2596 buck.`
                  : `✓ Safe operating temperature. Max Pd at θJA=${m.thetaJA}°C/W is ${m.maxSafePd.toFixed(2)} W.`}
              </div>
            </div>
          </div>

          <!-- Step-by-Step Operation & Model Notes -->
          <div className="lab-card p-4 space-y-2 text-xs">
            <h4 className="font-display font-semibold text-sm" style=${{ color: 'var(--text-primary)' }}>Step-by-Step Circuit Operation & Model Assumptions</h4>
            <ol className="list-decimal pl-4 space-y-1" style=${{ color: 'var(--text-secondary)' }}>
              <li><strong>Step-Down AC Transformation:</strong> ${params.vsRms} Vrms at ${params.mainsFreq} Hz produces peak voltage Vp = ${m.vp.toFixed(2)} V across secondary terminals.</li>
              <li><strong>Full-Wave Bridge Rectification:</strong> Two silicon diodes conduct each half-cycle (1.4 V total drop), producing ${2 * params.mainsFreq} Hz pulsating arches peaking at ${m.vCapPeak.toFixed(2)} V.</li>
              <li><strong>Capacitor Filtering:</strong> ${params.capUf} µF charges near peak and discharges at I=${m.iRectMa.toFixed(0)} mA, producing simulated ripple ${m.vrPpSim.toFixed(2)} Vpp (formula I/2fC ≈ ${m.vrPpFormula.toFixed(2)} Vpp).</li>
              <li><strong>5 V Regulation (${params.regulatorType}):</strong> Requires Vin ≥ ${m.minRequiredVin.toFixed(2)} V (${sim.reg.vDropout} V dropout headroom). Output clamps cleanly at min(5.0 V, max(0, Vcap − Vdrop)) → ${m.vOutAvg.toFixed(3)} V DC (${m.dropoutStatus}).</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  `;
}
