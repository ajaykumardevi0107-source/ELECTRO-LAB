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
