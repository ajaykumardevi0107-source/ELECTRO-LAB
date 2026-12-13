export const QUESTION_BANK = [
  // === BEGINNER ===
  {
    id: 'q1', level: 'beginner', subject: 'analog', type: 'mcq', topic: "Ohm's Law",
    question: 'A 12 V battery is connected across a 2.4 kΩ resistor. What is the resulting current?',
    options: ['5 mA', '20 mA', '28.8 mA', '0.5 mA'],
    answer: 0,
    explanation: 'By Ohm\'s Law, I = V / R = 12 V / 2400 Ω = 0.005 A = 5 mA.'
  },
  {
    id: 'q2', level: 'beginner', subject: 'analog', type: 'true_false', topic: 'Kirchhoff\'s Current Law',
    question: 'True or False: In a parallel circuit, the total equivalent resistance is always smaller than the smallest individual branch resistor.',
    options: ['True', 'False'],
    answer: 0,
    explanation: 'True. Adding parallel conductance paths always lowers total resistance: Req < min(R1, R2, ...).'
  },
  {
    id: 'q3', level: 'beginner', subject: 'analog', type: 'fill_blank', topic: 'PN Junction Diode',
    question: 'For a standard Silicon PN junction diode under normal forward bias, the knee/barrier voltage is approximately ____ V.',
    acceptedAnswers: ['0.7', '0.7v', '0.7 v'],
    answerText: '0.7',
    explanation: 'Silicon PN junctions exhibit a built-in forward turn-on barrier around 0.7 V (vs ~0.3 V for Germanium).'
  },
  {
    id: 'q4', level: 'beginner', subject: 'digital', type: 'mcq', topic: 'Logic Gates',
    question: 'Which logic gate outputs HIGH (1) ONLY when all of its inputs are LOW (0)?',
    options: ['NOR Gate', 'NAND Gate', 'XOR Gate', 'AND Gate'],
    answer: 0,
    explanation: 'NOR = (A + B)\', which equals 1 only when A = 0 and B = 0.'
  },
  {
    id: 'q5', level: 'beginner', subject: 'digital', type: 'mcq', topic: 'Number Systems',
    question: 'What is the hexadecimal equivalent of binary 1011 1100₂?',
    options: ['BC₁₆', 'AC₁₆', 'BD₁₆', '9C₁₆'],
    answer: 0,
    explanation: '1011₂ = 11₁₀ = B₁₆, and 1100₂ = 12₁₀ = C₁₆ → BC₁₆.'
  },
  {
    id: 'q6', level: 'beginner', subject: 'digital', type: 'true_false', topic: "De Morgan's Theorems",
    question: "True or False: According to De Morgan's Theorem, (A · B)' = A' + B'.",
    options: ['True', 'False'],
    answer: 0,
    explanation: 'True. A NAND gate is logically equivalent to an OR gate with inverted inputs (bubbled-OR).'
  },

  // === INTERMEDIATE ===
  {
    id: 'q7', level: 'intermediate', subject: 'analog', type: 'numerical', topic: 'RC Low-Pass Filter',
    question: 'Calculate the cutoff frequency fc (in Hz, rounded to nearest integer) for an RC filter with R = 1 kΩ and C = 100 nF.',
    numericAnswer: 1592, tolerance: 25, unit: 'Hz',
    explanation: 'fc = 1 / (2π × 1000 × 100×10⁻⁹) = 1591.55 Hz ≈ 1592 Hz.'
  },
  {
    id: 'q8', level: 'intermediate', subject: 'analog', type: 'mcq', topic: 'Clipper Circuits',
    question: 'In a Biased Positive Parallel Clipper with Vb = 4 V and Silicon diode (Vf = 0.7 V), at what voltage is a 10 Vp sine wave clipped?',
    options: ['+4.7 V', '+3.3 V', '−4.7 V', '+0.7 V'],
    answer: 0,
    explanation: 'The shunt diode turns ON when Vin exceeds Vb + Vf = 4 + 0.7 = +4.7 V, clamping positive peaks at +4.7 V.'
  },
  {
    id: 'q9', level: 'intermediate', subject: 'analog', type: 'mcq', topic: 'Clamper Circuits',
    question: 'To ensure minimal waveform tilt/droop in a diode clamper circuit, what design condition must hold?',
    options: ['5·R·C >> T (time constant much larger than signal period)', 'R·C << T', 'Diode must be reverse-biased continuously', 'Capacitor must be zero'],
    answer: 0,
    explanation: 'A long discharge time constant τ = RC (typically ≥ 5T to 10T) keeps capacitor voltage Vc nearly constant between charging peaks.'
  },
  {
    id: 'q10', level: 'intermediate', subject: 'digital', type: 'truth_table', topic: 'Full Adder',
    question: 'For a Full Adder with inputs A = 1, B = 1, Cin = 0, what are the Sum and Carry outputs?',
    options: ['Sum = 0, Carry = 1', 'Sum = 1, Carry = 1', 'Sum = 1, Carry = 0', 'Sum = 0, Carry = 0'],
    answer: 0,
    explanation: 'Sum = 1 ⊕ 1 ⊕ 0 = 0; Carry = (1·1) + (1·0) + (1·0) = 1.'
  },
  {
    id: 'q11', level: 'intermediate', subject: 'digital', type: 'kmap', topic: 'Karnaugh Maps',
    question: 'Simplify the 3-variable SOP function F(A,B,C) = Σm(0, 2, 4, 6) using a K-Map.',
    options: ["F = C'", 'F = A', 'F = B·C', "F = A' + B"],
    answer: 0,
    explanation: 'Minterms 0(000), 2(010), 4(100), 6(110) all share C = 0 and form a 4-cell wrap-around quad, simplifying to C\'.'
  },
  {
    id: 'q12', level: 'intermediate', subject: 'analog', type: 'circuit_id', topic: 'Rectifiers',
    question: 'Which rectifier topology requires a centre-tapped transformer and subjects each non-conducting diode to a Peak Inverse Voltage (PIV) of 2·Vp?',
    options: ['Centre-Tapped Full-Wave Rectifier', 'Full-Wave Bridge Rectifier', 'Half-Wave Rectifier', 'Voltage Doubler'],
    answer: 0,
    explanation: 'In a centre-tapped full-wave rectifier, the off diode sees both half-windings in series, giving PIV = 2·Vp.'
  },

  // === ADVANCED ===
  {
    id: 'q13', level: 'advanced', subject: 'analog', type: 'mcq', topic: 'Voltage Multipliers',
    question: 'Why does a practical 4-stage Cockcroft-Walton voltage multiplier deliver significantly less than 2n·Vp when connected to a moderate load?',
    options: [
      'Cumulative diode drops (2n·Vf) plus capacitive charge-transfer regulation drop ΔV ∝ (I_L / fC)·(2n³/3)',
      'Transformers invert phase after 2 stages',
      'Capacitors generate negative resistance at 50 Hz',
      'Energy conservation increases output current faster than voltage'
    ],
    answer: 0,
    explanation: 'Energy is conserved (Pin ≥ Pout); load current discharges stage capacitors sequentially, producing cubic stage-count sag ΔV ∝ n³.'
  },
  {
    id: 'q14', level: 'advanced', subject: 'analog', type: 'numerical', topic: 'Wien Bridge Oscillator',
    question: 'In a Wien Bridge Oscillator using R = 10 kΩ and C = 10 nF, what is the oscillation frequency f0 in Hz (nearest integer)?',
    numericAnswer: 1592, tolerance: 25, unit: 'Hz',
    explanation: 'f0 = 1 / (2π × 10,000 × 10×10⁻⁹) ≈ 1592 Hz, provided op-amp non-inverting gain ≥ 3 (Rf/R1 ≥ 2).'
  },
  {
    id: 'q15', level: 'advanced', subject: 'digital', type: 'mcq', topic: 'Sequential Circuits',
    question: 'How is the Race-Around Condition in a JK flip-flop eliminated in modern digital hardware?',
    options: [
      'By using edge-triggered or Master-Slave flip-flops so inputs are sampled only once per clock cycle',
      'By tying J and K permanently to 0',
      'By increasing clock pulse width above 10× tpd',
      'By removing the clock input altogether'
    ],
    answer: 0,
    explanation: 'Edge-triggering or Master-Slave isolation restricts state updates to a single clock transition rather than the entire HIGH pulse.'
  },
  {
    id: 'q16', level: 'advanced', subject: 'digital', type: 'practical', topic: 'Practical Hardware Lab',
    question: 'When measuring a diode clamper output on a bench oscilloscope, why does AC coupling ruin the measurement?',
    options: [
      'Oscilloscope AC coupling inserts a series high-pass capacitor that strips away the DC level shift created by the clamper',
      'AC coupling doubles the signal frequency',
      'AC coupling forces the probe into 100× attenuation',
      'AC coupling shorts the breadboard power supply'
    ],
    answer: 0,
    explanation: 'A clamper adds a DC offset; oscilloscope DC coupling must be used to see the true shifted voltage relative to 0 V.'
  },
  {
    id: 'q17', level: 'advanced', subject: 'analog', type: 'mcq', topic: 'RC High-Pass Filter',
    question: 'At the cutoff frequency f = fc of a first-order RC High-Pass Filter, what is the phase shift of Vout relative to Vin?',
    options: ['+45° (output leads input)', '−45° (output lags input)', '0°', '+90°'],
    answer: 0,
    explanation: 'High-pass phase φ = +tan⁻¹(fc/f). At f = fc, tan⁻¹(1) = +45°.'
  },
  {
    id: 'q18', level: 'intermediate', subject: 'analog', type: 'numerical', topic: '555 Timer',
    question: 'A 555 astable timer has R1 = 4.7 kΩ, R2 = 10 kΩ, and C = 10 µF. Calculate its duty cycle percentage (nearest integer %).',
    numericAnswer: 60, tolerance: 2, unit: '%',
    explanation: 'Duty cycle D = (R1 + R2) / (R1 + 2·R2) = 14.7 / 24.7 = 59.5% ≈ 60%.'
  }
];
