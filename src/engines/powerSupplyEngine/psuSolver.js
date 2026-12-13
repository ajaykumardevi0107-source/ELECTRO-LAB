/**
 * ElectroLab 5 V DC Power Supply Simulator Engine
 * Exact engineering model matching Part 2 specifications:
 *  - Transformer peak secondary voltage: Vp = Vs_rms * sqrt(2)
 *  - Bridge rectifier instantaneous drop: Vrect(t) = max(|Vp * sin(wt)| - 1.4, 0)
 *  - Full-wave capacitor ripple approximation: Vr(pp) = I / (2 * f * C)
 *  - Regulated output behavior: Vout(t) = min(5.0, max(0, Vcap(t) - Vdropout))
 *  - Three regulators: LM7805 (Linear, 2.0V drop), AMS1117-5.0 (LDO, 1.15V drop), LM2596-5.0 (Buck, 0.6V headroom, 88% eff)
 */

export const REGULATOR_MODELS = {
  LM7805: {
    id: 'LM7805',
    name: 'LM7805 (Linear 78xx)',
    type: 'linear',
    vOutNominal: 5.0,
    vDropout: 2.0,
    iqMa: 5.0,
    buckEff: null,
    thetaBare: 65,
    thetaHeatsink: 10,
    tjMax: 125,
    pinout: 'Pin 1: IN | Pin 2: GND | Pin 3: OUT (TO-220)'
  },
  AMS1117: {
    id: 'AMS1117',
    name: 'AMS1117-5.0 (LDO Linear)',
    type: 'linear',
    vOutNominal: 5.0,
    vDropout: 1.15,
    iqMa: 5.0,
    buckEff: null,
    thetaBare: 90,
    thetaHeatsink: 25,
    tjMax: 125,
    pinout: 'Pin 1: GND | Pin 2/Tab: OUT | Pin 3: IN (SOT-223)'
  },
  LM2596: {
    id: 'LM2596',
    name: 'LM2596-5.0 (Buck Switching)',
    type: 'buck',
    vOutNominal: 5.0,
    vDropout: 0.6,
    iqMa: 5.0,
    buckEff: 0.88,
    thetaBare: 45,
    thetaHeatsink: 10,
    tjMax: 150,
    pinout: 'Pin 1: VIN | Pin 2: OUT | Pin 3: GND | Pin 4: FB | Pin 5: ON/OFF'
  }
};

export function solvePowerSupply(input = {}) {
  const vsRms = Math.max(3, Math.min(30, Number(input.vsRms) || 9));
  const mainsFreq = Number(input.mainsFreq) === 60 ? 60 : 50;
  const capUf = Math.max(10, Math.min(20000, Number(input.capUf) || 1000));
  const regulatorType = REGULATOR_MODELS[input.regulatorType] ? input.regulatorType : 'LM7805';
  const loadMa = Math.max(5, Math.min(2000, Number(input.loadMa) || 350));
  const ambientC = Number.isFinite(Number(input.ambientC)) ? Number(input.ambientC) : 25;
  const heatsink = Boolean(input.heatsink);

  const reg = REGULATOR_MODELS[regulatorType];
  const C = capUf * 1e-6;
  const iLoad = loadMa / 1000;
  const iq = reg.iqMa / 1000;

  // 1. Transformer & Bridge Rectifier
  const vp = vsRms * Math.SQRT2;
  const vBridgeDrop = 1.4; // Two silicon bridge diodes in conduction path (0.7 V each)
  const vCapPeak = Math.max(0, vp - vBridgeDrop);

  // Estimate average rectifier draw I_rect (Buck draws lower input current when regulating)
  let iRect = iLoad + iq;
  if (reg.type === 'buck') {
    const estVcapAvg = Math.max(5.0 + reg.vDropout, vCapPeak - (iLoad * 0.6) / (2 * mainsFreq * C));
    const estVout = Math.min(5.0, Math.max(0, estVcapAvg - reg.vDropout));
    iRect = estVcapAvg > 1.0 ? (estVout * iLoad) / (reg.buckEff * estVcapAvg) + iq : iLoad + iq;
  }

  // Analytical full-wave ripple approximation: Vr(pp) = I / (2 * f * C)
  const vrPpFormula = Math.min(vCapPeak, iRect / (2 * mainsFreq * C));

  // Refine buck current once using estimated ripple
  if (reg.type === 'buck') {
    const vCapAvgRef = Math.max(1.0, vCapPeak - 0.5 * vrPpFormula);
    const vOutEst = Math.min(5.0, Math.max(0, vCapAvgRef - reg.vDropout));
    iRect = vOutEst > 0.1 ? (vOutEst * iLoad) / (reg.buckEff * vCapAvgRef) + iq : iLoad + iq;
  }

  // 2. Time-domain capacitor charge-discharge across 6 cycles (4× oversampled internally for smooth transition)
  const period = 1 / mainsFreq;
  const displayCycles = 2;
  const totalCycles = 6;
  const outPtsPerCycle = 120;
  const subStep = 4;
  const ptsPerCycle = outPtsPerCycle * subStep;
  const totalSteps = totalCycles * ptsPerCycle;
  const dt = period / ptsPerCycle;
  const rSrc = 0.25; // Effective transformer winding + diode dynamic resistance (Ohm)

  const t = [];
  const vrect = [];
  const vcap = [];
  const vout = [];

  let vc = vCapPeak;
  const startRecordIdx = (totalCycles - displayCycles) * ptsPerCycle;

  for (let step = 0; step <= totalSteps; step++) {
    const ti = step * dt;
    const vInst = Math.max(0, Math.abs(vp * Math.sin(2 * Math.PI * mainsFreq * ti)) - vBridgeDrop);

    if (step > 0) {
      if (vInst > vc) {
        const alpha = 1 - Math.exp(-dt / Math.max(1e-6, rSrc * C));
        vc = vc + (vInst - vc) * alpha;
      } else {
        vc = Math.max(0, vc - (iRect / C) * dt);
      }
    }

    const vo = Math.min(reg.vOutNominal, Math.max(0, vc - reg.vDropout));

    if (step >= startRecordIdx && (step - startRecordIdx) % subStep === 0) {
      t.push((step - startRecordIdx) * dt);
      vrect.push(vInst);
      vcap.push(vc);
      vout.push(vo);
    }
  }

  const vCapMin = Math.min(...vcap);
  const vCapMax = Math.max(...vcap);
  const vCapAvg = vcap.reduce((s, v) => s + v, 0) / vcap.length;
  const vrPpSim = vCapMax - vCapMin;

  const vOutMin = Math.min(...vout);
  const vOutMax = Math.max(...vout);
  const vOutAvg = vout.reduce((s, v) => s + v, 0) / vout.length;
  const vOutRipplePp = vOutMax - vOutMin;

  const minRequiredVin = reg.vOutNominal + reg.vDropout;
  let dropoutStatus = 'REGULATED';
  if (vCapMax < reg.vDropout + 0.2) dropoutStatus = 'BROWNOUT';
  else if (vCapMin < minRequiredVin) dropoutStatus = 'DROPOUT RIPPLE';

  // 3. Power, Efficiency & Thermal Analysis
  const pOut = vOutAvg * iLoad;
  let pdReg = Math.max(0, (vCapAvg - vOutAvg) * iLoad + vCapAvg * iq);
  if (reg.type === 'buck' && dropoutStatus === 'REGULATED') {
    pdReg = pOut * (1 / reg.buckEff - 1) + vCapAvg * iq;
  }
  const pRegIn = pOut + pdReg;
  const pBridge = vBridgeDrop * iRect;
  const regEfficiencyPct = pRegIn > 1e-6 ? (pOut / pRegIn) * 100 : 0;
  const systemEfficiencyPct = pRegIn + pBridge > 1e-6 ? (pOut / (pRegIn + pBridge)) * 100 : 0;

  const thetaJA = heatsink ? reg.thetaHeatsink : reg.thetaBare;
  const tjC = ambientC + pdReg * thetaJA;
  const maxSafePd = (reg.tjMax - ambientC) / thetaJA;
  const recommendedThetaMax = pdReg > 0.05 ? Math.max(1, (reg.tjMax - ambientC) / pdReg) : 999;
  const thermalStatus = tjC > reg.tjMax ? 'OVERHEATING' : tjC > reg.tjMax - 20 ? 'HOT — HEATSINK ADVISED' : 'SAFE';

  return {
    ok: true,
    params: { vsRms, mainsFreq, capUf, regulatorType, loadMa, ambientC, heatsink },
    reg,
    metrics: {
      vp,
      vCapPeak,
      vCapMin,
      vCapMax,
      vCapAvg,
      vrPpFormula: vrPpFormula,
      vrPpSim,
      iRectMa: iRect * 1000,
      vOutAvg,
      vOutMin,
      vOutMax,
      vOutRipplePp,
      minRequiredVin,
      dropoutStatus,
      pOut,
      pdReg,
      pBridge,
      regEfficiencyPct,
      systemEfficiencyPct,
      thetaJA,
      tjC,
      maxSafePd,
      recommendedThetaMax,
      thermalStatus
    },
    waveforms: {
      t,
      vrect,
      vcap,
      vout,
      tMax: displayCycles * period
    }
  };
}
