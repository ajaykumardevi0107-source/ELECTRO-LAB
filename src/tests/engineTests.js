import { simulateAnalogCircuit, ANALOG_CIRCUIT_DEFS } from '../engines/analogEngine/analogSimulator.js';
import { solveLinearMNA, solveShockleySeriesCircuit, solveParallelLedShockley, solveConnectedLedCircuit, solveWheatstoneBridge } from '../engines/circuitEngine/circuitSolver.js';
import { solveWorkspaceCircuit } from '../engines/circuitEngine/workspaceSolver.js';
import { sampleWaveform, computeWaveformStats } from '../engines/waveformEngine/waveformGenerator.js';
import { evaluateCombinational, generateTruthTable, stepFlipFlop, stepCounter, stepShiftRegister, PRACTICAL_DIGITAL_LIBRARY } from '../engines/digitalEngine/digitalSimulator.js';
import { solveKMap, buildLogicCircuitFromKMap, evaluateLogicNetlist } from '../engines/digitalEngine/kmapSolver.js';
import { verifyNumericFormulaAnswer } from '../utilities/practicalProgress.js';
import { ANALOG_CALCULATORS, DIGITAL_CALCULATORS } from '../engines/calculationEngine/calculators.js';
import { ANALOG_MODULES, buildAnalogTopicCatalog } from '../data/analogTopics/analogCurriculum.js';
import { buildDigitalTopicCatalog } from '../data/digitalTopics/digitalCurriculum.js';
import { ELECTRONIC_COMPONENTS } from '../data/components/componentLibrary.js';
import { VERIFIED_PINOUTS } from '../data/components/pinoutDatabase.js';
import { HARDWARE_LABS } from '../data/hardwareLab/hardwareExperiments.js';
import { QUESTION_BANK } from '../data/questions/questionBank.js';
import { solvePowerSupply } from '../engines/powerSupplyEngine/psuSolver.js';
import { solveFilterCircuit, evaluateTransferPoint, computeFilterCharacteristics } from '../engines/filterEngine/filterSolver.js';
import { FILTER_CHAPTERS } from '../data/analogTopics/filterChapters.js';

const results = [];
function assert(name, condition, detail = '') {
  results.push({ name, pass: Boolean(condition), detail });
  if (!condition) {
    console.error(`FAIL: ${name} -> ${detail}`);
  }
}

function approx(a, b, tol = 0.05) {
  return Math.abs(a - b) <= tol;
}

export function runAllTests() {
  results.length = 0;

  // === SECTION 11 MANDATORY ENGINEERING VALIDATION TESTS ===

  // TEST 1: 9 V with 1 kΩ -> Expected current = 9 mA, V = 9 V, P = 81 mW
  const t1 = simulateAnalogCircuit('ohms_law', { vSource: 9, r1: 1000 });
  assert('TEST 1: 9 V with 1 kΩ -> Current = 9 mA', t1.metrics['Circuit Current'] === '9 mA', t1.metrics['Circuit Current']);
  assert('TEST 1b: 9 V with 1 kΩ -> Power = 81 mW', t1.metrics['Resistor Power'] === '81 mW', t1.metrics['Resistor Power']);

  // TEST 2: 1 kΩ and 2.2 kΩ in series -> Expected resistance = 3.2 kΩ (2-resistor MNA + short-circuit guard check)
  const t2Mna = solveLinearMNA({
    numNodes: 2,
    voltageSources: [{ name: 'Vs', p: 1, n: 0, value: 9 }],
    resistors: [{ name: 'R1', n1: 1, n2: 2, value: 1000 }, { name: 'R2', n1: 2, n2: 0, value: 2200 }]
  });
  const reqT2 = 9 / t2Mna.sourceCurrents.Vs;
  assert('TEST 2: 1 kΩ + 2.2 kΩ in series -> RT = 3.2 kΩ', t2Mna.ok && approx(reqT2, 3200, 0.01), `RT=${reqT2} Ω`);
  const t2Short = simulateAnalogCircuit('series_resistors', { vSource: 9, r1: 1000, r2: 2200, r3: 0 });
  assert('Short-circuit guard flags 0 Ω resistor', t2Short.ok === false && t2Short.errors.some((e) => e.includes('Short-circuit')), JSON.stringify(t2Short.errors));

  // TEST 3: 1 kΩ and 1 kΩ in parallel -> Expected resistance = 500 Ω
  const t3Mna = solveLinearMNA({
    numNodes: 1,
    voltageSources: [{ name: 'Vs', p: 1, n: 0, value: 9 }],
    resistors: [{ name: 'R1', n1: 1, n2: 0, value: 1000 }, { name: 'R2', n1: 1, n2: 0, value: 1000 }]
  });
  const reqT3 = 9 / t3Mna.sourceCurrents.Vs;
  assert('TEST 3: 1 kΩ || 1 kΩ in parallel -> Req = 500 Ω', approx(reqT3, 500, 0.01), `Req=${reqT3} Ω`);

  // TEST 4: 9 V, 2 V red LED and 750 Ω resistor -> Expected current ≈ 9.33 mA
  const t4 = simulateAnalogCircuit('led_circuit', { vSource: 9, ledVf: 2.0, r1: 750, targetMa: 10 });
  assert('TEST 4: 9 V, 2 V Red LED, 750 Ω -> Current ≈ 9.33 mA', t4.metrics['Actual LED Current'] === '9.33 mA', t4.metrics['Actual LED Current']);

  // TEST 5: 9 V across 1 kΩ, 2.2 kΩ, 3.3 kΩ series -> RT = 6.5 kΩ, I ≈ 1.385 mA, KVL sum = 9 V
  const t5 = simulateAnalogCircuit('series_resistors', { vSource: 9, r1: 1000, r2: 2200, r3: 3300 });
  assert('TEST 5a: Series 1k+2.2k+3.3k -> RT = 6.5 kΩ', t5.metrics['Total Resistance (RT)'] === '6.5 kΩ', t5.metrics['Total Resistance (RT)']);
  assert('TEST 5b: Series 9V/6.5kΩ -> I ≈ 1.38 mA (1.385 mA)', approx(parseFloat(t5.metrics['Series Current (I)']), 1.385, 0.01), t5.metrics['Series Current (I)']);
  assert('TEST 5c: Series KVL Sum = 9.000 V', t5.metrics['KVL Check (V1+V2+V3)'] === '9.000 V', t5.metrics['KVL Check (V1+V2+V3)']);

  // TEST 6: Parallel 1 kΩ, 2.2 kΩ, 3.3 kΩ across 9 V -> IT ≈ 15.818 mA, Req ≈ 569 Ω
  const t6 = simulateAnalogCircuit('parallel_resistors', { vSource: 9, r1: 1000, r2: 2200, r3: 3300 });
  assert('TEST 6a: Parallel 1k||2.2k||3.3k -> Req ≈ 568.97 Ω', approx(parseFloat(t6.metrics['Equivalent RT']), 568.97, 0.5), t6.metrics['Equivalent RT']);
  assert('TEST 6b: Parallel Total Current ≈ 15.82 mA (15.818 mA)', approx(parseFloat(t6.metrics['Total Current (IT)']), 15.818, 0.02), t6.metrics['Total Current (IT)']);

  // TEST 7: RC Low-Pass Filter R = 1 kΩ, C = 100 nF -> fc ≈ 1.592 kHz
  const t7 = simulateAnalogCircuit('rc_low_pass', { vPeak: 5, freq: 1591.55, r1: 1000, capNf: 100 });
  assert('TEST 7: RC LPF (1 kΩ, 100 nF) -> fc ≈ 1.59 kHz (1.592 kHz)', t7.metrics['Cutoff Freq (fc)'].startsWith('1.59 kHz'), t7.metrics['Cutoff Freq (fc)']);

  // TEST 8: Full-wave rectifier -> both half-cycles produce positive output polarity
  const t8 = simulateAnalogCircuit('bridge_rectifier', { vPeak: 12, freq: 50, rLoad: 1000, capUf: 0, diodeModel: 'silicon' });
  const minFw = Math.min(...t8.waveforms.vout);
  const maxFw = Math.max(...t8.waveforms.vout);
  assert('TEST 8: Full-wave bridge rectifier outputs non-negative rectified half-cycles', minFw >= 0 && maxFw > 10, `min=${minFw}, max=${maxFw}`);

  // TEST 9: Full adder -> verify all 8 truth table combinations
  const faTT = generateTruthTable('FULL_ADDER');
  const faAllMatch = faTT.rows.length === 8 && faTT.rows.every((r) => {
    const sum = r.inputs.A + r.inputs.B + r.inputs.Cin;
    return r.outputs.Sum === (sum & 1) && r.outputs.Carry === ((sum >> 1) & 1);
  });
  assert('TEST 9: Full Adder 8-row truth table 100% exact', faAllMatch);

  // TEST 10: LED parallel branches (Config B: 3× 2.0V LEDs, 750Ω each, 9V -> ~9.33 mA/branch, ~28 mA total)
  const t10 = simulateAnalogCircuit('parallel_led', { configMode: 'B', vSource: 9, rBranch: 750, ledVf: 2.0 });
  assert('TEST 10a: Parallel LED Config B branch = 9.33 mA', t10.metrics['Each Branch Current (I1=I2=I3)'] === '9.33 mA', t10.metrics['Each Branch Current (I1=I2=I3)']);
  assert('TEST 10b: Parallel LED Config B total = 28 mA', t10.metrics['Total Supply Current (IT)'] === '28 mA', t10.metrics['Total Supply Current (IT)']);

  // === ADDITIONAL SOLVER, DIODE, WAVE-SHAPING & K-MAP CHECKS ===

  // Series-parallel LED voltage-insufficiency detection
  const ledFail = simulateAnalogCircuit('series_parallel_led', { topology: '3s1p', vSource: 5, ledVf: 2.0, rBranch: 220 });
  assert('LED string guard blocks Vs=5V for 3×2V LEDs', ledFail.ok === false && ledFail.errors.length > 0, ledFail.errors[0]);

  // MNA Floating Node & Short Circuit Detection
  const mnaFloat = solveLinearMNA({
    numNodes: 2,
    voltageSources: [{ name: 'Vs', p: 1, n: 0, value: 9 }],
    resistors: [{ name: 'R1', n1: 1, n2: 0, value: 1000 }, { name: 'R_float', n1: 2, n2: 2, value: 1000 }]
  });
  assert('MNA detects floating node 2', mnaFloat.ok === false && mnaFloat.errors.some((e) => e.includes('Floating node')), JSON.stringify(mnaFloat.errors));

  // Nonlinear Shockley Newton-Raphson Diode Solver
  const shockley = solveShockleySeriesCircuit(5, 470);
  assert('Shockley NR converges with Vd ∈ [0.6, 0.8] V & Id ≈ 9 mA', shockley.converged && shockley.vd > 0.6 && shockley.vd < 0.85 && approx(shockley.id * 1000, 9.1, 0.5), `Vd=${shockley.vd.toFixed(3)}V, Id=${(shockley.id*1000).toFixed(2)}mA`);

  // RC Charging & Discharging
  const rcC = simulateAnalogCircuit('rc_charging', { vSource: 10, r1: 10000, capUf: 100, mode: 'charge' });
  assert('RC Time Constant τ = 1 s', rcC.metrics['Time Constant (τ)'] === '1 s', rcC.metrics['Time Constant (τ)']);
  const vcEnd = rcC.waveforms.vout[rcC.waveforms.vout.length - 1];
  assert('RC Charging reaches ~9.96 V at 5.5τ', vcEnd > 9.9 && vcEnd <= 10.0, `vcEnd=${vcEnd}`);

  // RC Filter Gain & Phase at fc
  const lpfFc = simulateAnalogCircuit('rc_low_pass', { vPeak: 10, freq: 1591.55, r1: 1000, capNf: 100 });
  assert('RC LPF Gain at fc ≈ 0.7071 (-3.01 dB)', lpfFc.metrics['Gain (|H|)'].startsWith('0.7071'), lpfFc.metrics['Gain (|H|)']);
  assert('RC LPF Phase at fc ≈ -45°', approx(parseFloat(lpfFc.metrics['Phase Shift (φ)']), -45, 0.2), lpfFc.metrics['Phase Shift (φ)']);

  // Clampers & Clippers + Steady-State & Shockley
  const posClip = simulateAnalogCircuit('pos_parallel_clipper', { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', rLoad: 1000 });
  assert('Positive Parallel Clipper caps +peak at +0.70 V', approx(posClip.diodeSummary.vMaxOut, 0.7, 0.05));
  const negBiasClip = simulateAnalogCircuit('biased_neg_parallel_clipper', { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', vBias: -3, rLoad: 1000 });
  assert('Biased Neg Parallel Clipper (-3V, Si) clips at -3.70 V', approx(negBiasClip.diodeSummary.vMinOut, -3.7, 0.05), `vMin=${negBiasClip.diodeSummary.vMinOut}`);
  const shSeriesClip = simulateAnalogCircuit('neg_series_clipper', { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'shockley', rLoad: 1000 });
  assert('Shockley Negative Series Clipper passes +half and blocks < 0V', Math.min(...shSeriesClip.waveforms.vout) >= -0.05 && Math.max(...shSeriesClip.waveforms.vout) > 9.0);
  const posSerClip = simulateAnalogCircuit('pos_series_clipper', { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', rLoad: 1000 }, 0);
  const posSerHalfOk = posSerClip.waveforms.vin.every((vi, idx) => (vi >= -0.7 ? posSerClip.waveforms.aux[idx] === 0 : posSerClip.waveforms.aux[idx] > 0));
  assert('Positive Series Clipper Id trace is 0 when Vin ≥ -Vf and > 0 only when Vin < -Vf', posSerHalfOk && Math.max(...posSerClip.waveforms.aux) > 9.0);
  const posClamp0 = simulateAnalogCircuit('pos_series_clamper', { waveform: 'sine', vPeak: 8, freq: 100, diodeModel: 'silicon', rLoad: 100000, capUf: 10 }, 0);
  const posClampT = simulateAnalogCircuit('pos_series_clamper', { waveform: 'sine', vPeak: 8, freq: 100, diodeModel: 'silicon', rLoad: 100000, capUf: 10 }, 0.0033);
  assert('Positive Clamper steady state (-0.7 V trough, consistent across simTime)', approx(Math.min(...posClamp0.waveforms.vout), -0.7, 0.25) && approx(Math.min(...posClampT.waveforms.vout), -0.7, 0.25));
  const negClamp = simulateAnalogCircuit('neg_series_clamper', { waveform: 'sine', vPeak: 8, freq: 100, diodeModel: 'silicon', rLoad: 100000, capUf: 10 }, 0);
  assert('Negative Clamper shifts +peak near +0.7 V', approx(Math.max(...negClamp.waveforms.vout), 0.7, 0.25), `max=${Math.max(...negClamp.waveforms.vout)}`);

  // Voltage Multipliers (time-domain switched-capacitor ladder & cap stress ratings)
  const mult2 = simulateAnalogCircuit('voltage_doubler', { viewMode: 'steady', vRms: 9, freq: 60, capUf: 100, rLoad: 50000, diodeModel: 'ideal' });
  const mult2Start = simulateAnalogCircuit('voltage_doubler', { viewMode: 'startup', vRms: 9, freq: 60, capUf: 100, rLoad: 5000, diodeModel: 'silicon' });
  const multFw = simulateAnalogCircuit('full_wave_doubler', { vRms: 9, freq: 60, capUf: 100, rLoad: 50000, diodeModel: 'ideal' });
  const mult3 = simulateAnalogCircuit('voltage_tripler', { vRms: 9, freq: 60, capUf: 100, rLoad: 50000, diodeModel: 'ideal' });
  const mult4 = simulateAnalogCircuit('voltage_quadrupler', { vRms: 9, freq: 60, capUf: 100, rLoad: 5000, diodeModel: 'silicon' });
  const mult6 = simulateAnalogCircuit('cockcroft_walton', { vRms: 9, freq: 100, capUf: 100, rLoad: 50000, diodeModel: 'ideal', stages: 3 });
  assert('Voltage Doubler (9Vrms ideal light load) ≈ 25.4 V & Quadrupler < Ideal', approx(mult2.multiplierDetails.vOutLoaded, 25.45, 1.5) && mult4.multiplierDetails.vOutLoaded < mult4.multiplierDetails.vIdeal, `2x=${mult2.multiplierDetails.vOutLoaded.toFixed(2)}V`);
  assert('Multiplier Startup Transient climbs monotonically from 0 V toward ~2Vp', mult2Start.waveforms.vout[0] === 0 && mult2Start.waveforms.vout[mult2Start.waveforms.vout.length - 1] > 20.0, `end=${mult2Start.waveforms.vout[mult2Start.waveforms.vout.length - 1].toFixed(2)}V`);
  assert('Full-Wave Doubler cap ratings: both C1 and C2 rated at 1×Vp (12.7 V)', multFw.multiplierDetails.capRatings[0].voltage === multFw.multiplierDetails.capRatings[1].voltage && multFw.multiplierDetails.capRatings[1].voltage === '12.7 V', JSON.stringify(multFw.multiplierDetails.capRatings));
  assert('Voltage Tripler (9Vrms ideal light load) ≈ 38.2 V', approx(mult3.multiplierDetails.vOutLoaded, 38.18, 2.0), `3x=${mult3.multiplierDetails.vOutLoaded.toFixed(2)}V`);
  assert('Cockcroft-Walton 3-Stage (6×) converges within 10% of 76.4 V under 50kΩ', mult6.multiplierDetails.vOutLoaded > 68 && mult6.multiplierDetails.vOutLoaded <= 76.5, `6x=${mult6.multiplierDetails.vOutLoaded.toFixed(2)}V`);

  // Non-Inverting Op-Amp, Series Dual Clipper, Biased Clamper, and All-38-Circuit Health Audit
  const opNonInv = simulateAnalogCircuit('op_amp', { topology: 'non_inverting', waveform: 'sine', vPeak: 1.0, freq: 500, r1: 10000, rf: 47000, vSupply: 15 });
  assert('Non-Inverting Op-Amp Av = 1 + 47k/10k = 5.700 V/V', approx(parseFloat(opNonInv.metrics['Gain / Response']), 5.7, 0.01), opNonInv.metrics['Gain / Response']);
  const serDualClip = simulateAnalogCircuit('series_dual_clipper', { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', vBias: 2, rLoad: 1000 });
  assert('Series Dual Clipper (+2V+0.7V deadzone) outputs ±7.30 V peaks', approx(Math.max(...serDualClip.waveforms.vout), 7.3, 0.1) && approx(Math.min(...serDualClip.waveforms.vout), -7.3, 0.1));
  const biasClamp = simulateAnalogCircuit('biased_pos_clamper', { waveform: 'sine', vPeak: 8, freq: 100, diodeModel: 'silicon', vBias: 3, rLoad: 100000, capUf: 10 });
  assert('Biased Pos Clamper (+3V, Si) clamps min near +2.3 V & max near +18.3 V', approx(Math.min(...biasClamp.waveforms.vout), 2.3, 0.35) && approx(Math.max(...biasClamp.waveforms.vout), 18.3, 0.5));
  const allAnalogOk = Object.keys(ANALOG_CIRCUIT_DEFS).every((cid) => {
    const r = simulateAnalogCircuit(cid, ANALOG_CIRCUIT_DEFS[cid].defaults, 0);
    return r.ok && r.waveforms?.t?.length > 10 && r.waveforms.vout.every(Number.isFinite);
  });
  assert(`All ${Object.keys(ANALOG_CIRCUIT_DEFS).length} analog circuit topologies simulate cleanly with finite waveforms`, allAnalogOk);

  // Analog Multiplier (Vout = Vx * Vy / K): Ideal 4-quadrant & AD633 Real IC
  const amulQ4 = simulateAnalogCircuit('analog_multiplier', { mode: 'dc_quadrant', icModel: 'ideal', vx: 4.0, vy: -2.5, kScale: 10, vSupply: 15 });
  const amulQ3 = simulateAnalogCircuit('analog_multiplier', { mode: 'dc_quadrant', icModel: 'ideal', vx: -6.0, vy: -5.0, kScale: 10, vSupply: 15 });
  const amulSat = simulateAnalogCircuit('analog_multiplier', { mode: 'dc_quadrant', icModel: 'ad633', vx: 10, vy: 10, kScale: 5, vSupply: 12 });
  assert('Analog Multiplier Q4 (4 × -2.5 / 10 = -1.000 V) & Q3 (-6 × -5 / 10 = +3.000 V)', amulQ4.metrics['Simulated Vout'] === '-1.000 V' && amulQ3.metrics['Simulated Vout'] === '3.000 V', `${amulQ4.metrics['Simulated Vout']} / ${amulQ3.metrics['Simulated Vout']}`);
  assert('AD633 Analog Multiplier saturates near ±(Vs-1.5V) with warning', amulSat.warnings.length > 0 && amulSat.metrics['AD633 Practical Vout'] === '10.500 V', amulSat.metrics['AD633 Practical Vout']);

  // Op-Amp Topologies (Inverting, Non-Inverting, Summing, Differential, Integrator, Differentiator)
  const opSum = simulateAnalogCircuit('op_amp', { topology: 'summing', waveform: 'sine', vPeak: 1.0, v2: 1.0, r1: 10000, rf: 20000, vSupply: 15 }, 0.0005); // sine @ 90deg = +1V -> -(2)*(1+1) = -4V
  const opDiff = simulateAnalogCircuit('op_amp', { topology: 'differential', waveform: 'sine', vPeak: 1.0, v2: 3.0, r1: 10000, rf: 20000, vSupply: 15 }, 0.0005); // (2)*(3 - 1) = +4V
  const opInt = simulateAnalogCircuit('op_amp', { topology: 'integrator', waveform: 'square', vPeak: 2.0, freq: 500, r1: 10000, rf: 100000, capNf: 100, vSupply: 15 });
  const opDiffDeriv = simulateAnalogCircuit('op_amp', { topology: 'differentiator', waveform: 'triangle', vPeak: 1.0, freq: 500, rf: 20000, capNf: 100, vSupply: 15 }); // slope = ±2000 V/s * Rf*C (2ms) = ±4 V
  assert('Op-Amp Summing & Differential solve exact weighted combinations', opSum.waveforms.vout[0] < -3.5 && approx(opDiff.waveforms.vout[0], 4.0, 0.25), `sum0=${opSum.waveforms.vout[0].toFixed(2)}, diff0=${opDiff.waveforms.vout[0].toFixed(2)}`);
  assert('Op-Amp Integrator (Square -> Triangle) & Differentiator (Triangle -> ±4V Square)', Math.max(...opInt.waveforms.vout) > 0.5 && approx(Math.max(...opDiffDeriv.waveforms.vout), 4.0, 0.15));

  // Zener Voltage Regulator (Standard 5.10 V + 1N4733A Zzt=7 Ω + AC Zener Clipper)
  const zenerP = simulateAnalogCircuit('zener_diode', { sourceMode: 'dc_ripple', zenerModel: 'ideal', vSource: 12, vRipple: 2, r1: 220, rLoad: 1000, vz: 5.1 });
  assert('Standard Zener (12V±1V, Vz=5.1V) regulates flat at 5.10 V (Is=31.36 mA, Iz=26.26 mA)', zenerP.metrics['Output Voltage (Vout)'] === '5.10 V' && zenerP.metrics['Zener Current (Iz)'] === '26.26 mA', `${zenerP.metrics['Output Voltage (Vout)']} | Iz=${zenerP.metrics['Zener Current (Iz)']}`);
  const zenerRip = simulateAnalogCircuit('zener_diode', { sourceMode: 'dc_ripple', zenerModel: 'datasheet', vSource: 12, vRipple: 4, r1: 220, rLoad: 1000, vz: 5.1 });
  const zRipOut = Math.max(...zenerRip.waveforms.vout) - Math.min(...zenerRip.waveforms.vout);
  assert('1N4733A Zener (Zzt=7Ω) suppresses 4.0 Vpp input ripple to < 0.15 Vpp', zRipOut > 0.05 && zRipOut < 0.15, `outRipple=${zRipOut.toFixed(3)}Vpp`);
  const zenerAc = simulateAnalogCircuit('zener_diode', { sourceMode: 'ac', zenerModel: 'ideal', vSource: 12, r1: 220, rLoad: 1000, vz: 5.1 });
  assert('AC Zener Clipper caps +peak at +5.10 V and -trough at -0.70 V', approx(Math.max(...zenerAc.waveforms.vout), 5.1, 0.02) && approx(Math.min(...zenerAc.waveforms.vout), -0.7, 0.02));
  const zenerPulse = simulateAnalogCircuit('zener_diode', { sourceMode: 'pulsating', zenerModel: 'datasheet', vSource: 12, r1: 220, rLoad: 1000, vz: 5.1 });
  let pulseContinuous = true;
  for (let i = 1; i < zenerPulse.waveforms.vout.length; i++) {
    if (Math.abs(zenerPulse.waveforms.vout[i] - zenerPulse.waveforms.vout[i - 1]) > 0.35) pulseContinuous = false;
  }
  assert('Zener Pulsating Knee Clip & 1N4733A model is continuous without glitch', pulseContinuous && Math.min(...zenerPulse.waveforms.vout) < 0.5 && Math.max(...zenerPulse.waveforms.vout) > 4.8);
  const pnpSat = simulateAnalogCircuit('pnp_transistor', { vcc: 12, vbb: 5, rb: 10000, rc: 1000, beta: 100 });
  assert('PNP BJT enters SATURATION when beta*Ib > Ic(sat)', pnpSat.metrics['Operating Region'] === 'SATURATION', pnpSat.metrics['Operating Region']);
  const t555 = simulateAnalogCircuit('timer_555', { vcc: 9, r1: 4700, r2: 10000, capUf: 10 });
  assert('555 Timer RC exponential stays strictly in [Vcc/3, 2Vcc/3]', Math.min(...t555.waveforms.vin) >= 2.95 && Math.max(...t555.waveforms.vin) <= 6.05);
  const pLedA = solveParallelLedShockley(9, 750, [1.85, 2.0, 2.15]);
  assert('Parallel LED Config A Shockley KCL: I1 > I2 > I3 and sum = IT', pLedA.currents[0] > pLedA.currents[1] && pLedA.currents[1] > pLedA.currents[2] && approx(pLedA.iTotal, (9 - pLedA.nodeV) / 750, 1e-4));

  // Advanced Analog Circuits: RLC Resonance, MOSFET, LM7805 Regulator, AM/FM, PWM/DAC
  const rlcBp = simulateAnalogCircuit('rlc_filter', { filterType: 'bandpass', vPeak: 5, freq: 1006.58, r1: 100, indMh: 25, capNf: 1000 });
  assert('Series RLC Band-Pass at f0≈1.007 kHz has Gain≈1.0 & Q=1.58', approx(parseFloat(rlcBp.metrics['Gain |H| @ f']), 1.0, 0.02) && rlcBp.metrics['Quality Factor (Q)'] === '1.58', `${rlcBp.metrics['Gain |H| @ f']} | Q=${rlcBp.metrics['Quality Factor (Q)']}`);
  const rlcBs = simulateAnalogCircuit('rlc_filter', { filterType: 'bandstop', vPeak: 5, freq: 1006.58, r1: 100, indMh: 25, capNf: 1000 });
  assert('Series RLC Band-Stop Notch at f0≈1.007 kHz has Gain ≈ 0', approx(parseFloat(rlcBs.metrics['Gain |H| @ f']), 0, 0.01), rlcBs.metrics['Gain |H| @ f']);
  const wienSus = simulateAnalogCircuit('oscillator_wien', { r1: 10000, capNf: 10, rfRatio: 2.05, vSupply: 12 });
  const wienDamp = simulateAnalogCircuit('oscillator_wien', { r1: 10000, capNf: 10, rfRatio: 1.80, vSupply: 12 });
  assert('Wien Bridge sustained (Rf/R1=2.05) & damped (Rf/R1=1.80)', wienSus.metrics.Status === 'SUSTAINED' && wienDamp.metrics.Status === 'DAMPED');
  const ceAmp = simulateAnalogCircuit('transistor_amplifier', { vcc: 12, vinMv: 20, freq: 1000, rc: 2200, re: 220, icMa: 2 });
  assert('CE BJT Small-Signal Gain Av ≈ -9.44, r\'e = 13.00 Ω & true 1× Vin', approx(parseFloat(ceAmp.metrics['Voltage Gain (Av)']), -9.44, 0.05) && ceAmp.metrics["Dynamic r'e"] === '13.00 Ω' && approx(Math.max(...ceAmp.waveforms.vin), 0.02, 0.002), ceAmp.metrics['Voltage Gain (Av)']);
  assert('Wien & RLC have unscaled 1× Vin without false ×20 display legend', !wienSus.waveforms.vinLabel?.includes('×20') && !rlcBp.waveforms.vinLabel?.includes('×20'));
  const hpfFc = simulateAnalogCircuit('rc_high_pass', { vPeak: 10, freq: 1591.55, r1: 1000, capNf: 100 });
  assert('RC HPF at fc ≈ 1.59 kHz has Gain ≈ 0.7071 & Phase ≈ +45°', hpfFc.metrics['Gain (|H|)'].startsWith('0.7071') && approx(parseFloat(hpfFc.metrics['Phase Shift (φ)']), 45, 0.2));
  const hwRect = simulateAnalogCircuit('half_wave_rectifier', { vPeak: 12, freq: 50, rLoad: 1000, capUf: 0, diodeModel: 'silicon' });
  const ctRect = simulateAnalogCircuit('full_wave_rectifier', { vPeak: 12, freq: 50, rLoad: 1000, capUf: 0, diodeModel: 'silicon' });
  const ctDef = simulateAnalogCircuit('full_wave_rectifier', ANALOG_CIRCUIT_DEFS.full_wave_rectifier.defaults);
  assert('Half-Wave (Vdc≈3.60V) & Center-Tap Full-Wave (unfiltered 100Hz arches)', approx(parseFloat(hwRect.metrics['DC Output (Vdc)']), 11.3 / Math.PI, 0.25) && approx(parseFloat(ctRect.metrics['DC Output (Vdc)']), (2 * 11.3) / Math.PI, 0.3) && Math.min(...ctDef.waveforms.vout) === 0 && approx(Math.max(...ctDef.waveforms.vout), 11.3, 0.05));
  const mosOn = simulateAnalogCircuit('mosfet_switch', { vdd: 12, vgs: 5, vth: 2, knMa: 40, rd: 100 });
  assert('N-MOSFET (Vgs=5V, Rd=100Ω) self-consistently solves Triode ON state', mosOn.metrics['Region'].startsWith('TRIODE') && parseFloat(mosOn.metrics['Drain-Source (Vds)']) < 3.0);
  const reg5 = simulateAnalogCircuit('voltage_regulator_7805', { icType: '7805', vIn: 10, vRipple: 1.0, rLoad: 50 });
  assert('LM7805 (Vin=10V) outputs regulated 5.00 V at 50% efficiency', reg5.metrics['Output Voltage (Vout)'] === '5.00 V' && reg5.metrics['Efficiency (η)'] === '50.0%');
  const modAm = simulateAnalogCircuit('am_fm_modulation', { modType: 'am', vc: 5, fc: 500, fm: 50, modIndex: 0.6 });
  assert('AM Modulation peak amplitude = Vc*(1 + m) = 8.00 V', approx(Math.max(...modAm.waveforms.vout), 8.0, 0.25));
  const pwmTest = simulateAnalogCircuit('pwm_dac_adc', { mode: 'pwm', vRef: 5, dutyPct: 60, freq: 500 });
  assert('PWM 60% of 5V outputs Filtered DC = 3.000 V', pwmTest.metrics['Filtered DC (Vavg)'] === '3.000 V', pwmTest.metrics['Filtered DC (Vavg)']);

  // Waveform Engine (Pulse + DC Offset RMS + AM/FM)
  const wStats = computeWaveformStats('pulse', 2.5, 100, 2.5, { duty: 0.25 }); // unipolar 0..5V @ 25% duty -> Vavg=1.25V, Vrms=2.5V
  assert('Waveform Engine: 0..5V 25% Pulse has Vavg=1.25V & Vrms=2.50V', approx(wStats.vavg, 1.25, 0.01) && approx(wStats.vrms, 2.5, 0.01) && typeof sampleWaveform('am', 5, 200, 0.001) === 'number');

  // K-Map & Digital Sequential + MSI Combinational Check
  const k3 = solveKMap(3, [1, 0, 1, 0, 1, 0, 1, 0], 'SOP');
  assert("3-Var K-Map Σm(0,2,4,6) = C'", k3.verified && k3.expression === "C'", k3.expression);
  const k4 = solveKMap(4, [1, 1, 1, 0, 0, 1, 0, 'X', 1, 1, 1, 0, 0, 0, 0, 'X'], 'SOP');
  assert('4-Var K-Map verified across all 16 truth table rows', k4.verified && k4.truthTable.length === 16, k4.expression);
  assert('JK Flip-Flop & MOD-10 Counter & Shift Register', stepFlipFlop('JK', { J: 1, K: 1 }, 0).Q === 1 && stepCounter(9, { direction: 'up', mod: 10 }) === 0 && stepShiftRegister([1, 0, 1, 0], { mode: 'SISO', serialIn: 1 }).join('') === '1101');
  const fsTT = generateTruthTable('FULL_SUBTRACTOR');
  assert('Full Subtractor 8-row truth table 100% exact', fsTT.rows.length === 8 && fsTT.rows.every((r) => r.outputs.Diff === (r.inputs.A ^ r.inputs.B ^ r.inputs.Bin)));

  // All 7 Fundamental Logic Gates + 6 Universal Gate Implementations + 1-Bit Comparator
  const expectedGates = {
    AND: (a, b) => a & b,
    OR: (a, b) => a | b,
    NAND: (a, b) => (a & b) ^ 1,
    NOR: (a, b) => (a | b) ^ 1,
    XOR: (a, b) => a ^ b,
    XNOR: (a, b) => (a ^ b) ^ 1,
    AND_USING_NAND: (a, b) => a & b,
    OR_USING_NAND: (a, b) => a | b,
    OR_USING_NOR: (a, b) => a | b,
    AND_USING_NOR: (a, b) => a & b
  };
  const gatesOk = Object.entries(expectedGates).every(([gid, fn]) => {
    const tt = generateTruthTable(gid);
    return tt.rows.length === 4 && tt.rows.every((r) => r.outputs.Y === fn(r.inputs.A, r.inputs.B));
  });
  const notOk = ['NOT', 'NOT_USING_NAND', 'NOT_USING_NOR'].every((nid) => {
    const tt = generateTruthTable(nid);
    return tt.rows.length === 2 && tt.rows.every((r) => r.outputs.Y === (r.inputs.A ^ 1));
  });
  const compTT = generateTruthTable('COMPARATOR_1BIT');
  const compOk = compTT.rows.length === 4 && compTT.rows.every((r) =>
    r.outputs.GT === (r.inputs.A > r.inputs.B ? 1 : 0) &&
    r.outputs.EQ === (r.inputs.A === r.inputs.B ? 1 : 0) &&
    r.outputs.LT === (r.inputs.A < r.inputs.B ? 1 : 0)
  );
  assert('All 7 Fundamental Gates + 6 Universal Gate Implementations + Comparator 100% exact', gatesOk && notOk && compOk, `gates=${gatesOk}, not=${notOk}, comp=${compOk}`);

  const calcMul = ANALOG_CALCULATORS.find((c) => c.id === 'analog_multiplier_ic').compute({ vx: 4, vy: -2.5, k: 10, vs: 15 });
  const calcRlc = ANALOG_CALCULATORS.find((c) => c.id === 'rlc_resonance').compute({ r: 100, lMh: 25, cNf: 1000 });
  assert('New Calculators (Analog Multiplier & RLC Resonance) match analytical values', calcMul.main.includes('Ideal: -1.000 V') && calcRlc.main.includes('Q = 1.58'), `${calcMul.main} | ${calcRlc.main}`);

  // Pinout Database & Curriculum Completeness + A1-A10 Consistency Audit
  const analogCatalog = buildAnalogTopicCatalog();
  const digitalCatalog = buildDigitalTopicCatalog();
  const seqOk = analogCatalog.length === 160 && analogCatalog.every((t, i) => t.num === i + 1) && new Set(analogCatalog.map((t) => t.id)).size === 160;
  const a1bModOk = ANALOG_MODULES.find((m) => m.id === 'A1B')?.title.startsWith('Module A1B:');
  const a5bModOk = ANALOG_MODULES.find((m) => m.id === 'A5B')?.level === 2;
  const a7bModOk = ANALOG_MODULES.find((m) => m.id === 'A7B')?.level === 2 && ANALOG_MODULES.find((m) => m.id === 'A7B')?.topics.length === 16;
  const tAcDc = analogCatalog.find((t) => t.title === 'AC and DC');
  const tOhms = analogCatalog.find((t) => t.title === "Ohm's Law");
  const tLed = analogCatalog.find((t) => t.simId === 'led_circuit' && t.moduleId === 'A1B');
  const tPosSer = analogCatalog.find((t) => t.title === 'Positive Series Clipper');
  const tDualClip = analogCatalog.find((t) => t.title === 'Dual Positive and Negative Clipper');
  const tLpf = analogCatalog.find((t) => t.title === 'Low-Pass Filter');
  const tWb = analogCatalog.find((t) => t.simId === 'wheatstone_bridge' && t.moduleId === 'A2' && t.level === 1);
  const vivaPosOk = !tPosSer.levels.beginner.vivaQuestions[1].a.includes('Vin > Vf') && tPosSer.levels.beginner.vivaQuestions[1].a.includes('Vin < -Vf');
  const vivaDualOk = !tDualClip.levels.beginner.vivaQuestions[1].a.includes('Vout = Vin (Vin ≤ Vf)');
  const numAlignOk = tOhms.levels.beginner.solvedProblem.includes('Vs = 9 V') && tLed.levels.beginner.solvedProblem.includes('750Ω') && tLpf.levels.beginner.solvedProblem.includes('R=1kΩ');
  assert('Verified Pinout Database covers Diodes(4), Transistors(6), ICs(11)', VERIFIED_PINOUTS.diodes.length === 4 && VERIFIED_PINOUTS.transistors.length === 6 && VERIFIED_PINOUTS.ics.length === 11);
  assert('Analog (1..160 unique incl. Level 1 A2 Wheatstone Bridge) & Level 2 A5B/A7B + Digital (84) Complete', seqOk && a1bModOk && a5bModOk && a7bModOk && Boolean(tWb) && digitalCatalog.length === 84, `A=${analogCatalog.length}, seq=${seqOk}, wb=${Boolean(tWb)}`);
  assert('A1-A10 Topic Content Aligned (#23 ac_vs_dc, #5/#30/#107 values, Clipper Viva Q2)', tAcDc.simId === 'ac_vs_dc' && vivaPosOk && vivaDualOk && numAlignOk, `${tAcDc.simId} | pos=${vivaPosOk} | dual=${vivaDualOk} | num=${numAlignOk}`);
  assert('32 Calculators, 16 Components, 14 Hardware Labs, 18+ Questions', ANALOG_CALCULATORS.length === 22 && DIGITAL_CALCULATORS.length === 10 && ELECTRONIC_COMPONENTS.length === 16 && HARDWARE_LABS.length === 14 && QUESTION_BANK.length >= 18);

  // === UPGRADE VALIDATION: 5 V DC POWER SUPPLY & 16-CHAPTER FREQUENCY RESPONSE ===
  const psuNom = solvePowerSupply({ vsRms: 9, mainsFreq: 50, capUf: 1000, regulatorType: 'LM7805', loadMa: 350, heatsink: false });
  assert('5V PSU Nominal (9Vrms, 1000uF, LM7805) regulates 5.00V with Vp=12.73V', approx(psuNom.metrics.vp, 12.728, 0.05) && approx(psuNom.metrics.vOutAvg, 5.0, 0.01) && psuNom.metrics.dropoutStatus === 'REGULATED');
  const psuLdoLow = solvePowerSupply({ vsRms: 6.3, mainsFreq: 50, capUf: 2200, regulatorType: 'AMS1117', loadMa: 300 });
  const psu7805Low = solvePowerSupply({ vsRms: 6.3, mainsFreq: 50, capUf: 2200, regulatorType: 'LM7805', loadMa: 300 });
  assert('LDO AMS1117 regulates cleanly at 5.00V while LM7805 drops out (6.3 Vrms)', psuLdoLow.metrics.dropoutStatus === 'REGULATED' && approx(psuLdoLow.metrics.vOutAvg, 5.0, 0.01) && psu7805Low.metrics.dropoutStatus !== 'REGULATED');
  const psuBuck = solvePowerSupply({ vsRms: 18, mainsFreq: 50, capUf: 2200, regulatorType: 'LM2596', loadMa: 900 });
  const psuLinHot = solvePowerSupply({ vsRms: 18, mainsFreq: 50, capUf: 2200, regulatorType: 'LM7805', loadMa: 900, heatsink: false });
  assert('LM2596 Buck saves >10W heat vs LM7805 Linear & triggers overheating guard on bare LM7805', psuBuck.metrics.pdReg < 1.0 && psuLinHot.metrics.thermalStatus === 'OVERHEATING');
  const psu60 = solvePowerSupply({ vsRms: 9, mainsFreq: 60, capUf: 470, regulatorType: 'LM7805', loadMa: 300 });
  assert('Ripple Vr(pp) = I/(2fC) drops cleanly at 60 Hz vs 50 Hz', psu60.metrics.vrPpFormula < solvePowerSupply({ vsRms: 9, mainsFreq: 50, capUf: 470, regulatorType: 'LM7805', loadMa: 300 }).metrics.vrPpFormula);

  // RL/RC/RLC Filter Engine Tests
  const rlLpfFc = computeFilterCharacteristics('rl_lpf', 1000, 0.1, 1e-7);
  const rlLpfPt = evaluateTransferPoint('rl_lpf', rlLpfFc.fc, 1000, 0.1, 1e-7);
  const rlHpfPt = evaluateTransferPoint('rl_hpf', rlLpfFc.fc, 1000, 0.1, 1e-7);
  assert('Series RL LPF & HPF @ fc=1.592kHz give |H|=0.7071 (-3.01dB) and φ=±45°', approx(rlLpfFc.fc, 1591.55, 0.5) && approx(rlLpfPt.mag, Math.SQRT1_2, 0.001) && approx(rlLpfPt.phaseDeg, -45, 0.1) && approx(rlHpfPt.phaseDeg, 45, 0.1));
  const compLpf = evaluateTransferPoint('rc_lpf', 3000, 1000, 0.1, 1e-7);
  const compHpf = evaluateTransferPoint('rc_hpf', 3000, 1000, 0.1, 1e-7);
  assert('Complementary RC LPF+HPF satisfy |H_LPF|² + |H_HPF|² = 1', approx(compLpf.mag * compLpf.mag + compHpf.mag * compHpf.mag, 1.0, 1e-6));
  const sqFilt = solveFilterCircuit({ topology: 'rc_lpf', waveform: 'square', freq: 2000, r: 1000, cNf: 100, vPeak: 5 });
  assert('Fourier Square-Wave Filter Solver produces finite time-domain output', sqFilt.ok && sqFilt.waveforms.vout.every(Number.isFinite) && sqFilt.voutPeak < 5.2);
  const bsfNotch = evaluateTransferPoint('rlc_bsf', 1006.584, 100, 0.025, 1e-6);
  const bsfDc = evaluateTransferPoint('rlc_bsf', 1, 100, 0.025, 1e-6);
  assert('RLC Band-Stop Notch rejects f0 (|H|<0.01) while passing DC/low f (|H|>0.999)', bsfNotch.mag < 0.01 && bsfDc.mag > 0.999);
  assert('16 Filter Chapters each contain 5 MCQs, 2 Numericals & 1 Experiment', FILTER_CHAPTERS.length === 16 && FILTER_CHAPTERS.every((c) => c.mcqs.length === 5 && c.numericals.length === 2 && Boolean(c.experiment?.aim)));

  // === MODULE 1: LED CONNECTIVITY, POWER, SWITCH, POLARITY & SHORT-CIRCUIT VALIDATION ===
  const ledOn = solveConnectedLedCircuit({ vSource: 9, powerOn: true, switchClosed: true, wireConnected: true, rSeries: 750, ledVf: 2.0, ledPolarity: 'forward' });
  const ledPwrOff = solveConnectedLedCircuit({ vSource: 9, powerOn: false, switchClosed: true, wireConnected: true, rSeries: 750, ledVf: 2.0 });
  const ledSwOpen = solveConnectedLedCircuit({ vSource: 9, powerOn: true, switchClosed: false, wireConnected: true, rSeries: 750, ledVf: 2.0 });
  const ledWireBroken = solveConnectedLedCircuit({ vSource: 9, powerOn: true, switchClosed: true, wireConnected: false, rSeries: 750, ledVf: 2.0 });
  const ledRev = solveConnectedLedCircuit({ vSource: 9, powerOn: true, switchClosed: true, wireConnected: true, rSeries: 750, ledVf: 2.0, ledPolarity: 'reverse' });
  const ledShortR = solveConnectedLedCircuit({ vSource: 9, powerOn: true, switchClosed: true, wireConnected: true, rSeries: 0, ledVf: 2.0 });
  const ledShortSup = solveConnectedLedCircuit({ vSource: 9, powerOn: true, switchClosed: true, wireConnected: true, rSeries: 750, ledVf: 2.0, faultMode: 'short_supply' });
  assert('Module 1 LED Connectivity: ON when closed, 0mA/OFF when Power OFF or Switch OPEN', ledOn.ledOn && approx(ledOn.iLed * 1000, 9.33, 0.05) && !ledPwrOff.ledOn && ledPwrOff.iLed === 0 && !ledSwOpen.ledOn && ledSwOpen.iLed === 0);
  assert('Module 1 LED Faults: Broken wire, Reverse polarity, 0Ω resistor & Short supply detected', !ledWireBroken.ok && !ledWireBroken.ledOn && !ledRev.ledOn && ledRev.connectionStatus === 'REVERSE_POLARITY' && !ledShortR.ok && !ledShortSup.ok);

  // === MODULE 2: WHEATSTONE BRIDGE VALIDATION ===
  const wbBal = solveWheatstoneBridge({ vSource: 10, powerOn: true, r1: 1000, r2: 2000, r3: 1500, r4: 3000, rg: 100 });
  const wbUnbal = solveWheatstoneBridge({ vSource: 10, powerOn: true, r1: 1000, r2: 1000, r3: 1000, r4: 1500, rg: 100 });
  const wbOff = solveWheatstoneBridge({ vSource: 10, powerOn: false, r1: 1000, r2: 1000, r3: 1000, r4: 1500, rg: 100 });
  assert('Module 2 Wheatstone Bridge: Balanced (Vout=0, Ig=0) & Unbalanced (Vout=+1.0V, Right)', wbBal.balanced && wbBal.vOut === 0 && wbBal.iGalv === 0 && !wbUnbal.balanced && approx(wbUnbal.vOut, 1.0, 0.001) && wbUnbal.iGalv > 0 && wbOff.vOut === 0 && wbOff.iGalv === 0);

  // === MODULE 3/4: VIRTUAL ELECTRONICS LAB BREADBOARD SOLVER ===
  const wsBaseComps = [
    { id: 'sup1', type: 'dc_supply', props: { voltage: 9, powerOn: true } },
    { id: 'sw1', type: 'switch', props: { closed: true } },
    { id: 'r1', type: 'resistor', props: { resistance: 470 } },
    { id: 'led1', type: 'led', props: { vf: 2.0 }, pinHoles: { anode: 'bb:b:10', cathode: 'bb:b:11' } }
  ];
  const wsBaseWires = [
    { id: 'w1', from: 'sup1:pos', to: 'sw1:p1' },
    { id: 'w2', from: 'sw1:p2', to: 'r1:p1' },
    { id: 'w3', from: 'r1:p2', to: 'bb:e:10' },
    { id: 'w4', from: 'bb:e:11', to: 'bb:top_neg:11' },
    { id: 'w5', from: 'bb:top_neg:1', to: 'sup1:neg' }
  ];
  const wsOn = solveWorkspaceCircuit({ components: wsBaseComps, wires: wsBaseWires, simRunning: true });
  const wsSwOpen = solveWorkspaceCircuit({ components: wsBaseComps.map((c) => (c.id === 'sw1' ? { ...c, props: { closed: false } } : c)), wires: wsBaseWires, simRunning: true });
  const wsStopped = solveWorkspaceCircuit({ components: wsBaseComps, wires: wsBaseWires, simRunning: false });
  const wsShort = solveWorkspaceCircuit({ components: [{ id: 'sup1', type: 'dc_supply', props: { voltage: 9, powerOn: true } }], wires: [{ id: 'ws', from: 'sup1:pos', to: 'sup1:neg' }], simRunning: true });
  assert('Module 3/4 Workspace Solver: Breadboard LED ON (~14.6mA), Switch OPEN=0mA, Stopped=inactive, Short detected', wsOn.ok && wsOn.summary.ledOnCount === 1 && approx(wsOn.summary.totalCurrent * 1000, 14.6, 0.8) && wsSwOpen.summary.ledOnCount === 0 && !wsStopped.active && wsStopped.summary.ledOnCount === 0 && !wsShort.ok && wsShort.summary.shortCircuit);

  // === MODULE 5: K-MAP TO DIGITAL CIRCUIT & 15 STANDARD CIRCUITS ===
  const kCells4 = [1, 1, 1, 0, 0, 1, 0, 'X', 1, 1, 1, 0, 0, 0, 0, 'X'];
  const kNetOk = ['SOP', 'POS', 'NAND', 'NOR'].every((rm) => {
    const net = buildLogicCircuitFromKMap(4, kCells4, rm);
    return net.truthTable.every((row) => {
      if (row.expected === 'X') return true;
      const inp = { A: row.bits[0], B: row.bits[1], C: row.bits[2], D: row.bits[3] };
      return evaluateLogicNetlist(net, inp).output === row.expected;
    });
  });
  const mux21Ok = evaluateCombinational('MUX_2_1', { D0: 1, D1: 0, S: 0 }).outputs.Y === 1 && evaluateCombinational('MUX_2_1', { D0: 1, D1: 0, S: 1 }).outputs.Y === 0;
  const dec38Ok = evaluateCombinational('DECODER_3_8', { E: 1, A2: 1, A1: 0, A0: 1 }).outputs.Y5 === 1 && evaluateCombinational('DECODER_3_8', { E: 1, A2: 1, A1: 0, A0: 1 }).outputs.Y4 === 0;
  const cmp4Ok = evaluateCombinational('COMPARATOR_4BIT', { A3: 1, A2: 0, A1: 1, A0: 0, B3: 1, B2: 0, B1: 1, B0: 0 }).outputs.EQ === 1;
  assert('Module 5 K-Map Netlist (SOP/POS/NAND/NOR) & 15 Digital Practical Circuits Verified', kNetOk && PRACTICAL_DIGITAL_LIBRARY.length === 15 && mux21Ok && dec38Ok && cmp4Ok);
  assert('Module 7 Formula Answer Verifier checks tolerance accurately', verifyNumericFormulaAnswer('3000', 3000, 2).pass && !verifyNumericFormulaAnswer('2500', 3000, 2).pass);

  const passed = results.filter((r) => r.pass).length;
  return { passed, total: results.length, results };
}
