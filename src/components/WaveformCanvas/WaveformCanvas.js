import { useEffect, useRef } from 'react';
import { html } from '../../utilities/reactHtml.js';
import { renderOscilloscopeCanvas, renderBodePlotCanvas } from '../../engines/waveformEngine/waveformGenerator.js';

function summarizeArray(arr) {
  if (!arr || arr.length === 0) return null;
  let min = Infinity, max = -Infinity, sum = 0, sumSq = 0;
  for (const v of arr) {
    if (v < min) min = v;
    if (v > max) max = v;
    sum += v;
    sumSq += v * v;
  }
  const avg = sum / arr.length;
  const rms = Math.sqrt(sumSq / arr.length);
  return { peak: Math.max(Math.abs(max), Math.abs(min)), max, min, vpp: max - min, avg, rms };
}

export function WaveformCanvas({
  customArrays = null,
  chA = { enabled: true, type: 'sine', amp: 5, freq: 50, phase: 0, color: '#22d3ee', label: 'Vin' },
  chB = { enabled: true, type: 'sine', amp: 5, freq: 50, phase: 0, color: '#10b981', label: 'Vout' },
  timePerDivMs = 5,
  voltsPerDiv = 4,
  simTime = 0,
  height = 240,
  title = 'Real-Time Oscilloscope Trace'
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    renderOscilloscopeCanvas(canvasRef.current, {
      chA,
      chB,
      customArrays,
      timePerDivMs,
      voltsPerDiv,
      simTime
    });
  }, [customArrays, chA, chB, timePerDivMs, voltsPerDiv, simTime]);

  const inStats = customArrays?.vin ? summarizeArray(customArrays.vin) : null;
  const outStats = customArrays?.vout ? summarizeArray(customArrays.vout) : null;

  return html`
    <div className="lab-panel p-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="font-semibold" style=${{ color: 'var(--text-primary)' }}>${title}</span>
        <div className="flex items-center gap-3">
          ${chA.enabled !== false && html`<span className="flex items-center gap-1" style=${{ color: chA.color || '#22d3ee' }}>● ${customArrays?.vinLabel || chA.label || 'CH A'}</span>`}
          ${chB.enabled !== false && html`<span className="flex items-center gap-1" style=${{ color: chB.color || '#10b981' }}>● ${customArrays?.voutLabel || chB.label || 'CH B'}</span>`}
          ${customArrays?.aux?.length > 0 && html`<span className="flex items-center gap-1" style=${{ color: '#f59e0b' }}>--- ${customArrays.auxLabel || 'Aux'}</span>`}
        </div>
      </div>
      <canvas ref=${canvasRef} style=${{ width: '100%', height: `${height}px`, display: 'block', borderRadius: '8px' }}></canvas>
      ${(inStats || outStats) && html`
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
          ${inStats && html`
            <div className="p-2 rounded" style=${{ background: 'var(--bg-input)', color: '#22d3ee' }}>
              <strong>${customArrays?.vinLabel || 'Vin'}:</strong> Pk ${inStats.peak.toFixed(2)}V | Vpp ${inStats.vpp.toFixed(2)}V | Vrms ${inStats.rms.toFixed(2)}V | DC ${inStats.avg.toFixed(2)}V
            </div>
          `}
          ${outStats && html`
            <div className="p-2 rounded" style=${{ background: 'var(--bg-input)', color: '#34d399' }}>
              <strong>${customArrays?.voutLabel || 'Vout'}:</strong> Max ${outStats.max.toFixed(2)}V / Min ${outStats.min.toFixed(2)}V | Vpp ${outStats.vpp.toFixed(2)}V | Vrms ${outStats.rms.toFixed(2)}V | DC ${outStats.avg.toFixed(2)}V
            </div>
          `}
        </div>
      `}
    </div>
  `;
}

export function BodeCanvas({ bode, height = 240 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (bode) renderBodePlotCanvas(canvasRef.current, bode);
  }, [bode]);

  if (!bode) return null;
  return html`
    <div className="lab-panel p-3">
      <div className="flex items-center justify-between mb-2 text-xs font-mono">
        <span className="font-semibold" style=${{ color: 'var(--text-primary)' }}>Bode Magnitude & Phase Plot</span>
        <div className="flex items-center gap-3">
          <span style=${{ color: '#22d3ee' }}>— Mag (dB)</span>
          <span style=${{ color: '#a78bfa' }}>— Phase (°)</span>
          <span style=${{ color: '#f59e0b' }}>┆ fc</span>
        </div>
      </div>
      <canvas ref=${canvasRef} style=${{ width: '100%', height: `${height}px`, display: 'block', borderRadius: '8px' }}></canvas>
    </div>
  `;
}
