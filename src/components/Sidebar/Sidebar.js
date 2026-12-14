import { html, cx } from '../../utilities/reactHtml.js';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Home Dashboard', icon: '⌂' },
  { id: 'analog', label: 'Analog Electronics', icon: '∿' },
  { id: 'digital', label: 'Digital Electronics', icon: '⊞' },
  { id: 'simulator', label: 'Circuit Simulator', icon: '⚡' },
  { id: 'virtual_lab', label: 'Virtual Electronics Lab', icon: '🔌' },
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
  { id: 'about', label: 'About ElecSpark', icon: '✦' },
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
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                   style=${{ background: 'linear-gradient(135deg, #f59e0b, #06b6d4)', boxShadow: '0 0 20px rgba(245,158,11,0.35)' }}>
                <svg viewBox="0 0 28 28" className="w-6 h-6" aria-label="ElecSpark Logo">
                  <path d="M15.5 2.5 L6.5 15 H13.5 L11.5 25.5 L21.5 12.5 H14.5 Z" fill="#050811" stroke="#ffffff" strokeWidth="1.4" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="font-display font-bold text-base tracking-tight flex items-center gap-1.5" style=${{ color: 'var(--text-primary)' }}>
                  <span>ElecSpark</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded" style=${{ background: 'rgba(245,158,11,0.16)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.35)' }}>PRO</span>
                </div>
                <div className="text-[10px] font-mono truncate" style=${{ color: 'var(--accent-cyan-bright)' }}>
                  Simulate Real-Time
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
          <div>244 Topics • 50+ Simulators</div>
        </div>
      </aside>
    </div>
  `;
}
