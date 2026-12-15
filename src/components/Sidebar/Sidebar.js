import { html, cx } from '../../utilities/reactHtml.js';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Home Dashboard', icon: '⌂', group: 'Core Workbench', color: '#22d3ee', glow: 'rgba(34,211,238,0.22)' },
  { id: 'analog', label: 'Analog Electronics', icon: '∿', group: 'Core Workbench', color: '#38bdf8', glow: 'rgba(56,189,248,0.22)' },
  { id: 'digital', label: 'Digital Electronics', icon: '⊞', group: 'Core Workbench', color: '#c084fc', glow: 'rgba(192,132,252,0.24)' },
  { id: 'simulator', label: 'Circuit Simulator', icon: '⚡', group: 'Interactive Labs', color: '#fbbf24', glow: 'rgba(251,191,36,0.24)' },
  { id: 'virtual_lab', label: 'Virtual Electronics Lab', icon: '🔌', group: 'Interactive Labs', color: '#34d399', glow: 'rgba(52,211,153,0.24)' },
  { id: 'power_supply', label: 'Power Supply Design (5 V)', icon: '🔋', group: 'Interactive Labs', color: '#fb923c', glow: 'rgba(251,146,60,0.24)' },
  { id: 'filters', label: 'Frequency Response & Filters', icon: '⧗', group: 'Interactive Labs', color: '#60a5fa', glow: 'rgba(96,165,250,0.24)' },
  { id: 'oscilloscope', label: 'Virtual Oscilloscope', icon: '〰', group: 'Interactive Labs', color: '#22d3ee', glow: 'rgba(34,211,238,0.22)' },
  { id: 'kmap', label: 'K-Map Laboratory', icon: '▦', group: 'Interactive Labs', color: '#a78bfa', glow: 'rgba(167,139,250,0.24)' },
  { id: 'components', label: 'Electronics Components', icon: '⏛', group: 'Engineering Tools', color: '#2dd4bf', glow: 'rgba(45,212,191,0.22)' },
  { id: 'hardware', label: 'Practical Hardware Lab', icon: '▤', group: 'Engineering Tools', color: '#fb7185', glow: 'rgba(251,113,133,0.22)' },
  { id: 'calculations', label: 'Calculation Centre', icon: '∑', group: 'Engineering Tools', color: '#60a5fa', glow: 'rgba(96,165,250,0.22)' },
  { id: 'study_materials', label: 'Study Materials (Google Docs)', icon: '📄', group: 'Engineering Tools', color: '#38bdf8', glow: 'rgba(56,189,248,0.22)' },
  { id: 'examination', label: 'Quiz and Examination Centre', icon: '✓', group: 'Assessment & Records', color: '#f43f5e', glow: 'rgba(244,63,94,0.22)' },
  { id: 'viva', label: 'Viva Preparation', icon: '💬', group: 'Assessment & Records', color: '#c084fc', glow: 'rgba(192,132,252,0.22)' },
  { id: 'experiments', label: 'My Experiments', icon: '⚗', group: 'Assessment & Records', color: '#34d399', glow: 'rgba(52,211,153,0.22)' },
  { id: 'progress', label: 'Learning Progress', icon: '◔', group: 'Assessment & Records', color: '#22d3ee', glow: 'rgba(34,211,238,0.22)' },
  { id: 'about', label: 'About ElecSpark', icon: '✦', group: 'Assessment & Records', color: '#fbbf24', glow: 'rgba(251,191,36,0.22)' },
  { id: 'settings', label: 'Settings', icon: '⚙', group: 'Assessment & Records', color: '#94a3b8', glow: 'rgba(148,163,184,0.2)' }
];

const NAV_GROUPS = ['Core Workbench', 'Interactive Labs', 'Engineering Tools', 'Assessment & Records'];

export function Sidebar({ activePage, onNavigate, isOpen, onClose, analogPct, digitalPct }) {
  return html`
    <div>
      ${isOpen && html`<div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden" onClick=${onClose}></div>`}
      <aside className=${cx('lab-sidebar', isOpen && 'open')}>
        <!-- ElecSpark Brand Header -->
        <div className="p-4 border-b relative overflow-hidden" style=${{ borderColor: 'var(--border-subtle)' }}>
          <div className="spectrum-line absolute top-0 left-0 right-0"></div>
          <div className="flex items-center justify-between pt-0.5">
            <button
              onClick=${() => { onNavigate('dashboard'); onClose(); }}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                   style=${{
                     background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 48%, #a855f7 100%)',
                     boxShadow: '0 0 22px rgba(34,211,238,0.4), 0 0 18px rgba(168,85,247,0.32)',
                     border: '1px solid rgba(255,255,255,0.28)'
                   }}>
                <svg viewBox="0 0 28 28" className="w-6 h-6" aria-label="ElecSpark Logo">
                  <path d="M15.5 2.5 L6.5 15 H13.5 L11.5 25.5 L21.5 12.5 H14.5 Z" fill="#fef08a" stroke="#ffffff" strokeWidth="1.2" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="font-display font-bold text-base tracking-tight flex items-center gap-1.5" style=${{ color: 'var(--text-primary)' }}>
                  <span>ElecSpark</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md font-bold"
                        style=${{ background: 'linear-gradient(135deg, rgba(245,158,11,0.24), rgba(34,211,238,0.2))', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.45)' }}>
                    LAB
                  </span>
                </div>
                <div className="text-[10px] font-mono truncate flex items-center gap-1.5" style=${{ color: 'var(--accent-cyan-bright)' }}>
                  <span className="led-dot led-dot-emerald"></span>
                  <span>Virtual Engineering Bench</span>
                </div>
              </div>
            </button>
            <button className="lg:hidden lab-btn-ghost px-2 py-1 rounded-lg text-xs" onClick=${onClose} aria-label="Close menu">✕</button>
          </div>

          <!-- Dual Track Live Mastery Gauges -->
          <div className="mt-3.5 grid grid-cols-2 gap-2 text-[11px] font-mono">
            <button
              onClick=${() => { onNavigate('analog'); onClose(); }}
              className="p-2 rounded-xl text-left transition-all hover:scale-[1.02]"
              style=${{ background: 'rgba(34,211,238,0.09)', border: '1px solid rgba(34,211,238,0.28)' }}
            >
              <div className="flex items-center justify-between">
                <span style=${{ color: 'var(--text-muted)' }}>ANALOG</span>
                <span className="led-dot led-dot-cyan" style=${{ width: '6px', height: '6px' }}></span>
              </div>
              <div className="font-bold text-sm mt-0.5" style=${{ color: 'var(--accent-cyan-bright)' }}>${analogPct}%</div>
            </button>
            <button
              onClick=${() => { onNavigate('digital'); onClose(); }}
              className="p-2 rounded-xl text-left transition-all hover:scale-[1.02]"
              style=${{ background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.3)' }}
            >
              <div className="flex items-center justify-between">
                <span style=${{ color: 'var(--text-muted)' }}>DIGITAL</span>
                <span className="led-dot led-dot-violet" style=${{ width: '6px', height: '6px' }}></span>
              </div>
              <div className="font-bold text-sm mt-0.5" style=${{ color: 'var(--accent-purple-bright)' }}>${digitalPct}%</div>
            </button>
          </div>
        </div>

        <!-- Grouped Multi-Color Navigation -->
        <nav className="flex-1 p-2.5 space-y-3 overflow-y-auto" aria-label="Primary Navigation">
          ${NAV_GROUPS.map((grp) => {
            const items = NAV_ITEMS.filter((i) => i.group === grp);
            return html`
              <div key=${grp} className="space-y-1">
                <div className="px-2.5 pt-1 text-[10px] font-mono uppercase tracking-widest font-semibold" style=${{ color: 'var(--text-muted)' }}>
                  ${grp}
                </div>
                ${items.map((item) => {
                  const active = activePage === item.id;
                  return html`
                    <button
                      key=${item.id}
                      onClick=${() => { onNavigate(item.id); onClose(); }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-[12.5px] font-medium transition-all relative"
                      style=${active
                        ? {
                            background: `linear-gradient(90deg, ${item.glow}, rgba(15,23,42,0.22))`,
                            color: 'var(--text-primary)',
                            border: `1px solid ${item.color}66`,
                            boxShadow: `0 0 18px -4px ${item.glow}`
                          }
                        : {
                            color: 'var(--text-secondary)',
                            border: '1px solid transparent'
                          }}
                    >
                      ${active && html`
                        <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full" style=${{ background: item.color, boxShadow: `0 0 10px ${item.color}` }}></span>
                      `}
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center font-mono text-xs shrink-0 transition-all"
                        style=${{
                          background: active ? `${item.color}28` : 'rgba(148,163,184,0.08)',
                          color: item.color,
                          border: `1px solid ${active ? `${item.color}66` : 'rgba(148,163,184,0.12)'}`
                        }}
                      >
                        ${item.icon}
                      </span>
                      <span className="truncate">${item.label}</span>
                    </button>
                  `;
                })}
              </div>
            `;
          })}
        </nav>

        <!-- Footer Telemetry Status -->
        <div className="p-3 border-t text-[11px] font-mono space-y-1" style=${{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span className="led-dot led-dot-emerald" style=${{ width: '6px', height: '6px' }}></span>
              <span style=${{ color: 'var(--text-primary)' }}>Engine Online</span>
            </span>
            <span style=${{ color: 'var(--accent-cyan-bright)' }}>v2.0</span>
          </div>
          <div>244 Topics • 50+ Live Simulators</div>
        </div>
      </aside>
    </div>
  `;
}
