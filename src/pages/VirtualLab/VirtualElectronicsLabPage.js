import { useState, useMemo, useRef, useEffect } from 'react';
import { html } from '../../utilities/reactHtml.js';
import {
  BREADBOARD_COLS,
  TOP_ROWS,
  BOT_ROWS,
  WORKSPACE_COMPONENT_CATALOG,
  getBreadboardBusId,
  solveWorkspaceCircuit
} from '../../engines/circuitEngine/workspaceSolver.js';
import { useAnimationLoop } from '../../hooks/useAnimationFrame.js';
import { formatSI } from '../../utilities/engineering.js';
import { loadPracticalProgress, recordPracticalVerification } from '../../utilities/practicalProgress.js';

const WIRE_COLORS = [
  { id: 'red', hex: '#ef4444', name: 'Red (+V)' },
  { id: 'black', hex: '#64748b', name: 'Black (GND)' },
  { id: 'cyan', hex: '#22d3ee', name: 'Cyan' },
  { id: 'amber', hex: '#f59e0b', name: 'Amber' },
  { id: 'green', hex: '#10b981', name: 'Green' },
  { id: 'violet', hex: '#a78bfa', name: 'Violet' }
];

// Breadboard SVG geometry constants
const BB_X = 110;
const BB_Y = 120;
const BB_W = 680;
const BB_H = 260;
const COL_SPACING = 20.5;
const COL_START_X = BB_X + 42;

function getHoleCoords(holeId) {
  if (!holeId || !holeId.startsWith('bb:')) return null;
  const [, row, colStr] = holeId.split(':');
  const col = Number(colStr);
  const x = COL_START_X + (col - 1) * COL_SPACING;
  const yMap = {
    top_pos: BB_Y + 22,
    top_neg: BB_Y + 40,
    a: BB_Y + 72,
    b: BB_Y + 89,
    c: BB_Y + 106,
    d: BB_Y + 123,
    e: BB_Y + 140,
    f: BB_Y + 178,
    g: BB_Y + 195,
    h: BB_Y + 212,
    i: BB_Y + 229,
    j: BB_Y + 246,
    bot_pos: BB_Y + 276,
    bot_neg: BB_Y + 294
  };
  const y = yMap[row];
  return y !== undefined ? { x, y } : null;
}

function getPinOffsets(type, rotation = 0) {
  const base = {
    dc_supply: { pos: { x: 48, y: -14 }, neg: { x: 48, y: 18 } },
    resistor: { p1: { x: -30, y: 0 }, p2: { x: 30, y: 0 } },
    led: { anode: { x: -12, y: 24 }, cathode: { x: 12, y: 24 } },
    switch: { p1: { x: -24, y: 0 }, p2: { x: 24, y: 0 } },
    push_button: { p1: { x: -22, y: 0 }, p2: { x: 22, y: 0 } },
    capacitor: { pos: { x: -12, y: 24 }, neg: { x: 12, y: 24 } },
    inductor: { p1: { x: -28, y: 0 }, p2: { x: 28, y: 0 } },
    diode: { anode: { x: -28, y: 0 }, cathode: { x: 28, y: 0 } },
    transistor: { B: { x: -16, y: 22 }, C: { x: 0, y: 22 }, E: { x: 16, y: 22 } },
    logic_gate: { A: { x: -34, y: -12 }, B: { x: -34, y: 12 }, Y: { x: 34, y: 0 }, VCC: { x: 0, y: -26 }, GND: { x: 0, y: 26 } },
    ic_555: { GND: { x: -30, y: -22 }, TRIG: { x: -10, y: -22 }, OUT: { x: 10, y: -22 }, RESET: { x: 30, y: -22 }, THRES: { x: -20, y: 22 }, DISCH: { x: 0, y: 22 }, VCC: { x: 20, y: 22 } },
    multimeter: { red: { x: -18, y: 34 }, black: { x: 18, y: 34 } },
    voltmeter: { pos: { x: -16, y: 28 }, neg: { x: 16, y: 28 } },
    ammeter: { in: { x: -24, y: 24 }, out: { x: 24, y: 24 } },
    oscilloscope: { ch1: { x: -18, y: 28 }, gnd: { x: 18, y: 28 } }
  }[type] || {};

  const rad = (rotation * Math.PI) / 180;
  const cos = Math.round(Math.cos(rad));
  const sin = Math.round(Math.sin(rad));
  const out = {};
  for (const [k, pt] of Object.entries(base)) {
    out[k] = {
      x: pt.x * cos - pt.y * sin,
      y: pt.x * sin + pt.y * cos
    };
  }
  return out;
}

function getPinWorldCoords(comp, pinName) {
  if (comp.pinHoles?.[pinName]) {
    const bb = getHoleCoords(comp.pinHoles[pinName]);
    if (bb) return bb;
  }
  const offs = getPinOffsets(comp.type, comp.rotation || 0);
  const off = offs[pinName] || { x: 0, y: 0 };
  return { x: comp.x + off.x, y: comp.y + off.y };
}

function buildStarterPreset(presetId) {
  if (presetId === 'learn_led') {
    return {
      components: [
        { id: 'sup1', type: 'dc_supply', label: 'DC 9V', x: 52, y: 140, rotation: 0, props: { voltage: 9, powerOn: true } },
        { id: 'sw1', type: 'switch', label: 'SW1', x: 220, y: 80, rotation: 0, props: { closed: true } },
        { id: 'r1', type: 'resistor', label: 'R1', x: 350, y: 80, rotation: 0, props: { resistance: 470 } },
        { id: 'led1', type: 'led', label: 'LED1', x: 470, y: 175, rotation: 0, props: { color: 'Red', vf: 2.0 }, pinHoles: { anode: 'bb:b:18', cathode: 'bb:b:19' } },
        { id: 'vm1', type: 'voltmeter', label: 'V_LED', x: 640, y: 72, rotation: 0, props: {} },
        { id: 'amm1', type: 'ammeter', label: 'I_LOOP', x: 520, y: 72, rotation: 0, props: {} }
      ],
      wires: [
        { id: 'w1', from: 'sup1:pos', to: 'sw1:p1', color: '#ef4444' },
        { id: 'w2', from: 'sw1:p2', to: 'r1:p1', color: '#f59e0b' },
        { id: 'w3', from: 'r1:p2', to: 'amm1:in', color: '#22d3ee' },
        { id: 'w4', from: 'amm1:out', to: 'bb:e:18', color: '#22d3ee' },
        { id: 'w5', from: 'bb:e:19', to: 'bb:top_neg:19', color: '#64748b' },
        { id: 'w6', from: 'bb:top_neg:2', to: 'sup1:neg', color: '#64748b' },
        { id: 'w7', from: 'vm1:pos', to: 'bb:d:18', color: '#ef4444' },
        { id: 'w8', from: 'vm1:neg', to: 'bb:d:19', color: '#64748b' }
      ]
    };
  }
  if (presetId === 'learn_divider') {
    return {
      components: [
        { id: 'sup1', type: 'dc_supply', label: 'DC 12V', x: 52, y: 140, rotation: 0, props: { voltage: 12, powerOn: true } },
        { id: 'r1', type: 'resistor', label: 'R1', x: 290, y: 78, rotation: 0, props: { resistance: 1000 } },
        { id: 'r2', type: 'resistor', label: 'R2', x: 430, y: 78, rotation: 0, props: { resistance: 2000 } },
        { id: 'dmm1', type: 'multimeter', label: 'DMM', x: 650, y: 80, rotation: 0, props: { mode: 'V' } }
      ],
      wires: [
        { id: 'w1', from: 'sup1:pos', to: 'r1:p1', color: '#ef4444' },
        { id: 'w2', from: 'r1:p2', to: 'bb:a:12', color: '#22d3ee' },
        { id: 'w3', from: 'bb:b:12', to: 'r2:p1', color: '#22d3ee' },
        { id: 'w4', from: 'r2:p2', to: 'sup1:neg', color: '#64748b' },
        { id: 'w5', from: 'dmm1:red', to: 'bb:d:12', color: '#ef4444' },
        { id: 'w6', from: 'dmm1:black', to: 'sup1:neg', color: '#64748b' }
      ]
    };
  }
  if (presetId === 'challenge_faulty') {
    // Intentionally broken circuit for student troubleshooting challenge!
    return {
      components: [
        { id: 'sup1', type: 'dc_supply', label: 'DC 9V', x: 52, y: 140, rotation: 0, props: { voltage: 9, powerOn: true } },
        { id: 'r1', type: 'resistor', label: 'R1 (Too Low!)', x: 290, y: 78, rotation: 0, props: { resistance: 10 } },
        { id: 'led1', type: 'led', label: 'LED1', x: 430, y: 175, rotation: 0, props: { color: 'Green', vf: 2.2 }, pinHoles: { anode: 'bb:b:17', cathode: 'bb:b:16' } } // Reversed on purpose!
      ],
      wires: [
        { id: 'w1', from: 'sup1:pos', to: 'r1:p1', color: '#ef4444' },
        { id: 'w2', from: 'r1:p2', to: 'bb:e:16', color: '#22d3ee' }
        // Missing GND return wire w3!
      ]
    };
  }
  return {
    components: [
      { id: 'sup1', type: 'dc_supply', label: 'DC 9V', x: 52, y: 140, rotation: 0, props: { voltage: 9, powerOn: true } }
    ],
    wires: []
  };
}

const LEARN_GUIDES = [
  {
    id: 'learn_led',
    title: '1. LED + Limiting Resistor + Switch',
    goal: 'Power an LED safely (5–20 mA) controlled by an SPST switch, and measure voltage & loop current.',
    steps: [
      'Ensure DC Power Supply (9V) is ON and SPST Switch SW1 is CLOSED.',
      'Check R1 (470 Ω) limits current to I = (9 − 2) / 470 ≈ 14.9 mA.',
      'Click SW1 on the canvas to open it — verify current drops to 0.00 mA and LED turns OFF.'
    ],
    verify: (sol, comps) => {
      const hasLedOn = comps.some((c) => c.type === 'led' && sol.componentResults[c.id]?.on);
      const safeI = sol.summary.totalCurrent >= 0.003 && sol.summary.totalCurrent <= 0.025;
      if (!sol.ok || sol.summary.shortCircuit) return { pass: false, msg: 'Fix circuit error / short circuit first.' };
      if (!hasLedOn) return { pass: false, msg: 'LED is OFF. Turn DC Supply ON, close SW1, and check LED polarity.' };
      if (!safeI) return { pass: false, msg: `LED current ${(sol.summary.totalCurrent * 1000).toFixed(1)} mA is outside safe 3–25 mA range.` };
      return { pass: true, msg: `Verified! LED lit safely at ${(sol.summary.totalCurrent * 1000).toFixed(2)} mA.` };
    }
  },
  {
    id: 'learn_divider',
    title: '2. Breadboard Voltage Divider + DMM',
    goal: 'Build a 1 kΩ / 2 kΩ resistive divider across 12 V and verify Vout = 8.00 V on the Digital Multimeter.',
    steps: [
      'Connect 12 V DC across R1 (1 kΩ) and R2 (2 kΩ) in series via breadboard column 12.',
      'Probe column 12 to GND with the Digital Multimeter in Volts mode.',
      'Verify DMM reads 8.000 V (±0.2 V).'
    ],
    verify: (sol, comps) => {
      const dmm = comps.find((c) => c.type === 'multimeter');
      const reading = dmm ? sol.instruments[dmm.id]?.value : null;
      if (reading === null || reading === undefined) return { pass: false, msg: 'Place a Multimeter and connect red/black probes.' };
      if (Math.abs(reading - 8.0) > 0.3) return { pass: false, msg: `DMM reads ${reading.toFixed(2)} V (expected ~8.00 V for 12V with 1k/2k).` };
      return { pass: true, msg: `Verified! DMM reads ${reading.toFixed(3)} V.` };
    }
  }
];

const CHALLENGES = [
  {
    id: 'challenge_faulty',
    title: 'Challenge: Troubleshoot & Repair Faulty LED Circuit',
    goal: 'This circuit has 3 faults: (1) R1 = 10 Ω causes overcurrent, (2) LED1 is wired in reverse polarity, and (3) GND return wire is missing. Fix all 3!',
    verify: (sol, comps) => {
      if (!sol.ok || sol.summary.shortCircuit) return { pass: false, msg: 'Circuit still has a fault/short.' };
      const led = comps.find((c) => c.type === 'led');
      const r = comps.find((c) => c.type === 'resistor');
      const res = led ? sol.componentResults[led.id] : null;
      if (!res || res.reversed) return { pass: false, msg: 'LED polarity is still reversed! Swap its wires or rotate/rewire Anode to resistor and Cathode to GND.' };
      if (!res.on) return { pass: false, msg: 'LED is still OFF — connect Cathode (col 16/17) back to DC Supply (−)!' };
      if ((r?.props?.resistance || 0) < 220 || res.overcurrent) return { pass: false, msg: 'Increase R1 to at least 220–470 Ω to prevent LED overcurrent!' };
      return { pass: true, msg: `Challenge Passed! Green LED operates safely at ${(res.current * 1000).toFixed(2)} mA.` };
    }
  },
  {
    id: 'challenge_scratch',
    title: 'Challenge: Build a Dual-LED Parallel Circuit',
    goal: 'In Practice/Challenge mode, place 2 LEDs with individual limiting resistors powered by a 9 V supply, both glowing between 5 mA and 20 mA each.',
    verify: (sol, comps) => {
      if (!sol.ok || sol.summary.shortCircuit) return { pass: false, msg: 'Fix circuit error or short circuit.' };
      const onLeds = comps.filter((c) => c.type === 'led' && sol.componentResults[c.id]?.on && !sol.componentResults[c.id]?.overcurrent);
      const resCount = comps.filter((c) => c.type === 'resistor').length;
      if (onLeds.length < 2) return { pass: false, msg: `Currently ${onLeds.length}/2 LEDs are safely lit.` };
      if (resCount < 2) return { pass: false, msg: 'Use at least 2 separate resistors (one per LED branch)!' };
      return { pass: true, msg: `Challenge Passed! ${onLeds.length} LEDs safely lit with dedicated resistors.` };
    }
  }
];

export function VirtualElectronicsLabPage() {
  const [mode, setMode] = useState('learn'); // 'learn' | 'practice' | 'challenge'
  const [activeGuideId, setActiveGuideId] = useState('learn_led');
  const [mobileTab, setMobileTab] = useState('canvas'); // 'left' | 'canvas' | 'right'

  const init = useMemo(() => buildStarterPreset('learn_led'), []);
  const [components, setComponents] = useState(init.components);
  const [wires, setWires] = useState(init.wires);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedWireId, setSelectedWireId] = useState(null);
  const [wireColor, setWireColor] = useState('#22d3ee');
  const [wireStart, setWireStart] = useState(null); // { termId, x, y }
  const [hoverHole, setHoverHole] = useState(null);

  const [simStatus, setSimStatus] = useState('running'); // 'running' | 'paused' | 'stopped'
  const { simTime, resetTime } = useAnimationLoop({ running: simStatus === 'running', speed: 1 });
  const [zoom, setZoom] = useState(1);
  const [dragComp, setDragComp] = useState(null);
  const [verifyMsg, setVerifyMsg] = useState(null);
  const [progress, setProgress] = useState(() => loadPracticalProgress());
  const svgRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setWireStart(null);
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
        if (selectedWireId) {
          setWires((prev) => prev.filter((w) => w.id !== selectedWireId));
          setSelectedWireId(null);
        } else if (selectedId) {
          deleteComponent(selectedId);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId, selectedWireId]);

  const simResult = useMemo(() => solveWorkspaceCircuit({
    components,
    wires,
    simRunning: simStatus !== 'stopped',
    simTime: simStatus === 'stopped' ? 0 : simTime
  }), [components, wires, simStatus, simTime]);

  const selectedComp = components.find((c) => c.id === selectedId) || null;
  const activeSupply = components.find((c) => c.type === 'dc_supply') || null;
  const highlightedBus = hoverHole ? getBreadboardBusId(hoverHole) : null;

  const toSvgCoords = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: 400, y: 240 };
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * (920 / zoom);
    const y = ((clientY - rect.top) / rect.height) * (460 / zoom);
    return { x, y };
  };

  const addComponent = (type, dropX = null, dropY = null) => {
    const def = WORKSPACE_COMPONENT_CATALOG.find((d) => d.type === type);
    if (!def) return;
    const id = `${type}_${Date.now().toString(36)}_${Math.floor(Math.random() * 99)}`;
    const count = components.filter((c) => c.type === type).length + 1;
    const x = dropX ?? (220 + (count * 45) % 440);
    const y = dropY ?? 76;
    const newComp = {
      id,
      type,
      label: `${def.label.split(' ')[0]} ${count}`,
      x,
      y,
      rotation: 0,
      props: { ...def.defaults }
    };
    setComponents((prev) => [...prev, newComp]);
    setSelectedId(id);
    setSelectedWireId(null);
  };

  const deleteComponent = (id) => {
    setComponents((prev) => prev.filter((c) => c.id !== id));
    setWires((prev) => prev.filter((w) => !w.from.startsWith(`${id}:`) && !w.to.startsWith(`${id}:`)));
    if (selectedId === id) setSelectedId(null);
  };

  const updateCompProp = (id, key, val) => {
    setComponents((prev) => prev.map((c) => (c.id === id ? { ...c, props: { ...c.props, [key]: val } } : c)));
  };

  const rotateSelected = () => {
    if (!selectedId) return;
    setComponents((prev) => prev.map((c) => (c.id === selectedId ? { ...c, rotation: ((c.rotation || 0) + 90) % 360 } : c)));
  };

  const loadPreset = (presetId) => {
    const p = buildStarterPreset(presetId);
    setComponents(p.components);
    setWires(p.wires);
    setSelectedId(null);
    setSelectedWireId(null);
    setWireStart(null);
    setVerifyMsg(null);
    setSimStatus('running');
  };

  const handleTerminalClick = (termId, coords, e) => {
    e.stopPropagation();
    if (!wireStart) {
      setWireStart({ termId, x: coords.x, y: coords.y });
      return;
    }
    if (wireStart.termId !== termId) {
      const wid = `w_${Date.now().toString(36)}_${Math.floor(Math.random() * 999)}`;
      setWires((prev) => [...prev, { id: wid, from: wireStart.termId, to: termId, color: wireColor }]);
    }
    setWireStart(null);
  };

  const handleVerifyTask = () => {
    const list = mode === 'challenge' ? CHALLENGES : LEARN_GUIDES;
    const task = list.find((t) => t.id === activeGuideId) || list[0];
    if (!task) return;
    const res = task.verify(simResult, components);
    setVerifyMsg(res);
    if (res.pass) {
      const next = recordPracticalVerification(
        `vlab_${task.id}`,
        task.title,
        { simVerified: true, calcVerified: true, troubleVerified: mode === 'challenge' },
        { type: mode, score: 1, maxScore: 1, passed: true, detail: res.msg }
      );
      setProgress(next);
    }
  };

  const renderTerminalPin = (comp, pinName, label = '') => {
    const pt = getPinWorldCoords(comp, pinName);
    const termId = `${comp.id}:${pinName}`;
    const isStart = wireStart?.termId === termId;
    return html`
      <g key=${termId} className="cursor-crosshair" onClick=${(e) => handleTerminalClick(termId, pt, e)}>
        <circle cx=${pt.x} cy=${pt.y} r="6.5" fill="transparent" />
        <circle cx=${pt.x} cy=${pt.y} r=${isStart ? 5 : 3.5}
                fill=${isStart ? '#fbbf24' : '#0f172a'}
                stroke=${isStart ? '#fef08a' : '#38bdf8'} strokeWidth="1.6" />
        ${label && html`<text x=${pt.x} y=${pt.y - 7} textAnchor="middle" fill="#94a3b8" fontSize="7.5">${label}</text>`}
      </g>
    `;
  };

  const renderComponent = (c) => {
    const isSel = selectedId === c.id;
    const res = simResult.componentResults[c.id] || {};
    const inst = simResult.instruments[c.id];
    const def = WORKSPACE_COMPONENT_CATALOG.find((d) => d.type === c.type);
    const pins = def?.pins || [];
    const startDrag = (e) => {
      e.stopPropagation();
      setSelectedId(c.id);
      setSelectedWireId(null);
      const pt = toSvgCoords(e.clientX, e.clientY);
      setDragComp({ id: c.id, dx: pt.x - c.x, dy: pt.y - c.y });
    };

    return html`
      <g key=${c.id}>
        <g transform="translate(${c.x}, ${c.y}) rotate(${c.rotation || 0})"
           className="cursor-move"
           onMouseDown=${startDrag}
           onClick=${(e) => { e.stopPropagation(); setSelectedId(c.id); setSelectedWireId(null); }}>
          ${isSel && html`<rect x="-44" y="-34" width="88" height="68" rx="8" fill="none" stroke="#22d3ee" strokeWidth="1.4" strokeDasharray="4 3" />`}

          ${c.type === 'dc_supply' && html`
            <g>
              <rect x="-42" y="-28" width="84" height="56" rx="8" fill="#0f172a" stroke=${c.props?.powerOn !== false ? '#10b981' : '#f43f5e'} strokeWidth="2.2" />
              <text x="0" y="-10" textAnchor="middle" fill="#94a3b8" fontSize="8">DC SUPPLY</text>
              <text x="0" y="7" textAnchor="middle" fill="#22d3ee" fontSize="13" fontWeight="bold">
                ${simStatus === 'stopped' ? '0.0 V' : (c.props?.powerOn !== false ? `${c.props?.voltage || 9} V` : 'OFF')}
              </text>
              <text x="0" y="21" textAnchor="middle" fill=${c.props?.powerOn !== false ? '#34d399' : '#fb7185'} fontSize="8" fontWeight="bold">
                ${c.props?.powerOn !== false ? '● PWR ON' : '○ PWR OFF'}
              </text>
            </g>
          `}

          ${c.type === 'resistor' && html`
            <g>
              <line x1="-30" y1="0" x2="30" y2="0" stroke="#94a3b8" strokeWidth="2.2" />
              <rect x="-18" y="-8" width="36" height="16" rx="4" fill="#d97706" stroke="#fbbf24" strokeWidth="1.4" />
              <rect x="-11" y="-8" width="4" height="16" fill="#78350f" />
              <rect x="-3" y="-8" width="4" height="16" fill="#7c3aed" />
              <rect x="5" y="-8" width="4" height="16" fill="#dc2626" />
              <text x="0" y="-13" textAnchor="middle" fill="#fbbf24" fontSize="8.5" fontWeight="bold">${formatSI(c.props?.resistance || 470, 'Ω')}</text>
            </g>
          `}

          ${c.type === 'led' && html`
            <g>
              ${(() => {
                const active = simStatus !== 'stopped' && res.on;
                const colMap = { Red: '#f43f5e', Green: '#10b981', Blue: '#38bdf8', Amber: '#f59e0b' };
                const col = colMap[c.props?.color || 'Red'] || '#f43f5e';
                return html`
                  <circle cx="0" cy="-2" r=${active ? 18 : 14}
                          fill=${active ? col : '#1e293b'}
                          fillOpacity=${active ? 0.35 + (res.glow || 0.5) * 0.45 : 0.7}
                          stroke=${active ? col : '#64748b'} strokeWidth="2.2"
                          style=${active ? { filter: `drop-shadow(0 0 10px ${col})` } : {}} />
                  <circle cx="0" cy="-2" r="7" fill=${active ? col : '#334155'} />
                  <line x1="-12" y1="10" x2="-12" y2="24" stroke="#ef4444" strokeWidth="2" />
                  <line x1="12" y1="10" x2="12" y2="24" stroke="#64748b" strokeWidth="2" />
                  <text x="0" y="-20" textAnchor="middle" fill=${active ? '#e2e8f0' : '#94a3b8'} fontSize="8.5" fontWeight="bold">
                    ${c.label} ${active ? 'ON' : 'OFF'}
                  </text>
                `;
              })()}
            </g>
          `}

          ${c.type === 'switch' && html`
            <g onClick=${(e) => {
              e.stopPropagation();
              setSelectedId(c.id);
              updateCompProp(c.id, 'closed', !c.props?.closed);
            }}>
              <rect x="-24" y="-14" width="48" height="28" rx="5" fill="#0f172a" stroke=${c.props?.closed ? '#10b981' : '#f59e0b'} strokeWidth="1.8" />
              <circle cx="-14" cy="2" r="2.8" fill="#22d3ee" />
              <circle cx="14" cy="2" r="2.8" fill="#22d3ee" />
              <line x1="-14" y1="2" x2="14" y2=${c.props?.closed ? 2 : -9} stroke=${c.props?.closed ? '#34d399' : '#fbbf24'} strokeWidth="2.5" />
              <text x="0" y="-18" textAnchor="middle" fill=${c.props?.closed ? '#34d399' : '#fbbf24'} fontSize="8" fontWeight="bold">
                SW ${c.props?.closed ? 'CLOSED' : 'OPEN'}
              </text>
            </g>
          `}

          ${c.type === 'push_button' && html`
            <g onClick=${(e) => {
              e.stopPropagation();
              setSelectedId(c.id);
              updateCompProp(c.id, 'pressed', !c.props?.pressed);
            }}>
              <rect x="-22" y="-14" width="44" height="28" rx="6" fill="#1e293b" stroke=${c.props?.pressed ? '#10b981' : '#94a3b8'} strokeWidth="1.8" />
              <circle cx="0" cy="0" r="8" fill=${c.props?.pressed ? '#10b981' : '#f43f5e'} />
              <text x="0" y="-18" textAnchor="middle" fill="#cbd5e1" fontSize="8">${c.props?.pressed ? 'PRESSED' : 'BTN'}</text>
            </g>
          `}

          ${c.type === 'capacitor' && html`
            <g>
              <rect x="-15" y="-16" width="30" height="28" rx="6" fill="#1d4ed8" stroke="#60a5fa" strokeWidth="1.6" />
              <line x1="-12" y1="12" x2="-12" y2="24" stroke="#94a3b8" strokeWidth="2" />
              <line x1="12" y1="12" x2="12" y2="24" stroke="#94a3b8" strokeWidth="2" />
              <text x="0" y="2" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="bold">${c.props?.capacitanceUf || 100}µF</text>
            </g>
          `}

          ${c.type === 'inductor' && html`
            <g>
              <rect x="-28" y="-12" width="56" height="24" rx="4" fill="#0f172a" stroke="#c084fc" strokeWidth="1.6" />
              <path d="M -20 0 Q -15 -10 -10 0 Q -5 -10 0 0 Q 5 -10 10 0 Q 15 -10 20 0" fill="none" stroke="#c084fc" strokeWidth="2.2" />
              <text x="0" y="-15" textAnchor="middle" fill="#c084fc" fontSize="8">${c.props?.inductanceMh || 10}mH</text>
            </g>
          `}

          ${c.type === 'diode' && html`
            <g>
              <line x1="-28" y1="0" x2="28" y2="0" stroke="#94a3b8" strokeWidth="2" />
              <rect x="-16" y="-8" width="32" height="16" rx="3" fill="#1e293b" stroke="#a78bfa" strokeWidth="1.6" />
              <rect x="8" y="-8" width="5" height="16" fill="#e2e8f0" />
              <text x="0" y="-12" textAnchor="middle" fill="#c4b5fd" fontSize="8">1N4007</text>
            </g>
          `}

          ${c.type === 'transistor' && html`
            <g>
              <path d="M -18 -10 L 18 -10 A 18 14 0 0 1 18 10 L -18 10 Z" fill="#1e293b" stroke="#22d3ee" strokeWidth="1.8" />
              <text x="0" y="2" textAnchor="middle" fill="#e2e8f0" fontSize="8" fontWeight="bold">2N3904</text>
              <line x1="-16" y1="10" x2="-16" y2="22" stroke="#94a3b8" strokeWidth="1.8" />
              <line x1="0" y1="10" x2="0" y2="22" stroke="#94a3b8" strokeWidth="1.8" />
              <line x1="16" y1="10" x2="16" y2="22" stroke="#94a3b8" strokeWidth="1.8" />
            </g>
          `}

          ${c.type === 'logic_gate' && html`
            <g>
              <rect x="-34" y="-26" width="68" height="52" rx="6" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="2" />
              <text x="0" y="2" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">${c.props?.gateType || 'AND'}</text>
              <text x="0" y="16" textAnchor="middle" fill="#34d399" fontSize="8">Y=${simStatus === 'stopped' ? '0' : (res.y ?? 0)}</text>
            </g>
          `}

          ${c.type === 'ic_555' && html`
            <g>
              <rect x="-38" y="-22" width="76" height="44" rx="4" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
              <text x="0" y="4" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="bold">NE555</text>
            </g>
          `}

          ${(c.type === 'multimeter' || c.type === 'voltmeter' || c.type === 'ammeter' || c.type === 'oscilloscope') && html`
            <g>
              <rect x="-38" y="-26" width="76" height="52" rx="7" fill="#0b1325"
                    stroke=${c.type === 'multimeter' ? '#f59e0b' : c.type === 'oscilloscope' ? '#8b5cf6' : '#22d3ee'} strokeWidth="2" />
              <text x="0" y="-11" textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontWeight="bold">${c.type.toUpperCase()}</text>
              <rect x="-30" y="-4" width="60" height="20" rx="3" fill="#050914" />
              <text x="0" y="10" textAnchor="middle" fill="#34d399" fontSize="10" fontWeight="bold">
                ${simStatus === 'stopped' ? '0.00' : (inst?.display || (c.type === 'oscilloscope' ? 'LIVE' : '0.00'))}
              </text>
            </g>
          `}
        </g>

        <!-- Terminal Pins -->
        ${pins.map((pName) => renderTerminalPin(c, pName, ['B', 'C', 'E', 'A', 'B', 'Y', 'pos', 'neg', 'anode', 'cathode'].includes(pName) ? pName : ''))}
      </g>
    `;
  };

  return html`
    <div className="space-y-3 page-enter">
      <!-- Header & Mode Switcher -->
      <div className="lab-card glow-emerald p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="lab-badge badge-l1">
              <span className="led-dot led-dot-emerald" style=${{ width: '6px', height: '6px' }}></span>
              ELECSPARK VIRTUAL ELECTRONICS LAB
            </span>
            <span className="text-[11px] font-mono" style=${{ color: 'var(--text-muted)' }}>Interactive Breadboard • MNA Solver • Real Instruments</span>
          </div>
          <h2 className="font-display font-bold text-lg sm:text-xl mt-0.5" style=${{ color: 'var(--text-primary)' }}>
            Interactive Circuit Construction & Breadboard Bench
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          ${[
            { id: 'learn', label: '📘 Learn Mode' },
            { id: 'practice', label: '🔧 Practice Mode' },
            { id: 'challenge', label: '🏆 Challenge Mode' }
          ].map((m) => html`
            <button
              key=${m.id}
              onClick=${() => {
                setMode(m.id);
                setVerifyMsg(null);
                if (m.id === 'learn') { setActiveGuideId('learn_led'); loadPreset('learn_led'); }
                else if (m.id === 'challenge') { setActiveGuideId('challenge_faulty'); loadPreset('challenge_faulty'); }
              }}
              className="lab-btn px-3 py-1.5 text-xs"
              style=${mode === m.id
                ? { background: 'rgba(6,182,212,0.22)', borderColor: '#22d3ee', color: '#22d3ee' }
                : { background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              ${m.label}
            </button>
          `)}
          <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener noreferrer"
             className="lab-btn lab-btn-ghost px-2.5 py-1.5 text-[11px] font-mono"
             title="External educational reference">
            Tinkercad Ref ↗
          </a>
        </div>
      </div>

      <!-- Mobile Tab Switcher -->
      <div className="grid grid-cols-3 gap-2 lg:hidden">
        ${[
          { id: 'left', label: 'Components' },
          { id: 'canvas', label: 'Breadboard Lab' },
          { id: 'right', label: 'Meters & Info' }
        ].map((t) => html`
          <button key=${t.id} onClick=${() => setMobileTab(t.id)}
                  className="lab-btn py-2 text-xs"
                  style=${mobileTab === t.id
                    ? { background: 'rgba(6,182,212,0.2)', borderColor: '#22d3ee', color: '#22d3ee' }
                    : { background: 'var(--bg-panel)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
            ${t.label}
          </button>
        `)}
      </div>

      <!-- Split-Screen 3-Panel Lab Workspace -->
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
        <!-- LEFT PANEL: Component Library & Guided Instructions -->
        <div className=${`lg:col-span-3 space-y-3 ${mobileTab === 'left' ? 'block' : 'hidden lg:block'}`}>
          <div className="lab-card glow-cyan p-3 space-y-2.5">
            <div className="text-xs font-mono font-bold" style=${{ color: 'var(--accent-cyan-bright)' }}>
              COMPONENT PALETTE (Click or Drag)
            </div>
            <div className="grid grid-cols-2 gap-1.5 max-h-72 overflow-y-auto pr-1">
              ${WORKSPACE_COMPONENT_CATALOG.map((item) => html`
                <button
                  key=${item.type}
                  draggable="true"
                  onDragStart=${(e) => e.dataTransfer.setData('text/plain', item.type)}
                  onClick=${() => { addComponent(item.type); setMobileTab('canvas'); }}
                  className="p-2 rounded-lg text-left transition-all hover:border-cyan-400/60"
                  style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span>${item.icon}</span>
                    <span className="text-[9px] font-mono text-slate-400">${item.category}</span>
                  </div>
                  <div className="text-[11px] font-semibold mt-0.5 truncate" style=${{ color: 'var(--text-primary)' }}>${item.label}</div>
                </button>
              `)}
            </div>
          </div>

          <!-- Learn / Challenge Guide -->
          <div className="lab-card glow-violet p-3 space-y-2.5">
            <div className="text-xs font-mono font-bold" style=${{ color: '#a78bfa' }}>
              ${mode === 'learn' ? 'LEARN MODE GUIDED LABS' : mode === 'challenge' ? 'CHALLENGE MODE TASKS' : 'PRACTICE MODE STARTERS'}
            </div>
            ${mode === 'practice'
              ? html`
                <div className="space-y-2 text-xs" style=${{ color: 'var(--text-secondary)' }}>
                  <p>Build any circuit freely! Snap components onto the breadboard or wire terminals together, then measure with the DMM, Voltmeter, Ammeter, or Oscilloscope.</p>
                  <div className="flex flex-wrap gap-1.5">
                    <button onClick=${() => loadPreset('learn_led')} className="lab-btn lab-btn-secondary px-2 py-1 text-[11px]">Load LED Starter</button>
                    <button onClick=${() => loadPreset('blank')} className="lab-btn lab-btn-ghost px-2 py-1 text-[11px]">Blank Bench</button>
                  </div>
                </div>
              `
              : html`
                <div className="space-y-2">
                  ${(mode === 'challenge' ? CHALLENGES : LEARN_GUIDES).map((item) => html`
                    <button
                      key=${item.id}
                      onClick=${() => {
                        setActiveGuideId(item.id);
                        loadPreset(item.id === 'challenge_scratch' ? 'blank' : item.id);
                      }}
                      className="w-full p-2 rounded-lg text-left text-xs"
                      style=${activeGuideId === item.id
                        ? { background: 'rgba(139,92,246,0.18)', border: '1px solid #a78bfa', color: 'var(--text-primary)' }
                        : { background: 'var(--bg-input)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
                    >
                      <div className="font-semibold">${item.title}</div>
                      ${progress.completedTasks[`vlab_${item.id}`]?.completed && html`<span className="text-[10px] text-emerald-400 font-mono">✓ Completed</span>`}
                    </button>
                  `)}

                  ${(() => {
                    const list = mode === 'challenge' ? CHALLENGES : LEARN_GUIDES;
                    const active = list.find((x) => x.id === activeGuideId) || list[0];
                    return html`
                      <div className="p-2.5 rounded-lg text-xs space-y-1.5" style=${{ background: 'var(--bg-input)' }}>
                        <div className="font-semibold text-cyan-300">${active.goal}</div>
                        ${active.steps && html`
                          <ol className="list-decimal pl-4 space-y-1 text-[11px]" style=${{ color: 'var(--text-secondary)' }}>
                            ${active.steps.map((s) => html`<li key=${s}>${s}</li>`)}
                          </ol>
                        `}
                        <button onClick=${handleVerifyTask} className="lab-btn lab-btn-primary w-full py-1.5 text-xs mt-1">
                          ✓ Verify Circuit
                        </button>
                        ${verifyMsg && html`
                          <div className="p-2 rounded text-[11px] font-mono ${verifyMsg.pass ? 'text-emerald-400' : 'text-amber-300'}"
                               style=${{ background: 'rgba(0,0,0,0.28)' }}>
                            ${verifyMsg.msg}
                          </div>
                        `}
                      </div>
                    `;
                  })()}
                </div>
              `}
          </div>
        </div>

        <!-- CENTER PANEL: Interactive Breadboard & Circuit Canvas -->
        <div className=${`lg:col-span-6 space-y-2.5 ${mobileTab === 'canvas' ? 'block' : 'hidden lg:block'}`}>
          <!-- Simulation & Wiring Toolbar -->
          <div className="lab-card p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <div className="flex flex-wrap items-center gap-1.5">
              <button onClick=${() => { resetTime(); setSimStatus('running'); }} className="lab-btn lab-btn-primary px-2.5 py-1 text-xs">▶ Start</button>
              <button onClick=${() => setSimStatus(simStatus === 'paused' ? 'running' : 'paused')} className="lab-btn lab-btn-ghost px-2 py-1 text-xs">
                ${simStatus === 'paused' ? '▶ Resume' : '❚❚ Pause'}
              </button>
              <button onClick=${() => setSimStatus('stopped')} className="lab-btn lab-btn-ghost px-2 py-1 text-xs text-rose-400">■ Stop</button>
              <button onClick=${() => loadPreset(mode === 'practice' ? 'learn_led' : activeGuideId)} className="lab-btn lab-btn-ghost px-2 py-1 text-xs">↺ Reset</button>
              ${activeSupply && html`
                <button
                  onClick=${() => updateCompProp(activeSupply.id, 'powerOn', activeSupply.props?.powerOn === false)}
                  className="lab-btn px-2 py-1 text-xs"
                  style=${activeSupply.props?.powerOn !== false
                    ? { background: 'rgba(16,185,129,0.2)', borderColor: '#10b981', color: '#34d399' }
                    : { background: 'rgba(244,63,94,0.2)', borderColor: '#f43f5e', color: '#fda4af' }}
                >
                  ⚡ ${activeSupply.props?.powerOn !== false ? 'PWR ON' : 'PWR OFF'}
                </button>
              `}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button onClick=${rotateSelected} disabled=${!selectedId} className="lab-btn lab-btn-ghost px-2 py-1 text-xs disabled:opacity-40" title="Rotate 90°">↻</button>
              <button onClick=${() => {
                if (selectedWireId) { setWires((p) => p.filter((w) => w.id !== selectedWireId)); setSelectedWireId(null); }
                else if (selectedId) deleteComponent(selectedId);
              }} disabled=${!selectedId && !selectedWireId} className="lab-btn lab-btn-ghost px-2 py-1 text-xs text-rose-400 disabled:opacity-40" title="Delete Selected">🗑</button>
              <div className="flex items-center gap-1 px-1.5 py-0.5 rounded" style=${{ background: 'var(--bg-input)' }}>
                ${WIRE_COLORS.map((wc) => html`
                  <button
                    key=${wc.id}
                    onClick=${() => setWireColor(wc.hex)}
                    title=${wc.name}
                    className="w-3.5 h-3.5 rounded-full"
                    style=${{ background: wc.hex, border: wireColor === wc.hex ? '2px solid #ffffff' : '1px solid transparent' }}
                  ></button>
                `)}
              </div>
              <button onClick=${() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))} className="lab-btn lab-btn-ghost px-2 py-1 text-xs">+</button>
              <button onClick=${() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))} className="lab-btn lab-btn-ghost px-2 py-1 text-xs">−</button>
            </div>
          </div>

          <!-- Breadboard + Workspace SVG -->
          <div
            className="lab-panel p-2 overflow-hidden"
            onDragOver=${(e) => e.preventDefault()}
            onDrop=${(e) => {
              e.preventDefault();
              const t = e.dataTransfer.getData('text/plain');
              if (t) {
                const pt = toSvgCoords(e.clientX, e.clientY);
                addComponent(t, pt.x, pt.y);
              }
            }}
          >
            <div className="flex items-center justify-between text-[11px] font-mono mb-1.5 px-1" style=${{ color: 'var(--text-muted)' }}>
              <span>${wireStart ? `Wiring from ${wireStart.termId} — click destination hole/pin (Esc to cancel)` : 'Drag parts • Click pins/holes to wire • Click SW to toggle'}</span>
              <span className="font-bold" style=${{ color: simStatus === 'running' ? '#34d399' : '#fbbf24' }}>
                ${simStatus.toUpperCase()}
              </span>
            </div>

            <svg
              ref=${svgRef}
              viewBox="0 0 920 460"
              className="w-full h-auto rounded-lg select-none"
              style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.18)' }}
              onMouseMove=${(e) => {
                if (!dragComp) return;
                const pt = toSvgCoords(e.clientX, e.clientY);
                setComponents((prev) => prev.map((c) => (c.id === dragComp.id ? { ...c, x: Math.round(pt.x - dragComp.dx), y: Math.round(pt.y - dragComp.dy), pinHoles: undefined } : c)));
              }}
              onMouseUp=${() => setDragComp(null)}
              onClick=${() => { setSelectedId(null); setSelectedWireId(null); }}
            >
              <g transform="scale(${zoom})">
                <!-- Subtle grid -->
                <defs>
                  <pattern id="vlabGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(56,189,248,0.06)" strokeWidth="0.7" />
                  </pattern>
                </defs>
                <rect x="0" y="0" width="920" height="460" fill="url(#vlabGrid)" />

                <!-- Solderless Breadboard -->
                <g>
                  <rect x=${BB_X} y=${BB_Y} width=${BB_W} height="314" rx="12" fill="#0d1526" stroke="#334155" strokeWidth="2" />
                  <!-- Top + / - rail lines -->
                  <line x1=${BB_X + 32} y1=${BB_Y + 14} x2=${BB_X + BB_W - 24} y2=${BB_Y + 14} stroke="#ef4444" strokeWidth="1.5" />
                  <line x1=${BB_X + 32} y1=${BB_Y + 48} x2=${BB_X + BB_W - 24} y2=${BB_Y + 48} stroke="#3b82f6" strokeWidth="1.5" />
                  <text x=${BB_X + 16} y=${BB_Y + 25} fill="#ef4444" fontSize="11" fontWeight="bold">+</text>
                  <text x=${BB_X + 16} y=${BB_Y + 43} fill="#60a5fa" fontSize="11" fontWeight="bold">−</text>
                  <!-- Center DIP Ravine -->
                  <rect x=${BB_X + 26} y=${BB_Y + 152} width=${BB_W - 44} height="14" rx="3" fill="#060a13" stroke="#1e293b" />
                  <text x=${BB_X + BB_W / 2} y=${BB_Y + 162} textAnchor="middle" fill="#475569" fontSize="8">CENTER DIP RAVINE</text>
                  <!-- Bottom + / - rail lines -->
                  <line x1=${BB_X + 32} y1=${BB_Y + 268} x2=${BB_X + BB_W - 24} y2=${BB_Y + 268} stroke="#ef4444" strokeWidth="1.5" />
                  <line x1=${BB_X + 32} y1=${BB_Y + 302} x2=${BB_X + BB_W - 24} y2=${BB_Y + 302} stroke="#3b82f6" strokeWidth="1.5" />
                  <text x=${BB_X + 16} y=${BB_Y + 279} fill="#ef4444" fontSize="11" fontWeight="bold">+</text>
                  <text x=${BB_X + 16} y=${BB_Y + 297} fill="#60a5fa" fontSize="11" fontWeight="bold">−</text>

                  <!-- Row Labels -->
                  ${[...TOP_ROWS, ...BOT_ROWS].map((r) => {
                    const pt = getHoleCoords(`bb:${r}:1`);
                    return html`<text key=${r} x=${BB_X + 18} y=${pt.y + 3} fill="#64748b" fontSize="8.5" fontWeight="bold">${r}</text>`;
                  })}

                  <!-- Breadboard Holes (30 columns) -->
                  ${Array.from({ length: BREADBOARD_COLS }, (_, idx) => idx + 1).map((col) => {
                    const allRows = ['top_pos', 'top_neg', ...TOP_ROWS, ...BOT_ROWS, 'bot_pos', 'bot_neg'];
                    return html`
                      <g key=${col}>
                        ${col % 5 === 0 || col === 1 ? html`
                          <text x=${COL_START_X + (col - 1) * COL_SPACING} y=${BB_Y + 61} textAnchor="middle" fill="#64748b" fontSize="7.5">${col}</text>
                        ` : null}
                        ${allRows.map((row) => {
                          const holeId = `bb:${row}:${col}`;
                          const pt = getHoleCoords(holeId);
                          const bus = getBreadboardBusId(holeId);
                          const isBusHi = highlightedBus && highlightedBus === bus;
                          return html`
                            <rect
                              key=${holeId}
                              x=${pt.x - 4}
                              y=${pt.y - 4}
                              width="8"
                              height="8"
                              rx="1.5"
                              fill=${isBusHi ? '#22d3ee' : '#1e293b'}
                              stroke=${isBusHi ? '#67e8f9' : '#334155'}
                              strokeWidth="0.9"
                              className="cursor-crosshair"
                              onMouseEnter=${() => setHoverHole(holeId)}
                              onMouseLeave=${() => setHoverHole(null)}
                              onClick=${(e) => handleTerminalClick(holeId, pt, e)}
                            />
                          `;
                        })}
                      </g>
                    `;
                  })}
                </g>

                <!-- Wires -->
                ${wires.map((w) => {
                  const getEndPt = (ref) => {
                    if (ref.startsWith('bb:')) return getHoleCoords(ref);
                    const [cid, pName] = ref.split(':');
                    const comp = components.find((x) => x.id === cid);
                    return comp ? getPinWorldCoords(comp, pName) : null;
                  };
                  const p1 = getEndPt(w.from);
                  const p2 = getEndPt(w.to);
                  if (!p1 || !p2) return null;
                  const midY = Math.min(p1.y, p2.y) - 18;
                  const active = simStatus !== 'stopped' && simResult.wireActiveMap[w.id];
                  const isSel = selectedWireId === w.id;
                  return html`
                    <g key=${w.id} onClick=${(e) => { e.stopPropagation(); setSelectedWireId(w.id); setSelectedId(null); }} className="cursor-pointer">
                      <path d="M ${p1.x} ${p1.y} Q ${(p1.x + p2.x) / 2} ${midY} ${p2.x} ${p2.y}"
                            fill="none" stroke="transparent" strokeWidth="10" />
                      <path d="M ${p1.x} ${p1.y} Q ${(p1.x + p2.x) / 2} ${midY} ${p2.x} ${p2.y}"
                            fill="none"
                            stroke=${isSel ? '#ffffff' : (w.color || '#22d3ee')}
                            strokeWidth=${isSel ? 3.2 : 2.3}
                            className=${active ? 'animate-current-flow' : ''} />
                    </g>
                  `;
                })}

                <!-- Placed Components -->
                ${components.map(renderComponent)}
              </g>
            </svg>
          </div>
        </div>

        <!-- RIGHT PANEL: Properties, Instruments, Scope & Feedback -->
        <div className=${`lg:col-span-3 space-y-3 ${mobileTab === 'right' ? 'block' : 'hidden lg:block'}`}>
          <!-- Selected Component Properties -->
          <div className="lab-card p-3 space-y-2.5">
            <div className="text-xs font-mono font-bold" style=${{ color: 'var(--accent-cyan-bright)' }}>
              COMPONENT PROPERTIES
            </div>
            ${selectedComp
              ? html`
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <strong style=${{ color: 'var(--text-primary)' }}>${selectedComp.label}</strong>
                    <button onClick=${() => deleteComponent(selectedComp.id)} className="text-rose-400 hover:underline">Delete</button>
                  </div>
                  ${selectedComp.type === 'dc_supply' && html`
                    <div className="space-y-1">
                      <div className="flex justify-between"><span>Voltage</span><strong>${selectedComp.props?.voltage} V</strong></div>
                      <input type="range" min="1" max="24" step="0.5" className="lab-slider"
                             value=${selectedComp.props?.voltage ?? 9}
                             onInput=${(e) => updateCompProp(selectedComp.id, 'voltage', Number(e.target.value))} />
                    </div>
                  `}
                  ${selectedComp.type === 'resistor' && html`
                    <div className="space-y-1">
                      <label className="block text-[11px]">Resistance (Ω)</label>
                      <input type="number" min="0" max="1000000" step="10" className="lab-input w-full text-xs"
                             value=${selectedComp.props?.resistance ?? 470}
                             onInput=${(e) => updateCompProp(selectedComp.id, 'resistance', Number(e.target.value))} />
                    </div>
                  `}
                  ${selectedComp.type === 'led' && html`
                    <div className="space-y-1.5">
                      <label className="block text-[11px]">LED Color</label>
                      <select className="lab-select w-full text-xs"
                              value=${selectedComp.props?.color || 'Red'}
                              onChange=${(e) => {
                                const col = e.target.value;
                                const vfMap = { Red: 2.0, Amber: 2.1, Green: 2.2, Blue: 3.1 };
                                setComponents((prev) => prev.map((x) => (x.id === selectedComp.id ? { ...x, props: { ...x.props, color: col, vf: vfMap[col] || 2.0 } } : x)));
                              }}>
                        <option value="Red">Red (2.0 V)</option>
                        <option value="Amber">Amber (2.1 V)</option>
                        <option value="Green">Green (2.2 V)</option>
                        <option value="Blue">Blue (3.1 V)</option>
                      </select>
                    </div>
                  `}
                  ${selectedComp.type === 'capacitor' && html`
                    <div>
                      <label className="block text-[11px]">Capacitance (µF)</label>
                      <input type="number" min="1" max="4700" className="lab-input w-full text-xs"
                             value=${selectedComp.props?.capacitanceUf ?? 100}
                             onInput=${(e) => updateCompProp(selectedComp.id, 'capacitanceUf', Number(e.target.value))} />
                    </div>
                  `}
                  ${selectedComp.type === 'inductor' && html`
                    <div>
                      <label className="block text-[11px]">Inductance (mH)</label>
                      <input type="number" min="1" max="1000" className="lab-input w-full text-xs"
                             value=${selectedComp.props?.inductanceMh ?? 10}
                             onInput=${(e) => updateCompProp(selectedComp.id, 'inductanceMh', Number(e.target.value))} />
                    </div>
                  `}
                  ${selectedComp.type === 'logic_gate' && html`
                    <div>
                      <label className="block text-[11px]">Gate Type</label>
                      <select className="lab-select w-full text-xs"
                              value=${selectedComp.props?.gateType || 'AND'}
                              onChange=${(e) => updateCompProp(selectedComp.id, 'gateType', e.target.value)}>
                        ${['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR'].map((g) => html`<option key=${g} value=${g}>${g}</option>`)}
                      </select>
                    </div>
                  `}
                  ${selectedComp.type === 'multimeter' && html`
                    <div>
                      <label className="block text-[11px]">DMM Mode</label>
                      <select className="lab-select w-full text-xs"
                              value=${selectedComp.props?.mode || 'V'}
                              onChange=${(e) => updateCompProp(selectedComp.id, 'mode', e.target.value)}>
                        <option value="V">DC Voltage (V)</option>
                        <option value="mA">Current (mA)</option>
                        <option value="OHM">Resistance (Ω)</option>
                      </select>
                    </div>
                  `}
                  ${selectedComp.type === 'switch' && html`
                    <button onClick=${() => updateCompProp(selectedComp.id, 'closed', !selectedComp.props?.closed)} className="lab-btn lab-btn-secondary w-full text-xs">
                      Toggle Switch (${selectedComp.props?.closed ? 'CLOSED' : 'OPEN'})
                    </button>
                  `}
                  ${simResult.componentResults[selectedComp.id] && html`
                    <div className="p-2 rounded text-[11px]" style=${{ background: 'var(--bg-input)' }}>
                      <div>V: <strong>${(simResult.componentResults[selectedComp.id].voltage ?? 0).toFixed(3)} V</strong></div>
                      <div>I: <strong>${formatSI(simResult.componentResults[selectedComp.id].current ?? 0, 'A')}</strong></div>
                    </div>
                  `}
                </div>
              `
              : html`<div className="text-xs" style=${{ color: 'var(--text-muted)' }}>Click any placed component on the breadboard to edit values or inspect live V/I.</div>`}
          </div>

          <!-- Live Measurement Instruments & Mini Scope -->
          <div className="lab-card glow-emerald p-3 space-y-2.5">
            <div className="text-xs font-mono font-bold" style=${{ color: '#34d399' }}>
              LIVE INSTRUMENTS & OSCILLOSCOPE
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2 rounded-lg" style=${{ background: 'var(--bg-input)' }}>
                <div className="text-[10px]" style=${{ color: 'var(--text-muted)' }}>SUPPLY</div>
                <div className="font-bold text-cyan-300">${simStatus === 'stopped' ? '0.00 V' : `${simResult.summary.supplyVoltage.toFixed(2)} V`}</div>
              </div>
              <div className="p-2 rounded-lg" style=${{ background: 'var(--bg-input)' }}>
                <div className="text-[10px]" style=${{ color: 'var(--text-muted)' }}>TOTAL CURRENT</div>
                <div className="font-bold text-emerald-400">${simStatus === 'stopped' ? '0.00 mA' : `${(simResult.summary.totalCurrent * 1000).toFixed(2)} mA`}</div>
              </div>
            </div>

            ${Object.entries(simResult.instruments).map(([cid, inst]) => html`
              <div key=${cid} className="p-2 rounded-lg flex items-center justify-between text-xs font-mono"
                   style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                <span style=${{ color: 'var(--text-secondary)' }}>${inst.type.toUpperCase()}</span>
                <strong className="text-emerald-400">${simStatus === 'stopped' ? '0.00' : inst.display}</strong>
              </div>
            `)}

            <!-- Live Scope SVG -->
            <div className="p-2 rounded-lg" style=${{ background: '#050914', border: '1px solid var(--border-subtle)' }}>
              <div className="text-[10px] font-mono text-violet-300 mb-1">${simResult.oscilloscopeWaveform.label}</div>
              <svg viewBox="0 0 220 75" className="w-full h-auto">
                <line x1="0" y1="37" x2="220" y2="37" stroke="#1e293b" strokeDasharray="3 3" />
                ${(() => {
                  const arr = simResult.oscilloscopeWaveform.ch1 || [0, 0];
                  const maxV = Math.max(5, ...arr.map((v) => Math.abs(v)));
                  const pts = arr.map((v, i) => {
                    const x = (i / Math.max(1, arr.length - 1)) * 220;
                    const y = 65 - (Math.max(0, v) / maxV) * 55;
                    return `${x.toFixed(1)},${y.toFixed(1)}`;
                  }).join(' ');
                  return html`<polyline points=${pts} fill="none" stroke="#22d3ee" strokeWidth="1.8" />`;
                })()}
              </svg>
            </div>
          </div>

          <!-- Diagnostics & Verification Feedback -->
          <div className="lab-card glow-amber p-3 space-y-2">
            <div className="text-xs font-mono font-bold" style=${{ color: '#fbbf24' }}>
              CIRCUIT DIAGNOSTICS
            </div>
            ${simResult.errors.length === 0 && simResult.warnings.length === 0
              ? html`<div className="p-2 rounded text-xs font-mono text-emerald-400" style=${{ background: 'rgba(16,185,129,0.1)' }}>
                  ✓ Circuit netlist valid (${simResult.summary.ledOnCount} LED(s) active).
                </div>`
              : html`
                <div className="space-y-1.5 text-[11px] font-mono">
                  ${simResult.errors.map((e) => html`
                    <div key=${e} className="p-2 rounded text-rose-300" style=${{ background: 'rgba(244,63,94,0.14)', border: '1px solid rgba(244,63,94,0.4)' }}>
                      ⛔ ${e}
                    </div>
                  `)}
                  ${simResult.warnings.map((w) => html`
                    <div key=${w} className="p-2 rounded text-amber-300" style=${{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.35)' }}>
                      ⚠ ${w}
                    </div>
                  `)}
                </div>
              `}
          </div>
        </div>
      </div>
    </div>
  `;
}
