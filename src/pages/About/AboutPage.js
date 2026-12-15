import { html } from '../../utilities/reactHtml.js';

export function AboutPage({ onNavigate }) {
  return html`
    <div className="space-y-5 page-enter max-w-5xl">
      <div className="lab-hero-card p-6 sm:p-7 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="lab-badge badge-warn">
            <span className="led-dot led-dot-amber" style=${{ width: '6px', height: '6px' }}></span>
            ABOUT ELECSPARK
          </span>
          <span className="lab-badge badge-l2">Engineering Education Platform</span>
          <span className="lab-badge badge-l1">MNA + IEEE Logic Engine</span>
        </div>
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
          ElecSpark – Interactive Electronics Learning & Simulation Platform
        </h2>
        <p className="text-sm font-mono" style=${{ color: '#fbbf24' }}>
          "Learn Electronics. Design Circuits. Simulate Real-Time. Master Engineering."
        </p>
        <p className="text-sm leading-relaxed text-slate-300">
          ElecSpark is built for ECE students, makers, and hardware engineers to bridge textbook theory and real-world bench experimentation. Every analog and digital module pairs rigorous mathematical models (MNA, Shockley diode solver, Fourier transfer functions, IEEE Boolean logic) with live SVG schematics and interactive instrumentation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="lab-card lab-card-interactive glow-violet p-5 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="text-xs font-mono text-violet-400">01 • DIGITAL LOGIC ENGINE</div>
            <h3 className="font-display font-bold text-base" style=${{ color: 'var(--text-primary)' }}>Standard IEEE Gates & MSI</h3>
            <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>
              Mathematically accurate SVG symbols for AND, OR, NOT, NAND, NOR, XOR, and XNOR gates, Universal Gate implementations (NAND/NOR synthesis), Arithmetic Adders/Subtractors, Comparators, MUX/DEMUX, Flip-Flops, Counters, and K-Maps.
            </p>
          </div>
          <button onClick=${() => onNavigate('digital')} className="lab-btn lab-btn-purple text-xs mt-2">Open Digital Module →</button>
        </div>

        <div className="lab-card lab-card-interactive glow-cyan p-5 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="text-xs font-mono text-cyan-400">02 • ANALOG & WAVE-SHAPING</div>
            <h3 className="font-display font-bold text-base" style=${{ color: 'var(--text-primary)' }}>Filters, BJTs & 5 V PSU</h3>
            <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>
              Real-time Clippers, Clampers, Voltage Multipliers, Zener Regulators, Common-Emitter BJT Amplifiers, 16-Chapter RL/RC/RLC Bode Filter Lab, and LM7805/AMS1117/LM2596 5 V DC Power Supply Design.
            </p>
          </div>
          <button onClick=${() => onNavigate('analog')} className="lab-btn lab-btn-secondary text-xs mt-2">Open Analog Module →</button>
        </div>

        <div className="lab-card lab-card-interactive glow-emerald p-5 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="text-xs font-mono text-emerald-400">03 • VIRTUAL BENCH SUITE</div>
            <h3 className="font-display font-bold text-base" style=${{ color: 'var(--text-primary)' }}>Oscilloscope & Hardware Lab</h3>
            <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>
              Dual-channel Virtual Oscilloscope, Pinout Database, 32 Engineering Calculators, Breadboard Practical Labs, Quiz & Viva Preparation, and IndexedDB Experiment Saving.
            </p>
          </div>
          <button onClick=${() => onNavigate('simulator')} className="lab-btn lab-btn-emerald text-xs mt-2">Launch Simulator →</button>
        </div>
      </div>
    </div>
  `;
}
