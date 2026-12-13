export function sampleWaveform(type = 'sine', amplitude = 5, freqHz = 50, t = 0, phaseDeg = 0, dcOffset = 0, options = {}) {
  const phi = (phaseDeg * Math.PI) / 180;
  const omegaT = 2 * Math.PI * freqHz * t + phi;
  const cycles = omegaT / (2 * Math.PI);
  const frac = ((cycles % 1) + 1) % 1;

  let norm = 0;
  switch (type) {
    case 'dc':
      norm = 0;
      break;
    case 'square':
      norm = Math.sin(omegaT) >= 0 ? 1 : -1;
      break;
    case 'pulse': {
      const duty = Math.max(0.05, Math.min(0.95, options.duty ?? 0.25));
      norm = frac < duty ? 1 : -1;
      break;
    }
    case 'triangle':
      if (frac < 0.25) norm = 4 * frac;
      else if (frac < 0.75) norm = 2 - 4 * frac;
      else norm = 4 * frac - 4;
      break;
    case 'sawtooth':
      norm = 2 * frac - 1;
      break;
    case 'am': {
      const fm = options.modFreq ?? Math.max(1, freqHz / 10);
      const m = Math.max(0, Math.min(1.5, options.modIndex ?? 0.5));
      norm = (1 + m * Math.sin(2 * Math.PI * fm * t)) * Math.sin(omegaT);
      break;
    }
    case 'fm': {
      const fm = options.modFreq ?? Math.max(1, freqHz / 10);
      const beta = Math.max(0, options.modIndex ?? 2.5);
      norm = Math.sin(omegaT + beta * Math.sin(2 * Math.PI * fm * t));
      break;
    }
    case 'sine':
    default:
      norm = Math.sin(omegaT);
      break;
  }
  return dcOffset + amplitude * norm;
}

export function computeWaveformStats(type = 'sine', amplitude = 5, freqHz = 50, dcOffset = 0, options = {}) {
  const a = Math.abs(amplitude);
  let vacRms = a / Math.SQRT2;
  let meanW = 0;
  let maxPeak = dcOffset + a;
  let minPeak = dcOffset - a;

  switch (type) {
    case 'dc':
      vacRms = 0;
      maxPeak = dcOffset;
      minPeak = dcOffset;
      break;
    case 'square':
      vacRms = a;
      break;
    case 'pulse': {
      const duty = Math.max(0.05, Math.min(0.95, options.duty ?? 0.25));
      vacRms = a;
      meanW = 2 * duty - 1;
      break;
    }
    case 'triangle':
    case 'sawtooth':
      vacRms = a / Math.sqrt(3);
      break;
    case 'am': {
      const m = Math.max(0, Math.min(1.5, options.modIndex ?? 0.5));
      vacRms = a * Math.sqrt((1 + (m * m) / 2) / 2);
      maxPeak = dcOffset + a * (1 + m);
      minPeak = dcOffset - a * (1 + m);
      break;
    }
    case 'fm':
    case 'sine':
    default:
      vacRms = a / Math.SQRT2;
      break;
  }

  const vavg = dcOffset + amplitude * meanW;
  const vrms = Math.sqrt(Math.max(0, dcOffset * dcOffset + 2 * dcOffset * amplitude * meanW + vacRms * vacRms));
  const vpp = maxPeak - minPeak;
  const vp = Math.max(Math.abs(maxPeak), Math.abs(minPeak));
  const period = freqHz > 0 ? 1 / freqHz : 0;
  return { vp, vpp, vrms, vavg, vmax: maxPeak, vmin: minPeak, freqHz, period };
}

export function renderOscilloscopeCanvas(canvas, {
  chA = { enabled: true, type: 'sine', amp: 5, freq: 50, phase: 0, color: '#22d3ee', label: 'CH A (Vin)' },
  chB = { enabled: true, type: 'sine', amp: 3.5, freq: 50, phase: -45, color: '#a78bfa', label: 'CH B (Vout)' },
  customArrays = null, // optional { t, vin, vout, aux, auxLabel }
  timePerDivMs = 5,
  voltsPerDiv = 2,
  simTime = 0,
  showGrid = true,
  isLight = false
}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(300, Math.floor(rect.width || canvas.width));
  const height = Math.max(200, Math.floor(rect.height || canvas.height));
  if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
    canvas.width = width * dpr;
    canvas.height = height * dpr;
  }
  ctx.save();
  ctx.scale(dpr, dpr);

  // Screen background
  ctx.fillStyle = isLight ? '#0f172a' : '#030712';
  ctx.fillRect(0, 0, width, height);

  const cols = 10;
  const rows = 8;
  const dx = width / cols;
  const dy = height / rows;

  // Detect unipolar positive traces (e.g. rectifiers, 5V PSU, DC supplies) to put 0V at row 7
  let isUnipolarPos = false;
  if (customArrays) {
    let minVal = Infinity, maxVal = -Infinity;
    for (const arr of [customArrays.vin, customArrays.vout, customArrays.aux]) {
      if (Array.isArray(arr)) {
        for (let i = 0; i < arr.length; i++) {
          if (arr[i] < minVal) minVal = arr[i];
          if (arr[i] > maxVal) maxVal = arr[i];
        }
      }
    }
    if (Number.isFinite(minVal) && minVal >= -0.05 && maxVal > 0.5) isUnipolarPos = true;
  }
  const zeroRow = isUnipolarPos ? 7 : 4;
  const midY = zeroRow * dy;

  if (showGrid) {
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.12)';
    ctx.lineWidth = 1;
    for (let c = 1; c < cols; c++) {
      ctx.beginPath();
      ctx.moveTo(c * dx, 0);
      ctx.lineTo(c * dx, height);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * dy);
      ctx.lineTo(width, r * dy);
      ctx.stroke();
    }
    // 0V baseline + center time axis
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(width, midY);
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();

    // Right-aligned voltage ticks so 0V & +5V levels are unmistakable
    ctx.fillStyle = 'rgba(148, 163, 184, 0.78)';
    ctx.font = '10px JetBrains Mono, monospace';
    ctx.textAlign = 'right';
    for (let r = 1; r < rows; r++) {
      const vAtRow = (zeroRow - r) * voltsPerDiv;
      const lbl = Math.abs(vAtRow) < 1e-6 ? '0V' : `${Number.isInteger(vAtRow) ? vAtRow : vAtRow.toFixed(1)}V`;
      ctx.fillText(lbl, width - 6, r * dy - 3);
    }
  }

  const totalTimeSec = (timePerDivMs / 1000) * cols;
  const pxPerVolt = dy / Math.max(0.01, voltsPerDiv);

  const drawTrace = (samples, color, lineWidth = 2.2, dashed = false) => {
    if (!samples || samples.length < 2) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.shadowColor = color;
    ctx.shadowBlur = 7;
    if (dashed) ctx.setLineDash([5, 4]);
    ctx.beginPath();
    for (let i = 0; i < samples.length; i++) {
      const x = (i / (samples.length - 1)) * width;
      const y = midY - samples[i] * pxPerVolt;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  };

  if (customArrays) {
    const { vin, vout, aux } = customArrays;
    if (vin && chA.enabled !== false) drawTrace(vin, chA.color || '#22d3ee', 2, false);
    if (aux && aux.length) drawTrace(aux, '#f59e0b', 1.6, true);
    if (vout && chB.enabled !== false) drawTrace(vout, chB.color || '#10b981', 2.4, false);
  } else {
    const N = 360;
    if (chA.enabled) {
      const arrA = [];
      for (let i = 0; i < N; i++) {
        const t = simTime + (i / (N - 1)) * totalTimeSec;
        arrA.push(sampleWaveform(chA.type, chA.amp, chA.freq, t, chA.phase || 0, chA.dc || 0, chA));
      }
      drawTrace(arrA, chA.color || '#22d3ee', 2.2, false);
    }
    if (chB.enabled) {
      const arrB = [];
      for (let i = 0; i < N; i++) {
        const t = simTime + (i / (N - 1)) * totalTimeSec;
        arrB.push(sampleWaveform(chB.type, chB.amp, chB.freq, t, chB.phase || 0, chB.dc || 0, chB));
      }
      drawTrace(arrB, chB.color || '#a78bfa', 2.2, false);
    }
  }

  // Trigger / scale overlay aligned to actual plotted span
  let displayTimeDivMs = timePerDivMs;
  if (customArrays?.t?.length >= 2) {
    const span = customArrays.t[customArrays.t.length - 1] - customArrays.t[0];
    if (span > 0) displayTimeDivMs = (span / cols) * 1000;
  }
  const timeLabel = displayTimeDivMs >= 1
    ? `${displayTimeDivMs.toFixed(displayTimeDivMs >= 10 ? 1 : 2)} ms/div`
    : `${(displayTimeDivMs * 1000).toFixed(0)} µs/div`;
  const voltLabel = voltsPerDiv < 1 ? `${Math.round(voltsPerDiv * 1000)} mV/div` : `${voltsPerDiv} V/div`;
  const hudText = `TIME: ${timeLabel}   VOLT: ${voltLabel}`;
  ctx.font = '11px JetBrains Mono, monospace';
  const hudW = ctx.measureText(hudText).width + 12;
  ctx.fillStyle = 'rgba(3, 7, 18, 0.82)';
  ctx.fillRect(6, 5, hudW, 18);
  ctx.fillStyle = 'rgba(186, 230, 253, 0.92)';
  ctx.textAlign = 'left';
  ctx.fillText(hudText, 12, 18);

  ctx.restore();
}

export function renderBodePlotCanvas(canvas, { freqs = [], magDb = [], phaseDeg = [], fc = 1000, currentFreq = 1000 }) {
  if (!canvas || freqs.length === 0) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(300, Math.floor(rect.width || canvas.width));
  const height = Math.max(220, Math.floor(rect.height || canvas.height));
  if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
    canvas.width = width * dpr;
    canvas.height = height * dpr;
  }
  ctx.save();
  ctx.scale(dpr, dpr);

  ctx.fillStyle = '#030712';
  ctx.fillRect(0, 0, width, height);

  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 24;
  const plotW = width - padL - padR;
  const halfH = (height - padT - padB - 18) / 2;
  const topY1 = padT;
  const topY2 = padT + halfH + 18;

  const minLog = Math.log10(freqs[0]);
  const maxLog = Math.log10(freqs[freqs.length - 1]);
  const xOfFreq = (f) => padL + ((Math.log10(Math.max(f, 1e-3)) - minLog) / (maxLog - minLog || 1)) * plotW;

  // Grid lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 1;
  for (let d = Math.ceil(minLog); d <= Math.floor(maxLog); d++) {
    const x = xOfFreq(Math.pow(10, d));
    ctx.beginPath();
    ctx.moveTo(x, topY1);
    ctx.lineTo(x, topY1 + halfH);
    ctx.moveTo(x, topY2);
    ctx.lineTo(x, topY2 + halfH);
    ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.font = '10px JetBrains Mono, monospace';
    ctx.fillText(`1e${d}`, x - 10, height - 6);
  }

  // Cutoff marker
  if (fc >= freqs[0] && fc <= freqs[freqs.length - 1]) {
    const xFc = xOfFreq(fc);
    ctx.save();
    ctx.strokeStyle = '#f59e0b';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(xFc, topY1);
    ctx.lineTo(xFc, topY2 + halfH);
    ctx.stroke();
    ctx.restore();
  }

  // Operating frequency marker
  if (currentFreq >= freqs[0] && currentFreq <= freqs[freqs.length - 1]) {
    const xF = xOfFreq(currentFreq);
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.7)';
    ctx.beginPath();
    ctx.moveTo(xF, topY1);
    ctx.lineTo(xF, topY2 + halfH);
    ctx.stroke();
  }

  // Magnitude trace (-40 dB to dynamic top >= +5 dB)
  const maxDb = Math.max(5, Math.ceil((Math.max(...magDb) + 1) / 5) * 5);
  const minDb = -40;
  const dbSpan = maxDb - minDb;
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  freqs.forEach((f, idx) => {
    const x = xOfFreq(f);
    const clampedDb = Math.max(minDb, Math.min(maxDb, magDb[idx]));
    const y = topY1 + ((maxDb - clampedDb) / dbSpan) * halfH;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Phase trace (-90..+90 or -180..+180 for 2nd order RLC)
  const widePhase = phaseDeg.some((d) => d < -92 || d > 92);
  const phBound = widePhase ? 180 : 90;
  ctx.strokeStyle = '#a78bfa';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  freqs.forEach((f, idx) => {
    const x = xOfFreq(f);
    const clampedDeg = Math.max(-phBound, Math.min(phBound, phaseDeg[idx]));
    const y = topY2 + ((phBound - clampedDeg) / (2 * phBound)) * halfH;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '10px JetBrains Mono, monospace';
  ctx.fillText('Mag (dB)', 4, topY1 + 10);
  const yMinus3 = topY1 + ((maxDb - (-3)) / dbSpan) * halfH;
  if (yMinus3 - (topY1 + 10) >= 13) ctx.fillText('-3dB', 4, yMinus3);
  ctx.fillText('Phase (°)', 4, topY2 + 12);
  ctx.fillStyle = '#f59e0b';
  const fcTxt = `fc=${fc >= 1000 ? (fc / 1000).toFixed(2) + 'kHz' : fc.toFixed(1) + 'Hz'}`;
  ctx.fillText(fcTxt, Math.max(padL + 8, width - padR - fcTxt.length * 6.5 - 4), topY1 + 12);

  ctx.restore();
}
