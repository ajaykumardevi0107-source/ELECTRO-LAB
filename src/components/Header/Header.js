import { html } from '../../utilities/reactHtml.js';
import { NAV_ITEMS } from '../Sidebar/Sidebar.js';

export function Header({ activePage, activeTopic, userState, onToggleTheme, onOpenMenu, searchQuery, onSearchChange, searchResults, onSelectTopic }) {
  const currentNav = NAV_ITEMS.find((n) => n.id === activePage) || NAV_ITEMS[0];
  const totalCompleted = userState.completedAnalogTopics.length + userState.completedDigitalTopics.length;
  const topicLevelNames = { 1: 'Level 1 • Beginner', 2: 'Level 2 • Intermediate', 3: 'Level 3 • Advanced' };
  const isL2Route = activePage === 'power_supply' || activePage === 'filters';
  const currentLevelNum = activeTopic ? activeTopic.level : (isL2Route ? 2 : (totalCompleted >= 120 ? 3 : totalCompleted >= 45 ? 2 : 1));
  const currentLevelLabel = activeTopic
    ? (topicLevelNames[activeTopic.level] || topicLevelNames[1])
    : (isL2Route ? 'Level 2 • Intermediate' : (totalCompleted >= 120 ? 'Level 3 • Advanced' : totalCompleted >= 45 ? 'Level 2 • Intermediate' : 'Level 1 • Beginner'));

  return html`
    <header className="lab-header px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <button className="lg:hidden lab-btn lab-btn-ghost px-2.5 py-1.5" onClick=${onOpenMenu} aria-label="Open menu">
          ☰
        </button>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display font-bold text-lg sm:text-xl tracking-tight" style=${{ color: 'var(--text-primary)' }}>
              ${currentNav.label}
            </h1>
            <span className="lab-badge badge-l${currentLevelNum} hidden sm:inline-flex">${currentLevelLabel}</span>
          </div>
          <div className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>
            ElecSpark – Interactive Electronics Learning & Simulation Platform • <span style=${{ color: 'var(--accent-spark-bright, #fbbf24)' }}>Learn Electronics. Design Circuits. Simulate Real-Time. Master Engineering.</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 flex-1 max-w-md justify-end relative">
        <div className="relative flex-1 max-w-xs">
          <input
            type="text"
            className="lab-input w-full text-xs pr-7"
            placeholder="Search 244 topics (e.g., Wheatstone, 5 V PSU, RL LPF)..."
            value=${searchQuery}
            onInput=${(e) => onSearchChange(e.target.value)}
          />
          ${searchQuery && html`
            <button
              className="absolute right-2 top-1/2 -translate-y-1/2 text-xs"
              style=${{ color: 'var(--text-muted)' }}
              onClick=${() => onSearchChange('')}
            >✕</button>
          `}
          ${searchQuery.trim().length >= 2 && searchResults.length > 0 && html`
            <div className="absolute left-0 right-0 mt-1 rounded-xl shadow-2xl z-50 max-h-72 overflow-y-auto p-1.5"
                 style=${{ background: 'var(--bg-panel)', border: '1px solid var(--border-strong)' }}>
              ${searchResults.slice(0, 10).map((t) => html`
                <button
                  key=${t.id}
                  onClick=${() => { onSelectTopic(t); onSearchChange(''); }}
                  className="w-full text-left px-2.5 py-2 rounded-lg text-xs hover:bg-cyan-500/10 flex items-center justify-between gap-2"
                >
                  <span className="font-medium truncate" style=${{ color: 'var(--text-primary)' }}>${t.title}</span>
                  <span className="lab-badge badge-l${t.level} shrink-0">${t.subject.toUpperCase()} L${t.level}</span>
                </button>
              `)}
            </div>
          `}
        </div>

        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono"
             style=${{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)', color: '#34d399' }}>
          <span>Goal:</span>
          <strong>${userState.todayCompletedCount}/${userState.dailyGoalTopics}</strong>
        </div>

        <button
          onClick=${onToggleTheme}
          className="lab-btn lab-btn-ghost px-3 py-1.5 text-xs"
          title="Toggle Dark / Light Laboratory Theme"
        >
          ${userState.theme === 'dark' ? '☀ Light' : '☾ Dark'}
        </button>
      </div>
    </header>
  `;
}
