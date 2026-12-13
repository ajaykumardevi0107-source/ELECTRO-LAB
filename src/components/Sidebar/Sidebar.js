import { html, cx } from '../../utilities/reactHtml.js';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Home Dashboard', icon: '⌂' },
  { id: 'analog', label: 'Analog Electronics', icon: '∿' },
  { id: 'digital', label: 'Digital Electronics', icon: '⊞' },
  { id: 'simulator', label: 'Circuit Simulator', icon: '⚡' },
  { id: 'power_supply', label: 'Power Supply Design (5 V)', icon: '🔋' },
  { id: 'filters', label: 'Frequency Response & Filters', icon: '⧗' },
  { id: 'oscilloscope', label: 'Virtual Oscilloscope', icon: '〰' },
  { id: 'kmap', label: 'K-Map Laboratory', icon: '▦' },
  { id: 'components', label: 'Electronics Components', icon: '⏛' },
  { id: 'hardware', label: 'Practical Hardware Lab', icon: '▤' },
  { id: 'calculations', label: 'Calculation Centre', icon: '∑' },
  { id: 'study_materials', label: 'Study Materials (Google Docs)', icon: '📄' },
  { id: 'examination', label: 'Quiz and Examination Centre', icon: '✓' },
  { id: 'viva', label: 'Viva Preparation', icon: '💬' },
  { id: 'experiments', label: 'My Experiments', icon: '⚗' },
  { id: 'progress', label: 'Learning Progress', icon: '◔' },
  { id: 'settings', label: 'Settings', icon: '⚙' }
];

export function Sidebar({ activePage, onNavigate, isOpen, onClose, analogPct, digitalPct }) {
  return html`
    <div>
      ${isOpen && html`<div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick=${onClose}></div>`}
      <aside className=${cx('lab-sidebar', isOpen && 'open')}>
        <div className="p-4 border-b" style=${{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center font-mono font-bold text-sm"
                   style=${{ background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)', color: '#fff', boxShadow: '0 0 18px rgba(6,182,212,0.4)' }}>
                Eλ
              </div>
              <div>
                <div className="font-display font-bold text-base tracking-tight" style=${{ color: 'var(--text-primary)' }}>
                  ElectroLab
                </div>
                <div className="text-[11px] font-mono" style=${{ color: 'var(--accent-cyan-bright)' }}>
                  Learn. Design. Simulate.
                </div>
              </div>
            </div>
            <button className="lg:hidden lab-btn-ghost px-2 py-1 rounded text-xs" onClick=${onClose}>✕</button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] font-mono">
            <div className="p-1.5 rounded" style=${{ background: 'rgba(6,182,212,0.08)', border: '1px solid var(--border-subtle)' }}>
              <div style=${{ color: 'var(--text-muted)' }}>ANALOG</div>
              <div className="font-semibold" style=${{ color: 'var(--accent-cyan-bright)' }}>${analogPct}%</div>
            </div>
            <div className="p-1.5 rounded" style=${{ background: 'rgba(139,92,246,0.08)', border: '1px solid var(--border-subtle)' }}>
              <div style=${{ color: 'var(--text-muted)' }}>DIGITAL</div>
              <div className="font-semibold" style=${{ color: '#a78bfa' }}>${digitalPct}%</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-2.5 space-y-1">
          ${NAV_ITEMS.map((item) => {
            const active = activePage === item.id;
            return html`
              <button
                key=${item.id}
                onClick=${() => { onNavigate(item.id); onClose(); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-[13px] font-medium transition-all"
                style=${active
                  ? {
                      background: 'linear-gradient(90deg, rgba(6,182,212,0.18), rgba(139,92,246,0.12))',
                      color: 'var(--accent-cyan-bright)',
                      border: '1px solid var(--border-strong)'
                    }
                  : {
                      color: 'var(--text-secondary)',
                      border: '1px solid transparent'
                    }}
              >
                <span className="w-5 text-center font-mono text-sm">${item.icon}</span>
                <span className="truncate">${item.label}</span>
              </button>
            `;
          })}
        </nav>

        <div className="p-3 border-t text-[11px] font-mono" style=${{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
          <div>v2.0 Virtual Bench Ready</div>
          <div>243 Topics • 50+ Simulators</div>
        </div>
      </aside>
    </div>
  `;
}
