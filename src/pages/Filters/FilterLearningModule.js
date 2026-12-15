import { useState, useEffect, useRef, useMemo } from 'react';
import { html } from '../../utilities/reactHtml.js';
import {
  FILTER_TOPOLOGIES,
  solveFilterCircuit,
  generateFilterBodeSweep,
  evaluateTransferPoint
} from '../../engines/filterEngine/filterSolver.js';
import { FILTER_CHAPTERS } from '../../data/analogTopics/filterChapters.js';
import { AnalogSchematic } from '../../components/CircuitCanvas/AnalogSchematic.js';
import { formatSI } from '../../utilities/engineering.js';

function FilterOscilloscopeCanvas({ waveforms, vPeak, voutPeak = 0, phaseTick, playing }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !waveforms?.t?.length) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, rect.width || 540);
    const h = 230;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    ctx.fillStyle = isLight ? '#f8fafc' : '#050a14';
    ctx.fillRect(0, 0, w, h);

    const padL = 42, padR = 14, padT = 16, padB = 24;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const yMax = Math.max(1, vPeak * 1.35, voutPeak * 1.15);

    ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.1)' : 'rgba(56,189,248,0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (i / 4) * plotH;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      const val = yMax * (1 - (2 * i) / 4);
      ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${val.toFixed(1)}V`, padL - 5, y + 3);
    }
    for (let i = 0; i <= 8; i++) {
      const x = padL + (i / 8) * plotW;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
    }

    const offset = playing ? Math.floor((phaseTick * 30) % waveforms.t.length) : 0;
    const drawWave = (arr, color, lineWidth) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      for (let i = 0; i < arr.length; i++) {
        const idx = (i + offset) % arr.length;
        const x = padL + (i / (arr.length - 1)) * plotW;
        const y = padT + (0.5 - arr[idx] / (2 * yMax)) * plotH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    drawWave(waveforms.vin, isLight ? '#0284c7' : '#22d3ee', 1.8);
    drawWave(waveforms.vout, isLight ? '#059669' : '#10b981', 2.6);

    ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
    ctx.font = '10px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`0 .. ${(waveforms.tMax * 1000).toFixed(2)} ms (2 full cycles)`, padL + plotW / 2, h - 6);
  }, [waveforms, vPeak, phaseTick, playing]);

  return html`<canvas ref=${canvasRef} className="w-full rounded-lg border" style=${{ height: '230px', borderColor: 'var(--border-subtle)' }} />`;
}

function BodeMagnitudePhaseCanvas({ sweepData, topology, responseMode, currentFreq }) {
  const magRef = useRef(null);
  const phaseRef = useRef(null);

  useEffect(() => {
    const { sweep, chars, fMin, fMax } = sweepData;
    const logMin = Math.log10(fMin);
    const logMax = Math.log10(fMax);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';

    const toX = (f, padL, plotW) => {
      const l = Math.max(logMin, Math.min(logMax, Math.log10(Math.max(0.1, f))));
      return padL + ((l - logMin) / (logMax - logMin)) * plotW;
    };

    // 1. Magnitude Canvas
    if (magRef.current) {
      const c = magRef.current;
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(300, c.getBoundingClientRect().width || 520);
      const h = 210;
      if (c.width !== w * dpr || c.height !== h * dpr) { c.width = w * dpr; c.height = h * dpr; }
      const ctx = c.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = isLight ? '#f8fafc' : '#050a14';
      ctx.fillRect(0, 0, w, h);

      const padL = 46, padR = 14, padT = 18, padB = 26;
      const plotW = w - padL - padR, plotH = h - padT - padB;
      const dbMin = -45, dbMax = 5;
      const toY = (db) => padT + ((dbMax - Math.max(dbMin, Math.min(dbMax, db))) / (dbMax - dbMin)) * plotH;

      // Grid
      ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.1)' : 'rgba(56,189,248,0.12)';
      [-40, -30, -20, -10, 0].forEach((db) => {
        const y = toY(db);
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
        ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
        ctx.font = '10px JetBrains Mono, monospace'; ctx.textAlign = 'right';
        ctx.fillText(`${db}dB`, padL - 5, y + 3);
      });

      // -3.01 dB reference line
      const y3 = toY(-3.0103);
      ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = '#f59e0b';
      ctx.beginPath(); ctx.moveTo(padL, y3); ctx.lineTo(padL + plotW, y3); ctx.stroke(); ctx.restore();
      ctx.fillStyle = '#f59e0b'; ctx.font = '9px JetBrains Mono, monospace'; ctx.textAlign = 'left';
      ctx.fillText('-3.01 dB (Half-Power)', padL + 4, y3 + 11);

      // Cutoff marker fc / f0 with non-overlapping badge
      const xFc = toX(chars.fc, padL, plotW);
      ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = '#a78bfa';
      ctx.beginPath(); ctx.moveTo(xFc, padT + 14); ctx.lineTo(xFc, padT + plotH); ctx.stroke(); ctx.restore();
      const fTag = `${(topology === 'rlc_bpf' || topology === 'rlc_bsf') ? 'f0' : 'fc'}=${formatSI(chars.fc, 'Hz')}`;
      const fTagX = Math.max(padL + 44, Math.min(w - 50, xFc));
      ctx.fillStyle = isLight ? 'rgba(248,250,252,0.9)' : 'rgba(5,10,20,0.9)';
      ctx.fillRect(fTagX - 42, padT, 84, 13);
      ctx.fillStyle = '#c4b5fd'; ctx.textAlign = 'center';
      ctx.fillText(fTag, fTagX, padT + 10);

      // Passband/Stopband labels accurate for all 4 filter classes (LPF, HPF, BPF, BSF)
      const isHp = topology.includes('hpf');
      const isBp = topology === 'rlc_bpf';
      const isBs = topology === 'rlc_bsf';
      if (isBp) {
        ctx.fillStyle = isLight ? '#be123c' : '#fb7185';
        ctx.textAlign = 'left'; ctx.fillText('STOPBAND', padL + 6, padT + plotH - 6);
        ctx.textAlign = 'right'; ctx.fillText('STOPBAND', padL + plotW - 6, padT + plotH - 6);
        ctx.fillStyle = isLight ? '#059669' : '#34d399';
        ctx.textAlign = 'center'; ctx.fillText('PASSBAND', fTagX, padT + plotH - 6);
      } else if (isBs) {
        ctx.fillStyle = isLight ? '#059669' : '#34d399';
        ctx.textAlign = 'left'; ctx.fillText('PASSBAND', padL + 6, padT + plotH - 6);
        ctx.textAlign = 'right'; ctx.fillText('PASSBAND', padL + plotW - 6, padT + plotH - 6);
        ctx.fillStyle = isLight ? '#be123c' : '#fb7185';
        ctx.textAlign = 'center'; ctx.fillText('NOTCH STOP', fTagX, padT + plotH - 6);
      } else {
        ctx.fillStyle = isLight ? '#059669' : '#34d399';
        ctx.textAlign = 'left';
        ctx.fillText(isHp ? 'STOPBAND' : 'PASSBAND', padL + 6, padT + plotH - 6);
        ctx.fillStyle = isLight ? '#be123c' : '#fb7185';
        ctx.textAlign = 'right';
        ctx.fillText(isHp ? 'PASSBAND' : 'STOPBAND', padL + plotW - 6, padT + plotH - 6);
      }

      // Ideal Curve
      if (responseMode === 'ideal' || responseMode === 'both') {
        ctx.save();
        ctx.setLineDash(responseMode === 'both' ? [5, 4] : []);
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        sweep.forEach((pt, i) => {
          const x = toX(pt.f, padL, plotW);
          const y = toY(pt.idealDb);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.restore();
      }

      // Practical Curve
      if (responseMode === 'practical' || responseMode === 'both') {
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        sweep.forEach((pt, i) => {
          const x = toX(pt.f, padL, plotW);
          const y = toY(pt.db);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }

      // Live frequency cursor dot
      const xCur = toX(currentFreq, padL, plotW);
      ctx.strokeStyle = '#10b981'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(xCur, padT); ctx.lineTo(xCur, padT + plotH); ctx.stroke();

      // Axis labels
      ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
      ctx.textAlign = 'left'; ctx.fillText(formatSI(fMin, 'Hz'), padL, h - 6);
      ctx.textAlign = 'right'; ctx.fillText(formatSI(fMax, 'Hz'), padL + plotW, h - 6);
    }

    // 2. Phase Canvas
    if (phaseRef.current) {
      const c = phaseRef.current;
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(300, c.getBoundingClientRect().width || 520);
      const h = 165;
      if (c.width !== w * dpr || c.height !== h * dpr) { c.width = w * dpr; c.height = h * dpr; }
      const ctx = c.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = isLight ? '#f8fafc' : '#050a14';
      ctx.fillRect(0, 0, w, h);

      const padL = 46, padR = 14, padT = 14, padB = 22;
      const plotW = w - padL - padR, plotH = h - padT - padB;
      const toY = (deg) => padT + ((95 - Math.max(-95, Math.min(95, deg))) / 190) * plotH;

      ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.1)' : 'rgba(56,189,248,0.12)';
      [-90, -45, 0, 45, 90].forEach((deg) => {
        const y = toY(deg);
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
        ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
        ctx.font = '10px JetBrains Mono, monospace'; ctx.textAlign = 'right';
        ctx.fillText(`${deg}°`, padL - 5, y + 3);
      });

      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      sweep.forEach((pt, i) => {
        const x = toX(pt.f, padL, plotW);
        const y = toY(pt.phaseDeg);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      const xCur = toX(currentFreq, padL, plotW);
      ctx.strokeStyle = '#10b981'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(xCur, padT); ctx.lineTo(xCur, padT + plotH); ctx.stroke();
    }
  }, [sweepData, topology, responseMode, currentFreq]);

  return html`
    <div className="space-y-3">
      <div>
        <div className="text-[11px] font-mono mb-1 flex justify-between" style=${{ color: 'var(--text-secondary)' }}>
          <span>Bode Magnitude Response (dB vs Log Frequency)</span>
          <span><span className="text-cyan-400">— Practical</span> • <span className="text-rose-400">--- Ideal</span> • <span className="text-emerald-400">| Cursor</span></span>
        </div>
        <canvas ref=${magRef} className="w-full rounded-lg border" style=${{ height: '210px', borderColor: 'var(--border-subtle)' }} />
      </div>
      <div>
        <div className="text-[11px] font-mono mb-1" style=${{ color: 'var(--text-secondary)' }}>Bode Phase Response (Degrees vs Log Frequency)</div>
        <canvas ref=${phaseRef} className="w-full rounded-lg border" style=${{ height: '165px', borderColor: 'var(--border-subtle)' }} />
      </div>
    </div>
  `;
}

export function FilterLearningModule({ onBack }) {
  const [activeTab, setActiveTab] = useState('chapters'); // 'chapters' | 'simulator' | 'comparison' | 'assessment'
  const [chapterIdx, setChapterIdx] = useState(0);
  const [shownNumAns, setShownNumAns] = useState({});
  const [shownNumExp, setShownNumExp] = useState({});
  const [mcqChoice, setMcqChoice] = useState({});

  // Real-time Filter Simulator state
  const [simParams, setSimParams] = useState({ ...FILTER_TOPOLOGIES.rc_lpf.defaults });
  const [playing, setPlaying] = useState(true);
  const [phaseTick, setPhaseTick] = useState(0);
  const [responseMode, setResponseMode] = useState('both'); // 'ideal' | 'practical' | 'both'

  // Chapter / Final Assessment state
  const [examScope, setExamScope] = useState('final'); // 'final' or chapter id
  const [examStarted, setExamStarted] = useState(false);
  const [examAnswers, setExamAnswers] = useState({});
  const [examSubmitted, setExamSubmitted] = useState(false);

  const chapter = FILTER_CHAPTERS[chapterIdx] || FILTER_CHAPTERS[0];
  const sim = useMemo(() => solveFilterCircuit(simParams), [simParams]);
  const sweepData = useMemo(
    () => generateFilterBodeSweep(simParams.topology, simParams.r, simParams.lMh * 1e-3, simParams.cNf * 1e-9, 140),
    [simParams.topology, simParams.r, simParams.lMh, simParams.cNf]
  );

  useEffect(() => {
    if (!playing || activeTab !== 'simulator') return;
    let raf = 0;
    const step = () => {
      setPhaseTick((p) => (p + 0.08) % 220);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, activeTab]);

  const selectTopology = (topoKey) => {
    const def = FILTER_TOPOLOGIES[topoKey];
    if (!def) return;
    setSimParams({ ...def.defaults });
  };

  const openChapterInSim = (ch) => {
    selectTopology(ch.topology);
    setActiveTab('simulator');
  };

  const simIdMap = {
    rl_lpf: 'rl_low_pass',
    rc_lpf: 'rc_low_pass',
    rl_hpf: 'rl_high_pass',
    rc_hpf: 'rc_high_pass',
    rlc_bpf: 'rlc_band_pass',
    rlc_bsf: 'rlc_band_stop'
  };

  // Assessment questions pool
  const examQuestions = useMemo(() => {
    if (examScope === 'final') {
      return FILTER_CHAPTERS.map((ch) => ({ ...ch.mcqs[0], chTitle: `Ch ${ch.num}: ${ch.title}` }));
    }
    const found = FILTER_CHAPTERS.find((c) => c.id === examScope) || FILTER_CHAPTERS[0];
    return found.mcqs.map((q) => ({ ...q, chTitle: `Ch ${found.num}: ${found.title}` }));
  }, [examScope]);

  const examScore = useMemo(() => {
    let correct = 0;
    examQuestions.forEach((q, i) => { if (examAnswers[i] === q.answerIndex) correct += 1; });
    return { correct, total: examQuestions.length, pct: examQuestions.length ? Math.round((correct / examQuestions.length) * 100) : 0 };
  }, [examQuestions, examAnswers]);

  const chPoint = useMemo(() => {
    const d = FILTER_TOPOLOGIES[chapter.topology].defaults;
    return evaluateTransferPoint(chapter.topology, d.freq, d.r, d.lMh * 1e-3, d.cNf * 1e-9);
  }, [chapter]);

  return html`
    <div className="space-y-4 page-enter">
      <!-- Top Header & Navigation Tabs -->
      <div className="lab-card glow-blue p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            ${onBack && html`<button onClick=${onBack} className="lab-btn lab-btn-ghost px-2.5 py-1 text-xs">← Back</button>`}
            <span className="lab-badge badge-l2">Level 2 • Analog Electronics</span>
            <span className="lab-badge badge-l1">16 Chapters • 4 Filter Types • Bode + Scope</span>
          </div>
          <h2 className="font-display font-bold text-xl sm:text-2xl" style=${{ color: 'var(--text-primary)' }}>
            Frequency Response & Passive Filters Laboratory
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          ${[
            { id: 'chapters', label: '📚 16 Chapters' },
            { id: 'simulator', label: '〰 Real-Time Simulator & Bode' },
            { id: 'comparison', label: '⚖ -3 dB & 4-Filter Matrix' },
            { id: 'assessment', label: '✓ Chapter / Final Exam' }
          ].map((tab) => html`
            <button
              key=${tab.id}
              onClick=${() => setActiveTab(tab.id)}
              className="lab-btn text-xs"
              style=${activeTab === tab.id
                ? { background: 'rgba(6,182,212,0.22)', borderColor: 'var(--accent-cyan)', color: 'var(--accent-cyan-bright)' }
                : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >${tab.label}</button>
          `)}
        </div>
      </div>

      <!-- TAB 1: 16 CHAPTERS -->
      ${activeTab === 'chapters' && html`
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 lab-card glow-cyan p-3 space-y-1.5 max-h-[75vh] overflow-y-auto">
            <div className="text-xs font-mono font-bold px-2 py-1" style=${{ color: 'var(--accent-cyan-bright)' }}>
              16 FILTER CHAPTERS
            </div>
            ${FILTER_CHAPTERS.map((ch, idx) => html`
              <button
                key=${ch.id}
                onClick=${() => { setChapterIdx(idx); setMcqChoice({}); setShownNumAns({}); setShownNumExp({}); }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs transition-all flex items-center justify-between gap-2"
                style=${idx === chapterIdx
                  ? { background: 'rgba(6,182,212,0.18)', border: '1px solid var(--accent-cyan)', color: 'var(--accent-cyan-bright)' }
                  : { background: 'var(--bg-input)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                <span className="truncate">${ch.num}. ${ch.title}</span>
                <span className="font-mono text-[10px] shrink-0">${FILTER_TOPOLOGIES[ch.topology].filterClass}</span>
              </button>
            `)}
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="lab-card glow-violet p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono" style=${{ color: '#a78bfa' }}>CHAPTER ${chapter.num} OF 16 • ${FILTER_TOPOLOGIES[chapter.topology].name}</div>
                  <h3 className="font-display font-bold text-xl" style=${{ color: 'var(--text-primary)' }}>${chapter.title}</h3>
                </div>
                <button onClick=${() => openChapterInSim(chapter)} className="lab-btn lab-btn-primary text-xs">
                  ⚡ Launch in Live Filter Simulator
                </button>
              </div>

              <div className="p-3 rounded-lg" style=${{ background: 'var(--bg-input)' }}>
                <div className="text-xs font-semibold mb-1" style=${{ color: '#34d399' }}>Learning Objectives</div>
                <ul className="list-disc pl-4 text-xs space-y-0.5" style=${{ color: 'var(--text-secondary)' }}>
                  ${chapter.objectives.map((o) => html`<li key=${o}>${o}</li>`)}
                </ul>
              </div>

              <p className="text-sm leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>${chapter.explanation}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                ${chapter.definitions.map((d) => html`
                  <div key=${d.term} className="p-2.5 rounded-lg text-xs" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                    <strong style=${{ color: 'var(--accent-cyan-bright)' }}>${d.term}:</strong>
                    <span className="ml-1" style=${{ color: 'var(--text-secondary)' }}>${d.desc}</span>
                  </div>
                `)}
              </div>

              <!-- Formula Card + Derivation -->
              <div className="p-3 rounded-lg font-mono text-xs" style=${{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.35)', color: '#c4b5fd' }}>
                <div className="text-[10px] font-bold mb-1">FORMULA & TRANSFER FUNCTION CARD</div>
                <div>${chapter.formula}</div>
                <div className="mt-1.5 font-sans text-xs" style=${{ color: 'var(--text-secondary)' }}><strong>Derivation Basis:</strong> ${chapter.derivation}</div>
              </div>

              <!-- Embedded Live Circuit Schematic -->
              <${AnalogSchematic}
                circuitId=${chapter.simId}
                params=${{
                  vPeak: FILTER_TOPOLOGIES[chapter.topology].defaults.vPeak,
                  freq: FILTER_TOPOLOGIES[chapter.topology].defaults.freq,
                  r1: FILTER_TOPOLOGIES[chapter.topology].defaults.r,
                  indMh: FILTER_TOPOLOGIES[chapter.topology].defaults.lMh,
                  capNf: FILTER_TOPOLOGIES[chapter.topology].defaults.cNf
                }}
                simResult=${{ flowRate: 1.5, metrics: { 'Gain (|H|)': chPoint.mag.toFixed(3) } }}
                running=${true}
              />

              <!-- Practical Experiment + Applications -->
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg" style=${{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)' }}>
                  <div className="font-bold text-emerald-400 mb-1">Practical Engineering Experiment</div>
                  <div><strong>Aim:</strong> ${chapter.experiment.aim}</div>
                  <div className="mt-1"><strong>Setup:</strong> ${chapter.experiment.components}</div>
                  <div className="mt-1" style=${{ color: 'var(--text-secondary)' }}>${chapter.experiment.steps}</div>
                </div>
                <div className="p-3 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                  <div className="font-bold mb-1" style=${{ color: 'var(--accent-cyan-bright)' }}>Engineering Applications</div>
                  <ul className="list-disc pl-4 space-y-1" style=${{ color: 'var(--text-secondary)' }}>
                    ${chapter.applications.map((a) => html`<li key=${a}>${a}</li>`)}
                  </ul>
                </div>
              </div>
            </div>

            <!-- 2 Numerical Problems with Show Answer & Show Explanation -->
            <div className="lab-card p-4 space-y-3">
              <h4 className="font-display font-semibold text-sm" style=${{ color: '#fbbf24' }}>Chapter Numerical Problems (With Step-by-Step Solutions)</h4>
              ${chapter.numericals.map((numProb, ni) => html`
                <div key=${ni} className="p-3 rounded-lg text-xs space-y-2" style=${{ background: 'var(--bg-input)' }}>
                  <div className="font-medium" style=${{ color: 'var(--text-primary)' }}>Problem ${ni + 1}: ${numProb.q}</div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick=${() => setShownNumAns((p) => ({ ...p, [ni]: !p[ni] }))} className="lab-btn lab-btn-secondary px-2.5 py-1 text-[11px]">
                      ${shownNumAns[ni] ? 'Hide Answer' : 'Show Answer'}
                    </button>
                    <button onClick=${() => setShownNumExp((p) => ({ ...p, [ni]: !p[ni] }))} className="lab-btn lab-btn-purple px-2.5 py-1 text-[11px]">
                      ${shownNumExp[ni] ? 'Hide Explanation' : 'Show Explanation'}
                    </button>
                  </div>
                  ${shownNumAns[ni] && html`<div className="font-mono font-bold text-emerald-400">Answer: ${numProb.ans}</div>`}
                  ${shownNumExp[ni] && html`<div style=${{ color: 'var(--text-secondary)' }}>Solution: ${numProb.exp}</div>`}
                </div>
              `)}
            </div>

            <!-- 5 Chapter MCQs -->
            <div className="lab-card p-4 space-y-3">
              <h4 className="font-display font-semibold text-sm" style=${{ color: 'var(--accent-cyan-bright)' }}>Chapter ${chapter.num} Practice Quiz (5 MCQs)</h4>
              ${chapter.mcqs.map((m, mi) => {
                const picked = mcqChoice[mi];
                return html`
                  <div key=${mi} className="p-3 rounded-lg space-y-2 text-xs" style=${{ background: 'var(--bg-input)' }}>
                    <div className="font-medium" style=${{ color: 'var(--text-primary)' }}>${mi + 1}. ${m.question}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      ${m.options.map((opt, oi) => {
                        let border = 'var(--border-subtle)';
                        if (picked !== undefined) {
                          if (oi === m.answerIndex) border = '#10b981';
                          else if (picked === oi) border = '#f43f5e';
                        }
                        return html`
                          <button
                            key=${oi}
                            onClick=${() => setMcqChoice((prev) => ({ ...prev, [mi]: oi }))}
                            className="p-2 rounded text-left"
                            style=${{ background: 'var(--bg-panel)', border: `1px solid ${border}`, color: 'var(--text-secondary)' }}
                          >${String.fromCharCode(65 + oi)}. ${opt}</button>
                        `;
                      })}
                    </div>
                    ${picked !== undefined && html`
                      <div className="p-2 rounded text-[11px]" style=${{ background: 'rgba(6,182,212,0.1)', color: 'var(--accent-cyan-bright)' }}>
                        ${picked === m.answerIndex ? '✓ Correct! ' : '✗ Incorrect. '}Explanation: ${m.explanation}
                      </div>
                    `}
                  </div>
                `;
              })}
            </div>
          </div>
        </div>
      `}

      <!-- TAB 2: REAL-TIME FILTER SIMULATOR + OSCILLOSCOPE + DYNAMIC BODE -->
      ${activeTab === 'simulator' && html`
        <div className="space-y-4">
          <div className="lab-panel p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              ${Object.values(FILTER_TOPOLOGIES).map((t) => html`
                <button
                  key=${t.id}
                  onClick=${() => selectTopology(t.id)}
                  className="lab-btn px-3 py-1.5 text-xs"
                  style=${simParams.topology === t.id
                    ? { background: 'rgba(16,185,129,0.2)', borderColor: '#10b981', color: '#34d399' }
                    : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >${t.shortName}</button>
              `)}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button onClick=${() => setPlaying(true)} className="lab-btn lab-btn-primary px-2.5 py-1 text-xs">▶ START</button>
              <button onClick=${() => setPlaying(false)} className="lab-btn lab-btn-ghost px-2.5 py-1 text-xs">■ STOP</button>
              <button onClick=${() => selectTopology(simParams.topology)} className="lab-btn lab-btn-ghost px-2.5 py-1 text-xs">↺ RESET</button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <!-- Controls -->
            <div className="lg:col-span-4 space-y-4">
              <div className="lab-card p-4 space-y-3">
                <h3 className="font-display font-bold text-sm" style=${{ color: 'var(--accent-cyan-bright)' }}>${sim.meta.name}</h3>
                <div className="text-[11px] font-mono p-2 rounded" style=${{ background: 'var(--bg-input)', color: '#c4b5fd' }}>${sim.meta.formula}</div>

                <div>
                  <label className="text-xs font-mono" style=${{ color: 'var(--text-secondary)' }}>Input Waveform</label>
                  <select className="lab-select w-full text-xs mt-1" value=${simParams.waveform}
                          onChange=${(e) => setSimParams((p) => ({ ...p, waveform: e.target.value }))}>
                    <option value="sine">Sine Wave (Exact H(jω) Phase Shift)</option>
                    <option value="square">Square Wave (31-Harmonic Fourier Response)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono"><span>Input Freq (f)</span><strong>${simParams.freq.toFixed(0)} Hz</strong></div>
                  <input type="range" className="lab-slider" min="10" max="20000" step="10" value=${simParams.freq}
                         onInput=${(e) => setSimParams((p) => ({ ...p, freq: Number(e.target.value) }))} />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono"><span>Input Peak (Vin)</span><strong>${simParams.vPeak} Vp</strong></div>
                  <input type="range" className="lab-slider" min="1" max="15" step="0.5" value=${simParams.vPeak}
                         onInput=${(e) => setSimParams((p) => ({ ...p, vPeak: Number(e.target.value) }))} />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono"><span>Resistance (R)</span><strong>${formatSI(simParams.r, 'Ω')}</strong></div>
                  <input type="range" className="lab-slider" min="10" max="20000" step="10" value=${simParams.r}
                         onInput=${(e) => setSimParams((p) => ({ ...p, r: Number(e.target.value) }))} />
                </div>

                ${sim.meta.usesL && html`
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono"><span>Inductance (L)</span><strong>${simParams.lMh} mH</strong></div>
                    <input type="range" className="lab-slider" min="1" max="500" step="1" value=${simParams.lMh}
                           onInput=${(e) => setSimParams((p) => ({ ...p, lMh: Number(e.target.value) }))} />
                  </div>
                `}

                ${sim.meta.usesC && html`
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono"><span>Capacitance (C)</span><strong>${simParams.cNf} nF</strong></div>
                    <input type="range" className="lab-slider" min="1" max="5000" step="5" value=${simParams.cNf}
                           onInput=${(e) => setSimParams((p) => ({ ...p, cNf: Number(e.target.value) }))} />
                  </div>
                `}
              </div>

              <!-- Calculated Reactance & Transfer Parameters -->
              <div className="lab-card p-4 space-y-2 text-xs font-mono">
                <div className="font-sans font-bold text-sm" style=${{ color: '#34d399' }}>Complex Impedance & Transfer Readout</div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 rounded" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Vin / Vout Peak:</span><br/><strong>${simParams.vPeak.toFixed(2)}V / ${sim.voutPeak.toFixed(3)}V</strong></div>
                  <div className="p-2 rounded" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Gain |H| / dB:</span><br/><strong className="text-cyan-400">${sim.atFreq.mag.toFixed(4)} (${sim.atFreq.db.toFixed(2)} dB)</strong></div>
                  <div className="p-2 rounded" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Phase Angle (φ):</span><br/><strong className="text-violet-400">${sim.atFreq.phaseDeg.toFixed(2)}°</strong></div>
                  <div className="p-2 rounded" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Cutoff (fc / f0):</span><br/><strong className="text-emerald-400">${formatSI(sim.chars.fc, 'Hz')}</strong></div>
                  <div className="p-2 rounded" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Time Constant τ:</span><br/><strong>${formatSI(sim.chars.tau, 's')}</strong></div>
                  <div className="p-2 rounded" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>${sim.meta.usesL ? 'XL' : 'Xc'} Reactance:</span><br/><strong>${formatSI(sim.meta.usesL ? sim.atFreq.xl : sim.atFreq.xc, 'Ω')}</strong></div>
                </div>
              </div>
            </div>

            <!-- Right: Schematic + Scope + Bode -->
            <div className="lg:col-span-8 space-y-4">
              <${AnalogSchematic}
                circuitId=${simIdMap[simParams.topology]}
                params=${{ vPeak: simParams.vPeak, freq: simParams.freq, r1: simParams.r, indMh: simParams.lMh, capNf: simParams.cNf }}
                simResult=${{ flowRate: playing ? 1.5 : 0, metrics: { 'Gain (|H|)': sim.atFreq.mag.toFixed(3) } }}
                running=${playing}
              />

              <div className="lab-card p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="font-sans font-semibold text-sm" style=${{ color: 'var(--text-primary)' }}>Dual-Trace Oscilloscope</span>
                  <span>
                    <span className="text-cyan-400">— Vin (${simParams.vPeak} Vp)</span> • <span className="text-emerald-400">— Vout (${sim.voutPeak.toFixed(3)} Vp${simParams.waveform === 'sine' ? `, φ=${sim.atFreq.phaseDeg.toFixed(1)}°` : ', Square Response'})</span>
                  </span>
                </div>
                <${FilterOscilloscopeCanvas} waveforms=${sim.waveforms} vPeak=${simParams.vPeak} voutPeak=${sim.voutPeak} phaseTick=${phaseTick} playing=${playing} />
              </div>

              <div className="lab-card p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display font-semibold text-sm" style=${{ color: 'var(--text-primary)' }}>Dynamic Magnitude & Phase Bode Plots</h4>
                  <div className="flex gap-1.5">
                    ${[
                      { id: 'ideal', label: 'IDEAL RESPONSE' },
                      { id: 'practical', label: 'PRACTICAL RESPONSE' },
                      { id: 'both', label: 'OVERLAY BOTH' }
                    ].map((rm) => html`
                      <button
                        key=${rm.id}
                        onClick=${() => setResponseMode(rm.id)}
                        className="lab-btn px-2.5 py-1 text-[11px]"
                        style=${responseMode === rm.id
                          ? { background: 'rgba(139,92,246,0.22)', borderColor: '#8b5cf6', color: '#c4b5fd' }
                          : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                      >${rm.label}</button>
                    `)}
                  </div>
                </div>
                <${BodeMagnitudePhaseCanvas} sweepData=${sweepData} topology=${simParams.topology} responseMode=${responseMode} currentFreq=${simParams.freq} />
              </div>
            </div>
          </div>
        </div>
      `}

      <!-- TAB 3: -3 dB EXPLORER & ALL 4 FILTERS COMPARISON MATRIX -->
      ${activeTab === 'comparison' && html`
        <div className="space-y-4">
          <div className="lab-card p-4 space-y-3">
            <h3 className="font-display font-bold text-lg" style=${{ color: '#fbbf24' }}>Understanding Cutoff Frequency (fc) & −3.0103 dB Half-Power Point</h3>
            <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>
              At the cutoff frequency ωc (where reactive impedance X equals resistance R), voltage amplitude falls to 1/√2 = 70.71%, and output load power drops to (1/√2)² = 50%. Both power dB = 10·log10(0.5) and voltage dB = 20·log10(0.7071) evaluate identically to −3.0103 dB.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="p-3 rounded-lg" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>|H(jωc)| Voltage:</span><br/><strong className="text-lg text-cyan-400">0.7071 (70.7%)</strong></div>
              <div className="p-3 rounded-lg" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Pout / Pmax Power:</span><br/><strong className="text-lg text-emerald-400">0.500 (50.0%)</strong></div>
              <div className="p-3 rounded-lg" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Exact Decibels:</span><br/><strong className="text-lg text-amber-400">−3.0103 dB</strong></div>
              <div className="p-3 rounded-lg" style=${{ background: 'var(--bg-input)' }}><span style=${{ color: 'var(--text-muted)' }}>Live Sim @ ${simParams.freq}Hz:</span><br/><strong className="text-lg text-violet-400">${(sim.atFreq.powerRatio * 100).toFixed(1)}% P (${sim.atFreq.db.toFixed(2)} dB)</strong></div>
            </div>
          </div>

          <div className="lab-card p-4 overflow-x-auto">
            <h3 className="font-display font-bold text-base mb-3" style=${{ color: 'var(--accent-cyan-bright)' }}>Complete Four-Filter Engineering Comparison Table</h3>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b font-mono" style=${{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}>
                  <th className="py-2 px-3">Feature</th>
                  <th className="py-2 px-3 text-cyan-400">Low-Pass (LPF)</th>
                  <th className="py-2 px-3 text-emerald-400">High-Pass (HPF)</th>
                  <th className="py-2 px-3 text-violet-400">Band-Pass (BPF)</th>
                  <th className="py-2 px-3 text-amber-400">Band-Stop (BSF)</th>
                </tr>
              </thead>
              <tbody className="divide-y" style=${{ divideColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                <tr><td className="py-2 px-3 font-semibold">Passes</td><td className="py-2 px-3">Low (0 Hz .. fc)</td><td className="py-2 px-3">High (fc .. ∞)</td><td className="py-2 px-3">Selected Band (f1 .. f2)</td><td className="py-2 px-3">Outside Notch (&lt; f1 or &gt; f2)</td></tr>
                <tr><td className="py-2 px-3 font-semibold">Attenuates</td><td className="py-2 px-3">High (f &gt; fc)</td><td className="py-2 px-3">Low (f &lt; fc)</td><td className="py-2 px-3">Outside Band</td><td className="py-2 px-3">Selected Notch around f0</td></tr>
                <tr><td className="py-2 px-3 font-semibold">H(0), H(fc/f0), H(∞)</td><td className="py-2 px-3 font-mono">1, 0.707, 0</td><td className="py-2 px-3 font-mono">0, 0.707, 1</td><td className="py-2 px-3 font-mono">0, 1.0 @ f0, 0</td><td className="py-2 px-3 font-mono">1, 0.0 @ f0, 1</td></tr>
                <tr><td className="py-2 px-3 font-semibold">Cutoffs</td><td className="py-2 px-3">One Upper (fc)</td><td className="py-2 px-3">One Lower (fc)</td><td className="py-2 px-3">Two (f1, f2; BW=f2−f1)</td><td className="py-2 px-3">Two (f1, f2; Notch @ f0)</td></tr>
                <tr><td className="py-2 px-3 font-semibold">Key Applications</td><td className="py-2 px-3">DC smoothing, DAC, Woofers</td><td className="py-2 px-3">AC coupling, Tweeters, ECG drift</td><td className="py-2 px-3">Radio IF tuning, Mid-band</td><td className="py-2 px-3">50/60 Hz hum notch, RFI trap</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      `}

      <!-- TAB 4: ASSESSMENT & CHAPTER EXAM -->
      ${activeTab === 'assessment' && html`
        <div className="lab-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-lg" style=${{ color: 'var(--text-primary)' }}>Frequency Response & Filters Assessment</h3>
              <p className="text-xs" style=${{ color: 'var(--text-secondary)' }}>Choose a single chapter quiz (5 MCQs) or Final 16-Chapter Comprehensive Assessment.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select className="lab-select text-xs" value=${examScope} onChange=${(e) => { setExamScope(e.target.value); setExamStarted(false); setExamAnswers({}); setExamSubmitted(false); }}>
                <option value="final">Final Comprehensive Exam (16 Questions, 1 per chapter)</option>
                ${FILTER_CHAPTERS.map((c) => html`<option key=${c.id} value=${c.id}>Chapter ${c.num}: ${c.title} (5 Qs)</option>`)}
              </select>
              <button onClick=${() => { setExamStarted(true); setExamSubmitted(false); setExamAnswers({}); }} className="lab-btn lab-btn-primary text-xs">
                ▶ Start Assessment
              </button>
            </div>
          </div>

          ${examStarted && html`
            <div className="space-y-3">
              ${examQuestions.map((q, qi) => {
                const picked = examAnswers[qi];
                return html`
                  <div key=${qi} className="p-3 rounded-lg space-y-2 text-xs" style=${{ background: 'var(--bg-input)' }}>
                    <div className="text-[10px] font-mono" style=${{ color: 'var(--text-muted)' }}>${q.chTitle}</div>
                    <div className="font-semibold" style=${{ color: 'var(--text-primary)' }}>Q${qi + 1}. ${q.question}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      ${q.options.map((opt, oi) => {
                        let border = 'var(--border-subtle)';
                        if (examSubmitted) {
                          if (oi === q.answerIndex) border = '#10b981';
                          else if (picked === oi) border = '#f43f5e';
                        } else if (picked === oi) {
                          border = 'var(--accent-cyan)';
                        }
                        return html`
                          <button
                            key=${oi}
                            disabled=${examSubmitted}
                            onClick=${() => setExamAnswers((p) => ({ ...p, [qi]: oi }))}
                            className="p-2 rounded text-left"
                            style=${{ background: 'var(--bg-panel)', border: `1px solid ${border}`, color: 'var(--text-secondary)' }}
                          >${String.fromCharCode(65 + oi)}. ${opt}</button>
                        `;
                      })}
                    </div>
                    ${examSubmitted && html`
                      <div className="p-2 rounded text-[11px]" style=${{ background: 'rgba(6,182,212,0.1)', color: 'var(--accent-cyan-bright)' }}>
                        ${picked === q.answerIndex ? '✓ Correct! ' : '✗ Incorrect. '}Answer: ${String.fromCharCode(65 + q.answerIndex)} — ${q.explanation}
                      </div>
                    `}
                  </div>
                `;
              })}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                ${!examSubmitted
                  ? html`<button onClick=${() => setExamSubmitted(true)} className="lab-btn lab-btn-primary">Submit Assessment</button>`
                  : html`
                      <div className="p-3 rounded-lg font-mono text-sm" style=${{ background: 'rgba(16,185,129,0.12)', border: '1px solid #10b981', color: '#34d399' }}>
                        Final Result: ${examScore.correct} / ${examScore.total} (${examScore.pct}%)
                      </div>
                    `}
              </div>
            </div>
          `}
        </div>
      `}
    </div>
  `;
}
