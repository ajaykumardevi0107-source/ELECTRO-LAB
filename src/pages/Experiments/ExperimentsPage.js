import { useState } from 'react';
import { html } from '../../utilities/reactHtml.js';
import { buildExperimentMarkdownReport } from '../../utilities/storage.js';
import { downloadTextFile } from '../../utilities/engineering.js';
import { loadPracticalProgress, resetPracticalProgress } from '../../utilities/practicalProgress.js';

export function ExperimentsPage({ savedExperiments, onLoadExperiment, onDeleteExperiment }) {
  const [compareA, setCompareA] = useState('');
  const [compareB, setCompareB] = useState('');

  const expA = savedExperiments.find((e) => e.id === compareA);
  const expB = savedExperiments.find((e) => e.id === compareB);

  return html`
    <div className="space-y-4 page-enter">
      <div className="lab-card glow-emerald p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg" style=${{ color: 'var(--text-primary)' }}>My Saved Experiments & Reports</h2>
          <p className="text-xs" style=${{ color: 'var(--text-secondary)' }}>Stored locally in IndexedDB. Load back into the simulator, compare trials, or export Markdown/JSON reports.</p>
        </div>
        ${savedExperiments.length > 0 && html`
          <button
            onClick=${() => downloadTextFile('elecspark-experiments.json', JSON.stringify(savedExperiments, null, 2), 'application/json')}
            className="lab-btn lab-btn-secondary text-xs"
          >
            ⬇ Export All (JSON)
          </button>
        `}
      </div>

      ${savedExperiments.length === 0
        ? html`
          <div className="lab-card p-8 text-center text-sm" style=${{ color: 'var(--text-muted)' }}>
            No saved circuits yet. Go to <strong>Circuit Simulator</strong>, adjust parameters, add observation notes, and click <strong>Save Circuit</strong>.
          </div>
        `
        : html`
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            ${savedExperiments.map((exp) => html`
              <div key=${exp.id} className="lab-card p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono" style=${{ color: '#a78bfa' }}>${exp.circuitLabel || exp.circuitId}</div>
                    <h3 className="font-display font-bold text-base" style=${{ color: 'var(--text-primary)' }}>${exp.name}</h3>
                    <div className="text-[11px] font-mono" style=${{ color: 'var(--text-muted)' }}>${new Date(exp.updatedAt).toLocaleString()}</div>
                  </div>
                  <span className="lab-badge badge-l2">${(exp.mode || 'analog').toUpperCase()}</span>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                  ${Object.entries(exp.metrics || {}).slice(0, 4).map(([k, v]) => html`
                    <div key=${k} className="p-1.5 rounded" style=${{ background: 'var(--bg-input)' }}>
                      <span style=${{ color: 'var(--text-muted)' }}>${k}: </span>
                      <strong style=${{ color: 'var(--text-primary)' }}>${v}</strong>
                    </div>
                  `)}
                </div>

                ${exp.notes && html`
                  <div className="p-2 rounded text-xs" style=${{ background: 'var(--bg-input)', color: 'var(--text-secondary)' }}>
                    <strong>Notes:</strong> ${exp.notes}
                  </div>
                `}

                <div className="flex flex-wrap gap-2 pt-1">
                  <button onClick=${() => onLoadExperiment(exp)} className="lab-btn lab-btn-primary px-3 py-1.5 text-xs">▶ Load in Simulator</button>
                  <button
                    onClick=${() => downloadTextFile(`${exp.name.replace(/[^a-z0-9]/gi, '_')}.md`, buildExperimentMarkdownReport(exp), 'text/markdown')}
                    className="lab-btn lab-btn-secondary px-3 py-1.5 text-xs"
                  >
                    ⬇ Report (.md)
                  </button>
                  <button onClick=${() => onDeleteExperiment(exp.id)} className="lab-btn lab-btn-ghost px-3 py-1.5 text-xs text-rose-400">Delete</button>
                </div>
              </div>
            `)}
          </div>
        `}

      <!-- Compare Experiments -->
      ${savedExperiments.length >= 2 && html`
        <div className="lab-card p-4 space-y-3">
          <h3 className="font-display font-bold text-base" style=${{ color: 'var(--accent-cyan-bright)' }}>Compare Two Experiments</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select className="lab-select text-xs" value=${compareA} onChange=${(e) => setCompareA(e.target.value)}>
              <option value="">Select Experiment A...</option>
              ${savedExperiments.map((e) => html`<option key=${e.id} value=${e.id}>${e.name}</option>`)}
            </select>
            <select className="lab-select text-xs" value=${compareB} onChange=${(e) => setCompareB(e.target.value)}>
              <option value="">Select Experiment B...</option>
              ${savedExperiments.map((e) => html`<option key=${e.id} value=${e.id}>${e.name}</option>`)}
            </select>
          </div>
          ${expA && expB && html`
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
              ${[expA, expB].map((item) => html`
                <div key=${item.id} className="p-3 rounded-lg space-y-1" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                  <div className="font-bold text-cyan-400">${item.name}</div>
                  <div>Params: ${JSON.stringify(item.params)}</div>
                  <div>Metrics: ${JSON.stringify(item.metrics)}</div>
                </div>
              `)}
            </div>
          `}
        </div>
      `}
    </div>
  `;
}

export function LearningProgressPage({ userState, analogModules, analogTopics, digitalModules, digitalTopics, onNavigate }) {
  const [pracProgress, setPracProgress] = useState(() => loadPracticalProgress());
  const pracEntries = Object.entries(pracProgress.completedTasks || {});
  const pracCompletedCount = pracEntries.filter(([, v]) => v.completed).length;

  const renderSubjectProgress = (title, modules, topics, completedIds, color) => {
    const done = completedIds.length;
    const pct = Math.round((done / topics.length) * 100);
    return html`
      <div className="lab-card glow-cyan p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg" style=${{ color: 'var(--text-primary)' }}>${title}</h3>
          <span className="font-mono font-bold text-sm" style=${{ color }}>${done}/${topics.length} (${pct}%)</span>
        </div>
        <div className="space-y-2">
          ${modules.map((m) => {
            const mTopics = topics.filter((t) => t.moduleId === m.id);
            const mDone = mTopics.filter((t) => completedIds.includes(t.id)).length;
            const mPct = Math.round((mDone / mTopics.length) * 100);
            return html`
              <div key=${m.id} className="space-y-1 text-xs">
                <div className="flex justify-between font-mono">
                  <span className="truncate" style=${{ color: 'var(--text-secondary)' }}>${m.title}</span>
                  <span>${mDone}/${mTopics.length}</span>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden" style=${{ background: 'rgba(148,163,184,0.18)' }}>
                  <div className="h-full rounded-full" style=${{ width: `${mPct}%`, background: color }}></div>
                </div>
              </div>
            `;
          })}
        </div>
      </div>
    `;
  };

  return html`
    <div className="space-y-4 page-enter">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        ${renderSubjectProgress('Analog Electronics Progress', analogModules, analogTopics, userState.completedAnalogTopics, '#22d3ee')}
        ${renderSubjectProgress('Digital Electronics Progress', digitalModules, digitalTopics, userState.completedDigitalTopics, '#a78bfa')}
      </div>
      <div className="lab-card glow-emerald p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs" style=${{ color: 'var(--text-secondary)' }}>
          Daily Goal: <strong className="text-emerald-400">${userState.todayCompletedCount} / ${userState.dailyGoalTopics} topics</strong> completed today • Total Simulations Run: <strong>${userState.simulationCount}</strong>
        </div>
        <button onClick=${() => onNavigate('examination')} className="lab-btn lab-btn-primary text-xs">Take Practice Exam →</button>
      </div>

      <!-- Practical Learning & Assessment Progress -->
      <div className="lab-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-base" style=${{ color: '#34d399' }}>Practical Lab Progress & Attempt History</h3>
            <p className="text-xs" style=${{ color: 'var(--text-secondary)' }}>
              Verified completions: <strong>${pracCompletedCount}</strong> practical(s) • Logged attempts: <strong>${pracProgress.attempts.length}</strong>
            </p>
          </div>
          ${pracProgress.attempts.length > 0 && html`
            <button onClick=${() => setPracProgress(resetPracticalProgress())} className="lab-btn lab-btn-ghost px-2.5 py-1 text-xs text-rose-400">
              Reset Practical Progress
            </button>
          `}
        </div>
        ${pracEntries.length === 0 && pracProgress.attempts.length === 0
          ? html`<div className="p-3 rounded-lg text-xs" style=${{ background: 'var(--bg-input)', color: 'var(--text-muted)' }}>
              No practical attempts logged yet. Complete tasks in Wheatstone Bridge, LED Simulator, Virtual Electronics Lab, or K-Map Practicals to record verified scores.
            </div>`
          : html`
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs font-mono">
              ${pracProgress.attempts.slice(0, 8).map((att) => html`
                <div key=${att.id} className="p-2.5 rounded-lg flex items-center justify-between gap-2" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                  <div className="min-w-0">
                    <div className="font-bold truncate" style=${{ color: 'var(--text-primary)' }}>${att.title}</div>
                    <div className="text-[11px] truncate" style=${{ color: 'var(--text-muted)' }}>[${att.type}] ${att.detail}</div>
                  </div>
                  <span className="lab-badge ${att.passed ? 'badge-l1' : 'badge-danger'} shrink-0">${att.passed ? 'PASS' : 'RETRY'}</span>
                </div>
              `)}
            </div>
          `}
      </div>
    </div>
  `;
}

export function SettingsPage({ userState, onUpdateSettings, onResetProgress }) {
  return html`
    <div className="max-w-2xl space-y-4 page-enter">
      <div className="lab-card p-5 space-y-4">
        <h2 className="font-display font-bold text-lg" style=${{ color: 'var(--text-primary)' }}>Laboratory Preferences & Profile</h2>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block mb-1 font-mono" style=${{ color: 'var(--text-secondary)' }}>Learner / Engineer Name</label>
            <input
              type="text"
              className="lab-input w-full"
              value=${userState.learnerName}
              onInput=${(e) => onUpdateSettings({ learnerName: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 font-mono" style=${{ color: 'var(--text-secondary)' }}>Interface Theme</label>
              <select className="lab-select w-full" value=${userState.theme} onChange=${(e) => onUpdateSettings({ theme: e.target.value })}>
                <option value="dark">Dark Engineering Lab (Default)</option>
                <option value="light">Light Academic Mode</option>
              </select>
            </div>
            <div>
              <label className="block mb-1 font-mono" style=${{ color: 'var(--text-secondary)' }}>Daily Learning Goal (Topics/Day)</label>
              <input
                type="number"
                min="1"
                max="20"
                className="lab-input w-full"
                value=${userState.dailyGoalTopics}
                onInput=${(e) => onUpdateSettings({ dailyGoalTopics: Math.max(1, Number(e.target.value) || 3) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 font-mono" style=${{ color: 'var(--text-secondary)' }}>Default Simulation Speed</label>
              <select className="lab-select w-full" value=${userState.defaultSimSpeed} onChange=${(e) => onUpdateSettings({ defaultSimSpeed: Number(e.target.value) })}>
                <option value="0.5">0.5× Slow Motion</option>
                <option value="1">1.0× Real-Time</option>
                <option value="2">2.0× Fast</option>
              </select>
            </div>
            <div>
              <label className="block mb-1 font-mono" style=${{ color: 'var(--text-secondary)' }}>Default Diode Model</label>
              <select className="lab-select w-full" value=${userState.defaultDiodeModel} onChange=${(e) => onUpdateSettings({ defaultDiodeModel: e.target.value })}>
                <option value="silicon">Silicon (0.7 V)</option>
                <option value="germanium">Germanium (0.3 V)</option>
                <option value="schottky">Schottky (0.25 V)</option>
                <option value="ideal">Ideal (0 V)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t flex items-center justify-between" style=${{ borderColor: 'var(--border-subtle)' }}>
          <span className="text-xs" style=${{ color: 'var(--text-muted)' }}>Reset stored topic completion & quiz history</span>
          <button onClick=${onResetProgress} className="lab-btn lab-btn-ghost text-xs text-rose-400">Reset Learning Progress</button>
        </div>
      </div>
    </div>
  `;
}
