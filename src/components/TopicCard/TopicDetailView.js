import { useState, useEffect } from 'react';
import { html } from '../../utilities/reactHtml.js';
import { AnalogSchematic } from '../CircuitCanvas/AnalogSchematic.js';
import { DigitalSchematic } from '../CircuitCanvas/DigitalSchematic.js';
import { DIGITAL_CIRCUIT_DEFS, evaluateCombinational, generateTruthTable } from '../../engines/digitalEngine/digitalSimulator.js';
import { ANALOG_CIRCUIT_DEFS, simulateAnalogCircuit } from '../../engines/analogEngine/analogSimulator.js';
import { WheatstoneBridgeLab } from '../WheatstoneBridge/WheatstoneBridgeLab.js';

export function TopicDetailView({ topic, isCompleted, onToggleComplete, onBack, onLaunchSimulator, onNavigate }) {
  const [tier, setTier] = useState('beginner');
  const [selectedPart, setSelectedPart] = useState(null);
  const [mcqChoice, setMcqChoice] = useState({});
  const [showSignalPath, setShowSignalPath] = useState(true);
  const [activeDigId, setActiveDigId] = useState(topic?.simId || 'AND');
  const [digInputs, setDigInputs] = useState({ A: 1, B: 0 });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setSelectedPart(null);
    const defaultTier = topic?.level === 3 ? 'advanced' : topic?.level === 2 ? 'intermediate' : 'beginner';
    setTier(defaultTier);
    const nextSimId = topic?.simId === 'KMAP' ? 'XOR' : (topic?.simId || 'AND');
    setActiveDigId(nextSimId);
    const def = DIGITAL_CIRCUIT_DEFS.find((d) => d.id === nextSimId);
    if (def && def.inputs.length > 0) {
      const init = {};
      def.inputs.forEach((k, i) => { init[k] = i === 0 ? 1 : 0; });
      setDigInputs(init);
    } else {
      setDigInputs({ A: 1, B: 0 });
    }
  }, [topic?.id]);

  if (!topic) return null;
  const content = topic.levels[tier] || topic.levels.beginner;
  const isAnalog = topic.subject === 'analog';
  const topicParams = isAnalog ? (ANALOG_CIRCUIT_DEFS[topic.simId]?.defaults || {}) : {};

  // Preview simulation data for live diagram inside lesson (using aligned defaults)
  const analogPreview = isAnalog ? simulateAnalogCircuit(topic.simId, topicParams, 0) : null;
  const effectiveDigId = !isAnalog ? activeDigId : 'AND';
  const activeDigDef = DIGITAL_CIRCUIT_DEFS.find((d) => d.id === effectiveDigId);
  const digitalPreview = !isAnalog && topic.simId !== 'KMAP'
    ? evaluateCombinational(effectiveDigId, digInputs)
    : { outputs: { Y: 1 }, internals: {} };
  const digTruthTable = !isAnalog && topic.simId !== 'KMAP' ? generateTruthTable(effectiveDigId) : { headers: [], rows: [] };
  const isUniversalTopic = !isAnalog && (topic.title === 'Universal Gates' || topic.title === "De Morgan's Theorems");
  const universalVariants = ['NOT_USING_NAND', 'AND_USING_NAND', 'OR_USING_NAND', 'NOT_USING_NOR', 'OR_USING_NOR', 'AND_USING_NOR'];

  const signalPathSteps = isAnalog
    ? [
        '1. Source Excitation: Input supply establishes potential difference across the primary entry node.',
        '2. Series / Limiting Impedance: Current flows through series resistance/reactance, dropping voltage proportionally.',
        '3. Active / Nonlinear Stage: Diodes, transistors, or op-amps shape, rectify, clip, clamp, or amplify the signal.',
        '4. Output & Ground Return: Conditioned voltage develops across load RL and returns cleanly to reference ground (KCL/KVL closed loop).'
      ]
    : [
        '1. Binary Input Stage: Input switches drive discrete HIGH (1) or LOW (0) potentials into gate input pins.',
        '2. Logic Evaluation Core: Complementary transistor gates evaluate Boolean product/sum terms with minimal propagation delay.',
        '3. Intermediate Steering / Memory: Adders, multiplexers, or clocked flip-flops combine or latch bits.',
        '4. Output Indicator Stage: Output logic drives indicator LEDs or downstream bus lines cleanly.'
      ];

  return html`
    <div className="space-y-4 page-enter">
      <!-- Top Bar -->
      <div className=${`lab-card ${isAnalog ? 'glow-cyan' : 'glow-violet'} p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3`}>
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <button onClick=${onBack} className="lab-btn lab-btn-ghost px-2.5 py-1 text-xs">← Back to Modules</button>
            <span className="lab-badge badge-l${topic.level}">Level ${topic.level}</span>
            <span className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>${topic.moduleTitle}</span>
          </div>
          <h2 className="font-display font-bold text-xl sm:text-2xl" style=${{ color: 'var(--text-primary)' }}>
            ${topic.num}. ${topic.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick=${() => onToggleComplete(topic)}
            className=${`lab-btn ${isCompleted ? 'lab-btn-emerald' : 'lab-btn-ghost'}`}
          >
            ${isCompleted ? '✓ Completed' : '○ Mark Complete'}
          </button>
          ${topic.simId === 'psu_5v_dc' && onNavigate && html`
            <button onClick=${() => onNavigate('power_supply')} className="lab-btn lab-btn-amber">
              🔋 Open 5 V PSU Workbench
            </button>
          `}
          ${['rl_low_pass', 'rc_low_pass', 'rl_high_pass', 'rc_high_pass', 'rlc_band_pass', 'rlc_band_stop'].includes(topic.simId) && onNavigate && html`
            <button onClick=${() => onNavigate('filters')} className="lab-btn lab-btn-purple">
              ⧗ Open Filter & Bode Lab
            </button>
          `}
          <button
            onClick=${() => onLaunchSimulator(topic)}
            className="lab-btn lab-btn-primary"
          >
            ⚡ Open in Simulator
          </button>
        </div>
      </div>

      <!-- 3-Tier Tabs -->
      <div className="flex flex-wrap gap-2">
        ${[
          { id: 'beginner', label: 'Level 1: Beginner', cls: 'badge-l1' },
          { id: 'intermediate', label: 'Level 2: Intermediate', cls: 'badge-l2' },
          { id: 'advanced', label: 'Level 3: Advanced', cls: 'badge-l3' }
        ].map((tab) => html`
          <button
            key=${tab.id}
            onClick=${() => setTier(tab.id)}
            className="lab-btn px-4 py-2 text-xs sm:text-sm"
            style=${tier === tab.id
              ? { background: 'rgba(6,182,212,0.18)', borderColor: 'var(--accent-cyan)', color: 'var(--accent-cyan-bright)' }
              : { background: 'var(--bg-panel)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            ${tab.label}
          </button>
        `)}
      </div>

      <!-- Interactive Circuit + Explain This Circuit -->
      ${topic.simId === 'wheatstone_bridge' && html`<${WheatstoneBridgeLab} />`}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 space-y-3">
          ${isAnalog
            ? html`<${AnalogSchematic}
                circuitId=${topic.simId}
                params=${topicParams}
                simResult=${analogPreview}
                running=${true}
                onSelectComponent=${setSelectedPart}
              />`
            : html`<div className="lab-panel p-3 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono" style=${{ color: 'var(--text-secondary)' }}>
                    Interactive Digital Schematic (${activeDigDef?.name || effectiveDigId})
                  </div>
                  ${activeDigDef?.formula && html`
                    <span className="text-xs font-mono font-bold" style=${{ color: 'var(--accent-cyan-bright)' }}>${activeDigDef.formula}</span>
                  `}
                </div>
                ${isUniversalTopic && html`
                  <div className="flex flex-wrap gap-1.5">
                    ${universalVariants.map((uid) => {
                      const udef = DIGITAL_CIRCUIT_DEFS.find((d) => d.id === uid);
                      return html`
                        <button
                          key=${uid}
                          onClick=${() => {
                            setActiveDigId(uid);
                            const init = {};
                            (udef?.inputs || []).forEach((k, i) => { init[k] = i === 0 ? 1 : 0; });
                            setDigInputs(init);
                          }}
                          className="px-2.5 py-1 rounded text-[11px] font-mono"
                          style=${activeDigId === uid
                            ? { background: 'rgba(245,158,11,0.2)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.5)' }
                            : { background: 'var(--bg-input)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}
                        >
                          ${udef?.name || uid}
                        </button>
                      `;
                    })}
                  </div>
                `}
                <${DigitalSchematic}
                  circuitId=${effectiveDigId}
                  inputs=${digInputs}
                  outputs=${digitalPreview.outputs}
                  internals=${digitalPreview.internals}
                  onToggleInput=${(name) => setDigInputs((prev) => ({ ...prev, [name]: prev[name] ? 0 : 1 }))}
                />
                ${activeDigDef && activeDigDef.inputs.length > 0 && html`
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap gap-1.5">
                      ${activeDigDef.inputs.map((inp) => {
                        const val = digInputs[inp] ? 1 : 0;
                        return html`
                          <button
                            key=${inp}
                            onClick=${() => setDigInputs((prev) => ({ ...prev, [inp]: val ^ 1 }))}
                            className="lab-btn px-2.5 py-1 text-xs font-mono"
                            style=${val
                              ? { background: 'rgba(6,182,212,0.2)', borderColor: '#22d3ee', color: '#22d3ee' }
                              : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                          >
                            ${inp} = ${val}
                          </button>
                        `;
                      })}
                    </div>
                    <div className="text-xs font-mono text-emerald-400">
                      ${Object.entries(digitalPreview.outputs).map(([k, v]) => `${k}=${v}`).join(' • ')}
                    </div>
                  </div>
                `}
                ${digTruthTable.rows.length > 0 && digTruthTable.rows.length <= 8 && html`
                  <div className="overflow-x-auto pt-1">
                    <table className="w-full text-xs font-mono border-collapse">
                      <thead>
                        <tr style=${{ borderBottom: '1px solid var(--border-strong)', color: 'var(--text-muted)' }}>
                          ${digTruthTable.headers.map((h) => html`<th key=${h} className="py-1 px-2 text-center">${h}</th>`)}
                        </tr>
                      </thead>
                      <tbody>
                        ${digTruthTable.rows.map((r, idx) => {
                          const isCurrent = Object.entries(r.inputs).every(([k, v]) => (digInputs[k] ? 1 : 0) === v);
                          return html`
                            <tr
                              key=${idx}
                              style=${isCurrent
                                ? { background: 'rgba(6,182,212,0.18)', color: '#22d3ee', fontWeight: 'bold' }
                                : { borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
                            >
                              ${Object.values(r.inputs).map((v, i) => html`<td key=${'i' + i} className="py-1 px-2 text-center">${v}</td>`)}
                              ${Object.values(r.outputs).map((v, i) => html`<td key=${'o' + i} className="py-1 px-2 text-center text-emerald-400">${v}</td>`)}
                            </tr>
                          `;
                        })}
                      </tbody>
                    </table>
                  </div>
                `}
              </div>`}
        </div>

        <div className="lg:col-span-5 lab-card glow-blue p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-sm flex items-center gap-2" style=${{ color: 'var(--accent-cyan-bright)' }}>
              🔍 Explain This Circuit
            </h3>
            <button
              onClick=${() => setShowSignalPath(!showSignalPath)}
              className="text-xs font-mono underline"
              style=${{ color: 'var(--accent-purple)' }}
            >
              ${showSignalPath ? 'Hide Signal Path' : 'Trace Signal Path'}
            </button>
          </div>

          ${selectedPart
            ? html`
                <div className="p-3 rounded-lg" style=${{ background: 'rgba(6,182,212,0.1)', border: '1px solid var(--border-strong)' }}>
                  <div className="font-semibold text-xs font-mono mb-1" style=${{ color: 'var(--accent-cyan-bright)' }}>
                    Selected Component: ${selectedPart.title}
                  </div>
                  <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-primary)' }}>${selectedPart.description}</p>
                </div>
              `
            : html`
                <div className="p-2.5 rounded-lg text-xs" style=${{ background: 'var(--bg-input)', color: 'var(--text-muted)' }}>
                  Click any component on the SVG schematic to inspect its purpose and role in the circuit.
                </div>
              `}

          ${showSignalPath && html`
            <div className="space-y-1.5">
              <div className="text-xs font-mono font-semibold" style=${{ color: 'var(--text-secondary)' }}>
                Step-by-Step Signal / Current Path:
              </div>
              ${signalPathSteps.map((s) => html`
                <div key=${s} className="text-xs p-2 rounded" style=${{ background: 'var(--bg-input)', color: 'var(--text-secondary)' }}>
                  ${s}
                </div>
              `)}
            </div>
          `}
        </div>
      </div>

      <!-- Complete Structured Teaching Sections -->
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="lab-card glow-cyan p-4 sm:p-5 space-y-2.5">
          <h3 className="font-display font-semibold text-base" style=${{ color: 'var(--accent-cyan-bright)' }}>Definition & Introduction</h3>
          <p className="text-sm font-medium" style=${{ color: 'var(--text-primary)' }}>${content.definition}</p>
          <p className="text-sm leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>${content.introduction}</p>
          <h4 className="font-semibold text-sm pt-2" style=${{ color: 'var(--text-primary)' }}>Detailed Explanation</h4>
          <p className="text-sm leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>${content.detailedExplanation}</p>
          <h4 className="font-semibold text-sm pt-2" style=${{ color: 'var(--text-primary)' }}>Working Principle</h4>
          <p className="text-sm leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>${content.workingPrinciple}</p>
        </div>

        <div className="lab-card glow-violet p-4 sm:p-5 space-y-2.5">
          <h3 className="font-display font-semibold text-base" style=${{ color: 'var(--accent-purple-bright)' }}>Mathematics, Derivation & Solved Problem</h3>
          <div className="p-3 rounded-lg font-mono text-xs" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)', color: 'var(--accent-cyan-bright)' }}>
            <div className="text-[11px] mb-1" style=${{ color: 'var(--text-muted)' }}>MATHEMATICAL FORMULA</div>
            ${content.mathematicalFormula}
          </div>
          <div>
            <div className="text-xs font-semibold mb-1" style=${{ color: 'var(--text-primary)' }}>Derivation & Basis</div>
            <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>${content.derivation}</p>
          </div>
          <div className="p-3 rounded-lg text-xs font-mono" style=${{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.28)', color: '#34d399' }}>
            <div className="text-[11px] mb-1 font-bold">SOLVED NUMERICAL / STEP-BY-STEP CALCULATION</div>
            ${content.solvedProblem}
          </div>
        </div>
      </div>

      <!-- Applications, Pros/Cons, Lab Procedure -->
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="lab-card p-4">
          <h4 className="font-display font-semibold text-sm mb-2" style=${{ color: 'var(--text-primary)' }}>Practical Applications</h4>
          <ul className="list-disc pl-4 space-y-1 text-xs" style=${{ color: 'var(--text-secondary)' }}>
            ${content.applications.map((a) => html`<li key=${a}>${a}</li>`)}
          </ul>
        </div>
        <div className="lab-card p-4">
          <h4 className="font-display font-semibold text-sm mb-2" style=${{ color: 'var(--text-primary)' }}>Advantages & Limitations</h4>
          <div className="text-xs space-y-2">
            <div>
              <span className="font-semibold text-emerald-400">Advantages:</span>
              <ul className="list-disc pl-4 mt-1 space-y-0.5" style=${{ color: 'var(--text-secondary)' }}>
                ${content.advantages.map((a) => html`<li key=${a}>${a}</li>`)}
              </ul>
            </div>
            <div>
              <span className="font-semibold text-amber-400">Disadvantages / Limits:</span>
              <ul className="list-disc pl-4 mt-1 space-y-0.5" style=${{ color: 'var(--text-secondary)' }}>
                ${content.disadvantages.map((d) => html`<li key=${d}>${d}</li>`)}
              </ul>
            </div>
          </div>
        </div>
        <div className="lab-card p-4">
          <h4 className="font-display font-semibold text-sm mb-2" style=${{ color: 'var(--text-primary)' }}>Virtual Experiment Procedure</h4>
          <ol className="list-decimal pl-4 space-y-1 text-xs" style=${{ color: 'var(--text-secondary)' }}>
            ${content.experimentProcedure.map((step) => html`<li key=${step}>${step}</li>`)}
          </ol>
        </div>
      </div>

      <!-- Viva & Quick MCQ -->
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="lab-card p-4 space-y-2.5">
          <h4 className="font-display font-semibold text-sm" style=${{ color: 'var(--accent-cyan-bright)' }}>Viva Questions (${tier.toUpperCase()})</h4>
          ${content.vivaQuestions.map((vq, idx) => html`
            <div key=${idx} className="p-2.5 rounded-lg text-xs" style=${{ background: 'var(--bg-input)' }}>
              <div className="font-semibold mb-1" style=${{ color: 'var(--text-primary)' }}>Q${idx + 1}: ${vq.q}</div>
              <div style=${{ color: 'var(--text-secondary)' }}>A: ${vq.a}</div>
            </div>
          `)}
        </div>

        <div className="lab-card p-4 space-y-2.5">
          <h4 className="font-display font-semibold text-sm" style=${{ color: '#a78bfa' }}>Topic Knowledge Check (MCQ)</h4>
          ${content.mcqs.map((m, idx) => {
            const chosen = mcqChoice[`${tier}_${idx}`];
            return html`
              <div key=${idx} className="space-y-2 text-xs">
                <div className="font-medium" style=${{ color: 'var(--text-primary)' }}>${m.question}</div>
                <div className="space-y-1.5">
                  ${m.options.map((opt, oi) => {
                    const isPicked = chosen === oi;
                    const isRight = oi === m.answerIndex;
                    let border = 'var(--border-subtle)';
                    if (chosen !== undefined) {
                      if (isRight) border = '#10b981';
                      else if (isPicked) border = '#f43f5e';
                    }
                    return html`
                      <button
                        key=${oi}
                        onClick=${() => setMcqChoice((prev) => ({ ...prev, [`${tier}_${idx}`]: oi }))}
                        className="w-full text-left p-2 rounded-lg transition-all"
                        style=${{ background: 'var(--bg-input)', border: `1px solid ${border}`, color: 'var(--text-secondary)' }}
                      >
                        ${String.fromCharCode(65 + oi)}. ${opt}
                      </button>
                    `;
                  })}
                </div>
                ${chosen !== undefined && html`
                  <div className="p-2 rounded text-xs" style=${{ background: 'rgba(6,182,212,0.1)', color: 'var(--accent-cyan-bright)' }}>
                    ${chosen === m.answerIndex ? '✓ Correct! ' : '✗ Review: '}${m.explanation}
                  </div>
                `}
              </div>
            `;
          })}
        </div>
      </div>
    </div>
  `;
}
