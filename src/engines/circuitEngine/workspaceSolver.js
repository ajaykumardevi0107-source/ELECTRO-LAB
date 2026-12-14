import { solveLinearMNA } from './circuitSolver.js';

export const BREADBOARD_COLS = 30;
export const TOP_ROWS = ['a', 'b', 'c', 'd', 'e'];
export const BOT_ROWS = ['f', 'g', 'h', 'i', 'j'];

/**
 * Maps a breadboard holeId to its internal metallic bus identifier.
 * Holes sharing a bus identifier are electrically shorted inside the breadboard.
 */
export function getBreadboardBusId(holeId) {
  if (!holeId || typeof holeId !== 'string' || !holeId.startsWith('bb:')) return null;
  const [, row, col] = holeId.split(':');
  if (row === 'top_pos') return 'bus:top_pos';
  if (row === 'top_neg') return 'bus:top_neg';
  if (row === 'bot_pos') return 'bus:bot_pos';
  if (row === 'bot_neg') return 'bus:bot_neg';
  if (TOP_ROWS.includes(row)) return `bus:col_${col}_top`;
  if (BOT_ROWS.includes(row)) return `bus:col_${col}_bot`;
  return null;
}

class UnionFind {
  constructor() {
    this.parent = new Map();
  }
  find(x) {
    if (!this.parent.has(x)) this.parent.set(x, x);
    let r = x;
    while (this.parent.get(r) !== r) r = this.parent.get(r);
    let cur = x;
    while (cur !== r) {
      const nxt = this.parent.get(cur);
      this.parent.set(cur, r);
      cur = nxt;
    }
    return r;
  }
  union(a, b) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(rb, ra);
  }
}

export const WORKSPACE_COMPONENT_CATALOG = [
  { type: 'dc_supply', label: 'DC Power Supply', category: 'Power', icon: '⚡', pins: ['pos', 'neg'], defaults: { voltage: 9, powerOn: true } },
  { type: 'resistor', label: 'Resistor', category: 'Passive', icon: '⏛', pins: ['p1', 'p2'], defaults: { resistance: 470 } },
  { type: 'led', label: 'LED', category: 'Output', icon: '💡', pins: ['anode', 'cathode'], defaults: { color: 'Red', vf: 2.0 } },
  { type: 'switch', label: 'SPST Switch', category: 'Control', icon: '⏻', pins: ['p1', 'p2'], defaults: { closed: true } },
  { type: 'push_button', label: 'Push Button', category: 'Control', icon: '⏺', pins: ['p1', 'p2'], defaults: { pressed: false } },
  { type: 'capacitor', label: 'Capacitor', category: 'Passive', icon: '⊢⊣', pins: ['pos', 'neg'], defaults: { capacitanceUf: 100 } },
  { type: 'inductor', label: 'Inductor', category: 'Passive', icon: '➿', pins: ['p1', 'p2'], defaults: { inductanceMh: 10 } },
  { type: 'diode', label: 'PN Diode (1N4007)', category: 'Semiconductor', icon: '▷|', pins: ['anode', 'cathode'], defaults: { vf: 0.7 } },
  { type: 'transistor', label: 'NPN Transistor (2N3904)', category: 'Semiconductor', icon: 'T', pins: ['B', 'C', 'E'], defaults: { beta: 100 } },
  { type: 'logic_gate', label: 'Logic Gate (74xx)', category: 'Digital IC', icon: '⊞', pins: ['A', 'B', 'Y', 'VCC', 'GND'], defaults: { gateType: 'AND' } },
  { type: 'ic_555', label: 'NE555 Timer IC', category: 'IC', icon: '▦', pins: ['GND', 'TRIG', 'OUT', 'RESET', 'THRES', 'DISCH', 'VCC'], defaults: { freqHz: 2.5 } },
  { type: 'multimeter', label: 'Digital Multimeter', category: 'Instrument', icon: '📟', pins: ['red', 'black'], defaults: { mode: 'V' } },
  { type: 'voltmeter', label: 'Voltmeter', category: 'Instrument', icon: 'Ⓥ', pins: ['pos', 'neg'], defaults: {} },
  { type: 'ammeter', label: 'Ammeter', category: 'Instrument', icon: 'Ⓐ', pins: ['in', 'out'], defaults: {} },
  { type: 'oscilloscope', label: 'Oscilloscope', category: 'Instrument', icon: '〰', pins: ['ch1', 'gnd'], defaults: {} }
];

/**
 * Full netlist + iterative MNA + semiconductor/digital solver for ElectroLab Virtual Lab.
 */
export function solveWorkspaceCircuit({ components = [], wires = [], simRunning = true, simTime = 0 } = {}) {
  if (!simRunning) {
    return {
      ok: true,
      active: false,
      errors: [],
      warnings: ['Simulation stopped. Press Start Simulation to energize and measure the circuit.'],
      nodeVoltages: {},
      componentResults: {},
      instruments: {},
      oscilloscopeWaveform: { t: [0, 1], ch1: [0, 0], label: 'Stopped (0 V)' },
      wireActiveMap: {},
      summary: { totalCurrent: 0, supplyVoltage: 0, ledOnCount: 0, shortCircuit: false }
    };
  }

  const uf = new UnionFind();
  const pinTerm = (compId, pinName) => `${compId}:${pinName}`;

  // 1. Register all component pins & snap-to-breadboard buses
  for (const c of components) {
    const def = WORKSPACE_COMPONENT_CATALOG.find((d) => d.type === c.type);
    const pins = def ? def.pins : [];
    for (const pName of pins) {
      const tId = pinTerm(c.id, pName);
      uf.find(tId);
      const holeId = c.pinHoles?.[pName];
      if (holeId) {
        const bus = getBreadboardBusId(holeId);
        if (bus) uf.union(tId, bus);
        else uf.union(tId, holeId);
      }
    }
  }

  // 2. Union user wires
  for (const w of wires) {
    if (!w.from || !w.to) continue;
    const fromKey = getBreadboardBusId(w.from) || w.from;
    const toKey = getBreadboardBusId(w.to) || w.to;
    uf.union(fromKey, toKey);
  }

  // 3. Zero-resistance short check (closed switches/buttons without series resistor across supply)
  const ufHard = new UnionFind();
  for (const [k] of uf.parent) ufHard.find(k);
  for (const [k] of uf.parent) ufHard.union(k, uf.find(k));
  for (const c of components) {
    if (c.type === 'switch' && c.props?.closed) {
      ufHard.union(pinTerm(c.id, 'p1'), pinTerm(c.id, 'p2'));
    }
    if (c.type === 'push_button' && c.props?.pressed) {
      ufHard.union(pinTerm(c.id, 'p1'), pinTerm(c.id, 'p2'));
    }
    if (c.type === 'ammeter') {
      ufHard.union(pinTerm(c.id, 'in'), pinTerm(c.id, 'out'));
    }
    if (c.type === 'inductor') {
      ufHard.union(pinTerm(c.id, 'p1'), pinTerm(c.id, 'p2'));
    }
  }

  const supplies = components.filter((c) => c.type === 'dc_supply');
  const activeSupply = supplies.find((s) => s.props?.powerOn !== false) || supplies[0] || null;
  const errors = [];
  const warnings = [];

  if (!activeSupply) {
    return {
      ok: true,
      active: true,
      errors: [],
      warnings: ['Add a DC Power Supply to energize your circuit.'],
      nodeVoltages: {},
      componentResults: {},
      instruments: {},
      oscilloscopeWaveform: { t: [0, 1], ch1: [0, 0], label: 'No Supply' },
      wireActiveMap: {},
      summary: { totalCurrent: 0, supplyVoltage: 0, ledOnCount: 0, shortCircuit: false }
    };
  }

  const vsVal = activeSupply.props?.powerOn === false ? 0 : Number(activeSupply.props?.voltage ?? 9);

  // Check direct short across active supply
  for (const sup of supplies) {
    const nPos = ufHard.find(pinTerm(sup.id, 'pos'));
    const nNeg = ufHard.find(pinTerm(sup.id, 'neg'));
    if (nPos === nNeg) {
      errors.push('SHORT CIRCUIT DETECTED: DC Power Supply (+) is directly shorted to (−) with zero resistance!');
    }
  }

  if (errors.length > 0) {
    return {
      ok: false,
      active: true,
      errors,
      warnings,
      nodeVoltages: {},
      componentResults: {},
      instruments: {},
      oscilloscopeWaveform: { t: [0, 1], ch1: [0, 0], label: 'SHORT CIRCUIT FAULT' },
      wireActiveMap: {},
      summary: { totalCurrent: 0, supplyVoltage: vsVal, ledOnCount: 0, shortCircuit: true }
    };
  }

  // 4. Assign integer MNA node IDs (0 = primary supply neg)
  const gndRoot = uf.find(pinTerm(activeSupply.id, 'neg'));
  const rootToNode = new Map([[gndRoot, 0]]);
  let nextNode = 1;
  const getNode = (termKey) => {
    const r = uf.find(getBreadboardBusId(termKey) || termKey);
    if (!rootToNode.has(r)) rootToNode.set(r, nextNode++);
    return rootToNode.get(r);
  };

  // Ensure all component terminals get node numbers
  for (const c of components) {
    const def = WORKSPACE_COMPONENT_CATALOG.find((d) => d.type === c.type);
    for (const pName of (def?.pins || [])) getNode(pinTerm(c.id, pName));
  }
  for (const w of wires) {
    if (w.from) getNode(w.from);
    if (w.to) getNode(w.to);
  }

  const numNodes = nextNode - 1;

  // Iterative nonlinear MNA solve (handles LEDs, Diodes, Switches, Ammeters, Resistors, Caps, Inductors, BJTs)
  const diodeStates = new Map(); // compId -> boolean conducting
  for (const c of components) {
    if (c.type === 'led' || c.type === 'diode') diodeStates.set(c.id, vsVal > 0);
  }

  let finalMna = null;
  for (let iter = 0; iter < 12; iter++) {
    const voltageSources = [];
    const resistors = [];
    const currentSources = [];

    for (const sup of supplies) {
      const pNode = getNode(pinTerm(sup.id, 'pos'));
      const nNode = getNode(pinTerm(sup.id, 'neg'));
      const v = sup.props?.powerOn === false ? 0 : Number(sup.props?.voltage ?? 9);
      if (pNode !== nNode) {
        voltageSources.push({ name: `Vs_${sup.id}`, p: pNode, n: nNode, value: v });
      }
    }

    for (const c of components) {
      if (c.type === 'resistor') {
        const n1 = getNode(pinTerm(c.id, 'p1'));
        const n2 = getNode(pinTerm(c.id, 'p2'));
        const r = Number(c.props?.resistance ?? 470);
        if (r <= 0) {
          errors.push(`Zero/invalid resistance (0 Ω) on resistor ${c.label || c.id}.`);
        } else if (n1 !== n2) {
          resistors.push({ name: `R_${c.id}`, n1, n2, value: r });
        }
      } else if (c.type === 'switch') {
        const n1 = getNode(pinTerm(c.id, 'p1'));
        const n2 = getNode(pinTerm(c.id, 'p2'));
        if (n1 !== n2) {
          resistors.push({ name: `SW_${c.id}`, n1, n2, value: c.props?.closed ? 0.05 : 1e9 });
        }
      } else if (c.type === 'push_button') {
        const n1 = getNode(pinTerm(c.id, 'p1'));
        const n2 = getNode(pinTerm(c.id, 'p2'));
        if (n1 !== n2) {
          resistors.push({ name: `PB_${c.id}`, n1, n2, value: c.props?.pressed ? 0.05 : 1e9 });
        }
      } else if (c.type === 'ammeter') {
        const n1 = getNode(pinTerm(c.id, 'in'));
        const n2 = getNode(pinTerm(c.id, 'out'));
        if (n1 !== n2) {
          resistors.push({ name: `AMM_${c.id}`, n1, n2, value: 0.05 });
        }
      } else if (c.type === 'inductor') {
        const n1 = getNode(pinTerm(c.id, 'p1'));
        const n2 = getNode(pinTerm(c.id, 'p2'));
        if (n1 !== n2) {
          resistors.push({ name: `L_${c.id}`, n1, n2, value: 0.5 });
        }
      } else if (c.type === 'capacitor') {
        const n1 = getNode(pinTerm(c.id, 'pos'));
        const n2 = getNode(pinTerm(c.id, 'neg'));
        if (n1 !== n2) {
          resistors.push({ name: `C_${c.id}`, n1, n2, value: 1e7 });
        }
      } else if (c.type === 'led' || c.type === 'diode') {
        const nA = getNode(pinTerm(c.id, 'anode'));
        const nK = getNode(pinTerm(c.id, 'cathode'));
        const vf = Number(c.props?.vf ?? (c.type === 'led' ? 2.0 : 0.7));
        const rd = c.type === 'led' ? 8 : 5;
        if (nA !== nK) {
          if (diodeStates.get(c.id)) {
            resistors.push({ name: `D_${c.id}`, n1: nA, n2: nK, value: rd });
            // Norton equivalent for Vf offset: I = Vf / rd from nK -> nA (Wait: in MNA stamp current p->n subtracts p, adds n; we want current leaving nA, entering nK? No, V_A - V_K = Vf + I*rd => I_A->K = (V_A - V_K - Vf)/rd = (V_A-V_K)/rd - Vf/rd. So current source enters nA and leaves nK => p=nK, n=nA with value Vf/rd!)
            currentSources.push({ name: `DVf_${c.id}`, p: nK, n: nA, value: vf / rd });
          } else {
            resistors.push({ name: `D_${c.id}`, n1: nA, n2: nK, value: 1e9 });
          }
        }
      } else if (c.type === 'transistor') {
        const nB = getNode(pinTerm(c.id, 'B'));
        const nC = getNode(pinTerm(c.id, 'C'));
        const nE = getNode(pinTerm(c.id, 'E'));
        // Base-emitter diode model + active collector current on second pass
        if (nB !== nE) {
          resistors.push({ name: `Qbe_${c.id}`, n1: nB, n2: nE, value: 100 });
          currentSources.push({ name: `QbeVf_${c.id}`, p: nE, n: nB, value: 0.7 / 100 });
        }
        if (nC !== nE) {
          const prevV = finalMna?.nodeVoltages;
          let rce = 1e8;
          if (prevV && (prevV[nB] - prevV[nE]) > 0.65) {
            const ib = Math.max(0, (prevV[nB] - prevV[nE] - 0.7) / 100);
            const beta = Number(c.props?.beta ?? 100);
            const vce = Math.max(0.2, prevV[nC] - prevV[nE]);
            const ic = Math.min(vce / 5, beta * ib);
            rce = ic > 1e-4 ? Math.max(5, vce / ic) : 1e8;
          }
          resistors.push({ name: `Qce_${c.id}`, n1: nC, n2: nE, value: rce });
        }
      } else if (c.type === 'voltmeter' || c.type === 'multimeter' || c.type === 'oscilloscope') {
        const p1 = c.type === 'oscilloscope' ? 'ch1' : c.type === 'multimeter' ? 'red' : 'pos';
        const p2 = c.type === 'oscilloscope' ? 'gnd' : c.type === 'multimeter' ? 'black' : 'neg';
        const n1 = getNode(pinTerm(c.id, p1));
        const n2 = getNode(pinTerm(c.id, p2));
        if (n1 !== n2) resistors.push({ name: `M_${c.id}`, n1, n2, value: 1e7 });
      }
    }

    // Add tiny 100 MΩ bleed resistor to GND on all non-zero nodes so floating subgraphs don't cause singular MNA
    for (let node = 1; node <= numNodes; node++) {
      resistors.push({ name: `__bleed_${node}`, n1: node, n2: 0, value: 1e8 });
    }

    if (errors.length > 0) break;

    const mna = solveLinearMNA({ numNodes, voltageSources, resistors, currentSources });
    if (!mna.ok) {
      errors.push(...mna.errors);
      break;
    }
    finalMna = mna;

    // Update diode conduction states for next iteration
    let changed = false;
    for (const c of components) {
      if (c.type === 'led' || c.type === 'diode') {
        const nA = getNode(pinTerm(c.id, 'anode'));
        const nK = getNode(pinTerm(c.id, 'cathode'));
        const vA = mna.nodeVoltages[nA] || 0;
        const vK = mna.nodeVoltages[nK] || 0;
        const vf = Number(c.props?.vf ?? (c.type === 'led' ? 2.0 : 0.7));
        const prev = Boolean(diodeStates.get(c.id));
        const shouldConduct = (vA - vK) > vf - 0.02;
        if (shouldConduct !== prev) {
          diodeStates.set(c.id, shouldConduct);
          changed = true;
        }
      }
    }
    if (!changed && iter >= 1) break;
  }

  if (errors.length > 0 || !finalMna) {
    return {
      ok: false,
      active: true,
      errors: errors.length ? errors : ['Unable to solve circuit netlist. Check for shorted voltage loops or unconnected components.'],
      warnings,
      nodeVoltages: {},
      componentResults: {},
      instruments: {},
      oscilloscopeWaveform: { t: [0, 1], ch1: [0, 0], label: 'Solver Error' },
      wireActiveMap: {},
      summary: { totalCurrent: 0, supplyVoltage: vsVal, ledOnCount: 0, shortCircuit: false }
    };
  }

  // 5. Extract component results, logic gates, 555 timer, and instruments
  const nv = finalMna.nodeVoltages;
  const componentResults = {};
  const instruments = {};
  let ledOnCount = 0;
  let totalSupplyCurrent = Math.abs(finalMna.sourceCurrents[`Vs_${activeSupply.id}`] || 0);

  for (const c of components) {
    if (c.type === 'resistor') {
      const br = finalMna.branchCurrents[`R_${c.id}`];
      componentResults[c.id] = {
        voltage: br ? Math.abs(br.voltageDrop) : 0,
        current: br ? Math.abs(br.current) : 0,
        power: br ? br.power : 0
      };
    } else if (c.type === 'led' || c.type === 'diode') {
      const nA = getNode(pinTerm(c.id, 'anode'));
      const nK = getNode(pinTerm(c.id, 'cathode'));
      const vA = nv[nA] || 0;
      const vK = nv[nK] || 0;
      const vDrop = vA - vK;
      const vf = Number(c.props?.vf ?? (c.type === 'led' ? 2.0 : 0.7));
      const rd = c.type === 'led' ? 8 : 5;
      const conducting = Boolean(diodeStates.get(c.id)) && vDrop > vf - 0.05;
      const current = conducting ? Math.max(0, (vDrop - vf) / rd) : 0;
      const on = c.type === 'led' && current > 5e-5;
      const glow = on ? Math.min(1, Math.max(0.1, current / 0.02)) : 0;
      if (on) ledOnCount += 1;

      if (c.type === 'led' && vDrop < -0.5) {
        warnings.push(`Reverse Polarity on ${c.label || 'LED'}: Cathode is at higher potential than Anode (V_AK = ${vDrop.toFixed(2)} V). LED is OFF.`);
      }
      if (c.type === 'led' && current > 0.030) {
        warnings.push(`Overcurrent warning on ${c.label || 'LED'}: I = ${(current * 1000).toFixed(1)} mA (> 30 mA max). Add or increase series limiting resistor!`);
      }

      componentResults[c.id] = {
        on,
        glow,
        conducting,
        reversed: vDrop < -0.5,
        overcurrent: current > 0.030,
        voltage: vDrop,
        current,
        power: current * Math.max(0, vDrop)
      };
    } else if (c.type === 'switch' || c.type === 'push_button') {
      const br = finalMna.branchCurrents[`${c.type === 'switch' ? 'SW' : 'PB'}_${c.id}`];
      const closed = c.type === 'switch' ? Boolean(c.props?.closed) : Boolean(c.props?.pressed);
      componentResults[c.id] = {
        closed,
        current: closed && br ? Math.abs(br.current) : 0
      };
    } else if (c.type === 'transistor') {
      const nB = getNode(pinTerm(c.id, 'B'));
      const nC = getNode(pinTerm(c.id, 'C'));
      const nE = getNode(pinTerm(c.id, 'E'));
      const vbe = (nv[nB] || 0) - (nv[nE] || 0);
      const vce = (nv[nC] || 0) - (nv[nE] || 0);
      const brCe = finalMna.branchCurrents[`Qce_${c.id}`];
      const ic = brCe ? Math.max(0, brCe.current) : 0;
      const active = vbe > 0.65 && ic > 1e-5;
      componentResults[c.id] = { active, vbe, vce, ic, region: !active ? 'CUTOFF' : vce < 0.4 ? 'SATURATION' : 'ACTIVE' };
    } else if (c.type === 'logic_gate') {
      const vA = nv[getNode(pinTerm(c.id, 'A'))] || 0;
      const vB = nv[getNode(pinTerm(c.id, 'B'))] || 0;
      const vcc = nv[getNode(pinTerm(c.id, 'VCC'))] || 0;
      const powered = vcc >= 3.0 || vsVal >= 3.0;
      const a = vA >= 2.0 ? 1 : 0;
      const b = vB >= 2.0 ? 1 : 0;
      const gType = c.props?.gateType || 'AND';
      let y = 0;
      if (powered) {
        if (gType === 'AND') y = a & b;
        else if (gType === 'OR') y = a | b;
        else if (gType === 'NOT') y = a ^ 1;
        else if (gType === 'NAND') y = (a & b) ^ 1;
        else if (gType === 'NOR') y = (a | b) ^ 1;
        else if (gType === 'XOR') y = a ^ b;
      }
      componentResults[c.id] = { a, b, y, powered, vOut: y ? 5.0 : 0.0 };
    } else if (c.type === 'ic_555') {
      const vcc = nv[getNode(pinTerm(c.id, 'VCC'))] || 0;
      const vGnd = nv[getNode(pinTerm(c.id, 'GND'))] || 0;
      const powered = (vcc - vGnd) >= 4.0;
      const freq = Number(c.props?.freqHz || 2.5);
      const phase = (simTime * freq) % 1;
      const outHigh = powered && phase < 0.6;
      componentResults[c.id] = { powered, freq, outHigh, vOut: outHigh ? (vcc - 0.8) : 0.2 };
    } else if (c.type === 'voltmeter') {
      const vp = nv[getNode(pinTerm(c.id, 'pos'))] || 0;
      const vn = nv[getNode(pinTerm(c.id, 'neg'))] || 0;
      const v = vp - vn;
      instruments[c.id] = { type: 'voltmeter', value: v, display: `${v.toFixed(3)} V` };
    } else if (c.type === 'ammeter') {
      const br = finalMna.branchCurrents[`AMM_${c.id}`];
      const cur = br ? br.current : 0;
      instruments[c.id] = { type: 'ammeter', value: cur, display: `${(cur * 1000).toFixed(2)} mA` };
    } else if (c.type === 'multimeter') {
      const vr = nv[getNode(pinTerm(c.id, 'red'))] || 0;
      const vb = nv[getNode(pinTerm(c.id, 'black'))] || 0;
      const mode = c.props?.mode || 'V';
      let display = `${(vr - vb).toFixed(3)} V`;
      if (mode === 'mA') display = `${(totalSupplyCurrent * 1000).toFixed(2)} mA`;
      if (mode === 'OHM') {
        const resList = components.filter((x) => x.type === 'resistor').map((x) => Number(x.props?.resistance || 0));
        const rSum = resList.reduce((a, b) => a + b, 0);
        display = resList.length ? `${rSum.toFixed(1)} Ω` : 'OL (Open)';
      }
      instruments[c.id] = { type: 'multimeter', mode, value: vr - vb, display };
    }
  }

  // 6. Oscilloscope waveform generation from probed or primary circuit node
  const scopeComp = components.find((c) => c.type === 'oscilloscope');
  const timerComp = components.find((c) => c.type === 'ic_555');
  const capComp = components.find((c) => c.type === 'capacitor');
  const resComp = components.find((c) => c.type === 'resistor');

  let oscWaveform;
  const N = 140;
  if (timerComp && componentResults[timerComp.id]?.powered) {
    const f = componentResults[timerComp.id].freq;
    const tArr = [], ch1 = [];
    for (let i = 0; i < N; i++) {
      const t = simTime + (i / (N - 1)) * (2 / f);
      tArr.push(t);
      ch1.push(((t * f) % 1) < 0.6 ? componentResults[timerComp.id].vOut || vsVal - 0.8 : 0.2);
    }
    oscWaveform = { t: tArr, ch1, label: `NE555 Output (${f} Hz Square)` };
  } else if (capComp && resComp && vsVal > 0) {
    const tau = Math.max(0.001, Number(resComp.props?.resistance || 1000) * Number(capComp.props?.capacitanceUf || 100) * 1e-6);
    const tArr = [], ch1 = [];
    for (let i = 0; i < N; i++) {
      const t = (i / (N - 1)) * 5 * tau;
      tArr.push(t);
      ch1.push(vsVal * (1 - Math.exp(-t / tau)));
    }
    oscWaveform = { t: tArr, ch1, label: `RC Transient (τ = ${(tau * 1000).toFixed(1)} ms)` };
  } else {
    const probedV = scopeComp
      ? ((nv[getNode(pinTerm(scopeComp.id, 'ch1'))] || 0) - (nv[getNode(pinTerm(scopeComp.id, 'gnd'))] || 0))
      : vsVal;
    const tArr = [], ch1 = [];
    for (let i = 0; i < N; i++) {
      tArr.push(i / N);
      ch1.push(probedV);
    }
    oscWaveform = { t: tArr, ch1, label: `DC Probe (${probedV.toFixed(2)} V)` };
  }

  // Wire active map (for current-flow / energized wire highlighting)
  const wireActiveMap = {};
  for (const w of wires) {
    const n = getNode(w.from);
    wireActiveMap[w.id] = (nv[n] || 0) > 0.1 && totalSupplyCurrent > 1e-5;
  }

  return {
    ok: errors.length === 0,
    active: true,
    errors,
    warnings,
    nodeVoltages: nv,
    componentResults,
    instruments,
    oscilloscopeWaveform: oscWaveform,
    wireActiveMap,
    summary: {
      totalCurrent: totalSupplyCurrent,
      supplyVoltage: vsVal,
      ledOnCount,
      shortCircuit: false
    }
  };
}
