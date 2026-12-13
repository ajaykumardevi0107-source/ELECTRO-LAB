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
  { id: 'MUX_4_1', name: '4:1 Multiplexer', group: 'Combinational MSI', inputs: ['D0', 'D1', 'D2', 'D3', 'S1', 'S0'], outputs: ['Y'], formula: 'Y = S1\u0304·S0\u0304·D0 + S1\u0304·S0·D1 + S1·S0\u0304·D2 + S1·S0·D3' },
  { id: 'DEMUX_1_4', name: '1:4 Demultiplexer', group: 'Combinational MSI', inputs: ['Din', 'S1', 'S0'], outputs: ['Y0', 'Y1', 'Y2', 'Y3'], formula: 'Yi = Din when (S1S0) = i' },
  { id: 'ENCODER_4_2', name: '4:2 Priority Encoder', group: 'Combinational MSI', inputs: ['I3', 'I2', 'I1', 'I0'], outputs: ['Y1', 'Y0', 'V'], formula: 'Y1 = I3 + I2, Y0 = I3 + I2\u0304·I1' },
  { id: 'DECODER_2_4', name: '2:4 Line Decoder', group: 'Combinational MSI', inputs: ['E', 'A1', 'A0'], outputs: ['Y0', 'Y1', 'Y2', 'Y3'], formula: 'Yi = E · m_i(A1, A0)' },
  { id: 'COMPARATOR_1BIT', name: '1-Bit Magnitude Comparator', group: 'Combinational MSI', inputs: ['A', 'B'], outputs: ['GT', 'EQ', 'LT'], formula: 'A>B = A·B\u0304, A=B = (A ⊕ B)\u0304, A<B = A\u0304·B' },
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
    case 'MUX_4_1': {
      const sel = (b('S1') << 1) | b('S0');
      const data = [b('D0'), b('D1'), b('D2'), b('D3')];
      return { outputs: { Y: data[sel] }, internals: { selectedChannel: sel } };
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
    case 'COMPARATOR_1BIT': {
      const gt = A & (B ^ 1);
      const eq = (A ^ B) ^ 1;
      const lt = (A ^ 1) & B;
      return {
        outputs: { GT: gt, EQ: eq, LT: lt },
        internals: { notA: A ^ 1, notB: B ^ 1 }
      };
    }
    default:
      return { outputs: {}, internals: {} };
  }
}

export function generateTruthTable(circuitId) {
  const def = DIGITAL_CIRCUIT_DEFS.find((d) => d.id === circuitId);
  if (!def || def.inputs.length === 0) return { headers: [], rows: [] };

  // Keep truth tables compact for 6-input MUX (show select-based condensed table)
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
