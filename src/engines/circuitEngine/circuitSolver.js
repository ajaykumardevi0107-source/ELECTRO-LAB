export const DIODE_MODELS = {
  ideal: { id: 'ideal', name: 'Ideal Diode Model', vf: 0, rd: 0, is: 0, n: 1, description: 'Ideal switch: Vf = 0 V when forward-biased, open circuit in reverse' },
  silicon: { id: 'silicon', name: 'Silicon Constant-Drop (1N4007 / 1N4148)', vf: 0.7, rd: 5, is: 2.5e-9, n: 1.75, description: 'Practical Si junction (Vf ≈ 0.7 V, Rd ≈ 5 Ω)' },
  germanium: { id: 'germanium', name: 'Germanium (1N34A)', vf: 0.3, rd: 8, is: 1e-6, n: 1.3, description: 'Low-barrier Ge junction (Vf ≈ 0.3 V, Rd ≈ 8 Ω)' },
  schottky: { id: 'schottky', name: 'Schottky Barrier (1N5819)', vf: 0.25, rd: 3, is: 5e-6, n: 1.15, description: 'Fast metal-semiconductor barrier (Vf ≈ 0.25 V)' },
  shockley: { id: 'shockley', name: 'Nonlinear Shockley Model (Si 1N4148)', vf: 0.7, rd: 2.5, is: 2.52e-9, n: 1.752, description: 'Exponential Shockley equation I = Is(exp(Vd/(n·Vt)) - 1) solved iteratively' }
};

export const E24_STANDARD_RESISTORS = [
  10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91,
  100, 110, 120, 130, 150, 160, 180, 200, 220, 240, 270, 300, 330, 360, 390, 430, 470, 510, 560, 620, 680, 750, 820, 910,
  1000, 1100, 1200, 1300, 1500, 1600, 1800, 2000, 2200, 2400, 2700, 3000, 3300, 3600, 3900, 4300, 4700, 5100, 5600, 6200, 6800, 7500, 8200, 9100,
  10000, 12000, 15000, 18000, 22000, 27000, 33000, 39000, 47000, 56000, 68000, 82000, 100000
];

export function nearestStandardResistor(targetOhms, mode = 'ceil') {
  if (!Number.isFinite(targetOhms) || targetOhms <= 0) return 100;
  if (mode === 'ceil') {
    const found = E24_STANDARD_RESISTORS.find((r) => r >= targetOhms);
    return found || E24_STANDARD_RESISTORS[E24_STANDARD_RESISTORS.length - 1];
  }
  let best = E24_STANDARD_RESISTORS[0];
  let bestDiff = Math.abs(targetOhms - best);
  for (const r of E24_STANDARD_RESISTORS) {
    const d = Math.abs(targetOhms - r);
    if (d < bestDiff) { bestDiff = d; best = r; }
  }
  return best;
}

export function getDiodeModel(modelId = 'silicon') {
  return DIODE_MODELS[modelId] || DIODE_MODELS.silicon;
}

export function equivalentSeries(resistors = []) {
  return resistors.reduce((acc, r) => acc + Math.max(0, Number(r) || 0), 0);
}

export function equivalentParallel(resistors = []) {
  const valid = resistors.map(Number).filter((r) => r > 0);
  if (valid.length === 0) return 0;
  const invSum = valid.reduce((acc, r) => acc + 1 / r, 0);
  return invSum > 0 ? 1 / invSum : 0;
}

export function shockleyDiodeCurrent(vd, is = 2.52e-9, n = 1.752, vt = 0.02585) {
  const clampedVd = Math.min(vd, 1.05);
  return is * (Math.exp(clampedVd / (n * vt)) - 1);
}

/**
 * Nonlinear Newton-Raphson solver for a series loop: Vs -> R -> Diode(Is, n, Rd) -> GND
 * Solves f(Vd) = (Vs - Vd)/R - Is*(exp(Vd/(n*Vt)) - 1) = 0 (including optional series Rd inside R).
 */
export function solveShockleySeriesCircuit(vs, rSeries, is = 2.52e-9, n = 1.752, rd = 2.5, vt = 0.02585) {
  const rEff = Math.max(1e-3, rSeries + rd);
  if (vs <= 0) {
    const irev = shockleyDiodeCurrent(vs, is, n, vt);
    return { vd: vs, id: irev, vr: 0, converged: true, iterations: 1 };
  }

  let vd = Math.min(vs, 0.7);
  let converged = false;
  let iter = 0;
  const nVt = n * vt;

  for (iter = 1; iter <= 60; iter++) {
    const expTerm = Math.exp(Math.min(40, vd / nVt));
    const id = is * (expTerm - 1);
    const f = (vs - vd) / rEff - id;
    const df = -1 / rEff - (is / nVt) * expTerm;
    const step = f / df;
    // Damped Newton step for guaranteed convergence
    const limitedStep = Math.max(-0.15, Math.min(0.15, step));
    vd = Math.max(-vs, Math.min(vs + 0.05, vd - limitedStep));
    if (Math.abs(f) < 1e-11 && Math.abs(limitedStep) < 1e-7) {
      converged = true;
      break;
    }
  }
  const idFinal = Math.max(0, (vs - vd) / rEff);
  return {
    vd: vd + idFinal * rd,
    id: idFinal,
    vr: idFinal * rSeries,
    converged,
    iterations: iter
  };
}

/**
 * Solve N parallel LEDs sharing one common series resistor: Vs -> R_shared -> [LED_1 || LED_2 || ... || LED_N] -> GND.
 * Each LED is modeled by calibrated Is_k (so Vf_k occurs at 10 mA) plus internal series bulk resistance Rd.
 */
export function solveParallelLedShockley(vs, rShared, vfList = [1.85, 2.0, 2.15], rd = 10, vt = 0.02585, n = 2.0) {
  if (vs <= 0 || rShared <= 0) {
    return { nodeV: Math.max(0, vs), iTotal: 0, currents: vfList.map(() => 0), converged: true };
  }
  const nVt = n * vt;
  const isList = vfList.map((vf) => 0.01 * Math.exp(-vf / nVt));

  // Solve I_k for given shared anode node voltage Vnode using Newton-Raphson per LED branch
  const ledBranchCurrent = (vNode, isK) => {
    if (vNode <= 0.1) return 0;
    let id = 0.005;
    for (let it = 0; it < 20; it++) {
      const vj = vNode - id * rd;
      const arg = Math.min(45, Math.max(-20, vj / nVt));
      const expT = Math.exp(arg);
      const iEq = isK * (expT - 1);
      const f = iEq - id;
      const df = -isK * (rd / nVt) * expT - 1;
      const step = f / df;
      id = Math.max(0, Math.min(vNode / rd, id - step));
      if (Math.abs(f) < 1e-10) break;
    }
    return id;
  };

  let lo = 0, hi = vs;
  for (let iter = 0; iter < 50; iter++) {
    const mid = 0.5 * (lo + hi);
    const iRes = (vs - mid) / rShared;
    const sumLeds = isList.reduce((acc, isK) => acc + ledBranchCurrent(mid, isK), 0);
    if (sumLeds > iRes) hi = mid;
    else lo = mid;
  }
  const nodeV = 0.5 * (lo + hi);
  const currents = isList.map((isK) => ledBranchCurrent(nodeV, isK));
  const iTotal = currents.reduce((a, b) => a + b, 0);
  return { nodeV, iTotal, currents, converged: true };
}

/**
 * Topology & component validator: detects floating nodes, shorts, invalid values, and impossible configs.
 */
export function validateCircuitNetlist({ numNodes = 0, voltageSources = [], resistors = [], currentSources = [] }) {
  const errors = [];
  const warnings = [];

  for (const r of resistors) {
    if (!Number.isFinite(r.value) || r.value < 0) {
      errors.push(`Invalid resistor value for ${r.name || 'R'}: ${r.value} Ω`);
    } else if (r.value === 0) {
      errors.push(`Short-circuit resistor (0 Ω) detected at ${r.name || 'R'}`);
    }
    if (r.n1 === r.n2) {
      warnings.push(`Shorted terminals: ${r.name || 'R'} has both pins on node ${r.n1}`);
    }
    if (r.n1 === null || r.n2 === null || r.n1 === undefined || r.n2 === undefined) {
      errors.push(`Unconnected terminal on ${r.name || 'R'}`);
    }
  }

  for (const vs of voltageSources) {
    if (!Number.isFinite(vs.value)) {
      errors.push(`Invalid voltage source ${vs.name || 'Vs'}`);
    }
    if (vs.p === vs.n) {
      errors.push(`Short circuit across voltage source ${vs.name || 'Vs'} (node ${vs.p} to ${vs.n})`);
    }
  }

  // Check connectivity to ground (node 0)
  if (numNodes > 0) {
    const adj = Array.from({ length: numNodes + 1 }, () => new Set());
    for (const r of resistors) {
      if (r.n1 >= 0 && r.n2 >= 0) { adj[r.n1].add(r.n2); adj[r.n2].add(r.n1); }
    }
    for (const vs of voltageSources) {
      if (vs.p >= 0 && vs.n >= 0) { adj[vs.p].add(vs.n); adj[vs.n].add(vs.p); }
    }
    for (const cs of currentSources) {
      if (cs.p >= 0 && cs.n >= 0) { adj[cs.p].add(cs.n); adj[cs.n].add(cs.p); }
    }
    const visited = new Set([0]);
    const queue = [0];
    while (queue.length > 0) {
      const cur = queue.shift();
      for (const nxt of adj[cur]) {
        if (!visited.has(nxt)) { visited.add(nxt); queue.push(nxt); }
      }
    }
    for (let node = 1; node <= numNodes; node++) {
      if (!visited.has(node)) {
        errors.push(`Floating node detected: Node ${node} has no return path to Ground (Node 0)`);
      }
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Modified Nodal Analysis (MNA) linear DC solver.
 * Nodes are 1..numNodes, Node 0 is Ground (0 V).
 * resistors: [{ name, n1, n2, value }]
 * voltageSources: [{ name, p, n, value }]
 * currentSources: [{ name, p, n, value }] (current flows p -> n)
 */
export function solveLinearMNA({ numNodes, voltageSources = [], resistors = [], currentSources = [] }) {
  const validation = validateCircuitNetlist({ numNodes, voltageSources, resistors, currentSources });
  if (!validation.valid) {
    return {
      ok: false,
      errors: validation.errors,
      warnings: validation.warnings,
      nodeVoltages: {},
      sourceCurrents: {},
      branchCurrents: {}
    };
  }

  const N = numNodes;
  const M = voltageSources.length;
  const dim = N + M;
  const A = Array.from({ length: dim }, () => Array(dim).fill(0));
  const z = Array(dim).fill(0);

  // Stamp resistors into G matrix
  for (const r of resistors) {
    const g = 1 / r.value;
    if (r.n1 > 0) A[r.n1 - 1][r.n1 - 1] += g;
    if (r.n2 > 0) A[r.n2 - 1][r.n2 - 1] += g;
    if (r.n1 > 0 && r.n2 > 0) {
      A[r.n1 - 1][r.n2 - 1] -= g;
      A[r.n2 - 1][r.n1 - 1] -= g;
    }
  }

  // Stamp independent current sources (current enters n, leaves p)
  for (const cs of currentSources) {
    if (cs.p > 0) z[cs.p - 1] -= cs.value;
    if (cs.n > 0) z[cs.n - 1] += cs.value;
  }

  // Stamp independent voltage sources into B, C, E blocks
  voltageSources.forEach((vs, idx) => {
    const row = N + idx;
    if (vs.p > 0) {
      A[vs.p - 1][row] += 1;
      A[row][vs.p - 1] += 1;
    }
    if (vs.n > 0) {
      A[vs.n - 1][row] -= 1;
      A[row][vs.n - 1] -= 1;
    }
    z[row] = vs.value;
  });

  // Gaussian elimination with partial pivoting
  const x = gaussianElimination(A, z);
  if (!x) {
    return {
      ok: false,
      errors: ['Singular MNA matrix: check for parallel voltage sources or shorted loops.'],
      warnings: validation.warnings,
      nodeVoltages: {},
      sourceCurrents: {},
      branchCurrents: {}
    };
  }

  const nodeVoltages = { 0: 0 };
  for (let i = 1; i <= N; i++) nodeVoltages[i] = x[i - 1];

  const sourceCurrents = {};
  voltageSources.forEach((vs, idx) => {
    // MNA unknown i_vs leaves + terminal, so conventional delivered current from + terminal is -x[N+idx]
    sourceCurrents[vs.name || `V${idx + 1}`] = -x[N + idx];
  });

  const branchCurrents = {};
  resistors.forEach((r, idx) => {
    const v1 = nodeVoltages[r.n1] || 0;
    const v2 = nodeVoltages[r.n2] || 0;
    branchCurrents[r.name || `R${idx + 1}`] = {
      voltageDrop: v1 - v2,
      absVoltage: Math.abs(v1 - v2),
      current: (v1 - v2) / r.value,
      power: Math.pow(v1 - v2, 2) / r.value
    };
  });

  return {
    ok: true,
    errors: [],
    warnings: validation.warnings,
    nodeVoltages,
    sourceCurrents,
    branchCurrents
  };
}

function gaussianElimination(A, b) {
  const n = A.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > maxVal) {
        maxVal = Math.abs(M[r][col]);
        pivotRow = r;
      }
    }
    if (maxVal < 1e-12) return null;
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }
    const pivot = M[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / pivot;
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= M[i][j] * x[j];
    }
    x[i] = sum / M[i][i];
  }
  return x;
}

/**
 * Topology & electrical connectivity solver for DC LED circuits.
 * Enforces Power ON/OFF, SPST switch OPEN/CLOSED, wire continuity, LED polarity,
 * current-limiting resistor, and short-circuit fault detection.
 */
export function solveConnectedLedCircuit({
  vSource = 9,
  powerOn = true,
  switchClosed = true,
  wireConnected = true,
  rSeries = 750,
  ledVf = 2.0,
  ledPolarity = 'forward',
  faultMode = 'normal'
} = {}) {
  const vs = Number(vSource) || 0;
  const r = Number(rSeries);
  const vf = Number(ledVf) || 2.0;

  if (faultMode === 'short_supply') {
    if (!powerOn) {
      return {
        ok: false,
        errors: ['SHORT CIRCUIT FAULT PRESENT: DC (+) is wired directly to GND (−). Turn OFF or remove short before powering ON.'],
        warnings: [],
        connectionStatus: 'SHORT_CIRCUIT',
        powerOn: false,
        switchClosed: Boolean(switchClosed),
        wireConnected: Boolean(wireConnected),
        ledOn: false,
        ledGlow: 0,
        iLed: 0,
        vLed: 0,
        vRes: 0,
        pLed: 0,
        pRes: 0
      };
    }
    return {
      ok: false,
      errors: ['SHORT CIRCUIT DETECTED: DC supply (+) is directly shorted to GND (−)! Fault current exceeds safe limit; LED receives 0 V.'],
      warnings: [],
      connectionStatus: 'SHORT_CIRCUIT',
      powerOn: true,
      switchClosed: Boolean(switchClosed),
      wireConnected: Boolean(wireConnected),
      ledOn: false,
      ledGlow: 0,
      iLed: 0,
      vLed: 0,
      vRes: 0,
      pLed: 0,
      pRes: 0
    };
  }

  if (!powerOn || vs <= 0) {
    return {
      ok: true,
      errors: [],
      warnings: ['DC Power Supply is switched OFF — circuit current is 0.00 mA and LED is OFF.'],
      connectionStatus: 'POWER_OFF',
      powerOn: false,
      switchClosed: Boolean(switchClosed),
      wireConnected: Boolean(wireConnected),
      ledOn: false,
      ledGlow: 0,
      iLed: 0,
      vLed: 0,
      vRes: 0,
      pLed: 0,
      pRes: 0
    };
  }

  if (!switchClosed) {
    return {
      ok: true,
      errors: [],
      warnings: ['Circuit Switch is OPEN — loop is broken, current = 0.00 mA, LED is OFF.'],
      connectionStatus: 'SWITCH_OPEN',
      powerOn: true,
      switchClosed: false,
      wireConnected: Boolean(wireConnected),
      ledOn: false,
      ledGlow: 0,
      iLed: 0,
      vLed: 0,
      vRes: 0,
      pLed: 0,
      pRes: 0
    };
  }

  if (!wireConnected || faultMode === 'open_wire') {
    return {
      ok: false,
      errors: ['BROKEN WIRE / OPEN CIRCUIT: A connecting wire is disconnected, leaving a floating node with no return path to GND.'],
      warnings: [],
      connectionStatus: 'BROKEN_WIRE',
      powerOn: true,
      switchClosed: true,
      wireConnected: false,
      ledOn: false,
      ledGlow: 0,
      iLed: 0,
      vLed: 0,
      vRes: 0,
      pLed: 0,
      pRes: 0
    };
  }

  if (ledPolarity === 'reverse') {
    return {
      ok: true,
      errors: [],
      warnings: [`REVERSE LED POLARITY: LED is connected backward (Cathode to +${vs}V, Anode to GND). Reverse-biased PN junction blocks current (I = 0 A).`],
      connectionStatus: 'REVERSE_POLARITY',
      powerOn: true,
      switchClosed: true,
      wireConnected: true,
      ledOn: false,
      ledGlow: 0,
      iLed: 0,
      vLed: -vs,
      vRes: 0,
      pLed: 0,
      pRes: 0
    };
  }

  if (!Number.isFinite(r) || r <= 0 || faultMode === 'short_resistor') {
    const faultI = vs > vf ? (vs - vf) / 5 : 0;
    return {
      ok: false,
      errors: [`SHORT-CIRCUITED RESISTOR (0 Ω): Without a current-limiting resistor, LED current spikes to ~${(faultI * 1000).toFixed(0)} mA, destroying the LED junction!`],
      warnings: [],
      connectionStatus: 'SHORT_CIRCUIT',
      powerOn: true,
      switchClosed: true,
      wireConnected: true,
      ledOn: false,
      ledGlow: 0,
      iLed: faultI,
      vLed: vs > vf ? vf : vs,
      vRes: 0,
      pLed: faultI * vf,
      pRes: 0
    };
  }

  if (vs <= vf) {
    return {
      ok: true,
      errors: [],
      warnings: [`Supply (${vs.toFixed(2)} V) ≤ LED forward voltage (${vf.toFixed(2)} V): LED cannot forward-bias.`],
      connectionStatus: 'BELOW_VF',
      powerOn: true,
      switchClosed: true,
      wireConnected: true,
      ledOn: false,
      ledGlow: 0,
      iLed: 0,
      vLed: vs,
      vRes: 0,
      pLed: 0,
      pRes: 0
    };
  }

  const mna = solveLinearMNA({
    numNodes: 1,
    voltageSources: [{ name: 'Veff', p: 1, n: 0, value: vs - vf }],
    resistors: [{ name: 'R_limit', n1: 1, n2: 0, value: r }]
  });
  if (!mna.ok) {
    return {
      ok: false,
      errors: mna.errors,
      warnings: [],
      connectionStatus: 'INVALID_NETLIST',
      powerOn: true,
      switchClosed: true,
      wireConnected: true,
      ledOn: false,
      ledGlow: 0,
      iLed: 0,
      vLed: 0,
      vRes: 0,
      pLed: 0,
      pRes: 0
    };
  }

  const iLed = mna.branchCurrents.R_limit.current;
  const vRes = mna.branchCurrents.R_limit.voltageDrop;
  const pRes = mna.branchCurrents.R_limit.power;
  const pLed = iLed * vf;
  const ledOn = iLed > 1e-5;
  const ledGlow = ledOn ? Math.min(1, Math.max(0.08, iLed / 0.02)) : 0;
  const warnings = [];
  let connectionStatus = 'CLOSED_VALID';
  if (iLed > 0.025) {
    warnings.push(`High LED current (${(iLed * 1000).toFixed(2)} mA)! Standard 5mm LEDs are rated for ≤ 20–30 mA. Increase R.`);
    connectionStatus = 'OVERCURRENT';
  }

  return {
    ok: true,
    errors: [],
    warnings,
    connectionStatus,
    powerOn: true,
    switchClosed: true,
    wireConnected: true,
    ledOn,
    ledGlow,
    iLed,
    vLed: vf,
    vRes,
    pLed,
    pRes
  };
}

/**
 * Exact Wheatstone Bridge solver using both open-circuit bridge equations
 * and full 3-node MNA with Galvanometer coil resistance Rg.
 * R1: upper-left (Node 1 -> Node 2)
 * R2: lower-left (Node 2 -> GND)
 * R3: upper-right (Node 1 -> Node 3)
 * R4: lower-right (Node 3 -> GND)
 * Galvanometer Rg: Node 3 (D) -> Node 2 (B)
 */
export function solveWheatstoneBridge({
  vSource = 10,
  powerOn = true,
  r1 = 1000,
  r2 = 1000,
  r3 = 1000,
  r4 = 1000,
  rg = 100
} = {}) {
  const vs = Number(vSource) || 0;
  const R1 = Number(r1), R2 = Number(r2), R3 = Number(r3), R4 = Number(r4), Rg = Math.max(1, Number(rg) || 100);
  if ([R1, R2, R3, R4].some((x) => !Number.isFinite(x) || x <= 0)) {
    return {
      ok: false,
      errors: ['All four bridge resistances (R1, R2, R3, R4) must be positive (> 0 Ω).'],
      powerOn: Boolean(powerOn),
      balanced: false,
      status: 'INVALID',
      vB: 0, vD: 0, vOut: 0, iGalv: 0, iTotal: 0,
      r4Balanced: 0, deflectionDir: 'NONE', deflectionNorm: 0
    };
  }

  const r4Balanced = (R2 * R3) / R1;
  const ratioLeft = R1 / R2;
  const ratioRight = R3 / R4;

  if (!powerOn || vs <= 0) {
    return {
      ok: true,
      errors: [],
      powerOn: false,
      balanced: false,
      status: 'POWER_OFF',
      vB: 0,
      vD: 0,
      vOut: 0,
      iGalv: 0,
      iTotal: 0,
      r4Balanced,
      ratioLeft,
      ratioRight,
      deflectionDir: 'ZERO (POWER OFF)',
      deflectionNorm: 0
    };
  }

  // Open-circuit Thevenin bridge output: Vout = Vs * [R4/(R3+R4) - R2/(R1+R2)]
  const vBOpen = vs * (R2 / (R1 + R2));
  const vDOpen = vs * (R4 / (R3 + R4));
  const vOutRaw = vs * (R4 / (R3 + R4) - R2 / (R1 + R2));
  const isBalanced = Math.abs(R1 * R4 - R2 * R3) <= 1e-6 * Math.max(1, R1 * R4);

  const mna = solveLinearMNA({
    numNodes: 3,
    voltageSources: [{ name: 'Vs', p: 1, n: 0, value: vs }],
    resistors: [
      { name: 'R1', n1: 1, n2: 2, value: R1 },
      { name: 'R2', n1: 2, n2: 0, value: R2 },
      { name: 'R3', n1: 1, n2: 3, value: R3 },
      { name: 'R4', n1: 3, n2: 0, value: R4 },
      { name: 'Rg', n1: 3, n2: 2, value: Rg }
    ]
  });

  if (!mna.ok) {
    return {
      ok: false,
      errors: mna.errors,
      powerOn: true,
      balanced: false,
      status: 'ERROR',
      vB: 0, vD: 0, vOut: 0, iGalv: 0, iTotal: 0,
      r4Balanced, ratioLeft, ratioRight, deflectionDir: 'NONE', deflectionNorm: 0
    };
  }

  const vOut = isBalanced ? 0 : vOutRaw;
  const iGalv = isBalanced ? 0 : mna.branchCurrents.Rg.current;
  const iTotal = mna.sourceCurrents.Vs;
  const deflectionDir = isBalanced ? 'ZERO (NULL)' : (iGalv > 0 ? 'RIGHT (+)' : 'LEFT (−)');
  const deflectionNorm = isBalanced ? 0 : Math.max(-1, Math.min(1, iGalv / 0.005));

  return {
    ok: true,
    errors: [],
    powerOn: true,
    balanced: isBalanced,
    status: isBalanced ? 'BALANCED BRIDGE' : 'UNBALANCED BRIDGE',
    vB: isBalanced ? vBOpen : mna.nodeVoltages[2],
    vD: isBalanced ? vDOpen : mna.nodeVoltages[3],
    vBOpen,
    vDOpen,
    vOut,
    iGalv,
    iTotal,
    r4Balanced,
    ratioLeft,
    ratioRight,
    deflectionDir,
    deflectionNorm,
    branchCurrents: mna.branchCurrents
  };
}
