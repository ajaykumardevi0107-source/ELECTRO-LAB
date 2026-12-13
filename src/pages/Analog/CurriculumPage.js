import { useState } from 'react';
import { html } from '../../utilities/reactHtml.js';
import { TopicDetailView } from '../../components/TopicCard/TopicDetailView.js';

export function CurriculumPage({
  subject,
  modules,
  topics,
  completedIds,
  selectedTopic,
  onSelectTopic,
  onToggleComplete,
  onLaunchSimulator,
  onNavigate
}) {
  const [levelFilter, setLevelFilter] = useState('all');
  const [moduleFilter, setModuleFilter] = useState('all');

  if (selectedTopic) {
    return html`
      <${TopicDetailView}
        topic=${selectedTopic}
        isCompleted=${completedIds.includes(selectedTopic.id)}
        onToggleComplete=${onToggleComplete}
        onBack=${() => onSelectTopic(null)}
        onLaunchSimulator=${onLaunchSimulator}
        onNavigate=${onNavigate}
      />
    `;
  }

  const levelStats = [1, 2, 3].map((lvl) => {
    const lvlTopics = topics.filter((t) => t.level === lvl);
    const done = lvlTopics.filter((t) => completedIds.includes(t.id)).length;
    const pct = lvlTopics.length ? Math.round((done / lvlTopics.length) * 100) : 0;
    const names = { 1: 'Beginner Fundamentals', 2: 'Intermediate Circuit Analysis', 3: 'Advanced Design & Systems' };
    return { lvl, name: names[lvl], total: lvlTopics.length, done, pct };
  });

  const visibleModules = modules.filter((m) => (levelFilter === 'all' || m.level === Number(levelFilter)) && (moduleFilter === 'all' || m.id === moduleFilter));

  return html`
    <div className="space-y-5 page-enter">
      <!-- Level Progression Cards -->
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        ${levelStats.map((st) => html`
          <button
            key=${st.lvl}
            onClick=${() => setLevelFilter(levelFilter === String(st.lvl) ? 'all' : String(st.lvl))}
            className="lab-card lab-card-interactive p-4 text-left space-y-2"
            style=${levelFilter === String(st.lvl) ? { borderColor: 'var(--accent-cyan)' } : {}}
          >
            <div className="flex items-center justify-between">
              <span className="lab-badge badge-l${st.lvl}">LEVEL ${st.lvl}</span>
              <span className="font-mono text-xs font-bold" style=${{ color: 'var(--text-primary)' }}>${st.done} / ${st.total} (${st.pct}%)</span>
            </div>
            <div className="font-display font-semibold text-sm" style=${{ color: 'var(--text-primary)' }}>${st.name}</div>
            <div className="w-full h-1.5 rounded-full overflow-hidden" style=${{ background: 'rgba(148,163,184,0.18)' }}>
              <div className="h-full rounded-full" style=${{ width: `${st.pct}%`, background: st.lvl === 1 ? '#10b981' : st.lvl === 2 ? '#06b6d4' : '#8b5cf6' }}></div>
            </div>
          </button>
        `)}
      </div>

      <!-- Filter Bar -->
      <div className="lab-panel p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          ${[
            { val: 'all', label: `All Levels (${topics.length})` },
            { val: '1', label: 'Level 1: Beginner' },
            { val: '2', label: 'Level 2: Intermediate' },
            { val: '3', label: 'Level 3: Advanced' }
          ].map((f) => html`
            <button
              key=${f.val}
              onClick=${() => { setLevelFilter(f.val); setModuleFilter('all'); }}
              className="lab-btn px-3 py-1.5 text-xs"
              style=${levelFilter === f.val
                ? { background: 'rgba(6,182,212,0.18)', borderColor: 'var(--accent-cyan)', color: 'var(--accent-cyan-bright)' }
                : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              ${f.label}
            </button>
          `)}
        </div>

        <select className="lab-select text-xs" value=${moduleFilter} onChange=${(e) => setModuleFilter(e.target.value)}>
          <option value="all">All ${subject === 'analog' ? 'Analog' : 'Digital'} Modules</option>
          ${modules.map((m) => html`<option key=${m.id} value=${m.id}>${m.title}</option>`)}
        </select>
      </div>

      <!-- Modules & Topics List -->
      <div className="space-y-4">
        ${subject === 'analog' && (levelFilter === 'all' || levelFilter === '2') && onNavigate && html`
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="lab-card p-4 flex flex-wrap items-center justify-between gap-3" style=${{ borderColor: 'rgba(6,182,212,0.45)' }}>
              <div>
                <div className="text-[11px] font-mono" style=${{ color: 'var(--accent-cyan-bright)' }}>LEVEL 2 INTERACTIVE BENCH</div>
                <div className="font-display font-bold text-base" style=${{ color: 'var(--text-primary)' }}>5 V DC Power Supply Simulator</div>
                <div className="text-xs" style=${{ color: 'var(--text-secondary)' }}>Bridge + Reservoir Cap + LM7805 / AMS1117 / LM2596 + Thermal & Ripple Scope</div>
              </div>
              <button onClick=${() => onNavigate('power_supply')} className="lab-btn lab-btn-primary text-xs shrink-0">🔋 Launch 5 V PSU Lab</button>
            </div>
            <div className="lab-card p-4 flex flex-wrap items-center justify-between gap-3" style=${{ borderColor: 'rgba(139,92,246,0.45)' }}>
              <div>
                <div className="text-[11px] font-mono" style=${{ color: '#c4b5fd' }}>LEVEL 2 16-CHAPTER LAB</div>
                <div className="font-display font-bold text-base" style=${{ color: 'var(--text-primary)' }}>Frequency Response & Filters</div>
                <div className="text-xs" style=${{ color: 'var(--text-secondary)' }}>16 Chapters, RL/RC LPF & HPF, BPF/BSF, −3 dB, Dynamic Bode Plots & Scope</div>
              </div>
              <button onClick=${() => onNavigate('filters')} className="lab-btn lab-btn-purple text-xs shrink-0">⧗ Open Filter Lab</button>
            </div>
          </div>
        `}
        ${visibleModules.map((mod) => {
          const modTopics = topics.filter((t) => t.moduleId === mod.id);
          const modDone = modTopics.filter((t) => completedIds.includes(t.id)).length;
          return html`
            <div key=${mod.id} className="lab-card p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b" style=${{ borderColor: 'var(--border-subtle)' }}>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="lab-badge badge-l${mod.level}">Level ${mod.level}</span>
                    <h3 className="font-display font-bold text-base sm:text-lg" style=${{ color: 'var(--text-primary)' }}>${mod.title}</h3>
                  </div>
                  <p className="text-xs mt-1" style=${{ color: 'var(--text-secondary)' }}>${mod.summary}</p>
                </div>
                <div className="font-mono text-xs px-2.5 py-1 rounded" style=${{ background: 'var(--bg-input)', color: 'var(--accent-cyan-bright)' }}>
                  ${modDone}/${modTopics.length} Done
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                ${modTopics.map((t) => {
                  const done = completedIds.includes(t.id);
                  return html`
                    <button
                      key=${t.id}
                      onClick=${() => onSelectTopic(t)}
                      className="p-3 rounded-xl text-left transition-all flex items-start justify-between gap-2 hover:border-cyan-400/50"
                      style=${{
                        background: done ? 'rgba(16,185,129,0.08)' : 'var(--bg-input)',
                        border: `1px solid ${done ? 'rgba(16,185,129,0.35)' : 'var(--border-subtle)'}`
                      }}
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-mono" style=${{ color: 'var(--text-muted)' }}>#${t.num} • ${mod.id}</div>
                        <div className="font-semibold text-xs sm:text-sm truncate" style=${{ color: 'var(--text-primary)' }}>${t.title}</div>
                      </div>
                      <span className="text-xs shrink-0" style=${{ color: done ? '#34d399' : 'var(--text-muted)' }}>
                        ${done ? '✓' : '→'}
                      </span>
                    </button>
                  `;
                })}
              </div>
            </div>
          `;
        })}
      </div>
    </div>
  `;
}
