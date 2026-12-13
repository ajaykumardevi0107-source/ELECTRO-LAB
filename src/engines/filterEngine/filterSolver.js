/**
 * ElectroLab Filter & Frequency Response Mathematical Engine
 * Pure complex-impedance & transfer-function solver for:
 *  - rl_lpf  (Series RL Low-Pass, output across R)
 *  - rc_lpf  (Series RC Low-Pass, output across C)
 *  - rl_hpf  (Series RL High-Pass, output across L)
 *  - rc_hpf  (Series RC High-Pass, output across R)
 *  - rlc_bpf (Series RLC Band-Pass, output across R)
 *  - rlc_bsf (Series R + Shunt Series-LC Band-Stop Notch, output across LC tank)
 */

export const FILTER_TOPOLOGIES = {
  rl_lpf: {
    id: 'rl_lpf',
    shortName: 'RL Low-Pass',
    name: 'Series RL Low-Pass Filter',
    filterClass: 'LPF',
    usesC: false,
    usesL: true,
    formula: 'H(jω) = R / (R + jωL),  fc = R / (2πL),  τ = L / R',
    defaults: { topology: 'rl_lpf', r: 1000, lMh: 100, cNf: 100, freq: 1591.55, vPeak: 5, waveform: 'sine' }
  },
  rc_lpf: {
    id: 'rc_lpf',
    shortName: 'RC Low-Pass',
    name: 'Series RC Low-Pass Filter',
    filterClass: 'LPF',
    usesC: true,
    usesL: false,
    formula: 'H(jω) = 1 / (1 + jωRC),  fc = 1 / (2πRC),  τ = R·C',
    defaults: { topology: 'rc_lpf', r: 1000, lMh: 100, cNf: 100, freq: 1591.55, vPeak: 5, waveform: 'sine' }
  },
  rl_hpf: {
    id: 'rl_hpf',
    shortName: 'RL High-Pass',
    name: 'Series RL High-Pass Filter',
    filterClass: 'HPF',
    usesC: false,
    usesL: true,
    formula: 'H(jω) = jωL / (R + jωL),  fc = R / (2πL),  τ = L / R',
    defaults: { topology: 'rl_hpf', r: 1000, lMh: 100, cNf: 100, freq: 1591.55, vPeak: 5, waveform: 'sine' }
  },
  rc_hpf: {
    id: 'rc_hpf',
    shortName: 'RC High-Pass',
    name: 'Series RC High-Pass Filter',
    filterClass: 'HPF',
    usesC: true,
    usesL: false,
    formula: 'H(jω) = jωRC / (1 + jωRC),  fc = 1 / (2πRC),  τ = R·C',
    defaults: { topology: 'rc_hpf', r: 1000, lMh: 100, cNf: 100, freq: 1591.55, vPeak: 5, waveform: 'sine' }
  },
  rlc_bpf: {
    id: 'rlc_bpf',
    shortName: 'RLC Band-Pass',
    name: 'Series RLC Band-Pass Filter',
    filterClass: 'BPF',
    usesC: true,
    usesL: true,
    formula: 'H(jω) = R / (R + j(ωL - 1/(ωC))),  f0 = 1 / (2π√(LC))',
    defaults: { topology: 'rlc_bpf', r: 100, lMh: 25, cNf: 1000, freq: 1006.58, vPeak: 5, waveform: 'sine' }
  },
  rlc_bsf: {
    id: 'rlc_bsf',
    shortName: 'RLC Band-Stop',
    name: 'Passive RLC Band-Stop (Notch) Filter',
    filterClass: 'BSF',
    usesC: true,
    usesL: true,
    formula: 'H(jω) = j(ωL - 1/(ωC)) / (R + j(ωL - 1/(ωC))),  f0 = 1 / (2π√(LC))',
    defaults: { topology: 'rlc_bsf', r: 100, lMh: 25, cNf: 1000, freq: 1006.58, vPeak: 5, waveform: 'sine' }
  }
};

/**
 * Evaluate complex transfer function H(jω) at frequency f (Hz).
 */
export function evaluateTransferPoint(topology, freq, r, lH, cF) {
  const f = Math.max(0.01, Number(freq) || 1);
  const w = 2 * Math.PI * f;
  const R = Math.max(1e-3, Number(r) || 1000);
  const L = Math.max(1e-9, Number(lH) || 0.1);
  const C = Math.max(1e-12, Number(cF) || 1e-7);

  const xl = w * L;
  const xc = 1 / (w * C);
  let mag = 1;
  let phaseRad = 0;

  if (topology === 'rl_lpf') {
    mag = R / Math.hypot(R, xl);
    phaseRad = -Math.atan2(xl, R);
  } else if (topology === 'rc_lpf') {
    const wrc = w * R * C;
    mag = 1 / Math.hypot(1, wrc);
    phaseRad = -Math.atan2(wrc, 1);
  } else if (topology === 'rl_hpf') {
    mag = xl / Math.hypot(R, xl);
    phaseRad = Math.PI / 2 - Math.atan2(xl, R);
  } else if (topology === 'rc_hpf') {
    const wrc = w * R * C;
    mag = wrc / Math.hypot(1, wrc);
    phaseRad = Math.PI / 2 - Math.atan2(wrc, 1);
  } else if (topology === 'rlc_bpf') {
    const x = xl - xc;
    mag = R / Math.hypot(R, x);
    phaseRad = -Math.atan2(x, R);
  } else if (topology === 'rlc_bsf') {
    const x = xl - xc;
    mag = Math.abs(x) / Math.hypot(R, x);
    phaseRad = Math.abs(x) / R < 1e-4 ? 0 : Math.atan2(R * x, x * x);
  }

  const db = 20 * Math.log10(Math.max(mag, 1e-6));
  const phaseDeg = (phaseRad * 180) / Math.PI;
  const powerRatio = mag * mag;
  const powerDb = 10 * Math.log10(Math.max(powerRatio, 1e-12));

  return { f, w, xl, xc, mag, phaseRad, phaseDeg, db, powerRatio, powerDb };
}

/**
 * Compute characteristic cutoff(s), tau, Q, and bandwidth for a topology.
 */
export function computeFilterCharacteristics(topology, r, lH, cF) {
  const R = Math.max(1e-3, Number(r) || 1000);
  const L = Math.max(1e-9, Number(lH) || 0.1);
  const C = Math.max(1e-12, Number(cF) || 1e-7);

  if (topology === 'rl_lpf' || topology === 'rl_hpf') {
    const tau = L / R;
    const wc = R / L;
    const fc = wc / (2 * Math.PI);
    return { fc, f1: fc, f2: fc, wc, tau, q: null, bw: null };
  }
  if (topology === 'rc_lpf' || topology === 'rc_hpf') {
    const tau = R * C;
    const wc = 1 / tau;
    const fc = wc / (2 * Math.PI);
    return { fc, f1: fc, f2: fc, wc, tau, q: null, bw: null };
  }

  // RLC Band-Pass / Band-Stop
  const w0 = 1 / Math.sqrt(L * C);
  const fc = w0 / (2 * Math.PI);
  const q = (1 / R) * Math.sqrt(L / C);
  const bw = R / (2 * Math.PI * L);
  const alpha = R / (2 * L);
  const rad = Math.hypot(alpha, w0);
  const f1 = (-alpha + rad) / (2 * Math.PI);
  const f2 = (alpha + rad) / (2 * Math.PI);
  const tau = (2 * L) / R;
  return { fc, f1, f2, wc: w0, tau, q, bw };
}

/**
 * Evaluate ideal brick-wall response at frequency f for Ideal vs Practical comparison.
 */
export function evaluateIdealFilter(topology, freq, chars) {
  let pass = true;
  if (topology === 'rl_lpf' || topology === 'rc_lpf') {
    pass = freq <= chars.fc;
  } else if (topology === 'rl_hpf' || topology === 'rc_hpf') {
    pass = freq >= chars.fc;
  } else if (topology === 'rlc_bpf') {
    pass = freq >= chars.f1 && freq <= chars.f2;
  } else if (topology === 'rlc_bsf') {
    pass = freq <= chars.f1 || freq >= chars.f2;
  }
  const mag = pass ? 1 : 0;
  return { mag, db: pass ? 0 : -60 };
}

/**
 * Full time-domain + frequency-domain solve for UI & Oscilloscope.
 * Uses exact steady-state complex response:
 *  - Sine: Vout(t) = Vin_peak * |H(jω)| * sin(ωt + φ)
 *  - Square: Fourier harmonic superposition Σ (4/π)(1/n) * |H(jnω)| * sin(nωt + φ_n), n=1,3,...,31
 */
export function solveFilterCircuit(input = {}) {
  const topology = FILTER_TOPOLOGIES[input.topology] ? input.topology : 'rc_lpf';
  const r = Math.max(1, Number(input.r) || 1000);
  const lMh = Math.max(0.01, Number(input.lMh) || 100);
  const cNf = Math.max(0.01, Number(input.cNf) || 100);
  const freq = Math.max(1, Number(input.freq) || 1000);
  const vPeak = Math.max(0.1, Number(input.vPeak) || 5);
  const waveform = input.waveform === 'square' ? 'square' : 'sine';

  const lH = lMh * 1e-3;
  const cF = cNf * 1e-9;

  const chars = computeFilterCharacteristics(topology, r, lH, cF);
  const atFreq = evaluateTransferPoint(topology, freq, r, lH, cF);
  const idealAtFreq = evaluateIdealFilter(topology, freq, chars);

  const period = 1 / freq;
  const tMax = 2 * period;
  const N = 220;
  const t = [];
  const vin = [];
  const vout = [];

  // Precompute steady-state exact exponential response for 1st-order square wave (zero Gibbs ringing)
  // and Lanczos-smoothed Fourier harmonics for 2nd-order RLC square wave
  const isFirstOrder = topology === 'rl_lpf' || topology === 'rc_lpf' || topology === 'rl_hpf' || topology === 'rc_hpf';
  const maxHarm = 61;
  const harms = [];
  if (waveform === 'square' && !isFirstOrder) {
    for (let k = 1; k <= maxHarm; k += 2) {
      const hp = evaluateTransferPoint(topology, k * freq, r, lH, cF);
      const sigma = Math.sin((k * Math.PI) / (maxHarm + 2)) / ((k * Math.PI) / (maxHarm + 2));
      const amp = (4 / (Math.PI * k)) * vPeak * sigma;
      harms.push({ k, amp, mag: hp.mag, phase: hp.phaseRad });
    }
  }
  const halfT = period / 2;
  const tauFirst = Math.max(1e-9, chars.tau);
  const yStartHalf = isFirstOrder ? -vPeak * Math.tanh(halfT / (4 * tauFirst)) : 0; // steady state LPF value at t=0+

  let voutMin = Infinity;
  let voutMax = -Infinity;
  let sumSq = 0;

  for (let i = 0; i <= N; i++) {
    const ti = (i / N) * tMax;
    const theta = 2 * Math.PI * freq * ti;
    t.push(ti);

    let vi = 0;
    let vo = 0;
    if (waveform === 'sine') {
      vi = vPeak * Math.sin(theta);
      vo = vPeak * atFreq.mag * Math.sin(theta + atFreq.phaseRad);
    } else {
      const cycTime = ((ti % period) + period) % period;
      const inPos = cycTime < halfT;
      vi = inPos ? vPeak : -vPeak;
      if (isFirstOrder) {
        const localT = inPos ? cycTime : (cycTime - halfT);
        const target = inPos ? vPeak : -vPeak;
        const startLpf = inPos ? yStartHalf : -yStartHalf;
        const vLpf = target + (startLpf - target) * Math.exp(-localT / tauFirst);
        vo = (topology === 'rc_lpf' || topology === 'rl_lpf') ? vLpf : (target - vLpf);
      } else {
        for (const h of harms) {
          vo += h.amp * h.mag * Math.sin(h.k * theta + h.phase);
        }
      }
    }
    vin.push(vi);
    vout.push(vo);
    if (vo < voutMin) voutMin = vo;
    if (vo > voutMax) voutMax = vo;
    sumSq += vo * vo;
  }

  const voutPeak = Math.max(Math.abs(voutMin), Math.abs(voutMax));
  const voutRms = Math.sqrt(sumSq / (N + 1));
  const vinRms = waveform === 'sine' ? vPeak / Math.SQRT2 : vPeak;

  return {
    ok: true,
    topology,
    meta: FILTER_TOPOLOGIES[topology],
    params: { topology, r, lMh, cNf, lH, cF, freq, vPeak, waveform },
    chars,
    atFreq,
    idealAtFreq,
    voutPeak,
    voutRms,
    vinRms,
    waveforms: { t, vin, vout, tMax }
  };
}

/**
 * Generate logarithmic Bode sweep points spanning 3 decades centered on fc/f0.
 */
export function generateFilterBodeSweep(topology, r, lH, cF, points = 120) {
  const chars = computeFilterCharacteristics(topology, r, lH, cF);
  const fCenter = Math.max(10, chars.fc || 1000);
  const logMin = Math.log10(Math.max(1, fCenter / 50));
  const logMax = Math.log10(fCenter * 50);

  const sweep = [];
  for (let i = 0; i <= points; i++) {
    const f = Math.pow(10, logMin + (i / points) * (logMax - logMin));
    const pt = evaluateTransferPoint(topology, f, r, lH, cF);
    const ideal = evaluateIdealFilter(topology, f, chars);
    sweep.push({
      f,
      mag: pt.mag,
      db: pt.db,
      phaseDeg: pt.phaseDeg,
      idealMag: ideal.mag,
      idealDb: ideal.db
    });
  }
  return { chars, sweep, fMin: Math.pow(10, logMin), fMax: Math.pow(10, logMax) };
}
