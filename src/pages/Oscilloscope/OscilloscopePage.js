import { useState } from 'react';
import { html } from '../../utilities/reactHtml.js';
import { WaveformCanvas } from '../../components/WaveformCanvas/WaveformCanvas.js';
import { computeWaveformStats } from '../../engines/waveformEngine/waveformGenerator.js';
import { useAnimationLoop } from '../../hooks/useAnimationFrame.js';
import { formatSI } from '../../utilities/engineering.js';

export function OscilloscopePage() {
  const [running, setRunning] = useState(true);
  const { simTime, resetTime } = useAnimationLoop({ running, speed: 1 });

  const [chA, setChA] = useState({ enabled: true, type: 'sine', amp: 5, freq: 100, phase: 0, dc: 0, duty: 0.25, modFreq: 20, modIndex: 0.5, color: '#22d3ee', label: 'CH A' });
  const [chB, setChB] = useState({ enabled: true, type: 'square', amp: 3.5, freq: 100, phase: -45, dc: 0, duty: 0.5, modFreq: 20, modIndex: 2.0, color: '#a78bfa', label: 'CH B' });
  const [timePerDivMs, setTimePerDivMs] = useState(2.5);
  const [voltsPerDiv, setVoltsPerDiv] = useState(2);

  const statsA = computeWaveformStats(chA.type, chA.amp, chA.freq, chA.dc || 0, chA);
  const statsB = computeWaveformStats(chB.type, chB.amp, chB.freq, chB.dc || 0, chB);
  const phaseDiff = ((chB.phase - chA.phase + 540) % 360) - 180;

  const renderChannelControls = (label, ch, setCh, accent, glowCls) => html`
    <div className=${`lab-card ${glowCls} p-4 space-y-3`}>
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-base" style=${{ color: accent }}>${label}</h3>
        <label className="flex items-center gap-1.5 text-xs font-mono cursor-pointer">
          <input type="checkbox" checked=${ch.enabled} onChange=${(e) => setCh((p) => ({ ...p, enabled: e.target.checked }))} />
          Enabled
        </label>
      </div>

      <div className="space-y-2 text-xs font-mono">
        <div>
          <label className="block mb-1" style=${{ color: 'var(--text-secondary)' }}>Waveform</label>
          <select className="lab-select w-full text-xs" value=${ch.type} onChange=${(e) => setCh((p) => ({ ...p, type: e.target.value }))}>
            <option value="sine">Sine Wave</option>
            <option value="square">Square Wave</option>
            <option value="pulse">Pulse / PWM Wave</option>
            <option value="triangle">Triangle Wave</option>
            <option value="sawtooth">Sawtooth Wave</option>
            <option value="am">AM Modulated Wave</option>
            <option value="fm">FM Modulated Wave</option>
            <option value="dc">DC Level</option>
          </select>
        </div>

        <div>
          <div className="flex justify-between"><span>${ch.type === 'am' || ch.type === 'fm' ? 'Carrier Freq' : 'Frequency'}</span><strong>${ch.freq} Hz</strong></div>
          <input type="range" className="lab-slider" min="20" max="1000" step="10" value=${ch.freq} onInput=${(e) => setCh((p) => ({ ...p, freq: Number(e.target.value) }))} />
        </div>

        <div>
          <div className="flex justify-between"><span>Amplitude (Vp)</span><strong>${ch.amp} V</strong></div>
          <input type="range" className="lab-slider" min="0.5" max="12" step="0.5" value=${ch.amp} onInput=${(e) => setCh((p) => ({ ...p, amp: Number(e.target.value) }))} />
        </div>

        <div>
          <div className="flex justify-between"><span>DC Offset</span><strong>${(ch.dc || 0).toFixed(1)} V</strong></div>
          <input type="range" className="lab-slider" min="-6" max="6" step="0.5" value=${ch.dc || 0} onInput=${(e) => setCh((p) => ({ ...p, dc: Number(e.target.value) }))} />
        </div>

        ${ch.type === 'pulse' && html`
          <div>
            <div className="flex justify-between"><span>Duty Cycle</span><strong>${Math.round((ch.duty ?? 0.25) * 100)}%</strong></div>
            <input type="range" className="lab-slider" min="0.05" max="0.95" step="0.05" value=${ch.duty ?? 0.25} onInput=${(e) => setCh((p) => ({ ...p, duty: Number(e.target.value) }))} />
          </div>
        `}

        ${(ch.type === 'am' || ch.type === 'fm') && html`
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="flex justify-between"><span>Mod Freq</span><strong>${ch.modFreq ?? 20} Hz</strong></div>
              <input type="range" className="lab-slider" min="5" max="200" step="5" value=${ch.modFreq ?? 20} onInput=${(e) => setCh((p) => ({ ...p, modFreq: Number(e.target.value) }))} />
            </div>
            <div>
              <div className="flex justify-between"><span>${ch.type === 'am' ? 'Mod Index m' : 'FM Index β'}</span><strong>${(ch.modIndex ?? (ch.type === 'am' ? 0.5 : 2.5)).toFixed(2)}</strong></div>
              <input type="range" className="lab-slider" min="0.1" max=${ch.type === 'am' ? 1.5 : 8} step="0.1" value=${ch.modIndex ?? (ch.type === 'am' ? 0.5 : 2.5)} onInput=${(e) => setCh((p) => ({ ...p, modIndex: Number(e.target.value) }))} />
            </div>
          </div>
        `}

        <div>
          <div className="flex justify-between"><span>Phase Offset</span><strong>${ch.phase}°</strong></div>
          <input type="range" className="lab-slider" min="-180" max="180" step="5" value=${ch.phase} onInput=${(e) => setCh((p) => ({ ...p, phase: Number(e.target.value) }))} />
        </div>
      </div>
    </div>
  `;

  return html`
    <div className="space-y-4 page-enter">
      <!-- Scope Screen + Timebase Controls -->
      <div className="lab-card glow-cyan p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg" style=${{ color: 'var(--text-primary)' }}>Dual-Channel Virtual Oscilloscope</h2>
            <div className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>HTML5 Canvas Continuous Real-Time Waveform Analyzer</div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <button onClick=${() => setRunning(!running)} className="lab-btn ${running ? 'lab-btn-secondary' : 'lab-btn-primary'} px-3 py-1.5 text-xs">
              ${running ? '❚❚ Freeze (Single)' : '▶ Run Continuous'}
            </button>
            <button onClick=${resetTime} className="lab-btn lab-btn-ghost px-3 py-1.5 text-xs">↺ Zero Trigger</button>
          </div>
        </div>

        <${WaveformCanvas}
          chA=${chA}
          chB=${chB}
          timePerDivMs=${timePerDivMs}
          voltsPerDiv=${voltsPerDiv}
          simTime=${simTime}
          height=${310}
          title="DSO-204 Dual Trace Display"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 text-xs font-mono">
          <div>
            <div className="flex justify-between mb-1"><span>Time / Division</span><strong className="text-cyan-400">${timePerDivMs} ms/div</strong></div>
            <input type="range" className="lab-slider" min="0.5" max="20" step="0.5" value=${timePerDivMs} onInput=${(e) => setTimePerDivMs(Number(e.target.value))} />
          </div>
          <div>
            <div className="flex justify-between mb-1"><span>Volt / Division</span><strong className="text-violet-400">${voltsPerDiv} V/div</strong></div>
            <input type="range" className="lab-slider" min="0.5" max="10" step="0.5" value=${voltsPerDiv} onInput=${(e) => setVoltsPerDiv(Number(e.target.value))} />
          </div>
        </div>
      </div>

      <!-- Live Measurement Readouts -->
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs font-mono">
        <div className="lab-card glow-cyan p-3">
          <div style=${{ color: 'var(--text-muted)' }}>CH A Vpp / Vrms / DC</div>
          <div className="font-bold text-sm text-cyan-400 mt-1">${statsA.vpp.toFixed(2)} Vpp / ${statsA.vrms.toFixed(2)} V / ${statsA.vavg.toFixed(2)} V</div>
        </div>
        <div className="lab-card glow-cyan p-3">
          <div style=${{ color: 'var(--text-muted)' }}>CH A Freq / Period</div>
          <div className="font-bold text-sm text-cyan-400 mt-1">${statsA.freqHz} Hz / ${formatSI(statsA.period, 's')}</div>
        </div>
        <div className="lab-card glow-violet p-3">
          <div style=${{ color: 'var(--text-muted)' }}>CH B Vpp / Vrms / DC</div>
          <div className="font-bold text-sm text-violet-400 mt-1">${statsB.vpp.toFixed(2)} Vpp / ${statsB.vrms.toFixed(2)} V / ${statsB.vavg.toFixed(2)} V</div>
        </div>
        <div className="lab-card glow-violet p-3">
          <div style=${{ color: 'var(--text-muted)' }}>CH B Freq / Period</div>
          <div className="font-bold text-sm text-violet-400 mt-1">${statsB.freqHz} Hz / ${formatSI(statsB.period, 's')}</div>
        </div>
        <div className="lab-card glow-emerald p-3 col-span-2 md:col-span-1">
          <div style=${{ color: 'var(--text-muted)' }}>Phase Diff (Δφ)</div>
          <div className="font-bold text-sm text-emerald-400 mt-1">${phaseDiff}°</div>
        </div>
      </div>

      <!-- Channel A & B Knobs -->
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${renderChannelControls('Channel A (Cyan)', chA, setChA, '#22d3ee', 'glow-cyan')}
        ${renderChannelControls('Channel B (Purple)', chB, setChB, '#a78bfa', 'glow-violet')}
      </div>
    </div>
  `;
}
