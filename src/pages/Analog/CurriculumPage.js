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

  const isAnalog = subject === 'analog';
  const totalDone = completedIds.length;
  const totalPct = topics.length ? Math.round((totalDone / topics.length) * 100) : 0;

  const levelStats = [1, 2, 3].map((lvl) => {
    const lvlTopics = topics.filter((t) => t.level === lvl);
    const done = lvlTopics.filter((t) => completedIds.includes(t.id)).length;
    const pct = lvlTopics.length ? Math.round((done / lvlTopics.length) * 100) : 0;
    const names = { 1: 'Beginner Fundamentals', 2: 'Intermediate Circuit Analysis', 3: 'Advanced Design & Systems' };
    const glows = { 1: 'glow-emerald', 2: 'glow-cyan', 3: 'glow-violet' };
    return { lvl, name: names[lvl], total: lvlTopics.length, done, pct, glow: glows[lvl] };
  });

  const visibleModules = modules.filter((m) => (levelFilter === 'all' || m.level === Number(levelFilter)) && (moduleFilter === 'all' || m.id === moduleFilter));

  return html`
    <div className="space-y-5 page-enter">
      <!-- Subject Identity Banner -->
      <div className=${`lab-card ${isAnalog ? 'glow-cyan' : 'glow-violet'} p-5 relative overflow-hidden`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className=${`lab-badge ${isAnalog ? 'badge-l2' : 'badge-l3'}`}>
                <span className=${`led-dot ${isAnalog ? 'led-dot-cyan' : 'led-dot-violet'}`} style=${{ width: '6px', height: '6px' }}></span>
                ${isAnalog ? 'ANALOG ELECTRONICS TRACK' : 'DIGITAL ELECTRONICS TRACK'}
              </span>
              <span className="lab-badge badge-l1">${modules.length} Modules • ${topics.length} Topics</span>
            </div>
            <h2 className="font-display font-bold text-xl sm:text-2xl" style=${{ color: 'var(--text-primary)' }}>
              ${isAnalog
                ? 'Analog Circuits, Wave-Shaping, Filters & Amplification'
                : 'Boolean Logic, IEEE Gates, Combinational & Sequential Systems'}
            </h2>
            <p className="text-xs sm:text-sm max-w-2xl" style=${{ color: 'var(--text-secondary)' }}>
              ${isAnalog
                ? 'Master continuous-time circuits with live Shockley/MNA schematics, waveforms, Bode response, and interactive bench assessments.'
                : 'Master digital design from number systems and IEEE standard gates to Universal NAND/NOR synthesis, K-Maps, Adders, and Counters.'}
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="p-3 rounded-xl text-center min-w-[110px]"
                 style=${{
                   background: isAnalog ? 'rgba(34,211,238,0.1)' : 'rgba(168,85,247,0.12)',
                   border: `1px solid ${isAnalog ? 'rgba(34,211,238,0.35)' : 'rgba(168,85,247,0.38)'}`
                 }}>
              <div className="font-tech font-bold text-xl" style=${{ color: isAnalog ? 'var(--accent-cyan-bright)' : 'var(--accent-purple-bright)' }}>
                ${totalPct}%
              </div>
              <div className="text-[10px] font-mono" style=${{ color: 'var(--text-muted)' }}>${totalDone}/${topics.length} DONE</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Level Progression Cards -->
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        ${levelStats.map((st) => html`
          <button
            key=${st.lvl}
            onClick=${() => setLevelFilter(levelFilter === String(st.lvl) ? 'all' : String(st.lvl))}
            className=${`lab-card lab-card-interactive ${st.glow} p-4 text-left space-y-2`}
            style=${levelFilter === String(st.lvl) ? { borderColor: 'var(--accent-cyan-bright)', boxShadow: '0 0 24px rgba(34,211,238,0.3)' } : {}}
          >
            <div className="flex items-center justify-between">
              <span className="lab-badge badge-l${st.lvl}">LEVEL ${st.lvl}</span>
              <span className="font-mono text-xs font-bold" style=${{ color: 'var(--text-primary)' }}>${st.done} / ${st.total} (${st.pct}%)</span>
            </div>
            <div className="font-display font-semibold text-sm" style=${{ color: 'var(--text-primary)' }}>${st.name}</div>
            <div className="w-full h-2 rounded-full overflow-hidden" style=${{ background: 'rgba(148,163,184,0.16)' }}>
              <div className="h-full rounded-full transition-all duration-300" style=${{ width: `${st.pct}%`, background: st.lvl === 1 ? '#10b981' : st.lvl === 2 ? '#22d3ee' : '#a855f7' }}></div>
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
                ? { background: isAnalog ? 'rgba(34,211,238,0.2)' : 'rgba(168,85,247,0.22)', borderColor: isAnalog ? 'var(--accent-cyan-bright)' : 'var(--accent-purple-bright)', color: isAnalog ? 'var(--accent-cyan-bright)' : 'var(--accent-purple-bright)' }
                : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              ${f.label}
            </button>
          `)}
        </div>

        <select className="lab-select text-xs" value=${moduleFilter} onChange=${(e) => setModuleFilter(e.target.value)}>
          <option value="all">All ${isAnalog ? 'Analog' : 'Digital'} Modules</option>
          ${modules.map((m) => html`<option key=${m.id} value=${m.id}>${m.title}</option>`)}
        </select>
      </div>

      <!-- Modules & Topics List -->
      <div className="space-y-4">
        ${isAnalog && (levelFilter === 'all' || levelFilter === '2') && onNavigate && html`
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="lab-card lab-card-interactive glow-amber p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono flex items-center gap-1.5" style=${{ color: 'var(--accent-spark-bright)' }}>
                  <span className="led-dot led-dot-amber" style=${{ width: '6px', height: '6px' }}></span>
                  LEVEL 2 INTERACTIVE BENCH
                </div>
                <div className="font-display font-bold text-base mt-0.5" style=${{ color: 'var(--text-primary)' }}>5 V DC Power Supply Simulator</div>
                <div className="text-xs" style=${{ color: 'var(--text-secondary)' }}>Bridge + Reservoir Cap + LM7805 / AMS1117 / LM2596 + Thermal & Ripple Scope</div>
              </div>
              <button onClick=${() => onNavigate('power_supply')} className="lab-btn lab-btn-amber text-xs shrink-0">🔋 Launch 5 V PSU Lab</button>
            </div>
            <div className="lab-card lab-card-interactive glow-blue p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono flex items-center gap-1.5" style=${{ color: 'var(--accent-blue-bright)' }}>
                  <span className="led-dot led-dot-cyan" style=${{ width: '6px', height: '6px' }}></span>
                  LEVEL 2 16-CHAPTER LAB
                </div>
                <div className="font-display font-bold text-base mt-0.5" style=${{ color: 'var(--text-primary)' }}>Frequency Response & Filters</div>
                <div className="text-xs" style=${{ color: 'var(--text-secondary)' }}>16 Chapters, RL/RC LPF & HPF, BPF/BSF, −3 dB, Dynamic Bode Plots & Scope</div>
              </div>
              <button onClick=${() => onNavigate('filters')} className="lab-btn lab-btn-purple text-xs shrink-0">⧗ Open Filter Lab</button>
            </div>
          </div>
        `}
        ${visibleModules.map((mod) => {
          const modTopics = topics.filter((t) => t.moduleId === mod.id);
          const modDone = modTopics.filter((t) => completedIds.includes(t.id)).length;
          const modGlow = mod.level === 1 ? 'glow-emerald' : mod.level === 2 ? 'glow-cyan' : 'glow-violet';
          return html`
            <div key=${mod.id} className=${`lab-card ${modGlow} p-4 space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b" style=${{ borderColor: 'var(--border-subtle)' }}>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="lab-badge badge-l${mod.level}">Level ${mod.level}</span>
                    <h3 className="font-display font-bold text-base sm:text-lg" style=${{ color: 'var(--text-primary)' }}>${mod.title}</h3>
                  </div>
                  <p className="text-xs mt-1" style=${{ color: 'var(--text-secondary)' }}>${mod.summary}</p>
                </div>
                <div className="font-mono text-xs px-2.5 py-1 rounded-lg" style=${{ background: 'var(--bg-input)', color: 'var(--accent-cyan-bright)', border: '1px solid var(--border-subtle)' }}>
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
                      className="p-3 rounded-xl text-left transition-all flex items-start justify-between gap-2 hover:border-cyan-400/60 hover:-translate-y-0.5"
                      style=${{
                        background: done ? 'rgba(16,185,129,0.1)' : 'var(--bg-input)',
                        border: `1px solid ${done ? 'rgba(16,185,129,0.42)' : 'var(--border-subtle)'}`
                      }}
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-mono" style=${{ color: 'var(--text-muted)' }}>#${t.num} • ${mod.id}</div>
                        <div className="font-semibold text-xs sm:text-sm truncate" style=${{ color: 'var(--text-primary)' }}>${t.title}</div>
                      </div>
                      <span className="text-xs shrink-0 font-bold" style=${{ color: done ? '#34d399' : 'var(--accent-cyan-bright)' }}>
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
