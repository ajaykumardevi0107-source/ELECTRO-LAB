import { formatSI } from '../../utilities/engineering.js';
import { evaluateCombinational, generateTruthTable } from '../digitalEngine/digitalSimulator.js';
import { solveKMap } from '../digitalEngine/kmapSolver.js';

export const ANALOG_CALCULATORS = [
  {
    id: 'ohms_law', name: "Ohm's Law Calculator",
    fields: [
      { key: 'solveFor', label: 'Solve For', type: 'select', default: 'I', options: [{ value: 'I', label: 'Current (I)' }, { value: 'V', label: 'Voltage (V)' }, { value: 'R', label: 'Resistance (R)' }] },
      { key: 'v', label: 'Voltage V (V)', default: 12 },
      { key: 'i', label: 'Current I (A)', default: 0.02 },
      { key: 'r', label: 'Resistance R (Ω)', default: 1000 }
    ],
    compute: ({ solveFor, v, i, r }) => {
      const V = Number(v), I = Number(i), R = Number(r);
      if (solveFor === 'V') {
        const res = I * R;
        return { main: `${res.toFixed(4)} V`, formula: 'V = I × R', substituted: `${I} A × ${R} Ω`, steps: [`Multiply current (${I} A) by resistance (${R} Ω).`, `Power dissipated P = V × I = ${formatSI(res * I, 'W')}`] };
      }
      if (solveFor === 'R') {
        const res = I !== 0 ? V / I : Infinity;
        return { main: formatSI(res, 'Ω'), formula: 'R = V / I', substituted: `${V} V / ${I} A`, steps: [`Divide voltage (${V} V) by current (${I} A).`, `Result: ${formatSI(res, 'Ω')}`] };
      }
      const res = R !== 0 ? V / R : Infinity;
      return { main: formatSI(res, 'A'), formula: 'I = V / R', substituted: `${V} V / ${R} Ω`, steps: [`Divide voltage (${V} V) by resistance (${R} Ω).`, `Power P = V × I = ${formatSI(V * res, 'W')}`] };
    }
  },
  {
    id: 'series_resistance', name: 'Series Resistance',
    fields: [{ key: 'list', label: 'Resistors (Ω, comma-separated)', type: 'text', default: '100, 220, 470, 1000' }],
    compute: ({ list }) => {
      const vals = String(list).split(',').map((s) => parseFloat(s.trim())).filter((n) => !Number.isNaN(n) && n >= 0);
      const sum = vals.reduce((a, b) => a + b, 0);
      return { main: formatSI(sum, 'Ω'), formula: 'Req = R1 + R2 + ... + Rn', substituted: vals.join(' + ') || '0', steps: [`Parsed ${vals.length} resistor(s): ${vals.join(' Ω, ')} Ω.`, `Total series resistance = ${formatSI(sum, 'Ω')}`] };
    }
  },
  {
    id: 'parallel_resistance', name: 'Parallel Resistance',
    fields: [{ key: 'list', label: 'Resistors (Ω, comma-separated)', type: 'text', default: '1000, 2000, 3000' }],
    compute: ({ list }) => {
      const vals = String(list).split(',').map((s) => parseFloat(s.trim())).filter((n) => !Number.isNaN(n) && n > 0);
      const inv = vals.reduce((a, b) => a + 1 / b, 0);
      const req = inv > 0 ? 1 / inv : 0;
      return { main: formatSI(req, 'Ω'), formula: '1/Req = 1/R1 + 1/R2 + ... + 1/Rn', substituted: vals.map((x) => `1/${x}`).join(' + '), steps: [`Sum of conductances G = ${inv.toExponential(4)} S`, `Req = 1 / G = ${formatSI(req, 'Ω')}`] };
    }
  },
  {
    id: 'voltage_divider', name: 'Voltage Divider',
    fields: [
      { key: 'vin', label: 'Input Voltage Vin (V)', default: 12 },
      { key: 'r1', label: 'R1 (Ω)', default: 1000 },
      { key: 'r2', label: 'R2 (Ω)', default: 2000 }
    ],
    compute: ({ vin, r1, r2 }) => {
      const Vin = Number(vin), R1 = Number(r1), R2 = Number(r2);
      const vout = (R1 + R2) > 0 ? Vin * (R2 / (R1 + R2)) : 0;
      return { main: `${vout.toFixed(4)} V`, formula: 'Vout = Vin × R2 / (R1 + R2)', substituted: `${Vin} × ${R2} / (${R1} + ${R2})`, steps: [`Ratio R2/(R1+R2) = ${(R2 / (R1 + R2)).toFixed(4)}`, `Vout = ${vout.toFixed(4)} V`, `Divider Current I = ${formatSI(Vin / (R1 + R2), 'A')}`] };
    }
  },
  {
    id: 'current_divider', name: 'Current Divider',
    fields: [
      { key: 'it', label: 'Total Current It (mA)', default: 30 },
      { key: 'r1', label: 'Branch R1 (Ω)', default: 1000 },
      { key: 'r2', label: 'Branch R2 (Ω)', default: 2000 }
    ],
    compute: ({ it, r1, r2 }) => {
      const It = Number(it), R1 = Number(r1), R2 = Number(r2);
      const i1 = It * (R2 / (R1 + R2));
      const i2 = It * (R1 / (R1 + R2));
      return { main: `I1 = ${i1.toFixed(2)} mA, I2 = ${i2.toFixed(2)} mA`, formula: 'I1 = It·R2/(R1+R2), I2 = It·R1/(R1+R2)', substituted: `It=${It} mA, R1=${R1} Ω, R2=${R2} Ω`, steps: [`I1 = ${It} × ${R2} / ${R1 + R2} = ${i1.toFixed(3)} mA`, `I2 = ${It} × ${R1} / ${R1 + R2} = ${i2.toFixed(3)} mA`, `Check KCL: I1 + I2 = ${(i1 + i2).toFixed(3)} mA`] };
    }
  },
  {
    id: 'rc_time_constant', name: 'RC Time Constant',
    fields: [
      { key: 'r', label: 'Resistance R (Ω)', default: 10000 },
      { key: 'cUf', label: 'Capacitance C (µF)', default: 47 }
    ],
    compute: ({ r, cUf }) => {
      const R = Number(r), C = Number(cUf) * 1e-6;
      const tau = R * C;
      return { main: formatSI(tau, 's'), formula: 'τ = R × C', substituted: `${R} Ω × ${cUf} µF`, steps: [`1τ (63.2% charge) = ${formatSI(tau, 's')}`, `3τ (95.0% charge) = ${formatSI(3 * tau, 's')}`, `5τ (99.3% full charge) = ${formatSI(5 * tau, 's')}`] };
    }
  },
  {
    id: 'cutoff_frequency', name: 'RC Cutoff Frequency',
    fields: [
      { key: 'r', label: 'Resistance R (Ω)', default: 1590 },
      { key: 'cNf', label: 'Capacitance C (nF)', default: 100 }
    ],
    compute: ({ r, cNf }) => {
      const R = Number(r), C = Number(cNf) * 1e-9;
      const fc = (R * C) > 0 ? 1 / (2 * Math.PI * R * C) : 0;
      return { main: formatSI(fc, 'Hz'), formula: 'fc = 1 / (2πRC)', substituted: `1 / (2π × ${R} × ${cNf} nF)`, steps: [`Angular cutoff ωc = 1/RC = ${(1 / (R * C)).toFixed(2)} rad/s`, `fc = ωc / 2π = ${formatSI(fc, 'Hz')}`, `At f = fc, gain = -3.01 dB (0.7071 V/V) and |φ| = 45°`] };
    }
  },
  {
    id: 'led_resistor', name: 'LED Series Resistor',
    fields: [
      { key: 'vs', label: 'Supply Voltage Vs (V)', default: 5 },
      { key: 'vf', label: 'LED Forward Voltage Vf (V)', default: 2.0 },
      { key: 'ifMa', label: 'Target LED Current If (mA)', default: 15 }
    ],
    compute: ({ vs, vf, ifMa }) => {
      const Vs = Number(vs), Vf = Number(vf), If = Number(ifMa) / 1000;
      const r = If > 0 ? Math.max(0, (Vs - Vf) / If) : 0;
      const p = Math.max(0, Vs - Vf) * If;
      return { main: `${r.toFixed(1)} Ω`, formula: 'R = (Vs - Vf) / If', substituted: `(${Vs} - ${Vf}) / ${ifMa} mA`, steps: [`Voltage across resistor = ${(Vs - Vf).toFixed(2)} V`, `Required resistance R = ${r.toFixed(1)} Ω`, `Power rating needed ≥ ${(p * 2).toFixed(3)} W (2× safety factor over ${formatSI(p, 'W')})`] };
    }
  },
  {
    id: 'transistor_current', name: 'BJT Transistor Currents',
    fields: [
      { key: 'ibUa', label: 'Base Current Ib (µA)', default: 40 },
      { key: 'beta', label: 'Current Gain β (hFE)', default: 120 }
    ],
    compute: ({ ibUa, beta }) => {
      const Ib = Number(ibUa) * 1e-6, B = Number(beta);
      const Ic = B * Ib;
      const Ie = Ic + Ib;
      const alpha = B / (B + 1);
      return { main: `Ic = ${formatSI(Ic, 'A')}, Ie = ${formatSI(Ie, 'A')}`, formula: 'Ic = β·Ib,  Ie = (β + 1)·Ib', substituted: `β = ${B}, Ib = ${ibUa} µA`, steps: [`Collector current Ic = ${B} × ${ibUa} µA = ${formatSI(Ic, 'A')}`, `Emitter current Ie = Ic + Ib = ${formatSI(Ie, 'A')}`, `Common-base gain α = β/(β+1) = ${alpha.toFixed(4)}`] };
    }
  },
  {
    id: 'amplifier_gain', name: 'Op-Amp / Amplifier Gain',
    fields: [
      { key: 'mode', label: 'Topology', type: 'select', default: 'inverting', options: [{ value: 'inverting', label: 'Inverting (-Rf/R1)' }, { value: 'non_inverting', label: 'Non-Inverting (1+Rf/R1)' }] },
      { key: 'r1', label: 'R1 (Ω)', default: 10000 },
      { key: 'rf', label: 'Rf (Ω)', default: 47000 },
      { key: 'vin', label: 'Vin (V)', default: 0.5 }
    ],
    compute: ({ mode, r1, rf, vin }) => {
      const R1 = Number(r1), Rf = Number(rf), Vin = Number(vin);
      const av = mode === 'inverting' ? -(Rf / R1) : 1 + Rf / R1;
      const db = 20 * Math.log10(Math.abs(av));
      const vout = av * Vin;
      return { main: `Av = ${av.toFixed(2)} (${db.toFixed(1)} dB)`, formula: mode === 'inverting' ? 'Av = -Rf / R1' : 'Av = 1 + Rf / R1', substituted: `R1=${R1} Ω, Rf=${Rf} Ω`, steps: [`Voltage gain Av = ${av.toFixed(3)} V/V`, `Gain in dB = 20·log10(|Av|) = ${db.toFixed(2)} dB`, `Output Vout = Av × Vin = ${vout.toFixed(3)} V`] };
    }
  },
  {
    id: 'capacitor_calc', name: 'Capacitor Energy & Reactance',
    fields: [
      { key: 'cUf', label: 'Capacitance C (µF)', default: 100 },
      { key: 'v', label: 'Voltage V (V)', default: 12 },
      { key: 'f', label: 'Frequency f (Hz)', default: 1000 }
    ],
    compute: ({ cUf, v, f }) => {
      const C = Number(cUf) * 1e-6, V = Number(v), freq = Number(f);
      const q = C * V;
      const e = 0.5 * C * V * V;
      const xc = 1 / (2 * Math.PI * freq * C);
      return { main: `Q = ${formatSI(q, 'C')}, E = ${formatSI(e, 'J')}`, formula: 'Q = CV,  E = ½CV²,  Xc = 1/(2πfC)', substituted: `C=${cUf}µF, V=${V}V, f=${freq}Hz`, steps: [`Charge Q = ${formatSI(q, 'C')}`, `Stored Energy E = ${formatSI(e, 'J')}`, `Reactance Xc at ${freq} Hz = ${formatSI(xc, 'Ω')}`] };
    }
  },
  {
    id: 'rectifier_output', name: 'Rectifier DC Output',
    fields: [
      { key: 'type', label: 'Rectifier Type', type: 'select', default: 'bridge', options: [{ value: 'half', label: 'Half-Wave' }, { value: 'ct', label: 'Centre-Tapped Full-Wave' }, { value: 'bridge', label: 'Bridge Full-Wave' }] },
      { key: 'vrms', label: 'Transformer Secondary Vrms (V)', default: 12 },
      { key: 'vf', label: 'Diode Drop Vf (V)', default: 0.7 }
    ],
    compute: ({ type, vrms, vf }) => {
      const vp = Number(vrms) * Math.SQRT2;
      const drop = type === 'bridge' ? 2 * Number(vf) : Number(vf);
      const vpm = Math.max(0, vp - drop);
      const vdc = type === 'half' ? vpm / Math.PI : (2 * vpm) / Math.PI;
      return { main: `Vdc = ${vdc.toFixed(2)} V (unfiltered)`, formula: type === 'half' ? 'Vdc = (Vp - Vf) / π' : 'Vdc = 2(Vp - n·Vf) / π', substituted: `Vp = ${vp.toFixed(2)} V, drop = ${drop} V`, steps: [`Peak AC voltage Vp = √2 × ${vrms} = ${vp.toFixed(2)} V`, `Peak rectified Vp(out) = ${vpm.toFixed(2)} V`, `Average DC Vdc = ${vdc.toFixed(2)} V`] };
    }
  },
  {
    id: 'ripple_factor', name: 'Capacitor Filter Ripple Factor',
    fields: [
      { key: 'type', label: 'Rectifier', type: 'select', default: 'full', options: [{ value: 'half', label: 'Half-Wave (f)' }, { value: 'full', label: 'Full-Wave (2f)' }] },
      { key: 'f', label: 'Line Frequency (Hz)', default: 50 },
      { key: 'rl', label: 'Load Resistance RL (Ω)', default: 1000 },
      { key: 'cUf', label: 'Filter Capacitor C (µF)', default: 470 },
      { key: 'vpOut', label: 'Peak Rectified Vp(out) (V)', default: 15.6 }
    ],
    compute: ({ type, f, rl, cUf, vpOut }) => {
      const fr = type === 'full' ? 2 * Number(f) : Number(f);
      const C = Number(cUf) * 1e-6, RL = Number(rl), Vp = Number(vpOut);
      const vrpp = Vp / (fr * RL * C);
      const vdc = Vp - vrpp / 2;
      const vrRms = vrpp / (2 * Math.sqrt(3));
      const gamma = vdc > 0 ? vrRms / vdc : 0;
      return { main: `γ = ${(gamma * 100).toFixed(2)}% (Vr,pp = ${vrpp.toFixed(2)} V)`, formula: 'γ = Vr(rms) / Vdc ≈ 1 / (2√3·fr·RL·C)', substituted: `fr=${fr}Hz, RL=${RL}Ω, C=${cUf}µF`, steps: [`Peak-to-peak ripple Vr,pp ≈ ${vrpp.toFixed(3)} V`, `Approximate Vdc = Vp - Vr,pp/2 = ${vdc.toFixed(2)} V`, `Ripple factor γ = ${gamma.toFixed(4)} (${(gamma * 100).toFixed(2)}%)`] };
    }
  },
  {
    id: 'clipper_levels', name: 'Biased Clipper Output Levels',
    fields: [
      { key: 'vp', label: 'Input Peak Vp (V)', default: 10 },
      { key: 'vb', label: 'Bias Voltage Vb (V)', default: 3 },
      { key: 'vf', label: 'Diode Drop Vf (V)', default: 0.7 }
    ],
    compute: ({ vp, vb, vf }) => {
      const posLim = Math.min(Number(vp), Number(vb) + Number(vf));
      const negLim = -Math.min(Number(vp), Number(vb) + Number(vf));
      return { main: `Clipped at +${posLim.toFixed(2)} V / ${negLim.toFixed(2)} V`, formula: 'V_clip = ±(Vb + Vf)', substituted: `Vb=${vb} V, Vf=${vf} V`, steps: [`Shunt Positive Clipper limits output above +(Vb + Vf) = +${(Number(vb) + Number(vf)).toFixed(2)} V`, `Shunt Negative Clipper limits output below -(Vb + Vf) = -${(Number(vb) + Number(vf)).toFixed(2)} V`] };
    }
  },
  {
    id: 'clamper_voltage', name: 'Clamper DC Shift & RC Check',
    fields: [
      { key: 'vp', label: 'Input Peak Vp (V)', default: 8 },
      { key: 'vf', label: 'Diode Drop Vf (V)', default: 0.7 },
      { key: 'r', label: 'Resistor R (Ω)', default: 10000 },
      { key: 'cUf', label: 'Capacitor C (µF)', default: 10 },
      { key: 'f', label: 'Frequency f (Hz)', default: 100 }
    ],
    compute: ({ vp, vf, r, cUf, f }) => {
      const vc = Math.max(0, Number(vp) - Number(vf));
      const tau = Number(r) * Number(cUf) * 1e-6;
      const T = 1 / Number(f);
      return { main: `Vc = ${vc.toFixed(2)} V, Vout ∈ [−${vf}, +${(2 * Number(vp) - Number(vf)).toFixed(2)}] V`, formula: 'Vc = Vp - Vf,  5·R·C >> T', substituted: `τ=${formatSI(tau, 's')}, T=${formatSI(T, 's')}`, steps: [`Positive clamper charges C to Vc = ${vc.toFixed(2)} V`, `Positive peak reaches +${(Number(vp) + vc).toFixed(2)} V; negative peak clamped at -${vf} V`, `Time constant ratio τ/T = ${(tau / T).toFixed(1)}× (${tau >= 5 * T ? 'Good flat clamping' : 'Increase R or C'})`] };
    }
  },
  {
    id: 'voltage_doubler', name: 'Voltage Doubler (2×)',
    fields: [
      { key: 'vrms', label: 'Input AC Vrms (V)', default: 9 },
      { key: 'vf', label: 'Diode Drop Vf (V)', default: 0.7 },
      { key: 'iLoadMa', label: 'Load Current (mA)', default: 2 },
      { key: 'f', label: 'Frequency (Hz)', default: 60 },
      { key: 'cUf', label: 'Capacitor C (µF)', default: 100 }
    ],
    compute: (vals) => computeMultiplierCalc(2, vals)
  },
  {
    id: 'voltage_tripler', name: 'Voltage Tripler (3×)',
    fields: [
      { key: 'vrms', label: 'Input AC Vrms (V)', default: 9 },
      { key: 'vf', label: 'Diode Drop Vf (V)', default: 0.7 },
      { key: 'iLoadMa', label: 'Load Current (mA)', default: 2 },
      { key: 'f', label: 'Frequency (Hz)', default: 60 },
      { key: 'cUf', label: 'Capacitor C (µF)', default: 100 }
    ],
    compute: (vals) => computeMultiplierCalc(3, vals)
  },
  {
    id: 'voltage_quadrupler', name: 'Voltage Quadrupler (4×)',
    fields: [
      { key: 'vrms', label: 'Input AC Vrms (V)', default: 9 },
      { key: 'vf', label: 'Diode Drop Vf (V)', default: 0.7 },
      { key: 'iLoadMa', label: 'Load Current (mA)', default: 2 },
      { key: 'f', label: 'Frequency (Hz)', default: 60 },
      { key: 'cUf', label: 'Capacitor C (µF)', default: 100 }
    ],
    compute: (vals) => computeMultiplierCalc(4, vals)
  },
  {
    id: 'analog_multiplier_ic', name: 'Analog Multiplier IC (Vout = Vx·Vy / K)',
    fields: [
      { key: 'vx', label: 'Input Vx (V)', default: 4.0 },
      { key: 'vy', label: 'Input Vy (V)', default: -2.5 },
      { key: 'k', label: 'Scale Factor K (V)', default: 10 },
      { key: 'vs', label: 'Supply Rails ±Vs (V)', default: 15 }
    ],
    compute: ({ vx, vy, k, vs }) => {
      const Vx = Number(vx), Vy = Number(vy), K = Math.max(0.1, Number(k)), Vs = Math.abs(Number(vs));
      const vIdeal = (Vx * Vy) / K;
      const vSat = Math.max(1, Vs - 1.5);
      const vReal = Math.max(-vSat, Math.min(vSat, (Vx * Vy) / (K * 1.005) + 0.005));
      return {
        main: `Ideal: ${vIdeal.toFixed(3)} V | AD633: ${vReal.toFixed(3)} V`,
        formula: 'Vout = (Vx × Vy) / K',
        substituted: `(${Vx} × ${Vy}) / ${K}`,
        steps: [
          `Signed Quadrant: Vx ${Vx >= 0 ? '≥ 0' : '< 0'}, Vy ${Vy >= 0 ? '≥ 0' : '< 0'}`,
          `Ideal Multiplier: Vout = ${vIdeal.toFixed(4)} V`,
          `AD633 IC Practical (±${vSat.toFixed(1)} V rails, 5 mV offset, ~0.5% scale err): ${vReal.toFixed(4)} V`
        ]
      };
    }
  },
  {
    id: 'op_amp_gain', name: 'Op-Amp Gain (Inverting / Non-Inv / Diff)',
    fields: [
      { key: 'topo', label: 'Topology', type: 'select', default: 'inverting', options: [
        { value: 'inverting', label: 'Inverting (−Rf/R1)' },
        { value: 'non_inverting', label: 'Non-Inverting (1 + Rf/R1)' },
        { value: 'differential', label: 'Differential (V2 − V1)·Rf/R1' }
      ] },
      { key: 'r1', label: 'R1 (Ω)', default: 10000 },
      { key: 'rf', label: 'Rf (Ω)', default: 47000 },
      { key: 'v1', label: 'V1 / Vin (V)', default: 1.0 },
      { key: 'v2', label: 'V2 (V, Differential)', default: 2.5 }
    ],
    compute: ({ topo, r1, rf, v1, v2 }) => {
      const R1 = Math.max(1, Number(r1)), Rf = Number(rf), V1 = Number(v1), V2 = Number(v2);
      if (topo === 'non_inverting') {
        const av = 1 + Rf / R1;
        return { main: `Av = +${av.toFixed(2)}, Vout = ${(av * V1).toFixed(3)} V`, formula: 'Av = 1 + Rf/R1', substituted: `1 + ${Rf}/${R1}`, steps: [`Gain = ${av.toFixed(3)} V/V`, `Vout = ${av.toFixed(3)} × ${V1} = ${(av * V1).toFixed(3)} V`] };
      }
      if (topo === 'differential') {
        const av = Rf / R1;
        const vo = av * (V2 - V1);
        return { main: `Vout = ${vo.toFixed(3)} V (Ad = ${av.toFixed(2)})`, formula: 'Vout = (Rf/R1)·(V2 − V1)', substituted: `(${Rf}/${R1})·(${V2} − ${V1})`, steps: [`Difference V2−V1 = ${(V2 - V1).toFixed(3)} V`, `Vout = ${vo.toFixed(3)} V`] };
      }
      const av = -(Rf / R1);
      return { main: `Av = ${av.toFixed(2)}, Vout = ${(av * V1).toFixed(3)} V`, formula: 'Av = −Rf/R1', substituted: `−${Rf}/${R1}`, steps: [`180° inverted gain = ${av.toFixed(3)} V/V`, `Vout = ${(av * V1).toFixed(3)} V`] };
    }
  },
  {
    id: 'rlc_resonance', name: 'RLC Resonance, Q & Bandwidth',
    fields: [
      { key: 'r', label: 'Resistance R (Ω)', default: 100 },
      { key: 'lMh', label: 'Inductance L (mH)', default: 25 },
      { key: 'cNf', label: 'Capacitance C (nF)', default: 1000 }
    ],
    compute: ({ r, lMh, cNf }) => {
      const R = Math.max(0.1, Number(r)), L = Number(lMh) * 1e-3, C = Number(cNf) * 1e-9;
      const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
      const q = (1 / R) * Math.sqrt(L / C);
      const bw = f0 / q;
      return { main: `f0 = ${formatSI(f0, 'Hz')} | Q = ${q.toFixed(2)}`, formula: 'f0 = 1/(2π√(LC)), Q = (1/R)√(L/C)', substituted: `L=${lMh}mH, C=${cNf}nF, R=${R}Ω`, steps: [`f0 = ${formatSI(f0, 'Hz')}`, `Quality Factor Q = ${q.toFixed(3)}`, `-3 dB Bandwidth BW = f0 / Q = ${formatSI(bw, 'Hz')}`] };
    }
  },
  {
    id: 'adc_dac_calc', name: 'ADC Quantization & R-2R DAC',
    fields: [
      { key: 'bits', label: 'Resolution N (bits)', default: 8 },
      { key: 'vref', label: 'Reference Vref (V)', default: 5 },
      { key: 'vin', label: 'Analog Vin (V)', default: 3.1 }
    ],
    compute: ({ bits, vref, vin }) => {
      const N = Math.max(1, Math.min(16, Math.round(Number(bits)))), Vref = Number(vref), Vin = Number(vin);
      const levels = Math.pow(2, N) - 1;
      const lsb = Vref / levels;
      const code = Math.max(0, Math.min(levels, Math.round((Vin / Vref) * levels)));
      const vq = code * lsb;
      return { main: `Code: ${code} (0b${code.toString(2).padStart(Math.min(8, N), '0')}) → ${vq.toFixed(4)} V`, formula: '1 LSB = Vref / (2^N − 1)', substituted: `${Vref} / ${levels}`, steps: [`1 LSB = ${(lsb * 1000).toFixed(3)} mV`, `Digital code = ${code}`, `Quantized DAC Vout = ${vq.toFixed(4)} V (err = ${((vq - Vin) * 1000).toFixed(3)} mV)`] };
    }
  }
];

function computeMultiplierCalc(N, { vrms, vf, iLoadMa, f, cUf }) {
  const vp = Number(vrms) * Math.SQRT2;
  const vIdeal = N * vp;
  const diodeDrop = N * Number(vf);
  const iLoad = Number(iLoadMa) / 1000;
  const C = Number(cUf) * 1e-6;
  const nStages = N / 2;
  const deltaV = (iLoad / (Number(f) * C)) * ((2 / 3) * Math.pow(nStages, 3) + 0.5 * Math.pow(nStages, 2));
  const vPractical = Math.max(0, vIdeal - diodeDrop - deltaV);
  return {
    main: `Ideal: ${vIdeal.toFixed(2)} V | Practical: ${vPractical.toFixed(2)} V`,
    formula: `V_out = ${N}·Vp - ${N}·Vf - ΔV_load`,
    substituted: `${vIdeal.toFixed(2)} - ${diodeDrop.toFixed(2)} - ${deltaV.toFixed(2)}`,
    steps: [
      `AC Peak Vp = √2 × ${vrms} = ${vp.toFixed(2)} V`,
      `Ideal open-circuit ${N}× output = ${vIdeal.toFixed(2)} V`,
      `Diode conduction loss (${N} × ${vf} V) = ${diodeDrop.toFixed(2)} V`,
      `Capacitive regulation drop at ${iLoadMa} mA = ${deltaV.toFixed(2)} V → Practical Vout = ${vPractical.toFixed(2)} V`
    ]
  };
}

export const DIGITAL_CALCULATORS = [
  {
    id: 'number_conversion', name: 'Number System Conversion',
    fields: [
      { key: 'value', label: 'Input Value', type: 'text', default: '42' },
      { key: 'base', label: 'Input Base', type: 'select', default: '10', options: [{ value: '10', label: 'Decimal (Base 10)' }, { value: '2', label: 'Binary (Base 2)' }, { value: '8', label: 'Octal (Base 8)' }, { value: '16', label: 'Hexadecimal (Base 16)' }] }
    ],
    compute: ({ value, base }) => {
      const dec = parseInt(String(value).trim(), Number(base));
      if (Number.isNaN(dec) || dec < 0) return { main: 'Invalid input for selected base', formula: 'Base-N Positional Weights', substituted: `${value} (base ${base})`, steps: ['Enter a valid non-negative integer for the selected base.'] };
      return {
        main: `BIN: ${dec.toString(2)} | OCT: ${dec.toString(8)} | DEC: ${dec} | HEX: ${dec.toString(16).toUpperCase()}`,
        formula: 'N = Σ d_i × b^i',
        substituted: `${value} (base ${base}) → ${dec} (base 10)`,
        steps: [`Decimal: ${dec}`, `Binary (8-bit padded): ${dec.toString(2).padStart(8, '0')}`, `Octal: ${dec.toString(8)}`, `Hexadecimal: 0x${dec.toString(16).toUpperCase()}`]
      };
    }
  },
  {
    id: 'binary_addition', name: 'Binary Addition',
    fields: [
      { key: 'a', label: 'Binary A', type: 'text', default: '1011' },
      { key: 'b', label: 'Binary B', type: 'text', default: '0110' }
    ],
    compute: ({ a, b }) => {
      const da = parseInt(a, 2), db = parseInt(b, 2);
      if (Number.isNaN(da) || Number.isNaN(db)) return { main: 'Invalid binary digits', formula: 'A + B', substituted: `${a} + ${b}`, steps: ['Use only 0 and 1.'] };
      const sum = da + db;
      return { main: `${sum.toString(2)} (Dec: ${sum})`, formula: 'Bitwise Sum = A ⊕ B ⊕ Cin', substituted: `${a}₂ (${da}) + ${b}₂ (${db})`, steps: [`A = ${da}₁₀, B = ${db}₁₀`, `Sum = ${sum}₁₀ = ${sum.toString(2)}₂`] };
    }
  },
  {
    id: 'binary_subtraction', name: "Binary Subtraction (2's Complement)",
    fields: [
      { key: 'a', label: 'Minuend A (Binary)', type: 'text', default: '1010' },
      { key: 'b', label: 'Subtrahend B (Binary)', type: 'text', default: '0101' }
    ],
    compute: ({ a, b }) => {
      const da = parseInt(a, 2), db = parseInt(b, 2);
      if (Number.isNaN(da) || Number.isNaN(db)) return { main: 'Invalid binary digits', formula: "A - B = A + (2's comp of B)", substituted: `${a} - ${b}`, steps: ['Use only 0 and 1.'] };
      const diff = da - db;
      const width = Math.max(a.length, b.length, 4);
      const mask = (1 << width) - 1;
      const twosB = ((~db + 1) & mask).toString(2).padStart(width, '0');
      return {
        main: `${diff >= 0 ? diff.toString(2) : '-' + Math.abs(diff).toString(2)} (Dec: ${diff})`,
        formula: "A - B = A + (~B + 1)",
        substituted: `${da} - ${db} (2's comp of B = ${twosB})`,
        steps: [`1's complement of B = ${((~db) & mask).toString(2).padStart(width, '0')}`, `2's complement of B = ${twosB}`, `A + 2's comp(B) → Decimal result = ${diff}`]
      };
    }
  },
  {
    id: 'boolean_simplification', name: 'Boolean Simplification (Minterms)',
    fields: [
      { key: 'vars', label: 'Variables (2, 3, or 4)', default: 3 },
      { key: 'minterms', label: 'Minterms Σm (comma-separated)', type: 'text', default: '0, 2, 4, 6' }
    ],
    compute: ({ vars, minterms }) => {
      const n = Math.max(2, Math.min(4, Number(vars) || 3));
      const cells = Array(1 << n).fill(0);
      String(minterms).split(',').map((s) => parseInt(s.trim(), 10)).filter((m) => m >= 0 && m < (1 << n)).forEach((m) => { cells[m] = 1; });
      const solved = solveKMap(n, cells, 'SOP');
      return { main: `F = ${solved.expression}`, formula: 'Quine-McCluskey SOP Minimization', substituted: `Σm(${minterms})`, steps: solved.steps };
    }
  },
  {
    id: 'truth_table_gen', name: 'Truth Table Generator',
    fields: [
      { key: 'gate', label: 'Circuit', type: 'select', default: 'FULL_ADDER', options: [
        { value: 'AND', label: 'AND Gate' }, { value: 'OR', label: 'OR Gate' }, { value: 'XOR', label: 'XOR Gate' },
        { value: 'HALF_ADDER', label: 'Half Adder' }, { value: 'FULL_ADDER', label: 'Full Adder' }, { value: 'FULL_SUBTRACTOR', label: 'Full Subtractor' }
      ] }
    ],
    compute: ({ gate }) => {
      const tt = generateTruthTable(gate);
      const lines = tt.rows.map((r) => `${Object.entries(r.inputs).map(([k, v]) => `${k}=${v}`).join(' ')} → ${Object.entries(r.outputs).map(([k, v]) => `${k}=${v}`).join(' ')}`);
      return { main: `${tt.rows.length} Truth Table Rows Generated`, formula: `Headers: ${tt.headers.join(' | ')}`, substituted: gate, steps: lines };
    }
  },
  {
    id: 'kmap_calc', name: 'K-Map SOP & POS Simplifier',
    fields: [
      { key: 'vars', label: 'Variables (2–4)', default: 4 },
      { key: 'minterms', label: 'Minterms Σm', type: 'text', default: '0, 1, 2, 5, 8, 9, 10' },
      { key: 'dontCares', label: "Don't Cares Σd", type: 'text', default: '7, 15' }
    ],
    compute: ({ vars, minterms, dontCares }) => {
      const n = Math.max(2, Math.min(4, Number(vars) || 4));
      const cells = Array(1 << n).fill(0);
      String(minterms).split(',').map((s) => parseInt(s.trim(), 10)).filter((m) => m >= 0 && m < (1 << n)).forEach((m) => { cells[m] = 1; });
      String(dontCares).split(',').map((s) => parseInt(s.trim(), 10)).filter((m) => m >= 0 && m < (1 << n)).forEach((m) => { if (cells[m] === 0) cells[m] = 'X'; });
      const sop = solveKMap(n, cells, 'SOP');
      const pos = solveKMap(n, cells, 'POS');
      return { main: `SOP: ${sop.expression} | POS: ${pos.expression}`, formula: 'SOP (1-groups) & POS (0-groups)', substituted: `Σm(${minterms}) + d(${dontCares})`, steps: [...sop.steps, `Minimal POS Form: F = ${pos.expression}`] };
    }
  },
  {
    id: 'half_adder_calc', name: 'Half Adder Calculator',
    fields: [{ key: 'a', label: 'Bit A (0 or 1)', default: 1 }, { key: 'b', label: 'Bit B (0 or 1)', default: 1 }],
    compute: ({ a, b }) => {
      const A = Number(a) ? 1 : 0, B = Number(b) ? 1 : 0;
      const res = evaluateCombinational('HALF_ADDER', { A, B });
      return { main: `Sum = ${res.outputs.Sum}, Carry = ${res.outputs.Carry}`, formula: 'Sum = A ⊕ B, Carry = A · B', substituted: `A=${A}, B=${B}`, steps: [`Sum = ${A} ⊕ ${B} = ${res.outputs.Sum}`, `Carry = ${A} · ${B} = ${res.outputs.Carry}`] };
    }
  },
  {
    id: 'full_adder_calc', name: 'Full Adder Calculator',
    fields: [{ key: 'a', label: 'Bit A (0/1)', default: 1 }, { key: 'b', label: 'Bit B (0/1)', default: 1 }, { key: 'cin', label: 'Carry In Cin (0/1)', default: 1 }],
    compute: ({ a, b, cin }) => {
      const A = Number(a) ? 1 : 0, B = Number(b) ? 1 : 0, Cin = Number(cin) ? 1 : 0;
      const res = evaluateCombinational('FULL_ADDER', { A, B, Cin });
      return { main: `Sum = ${res.outputs.Sum}, Carry = ${res.outputs.Carry}`, formula: 'Sum = A ⊕ B ⊕ Cin, Carry = AB + ACin + BCin', substituted: `A=${A}, B=${B}, Cin=${Cin}`, steps: [`A ⊕ B = ${res.internals.A_xor_B}`, `Sum = (A ⊕ B) ⊕ Cin = ${res.outputs.Sum}`, `Carry = (${A}·${B}) + (${A}·${Cin}) + (${B}·${Cin}) = ${res.outputs.Carry}`] };
    }
  },
  {
    id: 'half_subtractor_calc', name: 'Half Subtractor Calculator',
    fields: [{ key: 'a', label: 'Bit A (0/1)', default: 0 }, { key: 'b', label: 'Bit B (0/1)', default: 1 }],
    compute: ({ a, b }) => {
      const A = Number(a) ? 1 : 0, B = Number(b) ? 1 : 0;
      const res = evaluateCombinational('HALF_SUBTRACTOR', { A, B });
      return { main: `Diff = ${res.outputs.Diff}, Borrow = ${res.outputs.Borrow}`, formula: "Diff = A ⊕ B, Borrow = A' · B", substituted: `A=${A}, B=${B}`, steps: [`Diff = ${A} ⊕ ${B} = ${res.outputs.Diff}`, `Borrow = (${A}') · ${B} = ${res.outputs.Borrow}`] };
    }
  },
  {
    id: 'full_subtractor_calc', name: 'Full Subtractor Calculator',
    fields: [{ key: 'a', label: 'Bit A (0/1)', default: 0 }, { key: 'b', label: 'Bit B (0/1)', default: 1 }, { key: 'bin', label: 'Borrow In Bin (0/1)', default: 1 }],
    compute: ({ a, b, bin }) => {
      const A = Number(a) ? 1 : 0, B = Number(b) ? 1 : 0, Bin = Number(bin) ? 1 : 0;
      const res = evaluateCombinational('FULL_SUBTRACTOR', { A, B, Bin });
      return { main: `Diff = ${res.outputs.Diff}, Borrow Out = ${res.outputs.Bout}`, formula: "Diff = A ⊕ B ⊕ Bin, Bout = A'B + (A⊕B)'Bin", substituted: `A=${A}, B=${B}, Bin=${Bin}`, steps: [`A ⊕ B = ${res.internals.A_xor_B}`, `Diff = ${res.outputs.Diff}`, `Borrow Out = ${res.outputs.Bout}`] };
    }
  }
];
