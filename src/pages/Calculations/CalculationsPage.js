import { useState, useMemo } from 'react';
import { html } from '../../utilities/reactHtml.js';
import { ANALOG_CALCULATORS, DIGITAL_CALCULATORS } from '../../engines/calculationEngine/calculators.js';

export function CalculationsPage() {
  const [tab, setTab] = useState('analog');
  const list = tab === 'analog' ? ANALOG_CALCULATORS : DIGITAL_CALCULATORS;
  const [selectedId, setSelectedId] = useState(ANALOG_CALCULATORS[0].id);

  const activeCalc = useMemo(() => list.find((c) => c.id === selectedId) || list[0], [list, selectedId]);
  const [values, setValues] = useState(() => {
    const init = {};
    ANALOG_CALCULATORS[0].fields.forEach((f) => { init[f.key] = f.default; });
    return init;
  });

  const selectCalc = (calc) => {
    setSelectedId(calc.id);
    const init = {};
    calc.fields.forEach((f) => { init[f.key] = f.default; });
    setValues(init);
  };

  const switchTab = (nextTab) => {
    setTab(nextTab);
    const first = (nextTab === 'analog' ? ANALOG_CALCULATORS : DIGITAL_CALCULATORS)[0];
    selectCalc(first);
  };

  const output = useMemo(() => {
    const filled = {};
    activeCalc.fields.forEach((f) => {
      filled[f.key] = values[f.key] !== undefined ? values[f.key] : f.default;
    });
    return activeCalc.compute(filled);
  }, [activeCalc, values]);

  return html`
    <div className="space-y-4 page-enter">
      <div className="lab-card glow-blue p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick=${() => switchTab('analog')}
            className="lab-btn px-4 py-2 text-xs sm:text-sm"
            style=${tab === 'analog'
              ? { background: 'rgba(6,182,212,0.2)', borderColor: 'var(--accent-cyan)', color: 'var(--accent-cyan-bright)' }
              : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            ∿ Analog Calculators (${ANALOG_CALCULATORS.length})
          </button>
          <button
            onClick=${() => switchTab('digital')}
            className="lab-btn px-4 py-2 text-xs sm:text-sm"
            style=${tab === 'digital'
              ? { background: 'rgba(139,92,246,0.22)', borderColor: 'var(--accent-purple)', color: '#c4b5fd' }
              : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            ⊞ Digital Calculators (${DIGITAL_CALCULATORS.length})
          </button>
        </div>
        <span className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>Formulas • Substitutions • Step-by-Step Units</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 h-fit">
          ${list.map((calc) => html`
            <button
              key=${calc.id}
              onClick=${() => selectCalc(calc)}
              className="p-2.5 rounded-xl text-left text-xs font-medium transition-all"
              style=${activeCalc.id === calc.id
                ? { background: 'rgba(6,182,212,0.16)', border: '1px solid var(--accent-cyan)', color: 'var(--accent-cyan-bright)' }
                : { background: 'var(--bg-panel)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              ${calc.name}
            </button>
          `)}
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="lab-card glow-emerald p-5 space-y-4">
            <h2 className="font-display font-bold text-xl" style=${{ color: 'var(--text-primary)' }}>${activeCalc.name}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              ${activeCalc.fields.map((f) => html`
                <div key=${f.key} className="space-y-1">
                  <label className="block text-xs font-mono" style=${{ color: 'var(--text-secondary)' }}>${f.label}</label>
                  ${f.type === 'select'
                    ? html`
                      <select
                        className="lab-select w-full text-xs"
                        value=${values[f.key] ?? f.default}
                        onChange=${(e) => setValues((p) => ({ ...p, [f.key]: e.target.value }))}
                      >
                        ${f.options.map((o) => html`<option key=${o.value} value=${o.value}>${o.label}</option>`)}
                      </select>
                    `
                    : html`
                      <input
                        type=${f.type === 'text' ? 'text' : 'number'}
                        step="any"
                        className="lab-input w-full text-xs font-mono"
                        value=${values[f.key] ?? f.default}
                        onInput=${(e) => setValues((p) => ({ ...p, [f.key]: e.target.value }))}
                      />
                    `}
                </div>
              `)}
            </div>

            <div className="p-4 rounded-xl space-y-2" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-strong)' }}>
              <div className="text-[11px] font-mono" style=${{ color: 'var(--text-muted)' }}>CALCULATED RESULT</div>
              <div className="font-mono font-bold text-xl sm:text-2xl text-emerald-400">${output.main}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 text-xs font-mono">
                <div className="p-2 rounded" style=${{ background: 'rgba(139,92,246,0.1)', color: '#c4b5fd' }}>
                  <strong>Formula:</strong> ${output.formula}
                </div>
                <div className="p-2 rounded" style=${{ background: 'rgba(6,182,212,0.1)', color: '#67e8f9' }}>
                  <strong>Substituted:</strong> ${output.substituted}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-mono font-bold" style=${{ color: 'var(--text-primary)' }}>STEP-BY-STEP DERIVATION</div>
              ${output.steps.map((st, idx) => html`
                <div key=${idx} className="p-2.5 rounded-lg text-xs font-mono" style=${{ background: 'var(--bg-input)', color: 'var(--text-secondary)' }}>
                  ${idx + 1}. ${st}
                </div>
              `)}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
