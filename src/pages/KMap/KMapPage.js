import { useState, useMemo } from 'react';
import { html } from '../../utilities/reactHtml.js';
import { getKMapLayout, solveKMap } from '../../engines/digitalEngine/kmapSolver.js';

const GROUP_COLORS = [
  'rgba(6, 182, 212, 0.25)',
  'rgba(139, 92, 246, 0.26)',
  'rgba(16, 185, 129, 0.26)',
  'rgba(245, 158, 11, 0.26)',
  'rgba(244, 63, 94, 0.25)',
  'rgba(59, 130, 246, 0.26)'
];

const GROUP_BORDERS = ['#22d3ee', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#60a5fa'];

export function KMapPage() {
  const [numVars, setNumVars] = useState(4);
  const [mode, setMode] = useState('SOP');
  const [cells, setCells] = useState(() => {
    const arr = Array(16).fill(0);
    [0, 1, 2, 5, 8, 9, 10].forEach((m) => { arr[m] = 1; });
    arr[7] = 'X';
    arr[15] = 'X';
    return arr;
  });
  const [activeGroupIdx, setActiveGroupIdx] = useState(null);

  const layout = useMemo(() => getKMapLayout(numVars), [numVars]);
  const activeCells = useMemo(() => cells.slice(0, 1 << numVars), [cells, numVars]);
  const result = useMemo(() => solveKMap(numVars, activeCells, mode), [numVars, activeCells, mode]);

  const cycleCell = (mintermIdx) => {
    setCells((prev) => {
      const next = [...prev];
      const cur = next[mintermIdx];
      next[mintermIdx] = cur === 0 ? 1 : cur === 1 ? 'X' : 0;
      return next;
    });
  };

  const applyPreset = (preset) => {
    const arr = Array(16).fill(0);
    if (preset === 'all1') arr.fill(1);
    else if (preset === 'demo4') {
      [0, 1, 2, 5, 8, 9, 10].forEach((m) => { arr[m] = 1; });
      arr[7] = 'X'; arr[15] = 'X';
    } else if (preset === 'checker') {
      [1, 2, 4, 7, 8, 11, 13, 14].forEach((m) => { arr[m] = 1; });
    }
    setCells(arr);
    setActiveGroupIdx(null);
  };

  return html`
    <div className="space-y-4 page-enter">
      <!-- Top Controls -->
      <div className="lab-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono" style=${{ color: 'var(--text-secondary)' }}>Variables:</span>
          ${[2, 3, 4].map((v) => html`
            <button
              key=${v}
              onClick=${() => { setNumVars(v); setActiveGroupIdx(null); }}
              className="lab-btn px-3 py-1.5 text-xs font-mono"
              style=${numVars === v
                ? { background: 'rgba(6,182,212,0.2)', borderColor: 'var(--accent-cyan)', color: 'var(--accent-cyan-bright)' }
                : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              ${v}-Variable
            </button>
          `)}

          <span className="text-xs font-mono ml-2" style=${{ color: 'var(--text-secondary)' }}>Form:</span>
          ${['SOP', 'POS'].map((m) => html`
            <button
              key=${m}
              onClick=${() => setMode(m)}
              className="lab-btn px-3 py-1.5 text-xs font-mono"
              style=${mode === m
                ? { background: 'rgba(139,92,246,0.22)', borderColor: 'var(--accent-purple)', color: '#c4b5fd' }
                : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              ${m} (${m === 'SOP' ? 'Group 1s' : 'Group 0s'})
            </button>
          `)}
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <button onClick=${() => applyPreset('demo4')} className="lab-btn lab-btn-secondary px-2.5 py-1 text-xs">Sample Map</button>
          <button onClick=${() => applyPreset('checker')} className="lab-btn lab-btn-ghost px-2.5 py-1 text-xs">XOR Pattern</button>
          <button onClick=${() => applyPreset('clear')} className="lab-btn lab-btn-ghost px-2.5 py-1 text-xs">Clear (All 0)</button>
        </div>
      </div>

      <!-- K-Map Grid & Result Summary -->
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 lab-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base" style=${{ color: 'var(--text-primary)' }}>
              Interactive ${numVars}-Variable Karnaugh Map
            </h3>
            <span className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>Click cell: 0 → 1 → X</span>
          </div>

          <div className="overflow-x-auto flex justify-center py-2">
            <table className="border-collapse font-mono text-sm">
              <thead>
                <tr>
                  <th className="p-2 text-xs" style=${{ color: 'var(--accent-cyan-bright)' }}>
                    ${layout.rowVars} \\ ${layout.colVars}
                  </th>
                  ${layout.colLabels.map((cl) => html`
                    <th key=${cl} className="p-2 text-xs text-center" style=${{ color: '#a78bfa' }}>${cl}</th>
                  `)}
                </tr>
              </thead>
              <tbody>
                ${layout.grid.map((row, rIdx) => html`
                  <tr key=${rIdx}>
                    <th className="p-2 text-xs text-right" style=${{ color: '#a78bfa' }}>${layout.rowLabels[rIdx]}</th>
                    ${row.map((mIdx) => {
                      const val = activeCells[mIdx];
                      const matchingGroups = result.groups
                        .map((g, gi) => ({ g, gi }))
                        .filter(({ g }) => g.cells.includes(mIdx));
                      const highlighted = activeGroupIdx !== null
                        ? matchingGroups.some((x) => x.gi === activeGroupIdx)
                        : matchingGroups.length > 0;
                      const firstG = matchingGroups[0];
                      const bg = activeGroupIdx !== null
                        ? (highlighted ? GROUP_COLORS[activeGroupIdx % GROUP_COLORS.length] : 'var(--bg-input)')
                        : (firstG ? GROUP_COLORS[firstG.gi % GROUP_COLORS.length] : 'var(--bg-input)');
                      const bdr = firstG ? GROUP_BORDERS[firstG.gi % GROUP_BORDERS.length] : 'var(--border-subtle)';
                      return html`
                        <td key=${mIdx} className="p-1">
                          <button
                            onClick=${() => cycleCell(mIdx)}
                            className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl flex flex-col items-center justify-center transition-all relative"
                            style=${{
                              background: bg,
                              border: `2px solid ${highlighted ? bdr : 'var(--border-subtle)'}`,
                              color: val === 1 ? '#34d399' : val === 'X' ? '#fbbf24' : 'var(--text-muted)'
                            }}
                          >
                            <span className="text-lg font-bold">${val}</span>
                            <span className="text-[10px] opacity-70">m${mIdx}</span>
                          </button>
                        </td>
                      `;
                    })}
                  </tr>
                `)}
              </tbody>
            </table>
          </div>

          <!-- Implicant Groups Legend -->
          <div className="space-y-1.5">
            <div className="text-xs font-mono" style=${{ color: 'var(--text-secondary)' }}>
              Auto-Detected Groups (Click to isolate):
            </div>
            <div className="flex flex-wrap gap-2">
              ${result.groups.map((g, gi) => html`
                <button
                  key=${g.pattern}
                  onClick=${() => setActiveGroupIdx(activeGroupIdx === gi ? null : gi)}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono flex items-center gap-1.5"
                  style=${{
                    background: GROUP_COLORS[gi % GROUP_COLORS.length],
                    border: `1.5px solid ${GROUP_BORDERS[gi % GROUP_BORDERS.length]}`,
                    color: 'var(--text-primary)'
                  }}
                >
                  <strong>${g.term}</strong>
                  <span className="opacity-75">[${g.cells.join(',')}]</span>
                  ${g.isEssential && html`<span className="text-[10px] px-1 rounded bg-black/30">EPI</span>`}
                </button>
              `)}
            </div>
          </div>
        </div>

        <!-- Right: Simplified Boolean + Steps + Logic Gate Circuit -->
        <div className="lg:col-span-6 space-y-4">
          <div className="lab-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base" style=${{ color: 'var(--accent-cyan-bright)' }}>
                Minimal ${mode} Boolean Expression
              </h3>
              <span className="lab-badge ${result.verified ? 'badge-l1' : 'badge-danger'}">
                ${result.verified ? '✓ Truth Table Verified' : '✗ Check Failed'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl font-mono text-base sm:text-lg font-bold" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-strong)', color: '#34d399' }}>
              F(${layout.vars.join(', ')}) = ${result.expression}
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-mono font-semibold" style=${{ color: '#a78bfa' }}>Step-by-Step Simplification:</div>
              ${result.steps.map((s) => html`
                <div key=${s} className="text-xs p-2 rounded-lg" style=${{ background: 'var(--bg-input)', color: 'var(--text-secondary)' }}>
                  ${s}
                </div>
              `)}
            </div>
          </div>

          <!-- Auto-Generated Two-Level Logic Gate Circuit SVG -->
          <div className="lab-card p-4 space-y-2">
            <div className="text-xs font-mono" style=${{ color: 'var(--text-secondary)' }}>
              Corresponding Two-Level Logic Gate Realization (${mode === 'SOP' ? 'AND → OR' : 'OR → AND'})
            </div>
            <svg viewBox="0 0 460 ${Math.max(120, result.groups.length * 36 + 40)}" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.14)' }}>
              ${result.groups.length === 0
                ? html`<text x="230" y="65" textAnchor="middle" fill="#22d3ee" fontSize="14">Constant F = ${result.expression}</text>`
                : html`
                  <g>
                    ${result.groups.map((g, gi) => {
                      const y = 28 + gi * 36;
                      return html`
                        <g key=${g.pattern}>
                          <line x1="20" y1=${y} x2="110" y2=${y} stroke=${GROUP_BORDERS[gi % GROUP_BORDERS.length]} strokeWidth="2" />
                          <rect x="110" y=${y - 12} width="110" height="24" rx="6" fill="rgba(6,182,212,0.14)" stroke=${GROUP_BORDERS[gi % GROUP_BORDERS.length]} strokeWidth="1.8" />
                          <text x="165" y=${y + 4} textAnchor="middle" fill="#e2e8f0" fontSize="11">${mode === 'SOP' ? 'AND' : 'OR'}: ${g.term}</text>
                          <line x1="220" y1=${y} x2="310" y2=${Math.max(60, result.groups.length * 18 + 15)} stroke="#22d3ee" strokeWidth="1.8" />
                        </g>
                      `;
                    })}
                    <rect x="310" y=${Math.max(36, result.groups.length * 18 - 8)} width="72" height="44" rx="10" fill="rgba(139,92,246,0.2)" stroke="#a78bfa" strokeWidth="2" />
                    <text x="346" y=${Math.max(62, result.groups.length * 18 + 18)} textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="bold">
                      ${mode === 'SOP' ? 'OR' : 'AND'}
                    </text>
                    <line x1="382" y1=${Math.max(58, result.groups.length * 18 + 14)} x2="430" y2=${Math.max(58, result.groups.length * 18 + 14)} stroke="#10b981" strokeWidth="2.5" />
                    <text x="436" y=${Math.max(62, result.groups.length * 18 + 18)} fill="#34d399" fontSize="12" fontWeight="bold">F</text>
                  </g>
                `}
            </svg>
          </div>
        </div>
      </div>

      <!-- Truth Table Validation -->
      <div className="lab-card p-4 overflow-x-auto">
        <h4 className="font-display font-semibold text-sm mb-2" style=${{ color: 'var(--text-primary)' }}>
          Complete Truth Table Validation (${result.truthTable.length} Rows)
        </h4>
        <table className="w-full text-xs font-mono border-collapse">
          <thead>
            <tr style=${{ borderBottom: '1px solid var(--border-strong)', color: 'var(--text-secondary)' }}>
              <th className="py-1.5 px-2">m</th>
              ${layout.vars.map((v) => html`<th key=${v} className="py-1.5 px-2">${v}</th>`)}
              <th className="py-1.5 px-2">Expected K-Map</th>
              <th className="py-1.5 px-2">Simplified F</th>
              <th className="py-1.5 px-2">Match</th>
            </tr>
          </thead>
          <tbody>
            ${result.truthTable.map((row) => html`
              <tr key=${row.minterm} style=${{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                <td className="py-1 px-2 text-center">${row.minterm}</td>
                ${row.bits.map((b, i) => html`<td key=${i} className="py-1 px-2 text-center">${b}</td>`)}
                <td className="py-1 px-2 text-center font-bold">${row.expected}</td>
                <td className="py-1 px-2 text-center text-cyan-400 font-bold">${row.evaluated}</td>
                <td className="py-1 px-2 text-center ${row.match ? 'text-emerald-400' : 'text-rose-400'}">${row.match ? '✓' : '✗'}</td>
              </tr>
            `)}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
