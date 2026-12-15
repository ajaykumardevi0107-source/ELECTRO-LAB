import { useState } from 'react';
import { html } from '../../utilities/reactHtml.js';
import { ELECTRONIC_COMPONENTS, RESISTOR_COLORS } from '../../data/components/componentLibrary.js';
import { VERIFIED_PINOUTS } from '../../data/components/pinoutDatabase.js';
import { formatSI } from '../../utilities/engineering.js';

function ComponentSymbolSVG({ type }) {
  const s = '#22d3ee';
  return html`
    <svg viewBox="0 0 120 70" className="w-28 h-16 rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.18)' }}>
      ${type === 'resistor' && html`<polyline points="12,35 28,35 34,23 44,47 54,23 64,47 74,23 82,42 88,35 108,35" fill="none" stroke="#f59e0b" strokeWidth="2.5" />`}
      ${type === 'capacitor' && html`<g stroke="#38bdf8" strokeWidth="2.5"><line x1="15" y1="35" x2="53" y2="35" /><line x1="53" y1="16" x2="53" y2="54" strokeWidth="3.5" /><line x1="67" y1="16" x2="67" y2="54" strokeWidth="3.5" /><line x1="67" y1="35" x2="105" y2="35" /></g>`}
      ${type === 'inductor' && html`<path d="M 12 35 L 28 35 Q 35 16, 42 35 Q 49 16, 56 35 Q 63 16, 70 35 Q 77 16, 84 35 L 108 35" fill="none" stroke=${s} strokeWidth="2.5" />`}
      ${(type === 'diode' || type === 'zener' || type === 'led') && html`
        <g stroke=${type === 'led' ? '#f43f5e' : '#a78bfa'} strokeWidth="2.4" fill="none">
          <line x1="15" y1="35" x2="48" y2="35" />
          <polygon points="48,22 48,48 72,35" fill="rgba(139,92,246,0.22)" />
          <line x1="72" y1="20" x2="72" y2="50" strokeWidth="3" />
          ${type === 'zener' && html`<polyline points="67,20 72,20 72,50 77,50" />`}
          ${type === 'led' && html`<line x1="62" y1="16" x2="72" y2="6" /><line x1="72" y1="18" x2="82" y2="8" />`}
          <line x1="72" y1="35" x2="105" y2="35" />
        </g>`}
      ${(type === 'npn' || type === 'pnp' || type === 'mosfet' || type === 'jfet') && html`
        <g stroke=${s} strokeWidth="2.2" fill="none">
          <circle cx="60" cy="35" r="24" strokeOpacity="0.45" />
          <line x1="20" y1="35" x2="48" y2="35" />
          <line x1="48" y1="20" x2="48" y2="50" strokeWidth="3" />
          <line x1="48" y1="26" x2="72" y2="12" />
          <line x1="48" y1="44" x2="72" y2="58" />
        </g>`}
      ${type === 'opamp' && html`
        <g stroke=${s} strokeWidth="2.2" fill="rgba(6,182,212,0.12)">
          <polygon points="34,14 34,56 86,35" />
          <line x1="16" y1="25" x2="34" y2="25" /><line x1="16" y1="45" x2="34" y2="45" /><line x1="86" y1="35" x2="106" y2="35" />
        </g>`}
      ${(type === 'logic_gate' || type === 'ic_555') && html`
        <g stroke="#a78bfa" strokeWidth="2" fill="rgba(139,92,246,0.16)">
          <rect x="34" y="14" width="52" height="42" rx="4" />
          <text x="60" y="39" textAnchor="middle" fill="#e2e8f0" fontSize="11" stroke="none">${type === 'ic_555' ? '555 IC' : '74HC'}</text>
        </g>`}
      ${(type === 'battery' || type === 'voltage_source' || type === 'switch') && html`
        <g stroke=${s} strokeWidth="2.2" fill="none">
          ${type === 'switch'
            ? html`<line x1="16" y1="42" x2="42" y2="42" /><line x1="42" y1="42" x2="76" y2="22" /><line x1="78" y1="42" x2="104" y2="42" /><circle cx="42" cy="42" r="3" fill=${s} /><circle cx="78" cy="42" r="3" fill=${s} />`
            : html`<circle cx="60" cy="35" r="20" /><text x="60" y="39" textAnchor="middle" fill=${s} fontSize="12" stroke="none">${type === 'battery' ? '+ / −' : '~ V'}</text>`}
        </g>`}
    </svg>
  `;
}

function PinoutPackageSVG({ item, group }) {
  if (group === 'diodes') {
    return html`
      <svg viewBox="0 0 320 100" className="w-full h-28 rounded-xl" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.16)' }}>
        <line x1="24" y1="50" x2="90" y2="50" stroke="#94a3b8" strokeWidth="4" />
        <line x1="230" y1="50" x2="296" y2="50" stroke="#94a3b8" strokeWidth="4" />
        <rect x="90" y="26" width="140" height="48" rx="6" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
        <rect x="104" y="26" width="18" height="48" fill="#cbd5e1" />
        <text x="54" y="36" textAnchor="middle" fill="#f59e0b" fontSize="11" fontWeight="bold">Pin 1: K (−)</text>
        <text x="266" y="36" textAnchor="middle" fill="#22d3ee" fontSize="11" fontWeight="bold">Pin 2: A (+)</text>
        <text x="172" y="54" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="bold">${item.id}</text>
      </svg>
    `;
  }

  if (group === 'transistors') {
    return html`
      <svg viewBox="0 0 320 130" className="w-full h-32 rounded-xl" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.16)' }}>
        <rect x="100" y="16" width="120" height="48" rx="8" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
        <text x="160" y="38" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="bold">${item.id}</text>
        <text x="160" y="54" textAnchor="middle" fill="#94a3b8" fontSize="9">TO-92 Flat Face Front</text>
        ${item.pins.map((pin, idx) => {
          const x = 122 + idx * 38;
          return html`
            <g key=${pin.num}>
              <line x1=${x} y1="64" x2=${x} y2="98" stroke="#22d3ee" strokeWidth="3.5" />
              <text x=${x} y="114" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="bold">${pin.num}: ${pin.name.split(' ')[0]}</text>
            </g>
          `;
        })}
      </svg>
    `;
  }

  // IC DIP Package (8, 14, or 16 pin)
  const n = item.pins.length;
  const half = n / 2;
  const height = half * 24 + 34;
  return html`
    <svg viewBox="0 0 360 ${height}" className="w-full h-auto rounded-xl" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.16)' }}>
      <rect x="120" y="14" width="120" height=${height - 28} rx="8" fill="#1e293b" stroke="#8b5cf6" strokeWidth="2" />
      <path d="M 164 14 A 16 14 0 0 0 196 14" fill="#050914" stroke="#8b5cf6" strokeWidth="2" />
      <circle cx="132" cy="26" r="4" fill="#22d3ee" />
      <text x="180" y=${height / 2 + 4} textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="bold">${item.id}</text>
      ${item.pins.slice(0, half).map((pin, idx) => {
        const y = 32 + idx * 24;
        const isPwr = pin.type.includes('Power') || pin.type.includes('Ground');
        return html`
          <g key=${pin.num}>
            <rect x="102" y=${y - 6} width="18" height="12" fill="#94a3b8" rx="2" />
            <text x="95" y=${y + 4} textAnchor="end" fill=${isPwr ? '#fbbf24' : '#22d3ee'} fontSize="10" fontWeight="bold">${pin.num} ${pin.name}</text>
          </g>
        `;
      })}
      ${item.pins.slice(half).reverse().map((pin, idx) => {
        const y = 32 + idx * 24;
        const isPwr = pin.type.includes('Power') || pin.type.includes('Ground');
        return html`
          <g key=${pin.num}>
            <rect x="240" y=${y - 6} width="18" height="12" fill="#94a3b8" rx="2" />
            <text x="265" y=${y + 4} textAnchor="start" fill=${isPwr ? '#fbbf24' : '#a78bfa'} fontSize="10" fontWeight="bold">${pin.num} ${pin.name}</text>
          </g>
        `;
      })}
    </svg>
  `;
}

export function ComponentsPage() {
  const [viewTab, setViewTab] = useState('pinouts'); // 'pinouts' | 'library'
  const [pinGroup, setPinGroup] = useState('ics');
  const [selectedPinItem, setSelectedPinItem] = useState(VERIFIED_PINOUTS.ics[0]);

  const [catFilter, setCatFilter] = useState('All');
  const [selected, setSelected] = useState(ELECTRONIC_COMPONENTS[0]);

  // Interactive Resistor Color Code Decoder
  const [b1, setB1] = useState(1);
  const [b2, setB2] = useState(0);
  const [bMult, setBMult] = useState(2);
  const [bTol, setBTol] = useState(10);

  const digitColors = RESISTOR_COLORS.filter((c) => c.digit !== null);
  const multColors = RESISTOR_COLORS.filter((c) => c.mult !== null);
  const tolColors = RESISTOR_COLORS.filter((c) => c.tol !== null);

  const decodedOhms = ((RESISTOR_COLORS[b1]?.digit || 0) * 10 + (RESISTOR_COLORS[b2]?.digit || 0)) * (RESISTOR_COLORS[bMult]?.mult || 1);
  const categories = ['All', ...new Set(ELECTRONIC_COMPONENTS.map((c) => c.category))];
  const filtered = ELECTRONIC_COMPONENTS.filter((c) => catFilter === 'All' || c.category === catFilter);

  const pinGroupItems = VERIFIED_PINOUTS[pinGroup] || VERIFIED_PINOUTS.ics;

  return html`
    <div className="space-y-5 page-enter">
      <!-- Top Mode Switcher -->
      <div className="lab-card glow-cyan p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick=${() => setViewTab('pinouts')}
            className="lab-btn px-4 py-2 text-xs sm:text-sm"
            style=${viewTab === 'pinouts'
              ? { background: 'rgba(6,182,212,0.2)', borderColor: 'var(--accent-cyan)', color: 'var(--accent-cyan-bright)' }
              : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            ⏛ Verified Datasheet Pinouts (${VERIFIED_PINOUTS.diodes.length + VERIFIED_PINOUTS.transistors.length + VERIFIED_PINOUTS.ics.length})
          </button>
          <button
            onClick=${() => setViewTab('library')}
            className="lab-btn px-4 py-2 text-xs sm:text-sm"
            style=${viewTab === 'library'
              ? { background: 'rgba(139,92,246,0.22)', borderColor: 'var(--accent-purple)', color: '#c4b5fd' }
              : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            ⎚ Component Symbols & Resistor Decoder
          </button>
        </div>
        <span className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>TI • ST • onsemi • Vishay Verified</span>
      </div>

      ${viewTab === 'pinouts'
        ? html`
          <div className="lab-panel p-3 flex flex-wrap gap-2">
            ${[
              { id: 'diodes', label: 'Diodes (1N400x, 1N4148, 1N5819, Zener)' },
              { id: 'transistors', label: 'Transistors (BC547/8, BC557, 2N2222, 2N3904/6, 2N7000)' },
              { id: 'ics', label: 'Integrated Circuits (NE555, LM741, LM358, 74xx Series)' }
            ].map((g) => html`
              <button
                key=${g.id}
                onClick=${() => { setPinGroup(g.id); setSelectedPinItem(VERIFIED_PINOUTS[g.id][0]); }}
                className="lab-btn px-3 py-1.5 text-xs"
                style=${pinGroup === g.id
                  ? { background: 'rgba(6,182,212,0.18)', borderColor: 'var(--accent-cyan)', color: 'var(--accent-cyan-bright)' }
                  : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                ${g.label}
              </button>
            `)}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 space-y-2">
              ${pinGroupItems.map((item) => html`
                <button
                  key=${item.id}
                  onClick=${() => setSelectedPinItem(item)}
                  className="w-full p-3 rounded-xl text-left transition-all"
                  style=${selectedPinItem.id === item.id
                    ? { background: 'rgba(6,182,212,0.16)', border: '1px solid var(--accent-cyan)', color: 'var(--text-primary)' }
                    : { background: 'var(--bg-panel)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
                >
                  <div className="text-[10px] font-mono text-violet-400">${item.manufacturer} • ${item.package}</div>
                  <div className="font-display font-bold text-sm">${item.partNumber}</div>
                </button>
              `)}
            </div>

            <div className="lg:col-span-8 lab-card glow-violet p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="lab-badge badge-l2">${selectedPinItem.category}</span>
                  <h3 className="font-display font-bold text-xl mt-1" style=${{ color: 'var(--text-primary)' }}>${selectedPinItem.partNumber}</h3>
                  <div className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>
                    ${selectedPinItem.manufacturer} • ${selectedPinItem.package}
                  </div>
                </div>
              </div>

              <${PinoutPackageSVG} item=${selectedPinItem} group=${pinGroup} />

              <div className="p-3 rounded-xl text-xs space-y-1" style=${{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.35)' }}>
                <div className="font-mono font-bold text-amber-400">PIN 1 & PACKAGE ORIENTATION RULE</div>
                <div style=${{ color: 'var(--text-primary)' }}>${selectedPinItem.pin1Rule}</div>
                <div className="font-mono text-[11px] pt-1" style=${{ color: 'var(--text-secondary)' }}>${selectedPinItem.specs}</div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs font-mono border-collapse">
                  <thead>
                    <tr style=${{ borderBottom: '1px solid var(--border-strong)', color: 'var(--text-muted)' }}>
                      <th className="py-1.5 px-2 text-left">Pin #</th>
                      <th className="py-1.5 px-2 text-left">Pin Name</th>
                      <th className="py-1.5 px-2 text-left">Type</th>
                      <th className="py-1.5 px-2 text-left">Function</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${selectedPinItem.pins.map((pin) => html`
                      <tr key=${pin.num} style=${{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td className="py-1.5 px-2 font-bold text-cyan-400">${pin.num}</td>
                        <td className="py-1.5 px-2 font-bold" style=${{ color: 'var(--text-primary)' }}>${pin.name}</td>
                        <td className="py-1.5 px-2 text-violet-400">${pin.type}</td>
                        <td className="py-1.5 px-2" style=${{ color: 'var(--text-secondary)' }}>${pin.fn}</td>
                      </tr>
                    `)}
                  </tbody>
                </table>
              </div>

              <div className="text-[11px] font-mono" style=${{ color: 'var(--text-muted)' }}>
                Datasheet Reference: ${selectedPinItem.datasheetRef}
              </div>
            </div>
          </div>
        `
        : html`
          <!-- Interactive Resistor Color Code Decoder -->
          <div className="lab-card glow-amber p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-base" style=${{ color: 'var(--accent-cyan-bright)' }}>
                  Interactive 4-Band Resistor Color Code Decoder
                </h3>
                <p className="text-xs" style=${{ color: 'var(--text-secondary)' }}>Select bands to compute nominal resistance and tolerance.</p>
              </div>
              <div className="font-mono text-lg font-bold px-3 py-1.5 rounded-lg" style=${{ background: 'var(--bg-input)', color: '#34d399', border: '1px solid var(--border-strong)' }}>
                ${formatSI(decodedOhms, 'Ω')} ${RESISTOR_COLORS[bTol]?.tol || '±5%'}
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-4">
              <div className="flex items-center justify-center p-3 rounded-xl" style=${{ background: '#050914', border: '1px solid var(--border-subtle)' }}>
                <div className="w-8 h-1.5 bg-slate-400"></div>
                <div className="w-44 h-12 rounded-xl flex items-center justify-evenly px-3" style=${{ background: '#d6b48c', border: '2px solid #9c7a54' }}>
                  <div className="w-3.5 h-full" style=${{ background: RESISTOR_COLORS[b1]?.hex }}></div>
                  <div className="w-3.5 h-full" style=${{ background: RESISTOR_COLORS[b2]?.hex }}></div>
                  <div className="w-3.5 h-full" style=${{ background: RESISTOR_COLORS[bMult]?.hex }}></div>
                  <div className="w-3.5 h-full ml-3" style=${{ background: RESISTOR_COLORS[bTol]?.hex }}></div>
                </div>
                <div className="w-8 h-1.5 bg-slate-400"></div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1 w-full text-xs">
                <div>
                  <label className="block mb-1 font-mono" style=${{ color: 'var(--text-muted)' }}>Band 1 (10s)</label>
                  <select className="lab-select w-full text-xs" value=${b1} onChange=${(e) => setB1(Number(e.target.value))}>
                    ${digitColors.filter((c) => c.digit > 0).map((c) => {
                      const idx = RESISTOR_COLORS.indexOf(c);
                      return html`<option key=${c.name} value=${idx}>${c.name} (${c.digit})</option>`;
                    })}
                  </select>
                </div>
                <div>
                  <label className="block mb-1 font-mono" style=${{ color: 'var(--text-muted)' }}>Band 2 (1s)</label>
                  <select className="lab-select w-full text-xs" value=${b2} onChange=${(e) => setB2(Number(e.target.value))}>
                    ${digitColors.map((c) => {
                      const idx = RESISTOR_COLORS.indexOf(c);
                      return html`<option key=${c.name} value=${idx}>${c.name} (${c.digit})</option>`;
                    })}
                  </select>
                </div>
                <div>
                  <label className="block mb-1 font-mono" style=${{ color: 'var(--text-muted)' }}>Multiplier</label>
                  <select className="lab-select w-full text-xs" value=${bMult} onChange=${(e) => setBMult(Number(e.target.value))}>
                    ${multColors.map((c) => {
                      const idx = RESISTOR_COLORS.indexOf(c);
                      return html`<option key=${c.name} value=${idx}>${c.name} (×${c.mult})</option>`;
                    })}
                  </select>
                </div>
                <div>
                  <label className="block mb-1 font-mono" style=${{ color: 'var(--text-muted)' }}>Tolerance</label>
                  <select className="lab-select w-full text-xs" value=${bTol} onChange=${(e) => setBTol(Number(e.target.value))}>
                    ${tolColors.map((c) => {
                      const idx = RESISTOR_COLORS.indexOf(c);
                      return html`<option key=${c.name} value=${idx}>${c.name} (${c.tol})</option>`;
                    })}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            ${categories.map((cat) => html`
              <button
                key=${cat}
                onClick=${() => setCatFilter(cat)}
                className="lab-btn px-3 py-1.5 text-xs"
                style=${catFilter === cat
                  ? { background: 'rgba(6,182,212,0.2)', borderColor: 'var(--accent-cyan)', color: 'var(--accent-cyan-bright)' }
                  : { background: 'var(--bg-panel)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                ${cat}
              </button>
            `)}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              ${filtered.map((comp) => html`
                <button
                  key=${comp.id}
                  onClick=${() => setSelected(comp)}
                  className="lab-card lab-card-interactive p-3.5 text-left flex items-center gap-3"
                  style=${selected.id === comp.id ? { borderColor: 'var(--accent-cyan)' } : {}}
                >
                  <${ComponentSymbolSVG} type=${comp.symbolType} />
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono" style=${{ color: '#a78bfa' }}>${comp.category}</div>
                    <div className="font-display font-bold text-sm truncate" style=${{ color: 'var(--text-primary)' }}>${comp.name}</div>
                    <div className="text-xs line-clamp-2 mt-0.5" style=${{ color: 'var(--text-secondary)' }}>${comp.functionDesc}</div>
                  </div>
                </button>
              `)}
            </div>

            <div className="lg:col-span-5 lab-card p-5 space-y-3 h-fit sticky top-20">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="lab-badge badge-l2">${selected.category}</span>
                  <h3 className="font-display font-bold text-xl mt-1" style=${{ color: 'var(--text-primary)' }}>${selected.name}</h3>
                </div>
                <${ComponentSymbolSVG} type=${selected.symbolType} />
              </div>

              <p className="text-sm" style=${{ color: 'var(--text-secondary)' }}>${selected.functionDesc}</p>

              <div className="p-3 rounded-lg text-xs space-y-1" style=${{ background: 'var(--bg-input)' }}>
                <div className="font-mono font-bold text-cyan-400">PIN CONFIGURATION</div>
                <div style=${{ color: 'var(--text-primary)' }}>${selected.pins}</div>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-mono font-bold" style=${{ color: '#a78bfa' }}>KEY SPECIFICATIONS</div>
                <ul className="list-disc pl-4 text-xs space-y-1" style=${{ color: 'var(--text-secondary)' }}>
                  ${selected.specs.map((sp) => html`<li key=${sp}>${sp}</li>`)}
                </ul>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-mono font-bold text-emerald-400">WORKING PRINCIPLE</div>
                <p className="text-xs leading-relaxed" style=${{ color: 'var(--text-secondary)' }}>${selected.workingPrinciple}</p>
              </div>
            </div>
          </div>
        `}
    </div>
  `;
}
