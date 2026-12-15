import { useState, useMemo } from 'react';
import { html } from '../../utilities/reactHtml.js';
import {
  getKMapLayout,
  solveKMap,
  parseIndexList,
  getCanonicalExpressions,
  buildLogicCircuitFromKMap,
  evaluateLogicNetlist
} from '../../engines/digitalEngine/kmapSolver.js';
import {
  PRACTICAL_DIGITAL_LIBRARY,
  evaluateCombinational,
  generateTruthTable,
  stepFlipFlop,
  stepCounter
} from '../../engines/digitalEngine/digitalSimulator.js';
import { DigitalSchematic, GeneratedLogicCircuitSVG } from '../../components/CircuitCanvas/DigitalSchematic.js';
import { loadPracticalProgress, recordPracticalVerification } from '../../utilities/practicalProgress.js';

const GROUP_COLORS = [
  'rgba(6, 182, 212, 0.25)',
  'rgba(139, 92, 246, 0.26)',
  'rgba(16, 185, 129, 0.26)',
  'rgba(245, 158, 11, 0.26)',
  'rgba(244, 63, 94, 0.25)',
  'rgba(59, 130, 246, 0.26)'
];

const GROUP_BORDERS = ['#22d3ee', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#60a5fa'];

export function KMapPage() {
  const [numVars, setNumVars] = useState(4);
  const [mode, setMode] = useState('SOP');
  const [cells, setCells] = useState(() => {
    const arr = Array(16).fill(0);
    [0, 1, 2, 5, 8, 9, 10].forEach((m) => { arr[m] = 1; });
    arr[7] = 'X';
    arr[15] = 'X';
    return arr;
  });
  const [activeGroupIdx, setActiveGroupIdx] = useState(null);
  const [showRules, setShowRules] = useState(false);

  // Direct Minterm / Maxterm / Don't-Care inputs
  const [mintermText, setMintermText] = useState('0, 1, 2, 5, 8, 9, 10');
  const [maxtermText, setMaxtermText] = useState('');
  const [dontCareText, setDontCareText] = useState('7, 15');

  // K-Map to Real Digital Circuit Implementation state
  const [circuitBuilt, setCircuitBuilt] = useState(true);
  const [realizationMode, setRealizationMode] = useState('SOP'); // 'SOP' | 'POS' | 'NAND' | 'NOR'
  const [simInputs, setSimInputs] = useState({ A: 1, B: 0, C: 1, D: 0 });

  // 15 Standard Practical Digital Circuits Library state
  const [selectedPracId, setSelectedPracId] = useState('HALF_ADDER');
  const [pracInputs, setPracInputs] = useState({ A: 1, B: 1, Cin: 0, Bin: 0, D0: 1, D1: 0, D2: 1, D3: 0, S: 0, S0: 0, S1: 0, Din: 1, E: 1, A0: 0, A1: 1, A2: 0, A3: 1, B0: 0, B1: 1, B2: 0, B3: 1 });
  const [ffInputs, setFfInputs] = useState({ S: 1, R: 0, J: 1, K: 1, D: 1, T: 1 });
  const [ffQ, setFfQ] = useState(0);
  const [ffStatus, setFfStatus] = useState('Ready — click Pulse CLK');
  const [counterVal, setCounterVal] = useState(0);
  const [progress, setProgress] = useState(() => loadPracticalProgress());

  const layout = useMemo(() => getKMapLayout(numVars), [numVars]);
  const activeCells = useMemo(() => cells.slice(0, 1 << numVars), [cells, numVars]);
  const result = useMemo(() => solveKMap(numVars, activeCells, mode), [numVars, activeCells, mode]);
  const altResult = useMemo(() => solveKMap(numVars, activeCells, mode === 'SOP' ? 'POS' : 'SOP'), [numVars, activeCells, mode]);
  const canonical = useMemo(() => getCanonicalExpressions(numVars, activeCells), [numVars, activeCells]);

  // Built Logic Circuit Netlist & Live Simulation
  const netlist = useMemo(
    () => (circuitBuilt ? buildLogicCircuitFromKMap(numVars, activeCells, realizationMode) : null),
    [circuitBuilt, numVars, activeCells, realizationMode]
  );
  const netlistEval = useMemo(() => (netlist ? evaluateLogicNetlist(netlist, simInputs) : null), [netlist, simInputs]);

  const cycleCell = (mintermIdx) => {
    setCells((prev) => {
      const next = [...prev];
      const cur = next[mintermIdx];
      next[mintermIdx] = cur === 0 ? 1 : cur === 1 ? 'X' : 0;
      return next;
    });
  };

  const applyPreset = (preset) => {
    const arr = Array(16).fill(0);
    if (preset === 'all1') arr.fill(1);
    else if (preset === 'demo4') {
      [0, 1, 2, 5, 8, 9, 10].forEach((m) => { arr[m] = 1; });
      arr[7] = 'X'; arr[15] = 'X';
    } else if (preset === 'checker') {
      [1, 2, 4, 7, 8, 11, 13, 14].forEach((m) => { arr[m] = 1; });
    }
    setCells(arr);
    setActiveGroupIdx(null);
  };

  const applyMinterms = () => {
    const maxIdx = (1 << numVars) - 1;
    const ms = parseIndexList(mintermText, maxIdx);
    const dcs = parseIndexList(dontCareText, maxIdx);
    const arr = Array(16).fill(0);
    ms.forEach((m) => { arr[m] = 1; });
    dcs.forEach((d) => { arr[d] = 'X'; });
    setCells(arr);
    setActiveGroupIdx(null);
  };

  const applyMaxterms = () => {
    const maxIdx = (1 << numVars) - 1;
    const mx = parseIndexList(maxtermText, maxIdx);
    const dcs = parseIndexList(dontCareText, maxIdx);
    const arr = Array(16).fill(1);
    mx.forEach((m) => { arr[m] = 0; });
    dcs.forEach((d) => { arr[d] = 'X'; });
    setCells(arr);
    setActiveGroupIdx(null);
  };

  const handleBuildCircuit = () => {
    setRealizationMode(mode === 'POS' ? 'POS' : 'SOP');
    setCircuitBuilt(true);
    setProgress(recordPracticalVerification('kmap_circuit_builder', 'K-Map to Digital Circuit', { simVerified: true }));
  };

  // Active Practical Library circuit
  const activePrac = PRACTICAL_DIGITAL_LIBRARY.find((p) => p.id === selectedPracId) || PRACTICAL_DIGITAL_LIBRARY[0];
  const pracIsSeq = Boolean(activePrac.seqType);
  const pracEval = useMemo(
    () => (!pracIsSeq ? evaluateCombinational(activePrac.circuitId, pracInputs) : { outputs: {}, internals: {} }),
    [activePrac, pracIsSeq, pracInputs]
  );
  const pracTruthTable = useMemo(() => generateTruthTable(activePrac.circuitId), [activePrac]);

  const currentMintermIdx = useMemo(() => {
    let idx = 0;
    layout.vars.forEach((v) => { idx = (idx << 1) | (simInputs[v] ? 1 : 0); });
    return idx;
  }, [layout.vars, simInputs]);

  return html`
    <div className="space-y-4 page-enter">
      <!-- Top Controls -->
      <div className="lab-card glow-violet p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono" style=${{ color: 'var(--text-secondary)' }}>Variables:</span>
          ${[2, 3, 4].map((v) => html`
            <button
              key=${v}
              onClick=${() => { setNumVars(v); setActiveGroupIdx(null); }}
              className="lab-btn px-3 py-1.5 text-xs font-mono"
              style=${numVars === v
                ? { background: 'rgba(6,182,212,0.2)', borderColor: 'var(--accent-cyan)', color: 'var(--accent-cyan-bright)' }
                : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              ${v}-Variable
            </button>
          `)}

          <span className="text-xs font-mono ml-2" style=${{ color: 'var(--text-secondary)' }}>Form:</span>
          ${['SOP', 'POS'].map((m) => html`
            <button
              key=${m}
              onClick=${() => setMode(m)}
              className="lab-btn px-3 py-1.5 text-xs font-mono"
              style=${mode === m
                ? { background: 'rgba(139,92,246,0.22)', borderColor: 'var(--accent-purple)', color: '#c4b5fd' }
                : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              ${m} (${m === 'SOP' ? 'Group 1s' : 'Group 0s'})
            </button>
          `)}
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <button onClick=${() => setShowRules((r) => !r)} className="lab-btn lab-btn-purple px-2.5 py-1 text-xs">
            ${showRules ? 'Hide K-Map Theory' : '📘 K-Map Rules & Theory'}
          </button>
          <button onClick=${() => applyPreset('demo4')} className="lab-btn lab-btn-secondary px-2.5 py-1 text-xs">Sample Map</button>
          <button onClick=${() => applyPreset('checker')} className="lab-btn lab-btn-ghost px-2.5 py-1 text-xs">XOR Pattern</button>
          <button onClick=${() => applyPreset('clear')} className="lab-btn lab-btn-ghost px-2.5 py-1 text-xs">Clear (All 0)</button>
        </div>
      </div>

      ${showRules && html`
        <div className="lab-card p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg space-y-1" style=${{ background: 'var(--bg-input)' }}>
            <div className="font-mono font-bold text-cyan-400">Minterms, Maxterms, SOP & POS</div>
            <p style=${{ color: 'var(--text-secondary)' }}>
              <strong>Minterms (m_i):</strong> Product terms where F = 1. <strong>Canonical SOP</strong> sums all minterms (Σm).
              <strong>Maxterms (M_i):</strong> Sum terms where F = 0. <strong>Canonical POS</strong> multiplies all maxterms (ΠM).
            </p>
          </div>
          <div className="p-3 rounded-lg space-y-1" style=${{ background: 'var(--bg-input)' }}>
            <div className="font-mono font-bold text-violet-400">Gray-Code & Grouping Rules</div>
            <p style=${{ color: 'var(--text-secondary)' }}>
              Adjacent cells differ by 1 bit (<code>00, 01, 11, 10</code>). Groups must be powers of 2 (1, 2, 4, 8, 16) in rectangles, may wrap around edges, and should be as large as possible.
            </p>
          </div>
          <div className="p-3 rounded-lg space-y-1" style=${{ background: 'var(--bg-input)' }}>
            <div className="font-mono font-bold text-emerald-400">Don't-Care Conditions (X)</div>
            <p style=${{ color: 'var(--text-secondary)' }}>
              Don't-care states (<code>X</code>) represent unused input combinations. Treat <code>X</code> as 1 in SOP (or 0 in POS) only when it enlarges a group, never force a group of only X cells.
            </p>
          </div>
        </div>
      `}

      <!-- Direct Minterm / Maxterm / Don't-Care Entry -->
      <div className="lab-panel p-3 grid grid-cols-1 xl:grid-cols-3 gap-3 text-xs font-mono">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-emerald-400 shrink-0">Σm (1s):</span>
          <input type="text" className="lab-input flex-1 min-w-0 text-xs" placeholder="e.g. 0,1,2,5,8"
                 value=${mintermText} onInput=${(e) => setMintermText(e.target.value)} />
          <button onClick=${applyMinterms} className="lab-btn lab-btn-secondary px-2.5 py-1 text-xs shrink-0">Apply Σm</button>
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-rose-400 shrink-0">ΠM (0s):</span>
          <input type="text" className="lab-input flex-1 min-w-0 text-xs" placeholder="e.g. 3,4,6,7"
                 value=${maxtermText} onInput=${(e) => setMaxtermText(e.target.value)} />
          <button onClick=${applyMaxterms} className="lab-btn lab-btn-secondary px-2.5 py-1 text-xs shrink-0">Apply ΠM</button>
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-amber-400 shrink-0">Don't-Care (X):</span>
          <input type="text" className="lab-input flex-1 min-w-0 text-xs" placeholder="e.g. 7,15"
                 value=${dontCareText} onInput=${(e) => setDontCareText(e.target.value)} />
        </div>
      </div>

      <!-- K-Map Grid & Result Summary -->
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 lab-card glow-cyan p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base" style=${{ color: 'var(--text-primary)' }}>
              Interactive ${numVars}-Variable Karnaugh Map (Gray Code)
            </h3>
            <span className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>Click cell: 0 → 1 → X</span>
          </div>

          <div className="overflow-x-auto flex justify-center py-2">
            <table className="border-collapse font-mono text-sm">
              <thead>
                <tr>
                  <th className="p-2 text-xs" style=${{ color: 'var(--accent-cyan-bright)' }}>
                    ${layout.rowVars} \\ ${layout.colVars}
                  </th>
                  ${layout.colLabels.map((cl) => html`
                    <th key=${cl} className="p-2 text-xs text-center" style=${{ color: '#a78bfa' }}>${cl}</th>
                  `)}
                </tr>
              </thead>
              <tbody>
                ${layout.grid.map((row, rIdx) => html`
                  <tr key=${rIdx}>
                    <th className="p-2 text-xs text-right" style=${{ color: '#a78bfa' }}>${layout.rowLabels[rIdx]}</th>
                    ${row.map((mIdx) => {
                      const val = activeCells[mIdx];
                      const matchingGroups = result.groups
                        .map((g, gi) => ({ g, gi }))
                        .filter(({ g }) => g.cells.includes(mIdx));
                      const highlighted = activeGroupIdx !== null
                        ? matchingGroups.some((x) => x.gi === activeGroupIdx)
                        : matchingGroups.length > 0;
                      const firstG = matchingGroups[0];
                      const bg = activeGroupIdx !== null
                        ? (highlighted ? GROUP_COLORS[activeGroupIdx % GROUP_COLORS.length] : 'var(--bg-input)')
                        : (firstG ? GROUP_COLORS[firstG.gi % GROUP_COLORS.length] : 'var(--bg-input)');
                      const bdr = firstG ? GROUP_BORDERS[firstG.gi % GROUP_BORDERS.length] : 'var(--border-subtle)';
                      return html`
                        <td key=${mIdx} className="p-1">
                          <button
                            onClick=${() => cycleCell(mIdx)}
                            className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl flex flex-col items-center justify-center transition-all relative"
                            style=${{
                              background: bg,
                              border: `2px solid ${highlighted ? bdr : 'var(--border-subtle)'}`,
                              color: val === 1 ? '#34d399' : val === 'X' ? '#fbbf24' : 'var(--text-muted)'
                            }}
                          >
                            <span className="text-lg font-bold">${val}</span>
                            <span className="text-[10px] opacity-70">m${mIdx}</span>
                          </button>
                        </td>
                      `;
                    })}
                  </tr>
                `)}
              </tbody>
            </table>
          </div>

          <!-- Implicant Groups Legend -->
          <div className="space-y-1.5">
            <div className="text-xs font-mono" style=${{ color: 'var(--text-secondary)' }}>
              Auto-Detected Groups (Click to isolate):
            </div>
            <div className="flex flex-wrap gap-2">
              ${result.groups.map((g, gi) => html`
                <button
                  key=${g.pattern}
                  onClick=${() => setActiveGroupIdx(activeGroupIdx === gi ? null : gi)}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono flex items-center gap-1.5"
                  style=${{
                    background: GROUP_COLORS[gi % GROUP_COLORS.length],
                    border: `1.5px solid ${GROUP_BORDERS[gi % GROUP_BORDERS.length]}`,
                    color: 'var(--text-primary)'
                  }}
                >
                  <strong>${g.term}</strong>
                  <span className="opacity-75">[${g.cells.join(',')}]</span>
                  ${g.isEssential && html`<span className="text-[10px] px-1 rounded bg-black/30">EPI</span>`}
                </button>
              `)}
            </div>
          </div>
        </div>

        <!-- Right: Simplified Boolean, SOP vs POS & Build Logic Circuit -->
        <div className="lg:col-span-6 space-y-4">
          <div className="lab-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base" style=${{ color: 'var(--accent-cyan-bright)' }}>
                Minimal ${mode} & Canonical Comparison
              </h3>
              <div className="flex items-center gap-2">
                <span className="lab-badge ${result.verified ? 'badge-l1' : 'badge-danger'}">
                  ${result.verified ? '✓ Truth Table Verified' : '✗ Check Failed'}
                </span>
                <button onClick=${handleBuildCircuit} className="lab-btn lab-btn-primary px-3 py-1.5 text-xs">
                  ⚡ BUILD LOGIC CIRCUIT
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-xl font-mono text-base sm:text-lg font-bold" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-strong)', color: '#34d399' }}>
              Minimal ${mode}: F(${layout.vars.join(', ')}) = ${result.expression}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)' }}>
                <div className="text-cyan-400 font-bold">Minimal ${mode === 'SOP' ? 'POS' : 'SOP'} Form:</div>
                <div style=${{ color: 'var(--text-primary)' }}>${altResult.expression}</div>
              </div>
              <div className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)' }}>
                <div className="text-violet-400 font-bold">Minterm / Maxterm List:</div>
                <div style=${{ color: 'var(--text-secondary)' }}>${canonical.mintermNotation}</div>
                <div style=${{ color: 'var(--text-muted)' }}>${canonical.maxtermNotation}</div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-mono font-semibold" style=${{ color: '#a78bfa' }}>Step-by-Step Simplification:</div>
              ${result.steps.map((s) => html`
                <div key=${s} className="text-xs p-2 rounded-lg" style=${{ background: 'var(--bg-input)', color: 'var(--text-secondary)' }}>
                  ${s}
                </div>
              `)}
            </div>
          </div>
        </div>
      </div>

      <!-- NEW SECTION: K-MAP TO REAL DIGITAL CIRCUIT IMPLEMENTATION -->
      ${circuitBuilt && netlist && html`
        <div className="lab-card p-4 sm:p-5 space-y-4" style=${{ borderColor: 'rgba(139,92,246,0.45)' }}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style=${{ borderColor: 'var(--border-subtle)' }}>
            <div>
              <div className="text-[11px] font-mono text-violet-300">K-MAP TO REAL DIGITAL CIRCUIT IMPLEMENTATION</div>
              <h3 className="font-display font-bold text-lg" style=${{ color: 'var(--text-primary)' }}>
                Generated IEEE Logic Gate Circuit & Real-Time Simulation
              </h3>
            </div>
            <div className="flex flex-wrap gap-1.5 text-xs font-mono">
              ${[
                { id: 'SOP', label: 'AND → OR (SOP)' },
                { id: 'POS', label: 'OR → AND (POS)' },
                { id: 'NAND', label: 'NAND-NAND Universal' },
                { id: 'NOR', label: 'NOR-NOR Universal' }
              ].map((rm) => html`
                <button
                  key=${rm.id}
                  onClick=${() => setRealizationMode(rm.id)}
                  className="lab-btn px-2.5 py-1 text-xs"
                  style=${realizationMode === rm.id
                    ? { background: 'rgba(139,92,246,0.25)', borderColor: '#a78bfa', color: '#e2e8f0' }
                    : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >
                  ${rm.label}
                </button>
              `)}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-8 space-y-3">
              <${GeneratedLogicCircuitSVG}
                netlist=${netlist}
                evalResult=${netlistEval}
                inputValues=${simInputs}
                onToggleInput=${(v) => setSimInputs((prev) => ({ ...prev, [v]: prev[v] ? 0 : 1 }))}
              />
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl" style=${{ background: 'var(--bg-input)' }}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono" style=${{ color: 'var(--text-secondary)' }}>Toggle Inputs:</span>
                  ${layout.vars.map((v) => {
                    const bit = simInputs[v] ? 1 : 0;
                    return html`
                      <button
                        key=${v}
                        onClick=${() => setSimInputs((prev) => ({ ...prev, [v]: bit ^ 1 }))}
                        className="lab-btn px-3 py-1.5 text-xs font-mono"
                        style=${bit
                          ? { background: 'rgba(6,182,212,0.22)', borderColor: '#22d3ee', color: '#22d3ee' }
                          : { background: 'var(--bg-panel)', borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                      >
                        ${v} = ${bit}
                      </button>
                    `;
                  })}
                </div>
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="text-slate-400">Row m${currentMintermIdx}:</span>
                  <span className="px-3 py-1 rounded-full font-bold"
                        style=${netlistEval?.output
                          ? { background: 'rgba(16,185,129,0.2)', border: '1px solid #10b981', color: '#34d399' }
                          : { background: 'rgba(100,116,139,0.2)', border: '1px solid #64748b', color: '#cbd5e1' }}>
                    Output LED F = ${netlistEval?.output ? '1 (ON)' : '0 (OFF)'}
                  </span>
                </div>
              </div>
            </div>

            <!-- Synchronized Truth Table -->
            <div className="lg:col-span-4 max-h-80 overflow-y-auto p-3 rounded-xl" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
              <div className="text-xs font-mono font-bold mb-2 text-cyan-300">
                Live Truth Table (Active Row m${currentMintermIdx} Highlighted)
              </div>
              <table className="w-full text-xs font-mono border-collapse">
                <thead>
                  <tr style=${{ borderBottom: '1px solid var(--border-strong)', color: 'var(--text-muted)' }}>
                    <th className="py-1">m</th>
                    ${layout.vars.map((v) => html`<th key=${v} className="py-1">${v}</th>`)}
                    <th className="py-1">K-Map</th>
                    <th className="py-1">Gate F</th>
                  </tr>
                </thead>
                <tbody>
                  ${result.truthTable.map((row) => {
                    const activeRow = row.minterm === currentMintermIdx;
                    return html`
                      <tr key=${row.minterm}
                          style=${activeRow
                            ? { background: 'rgba(6,182,212,0.22)', color: '#22d3ee', fontWeight: 'bold' }
                            : { borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                        <td className="py-1 text-center">${row.minterm}</td>
                        ${row.bits.map((b, i) => html`<td key=${i} className="py-1 text-center">${b}</td>`)}
                        <td className="py-1 text-center">${row.expected}</td>
                        <td className="py-1 text-center text-emerald-400">${activeRow ? netlistEval?.output : row.evaluated}</td>
                      </tr>
                    `;
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `}

      <!-- NEW SECTION: 15 STANDARD PRACTICAL DIGITAL ELECTRONICS CIRCUITS LIBRARY -->
      <div className="lab-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style=${{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <div className="text-[11px] font-mono text-emerald-400">VERIFIED DIGITAL PRACTICALS (15 STANDARD CIRCUITS)</div>
            <h3 className="font-display font-bold text-lg" style=${{ color: 'var(--text-primary)' }}>
              Standard Practical Digital Circuit Library
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">Select any practical to simulate gates, flip-flops & counters</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          ${PRACTICAL_DIGITAL_LIBRARY.map((item) => html`
            <button
              key=${item.id}
              onClick=${() => setSelectedPracId(item.id)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono transition-all"
              style=${selectedPracId === item.id
                ? { background: 'rgba(16,185,129,0.2)', border: '1px solid #10b981', color: '#34d399' }
                : { background: 'var(--bg-input)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              ${item.num}. ${item.name}
            </button>
          `)}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="p-3.5 rounded-xl space-y-2" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display font-bold text-base" style=${{ color: 'var(--text-primary)' }}>
                  #${activePrac.num}: ${activePrac.name}
                </h4>
                ${progress.completedTasks[`dig_${activePrac.id}`]?.completed && html`<span className="lab-badge badge-l1">✓ Practiced</span>`}
              </div>
              <div className="text-xs font-mono text-cyan-300">${activePrac.formula}</div>
              <div className="text-[11px] font-mono text-amber-300">IC / Gate Ref: ${activePrac.ic}</div>
              <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>${activePrac.explanation}</p>
              <div className="p-2.5 rounded-lg text-xs" style=${{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.35)' }}>
                <strong className="text-violet-300">Practice Activity:</strong> <span style=${{ color: 'var(--text-primary)' }}>${activePrac.practice}</span>
              </div>
              <button
                onClick=${() => setProgress(recordPracticalVerification(`dig_${activePrac.id}`, activePrac.name, { simVerified: true, calcVerified: true }, { type: 'digital_practical', score: 1, maxScore: 1, passed: true, detail: `Verified ${activePrac.name}` }))}
                className="lab-btn lab-btn-secondary w-full text-xs"
              >
                ✓ Mark Activity Verified
              </button>
            </div>

            <!-- Interactive Controls for Selected Practical -->
            <div className="p-3.5 rounded-xl space-y-2" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
              <div className="text-xs font-mono font-bold text-cyan-400">Interactive Input Controls</div>
              ${!pracIsSeq
                ? html`
                  <div className="flex flex-wrap gap-1.5">
                    ${Object.keys(pracTruthTable.rows[0]?.inputs || {}).filter((k) => k !== 'Cond').concat(activePrac.id === 'COMPARATOR_4BIT' ? ['A3', 'A2', 'A1', 'A0', 'B3', 'B2', 'B1', 'B0'] : activePrac.id === 'MUX_4_1' ? ['D0', 'D1', 'D2', 'D3'] : []).filter((v, i, a) => a.indexOf(v) === i).map((k) => {
                      const val = pracInputs[k] ? 1 : 0;
                      return html`
                        <button
                          key=${k}
                          onClick=${() => setPracInputs((p) => ({ ...p, [k]: val ^ 1 }))}
                          className="lab-btn px-2.5 py-1 text-xs font-mono"
                          style=${val
                            ? { background: 'rgba(6,182,212,0.2)', borderColor: '#22d3ee', color: '#22d3ee' }
                            : { background: 'var(--bg-panel)', borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                        >
                          ${k}=${val}
                        </button>
                      `;
                    })}
                  </div>
                  <div className="text-xs font-mono text-emerald-400 pt-1">
                    Outputs: ${Object.entries(pracEval.outputs).map(([k, v]) => `${k}=${v}`).join(' • ')}
                  </div>
                `
                : activePrac.seqType === 'COUNTER'
                  ? html`
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                      <button onClick=${() => setCounterVal((c) => stepCounter(c, { direction: 'up', mod: 16 }))} className="lab-btn lab-btn-primary px-3 py-1.5 text-xs">⏱ Pulse CLK (+1)</button>
                      <button onClick=${() => setCounterVal(0)} className="lab-btn lab-btn-ghost px-3 py-1.5 text-xs">Reset (0000)</button>
                      <span className="text-cyan-300 font-bold">Count = ${counterVal} (${counterVal.toString(2).padStart(4, '0')}₂)</span>
                    </div>
                  `
                  : html`
                    <div className="space-y-2 text-xs font-mono">
                      <div className="flex flex-wrap gap-2">
                        ${(activePrac.seqType === 'SR' ? ['S', 'R'] : activePrac.seqType === 'JK' ? ['J', 'K'] : [activePrac.seqType]).map((k) => html`
                          <button
                            key=${k}
                            onClick=${() => setFfInputs((p) => ({ ...p, [k]: p[k] ^ 1 }))}
                            className="lab-btn lab-btn-secondary px-3 py-1 text-xs"
                          >
                            ${k} = ${ffInputs[k]}
                          </button>
                        `)}
                        <button
                          onClick=${() => {
                            const r = stepFlipFlop(activePrac.seqType, ffInputs, ffQ);
                            setFfQ(r.Q);
                            setFfStatus(r.status);
                          }}
                          className="lab-btn lab-btn-primary px-3 py-1 text-xs"
                        >
                          ⏱ Pulse CLK (↑)
                        </button>
                      </div>
                      <div className="text-emerald-400">Q = ${ffQ}, Q' = ${ffQ ^ 1} — ${ffStatus}</div>
                    </div>
                  `}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <${DigitalSchematic}
              circuitId=${activePrac.circuitId}
              inputs=${pracInputs}
              outputs=${pracEval.outputs}
              internals=${pracEval.internals}
              seqState=${{
                Q: ffQ,
                bits: counterVal.toString(2).padStart(4, '0').split('').map(Number)
              }}
              onToggleInput=${(name) => setPracInputs((p) => ({ ...p, [name]: p[name] ? 0 : 1 }))}
            />

            ${pracTruthTable.rows.length > 0 && html`
              <div className="p-3 rounded-xl overflow-x-auto max-h-56 overflow-y-auto" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                <table className="w-full text-xs font-mono border-collapse">
                  <thead>
                    <tr style=${{ borderBottom: '1px solid var(--border-strong)', color: 'var(--text-secondary)' }}>
                      ${pracTruthTable.headers.map((h) => html`<th key=${h} className="py-1 px-2 text-center">${h}</th>`)}
                    </tr>
                  </thead>
                  <tbody>
                    ${pracTruthTable.rows.map((r, ri) => html`
                      <tr key=${ri} style=${{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                        ${Object.values(r.inputs).map((v, i) => html`<td key=${'i' + i} className="py-1 px-2 text-center">${v}</td>`)}
                        ${Object.values(r.outputs).map((v, i) => html`<td key=${'o' + i} className="py-1 px-2 text-center text-emerald-400 font-bold">${v}</td>`)}
                      </tr>
                    `)}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </div>
      </div>

      <!-- Truth Table Validation -->
      <div className="lab-card p-4 overflow-x-auto">
        <h4 className="font-display font-semibold text-sm mb-2" style=${{ color: 'var(--text-primary)' }}>
          Complete Truth Table Validation (${result.truthTable.length} Rows)
        </h4>
        <table className="w-full text-xs font-mono border-collapse">
          <thead>
            <tr style=${{ borderBottom: '1px solid var(--border-strong)', color: 'var(--text-secondary)' }}>
              <th className="py-1.5 px-2">m</th>
              ${layout.vars.map((v) => html`<th key=${v} className="py-1.5 px-2">${v}</th>`)}
              <th className="py-1.5 px-2">Expected K-Map</th>
              <th className="py-1.5 px-2">Simplified F</th>
              <th className="py-1.5 px-2">Match</th>
            </tr>
          </thead>
          <tbody>
            ${result.truthTable.map((row) => html`
              <tr key=${row.minterm} style=${{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                <td className="py-1 px-2 text-center">${row.minterm}</td>
                ${row.bits.map((b, i) => html`<td key=${i} className="py-1 px-2 text-center">${b}</td>`)}
                <td className="py-1 px-2 text-center font-bold">${row.expected}</td>
                <td className="py-1 px-2 text-center text-cyan-400 font-bold">${row.evaluated}</td>
                <td className="py-1 px-2 text-center ${row.match ? 'text-emerald-400' : 'text-rose-400'}">${row.match ? '✓' : '✗'}</td>
              </tr>
            `)}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
