export const DIGITAL_MODULES = [
  {
    id: 'D1', level: 1, title: 'Module D1: Number Systems',
    summary: 'Digital fundamentals, decimal, binary, octal, hexadecimal, conversions, binary arithmetic, 1’s and 2’s complement.',
    simId: 'FULL_ADDER',
    topics: [
      [1, 'Introduction to Digital Electronics', 'AND', 'Representation and processing of information using discrete binary voltage levels (HIGH = 1, LOW = 0).'],
      [2, 'Decimal Number System', 'AND', 'Base-10 positional number system using digits 0–9 with weights 10^i.'],
      [3, 'Binary Number System', 'AND', 'Base-2 positional system using bits {0, 1} matching two-state transistor switches.'],
      [4, 'Octal Number System', 'AND', 'Base-8 shorthand system grouping 3 binary bits per octal digit (0–7).'],
      [5, 'Hexadecimal Number System', 'AND', 'Base-16 compact notation grouping 4 binary bits (nibble) per hex digit (0–9, A–F).'],
      [6, 'Number System Conversions', 'AND', 'Repeated division-by-base for integers and multiplication-by-base for fractions, plus 3-bit/4-bit grouping.'],
      [7, 'Binary Addition', 'FULL_ADDER', 'Bitwise addition rules: 0+0=0, 0+1=1, 1+1=10₂ (Sum=0, Carry=1), 1+1+1=11₂.'],
      [8, 'Binary Subtraction', 'FULL_SUBTRACTOR', 'Borrow-based subtraction or addition using 2’s complement negative representation.'],
      [9, "1's Complement", 'NOT', 'Bitwise inversion of every binary bit (0→1, 1→0) used as an intermediate step toward 2’s complement.'],
      [10, "2's Complement", 'FULL_ADDER', 'Standard signed integer representation formed by inverting all bits and adding 1 (~N + 1).']
    ]
  },
  {
    id: 'D2', level: 1, title: 'Module D2: Logic Gates',
    summary: 'AND, OR, NOT, NAND, NOR, XOR, XNOR, Universal Gates, Truth Tables, and Boolean Expressions.',
    simId: 'AND',
    topics: [
      [11, 'AND Gate', 'AND', 'Outputs HIGH (1) only when all inputs are HIGH: Y = A · B.'],
      [12, 'OR Gate', 'OR', 'Outputs HIGH (1) whenever at least one input is HIGH: Y = A + B.'],
      [13, 'NOT Gate', 'NOT', 'Single-input inverter producing the logical complement: Y = A\u0304.'],
      [14, 'NAND Gate', 'NAND', 'Universal gate outputting LOW only when all inputs are HIGH: Y = (A · B)\u0304.'],
      [15, 'NOR Gate', 'NOR', 'Universal gate outputting HIGH only when all inputs are LOW: Y = (A + B)\u0304.'],
      [16, 'XOR Gate', 'XOR', 'Exclusive-OR outputs HIGH when inputs differ (odd-parity detector): Y = A ⊕ B = A\u0304·B + A·B\u0304.'],
      [17, 'XNOR Gate', 'XNOR', 'Equivalence gate outputting HIGH when inputs match: Y = (A ⊕ B)\u0304 = A·B + A\u0304·B\u0304.'],
      [18, 'Universal Gates', 'AND_USING_NAND', 'NAND and NOR are functionally complete: NOT, AND, and OR (and any Boolean function) can be synthesized solely from NAND or solely from NOR.'],
      [19, 'Truth Tables', 'FULL_ADDER', 'Exhaustive tabular enumeration of outputs for all 2^N binary input combinations.'],
      [20, 'Boolean Expressions', 'XOR', 'Algebraic equations connecting binary variables via AND (·), OR (+), and NOT (\') operators.']
    ]
  },
  {
    id: 'D3', level: 1, title: 'Module D3: Boolean Algebra',
    summary: 'Boolean laws, identity, complement, commutative, associative, distributive, absorption, De Morgan’s theorems, SOP, POS, minterms, and maxterms.',
    simId: 'NAND',
    topics: [
      [21, 'Boolean Laws', 'AND', 'Axiomatic algebraic rules simplifying multi-gate logic expressions into minimal hardware.'],
      [22, 'Identity Law', 'AND', 'A + 0 = A and A · 1 = A (neutral elements of OR and AND).'],
      [23, 'Complement Law', 'XOR', 'A + A\' = 1 and A · A\' = 0 (mutual exclusivity of a variable and its inverse).'],
      [24, 'Commutative Law', 'OR', 'Order of inputs does not alter output: A + B = B + A and A · B = B · A.'],
      [25, 'Associative Law', 'AND', 'Grouping of identical operators is invariant: (A+B)+C = A+(B+C) and (AB)C = A(BC).'],
      [26, 'Distributive Law', 'OR', 'A·(B + C) = AB + AC and dual A + (B·C) = (A + B)(A + C).'],
      [27, 'Absorption Law', 'OR', 'Redundancy elimination: A + AB = A and A(A + B) = A.'],
      [28, "De Morgan's Theorems", 'NAND', "(A · B)\u0304 = A\u0304 + B\u0304 (bubbled OR = NAND) and (A + B)\u0304 = A\u0304 · B\u0304 (bubbled AND = NOR)."],
      [29, 'SOP', 'FULL_ADDER', 'Sum of Products: two-level AND-OR canonical or minimized expression summing product minterms.'],
      [30, 'POS', 'NOR', 'Product of Sums: two-level OR-AND expression multiplying sum maxterms.'],
      [31, 'Minterms', 'DECODER_2_4', 'Standard product terms containing every variable once (true or complemented) evaluating to 1 for exactly one row.'],
      [32, 'Maxterms', 'ENCODER_4_2', 'Standard sum terms evaluating to 0 for exactly one truth-table row.']
    ]
  },
  {
    id: 'D4', level: 2, title: 'Module D4: Karnaugh Maps',
    summary: '2-, 3-, and 4-variable K-Maps, SOP/POS simplification, grouping of 1s & 0s, don’t-care conditions, prime & essential prime implicants.',
    simId: 'KMAP',
    topics: [
      [33, 'Two-Variable K-Map', 'KMAP', '2×2 Gray-ordered grid minimizing 4-row Boolean functions visually.'],
      [34, 'Three-Variable K-Map', 'KMAP', '2×4 Gray-coded grid (00, 01, 11, 10) with left-right edge wrap-around adjacency.'],
      [35, 'Four-Variable K-Map', 'KMAP', '4×4 toroidal grid where top-bottom and left-right edges wrap around to form power-of-two groups.'],
      [36, 'SOP Simplification', 'KMAP', 'Grouping adjacent 1s in powers of 2 (1, 2, 4, 8, 16) to derive minimal Sum of Products.'],
      [37, 'POS Simplification', 'KMAP', 'Grouping adjacent 0s in powers of 2 to derive minimal Product of Sums.'],
      [38, 'Grouping of Ones', 'KMAP', 'Rules for forming largest valid rectangular loops of 1s while minimizing total group count.'],
      [39, 'Grouping of Zeros', 'KMAP', 'Duality grouping of 0-cells where uncomplemented literal corresponds to 0 and complemented to 1.'],
      [40, "Don't-Care Conditions", 'KMAP', 'Unused/invalid input states marked X that may be treated as 1 or 0 selectively to enlarge groups.'],
      [41, 'Prime Implicants', 'KMAP', 'Maximal valid rectangular group of 1s (or 0s) that cannot be enclosed inside any larger valid group.'],
      [42, 'Essential Prime Implicants', 'KMAP', 'Prime implicant covering at least one minterm not covered by any other prime implicant — mandatory in minimal cover.']
    ]
  },
  {
    id: 'D5', level: 2, title: 'Module D5: Arithmetic Circuits',
    summary: 'Half Adder, Full Adder, Half Subtractor, Full Subtractor, and Binary Parallel Adder.',
    simId: 'FULL_ADDER',
    topics: [
      [43, 'Half Adder', 'HALF_ADDER', 'Adds two single bits A and B: Sum = A ⊕ B, Carry = A · B.'],
      [44, 'Full Adder', 'FULL_ADDER', 'Adds three bits (A, B, Cin): Sum = A ⊕ B ⊕ Cin, Carry = AB + ACin + BCin.'],
      [45, 'Half Subtractor', 'HALF_SUBTRACTOR', 'Subtracts B from A: Diff = A ⊕ B, Borrow = A\' · B.'],
      [46, 'Full Subtractor', 'FULL_SUBTRACTOR', 'Subtracts B and Bin from A: Diff = A ⊕ B ⊕ Bin, Bout = A\'B + (A ⊕ B)\'Bin.'],
      [47, 'Binary Parallel Adder', 'FULL_ADDER', 'N cascaded Full Adders (e.g., 7483 4-bit ripple-carry adder) adding multi-bit binary words.']
    ]
  },
  {
    id: 'D6', level: 2, title: 'Module D6: Combinational Circuits',
    summary: 'Multiplexer, Demultiplexer, Encoder, Decoder, Magnitude Comparator, Parity Generator/Checker, and Code Converters.',
    simId: 'MUX_4_1',
    topics: [
      [48, 'Multiplexer', 'MUX_4_1', 'Data selector routing one of 2^n inputs to a single output line controlled by n select bits.'],
      [49, 'Demultiplexer', 'DEMUX_1_4', 'Data distributor steering a single input stream to one of 2^n output lines.'],
      [50, 'Encoder', 'ENCODER_4_2', 'Compresses 2^n active input lines into an n-bit binary code (with priority resolution).'],
      [51, 'Decoder', 'DECODER_2_4', 'Expands an n-bit binary address into 2^n mutually exclusive active minterm outputs.'],
      [52, 'Magnitude Comparator', 'COMPARATOR_1BIT', 'Compares binary numbers producing A>B (A·B\u0304), A=B ((A⊕B)\u0304), and A<B (A\u0304·B) outputs.'],
      [53, 'Parity Generator', 'XOR', 'Cascaded XOR tree appending an even or odd parity bit for single-bit error detection.'],
      [54, 'Parity Checker', 'XOR', 'Receiving-end XOR network verifying total number of 1s matches expected even/odd parity.'],
      [55, 'Code Converters', 'XOR', 'Combinational translators converting Binary ↔ Gray code (G_i = B_{i+1} ⊕ B_i) or BCD ↔ Excess-3.']
    ]
  },
  {
    id: 'D7', level: 2, title: 'Module D7: Sequential Circuits',
    summary: 'Sequential logic, SR, JK, D, T, Master-Slave Flip-Flops, Clock signals, Timing Diagrams, and Race-Around Condition.',
    simId: 'FLIP_FLOP',
    topics: [
      [56, 'Introduction to Sequential Logic', 'FLIP_FLOP', 'Circuits whose outputs depend on both present inputs and stored past state (feedback memory).'],
      [57, 'SR Flip-Flop', 'FLIP_FLOP', 'Set-Reset bistable latch; S=1, R=1 is forbidden due to indeterminate Q/Q\' state.'],
      [58, 'JK Flip-Flop', 'FLIP_FLOP', 'Eliminates SR invalid state by toggling (Q_next = Q\') when J=1 and K=1.'],
      [59, 'D Flip-Flop', 'FLIP_FLOP', 'Data / Delay flip-flop latching input D cleanly onto Q on the active clock edge (Q_next = D).'],
      [60, 'T Flip-Flop', 'FLIP_FLOP', 'Toggle flip-flop dividing clock frequency by 2 whenever T=1 (Q_next = T ⊕ Q).'],
      [61, 'Master-Slave Flip-Flop', 'FLIP_FLOP', 'Two cascaded latches triggered on opposite clock phases to isolate input from output.'],
      [62, 'Clock Signals', 'FLIP_FLOP', 'Periodic square-wave synchronization pulse characterized by frequency, duty cycle, rising/falling edges.'],
      [63, 'Timing Diagrams', 'FLIP_FLOP', 'Time-domain waveform charts showing setup time (tsu), hold time (th), and propagation delay (tpd).'],
      [64, 'Race-Around Condition', 'FLIP_FLOP', 'Multiple unwanted toggles in a level-triggered JK flip-flop when J=K=1 and clock pulse width > tpd; cured by edge triggering or Master-Slave design.']
    ]
  },
  {
    id: 'D8', level: 3, title: 'Module D8: Counters and Registers',
    summary: 'Asynchronous & synchronous counters, Up/Down/MOD-N counters, Shift Registers (SISO, SIPO, PISO, PIPO).',
    simId: 'COUNTER_4BIT',
    topics: [
      [65, 'Asynchronous Counter', 'COUNTER_4BIT', 'Ripple counter where each flip-flop output clocks the next stage, accumulating ripple propagation delay.'],
      [66, 'Synchronous Counter', 'COUNTER_4BIT', 'All flip-flops share a common clock line; combinational steering logic updates all bits simultaneously.'],
      [67, 'Up Counter', 'COUNTER_4BIT', 'Counts monotonically upward 0 → 2^N - 1 on successive clock pulses.'],
      [68, 'Down Counter', 'COUNTER_4BIT', 'Counts downward 2^N - 1 → 0 using inverted Q\' triggers or borrow steering logic.'],
      [69, 'Up/Down Counter', 'COUNTER_4BIT', 'Bidirectional counter governed by an M mode control input (M=0 Up, M=1 Down).'],
      [70, 'MOD-N Counter', 'COUNTER_4BIT', 'Truncated modulus counter resetting at count N (e.g. MOD-10 BCD decade counter) via NAND clear feedback.'],
      [71, 'Shift Registers', 'SHIFT_REGISTER_4BIT', 'Cascaded D flip-flops shifting stored bits one position per clock pulse for serial/parallel conversion.'],
      [72, 'SISO', 'SHIFT_REGISTER_4BIT', 'Serial-In Serial-Out register introducing an N-clock digital delay line.'],
      [73, 'SIPO', 'SHIFT_REGISTER_4BIT', 'Serial-In Parallel-Out register (e.g., 74HC595) expanding serial SPI/GPIO lines to parallel outputs.'],
      [74, 'PISO', 'SHIFT_REGISTER_4BIT', 'Parallel-In Serial-Out register (e.g., 74HC165) loading parallel switches and shifting them serially.'],
      [75, 'PIPO', 'SHIFT_REGISTER_4BIT', 'Parallel-In Parallel-Out register functioning as a fast synchronous multi-bit buffer latch.']
    ]
  },
  {
    id: 'D9', level: 3, title: 'Module D9: Advanced Digital Systems',
    summary: 'Digital ICs, TTL & CMOS families, Memory fundamentals, RAM, ROM, ADC, DAC, and Digital System Design.',
    simId: 'SHIFT_REGISTER_4BIT',
    topics: [
      [76, 'Digital ICs', 'AND', 'SSI, MSI, LSI, and VLSI integration scales characterized by fan-out, noise margin, and propagation delay.'],
      [77, 'TTL Logic', 'NAND', '74xx bipolar Transistor-Transistor Logic operating at 5 V with fast switching and totem-pole output stage.'],
      [78, 'CMOS Logic', 'NOT', '74HC/4000 complementary PMOS+NMOS pairs achieving ultra-low static power dissipation and wide noise margins.'],
      [79, 'Memory Fundamentals', 'SHIFT_REGISTER_4BIT', 'Address-decoded storage arrays organized as 2^k words × m bits per word.'],
      [80, 'RAM', 'SHIFT_REGISTER_4BIT', 'Volatile Random-Access Memory: 6T SRAM (fast flip-flop cell) vs 1T1C DRAM (requires periodic refresh).'],
      [81, 'ROM', 'DECODER_2_4', 'Non-volatile Read-Only Memory (PROM, EPROM, EEPROM, Flash) structured as an address decoder + programmable OR matrix.'],
      [82, 'ADC', 'ENCODER_4_2', 'Analog-to-Digital conversion using anti-aliasing, sample-and-hold, quantization, and SAR/Flash encoding.'],
      [83, 'DAC', 'FULL_ADDER', 'Digital-to-Analog conversion via R-2R ladder or binary-weighted op-amp summing networks.'],
      [84, 'Digital System Design', 'COUNTER_4BIT', 'Top-down RTL architecture combining Datapath (ALU, Registers, MUX) and Finite State Machine (FSM) Controller.']
    ]
  }
];

export function buildDigitalTopicCatalog() {
  const list = [];
  for (const mod of DIGITAL_MODULES) {
    for (const [num, title, simId, summary] of mod.topics) {
      const id = `${mod.id}-${num}`;
      list.push({
        id,
        num,
        subject: 'digital',
        moduleId: mod.id,
        moduleTitle: mod.title,
        level: mod.level,
        title,
        simId,
        summary,
        levels: buildThreeTierDigitalContent(num, title, mod.level, simId, summary)
      });
    }
  }
  return list;
}

function buildThreeTierDigitalContent(num, title, level, simId, summary) {
  const digitalFormulaMap = {
    AND: { formula: 'Y = A · B', sample: 'A=1, B=1 → Y=1; all other 3 rows → Y=0' },
    OR: { formula: 'Y = A + B', sample: 'A=0, B=0 → Y=0; all other 3 rows → Y=1' },
    NOT: { formula: 'Y = A\u0304', sample: 'A=0 → Y=1; A=1 → Y=0' },
    NAND: { formula: 'Y = (A · B)\u0304 = A\u0304 + B\u0304', sample: 'A=1, B=1 → Y=0; all other 3 rows → Y=1' },
    NOR: { formula: 'Y = (A + B)\u0304 = A\u0304 · B\u0304', sample: 'A=0, B=0 → Y=1; all other 3 rows → Y=0' },
    XOR: { formula: 'Y = A ⊕ B = A\u0304·B + A·B\u0304', sample: 'A=1, B=0 → Y=1; A=1, B=1 → Y=0' },
    XNOR: { formula: 'Y = (A ⊕ B)\u0304 = A·B + A\u0304·B\u0304', sample: 'A=1, B=1 → Y=1; A=0, B=1 → Y=0' },
    AND_USING_NAND: { formula: 'NOT: (A·A)\u0304 = A\u0304 | AND: ((A·B)\u0304)\u0304 = A·B | OR: (A\u0304·B\u0304)\u0304 = A+B', sample: 'De Morgan conversion turns SOP into pure 2-level NAND-NAND logic' },
    COMPARATOR_1BIT: { formula: 'A>B = A·B\u0304,  A=B = (A ⊕ B)\u0304,  A<B = A\u0304·B', sample: 'A=1, B=0 → GT=1, EQ=0, LT=0; A=1, B=1 → EQ=1' },
    HALF_ADDER: { formula: 'Sum = A ⊕ B,  Carry = A · B', sample: 'A=1, B=1 → Sum=0, Carry=1 (binary 10₂)' },
    FULL_ADDER: { formula: 'Sum = A ⊕ B ⊕ Cin,  Carry = AB + ACin + BCin', sample: 'A=1, B=1, Cin=1 → Sum=1, Carry=1 (binary 11₂ = 3)' },
    HALF_SUBTRACTOR: { formula: "Diff = A ⊕ B,  Borrow = A' · B", sample: 'A=0, B=1 → Diff=1, Borrow=1' },
    FULL_SUBTRACTOR: { formula: "Diff = A ⊕ B ⊕ Bin,  Bout = A'B + (A⊕B)'Bin", sample: 'A=0, B=1, Bin=1 → Diff=0, Bout=1' },
    MUX_4_1: { formula: "Y = S1'S0'D0 + S1'S0D1 + S1S0'D2 + S1S0D3", sample: 'S1=1, S0=0 → Y = D2' },
    DEMUX_1_4: { formula: 'Yi = Din · m_i(S1, S0)', sample: 'Din=1, S1=0, S0=1 → Y1=1, Y0=Y2=Y3=0' },
    ENCODER_4_2: { formula: "Y1 = I3 + I2,  Y0 = I3 + I2'I1", sample: 'I2=1 (I3=0) → Y1Y0 = 10₂' },
    DECODER_2_4: { formula: 'Yi = E · m_i(A1, A0)', sample: 'E=1, A1A0=11 → Y3=1, others 0' },
    KMAP: { formula: 'Minimal SOP / POS via Prime Implicants', sample: 'Σm(0,2,4,6) in 3-var K-Map groups into 4-cell quad → F = C\'' },
    FLIP_FLOP: { formula: 'D: Q+=D;  JK: Q+=JQ\'+K\'Q;  T: Q+=T⊕Q', sample: 'JK with J=1, K=1 on rising CLK edge toggles Q → Q\'' },
    COUNTER_4BIT: { formula: 'Q(n+1) = (Q(n) ± 1) mod N;  f_out = f_clk / N', sample: 'MOD-10 BCD counter resets at 1010₂ (10), dividing clock by 10' },
    SHIFT_REGISTER_4BIT: { formula: 'Qi(n+1) = Q_{i+1}(n) on each CLK edge', sample: '4-bit SISO shifts 1011₂ completely out in 4 clock cycles' }
  };

  const fm = digitalFormulaMap[simId] || digitalFormulaMap.AND;

  return {
    beginner: {
      definition: `${title}: ${summary}`,
      introduction: `In Digital Electronics, signals represent discrete binary states: Logic 1 (HIGH, +5V/+3.3V) and Logic 0 (LOW, 0V). ${title} is a core building block for binary computation and control.`,
      detailedExplanation: `${summary} You can verify every input-output combination directly from its truth table and test switches in the Digital Logic Simulator.`,
      workingPrinciple: `Each logic input switches internal transistors ON or OFF, steering the output node either to VCC (Logic 1) or GND (Logic 0) according to its Boolean rule.`,
      mathematicalFormula: fm.formula,
      derivation: `Directly defined by its canonical truth table and Boolean operator rules.`,
      solvedProblem: fm.sample,
      applications: ['Microprocessor ALUs and control units', 'Digital clocks, counters, and display drivers', 'Embedded GPIO interfacing and error detection'],
      advantages: ['High noise immunity due to discrete HIGH/LOW voltage thresholds', 'Easily cascaded and replicated on silicon ICs'],
      disadvantages: ['Finite propagation delay (tpd) across cascaded gates', 'Requires clean logic thresholds (floating inputs cause erratic behavior)'],
      experimentProcedure: [
        `Open ${title} in the Digital Logic Simulator (or K-Map Lab).`,
        'Toggle input switches through every binary combination.',
        'Confirm output LEDs match each row of the live Truth Table.'
      ],
      vivaQuestions: [
        { q: `State the Boolean equation for ${title}.`, a: fm.formula },
        { q: 'What voltage levels represent Logic 1 and Logic 0 in standard 5V TTL?', a: 'Input HIGH ≥ 2.0 V, Input LOW ≤ 0.8 V (Output V_OH ≥ 2.4 V, V_OL ≤ 0.4 V).' }
      ],
      mcqs: [
        {
          question: `Which Boolean expression corresponds to ${title}?`,
          options: [fm.formula, 'V = I × R', 'fc = 1 / (2πRC)', 'Ic = β · Ib'],
          answerIndex: 0,
          explanation: `${title} obeys ${fm.formula}.`
        }
      ]
    },
    intermediate: {
      definition: `${title} — Gate-Level Synthesis, Boolean Minimization & Timing`,
      introduction: `At the intermediate level, we synthesize ${title} using universal gates (NAND/NOR), apply De Morgan's theorems, and analyze combinational or clocked sequential timing.`,
      detailedExplanation: `${summary} Converting SOP expressions into NAND-NAND (or POS into NOR-NOR) reduces IC package count on real hardware boards (like 74HC00 quad NAND).`,
      workingPrinciple: `Combinational circuits settle within a sum of gate propagation delays Σtpd. Sequential circuits latch inputs strictly during the setup/hold window around the active clock edge.`,
      mathematicalFormula: fm.formula,
      derivation: `Applying Boolean postulates and De Morgan's laws simplifies canonical minterms/maxterms into minimal gate count: ${fm.formula}.`,
      solvedProblem: `Worked Verification: ${fm.sample}`,
      applications: ['74xx/74HCxx MSI/SSI hardware implementation', 'Address decoding and bus multiplexing', 'Synchronous state machine datapaths'],
      advantages: ['Minimized gate count lowers propagation delay, PCB area, and dynamic power CV²f'],
      disadvantages: ['Combinational hazards/glitches can appear during unequal path delays unless synchronized by a clock'],
      experimentProcedure: [
        'Construct or inspect the gate-level diagram and trace intermediate nodes.',
        'Check truth-table equivalence across all 2^N input rows.',
        'In sequential modules, pulse CLK and verify edge-triggered state transitions.'
      ],
      vivaQuestions: [
        { q: 'Why are NAND and NOR called Universal Gates?', a: 'Because NOT, AND, OR, XOR, and XNOR can all be constructed using only NAND gates or only NOR gates.' },
        { q: 'What is the difference between combinational and sequential logic?', a: 'Combinational outputs depend solely on current inputs; sequential outputs depend on current inputs plus stored previous state.' }
      ],
      mcqs: [
        {
          question: 'In a Full Adder, what are the correct expressions for Sum and Carry?',
          options: ['Sum = A ⊕ B ⊕ Cin, Carry = AB + ACin + BCin', 'Sum = A · B · Cin, Carry = A + B + Cin', 'Sum = A ⊕ B, Carry = A · B', 'Sum = (A+B)\', Carry = AB'],
          answerIndex: 0,
          explanation: 'A Full Adder adds three bits: Sum is odd parity (A ⊕ B ⊕ Cin) and Carry is majority-of-3 (AB + ACin + BCin).'
        }
      ]
    },
    advanced: {
      definition: `${title} — Digital System Architecture, Timing & Physical IC Constraints`,
      introduction: `At the advanced level, we evaluate setup/hold timing closure, fan-out loading, dynamic switching power (P = α·C_L·Vdd²·f), metastability, and RTL system integration.`,
      detailedExplanation: `High-speed digital systems are constrained by critical-path propagation delay t_pd(max) + t_setup ≤ T_clk. Ripple architectures trade slower critical paths for simpler wiring compared to synchronous look-ahead structures.`,
      workingPrinciple: `CMOS gates consume negligible static current and dissipate dynamic power mainly during rail-to-rail switching transitions, making clock gating and glitch-free K-Map hazard covers vital.`,
      mathematicalFormula: fm.formula,
      derivation: `Critical path delay T_min ≥ t_clk-q + t_comb(max) + t_setup - t_skew; Fan-out = min(I_OH/I_IH, I_OL/I_IL).`,
      solvedProblem: `System Design Check: ${fm.sample}. Ensure clock period exceeds worst-case ripple/combinational delay plus flip-flop setup margin.`,
      applications: ['FPGA / ASIC RTL design and timing closure', 'High-speed microprocessor pipelines and memory controllers', 'Mixed-signal ADC/DAC data acquisition systems'],
      advantages: ['Deterministic timing verification and scalable synthesis to millions of gates'],
      disadvantages: ['Clock skew, ground bounce, and metastability on asynchronous inputs require synchronizer chains'],
      experimentProcedure: [
        'Use the K-Map Lab to minimize a 4-variable function with don\'t-cares in both SOP and POS.',
        'Verify 100% truth-table match across all 16 minterms.',
        'Simulate MOD-N counters or PISO/SIPO shift registers over multiple clock cycles.'
      ],
      vivaQuestions: [
        { q: 'What causes Race-Around Condition in a JK flip-flop and how is it eliminated?', a: 'When J=K=1 and clock HIGH pulse width exceeds propagation delay tpd, the output toggles repeatedly. Edge-triggering or Master-Slave architecture prevents it.' },
        { q: 'Why do synchronous counters achieve higher maximum clock frequency than ripple counters?', a: 'All flip-flops clock simultaneously so delay is only one flip-flop + one gate level instead of N cascaded flip-flop delays.' }
      ],
      mcqs: [
        {
          question: 'Why is CMOS logic preferred over classic TTL in modern VLSI systems?',
          options: ['Near-zero static power dissipation, higher packing density, and wide noise margin', 'CMOS requires constant high base current', 'CMOS only works at 12V', 'TTL has zero propagation delay'],
          answerIndex: 0,
          explanation: 'Complementary PMOS/NMOS pairs conduct static current only during switching transitions, drastically lowering power.'
        }
      ]
    }
  };
}
