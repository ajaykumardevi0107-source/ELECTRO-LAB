import { useState } from 'react';
import { html } from '../../utilities/reactHtml.js';
import { formatSI } from '../../utilities/engineering.js';

export const COMPONENT_EXPLANATIONS = {
  source: 'Supplies DC potential or AC signal excitation between Input (+) and Ground (−) terminals.',
  resistor: 'Limits current via V = I·R, divides voltage, or sets RC time constants.',
  capacitor: 'Stores electrostatic energy Q = C·V; polarized electrolytic capacitors require (+) toward higher DC potential.',
  diode: 'Unidirectional PN semiconductor junction: conducts Anode (A) → Cathode (K, band) above Vf.',
  zener: 'Operated reverse-biased (Cathode to + node, Anode to GND) to hold regulated breakdown voltage Vz.',
  led: 'Light Emitting Diode: Anode (+) connects toward supply/resistor, Cathode (K, flat edge) toward GND.',
  transistor: 'BJT (B, C, E): Small Base current IB controls Collector-Emitter current IC = β·IB.',
  opamp: 'LM741 DIP-8 Op-Amp: Pin 2 (IN−), Pin 3 (IN+), Pin 6 (OUT), Pin 7 (+Vs), Pin 4 (−Vs).',
  timer555: 'NE555 DIP-8 Timer: 1=GND, 2=TRIG, 3=OUT, 4=RESET, 5=CONT, 6=THRES, 7=DISCH, 8=VCC.',
  load: 'Load element RL absorbing output power across Vout and GND.'
};

export function AnalogSchematic({ circuitId, params = {}, simResult = {}, running = true, onSelectComponent, onToggleParam }) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState(null);

  const flowCls = !running || (simResult.flowRate || 0) === 0
    ? ''
    : (simResult.flowRate > 1.8 ? 'animate-current-flow-fast' : 'animate-current-flow');

  const wireColor = running && (simResult.flowRate || 0) > 0 ? '#22d3ee' : '#475569';
  const telem = simResult.componentTelemetry || {};

  const pick = (key, fallbackTitle, extra = '') => (e) => {
    e.stopPropagation();
    if (!onSelectComponent) return;
    const t = telem[key];
    onSelectComponent({
      key,
      title: t?.name || fallbackTitle,
      value: t?.value || '',
      pinout: t?.pinout || '',
      terminalFn: t?.terminalFn || '',
      voltage: t?.voltage || '',
      current: t?.current || '',
      power: t?.power || '',
      description: `${COMPONENT_EXPLANATIONS[key] || COMPONENT_EXPLANATIONS.resistor} ${extra}`.trim()
    });
  };

  const CurrentArrow = (x, y, dir = 'right') => {
    const pts = dir === 'right'
      ? `${x - 5},${y - 4} ${x + 5},${y} ${x - 5},${y + 4}`
      : dir === 'down'
        ? `${x - 4},${y - 5} ${x + 4},${y - 5} ${x},${y + 5}`
        : `${x + 5},${y - 4} ${x - 5},${y} ${x + 5},${y + 4}`;
    return html`<polygon points=${pts} fill="#10b981" />`;
  };

  const ResistorH = (x, y, label, onClick) => html`
    <g className="circuit-node-interactive" onClick=${onClick}>
      <rect x=${x - 24} y=${y - 8} width="48" height="16" fill="#050914" />
      <rect x=${x - 26} y=${y - 16} width="52" height="32" fill="transparent" />
      <polyline points="${x - 24},${y} ${x - 18},${y - 7} ${x - 10},${y + 7} ${x - 2},${y - 7} ${x + 6},${y + 7} ${x + 14},${y - 7} ${x + 20},${y + 4} ${x + 24},${y}"
                fill="none" stroke="#f59e0b" strokeWidth="2.4" strokeLinejoin="round" />
      <text x=${x} y=${y - 13} textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="bold">${label}</text>
    </g>
  `;

  const ResistorV = (x, y, label, onClick) => html`
    <g className="circuit-node-interactive" onClick=${onClick}>
      <rect x=${x - 8} y=${y - 24} width="16" height="48" fill="#050914" />
      <rect x=${x - 16} y=${y - 26} width="32" height="52" fill="transparent" />
      <polyline points="${x},${y - 24} ${x - 7},${y - 18} ${x + 7},${y - 10} ${x - 7},${y - 2} ${x + 7},${y + 6} ${x - 7},${y + 14} ${x + 4},${y + 20} ${x},${y + 24}"
                fill="none" stroke="#f59e0b" strokeWidth="2.4" strokeLinejoin="round" />
      <text x=${x + 13} y=${y + 4} fill="#fbbf24" fontSize="10" fontWeight="bold">${label}</text>
    </g>
  `;

  const CapacitorV = (x, y, label, polarized = false, onClick) => html`
    <g className="circuit-node-interactive" onClick=${onClick}>
      <rect x=${x - 14} y=${y - 4} width="28" height="8" fill="#050914" />
      <rect x=${x - 18} y=${y - 18} width="36" height="36" fill="transparent" />
      <line x1=${x} y1=${y - 18} x2=${x} y2=${y - 4} stroke="#38bdf8" strokeWidth="2.2" />
      <line x1=${x - 13} y1=${y - 4} x2=${x + 13} y2=${y - 4} stroke="#38bdf8" strokeWidth="3" />
      <line x1=${x - 13} y1=${y + 4} x2=${x + 13} y2=${y + 4} stroke="#38bdf8" strokeWidth="3" />
      <line x1=${x} y1=${y + 4} x2=${x} y2=${y + 18} stroke="#38bdf8" strokeWidth="2.2" />
      ${polarized && html`<text x=${x - 17} y=${y - 6} fill="#38bdf8" fontSize="10">+</text><text x=${x - 17} y=${y + 13} fill="#94a3b8" fontSize="10">−</text>`}
      <text x=${x + 16} y=${y + 4} fill="#38bdf8" fontSize="10" fontWeight="bold">${label}</text>
    </g>
  `;

  const CapacitorH = (x, y, label, polarized = false, onClick, flip = false) => html`
    <g className="circuit-node-interactive" onClick=${onClick}>
      <rect x=${x - 4} y=${y - 14} width="8" height="28" fill="#050914" />
      <rect x=${x - 18} y=${y - 16} width="36" height="32" fill="transparent" />
      <line x1=${x - 18} y1=${y} x2=${x - 4} y2=${y} stroke="#38bdf8" strokeWidth="2.2" />
      <line x1=${x - 4} y1=${y - 13} x2=${x - 4} y2=${y + 13} stroke="#38bdf8" strokeWidth="3" />
      <line x1=${x + 4} y1=${y - 13} x2=${x + 4} y2=${y + 13} stroke="#38bdf8" strokeWidth="3" />
      <line x1=${x + 4} y1=${y} x2=${x + 18} y2=${y} stroke="#38bdf8" strokeWidth="2.2" />
      ${polarized && html`<text x=${flip ? x + 9 : x - 13} y=${y - 12} fill="#38bdf8" fontSize="9">+</text>`}
      <text x=${x} y=${y - 17} textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="bold">${label}</text>
    </g>
  `;

  const DiodeH = (x, y, reverse = false, label = 'D1', active = false, onClick) => {
    const dir = reverse ? -1 : 1;
    const col = active ? '#10b981' : '#a78bfa';
    return html`
      <g className="circuit-node-interactive" onClick=${onClick}>
        <polygon points="${x - 10 * dir},${y - 10} ${x - 10 * dir},${y + 10} ${x + 10 * dir},${y}"
                 fill=${active ? 'rgba(16,185,129,0.28)' : 'none'} stroke=${col} strokeWidth="2.3" />
        <line x1=${x + 10 * dir} y1=${y - 11} x2=${x + 10 * dir} y2=${y + 11} stroke=${col} strokeWidth="2.8" />
        <text x=${x - 14 * dir} y=${y + 18} textAnchor="middle" fill="#94a3b8" fontSize="8">A</text>
        <text x=${x + 14 * dir} y=${y + 18} textAnchor="middle" fill="#94a3b8" fontSize="8">K</text>
        <text x=${x} y=${y - 15} textAnchor="middle" fill=${col} fontSize="10" fontWeight="bold">${label}</text>
      </g>
    `;
  };

  const DiodeV = (x, y, up = false, label = 'D1', active = false, onClick) => {
    const dir = up ? -1 : 1;
    const col = active ? '#10b981' : '#a78bfa';
    return html`
      <g className="circuit-node-interactive" onClick=${onClick}>
        <polygon points="${x - 10},${y - 10 * dir} ${x + 10},${y - 10 * dir} ${x},${y + 10 * dir}"
                 fill=${active ? 'rgba(16,185,129,0.28)' : 'none'} stroke=${col} strokeWidth="2.3" />
        <line x1=${x - 11} y1=${y + 10 * dir} x2=${x + 11} y2=${y + 10 * dir} stroke=${col} strokeWidth="2.8" />
        <text x=${x - 18} y=${y - 6 * dir} fill="#94a3b8" fontSize="8">A</text>
        <text x=${x - 18} y=${y + 12 * dir} fill="#94a3b8" fontSize="8">K</text>
        <text x=${x + 15} y=${y + 4} fill=${col} fontSize="10" fontWeight="bold">${label}</text>
      </g>
    `;
  };

  const ZenerV = (x, y, up = true, label = 'Vz', active = false, onClick) => {
    const dir = up ? -1 : 1;
    const col = active ? '#10b981' : '#a78bfa';
    const ky = y + 10 * dir;
    return html`
      <g className="circuit-node-interactive" onClick=${onClick}>
        <polygon points="${x - 10},${y - 10 * dir} ${x + 10},${y - 10 * dir} ${x},${ky}"
                 fill=${active ? 'rgba(16,185,129,0.28)' : 'none'} stroke=${col} strokeWidth="2.3" />
        <polyline points="${x - 15},${ky - 5 * dir} ${x - 10},${ky} ${x + 10},${ky} ${x + 15},${ky + 5 * dir}"
                  fill="none" stroke=${col} strokeWidth="2.6" strokeLinejoin="round" />
        <text x=${x - 20} y=${y - 6 * dir} fill="#94a3b8" fontSize="8">A</text>
        <text x=${x - 20} y=${ky + 3} fill="#94a3b8" fontSize="8">K</text>
        <text x=${x + 17} y=${y + 4} fill=${col} fontSize="10" fontWeight="bold">${label}</text>
      </g>
    `;
  };

  const LedV = (x, y, label, lit = false, onClick, opts = {}) => {
    const glow = lit ? Math.max(0.25, Math.min(1, opts.glow ?? 0.85)) : 0;
    const rev = Boolean(opts.reversed);
    const colorMap = {
      Red: { stroke: '#f43f5e', light: '#fda4af', rgb: '244,63,94' },
      Amber: { stroke: '#f59e0b', light: '#fcd34d', rgb: '245,158,11' },
      Green: { stroke: '#10b981', light: '#6ee7b7', rgb: '16,185,129' },
      Blue: { stroke: '#38bdf8', light: '#bae6fd', rgb: '56,189,248' }
    };
    const pal = colorMap[opts.color || 'Red'] || colorMap.Red;
    const polyPts = rev
      ? `${x - 7},${y + 6} ${x + 7},${y + 6} ${x},${y - 6}`
      : `${x - 7},${y - 6} ${x + 7},${y - 6} ${x},${y + 6}`;
    const barY = rev ? y - 7 : y + 7;
    return html`
      <g className="circuit-node-interactive" onClick=${onClick}>
        <circle cx=${x} cy=${y} r=${lit ? 14 + glow * 4 : 14}
                fill=${lit ? `rgba(${pal.rgb},${0.18 + glow * 0.28})` : 'rgba(100,116,139,0.14)'}
                stroke=${lit ? pal.stroke : '#64748b'} strokeWidth="2"
                style=${lit ? { filter: `drop-shadow(0 0 ${Math.round(6 + glow * 10)}px rgba(${pal.rgb},0.85))` } : {}} />
        <polygon points=${polyPts} fill=${lit ? pal.stroke : 'none'} stroke=${lit ? pal.light : '#64748b'} strokeWidth="1.8" />
        <line x1=${x - 8} y1=${barY} x2=${x + 8} y2=${barY} stroke=${lit ? pal.light : '#64748b'} strokeWidth="2.2" />
        <text x=${x - 19} y=${rev ? y + 11 : y - 5} fill="#94a3b8" fontSize="8">A(+)</text>
        <text x=${x - 19} y=${rev ? y - 5 : y + 11} fill="#94a3b8" fontSize="8">K(−)</text>
        <text x=${x + 18} y=${y + 4} fill=${lit ? pal.light : '#94a3b8'} fontSize="10" fontWeight="bold">${label}</text>
      </g>
    `;
  };

  const SwitchH = (x, y, closed = true, onClick) => html`
    <g className="circuit-node-interactive" onClick=${(e) => { e.stopPropagation(); if (onClick) onClick(); }}>
      <rect x=${x - 22} y=${y - 18} width="44" height="32" fill="transparent" />
      <rect x=${x - 18} y=${y - 5} width="36" height="10" fill="#050914" />
      <circle cx=${x - 14} cy=${y} r="3" fill=${closed ? '#10b981' : '#f59e0b'} />
      <circle cx=${x + 14} cy=${y} r="3" fill=${closed ? '#10b981' : '#f59e0b'} />
      <line x1=${x - 14} y1=${y} x2=${x + 14} y2=${closed ? y : y - 13} stroke=${closed ? '#34d399' : '#fbbf24'} strokeWidth="2.6" strokeLinecap="round" />
      <text x=${x} y=${y - 18} textAnchor="middle" fill=${closed ? '#34d399' : '#fbbf24'} fontSize="8.5" fontWeight="bold">
        SW: ${closed ? 'CLOSED' : 'OPEN'}
      </text>
    </g>
  `;

  const SourceCircle = (x, y, label, isAc = false, onClick) => html`
    <g className="circuit-node-interactive" onClick=${onClick}>
      <circle cx=${x} cy=${y} r="20" fill="#050914" stroke="#22d3ee" strokeWidth="2.2" />
      ${isAc
        ? html`<path d="M ${x - 10} ${y} Q ${x - 5} ${y - 9}, ${x} ${y} T ${x + 10} ${y}" fill="none" stroke="#22d3ee" strokeWidth="2" />`
        : html`
            <text x=${x} y=${y - 4} textAnchor="middle" fill="#22d3ee" fontSize="12" fontWeight="bold">+</text>
            <text x=${x} y=${y + 12} textAnchor="middle" fill="#94a3b8" fontSize="12" fontWeight="bold">−</text>
          `}
      <rect x=${x - 38} y=${y + 23} width="76" height="14" rx="3" fill="#050914" />
      <text x=${x} y=${y + 34} textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="bold">${label}</text>
    </g>
  `;

  const Ground = (x, y) => html`
    <g>
      <line x1=${x} y1=${y} x2=${x} y2=${y + 10} stroke="#64748b" strokeWidth="2" />
      <line x1=${x - 12} y1=${y + 10} x2=${x + 12} y2=${y + 10} stroke="#64748b" strokeWidth="2.2" />
      <line x1=${x - 7} y1=${y + 15} x2=${x + 7} y2=${y + 15} stroke="#64748b" strokeWidth="2" />
      <line x1=${x - 3} y1=${y + 20} x2=${x + 3} y2=${y + 20} stroke="#64748b" strokeWidth="2" />
      <text x=${x + 16} y=${y + 14} fill="#64748b" fontSize="9">GND (0V)</text>
    </g>
  `;

  const InductorH = (x, y, label, onClick) => html`
    <g className="circuit-node-interactive" onClick=${onClick}>
      <rect x=${x - 26} y=${y - 16} width="52" height="28" fill="transparent" />
      <path d="M ${x - 24} ${y} C ${x - 22} ${y - 12}, ${x - 12} ${y - 12}, ${x - 12} ${y} C ${x - 12} ${y - 12}, ${x} ${y - 12}, ${x} ${y} C ${x} ${y - 12}, ${x + 12} ${y - 12}, ${x + 12} ${y} C ${x + 12} ${y - 12}, ${x + 22} ${y - 12}, ${x + 24} ${y}"
            fill="none" stroke="#c084fc" strokeWidth="2.4" />
      <text x=${x} y=${y - 15} textAnchor="middle" fill="#c084fc" fontSize="10" fontWeight="bold">${label}</text>
    </g>
  `;

  const InductorV = (x, y, label, onClick) => html`
    <g className="circuit-node-interactive" onClick=${onClick}>
      <rect x=${x - 3} y=${y - 22} width="15" height="44" fill="#050914" />
      <rect x=${x - 16} y=${y - 24} width="32" height="48" fill="transparent" />
      <path d="M ${x} ${y - 22} C ${x + 11} ${y - 20}, ${x + 11} ${y - 11}, ${x} ${y - 11} C ${x + 11} ${y - 11}, ${x + 11} ${y}, ${x} ${y} C ${x + 11} ${y}, ${x + 11} ${y + 11}, ${x} ${y + 11} C ${x + 11} ${y + 11}, ${x + 11} ${y + 20}, ${x} ${y + 22}"
            fill="none" stroke="#c084fc" strokeWidth="2.4" />
      <text x=${x + 15} y=${y + 4} fill="#c084fc" fontSize="10" fontWeight="bold">${label}</text>
    </g>
  `;

  const BatteryV = (x, y, label, inverted = false, onClick) => html`
    <g className="circuit-node-interactive" onClick=${onClick}>
      <rect x=${x - 14} y=${y - 10} width="28" height="20" fill="#050914" />
      <line x1=${x - 10} y1=${y - 3} x2=${x + 10} y2=${y - 3} stroke="#f59e0b" strokeWidth=${inverted ? 1.8 : 2.8} />
      <line x1=${x - 5} y1=${y + 3} x2=${x + 5} y2=${y + 3} stroke="#f59e0b" strokeWidth=${inverted ? 2.8 : 1.8} />
      <text x=${x + 14} y=${y + 3} fill="#fbbf24" fontSize="9" fontWeight="bold">${label}</text>
    </g>
  `;

  const renderTopology = () => {
    // 1. Series Resistors (R1 + R2 + R3)
    if (circuitId === 'series_resistors') {
      return html`
        <g>
          <path d="M 65 85 L 65 48 L 130 48 M 178 48 L 235 48 M 283 48 L 350 48 M 398 48 L 450 48 L 450 165 L 65 165 L 65 125"
                fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          ${CurrentArrow(102, 48, 'right')}
          ${SourceCircle(65, 105, `Vs ${params.vSource || 9}V`, false, pick('source', 'DC Supply Vs'))}
          ${ResistorH(154, 48, `R1 ${formatSI(params.r1 || 1000, 'Ω')}`, pick('r1', 'Resistor R1'))}
          ${ResistorH(259, 48, `R2 ${formatSI(params.r2 || 2200, 'Ω')}`, pick('r2', 'Resistor R2'))}
          ${ResistorH(374, 48, `R3 ${formatSI(params.r3 || 3300, 'Ω')}`, pick('r3', 'Resistor R3'))}
          <text x="115" y="70" fill="#22d3ee" fontSize="9">I=${simResult.metrics?.['Series Current (I)'] || ''}</text>
          ${Ground(250, 165)}
        </g>
      `;
    }

    // 2. Parallel Resistors (R1 || R2 || R3)
    if (circuitId === 'parallel_resistors') {
      return html`
        <g>
          <path d="M 65 85 L 65 48 L 430 48 M 65 125 L 65 165 L 430 165" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          <line x1="200" y1="48" x2="200" y2="82" stroke=${wireColor} strokeWidth="2" />
          <line x1="200" y1="130" x2="200" y2="165" stroke=${wireColor} strokeWidth="2" />
          <line x1="315" y1="48" x2="315" y2="82" stroke=${wireColor} strokeWidth="2" />
          <line x1="315" y1="130" x2="315" y2="165" stroke=${wireColor} strokeWidth="2" />
          <line x1="430" y1="48" x2="430" y2="82" stroke=${wireColor} strokeWidth="2" />
          <line x1="430" y1="130" x2="430" y2="165" stroke=${wireColor} strokeWidth="2" />
          ${CurrentArrow(120, 48, 'right')}
          ${CurrentArrow(200, 66, 'down')}
          ${CurrentArrow(315, 66, 'down')}
          ${CurrentArrow(430, 66, 'down')}
          ${SourceCircle(65, 105, `Vs ${params.vSource || 9}V`, false, pick('source', 'DC Supply Vs'))}
          ${ResistorV(200, 106, `R1 ${formatSI(params.r1 || 1000, 'Ω')}`, pick('r1', 'Branch R1'))}
          ${ResistorV(315, 106, `R2 ${formatSI(params.r2 || 2200, 'Ω')}`, pick('r2', 'Branch R2'))}
          ${ResistorV(430, 106, `R3 ${formatSI(params.r3 || 3300, 'Ω')}`, pick('r3', 'Branch R3'))}
          ${Ground(250, 165)}
        </g>
      `;
    }

    // 3. Series-Parallel Resistors (R1 + R2 || R3)
    if (circuitId === 'series_parallel_resistors') {
      return html`
        <g>
          <path d="M 65 85 L 65 48 L 155 48 M 203 48 L 410 48 M 65 125 L 65 165 L 410 165" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          <line x1="300" y1="48" x2="300" y2="82" stroke=${wireColor} strokeWidth="2" />
          <line x1="300" y1="130" x2="300" y2="165" stroke=${wireColor} strokeWidth="2" />
          <line x1="410" y1="48" x2="410" y2="82" stroke=${wireColor} strokeWidth="2" />
          <line x1="410" y1="130" x2="410" y2="165" stroke=${wireColor} strokeWidth="2" />
          ${CurrentArrow(110, 48, 'right')}
          ${SourceCircle(65, 105, `Vs ${params.vSource || 9}V`, false, pick('source', 'DC Supply'))}
          ${ResistorH(179, 48, `R1 ${formatSI(params.r1 || 1000, 'Ω')}`, pick('r1', 'Series R1'))}
          ${ResistorV(300, 106, `R2 ${formatSI(params.r2 || 2200, 'Ω')}`, pick('r2', 'Parallel R2'))}
          ${ResistorV(410, 106, `R3 ${formatSI(params.r3 || 3300, 'Ω')}`, pick('r3', 'Parallel R3'))}
          <text x="255" y="38" fill="#10b981" fontSize="10">Node 2: ${simResult.metrics?.['V(Parallel Node)'] || ''}</text>
          ${Ground(220, 165)}
        </g>
      `;
    }

    // 4. Parallel LED Lab (Config A vs Config B)
    if (circuitId === 'parallel_led') {
      const isA = params.configMode === 'A';
      const powerOn = params.powerOn !== false;
      const swClosed = params.switchClosed !== false;
      const wireOk = params.wireConnected !== false;
      const rev = params.ledPolarity === 'reverse';
      const ledStates = simResult.ledStates || [false, false, false];
      return html`
        <g>
          <path d="M 65 85 L 65 48 L 105 48 M 140 48 L 430 48 M 65 125 L 65 165 L 430 165" fill="none" stroke=${wireOk ? wireColor : '#ef4444'} strokeWidth="2.2" className=${flowCls} strokeDasharray=${wireOk ? '' : '4 4'} />
          ${SourceCircle(65, 105, `${powerOn ? `${params.vSource || 9}V ON` : 'OFF'}`, false, pick('source', 'DC Supply'))}
          ${SwitchH(122, 48, swClosed, onToggleParam ? () => onToggleParam('switchClosed') : null)}
          ${isA ? ResistorH(172, 48, `R_sh ${params.rBranch}Ω`, pick('resistor', 'Shared Resistor (Not Recommended)')) : null}
          ${[225, 325, 430].map((x, idx) => {
            const branchLit = running && simResult.ok && (simResult.flowRate || 0) > 0 && Boolean(ledStates[idx]);
            return html`
              <g key=${x}>
                <line x1=${x} y1="48" x2=${x} y2="165" stroke=${wireColor} strokeWidth="1.8" />
                ${!isA ? ResistorV(x, 76, `R${idx + 1} ${params.rBranch}Ω`, pick('resistor', `Branch ${idx + 1} Resistor`)) : null}
                ${LedV(x, isA ? 106 : 132, `LED${idx + 1}`, branchLit, pick('led', `LED ${idx + 1}`), { glow: simResult.ledGlow, reversed: rev })}
              </g>
            `;
          })}
          ${Ground(225, 165)}
        </g>
      `;
    }

    // 5. Series-Parallel LED Array
    if (circuitId === 'series_parallel_led') {
      const lit = running && simResult.ok && (simResult.flowRate || 0) > 0 && (simResult.ledGlow || 0) > 0;
      const rev = params.ledPolarity === 'reverse';
      const swClosed = params.switchClosed !== false;
      const powerOn = params.powerOn !== false;
      const topoMap = { '2s1p': { s: 2, p: 1 }, '3s1p': { s: 3, p: 1 }, '1s2p': { s: 1, p: 2 }, '1s3p': { s: 1, p: 3 }, '2s2p': { s: 2, p: 2 }, '3s2p': { s: 3, p: 2 } };
      const cfg = topoMap[params.topology] || { s: 2, p: 2 };
      const branchXs = cfg.p === 1 ? [250] : cfg.p === 2 ? [205, 365] : [185, 295, 405];
      const maxX = branchXs[branchXs.length - 1];
      const resY = cfg.s === 3 ? 52 : 66;
      const ledYs = cfg.s === 1 ? [126] : cfg.s === 2 ? [112, 146] : [96, 126, 156];
      return html`
        <g>
          <path d="M 65 85 L 65 30 L 105 30 M 142 30 L ${maxX} 30 M 65 125 L 65 178 L ${maxX} 178" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          ${SourceCircle(65, 105, `${powerOn ? `${params.vSource || 9}V ON` : 'OFF'}`, false, pick('source', 'DC Supply'))}
          ${SwitchH(124, 30, swClosed, onToggleParam ? () => onToggleParam('switchClosed') : null)}
          ${branchXs.map((x, bIdx) => html`
            <g key=${x}>
              <line x1=${x} y1="30" x2=${x} y2="178" stroke=${wireColor} strokeWidth="1.8" />
              ${ResistorV(x, resY, `R${bIdx + 1}`, pick('resistor', `Branch Resistor R${bIdx + 1}`))}
              ${ledYs.map((ly, lIdx) => LedV(x, ly, `D${bIdx + 1}.${lIdx + 1}`, lit, pick('led', `LED ${lIdx + 1}`), { glow: simResult.ledGlow, reversed: rev }))}
            </g>
          `)}
          <text x=${branchXs[0] - 42} y="22" fill="#94a3b8" fontSize="9">${cfg.p}P × ${cfg.s}S (${params.rBranch || 510}Ω/branch)</text>
          ${Ground(branchXs[0], 178)}
        </g>
      `;
    }

    if (circuitId === 'ac_vs_dc') {
      const vDc = params.vDc ?? 9;
      const vPk = params.vPeak ?? 5;
      const freq = params.freq || 50;
      const rL = params.rLoad || 1000;
      return html`
        <g>
          <!-- Left Loop: Unidirectional DC Source -->
          <text x="125" y="22" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="bold">DIRECT CURRENT (DC • 0 Hz)</text>
          <path d="M 55 82 L 55 46 L 195 46 L 195 162 L 55 162 L 55 122" fill="none" stroke=${wireColor} strokeWidth="2.1" className=${flowCls} />
          ${CurrentArrow(125, 46, 'right')}
          ${SourceCircle(55, 102, `${vDc}V DC`, false, pick('source', 'Constant DC Supply (+ → −)'))}
          ${ResistorV(195, 104, `RL ${formatSI(rL, 'Ω')}`, pick('load', 'DC Load Resistor'))}
          ${Ground(125, 162)}

          <!-- Divider -->
          <line x1="262" y1="22" x2="262" y2="184" stroke="rgba(148,163,184,0.22)" strokeWidth="1.2" strokeDasharray="4,4" />

          <!-- Right Loop: Alternating Sinusoidal AC Source -->
          <text x="392" y="22" textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="bold">ALTERNATING CURRENT (AC • ${freq} Hz)</text>
          <path d="M 322 82 L 322 46 L 462 46 L 462 162 L 322 162 L 322 122" fill="none" stroke="#10b981" strokeWidth="2.1" className=${flowCls} />
          ${SourceCircle(322, 102, `${vPk}Vp AC`, true, pick('source', `AC Sine Source (${(vPk / Math.SQRT2).toFixed(2)} Vrms)`))}
          ${ResistorV(462, 104, `RL ${formatSI(rL, 'Ω')}`, pick('load', 'AC Load Resistor'))}
          <text x="392" y="64" textAnchor="middle" fill="#34d399" fontSize="9">⇄ Reverses every ${(500 / freq).toFixed(1)} ms</text>
          ${Ground(392, 162)}
        </g>
      `;
    }

    // 6. RC Low-Pass / High-Pass / Charging
    if (circuitId === 'rc_low_pass' || circuitId === 'rc_high_pass' || circuitId === 'rc_charging') {
      const isHP = circuitId === 'rc_high_pass';
      const isChg = circuitId === 'rc_charging';
      const isDis = isChg && params.mode === 'discharge';
      const rVal = formatSI(params.r1 || 1000, 'Ω');
      const cVal = isChg ? `${params.capUf || 100} µF` : formatSI((params.capNf || 100) * 1e-9, 'F');
      return html`
        <g>
          <path d="M 70 85 L 70 50 L ${isChg ? 115 : 160} 50 M ${isChg ? '145 50 L 160 50 M ' : ''}208 50 L 330 50 L 440 50 M 70 125 L 70 165 L 440 165" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          ${isChg ? html`
            <circle cx="115" cy="50" r="2.8" fill="#22d3ee" />
            <circle cx="145" cy="50" r="2.8" fill="#10b981" />
            <circle cx="122" cy="82" r="2.5" fill="#94a3b8" />
            <line x1="122" y1="82" x2="122" y2="165" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3,2" />
            <line x1="145" y1="50" x2=${isDis ? 122 : 115} y2=${isDis ? 82 : 50} stroke="#fbbf24" strokeWidth="2.4" />
            <text x="130" y="37" textAnchor="middle" fill="#fbbf24" fontSize="8">${isDis ? 'SW: DISCH' : 'SW: CHG'}</text>
          ` : CurrentArrow(120, 50, 'right')}
          <line x1="330" y1="50" x2="330" y2="87" stroke=${wireColor} strokeWidth="2.2" />
          <line x1="330" y1="123" x2="330" y2="165" stroke=${wireColor} strokeWidth="2.2" />
          ${SourceCircle(70, 105, isChg ? `${params.vSource || 10}V DC` : `${params.vPeak || 5}Vp AC`, !isChg, pick('source', 'Input Source'))}
          ${isHP
            ? CapacitorH(184, 50, `C = ${cVal}`, false, pick('capacitor', 'Series HPF Capacitor'))
            : ResistorH(184, 50, `R = ${rVal}`, pick('resistor', 'Series Resistor R'))}
          ${isHP
            ? ResistorV(330, 105, `R = ${rVal}`, pick('resistor', 'Shunt HPF Resistor'))
            : CapacitorV(330, 105, `C = ${cVal}`, isChg, pick('capacitor', 'Shunt Capacitor C'))}
          <circle cx="440" cy="50" r="4" fill="#10b981" />
          <circle cx="440" cy="165" r="4" fill="#64748b" />
          <text x="448" y="54" fill="#10b981" fontSize="11" fontWeight="bold">Vout (+)</text>
          ${Ground(200, 165)}
        </g>
      `;
    }

    // 6b. Series RL Low-Pass / RL High-Pass / Passive RLC Band-Pass / RLC Band-Stop
    if (circuitId === 'rl_low_pass' || circuitId === 'rl_high_pass') {
      const isHP = circuitId === 'rl_high_pass';
      const rVal = formatSI(params.r1 || 1000, 'Ω');
      const lVal = `${params.indMh || 100}mH`;
      return html`
        <g>
          <path d="M 70 85 L 70 50 L 160 50 M 208 50 L 330 50 L 440 50 M 70 125 L 70 165 L 440 165" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          ${CurrentArrow(120, 50, 'right')}
          <line x1="330" y1="50" x2="330" y2="165" stroke=${wireColor} strokeWidth="2.2" />
          ${SourceCircle(70, 105, `${params.vPeak || 5}Vp AC`, true, pick('source', 'Input AC Source'))}
          ${isHP
            ? ResistorH(184, 50, `R = ${rVal}`, pick('resistor', 'Series Resistor R'))
            : InductorH(184, 50, `L = ${lVal}`, pick('inductor', 'Series Inductor L'))}
          ${isHP
            ? InductorV(330, 108, `L = ${lVal}`, pick('inductor', 'Shunt Output Inductor L'))
            : ResistorV(330, 108, `R = ${rVal}`, pick('resistor', 'Shunt Output Resistor R'))}
          <circle cx="440" cy="50" r="4" fill="#10b981" />
          <circle cx="440" cy="165" r="4" fill="#64748b" />
          <text x="448" y="54" fill="#10b981" fontSize="11" fontWeight="bold">Vout (+)</text>
          ${Ground(200, 165)}
        </g>
      `;
    }

    if (circuitId === 'rlc_band_pass' || circuitId === 'rlc_band_stop') {
      const isBs = circuitId === 'rlc_band_stop';
      const rTxt = `R ${params.r1 || 100}Ω`;
      const lTxt = `L ${params.indMh || 25}mH`;
      const cTxt = `C ${params.capNf || 1000}nF`;
      return html`
        <g>
          <path d="M 65 85 L 65 48 L 435 48 M 65 125 L 65 168 L 435 168" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          <line x1="340" y1="48" x2="340" y2="168" stroke=${wireColor} strokeWidth="2" />
          ${SourceCircle(65, 105, `${params.vPeak || 5}Vp AC`, true, pick('source', 'AC Sweep Source'))}
          ${isBs
            ? html`
                ${ResistorH(190, 48, rTxt, pick('resistor', 'Series Resistor R'))}
                ${InductorV(340, 78, lTxt, pick('inductor', 'Shunt Notch Inductor L'))}
                ${CapacitorV(340, 138, cTxt, false, pick('capacitor', 'Shunt Notch Capacitor C'))}
              `
            : html`
                ${InductorH(160, 48, lTxt, pick('inductor', 'Series Inductor L'))}
                ${CapacitorH(255, 48, cTxt, false, pick('capacitor', 'Series Capacitor C'))}
                ${ResistorV(340, 108, rTxt, pick('resistor', 'Output Load Resistor R'))}
              `}
          <circle cx="435" cy="48" r="4" fill="#10b981" />
          <text x="442" y="52" fill="#10b981" fontSize="11" fontWeight="bold">Vout</text>
          ${Ground(200, 168)}
        </g>
      `;
    }

    if (circuitId === 'psu_5v_dc') {
      const regName = params.regulatorType || 'LM7805';
      const vOutTxt = simResult.metrics?.['Regulated Vout'] || '5.000 V';
      return html`
        <g>
          <!-- Transformer AC Secondary to Bridge AC terminals (134,66) and (134,146) -->
          <path d="M 52 80 L 52 46 L 134 46 L 134 66 M 52 124 L 52 146 L 134 146" fill="none" stroke="#38bdf8" strokeWidth="2" className=${flowCls} />
          <!-- Bridge DC(+) (164,106) -> Reg IN (262,54) & Reg OUT (354,54) -> Vout; Bridge DC(-) (104,106) -> GND Rail -->
          <path d="M 164 106 L 198 106 L 198 54 L 262 54 M 354 54 L 446 54 M 104 106 L 104 166 L 446 166" fill="none" stroke=${wireColor} strokeWidth="2.1" className=${flowCls} />
          <line x1="226" y1="54" x2="226" y2="166" stroke=${wireColor} strokeWidth="2" />
          <line x1="308" y1="98" x2="308" y2="166" stroke=${wireColor} strokeWidth="2" />
          <line x1="382" y1="54" x2="382" y2="166" stroke=${wireColor} strokeWidth="2" />
          <line x1="432" y1="54" x2="432" y2="166" stroke=${wireColor} strokeWidth="2" />
          ${SourceCircle(52, 102, `${params.vsRms || 9}V AC`, true, pick('source', 'Step-Down Transformer Secondary'))}
          <polygon points="134,66 164,106 134,146 104,106" fill="rgba(139,92,246,0.14)" stroke="#a78bfa" strokeWidth="2.2" className="circuit-node-interactive" onClick=${pick('diode', 'Full-Wave Bridge Rectifier (4× 1N4007)')} />
          <text x="134" y="109" textAnchor="middle" fill="#c4b5fd" fontSize="9.5" fontWeight="bold">BRIDGE</text>
          ${CapacitorV(226, 110, `${params.capUf || 1000}µF`, true, pick('capacitor', 'Reservoir Filter Capacitor C'))}
          <rect x="262" y="34" width="92" height="64" rx="7" fill="rgba(6,182,212,0.16)" stroke="#22d3ee" strokeWidth="2.2" className="circuit-node-interactive" onClick=${pick('opamp', `${regName} 5 V Regulator IC`)} />
          <text x="308" y="64" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">${regName}</text>
          <text x="268" y="52" fill="#22d3ee" fontSize="8">IN</text>
          <text x="348" y="52" textAnchor="end" fill="#10b981" fontSize="8">OUT</text>
          <text x="308" y="91" textAnchor="middle" fill="#94a3b8" fontSize="8">GND</text>
          ${CapacitorV(382, 110, '10µF', true, pick('capacitor', 'Output Decoupling Cap'))}
          ${ResistorV(432, 110, `${params.loadMa || 350}mA`, pick('load', '5 V DC Load'))}
          <circle cx="446" cy="54" r="4" fill="#10b981" />
          <text x="452" y="58" fill="#10b981" fontSize="10.5" fontWeight="bold">${vOutTxt}</text>
          ${Ground(266, 166)}
        </g>
      `;
    }

    if (circuitId === 'series_dual_clipper') {
      const absB = Math.abs(Number(params.vBias) || 2);
      return html`
        <g>
          <path d="M 70 85 L 70 60 L 145 60 M 280 60 L 430 60 L 430 165 L 70 165 L 70 125" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          <path d="M 145 60 L 145 36 L 280 36 L 280 84 L 145 84 L 145 60" fill="none" stroke=${wireColor} strokeWidth="2" />
          <line x1="355" y1="60" x2="355" y2="165" stroke=${wireColor} strokeWidth="2" />
          ${SourceCircle(70, 105, `Vin (${params.vPeak || 10}Vp)`, true, pick('source', 'AC Signal Generator'))}
          ${DiodeH(190, 36, false, 'D1', simResult.diodeSummary?.instD1, pick('diode', 'Upper Branch D1 (+Half)'))}
          ${BatteryV(245, 36, `+${absB}V`, false, pick('bias', 'Positive Threshold Vb1'))}
          ${DiodeH(190, 84, true, 'D2', simResult.diodeSummary?.instD2, pick('diode', 'Lower Branch D2 (−Half)'))}
          ${BatteryV(245, 84, `−${absB}V`, true, pick('bias', 'Negative Threshold Vb2'))}
          ${ResistorV(355, 112, `RL ${formatSI(params.rLoad || 1000, 'Ω')}`, pick('load', 'Load Resistor RL'))}
          <circle cx="430" cy="60" r="4" fill="#10b981" />
          <text x="438" y="64" fill="#10b981" fontSize="11" fontWeight="bold">Vout</text>
          ${Ground(210, 165)}
        </g>
      `;
    }

    if (circuitId.includes('clipper') || circuitId.includes('combination_diode')) {
      const isSeries = circuitId.includes('series') && !circuitId.includes('parallel');
      const isNeg = circuitId.includes('neg') && !circuitId.includes('dual');
      const isDual = circuitId.includes('dual') || circuitId.includes('combination');
      const symAbs = circuitId === 'parallel_dual_clipper' || circuitId === 'biased_dual_clipper';
      const vbShown = symAbs ? Math.abs(Number(params.vBias) || 0) : Number(params.vBias) || 0;
      const dActive = simResult.diodeSummary?.instD1 || simResult.diodeSummary?.instD2;
      return html`
        <g>
          <path d="M 70 85 L 70 50 L 430 50 M 70 125 L 70 165 L 430 165" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          ${CurrentArrow(120, 50, 'right')}
          ${SourceCircle(70, 105, `Vin (${params.vPeak || 10}Vp)`, true, pick('source', 'AC Signal Generator'))}
          ${isSeries
            ? html`
                ${DiodeH(190, 50, !isNeg, 'D1', dActive, pick('diode', 'Series Diode D1'))}
                ${ResistorV(330, 108, `RL ${formatSI(params.rLoad || 1000, 'Ω')}`, pick('load', 'Load Resistor RL'))}
                ${params.vBias ? BatteryV(330, 148, `Vb=${params.vBias}V`, Number(params.vBias) < 0, pick('bias', 'DC Bias Voltage Vb')) : null}
              `
            : html`
                ${ResistorH(175, 50, `R ${formatSI(params.rLoad || 1000, 'Ω')}`, pick('resistor', 'Series Resistor R'))}
                <line x1="300" y1="50" x2="300" y2="165" stroke=${wireColor} strokeWidth="2" />
                ${DiodeV(300, 92, isNeg, 'D1', simResult.diodeSummary?.instD1, pick('diode', 'Shunt Diode D1'))}
                ${params.vBias ? BatteryV(300, 144, `Vb=${vbShown}V`, vbShown < 0, pick('bias', 'DC Bias Source Vb')) : null}
                ${isDual ? html`
                  <line x1="385" y1="50" x2="385" y2="165" stroke=${wireColor} strokeWidth="2" />
                  ${DiodeV(385, 92, true, 'D2', simResult.diodeSummary?.instD2, pick('diode', 'Antiparallel Diode D2'))}
                  ${params.vBias && circuitId !== 'combination_diode_network' ? BatteryV(385, 144, `Vb2=-${Math.abs(vbShown)}V`, true, pick('bias', 'Negative Bias Source')) : null}
                ` : null}
              `}
          <circle cx="430" cy="50" r="4" fill="#10b981" />
          <text x="438" y="54" fill="#10b981" fontSize="11" fontWeight="bold">Vout</text>
          ${Ground(200, 165)}
        </g>
      `;
    }

    if (circuitId.includes('clamper')) {
      const isNeg = circuitId.includes('neg');
      const dActive = simResult.diodeSummary?.instD1;
      return html`
        <g>
          <path d="M 70 85 L 70 50 L 166 50 M 202 50 L 430 50 M 70 125 L 70 165 L 430 165" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          <line x1="285" y1="50" x2="285" y2="165" stroke=${wireColor} strokeWidth="2" />
          <line x1="380" y1="50" x2="380" y2="84" stroke=${wireColor} strokeWidth="2" />
          <line x1="380" y1="132" x2="380" y2="165" stroke=${wireColor} strokeWidth="2" />
          ${SourceCircle(70, 105, `Vin (${params.vPeak || 8}Vp)`, true, pick('source', 'AC Input Waveform'))}
          ${CapacitorH(184, 50, `C ${params.capUf || 10}µF`, true, pick('capacitor', 'DC-Restoring Capacitor C', `Vc ≈ ${(simResult.diodeSummary?.vcSteady || 0).toFixed(2)} V`))}
          ${DiodeV(285, 94, !isNeg, 'D1', dActive, pick('diode', 'Clamping Diode D1'))}
          ${params.vBias ? BatteryV(285, 144, `Vb=${params.vBias}V`, Number(params.vBias) < 0, pick('bias', 'Clamper Bias Battery Vb')) : null}
          ${ResistorV(380, 108, `R ${formatSI(params.rLoad || 10000, 'Ω')}`, pick('resistor', 'Bleeder Resistor R'))}
          <circle cx="430" cy="50" r="4" fill="#10b981" />
          <text x="438" y="54" fill="#10b981" fontSize="11" fontWeight="bold">Vout</text>
          ${Ground(200, 165)}
        </g>
      `;
    }

    if (circuitId === 'analog_multiplier') {
      const m = params.mode || 'dc_quadrant';
      const vOutShown = simResult.metrics?.['AD633 Practical Vout'] || simResult.metrics?.['Simulated Vout'] || simResult.metrics?.['Ideal Vout = (Vx·Vy)/K'] || '';
      return html`
        <g>
          <path d="M 65 74 L 175 74 M 65 130 L 175 130 M 315 102 L 435 102" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          <line x1="215" y1="30" x2="215" y2="55" stroke="#f59e0b" strokeWidth="2" />
          <line x1="280" y1="30" x2="280" y2="55" stroke="#64748b" strokeWidth="1.6" />
          <line x1="215" y1="150" x2="215" y2="174" stroke="#94a3b8" strokeWidth="2" />
          <line x1="280" y1="150" x2="280" y2="174" stroke="#64748b" strokeWidth="1.6" />
          <rect x="175" y="55" width="140" height="95" rx="10" fill="rgba(139,92,246,0.16)" stroke="#a78bfa" strokeWidth="2.4" className="circuit-node-interactive" onClick=${pick('opamp', 'AD633 Analog Multiplier IC')} />
          <text x="245" y="88" textAnchor="middle" fill="#e2e8f0" fontSize="14" fontWeight="bold">×  AD633</text>
          <text x="245" y="108" textAnchor="middle" fill="#22d3ee" fontSize="11">Vout = (Vx · Vy) / ${params.kScale || 10}</text>
          <text x="245" y="128" textAnchor="middle" fill="#94a3b8" fontSize="9">${m === 'squarer' ? 'Squarer (Vy=Vx)' : m === 'am_mod' ? 'Balanced AM Mod' : '4-Quadrant DC'}</text>
          <text x="58" y="66" fill="#22d3ee" fontSize="10" fontWeight="bold">Pin 1 (X1): ${params.vx ?? 4} V</text>
          <text x="58" y="122" fill="#f59e0b" fontSize="10" fontWeight="bold">Pin 3 (Y1): ${m === 'squarer' ? params.vx : (params.vy ?? -2.5)} V</text>
          <text x="215" y="23" textAnchor="middle" fill="#f59e0b" fontSize="9">Pin 8: +${params.vSupply || 15}V</text>
          <text x="290" y="23" textAnchor="middle" fill="#94a3b8" fontSize="9">Pin 6 (Z=0V)</text>
          <text x="210" y="186" textAnchor="middle" fill="#94a3b8" fontSize="9">Pin 5: −${params.vSupply || 15}V</text>
          <text x="295" y="186" textAnchor="middle" fill="#64748b" fontSize="9">Pins 2,4 (GND)</text>
          <circle cx="435" cy="102" r="4" fill="#10b981" />
          <text x="328" y="92" fill="#34d399" fontSize="10" fontWeight="bold">Pin 7 (W)=${vOutShown}</text>
        </g>
      `;
    }

    if (circuitId === 'full_wave_doubler') {
      return html`
        <g>
          <!-- Full-Wave Doubler: Dual peak rectifiers into series C1 + C2, AC return at C1/C2 midpoint -->
          <path d="M 60 85 L 60 48 L 285 48 L 440 48 M 60 125 L 60 110 L 285 110 M 285 168 L 440 168" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          <path d="M 150 48 L 150 168 L 285 168" fill="none" stroke=${wireColor} strokeWidth="2" />
          <line x1="285" y1="48" x2="285" y2="168" stroke=${wireColor} strokeWidth="2" />
          <circle cx="285" cy="110" r="3.5" fill="#22d3ee" />
          ${SourceCircle(60, 105, `${params.vRms || 9}Vrms AC`, true, pick('source', 'AC Input Secondary'))}
          ${DiodeH(210, 48, false, 'D1 (+Vp)', true, pick('diode', 'Positive Peak Diode D1'))}
          ${DiodeH(210, 168, true, 'D2 (−Vp)', true, pick('diode', 'Negative Peak Diode D2'))}
          ${CapacitorV(285, 78, 'C1', true, pick('capacitor', 'Upper Output Cap C1 (+Vp)'))}
          ${CapacitorV(285, 140, 'C2', true, pick('capacitor', 'Lower Output Cap C2 (+Vp)'))}
          <line x1="400" y1="48" x2="400" y2="84" stroke=${wireColor} strokeWidth="2" />
          <line x1="400" y1="132" x2="400" y2="168" stroke=${wireColor} strokeWidth="2" />
          ${ResistorV(400, 108, `RL ${formatSI(params.rLoad || 5000, 'Ω')}`, pick('load', 'Load Resistance RL'))}
          <text x="444" y="54" fill="#10b981" fontSize="11" fontWeight="bold">+2Vp</text>
          ${Ground(335, 168)}
        </g>
      `;
    }

    if (circuitId === 'voltage_tripler') {
      return html`
        <g>
          <!-- 3x Split Tripler: +2Vp upper Greinacher doubler + -Vp negative rectifier from AC HOT (x=96,y=50) = 3Vp across RL -->
          <path d="M 55 85 L 55 50 L 442 50 M 55 125 L 55 112 L 315 112 M 96 164 L 442 164" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          <path d="M 96 50 L 96 164" fill="none" stroke=${wireColor} strokeWidth="2" />
          <circle cx="96" cy="50" r="3" fill="#22d3ee" />
          <circle cx="215" cy="112" r="3" fill="#22d3ee" />
          <line x1="215" y1="50" x2="215" y2="112" stroke=${wireColor} strokeWidth="2" />
          <line x1="315" y1="50" x2="315" y2="164" stroke=${wireColor} strokeWidth="2" />
          <line x1="405" y1="50" x2="405" y2="164" stroke=${wireColor} strokeWidth="2" />
          ${SourceCircle(55, 105, `${params.vRms || 9}Vrms`, true, pick('source', 'AC Input Source'))}
          ${CapacitorH(154, 50, 'C1 (Vp)', true, pick('capacitor', 'Pump Cap C1 (+Right, Vp)'), true)}
          ${DiodeV(215, 82, true, 'D1', true, pick('diode', 'Clamp Diode D1'))}
          ${DiodeH(265, 50, false, 'D2', true, pick('diode', 'Positive Doubler D2'))}
          ${CapacitorV(315, 82, 'C2 (+2Vp)', true, pick('capacitor', 'Upper Output Cap C2 (2Vp)'))}
          ${DiodeH(170, 164, true, 'D3 (−Vp)', true, pick('diode', 'Negative Rectifier D3 (from AC Hot)'))}
          ${CapacitorV(315, 138, 'C3 (−Vp)', true, pick('capacitor', 'Lower Output Cap C3 (+Top/GND, Vp)'))}
          ${ResistorV(405, 108, `RL ${formatSI(params.rLoad || 10000, 'Ω')}`, pick('load', 'Load Resistance RL (+2Vp to -Vp)'))}
          <text x="446" y="54" fill="#10b981" fontSize="10" fontWeight="bold">+2Vp</text>
          <text x="446" y="110" fill="#34d399" fontSize="11" fontWeight="bold">Vout=3Vp</text>
          <text x="446" y="166" fill="#f59e0b" fontSize="10" fontWeight="bold">−Vp</text>
          ${Ground(250, 112)}
        </g>
      `;
    }

    if (circuitId === 'voltage_quadrupler' || circuitId === 'cockcroft_walton') {
      const stages = circuitId === 'voltage_quadrupler' ? 2 : Math.max(1, Math.min(4, Number(params.stages) || 3));
      const mult = 2 * stages;
      const step = stages === 4 ? 78 : stages === 3 ? 90 : 102;
      const x0 = stages === 4 ? 98 : 110;
      const stageXs = Array.from({ length: stages }, (_, s) => x0 + s * step);
      const railEnd = x0 + (stages - 1) * step + Math.round(step * 0.9);
      const rlX = Math.min(468, railEnd + 18);
      return html`
        <g>
          <!-- Dynamic N-Stage Cockcroft-Walton Ladder (N=1..4 -> 2x..8x Vp) -->
          <path d="M 44 92 L 44 52 L ${railEnd - 10} 52" fill="none" stroke=${wireColor} strokeWidth="2" className=${flowCls} />
          <path d="M 44 132 L 44 172 L ${rlX} 172 L ${rlX} 114" fill="none" stroke=${wireColor} strokeWidth="2" className=${flowCls} />
          <path d="M ${stageXs[0] + 16} 172 L ${stageXs[0] + 16} 114 L ${rlX} 114" fill="none" stroke="#10b981" strokeWidth="2" className=${flowCls} />
          ${SourceCircle(44, 112, `${params.vRms || 9}Vrms`, true, pick('source', 'AC Input Source'))}
          ${stageXs.map((sx, idx) => {
            const xLeft = sx + 16;
            const xRight = sx + Math.round(step * 0.62);
            return html`
              <g key=${idx}>
                <line x1=${xLeft} y1="52" x2=${xLeft} y2="114" stroke=${wireColor} strokeWidth="1.9" />
                <line x1=${xRight} y1="52" x2=${xRight} y2="114" stroke=${wireColor} strokeWidth="1.9" />
                ${CapacitorH(sx - 8, 52, `C${2 * idx + 1}`, true, pick('capacitor', `Stage ${idx + 1} Pump Cap C${2 * idx + 1}`), true)}
                ${DiodeV(xLeft, 83, true, `D${2 * idx + 1}`, true, pick('diode', `Stage ${idx + 1} Clamp D${2 * idx + 1}`))}
                ${CapacitorH(Math.round((xLeft + xRight) / 2), 114, `C${2 * idx + 2}`, true, pick('capacitor', `Stage ${idx + 1} DC Cap C${2 * idx + 2}`), true)}
                ${DiodeV(xRight, 83, false, `D${2 * idx + 2}`, true, pick('diode', `Stage ${idx + 1} Rect D${2 * idx + 2}`))}
              </g>
            `;
          })}
          ${ResistorV(rlX, 143, `RL ${formatSI(params.rLoad || 10000, 'Ω')}`, pick('load', 'Load RL'))}
          <circle cx=${rlX} cy="114" r="3.5" fill="#10b981" />
          <text x=${rlX + 6} y="108" fill="#10b981" fontSize="11" fontWeight="bold">+${mult}Vp</text>
          <text x="260" y="24" textAnchor="middle" fill="#c4b5fd" fontSize="10">${stages}-Stage Cockcroft-Walton (${mult}× Vp Ladder)</text>
          ${Ground(stageXs[0] + 16, 172)}
        </g>
      `;
    }

    if (circuitId.includes('doubler')) {
      return html`
        <g>
          <path d="M 60 85 L 60 55 L 440 55 M 60 125 L 60 165 L 440 165" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          <line x1="200" y1="55" x2="200" y2="165" stroke=${wireColor} strokeWidth="1.8" />
          <line x1="315" y1="55" x2="315" y2="165" stroke=${wireColor} strokeWidth="1.8" />
          <line x1="400" y1="55" x2="400" y2="165" stroke=${wireColor} strokeWidth="1.8" />
          ${SourceCircle(60, 105, `${params.vRms || 9}Vrms`, true, pick('source', 'Low-Voltage AC Secondary'))}
          ${CapacitorH(136, 55, 'C1 (+Vp)', true, pick('capacitor', 'Pump Capacitor C1 (+Right, Vp)'), true)}
          ${DiodeV(200, 110, true, 'D1', true, pick('diode', 'Clamp Diode D1'))}
          ${DiodeH(255, 55, false, 'D2', true, pick('diode', 'Rectifier Diode D2'))}
          ${CapacitorV(315, 110, 'C2 (2Vp)', true, pick('capacitor', 'Output Storage Capacitor C2'))}
          ${ResistorV(400, 110, `RL ${formatSI(params.rLoad || 5000, 'Ω')}`, pick('load', 'Load Resistance RL'))}
          <text x="444" y="60" fill="#10b981" fontSize="11" fontWeight="bold">+2Vp</text>
          ${Ground(200, 165)}
        </g>
      `;
    }

    if (circuitId.includes('rectifier')) {
      const isBridge = circuitId === 'bridge_rectifier';
      const isCenterTap = circuitId === 'full_wave_rectifier';
      return html`
        <g>
          ${!isCenterTap ? SourceCircle(65, 105, `${params.vPeak || 12}Vp AC`, true, pick('source', 'AC Secondary')) : null}
          ${isBridge
            ? html`
                <!-- 4-Diode Diamond Bridge Topology with Explicit Oriented Diodes -->
                <path d="M 65 85 L 65 56 L 200 56 M 65 125 L 65 158 L 200 158" fill="none" stroke=${wireColor} strokeWidth="2" className=${flowCls} />
                <polygon points="200,56 260,107 200,158 140,107" fill="rgba(139,92,246,0.06)" stroke="#a78bfa" strokeWidth="1.8" className="circuit-node-interactive" onClick=${pick('diode', '4-Diode Bridge (D1–D4)')} />
                <!-- D1: Top(200,56) -> Right(+Vdc 260,107) -->
                <g transform="translate(230,81.5) rotate(40)">
                  <polygon points="-7,-6 -7,6 7,0" fill="rgba(16,185,129,0.3)" stroke="#10b981" strokeWidth="1.8" />
                  <line x1="7" y1="-7" x2="7" y2="7" stroke="#10b981" strokeWidth="2.2" />
                </g>
                <!-- D2: Left(GND 140,107) -> Bottom(200,158) -->
                <g transform="translate(170,132.5) rotate(40)">
                  <polygon points="-7,-6 -7,6 7,0" fill="rgba(16,185,129,0.3)" stroke="#10b981" strokeWidth="1.8" />
                  <line x1="7" y1="-7" x2="7" y2="7" stroke="#10b981" strokeWidth="2.2" />
                </g>
                <!-- D3: Bottom(200,158) -> Right(+Vdc 260,107) -->
                <g transform="translate(230,132.5) rotate(-40)">
                  <polygon points="-7,-6 -7,6 7,0" fill="rgba(139,92,246,0.22)" stroke="#c4b5fd" strokeWidth="1.8" />
                  <line x1="7" y1="-7" x2="7" y2="7" stroke="#c4b5fd" strokeWidth="2.2" />
                </g>
                <!-- D4: Left(GND 140,107) -> Top(200,56) -->
                <g transform="translate(170,81.5) rotate(-40)">
                  <polygon points="-7,-6 -7,6 7,0" fill="rgba(139,92,246,0.22)" stroke="#c4b5fd" strokeWidth="1.8" />
                  <line x1="7" y1="-7" x2="7" y2="7" stroke="#c4b5fd" strokeWidth="2.2" />
                </g>
                <text x="148" y="72" fill="#c4b5fd" fontSize="8">D4</text>
                <text x="242" y="72" fill="#10b981" fontSize="8">D1</text>
                <text x="148" y="148" fill="#10b981" fontSize="8">D2</text>
                <text x="242" y="148" fill="#c4b5fd" fontSize="8">D3</text>
                <circle cx="200" cy="56" r="3.5" fill="#22d3ee" />
                <circle cx="200" cy="158" r="3.5" fill="#22d3ee" />
                <path d="M 260 107 L 435 107 M 140 107 L 140 175 L 435 175" fill="none" stroke="#10b981" strokeWidth="2.2" className=${flowCls} />
                ${(params.capUf || 0) > 0 ? html`
                  <line x1="322" y1="107" x2="322" y2="124" stroke="#38bdf8" strokeWidth="2" />
                  <line x1="322" y1="158" x2="322" y2="175" stroke="#38bdf8" strokeWidth="2" />
                  ${CapacitorV(322, 141, `${params.capUf}µF`, true, pick('capacitor', 'Filter Capacitor'))}
                ` : null}
                <line x1="400" y1="107" x2="400" y2="117" stroke="#f59e0b" strokeWidth="2" />
                <line x1="400" y1="164" x2="400" y2="175" stroke="#f59e0b" strokeWidth="2" />
                ${ResistorV(400, 141, `RL ${formatSI(params.rLoad || 1000, 'Ω')}`, pick('load', 'DC Load Resistor'))}
                <text x="442" y="111" fill="#10b981" fontSize="11" fontWeight="bold">+Vdc</text>
                ${Ground(230, 175)}
              `
            : isCenterTap
              ? html`
                  <!-- Center-Tapped Transformer Secondary + Dual Rectifier Diodes (D1 Top, D2 Bottom, CT -> GND) -->
                  <g className="circuit-node-interactive" onClick=${pick('source', `Center-Tapped Secondary (${params.vPeak || 12}Vp–0–${params.vPeak || 12}Vp)`)}>
                    <path d="M 40 48 L 40 154 M 50 48 L 50 154" stroke="#64748b" strokeWidth="2" />
                    <path d="M 60 48 C 72 52, 72 64, 60 66 C 72 68, 72 80, 60 82 C 72 84, 72 96, 60 99" fill="none" stroke="#22d3ee" strokeWidth="2.2" />
                    <path d="M 60 101 C 72 104, 72 116, 60 118 C 72 120, 72 132, 60 134 C 72 136, 72 148, 60 152" fill="none" stroke="#22d3ee" strokeWidth="2.2" />
                    <text x="64" y="34" textAnchor="middle" fill="#22d3ee" fontSize="9" fontWeight="bold">${params.vPeak || 12}Vp–0–${params.vPeak || 12}Vp</text>
                  </g>
                  <path d="M 60 48 L 430 48 M 60 100 L 105 100 L 105 170 L 430 170 M 60 152 L 228 152 L 228 48" fill="none" stroke=${wireColor} strokeWidth="2.1" className=${flowCls} />
                  <circle cx="60" cy="100" r="3" fill="#22d3ee" />
                  <circle cx="228" cy="48" r="3.5" fill="#10b981" />
                  <text x="112" y="96" fill="#94a3b8" fontSize="8">Center-Tap (0V)</text>
                  ${DiodeH(168, 48, false, 'D1', true, pick('diode', 'Upper Half Diode D1'))}
                  ${DiodeH(168, 152, false, 'D2', true, pick('diode', 'Lower Half Diode D2'))}
                  ${(params.capUf || 0) > 0 ? html`
                    <line x1="300" y1="48" x2="300" y2="90" stroke=${wireColor} strokeWidth="2" />
                    <line x1="300" y1="126" x2="300" y2="170" stroke=${wireColor} strokeWidth="2" />
                    ${CapacitorV(300, 108, `${params.capUf}µF`, true, pick('capacitor', 'Filter Capacitor'))}
                  ` : null}
                  <line x1="385" y1="48" x2="385" y2="84" stroke=${wireColor} strokeWidth="2" />
                  <line x1="385" y1="132" x2="385" y2="170" stroke=${wireColor} strokeWidth="2" />
                  ${ResistorV(385, 108, `RL ${formatSI(params.rLoad || 1000, 'Ω')}`, pick('load', 'DC Load Resistor'))}
                  <text x="436" y="52" fill="#10b981" fontSize="11" fontWeight="bold">+Vdc</text>
                  ${Ground(245, 170)}
                `
              : html`
                  <path d="M 65 85 L 65 50 L 430 50 M 65 125 L 65 165 L 430 165" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
                  ${CurrentArrow(120, 50, 'right')}
                  ${DiodeH(185, 50, false, 'D1 (1N4007)', true, pick('diode', 'Half-Wave Rectifier Diode D1'))}
                  ${(params.capUf || 0) > 0 ? html`
                    <line x1="295" y1="50" x2="295" y2="92" stroke=${wireColor} strokeWidth="2" />
                    <line x1="295" y1="128" x2="295" y2="165" stroke=${wireColor} strokeWidth="2" />
                    ${CapacitorV(295, 110, `${params.capUf}µF`, true, pick('capacitor', 'Electrolytic Filter Capacitor'))}
                  ` : null}
                  <line x1="385" y1="50" x2="385" y2="84" stroke=${wireColor} strokeWidth="2" />
                  <line x1="385" y1="132" x2="385" y2="165" stroke=${wireColor} strokeWidth="2" />
                  ${ResistorV(385, 108, `RL ${formatSI(params.rLoad || 1000, 'Ω')}`, pick('load', 'DC Load Resistor'))}
                  <text x="438" y="54" fill="#10b981" fontSize="11" fontWeight="bold">+Vdc</text>
                  ${Ground(200, 165)}
                `}
        </g>
      `;
    }

    if (circuitId === 'oscillator_wien') {
      return html`
        <g>
          <!-- Wien Bridge Oscillator: Neg feedback (IN- -> Rf -> Vout & IN- -> R1 -> GND) + Pos Wien RC bridge on IN+ -->
          <path d="M 165 80 L 112 80 L 112 34 L 348 34 L 348 100 M 245 100 L 442 100" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          <line x1="112" y1="80" x2="112" y2="176" stroke=${wireColor} strokeWidth="2" />
          <path d="M 382 100 L 382 152 L 245 152 L 245 120 L 165 120 M 218 120 L 218 176" fill="none" stroke="#38bdf8" strokeWidth="2" />
          <line x1="165" y1="120" x2="165" y2="176" stroke="#38bdf8" strokeWidth="2" />
          <line x1="165" y1="176" x2="218" y2="176" stroke="#38bdf8" strokeWidth="2" />
          <polygon points="165,60 165,140 245,100" fill="rgba(6,182,212,0.14)" stroke="#22d3ee" strokeWidth="2.4" className="circuit-node-interactive" onClick=${pick('opamp', 'Op-Amp Wien Bridge Oscillator')} />
          <text x="176" y="85" fill="#22d3ee" fontSize="12">−</text>
          <text x="176" y="124" fill="#10b981" fontSize="12">+</text>
          ${ResistorH(235, 34, `Rf=${(params.rfRatio || 2.05).toFixed(2)}·R1`, pick('resistor', 'Gain Feedback Resistor Rf'))}
          ${ResistorV(112, 128, `R1`, pick('resistor', 'Inverting Gain Resistor R1 → GND'))}
          ${ResistorH(348, 152, `R`, pick('resistor', 'Wien Series R'))}
          ${CapacitorH(285, 152, `C`, false, pick('capacitor', 'Wien Series C'))}
          ${ResistorV(165, 146, `R`, pick('resistor', 'Wien Shunt R'))}
          ${CapacitorV(218, 146, `C`, false, pick('capacitor', 'Wien Shunt C'))}
          <circle cx="442" cy="100" r="4" fill="#10b981" />
          <text x="448" y="104" fill="#10b981" fontSize="11" fontWeight="bold">Vout</text>
          ${Ground(112, 176)}
          ${Ground(192, 176)}
        </g>
      `;
    }

    if (circuitId === 'op_amp') {
      const topo = params.topology || 'inverting';
      const isNonInvOnly = topo === 'non_inverting';
      const isNonInv = isNonInvOnly || topo === 'follower' || topo === 'comparator';
      const isDiff = topo === 'differential';
      const isSum = topo === 'summing';
      const isInt = topo === 'integrator';
      const isDeriv = topo === 'differentiator';
      return html`
        <g>
          ${isNonInvOnly
            ? html`
                <!-- Non-Inverting Op-Amp: IN- -> R1 -> GND on left (x=60), IN- -> Rf -> OUT on top (y=42), Vin -> IN+ (x=104..155, y=125) without wire crossings -->
                <path d="M 104 125 L 155 125 M 155 85 L 60 85 L 60 165 M 120 85 L 120 42 L 325 42 L 325 105 M 235 105 L 430 105" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
                <circle cx="104" cy="125" r="3.2" fill="#22d3ee" />
              `
            : isNonInv
              ? html`
                  <path d="M 65 125 L 155 125 M 155 85 L 120 85 L 120 42 L 325 42 L 325 105 M 235 105 L 430 105" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
                `
              : isDiff
                ? html`
                    <path d="M 65 85 L 155 85 M 65 125 L 155 125 M 140 85 L 140 42 L 325 42 L 325 105 M 235 105 L 430 105" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
                    <line x1="138" y1="125" x2="138" y2="178" stroke=${wireColor} strokeWidth="2" />
                  `
                : isSum
                  ? html`
                      <path d="M 55 72 L 138 72 L 138 85 L 155 85 M 55 104 L 138 104 L 138 85 M 155 125 L 125 125 L 125 165 M 235 105 L 430 105" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
                      <path d="M 140 85 L 140 42 L 325 42 L 325 105" fill="none" stroke="#8b5cf6" strokeWidth="2" />
                    `
                  : html`
                      <path d="M 65 85 L 155 85 M 155 125 L 125 125 L 125 165 M 235 105 L 430 105" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
                      <path d="M 140 85 L 140 42 L 325 42 L 325 105" fill="none" stroke="#8b5cf6" strokeWidth="2" />
                    `}
          <polygon points="155,65 155,145 235,105" fill="rgba(6,182,212,0.14)" stroke="#22d3ee" strokeWidth="2.4" className="circuit-node-interactive" onClick=${pick('opamp', 'LM741 / LM358 Op-Amp')} />
          <text x="166" y="90" fill="#22d3ee" fontSize="12">−</text>
          <text x="166" y="128" fill="#10b981" fontSize="12">+</text>
          <text x="195" y="62" fill="#f59e0b" fontSize="8">Pin 7 (+Vs)</text>
          <text x="195" y="150" fill="#94a3b8" fontSize="8">Pin 4 (−Vs)</text>
          ${topo === 'comparator'
            ? html`<text x="42" y="129" fill="#22d3ee" fontSize="10" fontWeight="bold">Vin</text><text x="86" y="88" fill="#94a3b8" fontSize="9">0V Ref</text>`
            : topo === 'follower'
              ? html`<text x="40" y="129" fill="#22d3ee" fontSize="10" fontWeight="bold">Vin</text>`
              : isNonInvOnly
                ? html`
                    <text x="82" y="129" fill="#22d3ee" fontSize="10" fontWeight="bold">Vin</text>
                    ${ResistorV(60, 125, `R1 ${formatSI(params.r1 || 10000, 'Ω')}`, pick('resistor', 'Inverting Gain Resistor R1 → GND'))}
                    ${ResistorH(230, 42, `Rf ${formatSI(params.rf || 47000, 'Ω')}`, pick('resistor', 'Feedback Rf'))}
                  `
                : isSum
                  ? html`
                      <text x="20" y="76" fill="#22d3ee" fontSize="10">Vin</text>
                      <text x="20" y="108" fill="#f59e0b" fontSize="10">V2</text>
                      ${ResistorH(95, 72, `R1 ${formatSI(params.r1 || 10000, 'Ω')}`, pick('resistor', 'Input R1'))}
                      ${ResistorH(95, 104, `R2 ${formatSI(params.r1 || 10000, 'Ω')}`, pick('resistor', 'Input R2'))}
                      ${ResistorH(230, 42, `Rf ${formatSI(params.rf || 47000, 'Ω')}`, pick('resistor', 'Feedback Rf'))}
                    `
                  : isDiff
                    ? html`
                        <text x="24" y="88" fill="#22d3ee" fontSize="10">Vin</text>
                        <text x="24" y="128" fill="#f59e0b" fontSize="10">V2</text>
                        ${ResistorH(98, 85, `R1`, pick('resistor', 'R1 (IN−)'))}
                        ${ResistorH(98, 125, `R1`, pick('resistor', 'R1 (IN+)'))}
                        ${ResistorH(230, 42, `Rf ${formatSI(params.rf || 47000, 'Ω')}`, pick('resistor', 'Feedback Rf'))}
                        ${ResistorV(138, 152, `Rg=Rf`, pick('resistor', 'GND Reference Rf'))}
                      `
                    : isInt
                      ? html`
                          <text x="24" y="88" fill="#22d3ee" fontSize="10">Vin</text>
                          ${ResistorH(102, 85, `R1 ${formatSI(params.r1 || 10000, 'Ω')}`, pick('resistor', 'Input R1'))}
                          ${CapacitorH(230, 42, `Cf ${params.capNf || 100}nF`, false, pick('capacitor', 'Integrating Capacitor Cf'))}
                        `
                      : isDeriv
                        ? html`
                            <text x="24" y="88" fill="#22d3ee" fontSize="10">Vin</text>
                            ${CapacitorH(102, 85, `C ${params.capNf || 100}nF`, false, pick('capacitor', 'Differentiating Capacitor C'))}
                            ${ResistorH(230, 42, `Rf ${formatSI(params.rf || 47000, 'Ω')}`, pick('resistor', 'Feedback Rf'))}
                          `
                        : html`
                            <text x="24" y="88" fill="#22d3ee" fontSize="10">Vin</text>
                            ${ResistorH(105, 85, `R1 ${formatSI(params.r1 || 10000, 'Ω')}`, pick('resistor', 'Input R1'))}
                            ${ResistorH(230, 42, `Rf ${formatSI(params.rf || 47000, 'Ω')}`, pick('resistor', 'Feedback Rf'))}
                          `}
          <text x="436" y="109" fill="#10b981" fontSize="11" fontWeight="bold">Vout</text>
          ${Ground(isNonInvOnly ? 60 : isDiff ? 138 : 125, isDiff ? 178 : 165)}
        </g>
      `;
    }

    if (circuitId === 'timer_555') {
      return html`
        <g>
          <rect x="195" y="34" width="150" height="134" rx="8" fill="rgba(139,92,246,0.14)" stroke="#8b5cf6" strokeWidth="2.4" className="circuit-node-interactive" onClick=${pick('timer555', 'NE555 Timer IC (8-Pin DIP)')} />
          <text x="270" y="96" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="bold">NE555</text>
          <text x="202" y="52" fill="#f59e0b" fontSize="8">8 VCC • 4 RST</text>
          <text x="202" y="82" fill="#94a3b8" fontSize="9">7 DISCH</text>
          <text x="202" y="134" fill="#94a3b8" fontSize="9">2 TRIG / 6 THRES</text>
          <text x="202" y="158" fill="#94a3b8" fontSize="8">1 GND • 5 CTRL</text>
          <text x="302" y="102" fill="#10b981" fontSize="9">3 OUT</text>
          <path d="M 90 28 L 270 28 L 270 34 M 90 28 L 90 170 L 270 170 L 270 168 M 90 78 L 195 78 M 90 130 L 195 130 M 345 98 L 440 98" fill="none" stroke=${wireColor} strokeWidth="2" className=${flowCls} />
          <text x="90" y="20" textAnchor="middle" fill="#f59e0b" fontSize="10">+Vcc (${params.vcc || 9}V)</text>
          ${ResistorV(90, 54, `R1 ${formatSI(params.r1 || 4700, 'Ω')}`, pick('resistor', 'R1 (Pin 8 → Pin 7)'))}
          ${ResistorV(90, 104, `R2 ${formatSI(params.r2 || 10000, 'Ω')}`, pick('resistor', 'R2 (Pin 7 → Pin 6/2)'))}
          ${CapacitorV(90, 150, `C ${params.capUf || 10}µF`, true, pick('capacitor', 'Timing Capacitor C'))}
          <text x="446" y="102" fill="#10b981" fontSize="11" fontWeight="bold">OUT</text>
          ${Ground(90, 170)}
        </g>
      `;
    }

    if (circuitId.includes('transistor')) {
      const isPnp = circuitId === 'pnp_transistor';
      const isAmp = circuitId === 'transistor_amplifier';
      const hasRe = isAmp && (params.re || 0) > 0;
      const qy = 94;
      const vInTxt = isAmp ? `${params.vinMv || 20}mVp` : (circuitId === 'transistor_switch' ? `${params.vin ?? 5}V` : `${params.vbb ?? 2}V`);
      return html`
        <g>
          <path d="M 70 ${qy} L 222 ${qy} M 265 28 L 265 ${qy - 20} M 265 ${qy + 22} L 265 174" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          ${isAmp ? html`
            <path d="M 265 70 L 350 70" fill="none" stroke="#10b981" strokeWidth="2" />
            <circle cx="350" cy="70" r="3.5" fill="#10b981" />
            <text x="358" y="74" fill="#10b981" fontSize="10" fontWeight="bold">Vout (AC)</text>
            ${CapacitorH(96, qy, 'Cin', false, pick('capacitor', 'Input Coupling Cap Cin'))}
          ` : null}
          <circle cx="70" cy=${qy} r="3.5" fill="#22d3ee" />
          <text x="64" y=${qy - 10} textAnchor="end" fill="#22d3ee" fontSize="10" fontWeight="bold">${isAmp ? 'Vin' : 'Vbb'}</text>
          <text x="64" y=${qy + 14} textAnchor="end" fill="#94a3b8" fontSize="9">${vInTxt}</text>
          <circle cx="255" cy=${qy} r="25" fill="rgba(6,182,212,0.08)" stroke="#22d3ee" strokeWidth="2" className="circuit-node-interactive" onClick=${pick('transistor', `${isPnp ? 'PNP' : 'NPN'} BJT Q1 (B, C, E)`)} />
          <line x1="246" y1=${qy - 14} x2="246" y2=${qy + 14} stroke="#22d3ee" strokeWidth="3" />
          <line x1="246" y1=${qy - 6} x2="265" y2=${qy - 20} stroke="#22d3ee" strokeWidth="2.2" />
          <line x1="246" y1=${qy + 6} x2="265" y2=${qy + 22} stroke="#22d3ee" strokeWidth="2.2" />
          ${isPnp
            ? html`<polygon points="249,${qy - 9} 257,${qy - 16} 254,${qy - 6}" fill="#22d3ee" />`
            : html`<polygon points="262,${qy + 19} 253,${qy + 16} 258,${qy + 9}" fill="#22d3ee" />`}
          <text x="218" y=${qy - 6} fill="#94a3b8" fontSize="9">B</text>
          <text x="272" y=${qy - 18} fill="#94a3b8" fontSize="9">${isPnp ? 'E (+Vee)' : 'C'}</text>
          <text x="272" y=${qy + 24} fill="#94a3b8" fontSize="9">${isPnp ? 'C' : 'E'}</text>
          ${ResistorH(165, qy, isAmp ? `Rb` : `Rb ${formatSI(params.rb || 10000, 'Ω')}`, pick('resistor', 'Base Resistor Rb'))}
          ${ResistorV(265, isPnp ? 145 : 51, `Rc ${formatSI(params.rc || 1000, 'Ω')}`, pick('resistor', 'Collector Resistor Rc'))}
          ${hasRe ? ResistorV(265, 145, `Re ${params.re}Ω`, pick('resistor', 'Emitter Degeneration Re')) : null}
          <text x="265" y="18" textAnchor="middle" fill="#f59e0b" fontSize="10">${isPnp ? `+Vee (${params.vcc || 12}V)` : `+Vcc (${params.vcc || 12}V)`}</text>
          <text x="318" y=${qy + 16} fill="#10b981" fontSize="10">${isAmp ? `Av = ${simResult.metrics?.['Voltage Gain (Av)'] || ''}` : `Ic = ${simResult.metrics?.['Collector Current (Ic)'] || 'Active'}`}</text>
          ${Ground(265, 174)}
        </g>
      `;
    }

    if (circuitId === 'rlc_filter') {
      const fType = params.filterType || 'bandpass';
      return html`
        <g>
          <path d="M 65 85 L 65 48 L 435 48 M 65 125 L 65 168 L 435 168" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          <line x1="340" y1="48" x2="340" y2="168" stroke=${wireColor} strokeWidth="2" />
          ${SourceCircle(65, 105, `${params.vPeak || 5}Vp AC`, true, pick('source', 'AC Sweep Source'))}
          ${fType === 'bandpass'
            ? html`
                ${InductorH(160, 48, `L ${params.indMh || 25}mH`, pick('inductor', 'Series Inductor L'))}
                ${CapacitorH(255, 48, `C ${params.capNf || 1000}nF`, false, pick('capacitor', 'Series Capacitor C'))}
                ${ResistorV(340, 108, `R ${params.r1 || 100}Ω`, pick('resistor', 'Output Load R'))}
              `
            : fType === 'bandstop'
              ? html`
                  ${ResistorH(190, 48, `R ${params.r1 || 100}Ω`, pick('resistor', 'Series Resistor R'))}
                  ${InductorV(340, 78, `L ${params.indMh || 25}mH`, pick('inductor', 'Shunt Notch Inductor L'))}
                  ${CapacitorV(340, 138, `C ${params.capNf || 1000}nF`, false, pick('capacitor', 'Shunt Notch Capacitor C'))}
                `
              : html`
                  ${ResistorH(165, 48, `R ${params.r1 || 100}Ω`, pick('resistor', 'Series Resistor R'))}
                  ${InductorH(260, 48, `L ${params.indMh || 25}mH`, pick('inductor', 'Series L'))}
                  ${CapacitorV(340, 108, `C ${params.capNf || 1000}nF`, false, pick('capacitor', 'Shunt C'))}
                `}
          <circle cx="435" cy="48" r="4" fill="#10b981" />
          <text x="442" y="52" fill="#10b981" fontSize="11" fontWeight="bold">Vout</text>
          ${Ground(200, 168)}
        </g>
      `;
    }

    if (circuitId === 'mosfet_switch') {
      return html`
        <g>
          <path d="M 70 112 L 222 112 M 268 38 L 268 92 M 268 134 L 268 170" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          <circle cx="255" cy="112" r="25" fill="rgba(6,182,212,0.08)" stroke="#22d3ee" strokeWidth="2" className="circuit-node-interactive" onClick=${pick('transistor', 'N-Ch Enhancement MOSFET (G, D, S)')} />
          <!-- Insulated Gate + 3 broken channel bars -->
          <line x1="242" y1="98" x2="242" y2="126" stroke="#22d3ee" strokeWidth="2.4" />
          <line x1="250" y1="96" x2="250" y2="104" stroke="#10b981" strokeWidth="2.4" />
          <line x1="250" y1="108" x2="250" y2="116" stroke="#10b981" strokeWidth="2.4" />
          <line x1="250" y1="120" x2="250" y2="128" stroke="#10b981" strokeWidth="2.4" />
          <path d="M 250 100 L 268 100 L 268 92 M 250 124 L 268 124 L 268 134 M 250 112 L 268 112 L 268 124" fill="none" stroke="#22d3ee" strokeWidth="1.8" />
          <text x="218" y="106" fill="#94a3b8" fontSize="9">G</text>
          <text x="275" y="92" fill="#94a3b8" fontSize="9">D</text>
          <text x="275" y="140" fill="#94a3b8" fontSize="9">S</text>
          <text x="115" y="104" fill="#22d3ee" fontSize="10" fontWeight="bold">Vgs = ${params.vgs ?? 5} V</text>
          ${ResistorV(268, 60, `Rd ${params.rd || 100}Ω`, pick('resistor', 'Drain Resistor Rd'))}
          <text x="268" y="25" textAnchor="middle" fill="#f59e0b" fontSize="10">+Vdd (${params.vdd || 12}V)</text>
          <text x="320" y="98" fill="#10b981" fontSize="10">Vds = ${simResult.metrics?.['Drain-Source (Vds)'] || ''}</text>
          ${Ground(268, 170)}
        </g>
      `;
    }

    if (circuitId === 'voltage_regulator_7805') {
      const is317 = params.icType === 'lm317';
      return html`
        <g>
          <path d="M 62 76 L 184 76 M 300 76 L 442 76 M 120 76 L 120 176 M 62 176 L 442 176 M 242 104 L 242 176 M 372 76 L 372 176 M 425 76 L 425 176" fill="none" stroke=${wireColor} strokeWidth="2.1" className=${flowCls} />
          <rect x="184" y="48" width="116" height="56" rx="6" fill="rgba(6,182,212,0.16)" stroke="#22d3ee" strokeWidth="2.3" className="circuit-node-interactive" onClick=${pick('opamp', is317 ? 'LM317 Adjustable Regulator' : 'LM7805 +5V Regulator')} />
          <text x="242" y="66" textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontWeight="bold">${is317 ? 'LM317' : 'LM7805'}</text>
          <text x="190" y="80" fill="#22d3ee" fontSize="8">1 IN</text>
          <text x="294" y="80" textAnchor="end" fill="#10b981" fontSize="8">${is317 ? '2 OUT' : '3 OUT'}</text>
          <text x="242" y="97" textAnchor="middle" fill="#94a3b8" fontSize="8">${is317 ? '1 ADJ' : '2 GND'}</text>
          <text x="62" y="66" fill="#22d3ee" fontSize="10" fontWeight="bold">Vin=${params.vIn || 10}V</text>
          ${CapacitorV(120, 126, 'Cin 0.33µF', false, pick('capacitor', 'Input Bypass Cap'))}
          ${is317 ? html`
            <path d="M 326 76 L 326 122 L 242 122" fill="none" stroke="#a78bfa" strokeWidth="1.8" />
            ${ResistorV(326, 98, `R1`, pick('resistor', 'LM317 R1 (240Ω)'))}
            ${ResistorV(242, 149, `R2`, pick('resistor', 'LM317 R2 (Adj)'))}
          ` : null}
          ${CapacitorV(372, 126, 'Cout', false, pick('capacitor', 'Output Filter Cap'))}
          ${ResistorV(425, 126, `RL ${params.rLoad || 50}Ω`, pick('load', 'Load RL'))}
          <circle cx="442" cy="76" r="4" fill="#10b981" />
          <text x="448" y="80" fill="#10b981" fontSize="10" fontWeight="bold">${simResult.metrics?.['Output Voltage (Vout)'] || '5.00 V'}</text>
          ${Ground(180, 176)}
        </g>
      `;
    }

    if (circuitId === 'am_fm_modulation' || circuitId === 'pwm_dac_adc') {
      const label = circuitId === 'am_fm_modulation'
        ? `${(params.modType || 'am').toUpperCase()} MODULATOR`
        : (params.mode === 'pwm' ? 'PWM GENERATOR' : `${params.bits || 4}-BIT ADC/DAC`);
      return html`
        <g>
          <path d="M 75 102 L 185 102 M 335 102 L 435 102 M 260 144 L 260 170" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          <rect x="185" y="62" width="150" height="82" rx="10" fill="rgba(6,182,212,0.14)" stroke="#22d3ee" strokeWidth="2.4" />
          <text x="260" y="98" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="bold">${label}</text>
          <text x="260" y="118" textAnchor="middle" fill="#34d399" fontSize="10">${simResult.standardPanel?.[1]?.value || 'Active'}</text>
          <text x="90" y="92" fill="#22d3ee" fontSize="10">${simResult.standardPanel?.[0]?.value || 'Vin'}</text>
          <circle cx="435" cy="102" r="4" fill="#10b981" />
          <text x="442" y="106" fill="#10b981" fontSize="11" fontWeight="bold">Vout</text>
          ${Ground(260, 170)}
        </g>
      `;
    }

    // Default Single Resistor / Current Divider / LED / Zener / PN Diode / Voltage Divider
    const isLed = circuitId === 'led_circuit';
    const isZener = circuitId === 'zener_diode';
    const isPn = circuitId === 'pn_diode';
    const isDivider = circuitId === 'voltage_divider';
    const isCurrDiv = circuitId === 'current_divider';

    if (isCurrDiv) {
      return html`
        <g>
          <path d="M 70 85 L 70 50 L 380 50 M 70 125 L 70 165 L 380 165" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          <line x1="250" y1="50" x2="250" y2="165" stroke=${wireColor} strokeWidth="2" />
          <line x1="380" y1="50" x2="380" y2="165" stroke=${wireColor} strokeWidth="2" />
          ${SourceCircle(70, 105, `${params.iSourceMa || 20}mA`, false, pick('source', 'Constant Current Source'))}
          ${ResistorV(250, 108, `R1 ${formatSI(params.r1 || 1000, 'Ω')}`, pick('r1', 'Branch R1'))}
          ${ResistorV(380, 108, `R2 ${formatSI(params.r2 || 2000, 'Ω')}`, pick('r2', 'Branch R2'))}
          ${Ground(200, 165)}
        </g>
      `;
    }

    if (isZener) {
      const regText = String(simResult.metrics?.['Regulator State'] || '');
      const regActive = regText.startsWith('REGULATING') || regText.startsWith('AC CLIPPER');
      const isAcZ = params.sourceMode === 'ac';
      const srcLabel = isAcZ
        ? `Vin ${params.vSource || 12}Vp AC`
        : (params.sourceMode !== 'dc' && (params.vRipple ?? 2) > 0
          ? `Vin ${params.vSource || 12}V±${((params.vRipple ?? 2) / 2).toFixed(1)}V`
          : `Vin ${params.vSource || 12}V DC`);
      return html`
        <g>
          <path d="M 70 85 L 70 50 L 445 50 M 70 125 L 70 165 L 420 165" fill="none" stroke=${wireColor} strokeWidth="2.2" className=${flowCls} />
          <line x1="305" y1="50" x2="305" y2="165" stroke=${wireColor} strokeWidth="2" />
          <line x1="420" y1="50" x2="420" y2="84" stroke=${wireColor} strokeWidth="2" />
          <line x1="420" y1="132" x2="420" y2="165" stroke=${wireColor} strokeWidth="2" />
          <circle cx="305" cy="50" r="3.5" fill="#10b981" />
          <circle cx="305" cy="165" r="3.5" fill="#64748b" />
          ${CurrentArrow(122, 50, 'right')}
          ${SourceCircle(70, 105, srcLabel, isAcZ, pick('source', 'Input Supply Vin'))}
          ${ResistorH(190, 50, `Rs ${formatSI(params.r1 || 220, 'Ω')}`, pick('r1', 'Series Limiting Resistor Rs'))}
          ${ZenerV(305, 108, true, `Vz ${params.vz || 5.1}V`, regActive, pick('zener', 'Zener Diode (1N4733A)'))}
          ${ResistorV(420, 108, `RL ${formatSI(params.rLoad || 1000, 'Ω')}`, pick('load', 'Parallel Load Resistor RL'))}
          <circle cx="445" cy="50" r="4" fill="#10b981" />
          <text x="442" y="38" textAnchor="end" fill="#10b981" fontSize="10" fontWeight="bold">Vout=${simResult.metrics?.['Output Voltage (Vout)'] || ''}</text>
          ${Ground(220, 165)}
        </g>
      `;
    }

    if (circuitId === 'wheatstone_bridge') {
      const wb = simResult.bridgeData || {};
      const powerOn = params.powerOn !== false;
      const angle = (wb.deflectionNorm || 0) * 38;
      const gColor = !powerOn ? '#64748b' : (wb.balanced ? '#10b981' : '#f59e0b');
      return html`
        <g>
          <!-- Bridge excitation rails from DC supply (65,105) to top node A (290,26) and bottom node C (290,178) -->
          <path d="M 65 85 L 65 26 L 290 26 M 65 125 L 65 178 L 290 178" fill="none" stroke=${wireColor} strokeWidth="2.1" className=${flowCls} />
          <!-- Four diamond bridge arms: A(290,26) -> B(185,102) -> C(290,178) -> D(395,102) -> A(290,26) -->
          <line x1="290" y1="26" x2="185" y2="102" stroke=${wireColor} strokeWidth="2.1" className=${flowCls} />
          <line x1="185" y1="102" x2="290" y2="178" stroke=${wireColor} strokeWidth="2.1" className=${flowCls} />
          <line x1="290" y1="26" x2="395" y2="102" stroke=${wireColor} strokeWidth="2.1" className=${flowCls} />
          <line x1="395" y1="102" x2="290" y2="178" stroke=${wireColor} strokeWidth="2.1" className=${flowCls} />
          <!-- Galvanometer bridge branch B(185,102) <-> D(395,102) -->
          <line x1="185" y1="102" x2="395" y2="102" stroke=${gColor} strokeWidth="2" />
          ${SourceCircle(65, 105, powerOn ? `Vs ${params.vSource || 10}V` : 'Vs OFF', false, pick('source', 'Bridge DC Supply'))}
          ${ResistorH(236, 62, `R1 ${formatSI(params.r1 || 1000, 'Ω')}`, pick('r1', 'Upper-Left Arm R1'))}
          ${ResistorH(236, 142, `R2 ${formatSI(params.r2 || 1000, 'Ω')}`, pick('r2', 'Lower-Left Arm R2'))}
          ${ResistorH(344, 62, `R3 ${formatSI(params.r3 || 1000, 'Ω')}`, pick('r3', 'Upper-Right Arm R3'))}
          ${ResistorH(344, 142, `R4 ${formatSI(params.r4 || 1000, 'Ω')}`, pick('r4', 'Lower-Right Unknown Arm R4'))}
          <!-- Junction dots -->
          <circle cx="290" cy="26" r="4" fill="#22d3ee" />
          <circle cx="185" cy="102" r="4" fill="#a78bfa" />
          <circle cx="395" cy="102" r="4" fill="#a78bfa" />
          <circle cx="290" cy="178" r="4" fill="#64748b" />
          <text x="300" y="22" fill="#22d3ee" fontSize="9" fontWeight="bold">A (+Vs)</text>
          <text x="166" y="96" textAnchor="end" fill="#c4b5fd" fontSize="9" fontWeight="bold">B (${(wb.vB || 0).toFixed(2)}V)</text>
          <text x="406" y="96" fill="#c4b5fd" fontSize="9" fontWeight="bold">D (${(wb.vD || 0).toFixed(2)}V)</text>
          <text x="300" y="192" fill="#94a3b8" fontSize="9">C (GND)</text>
          <!-- Galvanometer G with live rotating needle -->
          <g className="circuit-node-interactive" onClick=${pick('load', 'Center-Zero Galvanometer G')}>
            <circle cx="290" cy="102" r="22" fill="#050914" stroke=${gColor} strokeWidth="2.3" />
            <path d="M 275 95 A 16 16 0 0 1 305 95" fill="none" stroke="#475569" strokeWidth="1.2" />
            <line x1="290" y1="84" x2="290" y2="89" stroke="#10b981" strokeWidth="1.5" />
            <line x1="290" y1="112" x2="290" y2="88" stroke=${gColor} strokeWidth="2.2" strokeLinecap="round"
                  transform="rotate(${angle} 290 112)" />
            <circle cx="290" cy="112" r="2.5" fill=${gColor} />
            <text x="290" y="122" textAnchor="middle" fill=${gColor} fontSize="8" fontWeight="bold">G</text>
          </g>
          <text x="455" y="40" textAnchor="middle" fill=${gColor} fontSize="10" fontWeight="bold">${wb.status || 'BRIDGE'}</text>
          <text x="455" y="56" textAnchor="middle" fill="#e2e8f0" fontSize="9.5">Vout=${(wb.vOut || 0).toFixed(3)}V</text>
          <text x="455" y="71" textAnchor="middle" fill="#94a3b8" fontSize="9">Ig=${formatSI(wb.iGalv || 0, 'A')}</text>
          ${Ground(135, 178)}
        </g>
      `;
    }

    const powerOn = params.powerOn !== false;
    const swClosed = params.switchClosed !== false;
    const wireConnected = params.wireConnected !== false && params.faultMode !== 'open_wire';
    const isShort = params.faultMode === 'short_resistor' || params.faultMode === 'short_supply' || (isLed && Number(params.r1) === 0);
    const ledLit = Boolean(running && simResult.ok && (simResult.flowRate || 0) > 0 && (simResult.ledGlow || 0) > 0);
    const activeWireCol = isShort ? '#f43f5e' : (!wireConnected ? '#f59e0b' : wireColor);

    return html`
      <g>
        <!-- Top Loop with Switch -->
        <path d="M 75 85 L 75 50 L 116 50 M 152 50 L 380 50 L 380 ${isLed || isPn ? 94 : 84} M 380 ${isLed || isPn ? 122 : 132} L 380 165 L 280 165 M 235 165 L 75 165 L 75 125"
              fill="none" stroke=${activeWireCol} strokeWidth="2.3" className=${flowCls} />
        <!-- Breakable Return Wire Segment (clickable) -->
        <g className="circuit-node-interactive" onClick=${(e) => { e.stopPropagation(); if (onToggleParam) onToggleParam('wireConnected'); }}>
          <rect x="233" y="152" width="49" height="26" fill="transparent" />
          ${wireConnected
            ? html`<line x1="235" y1="165" x2="280" y2="165" stroke=${activeWireCol} strokeWidth="2.5" className=${flowCls} />`
            : html`
                <line x1="235" y1="165" x2="246" y2="156" stroke="#f43f5e" strokeWidth="2.4" strokeDasharray="3 2" />
                <circle cx="246" cy="156" r="2.5" fill="#f43f5e" />
                <circle cx="270" cy="165" r="2.5" fill="#f43f5e" />
                <text x="258" y="148" textAnchor="middle" fill="#fb7185" fontSize="8.5" fontWeight="bold">BROKEN WIRE</text>
              `}
        </g>
        ${params.faultMode === 'short_supply' && html`
          <g>
            <line x1="102" y1="50" x2="102" y2="165" stroke="#f43f5e" strokeWidth="3" strokeDasharray="5 3" />
            <text x="108" y="110" fill="#fb7185" fontSize="9" fontWeight="bold">SHORT!</text>
          </g>
        `}
        ${(running && (simResult.flowRate || 0) > 0) && CurrentArrow(170, 50, 'right')}
        ${SourceCircle(75, 105, powerOn ? `${params.vSource || 9}V ON` : 'PWR OFF', false, pick('source', 'DC Power Supply'))}
        ${SwitchH(134, 50, swClosed, onToggleParam ? () => onToggleParam('switchClosed') : null)}
        ${circuitId !== 'ohms_law'
          ? ResistorH(245, 50, (params.faultMode === 'short_resistor' || Number(params.r1) === 0) ? 'R SHORT (0Ω)' : `R1 ${formatSI(params.r1 || 1000, 'Ω')}`, pick('r1', 'Resistor R1'))
          : null}
        ${isLed
          ? LedV(380, 108, `${params.ledColor || 'Red'} LED`, ledLit, pick('led', 'Indicator LED (Click to inspect only)'), { glow: simResult.ledGlow, reversed: params.ledPolarity === 'reverse', color: params.ledColor })
          : isPn
            ? DiodeV(380, 108, params.polarity === 'reverse', 'D1', running && params.polarity !== 'reverse' && (simResult.flowRate || 0) > 0, pick('diode', 'PN Junction Diode'))
            : isDivider
              ? ResistorV(380, 108, `R2 ${formatSI(params.r2 || 2000, 'Ω')}`, pick('resistor', 'Divider R2'))
              : ResistorV(380, 108, `R1 ${formatSI(params.r1 || 1000, 'Ω')}`, pick('r1', 'Load Resistor R1'))}
        ${isDivider ? html`<circle cx="380" cy="50" r="3.5" fill="#10b981" /><text x="405" y="55" fill="#10b981" fontSize="10" fontWeight="bold">Vout=${simResult.metrics?.['Vout (Node 2)'] || ''}</text>` : null}
        ${Ground(200, 165)}
      </g>
    `;
  };

  return html`
    <div className="lab-panel p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono mb-2">
        <span style=${{ color: 'var(--text-secondary)' }}>Interactive SVG Schematic (Click any component • Drag to pan)</span>
        <div className="flex items-center gap-1.5">
          <button onClick=${() => setZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(1))))} className="lab-btn lab-btn-ghost px-2 py-0.5 text-xs" title="Zoom In">+</button>
          <button onClick=${() => setZoom((z) => Math.max(0.6, Number((z - 0.2).toFixed(1))))} className="lab-btn lab-btn-ghost px-2 py-0.5 text-xs" title="Zoom Out">−</button>
          <button onClick=${() => { setZoom(1); setPan({ x: 0, y: 0 }); }} className="lab-btn lab-btn-ghost px-2 py-0.5 text-xs">Reset View</button>
          <span className="lab-badge ${running ? 'badge-l1' : 'badge-warn'}">${running ? '● LIVE' : '❚❚ PAUSED'}</span>
        </div>
      </div>

      <svg
        viewBox="0 0 520 205"
        className="w-full h-auto svg-schematic rounded-lg cursor-grab active:cursor-grabbing"
        style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.14)' }}
        onMouseDown=${(e) => setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y })}
        onMouseMove=${(e) => { if (dragStart) setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y }); }}
        onMouseUp=${() => setDragStart(null)}
        onMouseLeave=${() => setDragStart(null)}
      >
        <g transform="translate(${pan.x}, ${pan.y}) scale(${zoom})">
          ${renderTopology()}
        </g>
      </svg>
    </div>
  `;
}
