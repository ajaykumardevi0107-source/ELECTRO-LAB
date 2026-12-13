export const DIGITAL_CIRCUIT_DEFS = [
  { id: 'AND', name: 'AND Gate', group: 'Basic Gates', inputs: ['A', 'B'], outputs: ['Y'], formula: 'Y = A · B' },
  { id: 'OR', name: 'OR Gate', group: 'Basic Gates', inputs: ['A', 'B'], outputs: ['Y'], formula: 'Y = A + B' },
  { id: 'NOT', name: 'NOT Gate (Inverter)', group: 'Basic Gates', inputs: ['A'], outputs: ['Y'], formula: "Y = A'" },
  { id: 'NAND', name: 'NAND Gate (Universal)', group: 'Universal & Derived Gates', inputs: ['A', 'B'], outputs: ['Y'], formula: "Y = (A · B)'" },
  { id: 'NOR', name: 'NOR Gate (Universal)', group: 'Universal & Derived Gates', inputs: ['A', 'B'], outputs: ['Y'], formula: "Y = (A + B)'" },
  { id: 'XOR', name: 'XOR Gate', group: 'Universal & Derived Gates', inputs: ['A', 'B'], outputs: ['Y'], formula: 'Y = A ⊕ B' },
  { id: 'XNOR', name: 'XNOR Gate', group: 'Universal & Derived Gates', inputs: ['A', 'B'], outputs: ['Y'], formula: 'Y = (A ⊕ B)\'' },
  { id: 'HALF_ADDER', name: 'Half Adder', group: 'Arithmetic Circuits', inputs: ['A', 'B'], outputs: ['Sum', 'Carry'], formula: 'Sum = A ⊕ B, Carry = A · B' },
  { id: 'FULL_ADDER', name: 'Full Adder', group: 'Arithmetic Circuits', inputs: ['A', 'B', 'Cin'], outputs: ['Sum', 'Carry'], formula: 'Sum = A ⊕ B ⊕ Cin, Carry = AB + ACin + BCin' },
  { id: 'HALF_SUBTRACTOR', name: 'Half Subtractor', group: 'Arithmetic Circuits', inputs: ['A', 'B'], outputs: ['Diff', 'Borrow'], formula: "Diff = A ⊕ B, Borrow = A' · B" },
  { id: 'FULL_SUBTRACTOR', name: 'Full Subtractor', group: 'Arithmetic Circuits', inputs: ['A', 'B', 'Bin'], outputs: ['Diff', 'Bout'], formula: "Diff = A ⊕ B ⊕ Bin, Bout = A'B + (A ⊕ B)'Bin" },
  { id: 'MUX_4_1', name: '4:1 Multiplexer', group: 'Combinational MSI', inputs: ['D0', 'D1', 'D2', 'D3', 'S1', 'S0'], outputs: ['Y'], formula: "Y = S1'S0'D0 + S1'S0D1 + S1S0'D2 + S1S0D3" },
  { id: 'DEMUX_1_4', name: '1:4 Demultiplexer', group: 'Combinational MSI', inputs: ['Din', 'S1', 'S0'], outputs: ['Y0', 'Y1', 'Y2', 'Y3'], formula: 'Yi = Din when (S1S0) = i' },
  { id: 'ENCODER_4_2', name: '4:2 Priority Encoder', group: 'Combinational MSI', inputs: ['I3', 'I2', 'I1', 'I0'], outputs: ['Y1', 'Y0', 'V'], formula: 'Y1 = I3 + I2, Y0 = I3 + I2\'I1' },
  { id: 'DECODER_2_4', name: '2:4 Line Decoder', group: 'Combinational MSI', inputs: ['E', 'A1', 'A0'], outputs: ['Y0', 'Y1', 'Y2', 'Y3'], formula: 'Yi = E · m_i(A1, A0)' },
  { id: 'FLIP_FLOP', name: 'Flip-Flops (SR / JK / D / T)', group: 'Sequential Circuits', inputs: [], outputs: ['Q', "Q'"], formula: 'Edge/Clock-triggered bistable memory' },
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
