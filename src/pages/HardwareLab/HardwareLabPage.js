import { useState } from 'react';
import { html } from '../../utilities/reactHtml.js';
import { HARDWARE_LABS } from '../../data/hardwareLab/hardwareExperiments.js';

export function HardwareLabPage({ onLaunchSimulator, onLaunchVirtualLab }) {
  const [activeLab, setActiveLab] = useState(HARDWARE_LABS[0]);

  return html`
    <div className="space-y-4 page-enter">
      <div className="lab-card glow-rose p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg" style=${{ color: 'var(--text-primary)' }}>
            Practical Hardware & Breadboard Translation Laboratory
          </h2>
          <p className="text-xs" style=${{ color: 'var(--text-secondary)' }}>
            Bridge virtual simulations to physical solderless breadboards, DMMs, oscilloscopes, function generators, and 74xx ICs.
          </p>
        </div>
        <div className="flex gap-2 text-[11px] font-mono">
          <span className="lab-badge badge-l2">⚡ Software Simulation</span>
          <span className="lab-badge badge-warn">🔧 Physical Hardware Bench</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 space-y-2">
          ${HARDWARE_LABS.map((lab) => html`
            <button
              key=${lab.id}
              onClick=${() => setActiveLab(lab)}
              className="w-full p-3 rounded-xl text-left transition-all"
              style=${activeLab.id === lab.id
                ? { background: 'rgba(6,182,212,0.16)', border: '1px solid var(--accent-cyan)', color: 'var(--text-primary)' }
                : { background: 'var(--bg-panel)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              <div className="text-[10px] font-mono" style=${{ color: '#a78bfa' }}>${lab.category}</div>
              <div className="font-semibold text-xs sm:text-sm">${lab.title}</div>
            </button>
          `)}
        </div>

        <div className="lg:col-span-8 lab-card glow-cyan p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b" style=${{ borderColor: 'var(--border-subtle)' }}>
            <div>
              <span className="lab-badge badge-l2">${activeLab.category}</span>
              <h3 className="font-display font-bold text-xl mt-1" style=${{ color: 'var(--text-primary)' }}>${activeLab.title}</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick=${() => onLaunchSimulator()} className="lab-btn lab-btn-primary text-xs">
                ⚡ Open Software Simulator
              </button>
              ${onLaunchVirtualLab && html`
                <button onClick=${onLaunchVirtualLab} className="lab-btn lab-btn-secondary text-xs">
                  🔌 Open Breadboard Virtual Lab
                </button>
              `}
            </div>
          </div>

          <!-- Software vs Physical Hardware Separation -->
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl space-y-1.5" style=${{ background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.3)' }}>
              <div className="text-xs font-mono font-bold text-cyan-400">SOFTWARE SIMULATION TASKS</div>
              <ul className="list-disc pl-4 text-xs space-y-1" style=${{ color: 'var(--text-primary)' }}>
                ${activeLab.softwareTasks.map((t) => html`<li key=${t}>${t}</li>`)}
              </ul>
            </div>
            <div className="p-3.5 rounded-xl space-y-1.5" style=${{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)' }}>
              <div className="text-xs font-mono font-bold text-amber-400">PHYSICAL HARDWARE BENCH TASKS</div>
              <ul className="list-disc pl-4 text-xs space-y-1" style=${{ color: 'var(--text-primary)' }}>
                ${activeLab.hardwareTasks.map((t) => html`<li key=${t}>${t}</li>`)}
              </ul>
            </div>
          </div>

          <!-- Breadboard Visual Reference SVG -->
          <div className="p-3 rounded-xl" style=${{ background: '#050914', border: '1px solid var(--border-subtle)' }}>
            <div className="text-[11px] font-mono mb-2 text-slate-400">Breadboard Rail & DIP Ravine Layout Guide</div>
            <svg viewBox="0 0 500 120" className="w-full h-auto svg-schematic">
              <rect x="10" y="8" width="480" height="104" rx="8" fill="#0f172a" stroke="#334155" />
              <line x1="25" y1="20" x2="475" y2="20" stroke="#ef4444" strokeWidth="2.5" />
              <line x1="25" y1="30" x2="475" y2="30" stroke="#3b82f6" strokeWidth="2.5" />
              <text x="26" y="16" fill="#f87171" fontSize="8">+VCC RAIL (Horizontal continuity)</text>
              <rect x="25" y="42" width="450" height="18" rx="3" fill="#1e293b" />
              <rect x="25" y="66" width="450" height="18" rx="3" fill="#1e293b" />
              <text x="250" y="54" textAnchor="middle" fill="#22d3ee" fontSize="9">Rows a–e (Vertical 5-pin columns)   |   CENTER DIP RAVINE   |   Rows f–j</text>
              <rect x="195" y="45" width="110" height="36" rx="4" fill="#312e81" stroke="#8b5cf6" />
              <text x="250" y="67" textAnchor="middle" fill="#e2e8f0" fontSize="10">IC / Component Bridge</text>
              <line x1="25" y1="94" x2="475" y2="94" stroke="#ef4444" strokeWidth="2.5" />
              <line x1="25" y1="103" x2="475" y2="103" stroke="#3b82f6" strokeWidth="2.5" />
            </svg>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-3 rounded-lg space-y-1.5" style=${{ background: 'var(--bg-input)' }}>
              <div className="font-mono font-bold text-violet-400">COMPONENT LIST (BOM)</div>
              <ul className="list-disc pl-4 space-y-1" style=${{ color: 'var(--text-secondary)' }}>
                ${activeLab.components.map((c) => html`<li key=${c}>${c}</li>`)}
              </ul>
            </div>
            <div className="p-3 rounded-lg space-y-1.5" style=${{ background: 'var(--bg-input)' }}>
              <div className="font-mono font-bold text-emerald-400">EXPECTED BENCH MEASUREMENTS</div>
              <ul className="list-disc pl-4 space-y-1" style=${{ color: 'var(--text-secondary)' }}>
                ${activeLab.expectedMeasurements.map((m) => html`<li key=${m}>${m}</li>`)}
              </ul>
            </div>
          </div>

          <div className="p-3 rounded-lg text-xs" style=${{ background: 'var(--bg-input)' }}>
            <div className="font-mono font-bold text-cyan-400 mb-1">PIN IDENTIFICATION & SAFETY NOTES</div>
            <p style=${{ color: 'var(--text-primary)' }}>${activeLab.pinNotes}</p>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="font-mono font-bold" style=${{ color: 'var(--text-primary)' }}>STEP-BY-STEP WIRING PROCEDURE</div>
            <ol className="list-decimal pl-5 space-y-1" style=${{ color: 'var(--text-secondary)' }}>
              ${activeLab.wiringSteps.map((w) => html`<li key=${w}>${w}</li>`)}
            </ol>
          </div>
        </div>
      </div>
    </div>
  `;
}
