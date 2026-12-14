import { useState, useMemo } from 'react';
import { html } from '../../utilities/reactHtml.js';
import { solveWheatstoneBridge } from '../../engines/circuitEngine/circuitSolver.js';
import { AnalogSchematic } from '../CircuitCanvas/AnalogSchematic.js';
import { formatSI } from '../../utilities/engineering.js';
import {
  loadPracticalProgress,
  recordPracticalVerification,
  resetPracticalProgress,
  verifyNumericFormulaAnswer
} from '../../utilities/practicalProgress.js';

const PRACTICAL_ID = 'practical_wheatstone_bridge';

const ASSESSMENT_MCQS = [
  {
    q: 'What is the balanced bridge condition for a Wheatstone Bridge with upper-left R1, lower-left R2, upper-right R3, and lower-right R4?',
    options: ['R1 / R2 = R3 / R4', 'R1 + R2 = R3 + R4', 'R1 × R3 = R2 × R4', 'R1 − R2 = R3 − R4'],
    ans: 0,
    exp: 'At null balance, Node B potential equals Node D potential: R2/(R1+R2) = R4/(R3+R4), which simplifies to R1/R2 = R3/R4 (or R1·R4 = R2·R3).'
  },
  {
    q: 'If R1 = 1 kΩ, R2 = 2 kΩ, and R3 = 1.5 kΩ at null balance (Ig = 0), what is the unknown resistance R4?',
    options: ['3.0 kΩ', '0.75 kΩ', '1.5 kΩ', '4.5 kΩ'],
    ans: 0,
    exp: 'R4 = (R2 × R3) / R1 = (2000 × 1500) / 1000 = 3000 Ω = 3.0 kΩ.'
  },
  {
    q: 'When the bridge is balanced, what are the galvanometer current Ig and output voltage Vout?',
    options: ['Ig = 0 A and Vout = 0 V', 'Ig = Vs / Rg and Vout = Vs', 'Ig is maximum and Vout = Vs / 2', 'Ig reverses polarity every second'],
    ans: 0,
    exp: 'Since VB = VD at balance, potential difference Vout = VD − VB = 0 V, so zero current flows through the galvanometer (Ig = 0).'
  },
  {
    q: 'Which physical sensor commonly replaces R4 in an industrial Wheatstone Bridge instrumentation circuit?',
    options: ['Strain gauge or RTD temperature sensor', 'Electrolytic reservoir capacitor', 'Step-down mains transformer', '74HC00 quad NAND gate'],
    ans: 0,
    exp: 'Wheatstone bridges convert tiny ΔR resistance changes in strain gauges, load cells, thermistors, and RTDs into precise differential voltages.'
  }
];

export function WheatstoneBridgeLab() {
  const [params, setParams] = useState({
    vSource: 10,
    r1: 1000,
    r2: 1000,
    r3: 1000,
    r4: 1500,
    rg: 100,
    powerOn: true
  });
  const [selectedPart, setSelectedPart] = useState(null);
  const [mysteryMode, setMysteryMode] = useState(false);
  const [mysteryActualR4, setMysteryActualR4] = useState(2400);
  const [mysteryGuess, setMysteryGuess] = useState('');
  const [mysteryFeedback, setMysteryFeedback] = useState(null);

  // Practice numericals & troubleshooting
  const [calcInput1, setCalcInput1] = useState('');
  const [calcInput2, setCalcInput2] = useState('');
  const [calcFeedback1, setCalcFeedback1] = useState(null);
  const [calcFeedback2, setCalcFeedback2] = useState(null);
  const [quizChoices, setQuizChoices] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [progress, setProgress] = useState(() => loadPracticalProgress());

  const effectiveParams = useMemo(() => ({
    ...params,
    r4: mysteryMode ? mysteryActualR4 : params.r4
  }), [params, mysteryMode, mysteryActualR4]);

  const wb = useMemo(() => solveWheatstoneBridge(effectiveParams), [effectiveParams]);

  const schematicSimResult = useMemo(() => ({
    ok: wb.ok,
    errors: wb.errors,
    warnings: [],
    bridgeData: wb,
    flowRate: wb.powerOn ? 1.2 : 0,
    componentTelemetry: {
      source: { name: 'DC Supply Vs', value: `${effectiveParams.vSource} V`, pinout: 'Top Node A (+Vs) ↔ Bottom Node C (GND)', terminalFn: 'Bridge excitation source', voltage: `${(wb.powerOn ? effectiveParams.vSource : 0).toFixed(2)} V`, current: formatSI(wb.iTotal, 'A') },
      r1: { name: 'R1 (Upper-Left)', value: formatSI(effectiveParams.r1, 'Ω'), voltage: `${((wb.powerOn ? effectiveParams.vSource : 0) - wb.vB).toFixed(3)} V`, current: formatSI(wb.branchCurrents?.R1?.current || 0, 'A') },
      r2: { name: 'R2 (Lower-Left)', value: formatSI(effectiveParams.r2, 'Ω'), voltage: `${wb.vB.toFixed(3)} V`, current: formatSI(wb.branchCurrents?.R2?.current || 0, 'A') },
      r3: { name: 'R3 (Upper-Right)', value: formatSI(effectiveParams.r3, 'Ω'), voltage: `${((wb.powerOn ? effectiveParams.vSource : 0) - wb.vD).toFixed(3)} V`, current: formatSI(wb.branchCurrents?.R3?.current || 0, 'A') },
      r4: { name: 'R4 (Lower-Right)', value: mysteryMode ? 'Rx (Hidden)' : formatSI(effectiveParams.r4, 'Ω'), voltage: `${wb.vD.toFixed(3)} V`, current: formatSI(wb.branchCurrents?.R4?.current || 0, 'A') },
      load: { name: 'Galvanometer G', value: `Rg = ${effectiveParams.rg} Ω`, voltage: `${wb.vOut.toFixed(4)} V`, current: formatSI(wb.iGalv, 'A') }
    }
  }), [wb, effectiveParams, mysteryMode]);

  const handleAutoBalance = () => {
    if (mysteryMode) {
      // Adjust R3 so R3 = R1 * R4 / R2
      const targetR3 = Math.max(100, Math.min(10000, Math.round((params.r1 * mysteryActualR4) / params.r2)));
      setParams((p) => ({ ...p, r3: targetR3, powerOn: true }));
      const next = recordPracticalVerification(PRACTICAL_ID, 'Wheatstone Bridge Lab', { simVerified: true }, { type: 'simulation', score: 1, maxScore: 1, passed: true, detail: 'Balanced mystery bridge to null deflection' });
      setProgress(next);
      return;
    }
    const targetR4 = Math.max(100, Math.min(10000, Math.round((params.r2 * params.r3) / params.r1)));
    setParams((p) => ({ ...p, r4: targetR4, powerOn: true }));
    const next = recordPracticalVerification(PRACTICAL_ID, 'Wheatstone Bridge Lab', { simVerified: true }, { type: 'simulation', score: 1, maxScore: 1, passed: true, detail: `Balanced bridge with R4=${targetR4} Ω` });
    setProgress(next);
  };

  const handleReset = () => {
    setMysteryMode(false);
    setMysteryFeedback(null);
    setMysteryGuess('');
    setParams({ vSource: 10, r1: 1000, r2: 1000, r3: 1000, r4: 1500, rg: 100, powerOn: true });
  };

  const startMysteryChallenge = () => {
    const candidates = [470, 680, 1200, 1500, 1800, 2200, 2700, 3300, 4700];
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    setMysteryActualR4(pick);
    setMysteryMode(true);
    setMysteryGuess('');
    setMysteryFeedback(null);
    setParams((p) => ({ ...p, r1: 1000, r2: 1000, r3: 1000, powerOn: true }));
  };

  const verifyMysteryAnswer = () => {
    const res = verifyNumericFormulaAnswer(mysteryGuess, mysteryActualR4, 5);
    setMysteryFeedback(res);
    if (res.pass) {
      const next = recordPracticalVerification(
        PRACTICAL_ID,
        'Wheatstone Bridge Lab',
        { simVerified: true, troubleVerified: true },
        { type: 'unknown_r4', score: 1, maxScore: 1, passed: true, detail: `Identified unknown Rx = ${mysteryActualR4} Ω` }
      );
      setProgress(next);
    }
  };

  const checkPractice1 = () => {
    // Given R1=1000, R2=2000, R3=1500 -> R4 = (2000*1500)/1000 = 3000 Ω
    const res = verifyNumericFormulaAnswer(calcInput1, 3000, 2);
    setCalcFeedback1(res);
    if (res.pass) {
      const next = recordPracticalVerification(
        PRACTICAL_ID,
        'Wheatstone Bridge Lab',
        { calcVerified: true },
        { type: 'calculation', score: 1, maxScore: 1, passed: true, detail: 'Solved unknown R4 = 3000 Ω' }
      );
      setProgress(next);
    }
  };

  const checkPractice2 = () => {
    // Vs=12V, R1=1k, R2=1k, R3=1k, R4=2k -> Vout = 12 * (2000/3000 - 1000/2000) = 12 * (0.6667 - 0.5) = 2.0 V
    const res = verifyNumericFormulaAnswer(calcInput2, 2.0, 3);
    setCalcFeedback2(res);
    if (res.pass) {
      const next = recordPracticalVerification(
        PRACTICAL_ID,
        'Wheatstone Bridge Lab',
        { calcVerified: true },
        { type: 'calculation', score: 1, maxScore: 1, passed: true, detail: 'Solved unbalanced Vout = 2.00 V' }
      );
      setProgress(next);
    }
  };

  const submitAssessment = () => {
    let score = 0;
    ASSESSMENT_MCQS.forEach((item, idx) => {
      if (quizChoices[idx] === item.ans) score += 1;
    });
    const passed = score >= 3;
    setQuizResult({ score, total: ASSESSMENT_MCQS.length, passed });
    const next = recordPracticalVerification(
      PRACTICAL_ID,
      'Wheatstone Bridge Lab',
      { quizScore: score, quizTotal: ASSESSMENT_MCQS.length, simVerified: wb.balanced || progress.completedTasks[PRACTICAL_ID]?.simVerified || false },
      { type: 'assessment', score, maxScore: ASSESSMENT_MCQS.length, passed, detail: `Quiz ${score}/${ASSESSMENT_MCQS.length}` }
    );
    setProgress(next);
  };

  // Detect manual balance
  const taskState = progress.completedTasks[PRACTICAL_ID] || {};
  const statusBadgeColor = !wb.powerOn
    ? { bg: 'rgba(148,163,184,0.16)', border: '#64748b', text: '#cbd5e1' }
    : wb.balanced
      ? { bg: 'rgba(16,185,129,0.18)', border: '#10b981', text: '#34d399' }
      : { bg: 'rgba(245,158,11,0.16)', border: '#f59e0b', text: '#fbbf24' };

  return html`
    <div className="space-y-5">
      <!-- Interactive Practical Simulation Workbench -->
      <div className="lab-card p-4 sm:p-5 space-y-4" style=${{ borderColor: 'rgba(6,182,212,0.4)' }}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style=${{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <div className="text-[11px] font-mono" style=${{ color: 'var(--accent-cyan-bright)' }}>
              LEVEL 1 • MODULE A2 • INTERACTIVE PRACTICAL SIMULATION
            </div>
            <h3 className="font-display font-bold text-lg sm:text-xl" style=${{ color: 'var(--text-primary)' }}>
              Wheatstone Bridge Null-Balance & Unknown Resistance Lab
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold"
                  style=${{ background: statusBadgeColor.bg, border: `1px solid ${statusBadgeColor.border}`, color: statusBadgeColor.text }}>
              ${wb.powerOn ? wb.status : 'POWER OFF'}
            </span>
            <button
              onClick=${() => setParams((p) => ({ ...p, powerOn: !p.powerOn }))}
              className="lab-btn px-3 py-1.5 text-xs font-mono"
              style=${params.powerOn
                ? { background: 'rgba(16,185,129,0.2)', borderColor: '#10b981', color: '#34d399' }
                : { background: 'rgba(244,63,94,0.18)', borderColor: '#f43f5e', color: '#fda4af' }}
            >
              ⚡ DC Supply: ${params.powerOn ? 'ON' : 'OFF'}
            </button>
            <button onClick=${handleAutoBalance} className="lab-btn lab-btn-secondary px-3 py-1.5 text-xs">⚖ Balance Bridge</button>
            <button onClick=${handleReset} className="lab-btn lab-btn-ghost px-3 py-1.5 text-xs">↺ Reset</button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <!-- Controls -->
          <div className="lg:col-span-5 space-y-3">
            <div className="p-3.5 rounded-xl space-y-2.5" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
              ${[
                { key: 'vSource', label: 'DC Supply Voltage (Vs)', min: 1, max: 24, step: 0.5, unit: 'V' },
                { key: 'r1', label: 'R1 (Upper-Left Arm)', min: 100, max: 10000, step: 50, unit: 'Ω' },
                { key: 'r2', label: 'R2 (Lower-Left Arm)', min: 100, max: 10000, step: 50, unit: 'Ω' },
                { key: 'r3', label: 'R3 (Upper-Right Standard Arm)', min: 100, max: 10000, step: 50, unit: 'Ω' },
                ...(!mysteryMode ? [{ key: 'r4', label: 'R4 (Lower-Right Arm)', min: 100, max: 10000, step: 50, unit: 'Ω' }] : [])
              ].map((ctrl) => html`
                <div key=${ctrl.key} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span style=${{ color: 'var(--text-secondary)' }}>${ctrl.label}</span>
                    <strong style=${{ color: 'var(--accent-cyan-bright)' }}>${params[ctrl.key]} ${ctrl.unit}</strong>
                  </div>
                  <input
                    type="range"
                    className="lab-slider"
                    min=${ctrl.min}
                    max=${ctrl.max}
                    step=${ctrl.step}
                    value=${params[ctrl.key]}
                    onInput=${(e) => {
                      const val = Number(e.target.value);
                      setParams((prev) => {
                        const nextP = { ...prev, [ctrl.key]: val };
                        const chk = solveWheatstoneBridge({ ...nextP, r4: mysteryMode ? mysteryActualR4 : nextP.r4 });
                        if (chk.balanced && chk.powerOn) {
                          setProgress(recordPracticalVerification(PRACTICAL_ID, 'Wheatstone Bridge Lab', { simVerified: true }));
                        }
                        return nextP;
                      });
                    }}
                  />
                </div>
              `)}
            </div>

            <!-- Unknown Resistance Finder Challenge -->
            <div className="p-3.5 rounded-xl space-y-2" style=${{ background: 'rgba(139,92,246,0.09)', border: '1px solid rgba(139,92,246,0.35)' }}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold text-violet-300">🔍 Find Unknown Resistance (Rx = R4)</span>
                <button onClick=${startMysteryChallenge} className="lab-btn lab-btn-purple px-2.5 py-1 text-[11px]">
                  ${mysteryMode ? 'New Mystery Rx' : 'Start Mystery Rx'}
                </button>
              </div>
              ${mysteryMode
                ? html`
                  <div className="space-y-2 text-xs">
                    <p style=${{ color: 'var(--text-secondary)' }}>
                      R4 is hidden! Adjust <strong>R3</strong> (or R1, R2) until the galvanometer reads <strong>0.00 mA (BALANCED BRIDGE)</strong>, then calculate <code>Rx = (R2 × R3) / R1</code>:
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        className="lab-input flex-1 text-xs font-mono"
                        placeholder="Enter calculated Rx (Ω)"
                        value=${mysteryGuess}
                        onInput=${(e) => setMysteryGuess(e.target.value)}
                      />
                      <button onClick=${verifyMysteryAnswer} className="lab-btn lab-btn-primary px-3 py-1 text-xs">Verify Rx</button>
                    </div>
                    ${mysteryFeedback && html`
                      <div className="p-2 rounded text-xs font-mono ${mysteryFeedback.pass ? 'text-emerald-400' : 'text-rose-400'}"
                           style=${{ background: 'var(--bg-input)' }}>
                        ${mysteryFeedback.message}
                      </div>
                    `}
                  </div>
                `
                : html`
                  <p className="text-xs" style=${{ color: 'var(--text-muted)' }}>
                    Click "Start Mystery Rx" to hide R4 and determine its resistance experimentally using null deflection.
                  </p>
                `}
            </div>
          </div>

          <!-- Schematic + Live Galvanometer & Telemetry -->
          <div className="lg:col-span-7 space-y-3">
            <${AnalogSchematic}
              circuitId="wheatstone_bridge"
              params=${{ ...effectiveParams, r4: mysteryMode ? 0 : effectiveParams.r4 }}
              simResult=${schematicSimResult}
              running=${wb.powerOn}
              onSelectComponent=${setSelectedPart}
            />

            ${selectedPart && html`
              <div className="p-2.5 rounded-lg text-xs font-mono flex items-center justify-between"
                   style=${{ background: 'rgba(6,182,212,0.1)', border: '1px solid var(--border-strong)' }}>
                <span><strong>${selectedPart.title}:</strong> V = ${selectedPart.voltage}, I = ${selectedPart.current}</span>
                <button onClick=${() => setSelectedPart(null)} className="text-slate-400 hover:text-white">✕</button>
              </div>
            `}

            <!-- Live Bridge Readout Cards -->
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-mono">
              <div className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                <div style=${{ color: 'var(--text-muted)' }}>OUTPUT VOLTAGE (Vout)</div>
                <div className="text-base font-bold" style=${{ color: wb.balanced ? '#34d399' : '#fbbf24' }}>
                  ${wb.vOut.toFixed(4)} V
                </div>
              </div>
              <div className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                <div style=${{ color: 'var(--text-muted)' }}>GALVANOMETER (Ig)</div>
                <div className="text-base font-bold" style=${{ color: wb.balanced ? '#34d399' : 'var(--accent-cyan-bright)' }}>
                  ${formatSI(wb.iGalv, 'A')}
                </div>
              </div>
              <div className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                <div style=${{ color: 'var(--text-muted)' }}>DEFLECTION</div>
                <div className="text-sm font-bold" style=${{ color: wb.balanced ? '#34d399' : '#a78bfa' }}>
                  ${wb.deflectionDir}
                </div>
              </div>
              <div className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                <div style=${{ color: 'var(--text-muted)' }}>NODE B / NODE D</div>
                <div className="font-bold" style=${{ color: 'var(--text-primary)' }}>
                  ${wb.vB.toFixed(3)} V / ${wb.vD.toFixed(3)} V
                </div>
              </div>
              <div className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                <div style=${{ color: 'var(--text-muted)' }}>RATIOS (R1/R2 vs R3/R4)</div>
                <div className="font-bold" style=${{ color: 'var(--text-primary)' }}>
                  ${(wb.ratioLeft || 0).toFixed(3)} vs ${mysteryMode ? '?' : (wb.ratioRight || 0).toFixed(3)}
                </div>
              </div>
              <div className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                <div style=${{ color: 'var(--text-muted)' }}>BALANCE TARGET R4</div>
                <div className="font-bold text-emerald-400">
                  ${mysteryMode ? 'Solve Rx!' : formatSI(wb.r4Balanced, 'Ω')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Theory, Construction, Formulas & Derivation -->
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="lab-card p-4 space-y-3 text-sm">
          <h4 className="font-display font-bold text-base" style=${{ color: 'var(--accent-cyan-bright)' }}>
            1. Principle, Construction & Working
          </h4>
          <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>
            The <strong>Wheatstone Bridge</strong> (popularized by Sir Charles Wheatstone in 1843) is a precision null-deflection electrical network used to measure an unknown resistance by balancing two legs of a bridge circuit.
          </p>
          <ul className="list-disc pl-4 space-y-1.5 text-xs" style=${{ color: 'var(--text-secondary)' }}>
            <li><strong>Four Resistive Arms:</strong> <code>R1</code> (upper-left), <code>R2</code> (lower-left), <code>R3</code> (upper-right variable standard), and <code>R4</code> (lower-right unknown resistor <code>Rx</code>).</li>
            <li><strong>DC Supply (Vs):</strong> Connected between the top junction (Node A) and bottom junction (Node C / GND).</li>
            <li><strong>Galvanometer (G):</strong> Sensitive center-zero current detector connected between the two middle junctions (Node B and Node D).</li>
            <li><strong>Balanced Condition:</strong> When <code>R1 / R2 = R3 / R4</code>, Nodes B and D sit at identical potential (<code>VB = VD</code>), so <code>Vout = 0 V</code> and <code>Ig = 0 A</code>.</li>
            <li><strong>Unbalanced Condition:</strong> Any mismatch produces non-zero <code>Vout</code>, deflecting the galvanometer needle LEFT or RIGHT depending on current direction.</li>
          </ul>
          <h5 className="font-semibold text-xs pt-1" style=${{ color: '#34d399' }}>Applications in Electronics & Instrumentation</h5>
          <ul className="list-disc pl-4 space-y-1 text-xs" style=${{ color: 'var(--text-secondary)' }}>
            <li>Precision resistance measurement (milliohms to megaohms) independent of battery voltage drift.</li>
            <li>Strain gauges, weight load cells, and pressure transducers (measuring micro-strain ΔR/R).</li>
            <li>RTD (Pt100) and thermistor bridge temperature sensing amplifiers.</li>
          </ul>
        </div>

        <div className="lab-card p-4 space-y-3">
          <h4 className="font-display font-bold text-base" style=${{ color: '#a78bfa' }}>
            2. Governing Formulas, Parameters & Derivation
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
            <div className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)' }}>
              <div style=${{ color: 'var(--text-muted)' }}>BALANCED CONDITION</div>
              <div className="font-bold text-emerald-400 mt-0.5">R1 / R2 = R3 / R4</div>
              <div className="text-[11px] text-slate-400">Cross-mult: R1 × R4 = R2 × R3</div>
            </div>
            <div className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)' }}>
              <div style=${{ color: 'var(--text-muted)' }}>UNKNOWN RESISTANCE</div>
              <div className="font-bold text-cyan-300 mt-0.5">R4 = (R2 × R3) / R1</div>
              <div className="text-[11px] text-slate-400">Units: Ω (Ohms)</div>
            </div>
          </div>
          <div className="p-2.5 rounded-lg text-xs font-mono" style=${{ background: 'var(--bg-input)' }}>
            <div style=${{ color: 'var(--text-muted)' }}>UNBALANCED BRIDGE OUTPUT VOLTAGE</div>
            <div className="font-bold text-amber-300 mt-0.5">Vout = Vs × [ R4 / (R3 + R4) − R2 / (R1 + R2) ]</div>
          </div>
          <div className="text-xs space-y-1.5 leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>
            <div><strong>Derivation:</strong> Left leg (R1, R2) forms a voltage divider giving <code>VB = Vs · R2 / (R1 + R2)</code>. Right leg (R3, R4) forms a voltage divider giving <code>VD = Vs · R4 / (R3 + R4)</code>.</div>
            <div>The bridge output is <code>Vout = VD − VB = Vs · [R4/(R3+R4) − R2/(R1+R2)]</code>. At null balance (<code>Vout = 0</code>), setting the bracket to zero gives <code>R4(R1+R2) = R2(R3+R4) ⇒ R1·R4 = R2·R3</code>.</div>
            <div><strong>Parameter Units:</strong> <code>R1, R2, R3, R4</code> in Ohms (Ω); <code>Vs, Vout</code> in Volts (V); Galvanometer current <code>Ig</code> in Amperes (A or mA).</div>
          </div>
        </div>
      </div>

      <!-- Solved Examples & Interactive Practice / Assessment -->
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="lab-card p-4 space-y-3">
          <h4 className="font-display font-bold text-base" style=${{ color: '#34d399' }}>
            3. Solved Examples & Practice Calculations
          </h4>
          <div className="p-3 rounded-lg text-xs font-mono space-y-1" style=${{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.28)' }}>
            <div className="font-bold text-emerald-300">Solved Example 1 (Balanced Bridge):</div>
            <div>Given R1 = 500 Ω, R2 = 1000 Ω, R3 = 1200 Ω at null balance.</div>
            <div>R4 = (R2 × R3) / R1 = (1000 × 1200) / 500 = <strong>2400 Ω (2.4 kΩ)</strong>.</div>
          </div>
          <div className="p-3 rounded-lg text-xs font-mono space-y-1" style=${{ background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.28)' }}>
            <div className="font-bold text-cyan-300">Solved Example 2 (Unbalanced Output):</div>
            <div>Given Vs = 10 V, R1 = 1 kΩ, R2 = 1 kΩ, R3 = 1 kΩ, R4 = 1.5 kΩ.</div>
            <div>Vout = 10 × [1500/2500 − 1000/2000] = 10 × [0.6 − 0.5] = <strong>+1.000 V</strong>.</div>
          </div>

          <!-- Interactive Practice Problem 1 -->
          <div className="p-3 rounded-lg space-y-2 text-xs" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
            <div className="font-semibold">Practice 1: If R1 = 1000 Ω, R2 = 2000 Ω, and R3 = 1500 Ω at balance, calculate R4 (in Ω):</div>
            <div className="flex gap-2">
              <input type="number" className="lab-input flex-1 text-xs font-mono" placeholder="Answer in Ω" value=${calcInput1} onInput=${(e) => setCalcInput1(e.target.value)} />
              <button onClick=${checkPractice1} className="lab-btn lab-btn-secondary px-3 py-1 text-xs">Check</button>
            </div>
            ${calcFeedback1 && html`<div className="font-mono ${calcFeedback1.pass ? 'text-emerald-400' : 'text-rose-400'}">${calcFeedback1.message}</div>`}
          </div>

          <!-- Interactive Practice Problem 2 -->
          <div className="p-3 rounded-lg space-y-2 text-xs" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
            <div className="font-semibold">Practice 2: With Vs = 12 V, R1 = 1 kΩ, R2 = 1 kΩ, R3 = 1 kΩ, R4 = 2 kΩ, compute open-circuit Vout (in V):</div>
            <div className="flex gap-2">
              <input type="number" step="0.01" className="lab-input flex-1 text-xs font-mono" placeholder="Answer in V" value=${calcInput2} onInput=${(e) => setCalcInput2(e.target.value)} />
              <button onClick=${checkPractice2} className="lab-btn lab-btn-secondary px-3 py-1 text-xs">Check</button>
            </div>
            ${calcFeedback2 && html`<div className="font-mono ${calcFeedback2.pass ? 'text-emerald-400' : 'text-rose-400'}">${calcFeedback2.message}</div>`}
          </div>
        </div>

        <!-- Student Assessment -->
        <div className="lab-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-display font-bold text-base" style=${{ color: '#fbbf24' }}>
              4. Wheatstone Bridge Student Assessment
            </h4>
            <div className="flex items-center gap-2 text-[11px] font-mono">
              <span className="lab-badge ${taskState.completed ? 'badge-l1' : 'badge-warn'}">
                ${taskState.completed ? '✓ Practical Completed' : 'In Progress'}
              </span>
              <button
                onClick=${() => {
                  setQuizChoices({});
                  setQuizResult(null);
                  setCalcFeedback1(null);
                  setCalcFeedback2(null);
                  setProgress(resetPracticalProgress(PRACTICAL_ID));
                }}
                className="text-xs underline text-slate-400 hover:text-white"
              >Reset Score</button>
            </div>
          </div>

          <div className="space-y-3">
            ${ASSESSMENT_MCQS.map((item, qIdx) => html`
              <div key=${qIdx} className="p-2.5 rounded-lg space-y-1.5 text-xs" style=${{ background: 'var(--bg-input)' }}>
                <div className="font-semibold">${qIdx + 1}. ${item.q}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  ${item.options.map((opt, oIdx) => {
                    const picked = quizChoices[qIdx] === oIdx;
                    let border = 'var(--border-subtle)';
                    if (quizResult) {
                      if (oIdx === item.ans) border = '#10b981';
                      else if (picked) border = '#f43f5e';
                    } else if (picked) {
                      border = '#22d3ee';
                    }
                    return html`
                      <button
                        key=${oIdx}
                        onClick=${() => setQuizChoices((prev) => ({ ...prev, [qIdx]: oIdx }))}
                        className="p-2 rounded text-left transition-all"
                        style=${{ background: 'var(--bg-panel)', border: `1px solid ${border}`, color: picked ? 'var(--text-primary)' : 'var(--text-secondary)' }}
                      >
                        ${String.fromCharCode(65 + oIdx)}. ${opt}
                      </button>
                    `;
                  })}
                </div>
                ${quizResult && html`<div className="text-[11px] text-cyan-300 pt-0.5">${item.exp}</div>`}
              </div>
            `)}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button onClick=${submitAssessment} className="lab-btn lab-btn-primary text-xs">Submit Assessment</button>
            ${quizResult && html`
              <div className="text-xs font-mono font-bold ${quizResult.passed ? 'text-emerald-400' : 'text-amber-400'}">
                Score: ${quizResult.score} / ${quizResult.total} (${quizResult.passed ? 'PASSED' : 'Review & Retry'})
              </div>
            `}
          </div>
        </div>
      </div>
    </div>
  `;
}
