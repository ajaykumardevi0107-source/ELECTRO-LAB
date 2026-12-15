import { useState, useEffect, useMemo } from 'react';
import { html } from '../../utilities/reactHtml.js';
import { ANALOG_CATEGORIES, ANALOG_CIRCUIT_DEFS, simulateAnalogCircuit } from '../../engines/analogEngine/analogSimulator.js';
import { DIGITAL_CIRCUIT_DEFS, evaluateCombinational, generateTruthTable, stepFlipFlop, stepCounter, stepShiftRegister } from '../../engines/digitalEngine/digitalSimulator.js';
import { AnalogSchematic } from '../../components/CircuitCanvas/AnalogSchematic.js';
import { DigitalSchematic } from '../../components/CircuitCanvas/DigitalSchematic.js';
import { WaveformCanvas, BodeCanvas } from '../../components/WaveformCanvas/WaveformCanvas.js';
import { useAnimationLoop } from '../../hooks/useAnimationFrame.js';
import { PracticalAssessmentPanel } from '../../components/PracticalAssessment/PracticalAssessmentPanel.js';

export function SimulatorPage({
  initialLaunch,
  userState,
  savedExperiments,
  onSaveExperiment,
  onIncrementSimCount
}) {
  const [labMode, setLabMode] = useState('analog'); // 'analog' | 'waveshaping' | 'multiplier' | 'rcfilter' | 'digital'
  const [analogCat, setAnalogCat] = useState('fundamentals');
  const [circuitId, setCircuitId] = useState('ohms_law');
  const [params, setParams] = useState({ ...ANALOG_CIRCUIT_DEFS.ohms_law.defaults });

  // Digital state
  const [digitalId, setDigitalId] = useState('FULL_ADDER');
  const [digInputs, setDigInputs] = useState({ A: 1, B: 0, Cin: 1 });
  const [ffType, setFfType] = useState('JK');
  const [ffInputs, setFfInputs] = useState({ S: 0, R: 0, J: 1, K: 1, D: 1, T: 1 });
  const [ffQ, setFfQ] = useState(0);
  const [ffStatus, setFfStatus] = useState('Ready — click Pulse CLK');
  const [counterVal, setCounterVal] = useState(0);
  const [counterDir, setCounterDir] = useState('up');
  const [counterMod, setCounterMod] = useState(10);
  const [shiftBits, setShiftBits] = useState([1, 0, 1, 0]);
  const [shiftMode, setShiftMode] = useState('SISO');
  const [shiftSerialIn, setShiftSerialIn] = useState(1);

  // Simulation Playback Controls (Section 5: Start, Pause, Resume, Reset, Speed)
  const [simStatus, setSimStatus] = useState('running'); // 'idle' | 'running' | 'paused'
  const [speed, setSpeed] = useState(userState.defaultSimSpeed || 1);
  const { simTime, resetTime } = useAnimationLoop({ running: simStatus === 'running', speed });

  const [selectedPart, setSelectedPart] = useState(null);
  const [expName, setExpName] = useState('');
  const [notes, setNotes] = useState('');
  const [saveToast, setSaveToast] = useState('');

  // Handle launches from Curriculum or Saved Experiments
  useEffect(() => {
    if (!initialLaunch) return;
    if (initialLaunch.type === 'experiment') {
      const exp = initialLaunch.experiment;
      if (exp.mode === 'digital') {
        setLabMode('digital');
        setDigitalId(exp.circuitId || 'FULL_ADDER');
        if (exp.params) setDigInputs(exp.params);
      } else {
        setLabMode('analog');
        const cid = exp.circuitId || 'ohms_law';
        const def = ANALOG_CIRCUIT_DEFS[cid] || ANALOG_CIRCUIT_DEFS.ohms_law;
        setAnalogCat(def.category);
        setCircuitId(cid);
        setParams({ ...def.defaults, ...(exp.params || {}) });
      }
      setNotes(exp.notes || '');
      setExpName(exp.name || '');
      return;
    }

    if (initialLaunch.subject === 'digital') {
      setLabMode('digital');
      if (DIGITAL_CIRCUIT_DEFS.some((d) => d.id === initialLaunch.simId)) {
        selectDigitalCircuit(initialLaunch.simId);
      }
    } else if (initialLaunch.simId && ANALOG_CIRCUIT_DEFS[initialLaunch.simId]) {
      const def = ANALOG_CIRCUIT_DEFS[initialLaunch.simId];
      if (def.category.startsWith('wave_shaping')) setLabMode('waveshaping');
      else if (def.category === 'multipliers') setLabMode('multiplier');
      else if (def.category === 'rc_filters') setLabMode('rcfilter');
      else setLabMode('analog');
      setAnalogCat(def.category);
      setCircuitId(def.id);
      setParams({ ...def.defaults, ...(initialLaunch.params || {}) });
    }
  }, [initialLaunch]);

  const selectAnalogCircuit = (cid) => {
    const def = ANALOG_CIRCUIT_DEFS[cid];
    if (!def) return;
    setCircuitId(cid);
    setAnalogCat(def.category);
    setParams({ ...def.defaults });
    setSelectedPart(null);
    if (onIncrementSimCount) onIncrementSimCount();
  };

  const selectDigitalCircuit = (did) => {
    setDigitalId(did);
    const def = DIGITAL_CIRCUIT_DEFS.find((d) => d.id === did);
    if (def && def.inputs.length > 0) {
      const init = {};
      def.inputs.forEach((k, i) => { init[k] = i === 0 ? 1 : 0; });
      setDigInputs(init);
    }
    if (onIncrementSimCount) onIncrementSimCount();
  };

  const switchLabMode = (mode) => {
    setLabMode(mode);
    if (mode === 'waveshaping') selectAnalogCircuit('pos_parallel_clipper');
    else if (mode === 'multiplier') selectAnalogCircuit('voltage_doubler');
    else if (mode === 'rcfilter') selectAnalogCircuit('rc_low_pass');
    else if (mode === 'analog') selectAnalogCircuit('ohms_law');
  };

  const currentAnalogDef = ANALOG_CIRCUIT_DEFS[circuitId] || ANALOG_CIRCUIT_DEFS.ohms_law;
  const rawSimResult = useMemo(
    () => simulateAnalogCircuit(circuitId, params, simStatus === 'idle' ? 0 : simTime),
    [circuitId, params, simTime, simStatus]
  );
  const simResult = useMemo(() => {
    if (simStatus !== 'idle') return rawSimResult;
    return {
      ...rawSimResult,
      flowRate: 0,
      ledGlow: 0,
      ledStates: [false, false, false],
      circuitStatus: {
        ...(rawSimResult.circuitStatus || {}),
        powerOn: params.powerOn !== false,
        switchClosed: params.switchClosed !== false,
        wireConnected: params.wireConnected !== false,
        ledOn: false,
        ledGlow: 0,
        iLed: 0,
        vLed: 0,
        vRes: 0,
        connectionStatus: 'SIMULATION_STOPPED'
      }
    };
  }, [rawSimResult, simStatus, params]);

  const toggleCircuitParam = (key) => {
    setParams((prev) => ({
      ...prev,
      [key]: !(prev[key] !== false)
    }));
  };
  const supportsPowerSwitch = Object.prototype.hasOwnProperty.call(currentAnalogDef.defaults || {}, 'powerOn');
  const supportsSwitch = Object.prototype.hasOwnProperty.call(currentAnalogDef.defaults || {}, 'switchClosed');
  const supportsWire = Object.prototype.hasOwnProperty.call(currentAnalogDef.defaults || {}, 'wireConnected');

  // Digital evaluation
  const currentDigDef = DIGITAL_CIRCUIT_DEFS.find((d) => d.id === digitalId) || DIGITAL_CIRCUIT_DEFS[0];
  const digEval = useMemo(() => evaluateCombinational(digitalId, digInputs), [digitalId, digInputs]);
  const digTruthTable = useMemo(() => generateTruthTable(digitalId), [digitalId]);

  const handleSave = async () => {
    const label = labMode === 'digital' ? currentDigDef.name : currentAnalogDef.name;
    const record = await onSaveExperiment({
      name: expName.trim() || `${label} (${new Date().toLocaleTimeString()})`,
      mode: labMode === 'digital' ? 'digital' : 'analog',
      category: labMode,
      circuitId: labMode === 'digital' ? digitalId : circuitId,
      circuitLabel: label,
      params: labMode === 'digital' ? digInputs : params,
      metrics: labMode === 'digital' ? digEval.outputs : simResult.metrics,
      notes
    });
    setSaveToast(`Saved "${record.name}" to IndexedDB!`);
    setTimeout(() => setSaveToast(''), 3000);
  };

  const filteredAnalogList = useMemo(() => {
    if (labMode === 'waveshaping') {
      return Object.values(ANALOG_CIRCUIT_DEFS).filter((c) => c.category === analogCat || (!analogCat.startsWith('wave_shaping') && c.category.startsWith('wave_shaping')));
    }
    if (labMode === 'multiplier') return Object.values(ANALOG_CIRCUIT_DEFS).filter((c) => c.category === 'multipliers');
    if (labMode === 'rcfilter') return Object.values(ANALOG_CIRCUIT_DEFS).filter((c) => c.category === 'rc_filters');
    return Object.values(ANALOG_CIRCUIT_DEFS).filter((c) => c.category === analogCat);
  }, [labMode, analogCat]);

  const waveShapingCats = ANALOG_CATEGORIES.filter((c) => c.id.startsWith('wave_shaping'));

  return html`
    <div className="space-y-4 page-enter">
      <!-- Lab Mode Switcher -->
      <div className="lab-card glow-spectrum p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          ${[
            { id: 'analog', label: '⚡ Analog Circuits', glow: 'rgba(34,211,238,0.22)', border: '#22d3ee', color: '#22d3ee' },
            { id: 'waveshaping', label: '∿ Diode Wave-Shaping Lab', glow: 'rgba(168,85,247,0.24)', border: '#c084fc', color: '#c084fc' },
            { id: 'multiplier', label: '⟰ Voltage Multiplier Lab', glow: 'rgba(245,158,11,0.22)', border: '#fbbf24', color: '#fbbf24' },
            { id: 'rcfilter', label: '⎍ Real-Time RC Filter Lab', glow: 'rgba(59,130,246,0.24)', border: '#60a5fa', color: '#60a5fa' },
            { id: 'digital', label: '⊞ Digital Logic Simulator', glow: 'rgba(16,185,129,0.22)', border: '#34d399', color: '#34d399' }
          ].map((m) => html`
            <button
              key=${m.id}
              onClick=${() => switchLabMode(m.id)}
              className="lab-btn px-3 py-1.5 text-xs sm:text-sm"
              style=${labMode === m.id
                ? { background: m.glow, borderColor: m.border, color: m.color, boxShadow: `0 0 16px -4px ${m.glow}` }
                : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              ${m.label}
            </button>
          `)}
        </div>

        <!-- Transport Controls: Start, Pause, Stop, Resume, Reset, Speed -->
        ${labMode !== 'digital' && html`
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
            <button onClick=${() => { resetTime(); setSimStatus('running'); }} className="lab-btn lab-btn-primary px-2.5 py-1 text-xs">▶ Start</button>
            ${simStatus === 'running'
              ? html`<button onClick=${() => setSimStatus('paused')} className="lab-btn lab-btn-ghost px-2.5 py-1 text-xs">❚❚ Pause</button>`
              : html`<button onClick=${() => setSimStatus('running')} className="lab-btn lab-btn-secondary px-2.5 py-1 text-xs">▶ Resume</button>`}
            <button onClick=${() => { resetTime(); setSimStatus('idle'); }} className="lab-btn lab-btn-ghost px-2.5 py-1 text-xs text-rose-400">■ Stop</button>
            <button onClick=${() => { resetTime(); setParams({ ...currentAnalogDef.defaults }); setSimStatus('running'); }} className="lab-btn lab-btn-ghost px-2.5 py-1 text-xs">↺ Reset</button>
            <select className="lab-select py-1 text-xs" value=${speed} onChange=${(e) => setSpeed(Number(e.target.value))}>
              <option value="0.25">0.25× Speed</option>
              <option value="0.5">0.5× Speed</option>
              <option value="1">1× Real-Time</option>
              <option value="2">2× Speed</option>
              <option value="4">4× Speed</option>
            </select>
          </div>
        `}
      </div>

      ${labMode !== 'digital'
        ? html`
          <!-- Category / Circuit Selector -->
          <div className="lab-panel p-3 space-y-2.5">
            ${labMode === 'analog' && html`
              <div className="flex flex-wrap gap-1.5">
                ${ANALOG_CATEGORIES.map((c) => html`
                  <button
                    key=${c.id}
                    onClick=${() => {
                      setAnalogCat(c.id);
                      const first = Object.values(ANALOG_CIRCUIT_DEFS).find((d) => d.category === c.id);
                      if (first) selectAnalogCircuit(first.id);
                    }}
                    className="px-2.5 py-1 rounded text-xs font-medium"
                    style=${analogCat === c.id
                      ? { background: 'rgba(6,182,212,0.2)', color: 'var(--accent-cyan-bright)', border: '1px solid var(--border-strong)' }
                      : { background: 'var(--bg-input)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}
                  >
                    ${c.label}
                  </button>
                `)}
              </div>
            `}

            ${labMode === 'waveshaping' && html`
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                ${waveShapingCats.map((c, idx) => html`
                  <button
                    key=${c.id}
                    onClick=${() => {
                      setAnalogCat(c.id);
                      const first = Object.values(ANALOG_CIRCUIT_DEFS).find((d) => d.category === c.id);
                      if (first) selectAnalogCircuit(first.id);
                    }}
                    className="p-2 rounded-lg text-xs font-semibold text-left"
                    style=${analogCat === c.id
                      ? { background: 'rgba(139,92,246,0.22)', color: '#c4b5fd', border: '1px solid var(--accent-purple)' }
                      : { background: 'var(--bg-input)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}
                  >
                    ${String.fromCharCode(65 + idx)}. ${c.label}
                  </button>
                `)}
              </div>
            `}

            <div className="flex flex-wrap gap-1.5">
              ${filteredAnalogList.map((c) => html`
                <button
                  key=${c.id}
                  onClick=${() => selectAnalogCircuit(c.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono transition-all"
                  style=${circuitId === c.id
                    ? { background: 'rgba(16,185,129,0.18)', color: '#34d399', border: '1px solid rgba(16,185,129,0.5)' }
                    : { background: 'var(--bg-input)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}
                >
                  ${c.name}
                </button>
              `)}
            </div>
          </div>

          <!-- Main Analog Simulation Grid -->
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <!-- Left: Controls + Save/Load -->
            <div className="lg:col-span-4 space-y-4">
              <div className="lab-card glow-cyan p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-base" style=${{ color: 'var(--text-primary)' }}>${currentAnalogDef.name}</h3>
                  <span className="led-dot led-dot-cyan"></span>
                </div>
                <div className="space-y-3">
                  ${currentAnalogDef.controls.filter((ctrl) => !ctrl.when || ctrl.when(params)).map((ctrl) => html`
                    <div key=${ctrl.key} className="space-y-1">
                      <div className="flex justify-between text-xs font-mono">
                        <span style=${{ color: 'var(--text-secondary)' }}>${ctrl.label}</span>
                        <strong style=${{ color: 'var(--accent-cyan-bright)' }}>${params[ctrl.key]} ${ctrl.unit || ''}</strong>
                      </div>
                      ${ctrl.type === 'select'
                        ? html`
                          <select
                            className="lab-select w-full text-xs"
                            value=${params[ctrl.key]}
                            onChange=${(e) => {
                              const raw = e.target.value;
                              const num = Number(raw);
                              const val = Number.isNaN(num) || raw === '' ? raw : (typeof ctrl.options[0].value === 'number' ? num : raw);
                              setParams((prev) => {
                                const next = { ...prev, [ctrl.key]: val };
                                if (circuitId === 'led_circuit' && ctrl.key === 'ledColor') {
                                  const vfMap = { Red: 2.0, Amber: 2.1, Green: 2.2, Blue: 3.1 };
                                  if (vfMap[val]) next.ledVf = vfMap[val];
                                }
                                return next;
                              });
                            }}
                          >
                            ${ctrl.options.map((o) => html`<option key=${o.value} value=${o.value}>${o.label}</option>`)}
                          </select>
                        `
                        : html`
                          <input
                            type="range"
                            className="lab-slider"
                            min=${ctrl.min}
                            max=${ctrl.max}
                            step=${ctrl.step}
                            value=${params[ctrl.key]}
                            onInput=${(e) => setParams((prev) => ({ ...prev, [ctrl.key]: Number(e.target.value) }))}
                          />
                        `}
                    </div>
                  `)}
                </div>
              </div>

              <!-- Standardized Measurement Panel -->
              <div className="lab-card glow-emerald p-4 space-y-2.5">
                <h4 className="font-display font-semibold text-sm flex items-center gap-2" style=${{ color: 'var(--accent-emerald-bright)' }}>
                  <span className="led-dot led-dot-emerald" style=${{ width: '6px', height: '6px' }}></span>
                  Measurement Panel (Live Calculated Values)
                </h4>
                <table className="w-full text-xs font-mono border-collapse">
                  <thead>
                    <tr style=${{ borderBottom: '1px solid var(--border-strong)', color: 'var(--text-muted)' }}>
                      <th className="py-1 text-left">Measurement</th>
                      <th className="py-1 text-right">Live Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${(simResult.standardPanel || []).map((row) => html`
                      <tr key=${row.label} style=${{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td className="py-1" style=${{ color: 'var(--text-secondary)' }}>${row.label}</td>
                        <td className="py-1 text-right font-bold" style=${{ color: 'var(--text-primary)' }}>${row.value}</td>
                      </tr>
                    `)}
                  </tbody>
                </table>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  ${Object.entries(simResult.metrics || {}).map(([k, v]) => html`
                    <div key=${k} className="p-2 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                      <div className="text-[10px] font-mono truncate" style=${{ color: 'var(--text-muted)' }}>${k}</div>
                      <div className="text-xs font-mono font-bold truncate" style=${{ color: 'var(--accent-cyan-bright)' }}>${v}</div>
                    </div>
                  `)}
                </div>
              </div>

              <!-- Save & Observation Notes -->
              <div className="lab-card glow-violet p-4 space-y-2.5">
                <h4 className="font-display font-semibold text-sm" style=${{ color: 'var(--accent-purple-bright)' }}>Save Circuit & Notes</h4>
                <input
                  type="text"
                  className="lab-input w-full text-xs"
                  placeholder="Experiment name (optional)"
                  value=${expName}
                  onInput=${(e) => setExpName(e.target.value)}
                />
                <textarea
                  rows="3"
                  className="lab-textarea w-full text-xs"
                  placeholder="Record waveform observations, diode conduction intervals, or bench notes..."
                  value=${notes}
                  onInput=${(e) => setNotes(e.target.value)}
                ></textarea>
                <div className="flex flex-wrap gap-2">
                  <button onClick=${handleSave} className="lab-btn lab-btn-primary text-xs flex-1">💾 Save Circuit</button>
                  ${savedExperiments.length > 0 && html`
                    <select
                      className="lab-select text-xs flex-1"
                      defaultValue=""
                      onChange=${(e) => {
                        const found = savedExperiments.find((x) => x.id === e.target.value);
                        if (found) {
                          if (found.mode === 'digital') { setLabMode('digital'); setDigitalId(found.circuitId); }
                          else {
                            const def = ANALOG_CIRCUIT_DEFS[found.circuitId];
                            if (def) { setAnalogCat(def.category); setCircuitId(def.id); setParams({ ...def.defaults, ...found.params }); }
                          }
                          setNotes(found.notes || '');
                          setExpName(found.name || '');
                        }
                      }}
                    >
                      <option value="">📂 Load Circuit...</option>
                      ${savedExperiments.map((x) => html`<option key=${x.id} value=${x.id}>${x.name}</option>`)}
                    </select>
                  `}
                </div>
                ${saveToast && html`<div className="text-xs font-mono text-emerald-400">${saveToast}</div>`}
              </div>
            </div>

            <!-- Right: Schematic, Waveforms, Bode, Math & Assumptions -->
            <div className="lg:col-span-8 space-y-4">
              ${(simResult.errors?.length > 0 || simResult.warnings?.length > 0) && html`
                <div className="space-y-2">
                  ${(simResult.errors || []).map((err) => html`
                    <div key=${err} className="p-3 rounded-xl text-xs font-mono" style=${{ background: 'rgba(244,63,94,0.14)', border: '1px solid rgba(244,63,94,0.45)', color: '#fda4af' }}>
                      ⛔ <strong>CIRCUIT ERROR:</strong> ${err}
                    </div>
                  `)}
                  ${(simResult.warnings || []).map((w) => html`
                    <div key=${w} className="p-3 rounded-xl text-xs font-mono" style=${{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.4)', color: '#fcd34d' }}>
                      ⚠ <strong>ENGINEERING NOTE:</strong> ${w}
                    </div>
                  `)}
                </div>
              `}

              ${(supportsPowerSwitch || supportsSwitch || supportsWire) && html`
                <div className="lab-card glow-amber p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-mono font-semibold" style=${{ color: 'var(--accent-cyan-bright)' }}>
                      Interactive Power, Switch & Connectivity Controls
                    </div>
                    <div className="flex flex-wrap gap-2">
                      ${supportsPowerSwitch && html`
                        <button
                          onClick=${() => toggleCircuitParam('powerOn')}
                          className="lab-btn px-3 py-1 text-xs font-mono"
                          style=${params.powerOn !== false
                            ? { background: 'rgba(16,185,129,0.2)', borderColor: '#10b981', color: '#34d399' }
                            : { background: 'rgba(244,63,94,0.16)', borderColor: '#f43f5e', color: '#fda4af' }}
                        >
                          ⚡ Power Supply: ${params.powerOn !== false ? 'ON' : 'OFF'}
                        </button>
                      `}
                      ${supportsSwitch && html`
                        <button
                          onClick=${() => toggleCircuitParam('switchClosed')}
                          className="lab-btn px-3 py-1 text-xs font-mono"
                          style=${params.switchClosed !== false
                            ? { background: 'rgba(6,182,212,0.18)', borderColor: '#22d3ee', color: '#22d3ee' }
                            : { background: 'rgba(245,158,11,0.16)', borderColor: '#f59e0b', color: '#fbbf24' }}
                        >
                          ⏻ Switch: ${params.switchClosed !== false ? 'CLOSED' : 'OPEN'}
                        </button>
                      `}
                      ${supportsWire && html`
                        <button
                          onClick=${() => toggleCircuitParam('wireConnected')}
                          className="lab-btn px-3 py-1 text-xs font-mono"
                          style=${params.wireConnected !== false && params.faultMode !== 'open_wire'
                            ? { background: 'rgba(16,185,129,0.12)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }
                            : { background: 'rgba(244,63,94,0.16)', borderColor: '#f43f5e', color: '#fda4af' }}
                        >
                          ${params.wireConnected !== false && params.faultMode !== 'open_wire' ? '🔗 Wire: CONNECTED (Click to Break)' : '✂ Wire: DISCONNECTED (Reconnect)'}
                        </button>
                      `}
                    </div>
                  </div>
                  ${simResult.circuitStatus && html`
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
                      <div className="p-2 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                        <div style=${{ color: 'var(--text-muted)' }}>POWER</div>
                        <div className="font-bold" style=${{ color: simResult.circuitStatus.powerOn ? '#34d399' : '#fb7185' }}>
                          ${simResult.circuitStatus.powerOn ? 'ON' : 'OFF'}
                        </div>
                      </div>
                      <div className="p-2 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                        <div style=${{ color: 'var(--text-muted)' }}>SWITCH</div>
                        <div className="font-bold" style=${{ color: simResult.circuitStatus.switchClosed ? '#22d3ee' : '#fbbf24' }}>
                          ${simResult.circuitStatus.switchClosed ? 'CLOSED' : 'OPEN'}
                        </div>
                      </div>
                      <div className="p-2 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                        <div style=${{ color: 'var(--text-muted)' }}>CURRENT</div>
                        <div className="font-bold" style=${{ color: 'var(--accent-cyan-bright)' }}>
                          ${(simResult.circuitStatus.iLed * 1000).toFixed(2)} mA
                        </div>
                      </div>
                      <div className="p-2 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                        <div style=${{ color: 'var(--text-muted)' }}>V(LED/OUT)</div>
                        <div className="font-bold" style=${{ color: 'var(--text-primary)' }}>
                          ${Number(simResult.circuitStatus.vLed || 0).toFixed(2)} V
                        </div>
                      </div>
                      <div className="p-2 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                        <div style=${{ color: 'var(--text-muted)' }}>V(RESISTOR)</div>
                        <div className="font-bold" style=${{ color: '#fbbf24' }}>
                          ${Number(simResult.circuitStatus.vRes || 0).toFixed(2)} V
                        </div>
                      </div>
                      <div className="p-2 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                        <div style=${{ color: 'var(--text-muted)' }}>LED STATUS</div>
                        <div className="font-bold" style=${{ color: simResult.circuitStatus.ledOn ? '#34d399' : '#94a3b8' }}>
                          ${simResult.circuitStatus.ledOn ? '● ON' : '○ OFF'}
                        </div>
                      </div>
                      <div className="p-2 rounded-lg col-span-2 sm:col-span-2" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                        <div style=${{ color: 'var(--text-muted)' }}>CONNECTION</div>
                        <div className="font-bold truncate" style=${{ color: simResult.circuitStatus.connectionStatus === 'CLOSED_VALID' || simResult.circuitStatus.connectionStatus === 'BALANCED BRIDGE' ? '#34d399' : '#fbbf24' }}>
                          ${simResult.circuitStatus.connectionStatus}
                        </div>
                      </div>
                    </div>
                  `}
                </div>
              `}

              <${AnalogSchematic}
                circuitId=${circuitId}
                params=${params}
                simResult=${simResult}
                running=${simStatus === 'running'}
                onSelectComponent=${setSelectedPart}
                onToggleParam=${toggleCircuitParam}
              />

              ${selectedPart && html`
                <div className="lab-card p-3.5 text-xs space-y-2" style=${{ borderColor: 'var(--border-strong)' }}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-sm font-display" style=${{ color: 'var(--accent-cyan-bright)' }}>
                      Selected: ${selectedPart.title} ${selectedPart.value ? `(${selectedPart.value})` : ''}
                    </strong>
                    <button onClick=${() => setSelectedPart(null)} className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>✕ Close</button>
                  </div>
                  ${selectedPart.pinout && html`<div className="font-mono"><strong className="text-violet-400">Pinout:</strong> ${selectedPart.pinout}</div>`}
                  ${selectedPart.terminalFn && html`<div><strong className="text-cyan-400">Terminal Function:</strong> ${selectedPart.terminalFn}</div>`}
                  ${(selectedPart.voltage || selectedPart.current || selectedPart.power) && html`
                    <div className="grid grid-cols-3 gap-2 font-mono">
                      <div className="p-1.5 rounded" style=${{ background: 'var(--bg-input)' }}>V: <strong>${selectedPart.voltage || '—'}</strong></div>
                      <div className="p-1.5 rounded" style=${{ background: 'var(--bg-input)' }}>I: <strong>${selectedPart.current || '—'}</strong></div>
                      <div className="p-1.5 rounded" style=${{ background: 'var(--bg-input)' }}>P: <strong>${selectedPart.power || '—'}</strong></div>
                    </div>
                  `}
                  <div style=${{ color: 'var(--text-secondary)' }}>${selectedPart.description}</div>
                </div>
              `}

              <${WaveformCanvas}
                customArrays=${simResult.waveforms}
                voltsPerDiv=${(() => {
                  const w = simResult?.waveforms;
                  let maxV = 1, minV = Infinity;
                  if (w) {
                    for (const arr of [w.vin, w.vout, w.aux]) {
                      if (Array.isArray(arr)) {
                        for (let i = 0; i < arr.length; i++) {
                          const v = arr[i];
                          if (Number.isFinite(v)) {
                            if (Math.abs(v) > maxV) maxV = Math.abs(v);
                            if (v < minV) minV = v;
                          }
                        }
                      }
                    }
                  }
                  const posDivs = (Number.isFinite(minV) && minV >= -0.05) ? 7 : 4;
                  const target = (maxV * 1.12) / posDivs;
                  const steps = [0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 3, 4, 5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 75, 100];
                  return steps.find((s) => s >= target) || Math.ceil(target);
                })()}
                timePerDivMs=${params.freq ? Number((200 / params.freq).toFixed(2)) : 5}
                simTime=${simTime}
                title=${`${currentAnalogDef.name} — Live Input vs Output Waveform`}
              />

              ${simResult.bode && html`<${BodeCanvas} bode=${simResult.bode} />`}

              ${simResult.multiplierDetails && html`
                <div className="lab-card p-4 space-y-2">
                  <h4 className="font-display font-semibold text-sm" style=${{ color: '#fbbf24' }}>
                    Stage Capacitor Ratings & Practical Loading Warning
                  </h4>
                  <p className="text-xs" style=${{ color: 'var(--text-secondary)' }}>
                    Ideal voltage multiplication does NOT multiply available power (Pin ≥ Pout). Under load RL, charge transfer across series capacitors creates voltage sag ΔV = ${(simResult.multiplierDetails.deltaVReg).toFixed(2)} V.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                    ${simResult.multiplierDetails.capRatings.map((c) => html`
                      <div key=${c.cap} className="p-2 rounded" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                        <div className="font-bold text-cyan-300">${c.cap}</div>
                        <div>Stress: ${c.voltage}</div>
                        <div className="text-emerald-400">Use ≥ ${c.minRating}</div>
                      </div>
                    `)}
                  </div>
                </div>
              `}

              ${simResult.comparison && html`
                <div className="lab-card p-4 space-y-2">
                  <h4 className="font-display font-semibold text-sm" style=${{ color: '#34d399' }}>
                    Ideal vs Practical vs Numerical vs Hardware Distinction
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)' }}>
                      <div className="font-mono font-bold text-cyan-400">1. IDEAL THEORETICAL</div>
                      <div style=${{ color: 'var(--text-secondary)' }}>${simResult.comparison.ideal}</div>
                    </div>
                    <div className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)' }}>
                      <div className="font-mono font-bold text-violet-400">2. PRACTICAL COMPONENT MODEL</div>
                      <div style=${{ color: 'var(--text-secondary)' }}>${simResult.comparison.practical}</div>
                    </div>
                    <div className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)' }}>
                      <div className="font-mono font-bold text-emerald-400">3. NUMERICAL SIMULATION</div>
                      <div style=${{ color: 'var(--text-secondary)' }}>${simResult.comparison.numerical}</div>
                    </div>
                    <div className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)' }}>
                      <div className="font-mono font-bold text-amber-400">4. PHYSICAL HARDWARE BENCH</div>
                      <div style=${{ color: 'var(--text-secondary)' }}>${simResult.comparison.hardware}</div>
                    </div>
                  </div>
                </div>
              `}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="lab-card glow-blue p-4 space-y-2">
                  <h4 className="font-display font-semibold text-sm" style=${{ color: 'var(--accent-cyan-bright)' }}>Mathematical Calculations</h4>
                  ${(simResult.calculations || []).map((c) => html`
                    <div key=${c.label} className="p-2.5 rounded-lg text-xs font-mono space-y-0.5" style=${{ background: 'var(--bg-input)' }}>
                      <div className="font-semibold" style=${{ color: 'var(--text-primary)' }}>${c.label}</div>
                      <div style=${{ color: '#a78bfa' }}>${c.formula}</div>
                      <div style=${{ color: 'var(--text-muted)' }}>${c.substituted}</div>
                      <div className="font-bold text-emerald-400">= ${c.result}</div>
                    </div>
                  `)}
                </div>

                <div className="lab-card glow-violet p-4 space-y-2">
                  <h4 className="font-display font-semibold text-sm" style=${{ color: 'var(--accent-purple-bright)' }}>Circuit Model & Simplifying Assumptions</h4>
                  <ul className="list-disc pl-4 space-y-1.5 text-xs" style=${{ color: 'var(--text-secondary)' }}>
                    ${(simResult.assumptions || []).map((a) => html`<li key=${a}>${a}</li>`)}
                  </ul>
                </div>
              </div>

              <${PracticalAssessmentPanel} circuitId=${circuitId} simResult=${simResult} />
            </div>
          </div>
        `
        : html`
          <!-- DIGITAL LOGIC SIMULATOR -->
          <div className="lab-panel p-3 space-y-2.5">
            ${['Fundamental Logic Gates', 'Universal Gate Implementations', 'Arithmetic Circuits', 'Combinational MSI', 'Sequential Circuits'].map((grp) => {
              const items = DIGITAL_CIRCUIT_DEFS.filter((d) => d.group === grp);
              if (items.length === 0) return null;
              return html`
                <div key=${grp} className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-1 rounded" style=${{ color: '#fbbf24', background: 'rgba(245,158,11,0.1)' }}>${grp}:</span>
                  ${items.map((d) => html`
                    <button
                      key=${d.id}
                      onClick=${() => selectDigitalCircuit(d.id)}
                      className="px-2.5 py-1 rounded-lg text-xs font-mono transition-all"
                      style=${digitalId === d.id
                        ? { background: 'rgba(139,92,246,0.24)', color: '#c4b5fd', border: '1px solid var(--accent-purple)' }
                        : { background: 'var(--bg-input)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}
                    >
                      ${d.name}
                    </button>
                  `)}
                </div>
              `;
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 space-y-4">
              <div className="lab-card glow-violet p-4 space-y-3">
                <div>
                  <div className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>${currentDigDef.group}</div>
                  <h3 className="font-display font-bold text-lg" style=${{ color: 'var(--text-primary)' }}>${currentDigDef.name}</h3>
                  <div className="text-xs font-mono mt-1" style=${{ color: 'var(--accent-cyan-bright)' }}>${currentDigDef.formula}</div>
                  ${currentDigDef.ic && html`<div className="text-[11px] font-mono mt-1" style=${{ color: '#fbbf24' }}>IC Reference: ${currentDigDef.ic}</div>`}
                </div>
                ${currentDigDef.principle && html`
                  <div className="p-2.5 rounded-lg text-xs leading-relaxed" style=${{ background: 'var(--bg-input)', color: 'var(--text-secondary)' }}>
                    <strong style=${{ color: 'var(--text-primary)' }}>Working Principle:</strong> ${currentDigDef.principle}
                  </div>
                `}
                ${currentDigDef.applications && html`
                  <div className="text-xs space-y-1">
                    <div className="font-mono font-semibold" style=${{ color: '#34d399' }}>Practical Applications:</div>
                    <ul className="list-disc pl-4 space-y-0.5" style=${{ color: 'var(--text-secondary)' }}>
                      ${currentDigDef.applications.map((app) => html`<li key=${app}>${app}</li>`)}
                    </ul>
                  </div>
                `}

                ${currentDigDef.inputs.length > 0 && html`
                  <div className="space-y-2">
                    <div className="text-xs font-mono" style=${{ color: 'var(--text-secondary)' }}>Clickable Input Switches:</div>
                    <div className="flex flex-wrap gap-2">
                      ${currentDigDef.inputs.map((inp) => {
                        const val = digInputs[inp] ? 1 : 0;
                        return html`
                          <button
                            key=${inp}
                            onClick=${() => setDigInputs((prev) => ({ ...prev, [inp]: val ^ 1 }))}
                            className="lab-btn px-3 py-2 text-xs font-mono"
                            style=${val
                              ? { background: 'rgba(6,182,212,0.2)', borderColor: '#22d3ee', color: '#22d3ee' }
                              : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                          >
                            ${inp}: ${val ? 'HIGH (1)' : 'LOW (0)'}
                          </button>
                        `;
                      })}
                    </div>
                  </div>
                `}

                ${digitalId === 'FLIP_FLOP' && html`
                  <div className="space-y-3">
                    <select className="lab-select w-full text-xs" value=${ffType} onChange=${(e) => setFfType(e.target.value)}>
                      <option value="SR">SR Flip-Flop</option>
                      <option value="JK">JK Flip-Flop</option>
                      <option value="D">D Flip-Flop</option>
                      <option value="T">T Flip-Flop</option>
                    </select>
                    <div className="flex flex-wrap gap-2">
                      ${(ffType === 'SR' ? ['S', 'R'] : ffType === 'JK' ? ['J', 'K'] : [ffType]).map((k) => html`
                        <button
                          key=${k}
                          onClick=${() => setFfInputs((prev) => ({ ...prev, [k]: prev[k] ^ 1 }))}
                          className="lab-btn lab-btn-secondary px-3 py-1.5 text-xs font-mono"
                        >
                          ${k} = ${ffInputs[k]}
                        </button>
                      `)}
                      <button
                        onClick=${() => {
                          const res = stepFlipFlop(ffType, ffInputs, ffQ);
                          setFfQ(res.Q);
                          setFfStatus(res.status);
                        }}
                        className="lab-btn lab-btn-primary px-3 py-1.5 text-xs"
                      >
                        ⏱ Pulse CLK (↑)
                      </button>
                    </div>
                    <div className="p-2.5 rounded text-xs font-mono" style=${{ background: 'var(--bg-input)', color: '#34d399' }}>
                      Q = ${ffQ}, Q' = ${ffQ ^ 1} — ${ffStatus}
                    </div>
                  </div>
                `}

                ${digitalId === 'COUNTER_4BIT' && html`
                  <div className="space-y-3 text-xs font-mono">
                    <div className="grid grid-cols-2 gap-2">
                      <select className="lab-select text-xs" value=${counterDir} onChange=${(e) => setCounterDir(e.target.value)}>
                        <option value="up">Up Counter</option>
                        <option value="down">Down Counter</option>
                      </select>
                      <select className="lab-select text-xs" value=${counterMod} onChange=${(e) => setCounterMod(Number(e.target.value))}>
                        <option value="16">MOD-16 (4-bit Binary)</option>
                        <option value="10">MOD-10 (BCD Decade)</option>
                        <option value="8">MOD-8 (Octal)</option>
                        <option value="6">MOD-6</option>
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <button onClick=${() => setCounterVal((c) => stepCounter(c, { direction: counterDir, mod: counterMod }))} className="lab-btn lab-btn-primary flex-1 text-xs">
                        ⏱ Clock Pulse
                      </button>
                      <button onClick=${() => setCounterVal(0)} className="lab-btn lab-btn-ghost text-xs">Reset (0)</button>
                    </div>
                    <div className="p-2.5 rounded" style=${{ background: 'var(--bg-input)', color: '#22d3ee' }}>
                      Count = ${counterVal}₁₀ = ${counterVal.toString(2).padStart(4, '0')}₂
                    </div>
                  </div>
                `}

                ${digitalId === 'SHIFT_REGISTER_4BIT' && html`
                  <div className="space-y-3 text-xs font-mono">
                    <select className="lab-select w-full text-xs" value=${shiftMode} onChange=${(e) => setShiftMode(e.target.value)}>
                      <option value="SISO">SISO (Serial-In Serial-Out)</option>
                      <option value="SIPO">SIPO (Serial-In Parallel-Out)</option>
                      <option value="PISO">PISO (Parallel-In Serial-Out)</option>
                      <option value="PIPO">PIPO (Parallel-In Parallel-Out)</option>
                    </select>
                    <div className="flex flex-wrap gap-2">
                      <button onClick=${() => setShiftSerialIn((s) => s ^ 1)} className="lab-btn lab-btn-secondary text-xs">
                        Serial In: ${shiftSerialIn}
                      </button>
                      <button onClick=${() => setShiftBits((b) => stepShiftRegister(b, { mode: shiftMode, serialIn: shiftSerialIn, parallelIn: [1, 1, 0, 1], load: false }))} className="lab-btn lab-btn-primary text-xs">
                        ⏱ Shift CLK →
                      </button>
                      <button onClick=${() => setShiftBits([1, 0, 1, 0])} className="lab-btn lab-btn-ghost text-xs">Load 1010</button>
                    </div>
                    <div className="p-2.5 rounded" style=${{ background: 'var(--bg-input)', color: '#a78bfa' }}>
                      Register [Q3 Q2 Q1 Q0] = ${shiftBits.join(' ')}
                    </div>
                  </div>
                `}

                <button onClick=${handleSave} className="lab-btn lab-btn-secondary w-full text-xs">💾 Save Digital Snapshot</button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="lab-card glow-cyan p-4">
                <${DigitalSchematic}
                  circuitId=${digitalId}
                  inputs=${digInputs}
                  outputs=${digEval.outputs}
                  internals=${digEval.internals}
                  seqState=${{
                    Q: ffQ,
                    bits: digitalId === 'COUNTER_4BIT'
                      ? counterVal.toString(2).padStart(4, '0').split('').map(Number)
                      : shiftBits
                  }}
                  onToggleInput=${(name) => setDigInputs((prev) => ({ ...prev, [name]: prev[name] ? 0 : 1 }))}
                />
              </div>

              ${digTruthTable.rows.length > 0 && html`
                <div className="lab-card glow-emerald p-4 overflow-x-auto">
                  <h4 className="font-display font-semibold text-sm mb-2" style=${{ color: 'var(--accent-cyan-bright)' }}>
                    Complete Truth Table (${digTruthTable.rows.length} rows)
                  </h4>
                  <table className="w-full text-xs font-mono border-collapse">
                    <thead>
                      <tr style=${{ borderBottom: '1px solid var(--border-strong)', color: 'var(--text-secondary)' }}>
                        ${digTruthTable.headers.map((h) => html`<th key=${h} className="py-1.5 px-2 text-center">${h}</th>`)}
                      </tr>
                    </thead>
                    <tbody>
                      ${digTruthTable.rows.map((r, idx) => {
                        const isCurrent = Object.entries(r.inputs).every(([k, v]) => (digInputs[k] ? 1 : 0) === v);
                        return html`
                          <tr
                            key=${idx}
                            style=${isCurrent
                              ? { background: 'rgba(6,182,212,0.18)', color: '#22d3ee', fontWeight: 'bold' }
                              : { borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
                          >
                            ${Object.values(r.inputs).map((v, i) => html`<td key=${'i' + i} className="py-1 px-2 text-center">${v}</td>`)}
                            ${Object.values(r.outputs).map((v, i) => html`<td key=${'o' + i} className="py-1 px-2 text-center text-emerald-400">${v}</td>`)}
                          </tr>
                        `;
                      })}
                    </tbody>
                  </table>
                </div>
              `}
            </div>
          </div>
        `}
    </div>
  `;
}
