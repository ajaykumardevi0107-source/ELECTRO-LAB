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

  const benchHighlights = [
    {
      id: 'virtual_lab',
      badge: 'BREADBOARD LAB',
      badgeColor: '#34d399',
      glowClass: 'glow-emerald',
      title: 'Virtual Breadboard & LED Mini-Projects',
      desc: 'Wire DC supplies, switches, resistors, LEDs, multimeters, and troubleshoot live fault challenges.',
      action: 'Open Breadboard'
    },
    {
      id: 'power_supply',
      badge: 'POWER DESIGN',
      badgeColor: '#fbbf24',
      glowClass: 'glow-amber',
      title: '5 V DC Regulated Power Supply',
      desc: 'Simulate transformer step-down, 4-diode bridge rectification, ripple droop, LM7805/AMS1117/LM2596 & thermals.',
      action: 'Open 5 V PSU'
    },
    {
      id: 'filters',
      badge: '16-CHAPTER LAB',
      badgeColor: '#60a5fa',
      glowClass: 'glow-blue',
      title: 'Frequency Response & Bode Filters',
      desc: 'Explore RL, RC & RLC low-pass, high-pass, band-pass, and notch filters with live Bode & scope plots.',
      action: 'Open Filter Lab'
    },
    {
      id: 'kmap',
      badge: 'BOOLEAN SYNTHESIS',
      badgeColor: '#c084fc',
      glowClass: 'glow-violet',
      title: 'K-Map Minimization & Gate Builder',
      desc: 'Minimize 2–4 variable SOP/POS maps and synthesize real IEEE AND/OR/NAND/NOR logic circuits.',
      action: 'Open K-Map Lab'
    },
    {
      id: 'oscilloscope',
      badge: 'DUAL-CHANNEL DSO',
      badgeColor: '#22d3ee',
      glowClass: 'glow-cyan',
      title: 'Virtual Dual-Trace Oscilloscope',
      desc: 'Inspect sine, square, PWM, triangle, AM & FM signals with real-time Vpp, Vrms, and phase measurements.',
      action: 'Open Scope'
    },
    {
      id: 'hardware',
      badge: 'BENCH & VIVA',
      badgeColor: '#fb7185',
      glowClass: 'glow-rose',
      title: 'Practical Hardware & Exam Centre',
      desc: 'Bridge software models to physical breadboards, verified IC pinouts, 32 calculators, and timed assessments.',
      action: 'Open Hardware Lab'
    }
  ];

  return html`
    <div className="space-y-6 page-enter">
      <!-- Hero Engineering Banner -->
      <section className="lab-hero-card p-5 sm:p-7">
        <!-- Animated PCB Trace Background SVG -->
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-45" viewBox="0 0 1100 360" preserveAspectRatio="none" aria-hidden="true">
          <path d="M 0 65 H 220 L 260 105 H 520 L 560 65 H 1100" fill="none" stroke="rgba(34,211,238,0.22)" strokeWidth="1.5" />
          <path d="M 0 65 H 220 L 260 105 H 520 L 560 65 H 1100" fill="none" stroke="#22d3ee" strokeWidth="2" className="animate-trace-pulse" />
          <path d="M 0 285 H 180 L 230 235 H 640 L 690 275 H 1100" fill="none" stroke="rgba(168,85,247,0.24)" strokeWidth="1.5" />
          <path d="M 0 285 H 180 L 230 235 H 640 L 690 275 H 1100" fill="none" stroke="#c084fc" strokeWidth="2" className="animate-trace-pulse" style=${{ animationDelay: '1.3s' }} />
          <path d="M 320 0 V 85 L 360 125 V 360" fill="none" stroke="rgba(251,191,36,0.18)" strokeWidth="1.2" />
          <circle cx="260" cy="105" r="4" fill="#22d3ee" className="animate-node-pulse" />
          <circle cx="560" cy="65" r="4" fill="#fbbf24" className="animate-node-pulse" />
          <circle cx="640" cy="235" r="4" fill="#c084fc" className="animate-node-pulse" />
          <circle cx="360" cy="125" r="4" fill="#34d399" className="animate-node-pulse" />
        </svg>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="lab-badge badge-warn">
                <span className="led-dot led-dot-amber" style=${{ width: '6px', height: '6px' }}></span>
                ⚡ ElecSpark Virtual Bench
              </span>
              <span className="lab-badge badge-l2">${currentLevel}</span>
              <span className="lab-badge badge-l1">Daily Goal: ${userState.todayCompletedCount} / ${userState.dailyGoalTopics} topics</span>
            </div>

            <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-tight leading-tight text-white">
              ElecSpark – Interactive Electronics Learning & Simulation Platform
            </h2>

            <p className="text-xs sm:text-sm font-mono flex flex-wrap items-center gap-2" style=${{ color: '#fbbf24' }}>
              <span>"Learn Electronics. Design Circuits. Simulate Real-Time. Master Engineering."</span>
            </p>

            <p className="text-sm leading-relaxed max-w-3xl text-slate-300">
              Welcome back, <strong className="text-white">${userState.learnerName}</strong>. ElecSpark integrates 244 structured Analog & Digital topics with real-time IEEE logic gate simulation, Universal Gate synthesis, 5 V Power Supply Design, 16-Chapter Filters & Bode Labs, K-Map minimization, Wheatstone Bridge, and Virtual Breadboard Lab.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button onClick=${() => onOpenTopic(lastTopicObj)} className="lab-btn lab-btn-primary px-4 py-2.5">
                ▶ Continue Learning (${lastTopicObj.title})
              </button>
              <button onClick=${() => onNavigate('simulator')} className="lab-btn lab-btn-amber px-4 py-2.5">
                ⚡ Open Virtual Lab
              </button>
              <button onClick=${() => onNavigate('virtual_lab')} className="lab-btn lab-btn-emerald px-4 py-2.5">
                🔌 Breadboard Lab
              </button>
            </div>
          </div>

          <!-- Right Floating Multi-Color Telemetry Visual -->
          <div className="lg:col-span-4">
            <div className="rounded-2xl p-4 space-y-3 animate-float-core"
                 style=${{
                   background: 'rgba(6, 12, 28, 0.78)',
                   border: '1px solid rgba(56, 189, 248, 0.35)',
                   boxShadow: '0 16px 40px rgba(0,0,0,0.45), 0 0 30px rgba(34,211,238,0.16), 0 0 28px rgba(168,85,247,0.14)',
                   backdropFilter: 'blur(14px)'
                 }}>
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="flex items-center gap-1.5 text-cyan-300">
                  <span className="led-dot led-dot-cyan" style=${{ width: '6px', height: '6px' }}></span>
                  LIVE LAB TELEMETRY
                </span>
                <span className="text-emerald-300">MNA + IEEE</span>
              </div>

              <!-- Mini Multi-Color Oscilloscope & Gate Preview SVG -->
              <svg viewBox="0 0 280 96" className="w-full h-24 rounded-xl" style=${{ background: '#040916', border: '1px solid rgba(56,189,248,0.2)' }}>
                <line x1="0" y1="48" x2="280" y2="48" stroke="rgba(148,163,184,0.16)" strokeDasharray="3 3" />
                <line x1="140" y1="0" x2="140" y2="96" stroke="rgba(148,163,184,0.16)" strokeDasharray="3 3" />
                <path d="M 10 48 Q 35 12, 60 48 T 110 48 T 160 48 T 210 48 T 260 48" fill="none" stroke="#22d3ee" strokeWidth="2.4" />
                <polyline points="14,72 44,72 44,24 84,24 84,72 124,72 124,24 164,24 164,72 214,72 214,24 256,24" fill="none" stroke="#c084fc" strokeWidth="1.9" strokeOpacity="0.9" />
                <circle cx="110" cy="48" r="3.5" fill="#fbbf24" />
                <circle cx="210" cy="48" r="3.5" fill="#34d399" />
              </svg>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-xl" style=${{ background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.28)' }}>
                  <div className="font-tech font-bold text-base text-cyan-300">${analogTopics.length + digitalTopics.length}</div>
                  <div className="text-[10px] text-slate-300">Structured Topics</div>
                </div>
                <div className="p-2.5 rounded-xl" style=${{ background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.3)' }}>
                  <div className="font-tech font-bold text-base text-violet-300">50+</div>
                  <div className="text-[10px] text-slate-300">Live Simulators</div>
                </div>
                <div className="p-2.5 rounded-xl" style=${{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.28)' }}>
                  <div className="font-tech font-bold text-base text-emerald-300">100%</div>
                  <div className="text-[10px] text-slate-300">Real-Time Math</div>
                </div>
                <div className="p-2.5 rounded-xl" style=${{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)' }}>
                  <div className="font-tech font-bold text-base text-amber-300">32+</div>
                  <div className="text-[10px] text-slate-300">ECE Calculators</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Multi-Color KPI Metric Strip -->
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="lab-card lab-card-interactive glow-cyan p-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-mono tracking-wider" style=${{ color: 'var(--text-muted)' }}>COMPLETED TOPICS</div>
            <span className="led-dot led-dot-cyan"></span>
          </div>
          <div className="font-tech font-bold text-2xl mt-1.5" style=${{ color: 'var(--accent-cyan-bright)' }}>
            ${totalDone} <span className="text-sm font-mono font-normal" style=${{ color: 'var(--text-muted)' }}>/ ${analogTopics.length + digitalTopics.length}</span>
          </div>
          <div className="text-xs mt-1" style=${{ color: 'var(--text-secondary)' }}>Analog ${analogDone} • Digital ${digitalDone}</div>
        </div>

        <div className="lab-card lab-card-interactive glow-violet p-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-mono tracking-wider" style=${{ color: 'var(--text-muted)' }}>SIMULATION RUNS</div>
            <span className="led-dot led-dot-violet"></span>
          </div>
          <div className="font-tech font-bold text-2xl mt-1.5" style=${{ color: 'var(--accent-purple-bright)' }}>${userState.simulationCount}</div>
          <div className="text-xs mt-1" style=${{ color: 'var(--text-secondary)' }}>Interactive circuit runs</div>
        </div>

        <div className="lab-card lab-card-interactive glow-emerald p-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-mono tracking-wider" style=${{ color: 'var(--text-muted)' }}>QUIZ PERFORMANCE</div>
            <span className="led-dot led-dot-emerald"></span>
          </div>
          <div className="font-tech font-bold text-2xl mt-1.5" style=${{ color: 'var(--accent-emerald-bright)' }}>
            ${avgQuiz !== null ? `${avgQuiz}%` : '—'}
          </div>
          <div className="text-xs mt-1" style=${{ color: 'var(--text-secondary)' }}>${userState.quizHistory.length} exam(s) logged</div>
        </div>

        <div className="lab-card lab-card-interactive glow-amber p-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-mono tracking-wider" style=${{ color: 'var(--text-muted)' }}>SAVED CIRCUITS</div>
            <span className="led-dot led-dot-amber"></span>
          </div>
          <div className="font-tech font-bold text-2xl mt-1.5" style=${{ color: 'var(--accent-spark-bright)' }}>${savedExperiments.length}</div>
          <div className="text-xs mt-1" style=${{ color: 'var(--text-secondary)' }}>Stored in IndexedDB</div>
        </div>
      </section>

      <!-- 3 Core Engineering Pillars -->
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <!-- Analog Card -->
        <div className="lab-card lab-card-interactive glow-cyan p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="lab-badge badge-l2">12 MODULES • 160 TOPICS</span>
              <span className="font-tech font-bold text-sm" style=${{ color: 'var(--accent-cyan-bright)' }}>${analogPct}%</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display font-bold text-xl" style=${{ color: 'var(--text-primary)' }}>Analog Electronics</h3>
              <span className="text-xs font-mono px-2 py-0.5 rounded-md" style=${{ background: 'rgba(34,211,238,0.12)', color: 'var(--accent-cyan-bright)' }}>∿ AC / DC</span>
            </div>
            <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>
              From Ohm’s Law, KCL/KVL, and PN junctions to Clippers, Clampers, Rectifiers, Voltage Multipliers, BJTs, RC Filters, Op-Amps, and 555 Oscillators.
            </p>
            <div className="w-full h-2.5 rounded-full overflow-hidden p-0.5" style=${{ background: 'rgba(148,163,184,0.14)' }}>
              <div className="h-full rounded-full transition-all duration-500" style=${{ width: `${Math.max(analogPct, 2)}%`, background: 'linear-gradient(90deg, #06b6d4, #22d3ee, #3b82f6)', boxShadow: '0 0 10px rgba(34,211,238,0.65)' }}></div>
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t" style=${{ borderColor: 'var(--border-subtle)' }}>
            <button onClick=${() => onOpenTopic(recommendedAnalog)} className="text-xs font-mono truncate max-w-[64%] text-left hover:underline" style=${{ color: 'var(--accent-cyan-bright)' }}>
              Next: ${recommendedAnalog.title} →
            </button>
            <button onClick=${() => onNavigate('analog')} className="lab-btn lab-btn-secondary px-3 py-1.5 text-xs">Explore</button>
          </div>
        </div>

        <!-- Digital Card -->
        <div className="lab-card lab-card-interactive glow-violet p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="lab-badge badge-l3">9 MODULES • 84 TOPICS</span>
              <span className="font-tech font-bold text-sm" style=${{ color: 'var(--accent-purple-bright)' }}>${digitalPct}%</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display font-bold text-xl" style=${{ color: 'var(--text-primary)' }}>Digital Electronics</h3>
              <span className="text-xs font-mono px-2 py-0.5 rounded-md" style=${{ background: 'rgba(168,85,247,0.14)', color: 'var(--accent-purple-bright)' }}>⊞ LOGIC</span>
            </div>
            <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>
              Number Systems, Logic Gates, Boolean Algebra, Karnaugh Maps, Adders/Subtractors, MUX/Decoders, Flip-Flops, Counters, Shift Registers & Memory.
            </p>
            <div className="w-full h-2.5 rounded-full overflow-hidden p-0.5" style=${{ background: 'rgba(148,163,184,0.14)' }}>
              <div className="h-full rounded-full transition-all duration-500" style=${{ width: `${Math.max(digitalPct, 2)}%`, background: 'linear-gradient(90deg, #7c3aed, #a855f7, #ec4899)', boxShadow: '0 0 10px rgba(168,85,247,0.65)' }}></div>
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t" style=${{ borderColor: 'var(--border-subtle)' }}>
            <button onClick=${() => onOpenTopic(recommendedDigital)} className="text-xs font-mono truncate max-w-[64%] text-left hover:underline" style=${{ color: 'var(--accent-purple-bright)' }}>
              Next: ${recommendedDigital.title} →
            </button>
            <button onClick=${() => onNavigate('digital')} className="lab-btn lab-btn-purple px-3 py-1.5 text-xs">Explore</button>
          </div>
        </div>

        <!-- Virtual Laboratory Card -->
        <div className="lab-card lab-card-interactive glow-emerald p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="lab-badge badge-l1">LIVE SIMULATION SUITE</span>
              <span className="font-mono font-bold text-xs" style=${{ color: 'var(--accent-emerald-bright)' }}>SVG + CANVAS</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display font-bold text-xl" style=${{ color: 'var(--text-primary)' }}>Virtual Laboratory</h3>
              <span className="text-xs font-mono px-2 py-0.5 rounded-md" style=${{ background: 'rgba(16,185,129,0.14)', color: 'var(--accent-emerald-bright)' }}>⚡ LIVE</span>
            </div>
            <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>
              Interactive Analog & Digital Circuit Simulators, Diode Wave-Shaping Lab, Voltage Multiplier Lab, Real-Time RC Filter Bode Lab, Scope & K-Map Lab.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button onClick=${() => onNavigate('simulator')} className="lab-badge badge-warn cursor-pointer hover:scale-105 transition-transform">Circuit Sim</button>
              <button onClick=${() => onNavigate('virtual_lab')} className="lab-badge badge-l1 cursor-pointer hover:scale-105 transition-transform">Breadboard Lab</button>
              <button onClick=${() => onNavigate('oscilloscope')} className="lab-badge badge-l2 cursor-pointer hover:scale-105 transition-transform">Oscilloscope</button>
              <button onClick=${() => onNavigate('kmap')} className="lab-badge badge-l3 cursor-pointer hover:scale-105 transition-transform">K-Map Lab</button>
              <button onClick=${() => onNavigate('power_supply')} className="lab-badge badge-danger cursor-pointer hover:scale-105 transition-transform">5 V PSU</button>
              <button onClick=${() => onNavigate('filters')} className="lab-badge badge-blue cursor-pointer hover:scale-105 transition-transform">Bode Filters</button>
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t" style=${{ borderColor: 'var(--border-subtle)' }}>
            <span className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>Hardware & Bench Ready</span>
            <button onClick=${() => onNavigate('simulator')} className="lab-btn lab-btn-emerald px-3 py-1.5 text-xs">Launch Lab</button>
          </div>
        </div>
      </section>

      <!-- Multi-Color Interactive Lab & Mini-Project Workbench Grid -->
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest" style=${{ color: 'var(--accent-cyan-bright)' }}>
              INTERACTIVE ENGINEERING WORKBENCHES & PRACTICAL PROJECTS
            </div>
            <h3 className="font-display font-bold text-lg sm:text-xl" style=${{ color: 'var(--text-primary)' }}>
              Explore Specialized Electronics Benches
            </h3>
          </div>
          <button onClick=${() => onNavigate('calculations')} className="lab-btn lab-btn-secondary text-xs">
            ∑ 32+ Engineering Calculators →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${benchHighlights.map((item) => html`
            <button
              key=${item.id}
              onClick=${() => onNavigate(item.id)}
              className=${`lab-card lab-card-interactive ${item.glowClass} p-4 text-left flex flex-col justify-between space-y-3`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full"
                        style=${{ background: `${item.badgeColor}20`, color: item.badgeColor, border: `1px solid ${item.badgeColor}55` }}>
                    ${item.badge}
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full" style=${{ background: item.badgeColor, boxShadow: `0 0 12px ${item.badgeColor}` }}></span>
                </div>
                <div className="font-display font-bold text-base" style=${{ color: 'var(--text-primary)' }}>${item.title}</div>
                <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>${item.desc}</p>
              </div>
              <div className="text-xs font-mono font-semibold flex items-center justify-between pt-2 border-t"
                   style=${{ borderColor: 'var(--border-subtle)', color: item.badgeColor }}>
                <span>${item.action}</span>
                <span>→</span>
              </div>
            </button>
          `)}
        </div>
      </section>

      <!-- Bottom Row: Recommended Topics + Recently Saved Circuits -->
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="lab-card glow-blue p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-base flex items-center gap-2" style=${{ color: 'var(--text-primary)' }}>
              <span className="led-dot led-dot-cyan"></span>
              Recommended Next Topics
            </h3>
            <span className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>Prerequisite Ordered</span>
          </div>
          <div className="space-y-2.5">
            ${[recommendedAnalog, recommendedDigital].map((t) => html`
              <div key=${t.id} className="p-3 rounded-xl flex items-center justify-between gap-3 transition-colors" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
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

        <div className="lab-card glow-amber p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-base flex items-center gap-2" style=${{ color: 'var(--text-primary)' }}>
              <span className="led-dot led-dot-amber"></span>
              Recently Opened & Saved Experiments
            </h3>
            <button onClick=${() => onNavigate('experiments')} className="text-xs font-mono hover:underline" style=${{ color: 'var(--accent-cyan-bright)' }}>
              View All →
            </button>
          </div>
          ${savedExperiments.length === 0
            ? html`<div className="p-5 rounded-xl text-xs text-center space-y-2" style=${{ background: 'var(--bg-input)', color: 'var(--text-muted)', border: '1px dashed var(--border-subtle)' }}>
                <div>No saved experiments yet. Open the Circuit Simulator and click "Save Circuit" to store parameters and observation notes!</div>
                <button onClick=${() => onNavigate('simulator')} className="lab-btn lab-btn-amber px-3 py-1.5 text-xs">Open Circuit Simulator →</button>
              </div>`
            : html`<div className="space-y-2.5">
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
      </section>
    </div>
  `;
}
