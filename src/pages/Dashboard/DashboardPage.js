import { html } from '../../utilities/reactHtml.js';

export function DashboardPage({
  userState,
  analogTopics,
  digitalTopics,
  savedExperiments,
  onNavigate,
  onOpenTopic,
  onLoadExperiment
}) {
  const analogDone = userState.completedAnalogTopics.length;
  const digitalDone = userState.completedDigitalTopics.length;
  const totalDone = analogDone + digitalDone;
  const analogPct = Math.round((analogDone / analogTopics.length) * 100);
  const digitalPct = Math.round((digitalDone / digitalTopics.length) * 100);
  const currentLevel = totalDone >= 120 ? 'Level 3 — Advanced Engineering' : totalDone >= 45 ? 'Level 2 — Intermediate Analysis' : 'Level 1 — Beginner Fundamentals';

  const avgQuiz = userState.quizHistory.length > 0
    ? Math.round(userState.quizHistory.reduce((s, q) => s + q.pct, 0) / userState.quizHistory.length)
    : null;

  const recommendedAnalog = analogTopics.find((t) => !userState.completedAnalogTopics.includes(t.id)) || analogTopics[0];
  const recommendedDigital = digitalTopics.find((t) => !userState.completedDigitalTopics.includes(t.id)) || digitalTopics[0];
  const lastTopicObj = [...analogTopics, ...digitalTopics].find((t) => t.id === userState.lastTopic?.id) || recommendedAnalog;

  return html`
    <div className="space-y-5 page-enter">
      <!-- Hero Welcome Banner -->
      <div className="lab-card p-5 sm:p-6 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="lab-badge" style=${{ background: 'rgba(245,158,11,0.16)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.4)' }}>⚡ ElecSpark Virtual Bench</span>
              <span className="lab-badge badge-l2">${currentLevel}</span>
              <span className="lab-badge badge-l1">Daily Goal: ${userState.todayCompletedCount} / ${userState.dailyGoalTopics} topics</span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight" style=${{ color: 'var(--text-primary)' }}>
              ElecSpark – Interactive Electronics Learning & Simulation Platform
            </h2>
            <p className="text-xs font-mono" style=${{ color: '#fbbf24' }}>
              "Learn Electronics. Design Circuits. Simulate Real-Time. Master Engineering."
            </p>
            <p className="text-sm" style=${{ color: 'var(--text-secondary)' }}>
              Welcome back, ${userState.learnerName}. ElecSpark integrates 244 structured Analog & Digital topics with real-time IEEE logic gate simulation, Universal Gate synthesis, 5 V Power Supply Design, 16-Chapter Filters & Bode Labs, K-Map minimization, Wheatstone Bridge, and Virtual Breadboard Lab.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button onClick=${() => onOpenTopic(lastTopicObj)} className="lab-btn lab-btn-primary px-4 py-2.5">
              ▶ Continue Learning (${lastTopicObj.title})
            </button>
            <button onClick=${() => onNavigate('simulator')} className="lab-btn lab-btn-purple px-4 py-2.5">
              ⚡ Open Virtual Lab
            </button>
          </div>
        </div>
      </div>

      <!-- KPI Metric Strip -->
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="lab-card p-4">
          <div className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>COMPLETED TOPICS</div>
          <div className="font-display font-bold text-2xl mt-1" style=${{ color: 'var(--accent-cyan-bright)' }}>
            ${totalDone} <span className="text-sm font-normal" style=${{ color: 'var(--text-muted)' }}>/ ${analogTopics.length + digitalTopics.length}</span>
          </div>
          <div className="text-xs mt-1" style=${{ color: 'var(--text-secondary)' }}>Analog ${analogDone} • Digital ${digitalDone}</div>
        </div>

        <div className="lab-card p-4">
          <div className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>SIMULATION RUNS</div>
          <div className="font-display font-bold text-2xl mt-1" style=${{ color: '#a78bfa' }}>${userState.simulationCount}</div>
          <div className="text-xs mt-1" style=${{ color: 'var(--text-secondary)' }}>Interactive circuit runs</div>
        </div>

        <div className="lab-card p-4">
          <div className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>QUIZ PERFORMANCE</div>
          <div className="font-display font-bold text-2xl mt-1" style=${{ color: '#34d399' }}>
            ${avgQuiz !== null ? `${avgQuiz}%` : '—'}
          </div>
          <div className="text-xs mt-1" style=${{ color: 'var(--text-secondary)' }}>${userState.quizHistory.length} exam(s) logged</div>
        </div>

        <div className="lab-card p-4">
          <div className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>SAVED CIRCUITS</div>
          <div className="font-display font-bold text-2xl mt-1" style=${{ color: '#fbbf24' }}>${savedExperiments.length}</div>
          <div className="text-xs mt-1" style=${{ color: 'var(--text-secondary)' }}>Stored in IndexedDB</div>
        </div>
      </div>

      <!-- 3 Core Pillars: Analog, Digital, Virtual Laboratory -->
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <!-- Analog Card -->
        <div className="lab-card lab-card-interactive p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300">12 MODULES • 160 TOPICS</span>
              <span className="font-mono font-bold text-sm text-cyan-400">${analogPct}%</span>
            </div>
            <h3 className="font-display font-bold text-xl" style=${{ color: 'var(--text-primary)' }}>Analog Electronics</h3>
            <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>
              From Ohm’s Law, KCL/KVL, and PN junctions to Clippers, Clampers, Rectifiers, Voltage Multipliers, BJTs, RC Filters, Op-Amps, and 555 Oscillators.
            </p>
            <div className="w-full h-2 rounded-full overflow-hidden" style=${{ background: 'rgba(148,163,184,0.18)' }}>
              <div className="h-full rounded-full" style=${{ width: `${analogPct}%`, background: 'linear-gradient(90deg, #06b6d4, #22d3ee)' }}></div>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t" style=${{ borderColor: 'var(--border-subtle)' }}>
            <button onClick=${() => onOpenTopic(recommendedAnalog)} className="text-xs font-mono truncate max-w-[65%] text-left hover:underline" style=${{ color: 'var(--accent-cyan-bright)' }}>
              Next: ${recommendedAnalog.title} →
            </button>
            <button onClick=${() => onNavigate('analog')} className="lab-btn lab-btn-secondary px-3 py-1.5 text-xs">Explore</button>
          </div>
        </div>

        <!-- Digital Card -->
        <div className="lab-card lab-card-interactive p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-violet-500/15 text-violet-300">9 MODULES • 84 TOPICS</span>
              <span className="font-mono font-bold text-sm text-violet-400">${digitalPct}%</span>
            </div>
            <h3 className="font-display font-bold text-xl" style=${{ color: 'var(--text-primary)' }}>Digital Electronics</h3>
            <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>
              Number Systems, Logic Gates, Boolean Algebra, Karnaugh Maps, Adders/Subtractors, MUX/Decoders, Flip-Flops, Counters, Shift Registers & Memory.
            </p>
            <div className="w-full h-2 rounded-full overflow-hidden" style=${{ background: 'rgba(148,163,184,0.18)' }}>
              <div className="h-full rounded-full" style=${{ width: `${digitalPct}%`, background: 'linear-gradient(90deg, #8b5cf6, #c084fc)' }}></div>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t" style=${{ borderColor: 'var(--border-subtle)' }}>
            <button onClick=${() => onOpenTopic(recommendedDigital)} className="text-xs font-mono truncate max-w-[65%] text-left hover:underline" style=${{ color: '#c4b5fd' }}>
              Next: ${recommendedDigital.title} →
            </button>
            <button onClick=${() => onNavigate('digital')} className="lab-btn lab-btn-purple px-3 py-1.5 text-xs">Explore</button>
          </div>
        </div>

        <!-- Virtual Laboratory Card -->
        <div className="lab-card lab-card-interactive p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">LIVE SIMULATION SUITE</span>
              <span className="font-mono font-bold text-sm text-emerald-400">SVG + CANVAS</span>
            </div>
            <h3 className="font-display font-bold text-xl" style=${{ color: 'var(--text-primary)' }}>Virtual Laboratory</h3>
            <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>
              Interactive Analog & Digital Circuit Simulators, Diode Wave-Shaping Lab, Voltage Multiplier Lab, Real-Time RC Filter Bode Lab, Scope & K-Map Lab.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button onClick=${() => onNavigate('simulator')} className="lab-badge badge-l1 cursor-pointer">Circuit Sim</button>
              <button onClick=${() => onNavigate('virtual_lab')} className="lab-badge badge-warn cursor-pointer">Breadboard Lab</button>
              <button onClick=${() => onNavigate('oscilloscope')} className="lab-badge badge-l2 cursor-pointer">Oscilloscope</button>
              <button onClick=${() => onNavigate('kmap')} className="lab-badge badge-l3 cursor-pointer">K-Map Lab</button>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t" style=${{ borderColor: 'var(--border-subtle)' }}>
            <span className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>Hardware & Bench Ready</span>
            <button onClick=${() => onNavigate('simulator')} className="lab-btn lab-btn-primary px-3 py-1.5 text-xs">Launch Lab</button>
          </div>
        </div>
      </div>

      <!-- Bottom Row: Recommended Topics + Recently Saved Circuits -->
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="lab-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-base" style=${{ color: 'var(--text-primary)' }}>Recommended Next Topics</h3>
            <span className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>Prerequisite Ordered</span>
          </div>
          <div className="space-y-2">
            ${[recommendedAnalog, recommendedDigital].map((t) => html`
              <div key=${t.id} className="p-3 rounded-xl flex items-center justify-between gap-3" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="lab-badge badge-l${t.level}">${t.subject.toUpperCase()} L${t.level}</span>
                    <span className="text-xs font-mono truncate" style=${{ color: 'var(--text-muted)' }}>${t.moduleTitle}</span>
                  </div>
                  <div className="font-semibold text-sm mt-1 truncate" style=${{ color: 'var(--text-primary)' }}>${t.title}</div>
                </div>
                <button onClick=${() => onOpenTopic(t)} className="lab-btn lab-btn-secondary px-3 py-1.5 text-xs shrink-0">Study →</button>
              </div>
            `)}
          </div>
        </div>

        <div className="lab-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-base" style=${{ color: 'var(--text-primary)' }}>Recently Opened & Saved Experiments</h3>
            <button onClick=${() => onNavigate('experiments')} className="text-xs font-mono hover:underline" style=${{ color: 'var(--accent-cyan-bright)' }}>
              View All →
            </button>
          </div>
          ${savedExperiments.length === 0
            ? html`<div className="p-4 rounded-xl text-xs text-center" style=${{ background: 'var(--bg-input)', color: 'var(--text-muted)' }}>
                No saved experiments yet. Open the Circuit Simulator and click "Save Circuit" to store parameters and observation notes!
              </div>`
            : html`<div className="space-y-2">
                ${savedExperiments.slice(0, 3).map((exp) => html`
                  <div key=${exp.id} className="p-3 rounded-xl flex items-center justify-between gap-3" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate" style=${{ color: 'var(--text-primary)' }}>${exp.name}</div>
                      <div className="text-xs font-mono truncate" style=${{ color: 'var(--text-muted)' }}>
                        ${exp.circuitLabel || exp.circuitId} • ${new Date(exp.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <button onClick=${() => onLoadExperiment(exp)} className="lab-btn lab-btn-ghost px-3 py-1.5 text-xs shrink-0">Load</button>
                  </div>
                `)}
              </div>`}
        </div>
      </div>
    </div>
  `;
}
