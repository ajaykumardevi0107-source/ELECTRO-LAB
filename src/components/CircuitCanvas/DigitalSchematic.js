import { html } from '../../utilities/reactHtml.js';

function getGateGeometry(type, gx, cy, s = 1) {
  const isInv = type === 'NOT' || type === 'NAND' || type === 'NOR' || type === 'XNOR';
  const isXor = type === 'XOR' || type === 'XNOR';
  const isOr = type === 'OR' || type === 'NOR' || isXor;

  if (type === 'NOT') {
    const tipX = gx + 60 * s;
    const r = 6.5 * s;
    return {
      type, gx, cy, s, isInv: true, isXor: false, isOr: false,
      inX: gx,
      inTopY: cy,
      inBotY: cy,
      tipX,
      bubbleCx: tipX + r,
      r,
      outX: tipX + 2 * r,
      outY: cy
    };
  }

  if (isOr) {
    const tipX = gx + 86 * s;
    const r = 6.5 * s;
    return {
      type, gx, cy, s, isInv, isXor, isOr: true,
      inX: isXor ? gx - 2 * s : gx + 9 * s,
      inTopY: cy - 17 * s,
      inBotY: cy + 17 * s,
      tipX,
      bubbleCx: tipX + r,
      r,
      outX: isInv ? tipX + 2 * r : tipX,
      outY: cy
    };
  }

  // AND / NAND
  const tipX = gx + 78 * s;
  const r = 6.5 * s;
  return {
    type, gx, cy, s, isInv, isXor: false, isOr: false,
    inX: gx,
    inTopY: cy - 17 * s,
    inBotY: cy + 17 * s,
    tipX,
    bubbleCx: tipX + r,
    r,
    outX: isInv ? tipX + 2 * r : tipX,
    outY: cy
  };
}

function renderGateSymbol(g, label = '', accent = null) {
  const { type, gx, cy, s, isInv, isXor, isOr, bubbleCx, r } = g;
  const strokeCol = accent || (isOr ? '#a78bfa' : '#22d3ee');
  const fillCol = isOr ? 'rgba(139,92,246,0.16)' : 'rgba(6,182,212,0.15)';
  const sw = Math.max(1.8, 2.4 * s);

  let body;
  if (type === 'NOT') {
    body = html`
      <polygon
        points=${`${gx},${cy - 30 * s} ${gx},${cy + 30 * s} ${gx + 60 * s},${cy}`}
        fill=${fillCol}
        stroke=${strokeCol}
        strokeWidth=${sw}
        strokeLinejoin="round"
      />
    `;
  } else if (isOr) {
    const h2 = 34 * s;
    body = html`
      <g>
        ${isXor && html`
          <path
            d=${`M ${gx - 11 * s} ${cy - h2} Q ${gx + 13 * s} ${cy} ${gx - 11 * s} ${cy + h2}`}
            fill="none"
            stroke=${strokeCol}
            strokeWidth=${sw}
            strokeLinecap="round"
          />
        `}
        <path
          d=${`M ${gx} ${cy - h2} Q ${gx + 24 * s} ${cy} ${gx} ${cy + h2} L ${gx + 24 * s} ${cy + h2} Q ${gx + 58 * s} ${cy + h2} ${gx + 86 * s} ${cy} Q ${gx + 58 * s} ${cy - h2} ${gx + 24 * s} ${cy - h2} Z`}
          fill=${fillCol}
          stroke=${strokeCol}
          strokeWidth=${sw}
          strokeLinejoin="round"
        />
      </g>
    `;
  } else {
    const h2 = 34 * s;
    body = html`
      <path
        d=${`M ${gx} ${cy - h2} L ${gx + 44 * s} ${cy - h2} A ${h2} ${h2} 0 0 1 ${gx + 44 * s} ${cy + h2} L ${gx} ${cy + h2} Z`}
        fill=${fillCol}
        stroke=${strokeCol}
        strokeWidth=${sw}
        strokeLinejoin="round"
      />
    `;
  }

  return html`
    <g>
      ${body}
      ${isInv && html`
        <circle cx=${bubbleCx} cy=${cy} r=${r} fill="#050914" stroke="#f59e0b" strokeWidth=${Math.max(1.6, 2.2 * s)} />
      `}
      ${label && html`
        <text x=${gx + (type === 'NOT' ? 24 * s : 42 * s)} y=${cy + 4 * s} textAnchor="middle" fill="#e2e8f0" fontSize=${Math.max(8, Math.round(11 * s))} fontWeight="bold">
          ${label}
        </text>
      `}
    </g>
  `;
}

function LedOut(x, y, name, val) {
  return html`
    <g>
      <circle cx=${x} cy=${y} r="12"
              fill=${val ? '#10b981' : '#1e293b'}
              stroke=${val ? '#34d399' : '#64748b'} strokeWidth="2.2"
              className=${val ? 'led-glow-green' : ''} />
      <text x=${x} y=${y + 3.5} textAnchor="middle" fill=${val ? '#050914' : '#94a3b8'} fontSize="10" fontWeight="bold">
        ${val ? 1 : 0}
      </text>
      <text x=${x + 18} y=${y + 4} fill=${val ? '#34d399' : '#94a3b8'} fontSize="11" fontWeight="bold">
        ${name}=${val ? 1 : 0}
      </text>
    </g>
  `;
}

export function DigitalSchematic({ circuitId, inputs = {}, outputs = {}, internals = {}, seqState = {}, onToggleInput }) {
  const wireCol = (bit) => (bit ? '#22d3ee' : '#475569');
  const wireCls = (bit) => (bit ? 'animate-current-flow' : '');

  const SwitchBtn = (x, y, name, val) => html`
    <g className="circuit-node-interactive" onClick=${() => onToggleInput && onToggleInput(name)}>
      <rect x=${x} y=${y - 13} width="52" height="26" rx="6"
            fill=${val ? 'rgba(6,182,212,0.22)' : 'rgba(30,41,59,0.92)'}
            stroke=${val ? '#22d3ee' : '#64748b'} strokeWidth="2" />
      <text x=${x + 26} y=${y + 4} textAnchor="middle" fill=${val ? '#22d3ee' : '#cbd5e1'} fontSize="11" fontWeight="bold">
        ${name}=${val ? 1 : 0}
      </text>
    </g>
  `;

  // 1. SEVEN FUNDAMENTAL LOGIC GATES (AND, OR, NOT, NAND, NOR, XOR, XNOR)
  const basicGates = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'];
  if (basicGates.includes(circuitId)) {
    const formulaLookup = {
      AND: 'Y = A · B',
      OR: 'Y = A + B',
      NOT: 'Y = A\u0304',
      NAND: 'Y = (A · B)\u0304',
      NOR: 'Y = (A + B)\u0304',
      XOR: 'Y = A ⊕ B',
      XNOR: 'Y = (A ⊕ B)\u0304'
    };
    const A = inputs.A ? 1 : 0;
    const B = inputs.B ? 1 : 0;
    const Y = outputs.Y ? 1 : 0;
    const g = getGateGeometry(circuitId, 215, 102, 1.05);
    const isSingle = circuitId === 'NOT';

    return html`
      <svg viewBox="0 0 540 200" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.16)' }}>
        <text x="16" y="22" fill="#fbbf24" fontSize="11" fontWeight="bold">${circuitId} GATE — IEEE STANDARD SYMBOL</text>
        <text x="524" y="22" textAnchor="end" fill="#22d3ee" fontSize="12" fontWeight="bold">${formulaLookup[circuitId]}</text>

        ${isSingle
          ? html`
              <g>
                ${SwitchBtn(28, g.inTopY, 'A', A)}
                <line x1="80" y1=${g.inTopY} x2=${g.inX} y2=${g.inTopY} stroke=${wireCol(A)} strokeWidth="2.6" className=${wireCls(A)} />
                <text x="140" y=${g.inTopY - 8} textAnchor="middle" fill="#94a3b8" fontSize="10">Input A (${A})</text>
              </g>
            `
          : html`
              <g>
                ${SwitchBtn(28, g.inTopY, 'A', A)}
                ${SwitchBtn(28, g.inBotY, 'B', B)}
                <line x1="80" y1=${g.inTopY} x2=${g.inX} y2=${g.inTopY} stroke=${wireCol(A)} strokeWidth="2.6" className=${wireCls(A)} />
                <line x1="80" y1=${g.inBotY} x2=${g.inX} y2=${g.inBotY} stroke=${wireCol(B)} strokeWidth="2.6" className=${wireCls(B)} />
                <text x="140" y=${g.inTopY - 8} textAnchor="middle" fill="#94a3b8" fontSize="10">A (${A})</text>
                <text x="140" y=${g.inBotY + 15} textAnchor="middle" fill="#94a3b8" fontSize="10">B (${B})</text>
              </g>
            `}

        ${renderGateSymbol(g, circuitId)}

        <line x1=${g.outX} y1=${g.outY} x2="432" y2=${g.outY} stroke=${wireCol(Y)} strokeWidth="2.8" className=${wireCls(Y)} />
        <text x=${(g.outX + 432) / 2} y=${g.outY - 9} textAnchor="middle" fill=${Y ? '#34d399' : '#94a3b8'} fontSize="10">Output Y</text>
        ${LedOut(448, g.outY, 'Y', Y)}
        <text x="270" y="182" textAnchor="middle" fill="#64748b" fontSize="10">Click A${isSingle ? '' : ' or B'} switches to toggle real-time signal flow</text>
      </svg>
    `;
  }

  // 2. UNIVERSAL GATE IMPLEMENTATIONS (NOT/AND/OR USING NAND & NOR)
  if (circuitId === 'NOT_USING_NAND' || circuitId === 'NOT_USING_NOR') {
    const gType = circuitId === 'NOT_USING_NAND' ? 'NAND' : 'NOR';
    const A = inputs.A ? 1 : 0;
    const Y = outputs.Y ? 1 : 0;
    const g = getGateGeometry(gType, 225, 102, 1.0);
    return html`
      <svg viewBox="0 0 540 200" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.16)' }}>
        <text x="16" y="22" fill="#fbbf24" fontSize="11" fontWeight="bold">${circuitId.replace(/_/g, ' ')}</text>
        <text x="524" y="22" textAnchor="end" fill="#22d3ee" fontSize="12" fontWeight="bold">
          ${gType === 'NAND' ? 'Y = (A · A)\u0304 = A\u0304' : 'Y = (A + A)\u0304 = A\u0304'}
        </text>
        ${SwitchBtn(26, 102, 'A', A)}
        <line x1="78" y1="102" x2="150" y2="102" stroke=${wireCol(A)} strokeWidth="2.5" className=${wireCls(A)} />
        <circle cx="150" cy="102" r="3.5" fill=${wireCol(A)} />
        <path d=${`M 150 102 L 150 ${g.inTopY} L ${g.inX} ${g.inTopY}`} fill="none" stroke=${wireCol(A)} strokeWidth="2.5" className=${wireCls(A)} />
        <path d=${`M 150 102 L 150 ${g.inBotY} L ${g.inX} ${g.inBotY}`} fill="none" stroke=${wireCol(A)} strokeWidth="2.5" className=${wireCls(A)} />
        ${renderGateSymbol(g, gType)}
        <line x1=${g.outX} y1=${g.outY} x2="435" y2=${g.outY} stroke=${wireCol(Y)} strokeWidth="2.8" className=${wireCls(Y)} />
        ${LedOut(450, g.outY, 'Y', Y)}
      </svg>
    `;
  }

  if (circuitId === 'AND_USING_NAND' || circuitId === 'OR_USING_NOR') {
    const gType = circuitId === 'AND_USING_NAND' ? 'NAND' : 'NOR';
    const A = inputs.A ? 1 : 0;
    const B = inputs.B ? 1 : 0;
    const n1 = internals.n1 ? 1 : 0;
    const Y = outputs.Y ? 1 : 0;
    const g1 = getGateGeometry(gType, 145, 102, 0.85);
    const g2 = getGateGeometry(gType, 315, 102, 0.85);
    return html`
      <svg viewBox="0 0 560 200" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.16)' }}>
        <text x="16" y="22" fill="#fbbf24" fontSize="11" fontWeight="bold">${circuitId.replace(/_/g, ' ')}</text>
        <text x="544" y="22" textAnchor="end" fill="#22d3ee" fontSize="11" fontWeight="bold">
          ${gType === 'NAND' ? 'Y = ((A · B)\u0304)\u0304 = A · B' : 'Y = ((A + B)\u0304)\u0304 = A + B'}
        </text>
        ${SwitchBtn(18, g1.inTopY, 'A', A)}
        ${SwitchBtn(18, g1.inBotY, 'B', B)}
        <line x1="70" y1=${g1.inTopY} x2=${g1.inX} y2=${g1.inTopY} stroke=${wireCol(A)} strokeWidth="2.4" className=${wireCls(A)} />
        <line x1="70" y1=${g1.inBotY} x2=${g1.inX} y2=${g1.inBotY} stroke=${wireCol(B)} strokeWidth="2.4" className=${wireCls(B)} />
        ${renderGateSymbol(g1, `${gType}1`)}
        <line x1=${g1.outX} y1=${g1.outY} x2="265" y2=${g1.outY} stroke=${wireCol(n1)} strokeWidth="2.4" className=${wireCls(n1)} />
        <circle cx="265" cy=${g1.outY} r="3.5" fill=${wireCol(n1)} />
        <text x="246" y=${g1.outY - 9} textAnchor="middle" fill="#94a3b8" fontSize="9">${n1}</text>
        <path d=${`M 265 ${g1.outY} L 265 ${g2.inTopY} L ${g2.inX} ${g2.inTopY}`} fill="none" stroke=${wireCol(n1)} strokeWidth="2.4" className=${wireCls(n1)} />
        <path d=${`M 265 ${g1.outY} L 265 ${g2.inBotY} L ${g2.inX} ${g2.inBotY}`} fill="none" stroke=${wireCol(n1)} strokeWidth="2.4" className=${wireCls(n1)} />
        ${renderGateSymbol(g2, `${gType}2`)}
        <line x1=${g2.outX} y1=${g2.outY} x2="455" y2=${g2.outY} stroke=${wireCol(Y)} strokeWidth="2.6" className=${wireCls(Y)} />
        ${LedOut(470, g2.outY, 'Y', Y)}
      </svg>
    `;
  }

  if (circuitId === 'OR_USING_NAND' || circuitId === 'AND_USING_NOR') {
    const gType = circuitId === 'OR_USING_NAND' ? 'NAND' : 'NOR';
    const A = inputs.A ? 1 : 0;
    const B = inputs.B ? 1 : 0;
    const na = internals.na ? 1 : 0;
    const nb = internals.nb ? 1 : 0;
    const Y = outputs.Y ? 1 : 0;
    const gA = getGateGeometry(gType, 145, 72, 0.72);
    const gB = getGateGeometry(gType, 145, 152, 0.72);
    const gOut = getGateGeometry(gType, 315, 112, 0.85);

    return html`
      <svg viewBox="0 0 560 220" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.16)' }}>
        <text x="16" y="20" fill="#fbbf24" fontSize="11" fontWeight="bold">${circuitId.replace(/_/g, ' ')} (DE MORGAN)</text>
        <text x="544" y="20" textAnchor="end" fill="#22d3ee" fontSize="11" fontWeight="bold">
          ${gType === 'NAND' ? 'Y = (A\u0304 · B\u0304)\u0304 = A + B' : 'Y = (A\u0304 + B\u0304)\u0304 = A · B'}
        </text>
        ${SwitchBtn(16, 72, 'A', A)}
        ${SwitchBtn(16, 152, 'B', B)}

        <line x1="68" y1="72" x2="104" y2="72" stroke=${wireCol(A)} strokeWidth="2.2" className=${wireCls(A)} />
        <circle cx="104" cy="72" r="3" fill=${wireCol(A)} />
        <path d=${`M 104 72 L 104 ${gA.inTopY} L ${gA.inX} ${gA.inTopY}`} fill="none" stroke=${wireCol(A)} strokeWidth="2.2" className=${wireCls(A)} />
        <path d=${`M 104 72 L 104 ${gA.inBotY} L ${gA.inX} ${gA.inBotY}`} fill="none" stroke=${wireCol(A)} strokeWidth="2.2" className=${wireCls(A)} />

        <line x1="68" y1="152" x2="104" y2="152" stroke=${wireCol(B)} strokeWidth="2.2" className=${wireCls(B)} />
        <circle cx="104" cy="152" r="3" fill=${wireCol(B)} />
        <path d=${`M 104 152 L 104 ${gB.inTopY} L ${gB.inX} ${gB.inTopY}`} fill="none" stroke=${wireCol(B)} strokeWidth="2.2" className=${wireCls(B)} />
        <path d=${`M 104 152 L 104 ${gB.inBotY} L ${gB.inX} ${gB.inBotY}`} fill="none" stroke=${wireCol(B)} strokeWidth="2.2" className=${wireCls(B)} />

        ${renderGateSymbol(gA, `${gType}1`)}
        ${renderGateSymbol(gB, `${gType}2`)}

        <path d=${`M ${gA.outX} ${gA.outY} L 265 ${gA.outY} L 265 ${gOut.inTopY} L ${gOut.inX} ${gOut.inTopY}`} fill="none" stroke=${wireCol(na)} strokeWidth="2.2" className=${wireCls(na)} />
        <path d=${`M ${gB.outX} ${gB.outY} L 265 ${gB.outY} L 265 ${gOut.inBotY} L ${gOut.inX} ${gOut.inBotY}`} fill="none" stroke=${wireCol(nb)} strokeWidth="2.2" className=${wireCls(nb)} />
        <text x="235" y=${gA.outY - 8} fill="#94a3b8" fontSize="9">A̅=${na}</text>
        <text x="235" y=${gB.outY + 14} fill="#94a3b8" fontSize="9">B̅=${nb}</text>

        ${renderGateSymbol(gOut, `${gType}3`)}
        <line x1=${gOut.outX} y1=${gOut.outY} x2="455" y2=${gOut.outY} stroke=${wireCol(Y)} strokeWidth="2.6" className=${wireCls(Y)} />
        ${LedOut(470, gOut.outY, 'Y', Y)}
      </svg>
    `;
  }

  // 3. HALF ADDER & HALF SUBTRACTOR (TRUE IEEE GATES)
  if (circuitId === 'HALF_ADDER' || circuitId === 'HALF_SUBTRACTOR') {
    const isSub = circuitId === 'HALF_SUBTRACTOR';
    const A = inputs.A ? 1 : 0, B = inputs.B ? 1 : 0;
    const out1 = isSub ? (outputs.Diff || 0) : (outputs.Sum || 0);
    const out2 = isSub ? (outputs.Borrow || 0) : (outputs.Carry || 0);
    const gXor = getGateGeometry('XOR', 225, 70, 0.78);
    const gNot = isSub ? getGateGeometry('NOT', 142, 134, 0.45) : null;
    const gAnd = getGateGeometry('AND', 225, 148, 0.78);

    return html`
      <svg viewBox="0 0 540 205" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.16)' }}>
        <text x="16" y="20" fill="#fbbf24" fontSize="11" fontWeight="bold">${isSub ? 'HALF SUBTRACTOR' : 'HALF ADDER'} — IEEE GATE SCHEMATIC</text>
        ${SwitchBtn(16, gXor.inTopY, 'A', A)}
        ${SwitchBtn(16, 162, 'B', B)}

        <!-- A to XOR top and AND top (via NOT if Subtractor) -->
        <line x1="68" y1=${gXor.inTopY} x2=${gXor.inX} y2=${gXor.inTopY} stroke=${wireCol(A)} strokeWidth="2.3" className=${wireCls(A)} />
        <circle cx="105" cy=${gXor.inTopY} r="3.2" fill=${wireCol(A)} />
        ${isSub
          ? html`
              <path d=${`M 105 ${gXor.inTopY} L 105 ${gNot.inTopY} L ${gNot.inX} ${gNot.inTopY}`} fill="none" stroke=${wireCol(A)} strokeWidth="2.1" className=${wireCls(A)} />
              ${renderGateSymbol(gNot, '')}
              <line x1=${gNot.outX} y1=${gNot.outY} x2=${gAnd.inX} y2=${gAnd.inTopY} stroke=${wireCol(A ^ 1)} strokeWidth="2.1" className=${wireCls(A ^ 1)} />
            `
          : html`
              <path d=${`M 105 ${gXor.inTopY} L 105 ${gAnd.inTopY} L ${gAnd.inX} ${gAnd.inTopY}`} fill="none" stroke=${wireCol(A)} strokeWidth="2.1" className=${wireCls(A)} />
            `}

        <!-- B to AND bottom and XOR bottom -->
        <line x1="68" y1="162" x2=${gAnd.inX} y2=${gAnd.inBotY} stroke=${wireCol(B)} strokeWidth="2.3" className=${wireCls(B)} />
        <circle cx="122" cy="162" r="3.2" fill=${wireCol(B)} />
        <path d=${`M 122 162 L 122 ${gXor.inBotY} L ${gXor.inX} ${gXor.inBotY}`} fill="none" stroke=${wireCol(B)} strokeWidth="2.1" className=${wireCls(B)} />

        ${renderGateSymbol(gXor, 'XOR')}
        ${renderGateSymbol(gAnd, 'AND')}

        <line x1=${gXor.outX} y1=${gXor.outY} x2="430" y2=${gXor.outY} stroke=${wireCol(out1)} strokeWidth="2.6" className=${wireCls(out1)} />
        <line x1=${gAnd.outX} y1=${gAnd.outY} x2="430" y2=${gAnd.outY} stroke=${wireCol(out2)} strokeWidth="2.6" className=${wireCls(out2)} />
        ${LedOut(445, gXor.outY, isSub ? 'Diff' : 'Sum', out1)}
        ${LedOut(445, gAnd.outY, isSub ? 'Bout' : 'Carry', out2)}
      </svg>
    `;
  }

  // 4. FULL ADDER (TRUE IEEE GATES: XOR1 + XOR2 + AND1 + AND2 + OR)
  if (circuitId === 'FULL_ADDER') {
    const A = inputs.A ? 1 : 0, B = inputs.B ? 1 : 0, Cin = inputs.Cin ? 1 : 0;
    const p1 = internals.A_xor_B || 0;
    const g1 = internals.A_and_B || 0;
    const g2 = internals.Cin_and_P || 0;
    const sum = outputs.Sum || 0, carry = outputs.Carry || 0;

    const x1 = getGateGeometry('XOR', 155, 56, 0.68);
    const a1 = getGateGeometry('AND', 155, 160, 0.65);
    const x2 = getGateGeometry('XOR', 310, 68, 0.68);
    const a2 = getGateGeometry('AND', 310, 128, 0.62);
    const orG = getGateGeometry('OR', 425, 152, 0.65);

    return html`
      <svg viewBox="0 0 615 225" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.16)' }}>
        <text x="14" y="18" fill="#fbbf24" fontSize="10" fontWeight="bold">FULL ADDER — IEEE GATES (XOR + AND + OR)</text>
        ${SwitchBtn(12, x1.inTopY, 'A', A)}
        ${SwitchBtn(12, 84, 'B', B)}
        ${SwitchBtn(12, 194, 'Cin', Cin)}

        <!-- A & B to XOR1 and AND1 -->
        <line x1="64" y1=${x1.inTopY} x2=${x1.inX} y2=${x1.inTopY} stroke=${wireCol(A)} strokeWidth="2.1" className=${wireCls(A)} />
        <circle cx="96" cy=${x1.inTopY} r="3" fill=${wireCol(A)} />
        <path d=${`M 96 ${x1.inTopY} L 96 ${a1.inTopY} L ${a1.inX} ${a1.inTopY}`} fill="none" stroke=${wireCol(A)} strokeWidth="2" className=${wireCls(A)} />

        <path d=${`M 64 84 L 114 84 L 114 ${x1.inBotY} L ${x1.inX} ${x1.inBotY}`} fill="none" stroke=${wireCol(B)} strokeWidth="2.1" className=${wireCls(B)} />
        <circle cx="114" cy="84" r="3" fill=${wireCol(B)} />
        <path d=${`M 114 84 L 114 ${a1.inBotY} L ${a1.inX} ${a1.inBotY}`} fill="none" stroke=${wireCol(B)} strokeWidth="2" className=${wireCls(B)} />

        ${renderGateSymbol(x1, 'XOR1')}
        ${renderGateSymbol(a1, 'AND1')}

        <!-- p1 to XOR2 & AND2 -->
        <line x1=${x1.outX} y1=${x1.outY} x2=${x2.inX} y2=${x2.inTopY} stroke=${wireCol(p1)} strokeWidth="2.2" className=${wireCls(p1)} />
        <circle cx="248" cy=${x1.outY} r="3" fill=${wireCol(p1)} />
        <path d=${`M 248 ${x1.outY} L 248 ${a2.inTopY} L ${a2.inX} ${a2.inTopY}`} fill="none" stroke=${wireCol(p1)} strokeWidth="2" className=${wireCls(p1)} />

        <!-- Cin to XOR2 & AND2 -->
        <path d=${`M 64 194 L 274 194 L 274 ${x2.inBotY} L ${x2.inX} ${x2.inBotY}`} fill="none" stroke=${wireCol(Cin)} strokeWidth="2.1" className=${wireCls(Cin)} />
        <circle cx="274" cy=${a2.inBotY} r="3" fill=${wireCol(Cin)} />
        <line x1="274" y1=${a2.inBotY} x2=${a2.inX} y2=${a2.inBotY} stroke=${wireCol(Cin)} strokeWidth="2" className=${wireCls(Cin)} />

        ${renderGateSymbol(x2, 'XOR2')}
        ${renderGateSymbol(a2, 'AND2')}

        <!-- g2 & g1 to OR -->
        <path d=${`M ${a2.outX} ${a2.outY} L 402 ${a2.outY} L 402 ${orG.inTopY} L ${orG.inX} ${orG.inTopY}`} fill="none" stroke=${wireCol(g2)} strokeWidth="2.1" className=${wireCls(g2)} />
        <path d=${`M ${a1.outX} ${a1.outY} L 402 ${a1.outY} L 402 ${orG.inBotY} L ${orG.inX} ${orG.inBotY}`} fill="none" stroke=${wireCol(g1)} strokeWidth="2.1" className=${wireCls(g1)} />
        ${renderGateSymbol(orG, 'OR')}

        <line x1=${x2.outX} y1=${x2.outY} x2="515" y2=${x2.outY} stroke=${wireCol(sum)} strokeWidth="2.5" className=${wireCls(sum)} />
        <line x1=${orG.outX} y1=${orG.outY} x2="515" y2=${orG.outY} stroke=${wireCol(carry)} strokeWidth="2.5" className=${wireCls(carry)} />
        ${LedOut(528, x2.outY, 'Sum', sum)}
        ${LedOut(528, orG.outY, 'Cout', carry)}
      </svg>
    `;
  }

  // 5. FULL SUBTRACTOR (TRUE IEEE GATES)
  if (circuitId === 'FULL_SUBTRACTOR') {
    const A = inputs.A ? 1 : 0, B = inputs.B ? 1 : 0, Bin = inputs.Bin ? 1 : 0;
    const p1 = A ^ B;
    const b1 = (!A && B) ? 1 : 0;
    const b2 = (!p1 && Bin) ? 1 : 0;
    const diff = outputs.Diff || 0, bout = outputs.Bout || 0;

    const x1 = getGateGeometry('XOR', 155, 56, 0.65);
    const n1 = getGateGeometry('NOT', 112, 149, 0.36);
    const a1 = getGateGeometry('AND', 165, 160, 0.62);
    const x2 = getGateGeometry('XOR', 310, 68, 0.65);
    const n2 = getGateGeometry('NOT', 262, 117, 0.36);
    const a2 = getGateGeometry('AND', 312, 128, 0.60);
    const orG = getGateGeometry('OR', 425, 152, 0.65);

    return html`
      <svg viewBox="0 0 615 225" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.16)' }}>
        <text x="14" y="18" fill="#fbbf24" fontSize="10" fontWeight="bold">FULL SUBTRACTOR — IEEE GATES</text>
        ${SwitchBtn(12, x1.inTopY, 'A', A)}
        ${SwitchBtn(12, 84, 'B', B)}
        ${SwitchBtn(12, 194, 'Bin', Bin)}

        <line x1="64" y1=${x1.inTopY} x2=${x1.inX} y2=${x1.inTopY} stroke=${wireCol(A)} strokeWidth="2.1" className=${wireCls(A)} />
        <circle cx="96" cy=${x1.inTopY} r="3" fill=${wireCol(A)} />
        <path d=${`M 96 ${x1.inTopY} L 96 ${n1.inTopY} L ${n1.inX} ${n1.inTopY}`} fill="none" stroke=${wireCol(A)} strokeWidth="2" className=${wireCls(A)} />
        ${renderGateSymbol(n1, '')}
        <line x1=${n1.outX} y1=${n1.outY} x2=${a1.inX} y2=${a1.inTopY} stroke=${wireCol(A ^ 1)} strokeWidth="2" className=${wireCls(A ^ 1)} />

        <path d=${`M 64 84 L 114 84 L 114 ${x1.inBotY} L ${x1.inX} ${x1.inBotY}`} fill="none" stroke=${wireCol(B)} strokeWidth="2.1" className=${wireCls(B)} />
        <circle cx="114" cy="84" r="3" fill=${wireCol(B)} />
        <path d=${`M 114 84 L 114 ${a1.inBotY} L ${a1.inX} ${a1.inBotY}`} fill="none" stroke=${wireCol(B)} strokeWidth="2" className=${wireCls(B)} />

        ${renderGateSymbol(x1, 'XOR1')}
        ${renderGateSymbol(a1, 'AND1')}

        <line x1=${x1.outX} y1=${x1.outY} x2=${x2.inX} y2=${x2.inTopY} stroke=${wireCol(p1)} strokeWidth="2.1" className=${wireCls(p1)} />
        <circle cx="242" cy=${x1.outY} r="3" fill=${wireCol(p1)} />
        <path d=${`M 242 ${x1.outY} L 242 ${n2.inTopY} L ${n2.inX} ${n2.inTopY}`} fill="none" stroke=${wireCol(p1)} strokeWidth="2" className=${wireCls(p1)} />
        ${renderGateSymbol(n2, '')}
        <line x1=${n2.outX} y1=${n2.outY} x2=${a2.inX} y2=${a2.inTopY} stroke=${wireCol(p1 ^ 1)} strokeWidth="2" className=${wireCls(p1 ^ 1)} />

        <path d=${`M 64 194 L 278 194 L 278 ${x2.inBotY} L ${x2.inX} ${x2.inBotY}`} fill="none" stroke=${wireCol(Bin)} strokeWidth="2.1" className=${wireCls(Bin)} />
        <circle cx="278" cy=${a2.inBotY} r="3" fill=${wireCol(Bin)} />
        <line x1="278" y1=${a2.inBotY} x2=${a2.inX} y2=${a2.inBotY} stroke=${wireCol(Bin)} strokeWidth="2" className=${wireCls(Bin)} />

        ${renderGateSymbol(x2, 'XOR2')}
        ${renderGateSymbol(a2, 'AND2')}

        <path d=${`M ${a2.outX} ${a2.outY} L 402 ${a2.outY} L 402 ${orG.inTopY} L ${orG.inX} ${orG.inTopY}`} fill="none" stroke=${wireCol(b2)} strokeWidth="2.1" className=${wireCls(b2)} />
        <path d=${`M ${a1.outX} ${a1.outY} L 402 ${a1.outY} L 402 ${orG.inBotY} L ${orG.inX} ${orG.inBotY}`} fill="none" stroke=${wireCol(b1)} strokeWidth="2.1" className=${wireCls(b1)} />
        ${renderGateSymbol(orG, 'OR')}

        <line x1=${x2.outX} y1=${x2.outY} x2="515" y2=${x2.outY} stroke=${wireCol(diff)} strokeWidth="2.5" className=${wireCls(diff)} />
        <line x1=${orG.outX} y1=${orG.outY} x2="515" y2=${orG.outY} stroke=${wireCol(bout)} strokeWidth="2.5" className=${wireCls(bout)} />
        ${LedOut(528, x2.outY, 'Diff', diff)}
        ${LedOut(528, orG.outY, 'Bout', bout)}
      </svg>
    `;
  }

  // 6. 1-BIT MAGNITUDE COMPARATOR (A>B, A=B, A<B)
  if (circuitId === 'COMPARATOR_1BIT') {
    const A = inputs.A ? 1 : 0, B = inputs.B ? 1 : 0;
    const gt = outputs.GT || 0, eq = outputs.EQ || 0, lt = outputs.LT || 0;
    const gGt = getGateGeometry('AND', 270, 60, 0.62);
    const gEq = getGateGeometry('XNOR', 270, 125, 0.62);
    const gLt = getGateGeometry('AND', 270, 190, 0.62);
    const nB = getGateGeometry('NOT', 180, gGt.inBotY, 0.35);
    const nA = getGateGeometry('NOT', 180, gLt.inTopY, 0.35);

    return html`
      <svg viewBox="0 0 560 240" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.16)' }}>
        <text x="16" y="18" fill="#fbbf24" fontSize="10" fontWeight="bold">1-BIT MAGNITUDE COMPARATOR — IEEE GATES</text>
        ${SwitchBtn(16, 75, 'A', A)}
        ${SwitchBtn(16, 165, 'B', B)}

        <!-- A distribution -->
        <path d=${`M 68 75 L 110 75 L 110 ${gGt.inTopY} L ${gGt.inX} ${gGt.inTopY}`} fill="none" stroke=${wireCol(A)} strokeWidth="2" className=${wireCls(A)} />
        <circle cx="110" cy="75" r="3" fill=${wireCol(A)} />
        <path d=${`M 110 75 L 110 ${gEq.inTopY} L ${gEq.inX} ${gEq.inTopY}`} fill="none" stroke=${wireCol(A)} strokeWidth="2" className=${wireCls(A)} />
        <circle cx="110" cy=${gEq.inTopY} r="3" fill=${wireCol(A)} />
        <path d=${`M 110 ${gEq.inTopY} L 110 ${nA.inTopY} L ${nA.inX} ${nA.inTopY}`} fill="none" stroke=${wireCol(A)} strokeWidth="2" className=${wireCls(A)} />
        ${renderGateSymbol(nA, '')}
        <line x1=${nA.outX} y1=${nA.outY} x2=${gLt.inX} y2=${gLt.inTopY} stroke=${wireCol(A ^ 1)} strokeWidth="2" className=${wireCls(A ^ 1)} />

        <!-- B distribution -->
        <path d=${`M 68 165 L 135 165 L 135 ${gLt.inBotY} L ${gLt.inX} ${gLt.inBotY}`} fill="none" stroke=${wireCol(B)} strokeWidth="2" className=${wireCls(B)} />
        <circle cx="135" cy="165" r="3" fill=${wireCol(B)} />
        <path d=${`M 135 165 L 135 ${gEq.inBotY} L ${gEq.inX} ${gEq.inBotY}`} fill="none" stroke=${wireCol(B)} strokeWidth="2" className=${wireCls(B)} />
        <circle cx="135" cy=${gEq.inBotY} r="3" fill=${wireCol(B)} />
        <path d=${`M 135 ${gEq.inBotY} L 135 ${nB.inTopY} L ${nB.inX} ${nB.inTopY}`} fill="none" stroke=${wireCol(B)} strokeWidth="2" className=${wireCls(B)} />
        ${renderGateSymbol(nB, '')}
        <line x1=${nB.outX} y1=${nB.outY} x2=${gGt.inX} y2=${gGt.inBotY} stroke=${wireCol(B ^ 1)} strokeWidth="2" className=${wireCls(B ^ 1)} />

        ${renderGateSymbol(gGt, 'AND')}
        ${renderGateSymbol(gEq, 'XNOR')}
        ${renderGateSymbol(gLt, 'AND')}

        <line x1=${gGt.outX} y1=${gGt.outY} x2="435" y2=${gGt.outY} stroke=${wireCol(gt)} strokeWidth="2.4" className=${wireCls(gt)} />
        <line x1=${gEq.outX} y1=${gEq.outY} x2="435" y2=${gEq.outY} stroke=${wireCol(eq)} strokeWidth="2.4" className=${wireCls(eq)} />
        <line x1=${gLt.outX} y1=${gLt.outY} x2="435" y2=${gLt.outY} stroke=${wireCol(lt)} strokeWidth="2.4" className=${wireCls(lt)} />
        ${LedOut(450, gGt.outY, 'A>B', gt)}
        ${LedOut(450, gEq.outY, 'A=B', eq)}
        ${LedOut(450, gLt.outY, 'A<B', lt)}
      </svg>
    `;
  }

  // 7. Sequential circuits visualization
  if (circuitId === 'FLIP_FLOP' || circuitId === 'COUNTER_4BIT' || circuitId === 'SHIFT_REGISTER_4BIT') {
    const bits = seqState.bits || [seqState.Q || 0, 0, 0, 0];
    return html`
      <svg viewBox="0 0 540 190" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.16)' }}>
        <rect x="115" y="28" width="310" height="132" rx="12" fill="rgba(139,92,246,0.14)" stroke="#8b5cf6" strokeWidth="2.2" />
        <polygon points="115,122 129,130 115,138" fill="none" stroke="#fbbf24" strokeWidth="2" />
        <text x="136" y="134" fill="#fbbf24" fontSize="10">CLK</text>
        <text x="270" y="56" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="bold">${circuitId.replace(/_/g, ' ')}</text>
        <text x="270" y="76" textAnchor="middle" fill="#a78bfa" fontSize="11">Clock-Synchronized State Register</text>
        ${circuitId === 'FLIP_FLOP'
          ? html`
              ${LedOut(200, 118, 'Q', seqState.Q || 0)}
              ${LedOut(310, 118, 'Q\u0304', (seqState.Q || 0) ^ 1)}
            `
          : bits.map((b, idx) => LedOut(152 + idx * 72, 118, `Q${3 - idx}`, b))}
      </svg>
    `;
  }

  // 8. Combinational MSI Block (MUX, DEMUX, ENCODER, DECODER, 4-BIT COMPARATOR)
  const inKeys = Object.keys(inputs);
  const outKeys = Object.keys(outputs);
  const svgH = Math.max(220, Math.max(inKeys.length, outKeys.length) * 30 + 38);
  const msiTag = circuitId === 'MUX_2_1'
    ? `Selected D${inputs.S ? 1 : 0}`
    : circuitId.includes('MUX') && !circuitId.includes('DEMUX')
      ? `Selected D${(inputs.S1 ? 2 : 0) + (inputs.S0 ? 1 : 0)}`
      : circuitId === 'DEMUX_1_2'
        ? `Routed to Y${inputs.S ? 1 : 0}`
        : circuitId.includes('DEMUX')
          ? `Routed to Y${(inputs.S1 ? 2 : 0) + (inputs.S0 ? 1 : 0)}`
          : circuitId === 'DECODER_3_8'
            ? `Active Y${(inputs.A2 ? 4 : 0) + (inputs.A1 ? 2 : 0) + (inputs.A0 ? 1 : 0)}`
            : circuitId.includes('DECODER')
              ? `Active Y${(inputs.A1 ? 2 : 0) + (inputs.A0 ? 1 : 0)}`
              : circuitId === 'COMPARATOR_4BIT'
                ? `A=${internals.valA ?? 0} vs B=${internals.valB ?? 0}`
                : 'MSI Combinational Array';

  return html`
    <svg viewBox=${`0 0 560 ${svgH}`} className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.16)' }}>
      ${inKeys.map((k, idx) => {
        const y = 26 + idx * ((svgH - 42) / Math.max(1, inKeys.length));
        const val = inputs[k] ? 1 : 0;
        return html`
          <g key=${k}>
            ${SwitchBtn(16, y, k, val)}
            <line x1="68" y1=${y} x2="205" y2=${y} stroke=${wireCol(val)} strokeWidth="2.2" className=${wireCls(val)} />
          </g>
        `;
      })}

      <rect x="205" y="18" width="150" height=${svgH - 36} rx="12" fill="rgba(6,182,212,0.12)" stroke="#22d3ee" strokeWidth="2.4" />
      <text x="280" y=${svgH / 2 - 6} textAnchor="middle" fill="#e2e8f0" fontSize="12.5" fontWeight="bold">${circuitId.replace(/_/g, ' ')}</text>
      <text x="280" y=${svgH / 2 + 14} textAnchor="middle" fill="#34d399" fontSize="10">${msiTag}</text>

      ${outKeys.map((k, idx) => {
        const y = 30 + idx * ((svgH - 48) / Math.max(1, outKeys.length));
        const val = outputs[k] ? 1 : 0;
        return html`
          <g key=${k}>
            <line x1="355" y1=${y} x2="460" y2=${y} stroke=${wireCol(val)} strokeWidth="2.4" className=${wireCls(val)} />
            ${LedOut(474, y, k, val)}
          </g>
        `;
      })}
    </svg>
  `;
}

/**
 * Renders an interactive, IEEE-symbol multi-level digital logic circuit generated from a K-Map.
 */
export function GeneratedLogicCircuitSVG({ netlist, evalResult, inputValues = {}, onToggleInput }) {
  if (!netlist) return null;
  const signals = evalResult?.signals || {};
  const outVal = evalResult?.output ? 1 : 0;
  const wireCol = (b) => (b ? '#22d3ee' : '#475569');
  const wireCls = (b) => (b ? 'animate-current-flow' : '');

  if (netlist.isConstant) {
    const cVal = netlist.constantValue ? 1 : 0;
    return html`
      <svg viewBox="0 0 560 150" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.16)' }}>
        <text x="24" y="24" fill="#a78bfa" fontSize="11" fontWeight="bold">Constant Logic Realization: F = ${cVal}</text>
        ${netlist.vars.map((v, idx) => {
          const y = 46 + idx * 24;
          const val = inputValues[v] ? 1 : 0;
          return html`
            <g key=${v} className="circuit-node-interactive" onClick=${() => onToggleInput && onToggleInput(v)}>
              <rect x="20" y=${y - 10} width="52" height="20" rx="5" fill=${val ? 'rgba(6,182,212,0.2)' : '#1e293b'} stroke=${wireCol(val)} strokeWidth="1.6" />
              <text x="46" y=${y + 4} textAnchor="middle" fill=${wireCol(val)} fontSize="10" fontWeight="bold">${v}=${val}</text>
            </g>
          `;
        })}
        <line x1="180" y1="75" x2="430" y2="75" stroke=${wireCol(cVal)} strokeWidth="2.5" className=${wireCls(cVal)} />
        <rect x="145" y="60" width="90" height="30" rx="6" fill="rgba(16,185,129,0.15)" stroke=${cVal ? '#10b981' : '#64748b'} strokeWidth="2" />
        <text x="190" y="79" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">${cVal ? 'VCC (1)' : 'GND (0)'}</text>
        <circle cx="450" cy="75" r="14" fill=${cVal ? '#10b981' : '#1e293b'} stroke=${cVal ? '#34d399' : '#64748b'} strokeWidth="2.2" className=${cVal ? 'led-glow-green' : ''} />
        <text x="450" y="79" textAnchor="middle" fill=${cVal ? '#050914' : '#94a3b8'} fontSize="11" fontWeight="bold">${cVal}</text>
        <text x="472" y="79" fill=${cVal ? '#34d399' : '#94a3b8'} fontSize="12" fontWeight="bold">F=${cVal}</text>
      </svg>
    `;
  }

  const vars = netlist.vars;
  const invs = netlist.invertersNeeded || [];
  const gates = netlist.stage1Gates || [];
  const busCount = vars.length + invs.length;
  const gateSpacing = 62;
  const svgH = Math.max(220, Math.max(gates.length * gateSpacing + 56, vars.length * 46 + 48));
  const svgW = 680;
  const busStartX = 115;
  const busStep = 22;
  const busXMap = {};
  let bIdx = 0;
  vars.forEach((v) => { busXMap[v] = busStartX + (bIdx++) * busStep; });
  invs.forEach((v) => { busXMap[`${v}'`] = busStartX + (bIdx++) * busStep; });

  const s1X = Math.max(300, busStartX + busCount * busStep + 55);
  const s2X = 505;
  const s2Cy = svgH / 2;

  // Map stage2 gate geometry (handle single-gate bypass/NOT cleanly)
  const s2Type = netlist.stage2Gate.type === 'BUF' ? 'OR' : netlist.stage2Gate.type;
  const s2Geo = getGateGeometry(s2Type, s2X, s2Cy, 0.85);

  return html`
    <svg viewBox=${`0 0 ${svgW} ${svgH}`} className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.18)' }}>
      <text x="16" y="18" fill="#a78bfa" fontSize="10" fontWeight="bold">
        GENERATED ${netlist.realizationMode} DIGITAL CIRCUIT — F(${vars.join(',')}) = ${netlist.expression}
      </text>

      <!-- Input Switches & Vertical Bus Rails -->
      ${vars.map((v, idx) => {
        const y = 44 + idx * 42;
        const val = signals[v] ? 1 : 0;
        const bx = busXMap[v];
        const hasInv = invs.includes(v);
        const invBx = hasInv ? busXMap[`${v}'`] : null;
        const invVal = val ^ 1;
        const nGeo = hasInv ? getGateGeometry('NOT', bx + 8, y + 16, 0.34) : null;
        return html`
          <g key=${v}>
            <g className="circuit-node-interactive" onClick=${() => onToggleInput && onToggleInput(v)}>
              <rect x="14" y=${y - 12} width="54" height="24" rx="6"
                    fill=${val ? 'rgba(6,182,212,0.22)' : 'rgba(30,41,59,0.92)'}
                    stroke=${val ? '#22d3ee' : '#64748b'} strokeWidth="1.8" />
              <text x="41" y=${y + 4} textAnchor="middle" fill=${val ? '#22d3ee' : '#cbd5e1'} fontSize="11" fontWeight="bold">${v}=${val}</text>
            </g>
            <line x1="68" y1=${y} x2=${bx} y2=${y} stroke=${wireCol(val)} strokeWidth="2" className=${wireCls(val)} />
            <circle cx=${bx} cy=${y} r="2.6" fill=${wireCol(val)} />
            <line x1=${bx} y1=${y} x2=${bx} y2=${svgH - 18} stroke=${wireCol(val)} strokeWidth="1.4" strokeOpacity="0.65" />
            <text x=${bx} y=${svgH - 7} textAnchor="middle" fill=${wireCol(val)} fontSize="8.5">${v}</text>

            ${hasInv && html`
              <g>
                <path d=${`M ${bx} ${y + 16} L ${nGeo.inX} ${nGeo.inTopY}`} fill="none" stroke=${wireCol(val)} strokeWidth="1.5" />
                ${renderGateSymbol(nGeo, '')}
                <line x1=${nGeo.outX} y1=${nGeo.outY} x2=${invBx} y2=${nGeo.outY} stroke=${wireCol(invVal)} strokeWidth="1.5" />
                <circle cx=${invBx} cy=${nGeo.outY} r="2.4" fill=${wireCol(invVal)} />
                <line x1=${invBx} y1=${nGeo.outY} x2=${invBx} y2=${svgH - 18} stroke=${wireCol(invVal)} strokeWidth="1.4" strokeOpacity="0.65" />
                <text x=${invBx} y=${svgH - 7} textAnchor="middle" fill=${wireCol(invVal)} fontSize="8.5">${v}'</text>
              </g>
            `}
          </g>
        `;
      })}

      <!-- Stage 1 Gates -->
      ${gates.map((g, gi) => {
        const cy = 46 + gi * gateSpacing;
        const outBit = signals[g.id] ? 1 : 0;
        const drawType = g.type === 'BUF' ? 'AND' : g.type;
        const gGeo = getGateGeometry(drawType, s1X, cy, 0.65);
        const s2TargetY = gates.length === 1
          ? s2Geo.inTopY
          : s2Cy - 18 + (gi / Math.max(1, gates.length - 1)) * 36;

        return html`
          <g key=${g.id}>
            ${g.inputs.map((inpName, ii) => {
              const bx = busXMap[inpName];
              const bit = signals[inpName] ? 1 : 0;
              const pinY = g.inputs.length === 1
                ? cy
                : (cy - 12 + (ii / Math.max(1, g.inputs.length - 1)) * 24);
              return html`
                <g key=${inpName + ii}>
                  <circle cx=${bx} cy=${pinY} r="2.5" fill=${wireCol(bit)} />
                  <line x1=${bx} y1=${pinY} x2=${gGeo.inX} y2=${pinY} stroke=${wireCol(bit)} strokeWidth="1.7" className=${wireCls(bit)} />
                </g>
              `;
            })}
            ${g.type === 'BUF'
              ? html`
                  <rect x=${s1X} y=${cy - 12} width="54" height="24" rx="5" fill="rgba(6,182,212,0.14)" stroke=${wireCol(outBit)} strokeWidth="1.8" />
                  <text x=${s1X + 27} y=${cy + 4} textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontWeight="bold">${g.term}</text>
                `
              : renderGateSymbol(gGeo, g.type)}
            <path d=${`M ${g.type === 'BUF' ? s1X + 54 : gGeo.outX} ${cy} L ${s2X - 28} ${cy} L ${s2X - 28} ${s2TargetY} L ${netlist.stage2Gate.type === 'BUF' ? s2X : s2Geo.inX} ${s2TargetY}`}
                  fill="none" stroke=${wireCol(outBit)} strokeWidth="2" className=${wireCls(outBit)} />
          </g>
        `;
      })}

      <!-- Stage 2 Output Gate -->
      ${netlist.stage2Gate.type === 'BUF'
        ? html`
            <line x1=${s2X} y1=${s2Cy} x2="605" y2=${s2Cy} stroke=${wireCol(outVal)} strokeWidth="2.4" className=${wireCls(outVal)} />
          `
        : html`
            <g>
              ${renderGateSymbol(s2Geo, netlist.stage2Gate.type)}
              <line x1=${s2Geo.outX} y1=${s2Geo.outY} x2="605" y2=${s2Geo.outY} stroke=${wireCol(outVal)} strokeWidth="2.5" className=${wireCls(outVal)} />
            </g>
          `}

      <!-- Output LED F -->
      ${LedOut(620, netlist.stage2Gate.type === 'BUF' ? s2Cy : s2Geo.outY, 'F', outVal)}
    </svg>
  `;
}
