import { html } from '../../utilities/reactHtml.js';

export function DigitalSchematic({ circuitId, inputs = {}, outputs = {}, internals = {}, seqState = {}, onToggleInput }) {
  const wireCol = (bit) => (bit ? '#22d3ee' : '#475569');
  const wireCls = (bit) => (bit ? 'animate-current-flow' : '');

  const SwitchBtn = (x, y, name, val) => html`
    <g className="circuit-node-interactive" onClick=${() => onToggleInput && onToggleInput(name)}>
      <rect x=${x} y=${y - 13} width="46" height="26" rx="6"
            fill=${val ? 'rgba(6,182,212,0.22)' : 'rgba(30,41,59,0.9)'}
            stroke=${val ? '#22d3ee' : '#64748b'} strokeWidth="2" />
      <text x=${x + 23} y=${y + 4} textAnchor="middle" fill=${val ? '#22d3ee' : '#94a3b8'} fontSize="11" fontWeight="bold">
        ${name}=${val ? 1 : 0}
      </text>
    </g>
  `;

  const LedOut = (x, y, name, val) => html`
    <g>
      <circle cx=${x} cy=${y} r="12"
              fill=${val ? '#10b981' : '#1e293b'}
              stroke=${val ? '#34d399' : '#64748b'} strokeWidth="2.2"
              className=${val ? 'led-glow-green' : ''} />
      <text x=${x + 20} y=${y + 4} fill=${val ? '#34d399' : '#94a3b8'} fontSize="11" fontWeight="bold">
        ${name}=${val ? 1 : 0}
      </text>
    </g>
  `;

  // Full Adder explicit XOR + AND + OR gate diagram (as explicitly required in Section 9)
  if (circuitId === 'FULL_ADDER') {
    const A = inputs.A ? 1 : 0, B = inputs.B ? 1 : 0, Cin = inputs.Cin ? 1 : 0;
    const p1 = internals.A_xor_B || 0;
    const g1 = internals.A_and_B || 0;
    const g2 = internals.Cin_and_P || 0;
    const sum = outputs.Sum || 0, carry = outputs.Carry || 0;

    return html`
      <svg viewBox="0 0 605 225" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.14)' }}>
        ${SwitchBtn(12, 42, 'A', A)}
        ${SwitchBtn(12, 82, 'B', B)}
        ${SwitchBtn(12, 184, 'Cin', Cin)}

        <!-- Wires to XOR1 & AND1 (distinct colors for A and B with junction dots) -->
        <path d="M 58 42 L 155 42" fill="none" stroke=${wireCol(A)} strokeWidth="2.2" className=${wireCls(A)} />
        <path d="M 58 82 L 132 82 L 132 62 L 155 62" fill="none" stroke=${wireCol(B)} strokeWidth="2.2" className=${wireCls(B)} />
        <path d="M 105 42 L 105 134 L 160 134" fill="none" stroke=${wireCol(A)} strokeWidth="2" className=${wireCls(A)} />
        <circle cx="105" cy="42" r="3" fill=${wireCol(A)} />
        <path d="M 120 82 L 120 152 L 160 152" fill="none" stroke=${wireCol(B)} strokeWidth="2" className=${wireCls(B)} />
        <circle cx="120" cy="82" r="3" fill=${wireCol(B)} />

        <!-- XOR1 -->
        <rect x="155" y="30" width="66" height="44" rx="8" fill="rgba(139,92,246,0.18)" stroke="#a78bfa" strokeWidth="2" />
        <text x="188" y="56" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">XOR1</text>

        <!-- AND1 (A·B) -->
        <rect x="160" y="122" width="62" height="40" rx="6" fill="rgba(6,182,212,0.12)" stroke="#38bdf8" strokeWidth="2" />
        <text x="191" y="146" textAnchor="middle" fill="#e2e8f0" fontSize="11">AND1</text>

        <!-- Wire p1 (A⊕B) and Cin individually colored (Cin routed below AND1 cleanly) -->
        <path d="M 221 52 L 300 52" fill="none" stroke=${wireCol(p1)} strokeWidth="2.2" className=${wireCls(p1)} />
        <path d="M 248 52 L 248 102 L 300 102" fill="none" stroke=${wireCol(p1)} strokeWidth="2" className=${wireCls(p1)} />
        <circle cx="248" cy="52" r="3" fill=${wireCol(p1)} />
        <text x="234" y="45" fill="#94a3b8" fontSize="8">p1=${p1}</text>
        <path d="M 58 184 L 274 184 L 274 72 L 300 72" fill="none" stroke=${wireCol(Cin)} strokeWidth="2.2" className=${wireCls(Cin)} />
        <path d="M 274 120 L 300 120" fill="none" stroke=${wireCol(Cin)} strokeWidth="2" className=${wireCls(Cin)} />
        <circle cx="274" cy="120" r="3" fill=${wireCol(Cin)} />

        <!-- XOR2 (Sum) -->
        <rect x="300" y="38" width="66" height="44" rx="8" fill="rgba(139,92,246,0.22)" stroke="#a78bfa" strokeWidth="2" />
        <text x="333" y="64" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">XOR2</text>

        <!-- AND2 (Cin·(A⊕B)) -->
        <rect x="300" y="92" width="66" height="36" rx="6" fill="rgba(6,182,212,0.12)" stroke="#38bdf8" strokeWidth="2" />
        <text x="333" y="114" textAnchor="middle" fill="#e2e8f0" fontSize="11">AND2</text>
        <text x="385" y="103" fill="#94a3b8" fontSize="8">g2=${g2}</text>
        <text x="315" y="158" fill="#94a3b8" fontSize="8">g1=${g1}</text>

        <!-- OR1 (Carry = g1 + g2) -->
        <path d="M 366 110 L 405 110 L 405 135 L 425 135" fill="none" stroke=${wireCol(g2)} strokeWidth="2.2" className=${wireCls(g2)} />
        <path d="M 222 145 L 425 145" fill="none" stroke=${wireCol(g1)} strokeWidth="2.2" className=${wireCls(g1)} />
        <rect x="425" y="120" width="58" height="40" rx="10" fill="rgba(16,185,129,0.14)" stroke="#10b981" strokeWidth="2" />
        <text x="454" y="144" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">OR</text>

        <!-- Final Outputs -->
        <line x1="366" y1="60" x2="502" y2="60" stroke=${wireCol(sum)} strokeWidth="2.5" className=${wireCls(sum)} />
        <line x1="483" y1="140" x2="502" y2="140" stroke=${wireCol(carry)} strokeWidth="2.5" className=${wireCls(carry)} />
        ${LedOut(515, 60, 'Sum', sum)}
        ${LedOut(515, 140, 'Cout', carry)}
      </svg>
    `;
  }

  // Sequential circuits visualization
  if (circuitId === 'FLIP_FLOP' || circuitId === 'COUNTER_4BIT' || circuitId === 'SHIFT_REGISTER_4BIT') {
    const bits = seqState.bits || [seqState.Q || 0, 0, 0, 0];
    return html`
      <svg viewBox="0 0 540 190" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.14)' }}>
        <rect x="120" y="30" width="300" height="125" rx="12" fill="rgba(139,92,246,0.14)" stroke="#8b5cf6" strokeWidth="2.2" />
        <text x="270" y="58" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="bold">${circuitId.replace(/_/g, ' ')}</text>
        <text x="270" y="78" textAnchor="middle" fill="#a78bfa" fontSize="11">Clock-Synchronized State Register</text>
        ${circuitId === 'FLIP_FLOP'
          ? html`
              ${LedOut(200, 118, 'Q', seqState.Q || 0)}
              ${LedOut(310, 118, "Q'", (seqState.Q || 0) ^ 1)}
            `
          : bits.map((b, idx) => LedOut(155 + idx * 72, 118, `Q${3 - idx}`, b))}
      </svg>
    `;
  }

  // Half Adder (XOR + AND) & Half Subtractor (XOR + A'·B)
  if (circuitId === 'HALF_ADDER' || circuitId === 'HALF_SUBTRACTOR') {
    const isSub = circuitId === 'HALF_SUBTRACTOR';
    const A = inputs.A ? 1 : 0, B = inputs.B ? 1 : 0;
    const out1 = isSub ? (outputs.Diff || 0) : (outputs.Sum || 0);
    const out2 = isSub ? (outputs.Borrow || 0) : (outputs.Carry || 0);
    return html`
      <svg viewBox="0 0 540 200" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.14)' }}>
        ${SwitchBtn(16, 48, 'A', A)}
        ${SwitchBtn(16, 128, 'B', B)}
        <path d="M 62 48 L 195 48" fill="none" stroke=${wireCol(A)} strokeWidth="2.2" className=${wireCls(A)} />
        <path d="M 62 128 L 135 128 L 135 68 L 195 68" fill="none" stroke=${wireCol(B)} strokeWidth="2.2" className=${wireCls(B)} />
        <path d="M 105 48 L 105 128 L 195 128" fill="none" stroke=${wireCol(A)} strokeWidth="2" className=${wireCls(A)} />
        <circle cx="105" cy="48" r="3" fill=${wireCol(A)} />
        <path d="M 135 128 L 135 152 L 195 152" fill="none" stroke=${wireCol(B)} strokeWidth="2" className=${wireCls(B)} />
        <circle cx="135" cy="128" r="3" fill=${wireCol(B)} />
        <rect x="195" y="34" width="84" height="48" rx="8" fill="rgba(139,92,246,0.18)" stroke="#a78bfa" strokeWidth="2" />
        <text x="237" y="62" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="bold">XOR</text>
        ${isSub ? html`<circle cx="187" cy="128" r="6" fill="#050914" stroke=${wireCol(A ^ 1)} strokeWidth="2" /><text x="172" y="122" fill="#f59e0b" fontSize="9">A'</text>` : null}
        <rect x="195" y="114" width="84" height="48" rx="8" fill="rgba(6,182,212,0.14)" stroke="#38bdf8" strokeWidth="2" />
        <text x="237" y="142" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="bold">AND</text>
        <line x1="279" y1="58" x2="435" y2="58" stroke=${wireCol(out1)} strokeWidth="2.5" className=${wireCls(out1)} />
        <line x1="279" y1="138" x2="435" y2="138" stroke=${wireCol(out2)} strokeWidth="2.5" className=${wireCls(out2)} />
        ${LedOut(448, 58, isSub ? 'Diff' : 'Sum', out1)}
        ${LedOut(448, 138, isSub ? 'Bout' : 'Carry', out2)}
      </svg>
    `;
  }

  // Full Subtractor explicit gate schematic
  if (circuitId === 'FULL_SUBTRACTOR') {
    const A = inputs.A ? 1 : 0, B = inputs.B ? 1 : 0, Bin = inputs.Bin ? 1 : 0;
    const p1 = A ^ B;
    const b1 = (!A && B) ? 1 : 0;
    const b2 = (!p1 && Bin) ? 1 : 0;
    const diff = outputs.Diff || 0, bout = outputs.Bout || 0;
    return html`
      <svg viewBox="0 0 605 225" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.14)' }}>
        ${SwitchBtn(12, 42, 'A', A)}
        ${SwitchBtn(12, 82, 'B', B)}
        ${SwitchBtn(12, 184, 'Bin', Bin)}
        <path d="M 58 42 L 155 42" fill="none" stroke=${wireCol(A)} strokeWidth="2.2" />
        <path d="M 58 82 L 132 82 L 132 62 L 155 62" fill="none" stroke=${wireCol(B)} strokeWidth="2.2" />
        <path d="M 105 42 L 105 138 L 152 138" fill="none" stroke=${wireCol(A)} strokeWidth="2" />
        <circle cx="105" cy="42" r="3" fill=${wireCol(A)} />
        <path d="M 132 82 L 132 156 L 160 156" fill="none" stroke=${wireCol(B)} strokeWidth="2" />
        <circle cx="132" cy="82" r="3" fill=${wireCol(B)} />
        <rect x="155" y="30" width="66" height="44" rx="8" fill="rgba(139,92,246,0.18)" stroke="#a78bfa" strokeWidth="2" />
        <text x="188" y="56" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">XOR1</text>
        <circle cx="154" cy="138" r="5" fill="#050914" stroke="#f59e0b" strokeWidth="2" />
        <rect x="160" y="125" width="62" height="40" rx="6" fill="rgba(6,182,212,0.12)" stroke="#38bdf8" strokeWidth="2" />
        <text x="191" y="149" textAnchor="middle" fill="#e2e8f0" fontSize="10">A'·B AND</text>
        <path d="M 221 52 L 300 52" fill="none" stroke=${wireCol(p1)} strokeWidth="2.2" />
        <path d="M 248 52 L 248 102 L 292 102" fill="none" stroke=${wireCol(p1)} strokeWidth="2" />
        <circle cx="248" cy="52" r="3" fill=${wireCol(p1)} />
        <path d="M 58 184 L 274 184 L 274 72 L 300 72" fill="none" stroke=${wireCol(Bin)} strokeWidth="2.2" />
        <path d="M 272 120 L 300 120" fill="none" stroke=${wireCol(Bin)} strokeWidth="2" />
        <circle cx="294" cy="102" r="5" fill="#050914" stroke="#f59e0b" strokeWidth="2" />
        <rect x="300" y="38" width="66" height="44" rx="8" fill="rgba(139,92,246,0.22)" stroke="#a78bfa" strokeWidth="2" />
        <text x="333" y="64" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">XOR2</text>
        <rect x="300" y="92" width="66" height="36" rx="6" fill="rgba(6,182,212,0.12)" stroke="#38bdf8" strokeWidth="2" />
        <text x="333" y="114" textAnchor="middle" fill="#e2e8f0" fontSize="10">(A⊕B)'·Bin</text>
        <path d="M 366 110 L 405 110 L 405 135 L 425 135" fill="none" stroke=${wireCol(b2)} strokeWidth="2.2" />
        <path d="M 222 145 L 425 145" fill="none" stroke=${wireCol(b1)} strokeWidth="2.2" />
        <rect x="425" y="120" width="58" height="40" rx="10" fill="rgba(16,185,129,0.14)" stroke="#10b981" strokeWidth="2" />
        <text x="454" y="144" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">OR</text>
        <line x1="366" y1="60" x2="502" y2="60" stroke=${wireCol(diff)} strokeWidth="2.5" className=${wireCls(diff)} />
        <line x1="483" y1="140" x2="502" y2="140" stroke=${wireCol(bout)} strokeWidth="2.5" className=${wireCls(bout)} />
        ${LedOut(515, 60, 'Diff', diff)}
        ${LedOut(515, 140, 'Bout', bout)}
      </svg>
    `;
  }

  // IEEE-style Basic Logic Gates (AND, OR, NOT, NAND, NOR, XOR, XNOR)
  if (circuitId.endsWith('_GATE')) {
    const inKeys = Object.keys(inputs);
    const outKeys = Object.keys(outputs);
    const outVal = outputs[outKeys[0]] ? 1 : 0;
    const isInv = circuitId === 'NOT_GATE' || circuitId === 'NAND_GATE' || circuitId === 'NOR_GATE' || circuitId === 'XNOR_GATE';
    const isXor = circuitId === 'XOR_GATE' || circuitId === 'XNOR_GATE';
    const isOr = circuitId === 'OR_GATE' || circuitId === 'NOR_GATE' || isXor;
    return html`
      <svg viewBox="0 0 540 190" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.14)' }}>
        ${inKeys.map((k, idx) => {
          const y = inKeys.length === 1 ? 95 : idx === 0 ? 72 : 118;
          const val = inputs[k] ? 1 : 0;
          return html`
            <g key=${k}>
              ${SwitchBtn(28, y, k, val)}
              <line x1="74" y1=${y} x2=${isOr ? 228 : 220} y2=${y} stroke=${wireCol(val)} strokeWidth="2.4" className=${wireCls(val)} />
            </g>
          `;
        })}
        ${circuitId === 'NOT_GATE'
          ? html`<polygon points="220,60 220,130 292,95" fill="rgba(6,182,212,0.14)" stroke="#22d3ee" strokeWidth="2.4" />`
          : isOr
            ? html`
                ${isXor ? html`<path d="M 210 58 Q 228 95 210 132" fill="none" stroke="#a78bfa" strokeWidth="2.4" />` : null}
                <path d="M 222 58 Q 240 95 222 132 L 265 132 Q 300 128 312 95 Q 300 62 265 58 Z" fill="rgba(139,92,246,0.15)" stroke="#a78bfa" strokeWidth="2.4" />
              `
            : html`<path d="M 220 58 L 268 58 A 37 37 0 0 1 268 132 L 220 132 Z" fill="rgba(6,182,212,0.14)" stroke="#22d3ee" strokeWidth="2.4" />`}
        ${isInv ? html`<circle cx=${circuitId === 'NOT_GATE' ? 300 : isOr ? 320 : 313} cy="95" r="7" fill="#050914" stroke="#f59e0b" strokeWidth="2.2" />` : null}
        <text x="262" y="155" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold">${circuitId.replace('_', ' ')}</text>
        <line x1=${isInv ? (circuitId === 'NOT_GATE' ? 307 : isOr ? 327 : 320) : (isOr ? 312 : 305)} y1="95" x2="430" y2="95" stroke=${wireCol(outVal)} strokeWidth="2.6" className=${wireCls(outVal)} />
        ${LedOut(445, 95, outKeys[0] || 'Y', outVal)}
      </svg>
    `;
  }

  // Combinational MSI Block (MUX, DEMUX, ENCODER, DECODER, COMPARATOR, etc.) with real channel details
  const inKeys = Object.keys(inputs);
  const outKeys = Object.keys(outputs);
  const msiTag = circuitId.includes('MUX') && !circuitId.includes('DEMUX')
    ? `Selected I${(inputs.S1 ? 2 : 0) + (inputs.S0 ? 1 : 0)}`
    : circuitId.includes('DEMUX')
      ? `Routed to Y${(inputs.S1 ? 2 : 0) + (inputs.S0 ? 1 : 0)}`
      : circuitId.includes('DECODER')
        ? `Active Y${(inputs.A ? 2 : 0) + (inputs.B ? 1 : 0)}`
        : 'MSI Combinational Array';

  return html`
    <svg viewBox="0 0 540 205" className="w-full h-auto svg-schematic rounded-lg" style=${{ background: '#050914', border: '1px solid rgba(56,189,248,0.14)' }}>
      ${inKeys.map((k, idx) => {
        const y = 26 + idx * Math.min(30, 155 / Math.max(1, inKeys.length));
        const val = inputs[k] ? 1 : 0;
        return html`
          <g key=${k}>
            ${SwitchBtn(18, y, k, val)}
            <line x1="64" y1=${y} x2="205" y2=${y} stroke=${wireCol(val)} strokeWidth="2.2" className=${wireCls(val)} />
          </g>
        `;
      })}

      <rect x="205" y="24" width="140" height="156" rx="12" fill="rgba(6,182,212,0.12)" stroke="#22d3ee" strokeWidth="2.4" />
      <text x="275" y="92" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="bold">${circuitId.replace(/_/g, ' ')}</text>
      <text x="275" y="114" textAnchor="middle" fill="#34d399" fontSize="10">${msiTag}</text>

      ${outKeys.map((k, idx) => {
        const y = 55 + idx * Math.min(36, 130 / Math.max(1, outKeys.length));
        const val = outputs[k] ? 1 : 0;
        return html`
          <g key=${k}>
            <line x1="345" y1=${y} x2="455" y2=${y} stroke=${wireCol(val)} strokeWidth="2.5" className=${wireCls(val)} />
            ${LedOut(468, y, k, val)}
          </g>
        `;
      })}
    </svg>
  `;
}
