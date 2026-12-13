/**
 * Complete 16-Chapter Curriculum for Analog Electronics → Frequency Response and Filters
 * Every chapter contains: objectives, explanation, definitions, equations, derivation,
 * topology link, applications, 5 MCQs, 2 Numerical Problems, and 1 Practical Experiment.
 */

const CHAPTER_SPECS = [
  {
    num: 1, id: 'ch1', title: 'Introduction to Filters', topology: 'rc_lpf', simId: 'rc_low_pass',
    objectives: ['Define frequency-selective electrical networks', 'Distinguish passband, transition band, and stopband', 'Identify why reactive components (C, L) depend on frequency'],
    explanation: 'A frequency-selective filter allows desired signal frequencies to pass cleanly to the output while attenuating unwanted noise or interference. Resistors alone have constant impedance at all frequencies, whereas capacitors (Xc = 1/2πfC) and inductors (XL = 2πfL) vary inversely or proportionally with frequency, forming frequency-dependent voltage dividers.',
    definitions: [
      { term: 'Passband', desc: 'Frequency span where signal amplitude remains above -3 dB (≥ 70.7% of passband peak).' },
      { term: 'Stopband', desc: 'Frequency range heavily attenuated below the filter threshold.' },
      { term: 'Transition Band', desc: 'Slope region between passband and deep stopband (-20 dB/dec per reactive pole).' }
    ],
    formula: 'Xc = 1 / (2πfC),   XL = 2πfL,   |H(jω)| = |Vout(jω) / Vin(jω)|',
    derivation: 'Treating a two-element filter as a complex voltage divider Z2 / (Z1 + Z2) makes output amplitude depend directly on signal frequency f.',
    applications: ['Audio crossover networks', 'ADC anti-aliasing filters', 'Power-supply hum removal'],
    numericals: [
      { q: 'Find the capacitive reactance Xc of a 100 nF capacitor at f = 1 kHz.', ans: 'Xc ≈ 1591.55 Ω (1.59 kΩ)', exp: 'Xc = 1 / (2π × 1000 × 100×10⁻⁹) = 1 / (6.2832 × 10⁻⁴) = 1591.55 Ω.' },
      { q: 'Find the inductive reactance XL of a 100 mH inductor at f = 2 kHz.', ans: 'XL ≈ 1256.64 Ω (1.26 kΩ)', exp: 'XL = 2π × 2000 × 0.1 = 400π = 1256.64 Ω.' }
    ],
    experiment: { aim: 'Observe how capacitive reactance decreases as signal frequency increases.', components: 'Function generator (5 Vp), R = 1 kΩ, C = 100 nF, Oscilloscope', steps: '1. Measure Vout at 100 Hz (Xc ≈ 15.9 kΩ). 2. Measure Vout at 10 kHz (Xc ≈ 159 Ω). 3. Compare output voltage drop across C.' },
    mcqs: [
      ['Why cannot a purely resistive divider act as a frequency filter?', 'Resistors are independent of frequency', 'Resistors block all DC', 'Resistors violate KVL at high f', 'Resistors amplify current', 0, 'Ideal resistance R is constant across frequency, so Vout/Vin = R2/(R1+R2) never changes with f.'],
      ['As frequency doubles, the capacitive reactance Xc:', 'Halves (Xc/2)', 'Doubles (2Xc)', 'Quadruples', 'Remains constant', 0, 'Because Xc = 1/(2πfC), doubling f halves Xc.'],
      ['As frequency doubles, inductive reactance XL:', 'Doubles (2XL)', 'Halves', 'Drops to zero', 'Becomes negative', 0, 'XL = 2πfL is directly proportional to frequency f.'],
      ['Which region describes frequencies attenuated by the filter?', 'Stopband', 'Passband', 'Resonant crest', 'DC rail', 0, 'The stopband is the frequency region where signals are strongly attenuated.'],
      ['A passive filter contains:', 'Resistors, capacitors, and inductors (no external power gain)', 'Op-amps and transistors only', 'Only diodes', 'Voltage regulators', 0, 'Passive filters rely solely on R, L, and C elements and never achieve voltage gain > 1 across all passband frequencies.']
    ]
  },
  {
    num: 2, id: 'ch2', title: 'Types of Filters', topology: 'rc_lpf', simId: 'rc_low_pass',
    objectives: ['Classify LPF, HPF, BPF, and BSF by their magnitude boundaries H(0) and H(∞)', 'Recognize audio and RF roles for all four filter classes'],
    explanation: 'Every frequency-domain filter falls into one of four fundamental response families depending on which band is transmitted: Low-Pass passes DC..fc, High-Pass passes fc..∞, Band-Pass passes a window around f0, and Band-Stop (Notch) rejects a narrow band around f0.',
    definitions: [
      { term: 'Low-Pass Filter (LPF)', desc: 'H(0) = 1, H(fc) = 0.707, H(∞) = 0.' },
      { term: 'High-Pass Filter (HPF)', desc: 'H(0) = 0, H(fc) = 0.707, H(∞) = 1.' },
      { term: 'Band-Pass Filter (BPF)', desc: 'H(0) = 0, H(f0) = 1, H(∞) = 0.' },
      { term: 'Band-Stop Filter (BSF)', desc: 'H(0) = 1, H(f0) = 0 (notch), H(∞) = 1.' }
    ],
    formula: 'LPF: H(0)=1, H(∞)=0  |  HPF: H(0)=0, H(∞)=1  |  BPF: H(f0)=1  |  BSF: H(f0)=0',
    derivation: 'Swapping series/shunt reactive elements swaps H(0) and H(∞), while combining L and C creates resonant BPF and BSF characteristics.',
    applications: ['Woofer/Tweeter audio speakers', 'AM/FM radio station tuning', '50/60 Hz ECG powerline notch'],
    numericals: [
      { q: 'An ideal filter passes 0 Hz..500 Hz with |H|=1 and gives 0 above 500 Hz. What is Vout for a 4 Vp, 1.2 kHz input?', ans: '0 V (Stopband)', exp: '1.2 kHz > 500 Hz lies in the ideal LPF stopband where H = 0.' },
      { q: 'Identify the filter type if |H(0 Hz)| = 1, |H(50 Hz)| = 0, and |H(5 kHz)| = 1.', ans: 'Band-Stop (Notch) Filter at 50 Hz', exp: 'Passing DC and high frequencies while nulling 50 Hz mains hum defines a Band-Stop filter.' }
    ],
    experiment: { aim: 'Verify all four passband/stopband boundary signatures using the interactive filter lab.', components: 'Filter Simulator switched across LPF, HPF, BPF, BSF', steps: 'Test each topology at 10 Hz, center/cutoff frequency, and 20 kHz and verify H(0)/H(fc)/H(∞).' },
    mcqs: [
      ['Which filter satisfies H(0) = 0 and H(∞) = 1?', 'High-Pass Filter', 'Low-Pass Filter', 'Band-Stop Filter', 'All-Pass Filter', 0, 'A High-Pass Filter blocks DC (0 Hz) and transmits high frequencies cleanly.'],
      ['A subwoofer speaker crossover primarily uses a:', 'Low-Pass Filter', 'High-Pass Filter', 'Band-Stop Filter', '50 Hz Notch', 0, 'Subwoofers reproduce low-frequency bass signals and block midrange/treble.'],
      ['Which filter removes 50 Hz AC mains interference from a biomedical ECG signal while passing 0.5–150 Hz?', 'Band-Stop (Notch) Filter', 'Low-Pass Filter', 'High-Pass Filter', 'Integrator', 0, 'A narrow notch filter cancels 50 Hz while preserving surrounding ECG frequencies.'],
      ['How many -3 dB cutoff frequencies does a Band-Pass filter have?', 'Two (lower f1 and upper f2)', 'One', 'Zero', 'Four', 0, 'Bandwidth BW = f2 − f1 lies between its two -3 dB boundaries.'],
      ['For a passive Band-Pass filter at resonance f = f0:', '|H(f0)| reaches its maximum (≈ 1)', '|H(f0)| drops to zero', 'Current is zero', 'Phase is +180°', 0, 'In series RLC BPF, XL and XC cancel at f0, leaving Vout/Vin = R/R = 1.']
    ]
  },
  {
    num: 3, id: 'ch3', title: 'Ideal vs Practical Frequency Response', topology: 'rc_lpf', simId: 'rc_low_pass',
    objectives: ['Contrast brick-wall ideal response against physically realizable practical curves', 'Explain causality and finite roll-off slope (-20 dB/decade per pole)'],
    explanation: 'An ideal "brick-wall" filter jumps discontinuously from 1 in the passband to 0 in the stopband. Physically realizable LTI circuits cannot produce infinite attenuation jumps in finite components; instead, practical responses roll off smoothly at −20n dB/decade for n reactive stages.',
    definitions: [
      { term: 'Brick-Wall Ideal Response', desc: 'Zero transition width; flat 0 dB passband and ∞ attenuation stopband.' },
      { term: 'Roll-off Slope', desc: 'Rate of stopband attenuation in dB/decade or dB/octave (1st order = -20 dB/dec).' }
    ],
    formula: 'Slope = -20 × n dB/decade   (-6 × n dB/octave),   1st-order LPF: |H| = 1/√(1 + (f/fc)²)',
    derivation: 'By Paley-Wiener causality, a sharp brick-wall magnitude requires an infinite non-causal sinc(t) impulse response.',
    applications: ['Choosing filter order n for ADC antialiasing', 'Butterworth maximally flat magnitude approximations'],
    numericals: [
      { q: 'At f = 10·fc for a 1st-order practical RC LPF, compute exact |H| and gain in dB.', ans: '|H| = 0.0995, Gain = -20.04 dB', exp: '|H| = 1/√(1 + 10²) = 1/√101 = 0.0995; 20·log10(0.0995) = -20.04 dB.' },
      { q: 'How much more attenuation does a 2nd-order filter provide at 10·fc vs 1st-order?', ans: '-40 dB vs -20 dB (20 dB extra)', exp: 'Slope scales linearly with filter order: 2 × (-20 dB/dec) = -40 dB/dec.' }
    ],
    experiment: { aim: 'Toggle [IDEAL] and [PRACTICAL] curves in the Bode plotter.', components: 'RC LPF R = 1 kΩ, C = 100 nF (fc ≈ 1.59 kHz)', steps: 'Compare Ideal |H| at f = 2 kHz (0 V) vs Practical |H| at f = 2 kHz (~0.623 V/V).' },
    mcqs: [
      ['An ideal filter characteristic has:', 'Instantaneous vertical transition at cutoff', 'Gradual -20 dB/decade slope', '45° phase lag at fc', 'Non-zero output at all frequencies', 0, 'Ideal brick-wall filters assume zero transition band.'],
      ['The stopband slope of a single-stage practical RC or RL filter is:', '-20 dB/decade (-6 dB/octave)', '-40 dB/decade', '-3 dB/decade', '0 dB/decade', 0, 'Each single reactive pole contributes -20 dB per factor of 10 in frequency.'],
      ['At f = 2·fc, what is the practical 1st-order LPF output amplitude ratio?', '1/√5 ≈ 0.447 (-6.99 dB)', '0 (complete block)', '0.707', '0.500', 0, '|H| = 1/√(1 + 2²) = 1/√5 = 0.4472.'],
      ['Why do real capacitors degrade ultra-high-frequency filter performance?', 'Lead inductance (ESL) and ESR', 'Infinite Q factor', 'Zero permittivity', 'Negative capacitance', 0, 'Real-world component ESR and ESL create self-resonance above which bypass efficiency drops.'],
      ['Which button lets you inspect brick-wall vs real-world curves directly in ElectroLab?', 'Ideal vs Practical Toggle', 'K-Map Minifier', '555 Astable Selector', 'Shockley Diode Lock', 0, 'Use the [IDEAL] [PRACTICAL] [BOTH] toggle in the Frequency Response module.']
    ]
  },
  {
    num: 4, id: 'ch4', title: 'Passive Low-Pass Filters', topology: 'rc_lpf', simId: 'rc_low_pass',
    objectives: ['Explain passive LPF topology (impedance high at high f in series, or low at high f in shunt)', 'Verify energy conservation (no power gain)'],
    explanation: 'A passive Low-Pass Filter routes low frequencies unimpeded to the output while shunting high frequencies to ground (via capacitor C) or blocking them in series (via inductor L).',
    definitions: [
      { term: 'Shunt Bypass Path', desc: 'Capacitor from Vout to GND looks open at DC and shorted at very high f.' },
      { term: 'Series Choke Path', desc: 'Inductor in series acts as a short at DC and high impedance at high f.' }
    ],
    formula: 'Passive Gain Constraint:  0 ≤ |H(jω)| ≤ 1   (Gain ≤ 0 dB)',
    derivation: 'Voltage division across positive real/reactive passive elements bounds |Vout| ≤ |Vin| at every frequency.',
    applications: ['DAC reconstruction smoothing', 'Switched-mode supply output LC ripple filtering'],
    numericals: [
      { q: 'If a passive LPF has |H| = 0.8 at 500 Hz for Vin = 10 Vrms, find Vout and attenuation in dB.', ans: 'Vout = 8.00 Vrms (-1.94 dB)', exp: 'Vout = 0.8 × 10 = 8 Vrms; dB = 20·log10(0.8) = -1.94 dB.' },
      { q: 'Why does a heavy load resistor RL connected to Vout shift an RC LPF cutoff upward?', ans: 'R_eq = R || RL < R lowers τ and raises fc', exp: 'Loading places RL in parallel with C, lowering Thevenin resistance Rth = R || RL, so fc = 1/(2π Rth C) increases.' }
    ],
    experiment: { aim: 'Compare DC (0 Hz), f < fc, f = fc, and f = 10·fc transmission.', components: 'RC LPF (1 kΩ, 100 nF)', steps: 'Sweep input frequency from 50 Hz to 16 kHz and plot output peak drop.' },
    mcqs: [
      ['In a passive filter, the maximum possible steady-state sinusoidal voltage gain |H| is:', '1 (0 dB)', '10 (+20 dB)', '100 (+40 dB)', 'Infinite', 0, 'Passive RLC circuits contain no power-supply energy gain and satisfy |H| ≤ 1 for LPF/HPF.'],
      ['Where should Vout be measured in an RC Low-Pass Filter?', 'Across the capacitor C', 'Across the resistor R', 'Across Vin', 'Across a diode', 0, 'Taking Vout across shunt C gives H = Xc/(R + jω...) passing low f.'],
      ['For an RL Low-Pass Filter, Vout is taken across:', 'The shunt resistor R', 'The series inductor L', 'Both R and L together', 'The AC source', 0, 'With L in series and R to GND, low f passes through short L to appear across R.'],
      ['At DC (f = 0 Hz), an unloaded RC LPF capacitor behaves as an:', 'Open circuit (|H| = 1)', 'Short circuit (|H| = 0)', 'Oscillator', 'Negative resistor', 0, 'Xc → ∞ at 0 Hz so zero current flows in R and Vout = Vin.'],
      ['What happens to a square wave passed through a low-pass filter with fc below the fundamental?', 'Sharp corners round off toward a smoothed triangle/sine', 'Edges sharpen into Dirac impulses', 'Amplitude doubles', 'Polarity inverts', 0, 'Attenuating high-order odd harmonics (3f, 5f, 7f...) rounds fast square edges.']
    ]
  },
  {
    num: 5, id: 'ch5', title: 'Series RL Low-Pass Filter', topology: 'rl_lpf', simId: 'rl_low_pass',
    objectives: ['Analyze series RL divider with Vout across R', 'Calculate fc = R/(2πL), τ = L/R, |H(jω)|, and φ'],
    explanation: 'In a Series RL Low-Pass Filter, the inductor L is placed in series with the input and Vout is measured across resistor R connected to ground. Because XL = ωL starts at 0 Ω at DC and grows linearly with frequency, L passes low frequencies cleanly across R while dropping high frequencies across L.',
    definitions: [
      { term: 'Inductor Time Constant', desc: 'τ = L / R (seconds). Increasing R lowers τ and increases cutoff frequency!' },
      { term: 'Complex Inductor Impedance', desc: 'ZL = jωL (phase +90°). Current lags input voltage.' }
    ],
    formula: 'H(jω) = R / (R + jωL),  |H| = R/√(R²+(ωL)²),  φ = -tan⁻¹(ωL/R),  fc = R/(2πL)',
    derivation: 'By voltage divider: Vout/Vin = R / (R + jωL). Setting ωc·L = R gives ωc = R/L → fc = R/(2πL) and |H(fc)| = 1/√2.',
    applications: ['High-current DC motor EMI suppression chokes', 'Loudspeaker woofer crossovers'],
    numericals: [
      { q: 'Compute fc and τ for Series RL LPF with R = 1 kΩ and L = 100 mH.', ans: 'fc = 1.592 kHz, τ = 100 µs', exp: 'fc = 1000 / (2π × 0.1) = 1591.55 Hz = 1.592 kHz; τ = L/R = 0.1/1000 = 100 µs.' },
      { q: 'Find |H| and phase φ for the circuit above at f = 3 kHz (XL = 1885 Ω).', ans: '|H| = 0.4686 (-6.58 dB), φ = -62.05°', exp: '|H| = 1000/√(1000²+1885²) = 0.4686; φ = -atan2(1885, 1000) = -62.05°.' }
    ],
    experiment: { aim: 'Verify Series RL LPF response and confirm doubling R doubles fc.', components: 'L = 100 mH, R = 1 kΩ → 2 kΩ, 5 Vp AC source', steps: 'Note fc = 1.59 kHz at R=1kΩ. Slide R to 2kΩ and confirm fc doubles to 3.18 kHz.' },
    mcqs: [
      ['In a Series RL Low-Pass Filter, Vout is measured across:', 'Resistor R', 'Inductor L', 'Input source', 'Ground terminal only', 0, 'Output across R gives H(jω) = R/(R + jωL).'],
      ['The cutoff frequency of a Series RL filter is:', 'fc = R / (2πL)', 'fc = 1 / (2πRL)', 'fc = L / (2πR)', 'fc = 2πRL', 0, 'Cutoff occurs when XL = R, so 2πfc·L = R → fc = R/(2πL).'],
      ['If R is doubled while L stays constant in an RL LPF, the cutoff frequency fc:', 'Doubles', 'Halves', 'Stays the same', 'Drops by √2', 0, 'Because fc = R/(2πL), fc is proportional to R.'],
      ['At f = fc in an RL Low-Pass Filter, what is the phase angle φ?', '-45°', '+45°', '-90°', '0°', 0, 'φ = -tan⁻¹(ωL/R) = -tan⁻¹(1) = -45°.'],
      ['What is the time constant τ of a Series RL circuit?', 'τ = L / R', 'τ = R · L', 'τ = R / L', 'τ = 1 / (RL)', 0, 'Inductive current transient settles with time constant τ = L/R.']
    ]
  },
  {
    num: 6, id: 'ch6', title: 'Series RC Low-Pass Filter', topology: 'rc_lpf', simId: 'rc_low_pass',
    objectives: ['Derive H(jω) = 1/(1 + jωRC)', 'Verify fc = 1/(2πRC) and τ = RC'],
    explanation: 'The Series RC Low-Pass Filter is the workhorse of analog electronics because capacitors are smaller, cheaper, and closer to ideal than bulky inductors. Input enters series resistor R and output is taken across capacitor C to GND.',
    definitions: [
      { term: 'RC Time Constant', desc: 'τ = R · C (seconds). Higher R or C lowers cutoff frequency fc.' },
      { term: 'Pole Frequency', desc: 'Corner frequency fc = 1/(2πτ) where output lags input by 45°.' }
    ],
    formula: 'H(jω) = 1/(1+jωRC),  |H| = 1/√(1+(ωRC)²),  φ = -tan⁻¹(ωRC),  fc = 1/(2πRC)',
    derivation: 'Vout/Vin = (1/jωC) / (R + 1/jωC) = 1 / (1 + jωRC). Magnitude crosses 1/√2 when ωRC = 1.',
    applications: ['Sensor analog input smoothing', 'PWM-to-DC low-pass conversion', 'Op-amp feedback stability'],
    numericals: [
      { q: 'Compute fc and τ for R = 1 kΩ, C = 100 nF.', ans: 'fc = 1.592 kHz, τ = 100 µs', exp: 'τ = 1000 × 100×10⁻⁹ = 100 µs; fc = 1/(2π×100 µs) = 1591.55 Hz.' },
      { q: 'If Vin = 5 Vp at f = fc = 1.592 kHz, compute exact Vout peak and phase.', ans: 'Vout = 3.536 Vp (-3.01 dB), φ = -45°', exp: 'At f = fc, |H| = 1/√2 = 0.7071 → Vout = 5 × 0.7071 = 3.536 Vp, lagging by 45°.' }
    ],
    experiment: { aim: 'Observe square-wave integration through an RC LPF.', components: 'R = 1 kΩ, C = 100 nF, Square wave 5 Vp', steps: 'Switch waveform to Square Wave, set f = 3 kHz (> fc), and observe rounded exponential edges.' },
    mcqs: [
      ['For an RC Low-Pass Filter, fc equals:', '1 / (2πRC)', 'RC / (2π)', 'R / (2πC)', '2πRC', 0, 'At cutoff Xc = R, so 1/(2πfcC) = R → fc = 1/(2πRC).'],
      ['Doubling C in an RC Low-Pass Filter causes fc to:', 'Halve', 'Double', 'Quadruple', 'Stay unchanged', 0, 'C is in the denominator of fc = 1/(2πRC).'],
      ['At f = 10·fc, output phase φ approaches:', '-84.3° (tending toward -90°)', '+84.3°', '-45°', '0°', 0, 'φ = -tan⁻¹(10) = -84.29°.'],
      ['Why is RC LPF preferred over RL LPF at audio frequencies?', 'Capacitors are compact, inexpensive, and free of magnetic core saturation', 'Capacitors have infinite voltage rating', 'Resistors block DC', 'Inductors work only on DC', 0, 'Audio-band inductors require large turns/cores with parasitic resistance and magnetic pickup.'],
      ['At f = fc with 10 Vp sine input, output amplitude Vout is:', '7.071 Vp', '5.000 Vp', '3.183 Vp', '10.00 Vp', 0, '10 × 0.7071 = 7.071 Vp.']
    ]
  },
  {
    num: 7, id: 'ch7', title: 'Cutoff Frequency and Half-Power Point', topology: 'rc_lpf', simId: 'rc_low_pass',
    objectives: ['Connect reactance equality (Xc = R or XL = R) to half-power point', 'Show why 50% power corresponds to 0.7071 voltage'],
    explanation: 'Why is cutoff defined at 70.7% voltage instead of 50% voltage? Because power delivered to a fixed resistive load scales with voltage squared (P = V²/R). When output voltage drops to 1/√2 = 0.7071 of passband amplitude, power drops to (1/√2)² = 1/2 = 50%!',
    definitions: [
      { term: 'Half-Power Frequency (fc)', desc: 'Frequency at which load power equals exactly 50% of maximum passband power.' },
      { term: 'Reactance Equality Condition', desc: 'In 1st-order RC/RL filters, fc occurs strictly when |X| = R.' }
    ],
    formula: 'P_out / P_max = (Vout / Vin)² = (1/√2)² = 0.50 (50%)',
    derivation: 'At ωc: |H| = 1/√(1 + 1²) = 1/√2 ≈ 0.7071. Therefore P/Pmax = |H|² = 0.50.',
    applications: ['Receiver channel bandwidth specification (-3 dB BW)', 'Amplifier upper/lower frequency limits'],
    numericals: [
      { q: 'If maximum passband load power is 200 mW into 50 Ω, find load power and Vrms at f = fc.', ans: 'P = 100 mW, Vrms = 2.236 Vrms', exp: 'At half-power P = 200/2 = 100 mW. Vrms = √(P·R) = √(0.1 × 50) = √5 = 2.236 Vrms.' },
      { q: 'Compute frequency at which power drops to 20% of Pmax in an RC LPF with fc = 1 kHz.', ans: 'f = 2.00 kHz', exp: '|H|² = 1/(1+(f/fc)²) = 0.2 → 1+(f/fc)² = 5 → f = 2·fc = 2.00 kHz.' }
    ],
    experiment: { aim: 'Confirm P/Pmax = 50.0% at f = fc in the -3 dB Explorer.', components: 'Filter Simulator + -3 dB Tab', steps: 'Set f = fc and verify Power Ratio reads 50.0% and Voltage Amplitude reads 70.71%.' },
    mcqs: [
      ['At the half-power cutoff frequency fc, output power relative to maximum passband power is:', '50%', '70.7%', '25%', '10%', 0, 'By definition, half-power point means Pout = 0.5 × Pmax.'],
      ['Why is the voltage ratio 0.7071 at the half-power point?', 'Power is proportional to V² ((1/√2)² = 0.5)', 'Voltage halves linearly with frequency', 'Current becomes infinite', 'Phase is 180°', 0, 'P = V²/R so V = √0.5 × Vmax = 0.7071 × Vmax.'],
      ['In a 1st-order RC filter, what relates Xc and R at f = fc?', 'Xc = R', 'Xc = 2R', 'Xc = R/2', 'Xc = 0', 0, 'ωcRC = R/Xc = 1 at cutoff.'],
      ['If output voltage falls to 0.5·Vin, what fraction of input power remains?', '25% (-6.02 dB)', '50% (-3.01 dB)', '70.7%', '12.5%', 0, 'Power ratio = 0.5² = 0.25 = 25%.'],
      ['For an RL filter, half-power cutoff occurs when:', 'XL = R', 'XL = 0', 'XL = 10·R', 'R = 0', 0, 'Half-power point |H| = 1/√2 occurs when R = XL = ωcL.']
    ]
  },
  {
    num: 8, id: 'ch8', title: 'Understanding -3 dB Frequency', topology: 'rc_lpf', simId: 'rc_low_pass',
    objectives: ['Compare voltage decibels 20·log10(V/Vmax) vs power decibels 10·log10(P/Pmax)', 'Compute exact -3.0103 dB value'],
    explanation: 'Engineers express gain ratios on a logarithmic decibel (dB) scale so huge spans compress neatly and cascaded gains add rather than multiply. Because P ∝ V², both 10·log10(0.5) and 20·log10(1/√2) evaluate identically to −3.0103 dB (commonly called "−3 dB").',
    definitions: [
      { term: 'Decibel (Power)', desc: 'dB = 10 · log10(P / P_ref).' },
      { term: 'Decibel (Voltage)', desc: 'dB = 20 · log10(V / V_ref) (same load impedance).' }
    ],
    formula: '10·log10(1/2) = 20·log10(1/√2) = -3.0103 dB',
    derivation: '20·log10(2^(-1/2)) = (-1/2) × 20·log10(2) = -10 × 0.30103 = -3.0103 dB.',
    applications: ['Bode plot corner standardization', 'Cascade RF/audio stage budget calculation'],
    numericals: [
      { q: 'Convert linear voltage gain |H| = 0.1 into decibels.', ans: '-20.00 dB', exp: '20·log10(0.1) = 20 × (-1) = -20.00 dB.' },
      { q: 'Two cascaded identical stages each lose -3.01 dB at f = fc. What is total loss at fc?', ans: '-6.02 dB (|H| = 0.500 V/V)', exp: 'Decibels add: -3.01 + (-3.01) = -6.02 dB; voltage multiplies: 0.7071 × 0.7071 = 0.500.' }
    ],
    experiment: { aim: 'Inspect the -3.01 dB dashed marker across Bode plots.', components: 'Dynamic Bode Plotter', steps: 'Move the frequency cursor directly onto fc and confirm Gain reads -3.01 dB.' },
    mcqs: [
      ['Evaluate exact 20·log10(1/√2) to 4 decimal places:', '-3.0103 dB', '-6.0206 dB', '-1.5051 dB', '-20.000 dB', 0, '10·log10(0.5) = -3.0103 dB.'],
      ['A voltage attenuation of 10× (|H| = 0.1) equals:', '-20 dB', '-10 dB', '-3 dB', '-40 dB', 0, '20·log10(0.1) = -20 dB.'],
      ['Why do two cascaded filter stages give -6 dB at the single-stage fc instead of -3 dB?', 'Losses in dB add (-3 dB + -3 dB)', 'Phases cancel', 'Inductors cancel capacitors', 'Gain doubles', 0, 'For identical decoupled stages, |H_total| = |H|² = (1/√2)² = 0.5 (-6.02 dB).'],
      ['Which formula correctly converts power ratio P/Pmax to decibels?', '10 · log10(P / Pmax)', '20 · log10(P / Pmax)', 'ln(P / Pmax)', '10 · (P / Pmax)', 0, 'Power decibels use a factor of 10; voltage/current decibels use 20.'],
      ['What linear amplitude ratio corresponds to -40 dB?', '0.01 (1%)', '0.1 (10%)', '0.001 (0.1%)', '0.25', 0, '10^(-40/20) = 10^-2 = 0.01.']
    ]
  },
  {
    num: 9, id: 'ch9', title: 'Frequency Response Derivation', topology: 'rc_lpf', simId: 'rc_low_pass',
    objectives: ['Derive complex phasor transfer function H(jω) = A + jB', 'Separate magnitude |H| and phase ∠H mathematically'],
    explanation: 'Phasor AC analysis replaces time derivatives d/dt with algebraic multiplier jω. Taking the magnitude of a complex fraction (N / D) gives |N| / |D|, and taking its angle gives ∠N − ∠D.',
    definitions: [
      { term: 'Transfer Function H(jω)', desc: 'Complex ratio Vout(jω) / Vin(jω) encoding both scaling and time shift.' },
      { term: 'Rationalization', desc: 'Multiplying numerator and denominator by the complex conjugate to extract real and imaginary parts.' }
    ],
    formula: 'H = N/D  ⇒  |H| = |N|/|D|,   ∠H = ∠N − ∠D',
    derivation: 'For H = 1/(1 + jωRC): |N|=1, ∠N=0°; |D|=√(1+(ωRC)²), ∠D=tan⁻¹(ωRC). Hence |H|=1/√(1+(ωRC)²) and φ = 0° − tan⁻¹(ωRC).',
    applications: ['General RLC network transfer analysis', 'Poles and zeros identification'],
    numericals: [
      { q: 'Express H(jω) = 1/(1 + j·2) in polar form (magnitude and angle).', ans: '|H| = 0.4472, φ = -63.43°', exp: '|D| = √(1 + 4) = √5 = 2.236 → 1/2.236 = 0.4472; φ = -tan⁻¹(2) = -63.43°.' },
      { q: 'For H(jω) = j3 / (4 + j3), find |H| and phase φ.', ans: '|H| = 0.600, φ = +53.13°', exp: '|N|=3, |D|=√(16+9)=5 → |H|=0.60; ∠N=+90°, ∠D=tan⁻¹(3/4)=36.87° → φ=90°-36.87°=+53.13°.' }
    ],
    experiment: { aim: 'Compare computed polar form |H|∠φ with live sine wave amplitude & delay.', components: 'Oscilloscope Sine Generator', steps: 'Measure time shift Δt between Vin and Vout peaks on the oscilloscope and confirm φ = -360°·f·Δt.' },
    mcqs: [
      ['Using phasors, capacitor impedance Zc in jω-domain equals:', '1 / (jωC) = -j / (ωC)', 'jωC', 'R + jωC', 'j / ωC', 0, 'Differentiating i = C dV/dt yields I = jωC·V → Zc = V/I = 1/(jωC).'],
      ['The phase angle of numerator jωRC alone is:', '+90°', '0°', '-90°', '+45°', 0, 'Pure positive imaginary +j lies at +90° in the complex plane.'],
      ['If H(jω) = 1/(1 + jωRC), phase φ as ω → ∞ approaches:', '-90°', '+90°', '0°', '-45°', 0, '-tan⁻¹(∞) = -90°.'],
      ['By division rule ∠H = ∠N − ∠D, if N = jωL and D = R + jωL then φ equals:', '90° − tan⁻¹(ωL/R)', '-tan⁻¹(ωL/R)', 'tan⁻¹(ωL/R)', '-90°', 0, 'Numerator jωL contributes +90° minus denominator angle tan⁻¹(ωL/R).'],
      ['Which property lets us find square-wave output from H(jω)?', 'Linearity & Fourier harmonic superposition', 'Diode clipping', 'Thermal noise', 'DC saturation', 0, 'Because linear passive filters obey superposition, each sinusoidal Fourier harmonic scales independently by H(jkω).']
    ]
  },
  {
    num: 10, id: 'ch10', title: 'Passive High-Pass Filters', topology: 'rc_hpf', simId: 'rc_high_pass',
    objectives: ['Explain DC blocking and high-frequency transmission', 'Distinguish phase lead (+90° → +45° → 0°) from LPF phase lag'],
    explanation: 'A passive High-Pass Filter attenuates DC and slow drift below fc while passing rapid changes cleanly. Unlike LPF where output lags input, an HPF output leads the input in phase (+90° near 0 Hz down to 0° well above fc).',
    definitions: [
      { term: 'AC Coupling', desc: 'Using a series capacitor to pass AC audio/data while blocking unwanted DC bias offset.' },
      { term: 'Phase Lead', desc: 'Output waveform peaks earlier in time than the sinusoidal input (+φ > 0°).' }
    ],
    formula: 'H(0) = 0  (DC blocked),   H(fc) = 0.7071 ∠+45°,   H(∞) = 1 ∠0°',
    derivation: 'At ω → ∞, series C acts as a short circuit or shunt L acts as an open circuit, transferring 100% of Vin to Vout.',
    applications: ['AC-coupled amplifier stages', 'Audio tweeter crossovers', 'Edge differentiation'],
    numericals: [
      { q: 'Why does an HPF convert a low-frequency square wave into sharp positive/negative spikes?', ans: 'It acts as a differentiator (blocks flat DC plateaus, passes fast edges)', exp: 'When τ << T/2, capacitor charges quickly after each step, leaving exponential spikes Vout ≈ ±2Vp·e^(-t/RC).' },
      { q: 'Compute |H| at f = 0.1·fc for a 1st-order passive HPF.', ans: '|H| = 0.0995 (-20.04 dB)', exp: '0.1 / √(1 + 0.01) = 0.0995 (symmetrical 20 dB/decade stopband slope below fc).' }
    ],
    experiment: { aim: 'Feed a square wave into RC HPF below fc to observe edge-differentiation spikes.', components: 'RC HPF (R = 1 kΩ, C = 100 nF, fc = 1.59 kHz)', steps: 'Select Square Wave at 200 Hz (well below fc) and observe fast decaying spikes.' },
    mcqs: [
      ['What is the steady-state DC (0 Hz) output of an ideal High-Pass Filter?', '0 V (complete rejection)', 'Vin', '0.707·Vin', '-Vin', 0, 'At 0 Hz, capacitor Xc = ∞ (open) or shunt inductor XL = 0 (short to GND).'],
      ['At f = fc in a 1st-order passive HPF, the output phase relative to input is:', '+45° (leading)', '-45° (lagging)', '+90°', '0°', 0, 'φ = 90° − 45° = +45°.'],
      ['At frequencies well above fc (f = 100·fc), HPF output approaches:', 'Vin in amplitude and 0° phase', 'Zero output', '+90° phase', 'Inverted output', 0, '|H| → 1 and φ → 0° in the passband.'],
      ['Using an HPF between transistor amplifier stages prevents:', 'DC bias operating points of Stage 1 from upsetting Stage 2', 'AC gain', 'Input impedance', 'Power supply startup', 0, 'Coupling capacitors isolate DC bias levels while transferring AC signal swings.'],
      ['Below cutoff fc, a 1st-order passive HPF attenuates signals at:', '+20 dB/decade rising slope (20 dB drop per decade down)', '0 dB/decade', '-40 dB/decade down', '100 dB/decade', 0, 'Gain drops by 20 dB each decade frequency decreases below fc.']
    ]
  },
  {
    num: 11, id: 'ch11', title: 'Series RL High-Pass Filter', topology: 'rl_hpf', simId: 'rl_high_pass',
    objectives: ['Verify RL HPF schematic with series R and shunt L to ground', 'Derive H(jω) = jωL / (R + jωL) and φ = 90° − tan⁻¹(ωL/R)'],
    explanation: 'In a Series RL High-Pass Filter, input connects through series resistor R and the output is measured across shunt inductor L to ground. At DC (0 Hz), an ideal inductor acts like a wire shorting Vout to 0 V. As frequency rises, XL = ωL increases so more voltage develops across L.',
    definitions: [
      { term: 'Inductive DC Short', desc: 'At f = 0 Hz, XL = 0 Ω shorts Vout directly to ground.' },
      { term: 'High-Frequency Open Behavior', desc: 'As f → ∞, XL >> R, allowing virtually all Vin to appear across L.' }
    ],
    formula: 'H(jω) = jωL/(R+jωL),  |H| = ωL/√(R²+(ωL)²),  φ = 90° − tan⁻¹(ωL/R),  fc = R/(2πL)',
    derivation: 'Voltage divider across L: Vout/Vin = jωL / (R + jωL). At ωcL = R, |H| = 1/√2 and φ = 90° − 45° = +45°.',
    applications: ['RF bias-tee DC blocking / isolation chokes', 'Tweeter crossover high-pass branch'],
    numericals: [
      { q: 'Find fc for Series RL HPF with R = 500 Ω, L = 50 mH.', ans: 'fc = 1.592 kHz', exp: 'fc = R/(2πL) = 500 / (2π × 0.05) = 1591.55 Hz.' },
      { q: 'Compute |H| and phase φ at f = 500 Hz for R = 1 kΩ, L = 100 mH (XL = 314.16 Ω).', ans: '|H| = 0.2997 (-10.47 dB), φ = +72.56°', exp: '|H| = 314.16 / √(1000²+314.16²) = 0.2997; φ = 90° - atan2(314.16, 1000) = 90° - 17.44° = +72.56°.' }
    ],
    experiment: { aim: 'Compare RL High-Pass vs RL Low-Pass side-by-side at f = fc.', components: 'R = 1 kΩ, L = 100 mH (fc = 1.59 kHz)', steps: 'Verify both share identical fc = 1.59 kHz while phases differ by exactly 90° (+45° vs -45°).' },
    mcqs: [
      ['In a Series RL High-Pass Filter, Vout is taken across:', 'The shunt inductor L', 'The series resistor R', 'Both elements', 'The mains line', 0, 'Output across L gives H(jω) = jωL / (R + jωL).'],
      ['Why is Vout = 0 V at DC in an ideal RL High-Pass Filter?', 'Ideal inductor acts as a short circuit (XL = 0) to ground at DC', 'Resistor becomes infinite', 'Inductor explodes', 'Source turns off', 0, 'With zero inductive reactance at 0 Hz, node Vout is tied directly to GND.'],
      ['The cutoff frequency of a Series RL HPF is:', 'R / (2πL)', '2πL / R', '1 / (2πRC)', '√(L/R)', 0, 'Both RL LPF and RL HPF share cutoff fc = R/(2πL).'],
      ['For RL HPF at low frequency (ωL << R), phase angle φ approaches:', '+90°', '-90°', '0°', '-45°', 0, 'φ = 90° − tan⁻¹(≈0) = +90°.'],
      ['Increasing L in an RL High-Pass Filter causes cutoff fc to:', 'Decrease (passes lower frequencies)', 'Increase', 'Stay constant', 'Go to zero instantly', 0, 'Because L is in the denominator of fc = R/(2πL), larger L lowers fc.']
    ]
  },
  {
    num: 12, id: 'ch12', title: 'Series RC High-Pass Filter', topology: 'rc_hpf', simId: 'rc_high_pass',
    objectives: ['Verify RC HPF schematic with series C and shunt R to ground', 'Apply H(jω) = jωRC / (1 + jωRC)'],
    explanation: 'In a Series RC High-Pass Filter, capacitor C sits in series with the signal path and resistor R sits across Vout to ground. At DC, C acts as an open circuit blocking current so Vout = 0 V. Above fc = 1/(2πRC), Xc << R so signal passes straight across R.',
    definitions: [
      { term: 'Coupling Capacitor', desc: 'Series C blocking steady DC while transferring rapid AC fluctuations.' },
      { term: 'Bleed / Load Resistor', desc: 'Shunt R providing DC ground return path at Vout and setting fc with C.' }
    ],
    formula: 'H(jω) = jωRC/(1+jωRC),  |H| = ωRC/√(1+(ωRC)²),  φ = 90° − tan⁻¹(ωRC),  fc = 1/(2πRC)',
    derivation: 'Vout/Vin = R / (R + 1/jωC). Multiplying numerator and denominator by jωC gives H(jω) = jωRC / (1 + jωRC).',
    applications: ['Microphones & op-amp AC coupling', 'Sub-bass rumble filter in audio mixers'],
    numericals: [
      { q: 'Select C for a 100 Hz audio HPF using R = 10 kΩ.', ans: 'C ≈ 159 nF (standard 150 nF or 180 nF)', exp: 'C = 1/(2π·R·fc) = 1/(2π × 10⁴ × 100) = 159.15 nF.' },
      { q: 'Compute Vout for 5 Vp at f = 3 kHz using R = 1 kΩ, C = 100 nF (fc = 1.592 kHz).', ans: 'Vout = 4.415 Vp (-1.08 dB), φ = +27.95°', exp: 'Ratio f/fc = 1.885 → |H| = 1.885/√(1+1.885²) = 0.883 → 5×0.883 = 4.415 Vp.' }
    ],
    experiment: { aim: 'Verify phase lead of +45° at fc on dual-trace oscilloscope.', components: 'C = 100 nF, R = 1 kΩ, f = 1592 Hz Sine', steps: 'Confirm Vout peaks 1/8 period (45°) EARLIER than Vin.' },
    mcqs: [
      ['In a Series RC High-Pass Filter, which component is connected in series with Vin?', 'Capacitor C', 'Resistor R', 'Inductor L', 'Zener Diode', 0, 'Series C blocks DC while shunt R drops output voltage to GND.'],
      ['The cutoff frequency of a Series RC High-Pass Filter is:', '1 / (2πRC)', 'R / (2πC)', '2πRC', 'C / (2πR)', 0, 'fc = 1/(2πRC) where Xc = R.'],
      ['At f = fc in an RC High-Pass Filter, output voltage lags or leads input by:', 'Leads by +45°', 'Lags by -45°', 'Lags by -90°', '0°', 0, 'φ = 90° − tan⁻¹(1) = +45° (leading).'],
      ['To extend low-frequency bass response down to 20 Hz with fixed R = 10 kΩ, you should:', 'Increase C (since fc ∝ 1/C)', 'Decrease C', 'Decrease R', 'Short C out', 0, 'Larger C lowers fc = 1/(2πRC).'],
      ['Swapping R and C positions in a Series RC LPF converts it into:', 'Series RC High-Pass Filter', 'Band-Stop Filter', 'Half-wave rectifier', 'Voltage doubler', 0, 'Putting C in series and R in shunt transforms an LPF directly into an HPF.']
    ]
  },
  {
    num: 13, id: 'ch13', title: 'Band-Pass Filters', topology: 'rlc_bpf', simId: 'rlc_band_pass',
    objectives: ['Analyze series RLC resonance f0 = 1/(2π√LC)', 'Compute quality factor Q and -3 dB bandwidth BW = f0/Q'],
    explanation: 'A passive Band-Pass Filter places L and C in series with input, measuring output across R. Below resonance f0, capacitor Xc dominates and blocks signal. Above f0, inductor XL dominates and blocks signal. Right at f0, XL = Xc cancels completely (net reactance = 0), so |H(f0)| = 1.',
    definitions: [
      { term: 'Resonant Frequency (f0)', desc: 'Center frequency f0 = 1/(2π√(LC)) where reactive impedances cancel (XL = Xc).' },
      { term: 'Quality Factor (Q)', desc: 'Selectivity Q = (1/R)√(L/C) = f0 / BW.' },
      { term: 'Bandwidth (BW)', desc: 'Passband width between lower f1 and upper f2 -3 dB frequencies: BW = f2 − f1 = R/(2πL).' }
    ],
    formula: 'f0 = 1/(2π√(LC)),  BW = f0/Q = R/(2πL),  Q = (1/R)√(L/C),  H(jω)=R/(R+j(XL-Xc))',
    derivation: 'Z = R + j(ωL - 1/ωC). Output across R is Vout/Vin = R/Z. Minimum impedance Z = R occurs at ω0²LC = 1.',
    applications: ['AM/FM IF tuned stages', 'Graphic equalizer middle frequency bands', 'Telemetry bandpass channels'],
    numericals: [
      { q: 'Compute f0, Q, and BW for Series RLC BPF with R = 100 Ω, L = 25 mH, C = 1000 nF.', ans: 'f0 = 1.007 kHz, Q = 1.58, BW = 636.6 Hz', exp: 'f0 = 1/(2π√(0.025×10⁻⁶)) = 1006.58 Hz; Q = (1/100)√(0.025/10⁻⁶) = 1.581; BW = 100/(2π×0.025) = 636.6 Hz.' },
      { q: 'Find exact lower (f1) and upper (f2) -3 dB cutoffs for the circuit above.', ans: 'f1 ≈ 738 Hz, f2 ≈ 1375 Hz (f2 − f1 = 637 Hz)', exp: 'α = R/2L = 2000; ω1,2 = ∓2000 + √(2000² + 6324.6²) → f1 = 738.3 Hz, f2 = 1374.9 Hz.' }
    ],
    experiment: { aim: 'Verify zero phase shift (0°) and unity peak gain at series resonance f0.', components: 'L = 25 mH, C = 1 µF, R = 100 Ω', steps: 'Set f = 1007 Hz in RLC Band-Pass mode and confirm |H| = 1.000 and φ = 0.0°.' },
    mcqs: [
      ['In a Series RLC Band-Pass Filter at resonance f = f0, what is the net reactance XL − Xc?', 'Zero (XL = Xc)', 'Infinite', 'Equal to R', '-2R', 0, 'Inductive and capacitive reactances have equal magnitudes and opposite signs, canceling to 0 Ω.'],
      ['The resonant center frequency f0 equals:', '1 / (2π√(LC))', '2π√(LC)', 'R / (2πL)', '1 / (2πRC)', 0, 'Setting ωL = 1/(ωC) solves directly to ω0 = 1/√(LC).'],
      ['Reducing series resistance R in a Series RLC Band-Pass Filter causes Q to:', 'Increase (narrower, sharper passband)', 'Decrease', 'Stay unchanged', 'Become negative', 0, 'Since Q = (1/R)√(L/C), lower damping R raises Q and narrows BW = R/(2πL).'],
      ['What is the phase angle φ of a Series RLC Band-Pass Filter right at f0?', '0° (in phase)', '-45°', '+90°', '180°', 0, 'With XL - Xc = 0, Z = R purely real, so output is in phase with input.'],
      ['Bandwidth BW of a Series RLC BPF equals:', 'f2 − f1 = f0 / Q', 'f1 + f2', '2 · f0', 'Q / f0', 0, 'By definition, BW spans between the lower and upper -3 dB frequencies f1 and f2.']
    ]
  },
  {
    num: 14, id: 'ch14', title: 'Band-Stop Filters', topology: 'rlc_bsf', simId: 'rlc_band_stop',
    objectives: ['Analyze passive RLC notch (band-stop) filter across a shunt series-LC tank', 'Observe sharp attenuation H(f0) = 0 while H(0) = H(∞) = 1'],
    explanation: 'A passive Band-Stop (Notch) Filter places resistor R in series with the input and connects a series LC tank across Vout to ground. Far from f0, the LC tank looks very high impedance so Vin passes cleanly across Vout. Right at f0, XL = Xc makes the series LC tank act as a 0 Ω short across Vout, trapping the unwanted frequency!',
    definitions: [
      { term: 'Notch Frequency (f0)', desc: 'Center stopband frequency where series LC tank shorts Vout toward 0 V.' },
      { term: 'Rejection Bandwidth', desc: 'Band f2 − f1 within which signal drops more than 3 dB below passband.' }
    ],
    formula: 'H(jω) = j(XL - Xc) / (R + j(XL - Xc)),   f0 = 1/(2π√(LC)),   |H(f0)| = 0',
    derivation: 'Ztank = j(ωL − 1/ωC). Voltage divider Vout/Vin = Ztank / (R + Ztank). At ω0²LC = 1, Ztank = 0 → Vout = 0.',
    applications: ['50 Hz / 60 Hz hum rejection in ECG & audio consoles', 'RF interference trapping'],
    numericals: [
      { q: 'Verify attenuation of R = 100 Ω, L = 25 mH, C = 1 µF Band-Stop filter at f = 1006.6 Hz.', ans: '|H| ≈ 0.000 (deep notch)', exp: 'At f0, XL ≈ 158.11 Ω and Xc ≈ 158.11 Ω so Ztank → 0 Ω and Vout → 0 V.' },
      { q: 'At f = 100 Hz (well below notch f0 = 1.01 kHz), compute |H| for the same filter.', ans: '|H| = 0.998 (-0.02 dB passband)', exp: 'Xc = 1591.5 Ω, XL = 15.7 Ω → |X| = 1575.8 Ω; |H| = 1575.8 / √(100² + 1575.8²) = 0.998.' }
    ],
    experiment: { aim: 'Tune frequency right through notch f0 and observe live null in output sine wave.', components: 'RLC Band-Stop (100 Ω, 25 mH, 1 µF)', steps: 'Sweep f from 400 Hz → 1007 Hz → 3000 Hz and watch output vanish at f0 and recover outside it.' },
    mcqs: [
      ['In an ideal passive Band-Stop Filter, what is |H(0)|, |H(f0)|, and |H(∞)|?', '1 at DC, 0 at f0, 1 at ∞', '0 at DC, 1 at f0, 0 at ∞', '1 everywhere', '0 everywhere', 0, 'Band-stop transmits both low and high frequencies while canceling center notch f0.'],
      ['Why does output drop to zero at resonance in a shunt series-LC notch filter?', 'XL and Xc cancel, making shunt LC tank impedance Ztank = 0 Ω', 'Resistor R becomes open circuit', 'Source shorts internally', 'Current becomes zero', 0, 'At series LC resonance, inductive and capacitive reactances cancel out to leave zero shunt impedance.'],
      ['Noticeable noise around 60 Hz in an instrumentation amplifier is best cured using a:', '60 Hz Band-Stop (Notch) Filter', '10 Hz Low-Pass Filter only', '100 kHz High-Pass Filter', 'Voltage Multiplier', 0, 'A notch tuned to 60 Hz suppresses hum without distorting desired signal frequencies above 60 Hz.'],
      ['In this passive BSF topology, phase jumps from negative below f0 to positive above f0 by:', '180° step at the notch zero', '45°', '0°', '360°', 0, 'Crossing zero on the imaginary axis reverses the sign of X = XL - Xc from negative to positive.'],
      ['Larger series resistance R in this BSF makes the rejection notch:', 'Wider (larger BW = R / 2πL)', 'Narrower', 'Shift to 0 Hz', 'Turn into an LPF', 0, 'BW = R/(2πL), so higher R widens the rejected stopband.']
    ]
  },
  {
    num: 15, id: 'ch15', title: 'Comparison of All Four Filters', topology: 'rc_lpf', simId: 'rc_low_pass',
    objectives: ['Compare LPF, HPF, BPF, and BSF magnitude/phase/cutoff properties in one matrix', 'Overlay multi-trace Bode plots simultaneously'],
    explanation: 'Understanding how all four fundamental filter curves complement each other enables rapid system architecture design: LPF smooths transients, HPF removes DC drift, BPF isolates carriers/channels, and BSF kills discrete interferers.',
    definitions: [
      { term: 'Complementary Filters', desc: 'LPF and HPF sharing identical fc whose squared magnitudes satisfy |H_LPF|² + |H_HPF|² = 1.' },
      { term: 'Bode Superposition', desc: 'Cascading an LPF (fc2) and HPF (fc1 < fc2) forms a wide Band-Pass Filter.' }
    ],
    formula: '|H_LPF(jω)|² + |H_HPF(jω)|² = 1/(1+(ωτ)²) + (ωτ)²/(1+(ωτ)²) = 1',
    derivation: 'Sum of 1st-order LPF and HPF power transfers equals 100% across all frequencies!',
    applications: ['Speaker 3-way crossovers (LPF+BPF+HPF)', 'Superheterodyne receivers', 'ADC anti-aliasing + DC offset removal'],
    numericals: [
      { q: 'If 1st-order RC LPF has |H| = 0.80 at some frequency f, compute |H| of a matching RC HPF (same R, C) at the same f.', ans: '|H_HPF| = 0.60', exp: 'Using |H_LPF|² + |H_HPF|² = 1: |H_HPF| = √(1 − 0.8²) = √0.36 = 0.60.' },
      { q: 'Design a wide BPF spanning 200 Hz to 5 kHz by cascading HPF and LPF. Which fc goes where?', ans: 'HPF fc1 = 200 Hz, LPF fc2 = 5 kHz (passband = 200..5000 Hz)', exp: 'Signals above 200 Hz pass the HPF and below 5 kHz pass the LPF, forming a wide band-pass.' }
    ],
    experiment: { aim: 'Compare all 4 Bode magnitude traces in the Comparison Table tab.', components: 'Comparison Multi-Curve Plot', steps: 'Verify LPF (-3dB @ fc), HPF (-3dB @ fc), BPF (0dB peak @ f0), and BSF (deep notch @ f0).' },
    mcqs: [
      ['For matching RC LPF and HPF with identical R and C, what equals 1 at every frequency?', '|H_LPF|² + |H_HPF|²', '|H_LPF| + |H_HPF|', '|H_LPF| − |H_HPF|', '|H_LPF| / |H_HPF|', 0, 'Total normalized power sums identically to 1.'],
      ['Which filter attenuates high frequencies and passes DC?', 'Low-Pass Filter', 'High-Pass Filter', 'Band-Pass Filter', 'Band-Stop Filter', 0, 'LPF passes 0 Hz..fc cleanly and attenuates f > fc.'],
      ['Which filter requires two cutoff boundaries f1 and f2 to define its passband?', 'Band-Pass Filter', '1st-order RC LPF', '1st-order RL HPF', '1st-order RC HPF', 0, 'BPF passes frequencies strictly inside [f1, f2].'],
      ['Which filter is used for AC coupling between amplifier stages?', 'High-Pass Filter', 'Low-Pass Filter', 'Band-Stop Filter', 'Half-wave rectifier', 0, 'Series capacitor HPF blocks DC bias while coupling AC signals.'],
      ['Cascading a 100 Hz HPF with a 3 kHz LPF behaves overall as a:', 'Band-Pass Filter (100 Hz – 3 kHz)', 'Band-Stop Filter', 'All-Pass Delay', '50 Hz Notch', 0, 'Only frequencies > 100 Hz AND < 3 kHz pass both stages unattenuated.']
    ]
  },
  {
    num: 16, id: 'ch16', title: 'Practical Applications and Engineering Experiments', topology: 'rc_lpf', simId: 'rc_low_pass',
    objectives: ['Select passive R, L, C values for real audio, sensor, and power-filtering tasks', 'Verify practical tolerances and thermal/impedance loading effects'],
    explanation: 'Real engineering design integrates everything: computing component values from fc = 1/(2πRC), choosing standard E24/E12 parts, avoiding source/load impedance loading (keep RL ≥ 10·R), and inspecting oscilloscope waveforms and Bode margins.',
    definitions: [
      { term: 'Impedance Bridging', desc: 'Ensuring load RL ≥ 10·Rsource so connected instruments do not pull cutoff frequency off target.' },
      { term: 'Anti-Aliasing Margin', desc: 'Placing LPF fc comfortably below half the ADC sampling frequency (Nyquist fs/2).' }
    ],
    formula: 'Design Rule: Choose C standard value → R = 1/(2π·fc·C); verify RL ≥ 10·R',
    derivation: 'Because standard capacitor values are sparser than resistors, engineers pick C first and solve R = 1/(2π·fc·C).',
    applications: ['Biomedical ECG front-end (HPF 0.5Hz + LPF 150Hz + 50Hz Notch)', 'Class-D PWM audio LC reconstruction', 'Thermocouple noise filtering'],
    numericals: [
      { q: 'Design an ADC anti-aliasing RC LPF for fc = 10 kHz using standard C = 1 nF.', ans: 'R = 15.92 kΩ (choose E24 16 kΩ → fc = 9.95 kHz)', exp: 'R = 1/(2π × 10000 × 10⁻⁹) = 15.915 kΩ. Using 16 kΩ yields 9.95 kHz (within 0.5%).' },
      { q: 'Design an audio sub-sonic HPF for fc = 20 Hz using R = 10 kΩ. What standard C fits best?', ans: 'C ≈ 796 nF (choose 820 nF or 1 µF → 15.9 Hz)', exp: 'C = 1/(2π × 10000 × 20) = 795.8 nF.' }
    ],
    experiment: { aim: 'Design, build, and test a 1 kHz audio LPF on the Real-Time Simulator.', components: 'C = 10 nF, R = 15.9 kΩ (16 kΩ), f test = 100 Hz, 1 kHz, 10 kHz', steps: 'Enter R = 16000 Ω, C = 10 nF in Simulator; confirm fc ≈ 995 Hz and verify -20 dB drop at 10 kHz.' },
    mcqs: [
      ['When designing a filter circuit, why do engineers usually pick C first and then calculate R?', 'Standard E-series resistor values offer much finer steps than capacitors', 'Capacitors have zero tolerance', 'Resistors cost more than inductors', 'C does not affect fc', 0, 'Precision 1% resistors exist in E96/E24 steps whereas capacitors are stocked in coarser E6/E12 values.'],
      ['To avoid loading distortion on a passive RC filter, load resistance RL should generally be:', 'At least 10× filter resistor R', 'Smaller than R', 'Equal to 0 Ω', 'Purely inductive', 0, 'If RL ≥ 10R, parallel loading alters cutoff by less than 10%.'],
      ['An ECG front-end uses a 0.5 Hz HPF primarily to remove:', 'Electrode DC offset and baseline wander from breathing', 'High-frequency muscle EMG spikes', '100 MHz FM radio', '500 Hz harmonics', 0, 'Electrochemical skin half-cell potentials introduce ~0.3 V DC drift that must be blocked below 0.5 Hz.'],
      ['Why is a low-pass filter essential at the output of a PWM DAC?', 'It attenuates the high-frequency PWM switching carrier while passing the DC average', 'It boosts the switching frequency', 'It converts AC into high-voltage pulses', 'It creates hysteresis', 0, 'LPF fc << f_PWM averages duty cycle D·Vcc into clean ripple-free DC.'],
      ['During bench testing with a 1 MΩ oscilloscope probe across a 10 kΩ RC filter, probe loading error is:', '~1% (negligible)', '~90%', '~50%', 'Infinite', 0, '10 kΩ || 1 MΩ ≈ 9.90 kΩ — less than 1% shift in cutoff!']
    ]
  }
];

export const FILTER_CHAPTERS = CHAPTER_SPECS.map((ch) => ({
  ...ch,
  mcqs: ch.mcqs.map(([question, optA, optB, optC, optD, answerIndex, explanation]) => ({
    question,
    options: [optA, optB, optC, optD],
    answerIndex,
    explanation
  }))
}));
