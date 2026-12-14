export const DIGITAL_CIRCUIT_DEFS = [
  {
    id: 'AND', name: 'AND Gate', group: 'Fundamental Logic Gates',
    inputs: ['A', 'B'], outputs: ['Y'], formula: 'Y = A · B',
    ic: '74HC08 (Quad 2-Input AND)',
    principle: 'Outputs HIGH (1) if and only if BOTH inputs A and B are HIGH (1). Analogous to two switches wired in series.',
    applications: ['Hardware safety interlocks', 'Clock-enable gating', 'Address decoding & bit masking']
  },
  {
    id: 'OR', name: 'OR Gate', group: 'Fundamental Logic Gates',
    inputs: ['A', 'B'], outputs: ['Y'], formula: 'Y = A + B',
    ic: '74HC32 (Quad 2-Input OR)',
    principle: 'Outputs HIGH (1) whenever AT LEAST ONE input (A or B or both) is HIGH (1). Analogous to two switches wired in parallel.',
    applications: ['Multi-sensor alarm triggers', 'Interrupt request combining', 'Fault aggregation buses']
  },
  {
    id: 'NOT', name: 'NOT Gate (Inverter)', group: 'Fundamental Logic Gates',
    inputs: ['A'], outputs: ['Y'], formula: 'Y = A\u0304',
    ic: '74HC04 (Hex Inverter)',
    principle: 'Single-input inverter producing the logical complement of A: HIGH (1) becomes LOW (0) and LOW (0) becomes HIGH (1).',
    applications: ['Active-LOW reset/enable generation', 'Signal level inversion', 'Ring oscillator & clock buffering']
  },
  {
    id: 'NAND', name: 'NAND Gate (Universal)', group: 'Fundamental Logic Gates',
    inputs: ['A', 'B'], outputs: ['Y'], formula: 'Y = (A · B)\u0304',
    ic: '74HC00 (Quad 2-Input NAND)',
    principle: 'Equivalent to an AND gate followed by a NOT inverter. Outputs LOW (0) ONLY when both inputs A and B are HIGH (1). Functionally complete.',
    applications: ['Universal gate synthesis of all Boolean logic', 'Active-LOW memory chip-select decoding', 'SR NAND latch memory cells']
  },
  {
    id: 'NOR', name: 'NOR Gate (Universal)', group: 'Fundamental Logic Gates',
    inputs: ['A', 'B'], outputs: ['Y'], formula: 'Y = (A + B)\u0304',
    ic: '74HC02 (Quad 2-Input NOR)',
    principle: 'Equivalent to an OR gate followed by a NOT inverter. Outputs HIGH (1) ONLY when both inputs A and B are LOW (0). Functionally complete.',
    applications: ['Universal NOR-only ASIC/CMOS logic synthesis', 'SR NOR latch bistable memory', 'Zero-detection status flags']
  },
  {
    id: 'XOR', name: 'XOR Gate', group: 'Fundamental Logic Gates',
    inputs: ['A', 'B'], outputs: ['Y'], formula: 'Y = A ⊕ B',
    ic: '74HC86 (Quad 2-Input XOR)',
    principle: 'Exclusive-OR outputs HIGH (1) when inputs DIFFER (A ≠ B) and LOW (0) when inputs match. Implements modulo-2 addition.',
    applications: ['Half/Full Adder Sum computation', 'Even/Odd parity generators & checkers', 'Controlled binary inverter & phase detector']
  },
  {
    id: 'XNOR', name: 'XNOR Gate', group: 'Fundamental Logic Gates',
    inputs: ['A', 'B'], outputs: ['Y'], formula: 'Y = (A ⊕ B)\u0304',
    ic: '74HC266 (Quad 2-Input XNOR)',
    principle: 'Equivalence (coincidence) gate outputting HIGH (1) when both inputs are EQUAL (both 0 or both 1).',
    applications: ['1-bit & multi-bit magnitude equality comparators', 'Error-detection matching', 'Lock-in phase comparison']
  },
  {
    id: 'NOT_USING_NAND', name: 'NOT using NAND', group: 'Universal Gate Implementations',
    inputs: ['A'], outputs: ['Y'], formula: 'Y = (A · A)\u0304 = A\u0304',
    ic: '1 × 74HC00 NAND Gate',
    principle: 'Tying both inputs of a NAND gate to input A forces (A · A)\u0304 = A\u0304, realizing a single-input inverter.',
    applications: ['Minimizing IC types on PCB using only 74HC00 quad NAND chips']
  },
  {
    id: 'AND_USING_NAND', name: 'AND using NAND', group: 'Universal Gate Implementations',
    inputs: ['A', 'B'], outputs: ['Y'], formula: 'Y = ((A · B)\u0304 · (A · B)\u0304)\u0304 = A · B',
    ic: '2 × 74HC00 NAND Gates',
    principle: 'First NAND produces (A · B)\u0304; second tied-input NAND inverts it back to A · B.',
    applications: ['Synthesizing AND logic in pure NAND-NAND arrays']
  },
  {
    id: 'OR_USING_NAND', name: 'OR using NAND', group: 'Universal Gate Implementations',
    inputs: ['A', 'B'], outputs: ['Y'], formula: 'Y = (A\u0304 · B\u0304)\u0304 = A + B',
    ic: '3 × 74HC00 NAND Gates',
    principle: 'By De Morgan’s Theorem, inverting A and B with two NAND inverters and feeding them into a third NAND yields (A\u0304 · B\u0304)\u0304 = A + B.',
    applications: ['Implementing SOP OR stage purely with NAND gates']
  },
  {
    id: 'NOT_USING_NOR', name: 'NOT using NOR', group: 'Universal Gate Implementations',
    inputs: ['A'], outputs: ['Y'], formula: 'Y = (A + A)\u0304 = A\u0304',
    ic: '1 × 74HC02 NOR Gate',
    principle: 'Tying both inputs of a NOR gate to input A forces (A + A)\u0304 = A\u0304, acting as an inverter.',
    applications: ['Minimizing IC types using only 74HC02 quad NOR chips']
  },
  {
    id: 'OR_USING_NOR', name: 'OR using NOR', group: 'Universal Gate Implementations',
    inputs: ['A', 'B'], outputs: ['Y'], formula: 'Y = ((A + B)\u0304 + (A + B)\u0304)\u0304 = A + B',
    ic: '2 × 74HC02 NOR Gates',
    principle: 'First NOR computes (A + B)\u0304; second tied-input NOR inverts the output to recover A + B.',
    applications: ['Synthesizing OR logic in pure NOR-NOR arrays']
  },
  {
    id: 'AND_USING_NOR', name: 'AND using NOR', group: 'Universal Gate Implementations',
    inputs: ['A', 'B'], outputs: ['Y'], formula: 'Y = (A\u0304 + B\u0304)\u0304 = A · B',
    ic: '3 × 74HC02 NOR Gates',
    principle: 'By De Morgan’s Theorem, inverting A and B with two NOR inverters and feeding them into a third NOR yields (A\u0304 + B\u0304)\u0304 = A · B.',
    applications: ['Implementing POS AND stage purely with NOR gates']
  },
  { id: 'HALF_ADDER', name: 'Half Adder', group: 'Arithmetic Circuits', inputs: ['A', 'B'], outputs: ['Sum', 'Carry'], formula: 'Sum = A ⊕ B, Carry = A · B' },
  { id: 'FULL_ADDER', name: 'Full Adder', group: 'Arithmetic Circuits', inputs: ['A', 'B', 'Cin'], outputs: ['Sum', 'Carry'], formula: 'Sum = A ⊕ B ⊕ Cin, Carry = A·B + A·Cin + B·Cin' },
  { id: 'HALF_SUBTRACTOR', name: 'Half Subtractor', group: 'Arithmetic Circuits', inputs: ['A', 'B'], outputs: ['Diff', 'Borrow'], formula: 'Diff = A ⊕ B, Borrow = A\u0304 · B' },
  { id: 'FULL_SUBTRACTOR', name: 'Full Subtractor', group: 'Arithmetic Circuits', inputs: ['A', 'B', 'Bin'], outputs: ['Diff', 'Bout'], formula: 'Diff = A ⊕ B ⊕ Bin, Bout = A\u0304·B + (A ⊕ B)\u0304·Bin' },
  { id: 'MUX_2_1', name: '2:1 Multiplexer', group: 'Combinational MSI', inputs: ['D0', 'D1', 'S'], outputs: ['Y'], formula: 'Y = S\u0304·D0 + S·D1', ic: '74HC157 (Quad 2:1 MUX)' },
  { id: 'MUX_4_1', name: '4:1 Multiplexer', group: 'Combinational MSI', inputs: ['D0', 'D1', 'D2', 'D3', 'S1', 'S0'], outputs: ['Y'], formula: 'Y = S1\u0304·S0\u0304·D0 + S1\u0304·S0·D1 + S1·S0\u0304·D2 + S1·S0·D3', ic: '74HC153 (Dual 4:1 MUX)' },
  { id: 'DEMUX_1_2', name: '1:2 Demultiplexer', group: 'Combinational MSI', inputs: ['Din', 'S'], outputs: ['Y0', 'Y1'], formula: 'Y0 = S\u0304·Din, Y1 = S·Din', ic: '74HC139 (1/2 Dual DEMUX)' },
  { id: 'DEMUX_1_4', name: '1:4 Demultiplexer', group: 'Combinational MSI', inputs: ['Din', 'S1', 'S0'], outputs: ['Y0', 'Y1', 'Y2', 'Y3'], formula: 'Yi = Din when (S1S0) = i', ic: '74HC139 (Dual 2-to-4 DEMUX)' },
  { id: 'ENCODER_4_2', name: '4:2 Priority Encoder', group: 'Combinational MSI', inputs: ['I3', 'I2', 'I1', 'I0'], outputs: ['Y1', 'Y0', 'V'], formula: 'Y1 = I3 + I2, Y0 = I3 + I2\u0304·I1' },
  { id: 'DECODER_2_4', name: '2:4 Line Decoder', group: 'Combinational MSI', inputs: ['E', 'A1', 'A0'], outputs: ['Y0', 'Y1', 'Y2', 'Y3'], formula: 'Yi = E · m_i(A1, A0)', ic: '74HC139 (Active-HIGH eq.)' },
  { id: 'DECODER_3_8', name: '3:8 Line Decoder', group: 'Combinational MSI', inputs: ['E', 'A2', 'A1', 'A0'], outputs: ['Y0', 'Y1', 'Y2', 'Y3', 'Y4', 'Y5', 'Y6', 'Y7'], formula: 'Yi = E · m_i(A2, A1, A0)', ic: '74HC138 (3-to-8 Decoder)' },
  { id: 'COMPARATOR_1BIT', name: '1-Bit Magnitude Comparator', group: 'Combinational MSI', inputs: ['A', 'B'], outputs: ['GT', 'EQ', 'LT'], formula: 'A>B = A·B\u0304, A=B = (A ⊕ B)\u0304, A<B = A\u0304·B' },
  { id: 'COMPARATOR_4BIT', name: '4-Bit Binary Comparator', group: 'Combinational MSI', inputs: ['A3', 'A2', 'A1', 'A0', 'B3', 'B2', 'B1', 'B0'], outputs: ['GT', 'EQ', 'LT'], formula: 'EQ = Π(Ai ⊙ Bi), GT = A3B3\u0304 + x3A2B2\u0304 + ...', ic: '74HC85 (4-Bit Magnitude Comparator)' },
  { id: 'FLIP_FLOP', name: 'Flip-Flops (SR / JK / D / T)', group: 'Sequential Circuits', inputs: [], outputs: ['Q', 'Q\u0304'], formula: 'Edge/Clock-triggered bistable memory' },
  { id: 'COUNTER_4BIT', name: '4-Bit Counter (Up/Down/MOD-N)', group: 'Sequential Circuits', inputs: [], outputs: ['Q3', 'Q2', 'Q1', 'Q0'], formula: 'Q(n+1) = (Q(n) ± 1) mod N' },
  { id: 'SHIFT_REGISTER_4BIT', name: '4-Bit Shift Register (SISO/SIPO/PISO/PIPO)', group: 'Sequential Circuits', inputs: [], outputs: ['Q3', 'Q2', 'Q1', 'Q0'], formula: 'Serial/Parallel Data Shifting on CLK' }
];

export function evaluateCombinational(circuitId, inputs = {}) {
  const b = (k) => (inputs[k] ? 1 : 0);
  const A = b('A'), B = b('B'), Cin = b('Cin'), Bin = b('Bin');

  switch (circuitId) {
    case 'AND': return { outputs: { Y: A & B }, internals: {} };
    case 'OR': return { outputs: { Y: A | B }, internals: {} };
    case 'NOT': return { outputs: { Y: A ^ 1 }, internals: {} };
    case 'NAND': return { outputs: { Y: (A & B) ^ 1 }, internals: { andOut: A & B } };
    case 'NOR': return { outputs: { Y: (A | B) ^ 1 }, internals: { orOut: A | B } };
    case 'XOR': return { outputs: { Y: A ^ B }, internals: {} };
    case 'XNOR': return { outputs: { Y: (A ^ B) ^ 1 }, internals: { xorOut: A ^ B } };
    case 'NOT_USING_NAND': return { outputs: { Y: (A & A) ^ 1 }, internals: {} };
    case 'AND_USING_NAND': {
      const n1 = (A & B) ^ 1;
      return { outputs: { Y: (n1 & n1) ^ 1 }, internals: { n1 } };
    }
    case 'OR_USING_NAND': {
      const na = (A & A) ^ 1;
      const nb = (B & B) ^ 1;
      return { outputs: { Y: (na & nb) ^ 1 }, internals: { na, nb } };
    }
    case 'NOT_USING_NOR': return { outputs: { Y: (A | A) ^ 1 }, internals: {} };
    case 'OR_USING_NOR': {
      const n1 = (A | B) ^ 1;
      return { outputs: { Y: (n1 | n1) ^ 1 }, internals: { n1 } };
    }
    case 'AND_USING_NOR': {
      const na = (A | A) ^ 1;
      const nb = (B | B) ^ 1;
      return { outputs: { Y: (na | nb) ^ 1 }, internals: { na, nb } };
    }
    case 'HALF_ADDER': return { outputs: { Sum: A ^ B, Carry: A & B }, internals: {} };
    case 'FULL_ADDER': {
      const p1 = A ^ B;
      const g1 = A & B;
      const g2 = p1 & Cin;
      const g3 = A & Cin;
      const g4 = B & Cin;
      const sum = p1 ^ Cin;
      const carry = g1 | g3 | g4; // Identical to g1 | g2
      return {
        outputs: { Sum: sum, Carry: carry },
        internals: { A_xor_B: p1, A_and_B: g1, Cin_and_P: g2, A_and_Cin: g3, B_and_Cin: g4 }
      };
    }
    case 'HALF_SUBTRACTOR':
      return { outputs: { Diff: A ^ B, Borrow: (A ^ 1) & B }, internals: {} };
    case 'FULL_SUBTRACTOR': {
      const d1 = A ^ B;
      const b1 = (A ^ 1) & B;
      const b2 = (d1 ^ 1) & Bin;
      return {
        outputs: { Diff: d1 ^ Bin, Bout: b1 | b2 },
        internals: { A_xor_B: d1, b1, b2 }
      };
    }
    case 'MUX_2_1': {
      const sel = b('S');
      const y = sel === 0 ? b('D0') : b('D1');
      return { outputs: { Y: y }, internals: { selectedChannel: sel } };
    }
    case 'MUX_4_1': {
      const sel = (b('S1') << 1) | b('S0');
      const data = [b('D0'), b('D1'), b('D2'), b('D3')];
      return { outputs: { Y: data[sel] }, internals: { selectedChannel: sel } };
    }
    case 'DEMUX_1_2': {
      const sel = b('S');
      const d = b('Din');
      return {
        outputs: { Y0: sel === 0 ? d : 0, Y1: sel === 1 ? d : 0 },
        internals: { selectedChannel: sel }
      };
    }
    case 'DEMUX_1_4': {
      const sel = (b('S1') << 1) | b('S0');
      const d = b('Din');
      return {
        outputs: {
          Y0: sel === 0 ? d : 0,
          Y1: sel === 1 ? d : 0,
          Y2: sel === 2 ? d : 0,
          Y3: sel === 3 ? d : 0
        },
        internals: { selectedChannel: sel }
      };
    }
    case 'ENCODER_4_2': {
      const i3 = b('I3'), i2 = b('I2'), i1 = b('I1'), i0 = b('I0');
      const valid = i3 | i2 | i1 | i0;
      const y1 = i3 | i2;
      const y0 = i3 | ((i2 ^ 1) & i1);
      return { outputs: { Y1: y1, Y0: y0, V: valid }, internals: {} };
    }
    case 'DECODER_2_4': {
      const e = inputs.E === undefined ? 1 : b('E');
      const sel = (b('A1') << 1) | b('A0');
      return {
        outputs: {
          Y0: e && sel === 0 ? 1 : 0,
          Y1: e && sel === 1 ? 1 : 0,
          Y2: e && sel === 2 ? 1 : 0,
          Y3: e && sel === 3 ? 1 : 0
        },
        internals: { selectedChannel: sel }
      };
    }
    case 'DECODER_3_8': {
      const e = inputs.E === undefined ? 1 : b('E');
      const sel = (b('A2') << 2) | (b('A1') << 1) | b('A0');
      const outputs = {};
      for (let i = 0; i < 8; i++) outputs[`Y${i}`] = e && sel === i ? 1 : 0;
      return { outputs, internals: { selectedChannel: sel } };
    }
    case 'COMPARATOR_1BIT': {
      const gt = A & (B ^ 1);
      const eq = (A ^ B) ^ 1;
      const lt = (A ^ 1) & B;
      return {
        outputs: { GT: gt, EQ: eq, LT: lt },
        internals: { notA: A ^ 1, notB: B ^ 1 }
      };
    }
    case 'COMPARATOR_4BIT': {
      const valA = (b('A3') << 3) | (b('A2') << 2) | (b('A1') << 1) | b('A0');
      const valB = (b('B3') << 3) | (b('B2') << 2) | (b('B1') << 1) | b('B0');
      return {
        outputs: {
          GT: valA > valB ? 1 : 0,
          EQ: valA === valB ? 1 : 0,
          LT: valA < valB ? 1 : 0
        },
        internals: { valA, valB }
      };
    }
    default:
      return { outputs: {}, internals: {} };
  }
}

export function generateTruthTable(circuitId) {
  const def = DIGITAL_CIRCUIT_DEFS.find((d) => d.id === circuitId);
  if (!def || def.inputs.length === 0) return { headers: [], rows: [] };

  // Keep truth tables compact for 6-input MUX & 8-input Comparator
  if (circuitId === 'MUX_4_1') {
    return {
      headers: ['S1', 'S0', 'Y (Selected Output)'],
      rows: [
        { inputs: { S1: 0, S0: 0 }, outputs: { Y: 'D0' } },
        { inputs: { S1: 0, S0: 1 }, outputs: { Y: 'D1' } },
        { inputs: { S1: 1, S0: 0 }, outputs: { Y: 'D2' } },
        { inputs: { S1: 1, S0: 1 }, outputs: { Y: 'D3' } }
      ]
    };
  }
  if (circuitId === 'MUX_2_1') {
    return {
      headers: ['S', 'D0', 'D1', 'Y'],
      rows: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const S = (i >> 2) & 1, D0 = (i >> 1) & 1, D1 = i & 1;
        return { inputs: { S, D0, D1 }, outputs: { Y: S ? D1 : D0 } };
      })
    };
  }
  if (circuitId === 'COMPARATOR_4BIT') {
    return {
      headers: ['Condition (A[3:0] vs B[3:0])', 'GT (A>B)', 'EQ (A=B)', 'LT (A<B)'],
      rows: [
        { inputs: { Cond: 'A > B' }, outputs: { GT: 1, EQ: 0, LT: 0 } },
        { inputs: { Cond: 'A = B' }, outputs: { GT: 0, EQ: 1, LT: 0 } },
        { inputs: { Cond: 'A < B' }, outputs: { GT: 0, EQ: 0, LT: 1 } }
      ]
    };
  }

  const n = def.inputs.length;
  const rows = [];
  for (let i = 0; i < (1 << n); i++) {
    const inp = {};
    def.inputs.forEach((name, idx) => {
      inp[name] = (i >> (n - 1 - idx)) & 1;
    });
    const res = evaluateCombinational(circuitId, inp);
    rows.push({ inputs: inp, outputs: res.outputs });
  }
  return {
    headers: [...def.inputs, ...def.outputs],
    rows
  };
}

export function stepFlipFlop(type, { S = 0, R = 0, J = 0, K = 0, D = 0, T = 0 }, prevQ = 0) {
  let nextQ = prevQ;
  let status = 'Hold';
  switch (type) {
    case 'SR':
      if (S === 0 && R === 0) { nextQ = prevQ; status = 'No Change (Hold)'; }
      else if (S === 0 && R === 1) { nextQ = 0; status = 'Reset (Q=0)'; }
      else if (S === 1 && R === 0) { nextQ = 1; status = 'Set (Q=1)'; }
      else { nextQ = prevQ; status = 'INVALID / FORBIDDEN (S=1, R=1)'; }
      break;
    case 'JK':
      if (J === 0 && K === 0) { nextQ = prevQ; status = 'No Change (Hold)'; }
      else if (J === 0 && K === 1) { nextQ = 0; status = 'Reset (Q=0)'; }
      else if (J === 1 && K === 0) { nextQ = 1; status = 'Set (Q=1)'; }
      else { nextQ = prevQ ^ 1; status = 'Toggle (Edge-triggered prevents Race-Around)'; }
      break;
    case 'D':
      nextQ = D ? 1 : 0;
      status = `Data Latched (Q = D = ${nextQ})`;
      break;
    case 'T':
      nextQ = T ? (prevQ ^ 1) : prevQ;
      status = T ? 'Toggled' : 'Hold';
      break;
  }
  return { Q: nextQ, Qbar: nextQ ^ 1, status };
}

export function stepCounter(count, { direction = 'up', mod = 16 }) {
  const safeMod = Math.max(2, Math.min(16, Number(mod) || 16));
  if (direction === 'down') {
    return count <= 0 ? safeMod - 1 : (count - 1) % safeMod;
  }
  return (count + 1) % safeMod;
}

export function stepShiftRegister(bits = [0, 0, 0, 0], { mode = 'SISO', serialIn = 0, parallelIn = [0, 0, 0, 0], load = false }) {
  if (mode === 'PIPO' || (mode === 'PISO' && load)) {
    return parallelIn.slice(0, 4).map((x) => (x ? 1 : 0));
  }
  // Right shift: [Q3, Q2, Q1, Q0] -> [serialIn, Q3, Q2, Q1]
  return [serialIn ? 1 : 0, bits[0] ? 1 : 0, bits[1] ? 1 : 0, bits[2] ? 1 : 0];
}

export const PRACTICAL_DIGITAL_LIBRARY = [
  { num: 1, id: 'HALF_ADDER', circuitId: 'HALF_ADDER', name: 'Half Adder', ic: '74HC86 (XOR) + 74HC08 (AND)', formula: 'Sum = A ⊕ B, Carry = A · B', explanation: 'Adds two single-bit binary digits A and B without carry-in, generating Sum and Carry outputs.', practice: 'Set A=1, B=1 and verify Sum=0, Carry=1 (binary 10₂ = 2).' },
  { num: 2, id: 'FULL_ADDER', circuitId: 'FULL_ADDER', name: 'Full Adder', ic: '2×74HC86 + 2×74HC08 + 74HC32', formula: 'Sum = A ⊕ B ⊕ Cin, Carry = AB + ACin + BCin', explanation: 'Adds three 1-bit inputs (A, B, Cin) by cascading two half-adders and an OR gate for Carry-out.', practice: 'Test A=1, B=1, Cin=1 to observe Sum=1 and Carry=1 (11₂ = 3).' },
  { num: 3, id: 'HALF_SUBTRACTOR', circuitId: 'HALF_SUBTRACTOR', name: 'Half Subtractor', ic: '74HC86 + 74HC04 + 74HC08', formula: 'Diff = A ⊕ B, Borrow = A\u0304 · B', explanation: 'Subtracts subtrahend bit B from minuend bit A, generating Difference and Borrow.', practice: 'Set A=0, B=1 and verify Diff=1 and Borrow=1.' },
  { num: 4, id: 'FULL_SUBTRACTOR', circuitId: 'FULL_SUBTRACTOR', name: 'Full Subtractor', ic: '2×74HC86 + 74HC04 + 74HC08 + 74HC32', formula: 'Diff = A ⊕ B ⊕ Bin, Bout = A\u0304·B + (A⊕B)\u0304·Bin', explanation: 'Subtracts B and incoming borrow Bin from A across multi-bit arithmetic stages.', practice: 'Verify A=0, B=1, Bin=1 produces Diff=0, Bout=1.' },
  { num: 5, id: 'MUX_2_1', circuitId: 'MUX_2_1', name: '2:1 Multiplexer', ic: '74HC157 (Quad 2:1 MUX)', formula: 'Y = S\u0304·D0 + S·D1', explanation: 'Routes D0 to Y when select S=0, or routes D1 to Y when S=1.', practice: 'Set D0=1, D1=0 and toggle S between 0 and 1 to watch Y switch.' },
  { num: 6, id: 'MUX_4_1', circuitId: 'MUX_4_1', name: '4:1 Multiplexer', ic: '74HC153 (Dual 4:1 MUX)', formula: 'Y = S1\u0304S0\u0304D0 + S1\u0304S0D1 + S1S0\u0304D2 + S1S0D3', explanation: 'Uses 2 select lines (S1, S0) to choose one of four data channels D0..D3.', practice: 'Set D2=1 (all others 0) and select S1=1, S0=0 to route D2 to Y.' },
  { num: 7, id: 'DEMUX_1_2', circuitId: 'DEMUX_1_2', name: '1:2 Demultiplexer', ic: '74HC139 (1-to-2 Mode)', formula: 'Y0 = S\u0304·Din, Y1 = S·Din', explanation: 'Steers a single data input Din to either output Y0 (S=0) or Y1 (S=1).', practice: 'Keep Din=1 and flip S=0 → Y0=1, S=1 → Y1=1.' },
  { num: 8, id: 'DECODER_2_4', circuitId: 'DECODER_2_4', name: '2-to-4 Decoder', ic: '74HC139 (Dual 2:4 Decoder)', formula: 'Yi = E · m_i(A1, A0)', explanation: 'Decodes 2-bit address (A1, A0) into 4 mutually exclusive minterm outputs when Enable E=1.', practice: 'Set E=1, A1=1, A0=0 and verify only Y2 lights up.' },
  { num: 9, id: 'DECODER_3_8', circuitId: 'DECODER_3_8', name: '3-to-8 Decoder', ic: '74HC138 (3-to-8 Line Decoder)', formula: 'Yi = E · m_i(A2, A1, A0)', explanation: 'Converts a 3-bit binary address (000–111) into 8 decoded output lines Y0..Y7.', practice: 'Set E=1 and A2=1, A1=0, A0=1 (binary 5) to activate Y5.' },
  { num: 10, id: 'COMPARATOR_4BIT', circuitId: 'COMPARATOR_4BIT', name: '4-bit Binary Comparator', ic: '74HC85 (4-Bit Magnitude Comparator)', formula: 'GT (A>B), EQ (A=B), LT (A<B)', explanation: 'Compares two 4-bit unsigned words A[3:0] and B[3:0], asserting GT, EQ, or LT.', practice: 'Set A=1010 (10) and B=1010 (10) to verify EQ=1; raise A to 12 to verify GT=1.' },
  { num: 11, id: 'SR_FF', circuitId: 'FLIP_FLOP', seqType: 'SR', name: 'SR Flip-Flop', ic: '74HC00 / 74HC02 Cross-Coupled Latch', formula: 'Q(n+1) = S + R\u0304·Q(n)  (S·R = 0)', explanation: 'Bistable SET-RESET memory element. S=1 sets Q=1; R=1 resets Q=0; S=R=1 is forbidden.', practice: 'Set S=1, R=0 and pulse CLK to latch Q=1, then hold with S=0, R=0.' },
  { num: 12, id: 'JK_FF', circuitId: 'FLIP_FLOP', seqType: 'JK', name: 'JK Flip-Flop', ic: '74HC76 / 74HC109 Edge-Triggered JK', formula: 'Q(n+1) = J·Q\u0304 + K\u0304·Q', explanation: 'Universal flip-flop resolving SR forbidden state: J=1, K=1 cleanly toggles Q on clock edge.', practice: 'Set J=1, K=1 and click Pulse CLK twice to observe clean frequency-divide toggling.' },
  { num: 13, id: 'D_FF', circuitId: 'FLIP_FLOP', seqType: 'D', name: 'D Flip-Flop', ic: '74HC74 (Dual D-Type Flip-Flop)', formula: 'Q(n+1) = D', explanation: 'Transfers data input D directly to Q on the active rising clock edge.', practice: 'Toggle D=1 → Pulse CLK → verify Q=1; toggle D=0 → Pulse CLK → verify Q=0.' },
  { num: 14, id: 'T_FF', circuitId: 'FLIP_FLOP', seqType: 'T', name: 'T Flip-Flop', ic: '74HC73 / JK with J=K=T', formula: 'Q(n+1) = T ⊕ Q', explanation: 'Toggles output Q on every clock edge when T=1, forming the core stage of ripple counters.', practice: 'Hold T=1 and pulse CLK 4 times to observe divide-by-2 oscillation.' },
  { num: 15, id: 'COUNTER_4BIT', circuitId: 'COUNTER_4BIT', seqType: 'COUNTER', name: '4-bit Binary Counter', ic: '74HC161 / 74HC193 (4-Bit Synchronous)', formula: 'Q(n+1) = (Q(n) ± 1) mod 16', explanation: 'Four cascaded flip-flops counting binary states 0000₂ (0) through 1111₂ (15) on clock pulses.', practice: 'Pulse Clock 5 times in MOD-16 Up mode and verify output reads 0101₂ (5).' }
];
