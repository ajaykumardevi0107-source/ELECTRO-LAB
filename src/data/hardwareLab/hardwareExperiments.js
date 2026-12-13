export const HARDWARE_LABS = [
  {
    id: 'hw_breadboard', title: '1. Breadboard Fundamentals', category: 'Foundations',
    softwareTasks: ['Preview node connectivity virtually in Circuit Simulator'],
    hardwareTasks: ['Inspect physical 830-tie-point solderless breadboard', 'Verify continuity across power rails and 5-pin terminal strips using DMM'],
    components: ['830-point Solderless Breadboard', '22 AWG solid-core jumper wires', 'Digital Multimeter (continuity mode)'],
    pinNotes: 'Top/bottom horizontal rails (+ red, − blue) run lengthwise; central rows (a–e and f–j) connect vertically in 5-hole groups separated by the center DIP ravine.',
    expectedMeasurements: ['Resistance between same 5-hole strip < 0.5 Ω', 'Resistance across center ravine = ∞ (Open)'],
    wiringSteps: [
      'Use red wires strictly for +Vcc and black wires for GND.',
      'Bridge the left and right halves of long breadboard power rails if split in the middle.',
      'Always bridge ICs across the central DIP ravine so opposing pins never short.'
    ]
  },
  {
    id: 'hw_resistors', title: '2. Resistor Connections (Series & Parallel)', category: 'Passive Bench',
    softwareTasks: ['Simulate Series & Parallel Resistors in ElectroLab'],
    hardwareTasks: ['Decode color bands visually, then verify actual Ω on physical DMM', 'Measure individual voltage drops V1, V2 across physical resistors'],
    components: ['1 kΩ, 2.2 kΩ, 4.7 kΩ (1/4 W resistors)', '5 V DC Power Supply', 'Digital Multimeter'],
    pinNotes: 'Non-polarized; bend leads at 90° gently to avoid fatiguing end caps.',
    expectedMeasurements: ['Series Req ≈ 7.9 kΩ (±5%)', 'Parallel (1k || 2.2k) ≈ 687.5 Ω', 'V1 + V2 + V3 = 5.00 V (KVL)'],
    wiringSteps: [
      'Insert R1 from node A to B, R2 from B to C, R3 from C to GND for series.',
      'For parallel, plug all left leads into the same +5V strip and all right leads into GND.'
    ]
  },
  {
    id: 'hw_capacitors', title: '3. Capacitor Connections & RC Charging', category: 'Passive Bench',
    softwareTasks: ['Run RC Charging Simulator to predict τ = R·C'],
    hardwareTasks: ['Observe electrolytic polarity stripe before powering', 'Measure real charging curve across C with oscilloscope or stopwatch + voltmeter'],
    components: ['10 kΩ Resistor', '100 µF 25 V Electrolytic Capacitor', 'SPDT Switch', '5 V DC Supply'],
    pinNotes: 'Electrolytic stripe (−) MUST face GND / lower potential; reverse polarity can vent/rupture capacitor.',
    expectedMeasurements: ['τ = 10 kΩ × 100 µF = 1.0 s', 'At t = 1 s: Vc ≈ 3.16 V (63.2% of 5 V)', 'At t = 5 s: Vc ≈ 4.97 V'],
    wiringSteps: [
      'Connect +5V through switch to 10 kΩ resistor.',
      'Connect resistor output to Capacitor Anode (+); connect Capacitor Cathode (−) to GND.'
    ]
  },
  {
    id: 'hw_led', title: '4. LED Current-Limited Circuit', category: 'Semiconductors',
    softwareTasks: ['Calculate safe resistor in LED Simulator & Calculator'],
    hardwareTasks: ['Identify physical Anode/Cathode leads', 'Measure actual Vf across lit LED on physical DMM'],
    components: ['5mm Red LED (Vf ≈ 1.9 V)', '220 Ω or 330 Ω Resistor', '5 V Supply'],
    pinNotes: 'Long lead = Anode (+); flat rim / short lead = Cathode (−). Never connect LED directly to 5 V without a resistor!',
    expectedMeasurements: ['With 220 Ω at 5 V: V_LED ≈ 1.9 V, V_R ≈ 3.1 V, I_LED ≈ 14.1 mA'],
    wiringSteps: [
      'Connect +5V → 220 Ω resistor → LED Anode (long leg).',
      'Connect LED Cathode (flat edge) → GND.'
    ]
  },
  {
    id: 'hw_diode', title: '5. PN & Zener Diode Bench Test', category: 'Semiconductors',
    softwareTasks: ['Simulate PN Diode Forward/Reverse & Zener Regulator'],
    hardwareTasks: ['Test diode using DMM Diode-Check mode (~0.65 V forward, OL reverse)', 'Verify 5.1 V Zener regulation under varying RL'],
    components: ['1N4007 Diode', '1N4733A (5.1 V Zener)', '220 Ω & 1 kΩ Resistors', 'Variable DC Supply (0–12 V)'],
    pinNotes: 'Silver band marks Cathode (K). Zener operates in REVERSE bias (Cathode to + via Rs).',
    expectedMeasurements: ['1N4007 forward drop ≈ 0.65–0.72 V', 'Zener regulated output ≈ 5.1 V ± 5% for Vin = 9–12 V'],
    wiringSteps: [
      'Connect +12V → 220 Ω Rs → Output node.',
      'Place Zener Cathode (band) on Output node and Anode to GND; connect 1 kΩ RL across Zener.'
    ]
  },
  {
    id: 'hw_clipper', title: '6. Clipper Experiments on Breadboard', category: 'Wave Shaping',
    softwareTasks: ['Design & preview waveform in Diode Wave-Shaping Lab'],
    hardwareTasks: ['Inject 10 Vpp 1 kHz sine from Function Generator', 'Probe Vin (CH1) and Vout (CH2) simultaneously on real Oscilloscope'],
    components: ['1N4148 Fast Signal Diode', '1 kΩ Resistor', '1.5 V AA cell or bench bias', 'Function Gen + Scope'],
    pinNotes: 'Keep oscilloscope ground clips connected ONLY to circuit ground to avoid shorting through earth ground!',
    expectedMeasurements: ['Positive parallel clipper flat-tops at +0.65 V', 'With +1.5 V bias cell in shunt leg, clips at +2.15 V'],
    wiringSteps: [
      'Connect Function Generator (+) → 1 kΩ series resistor → Output node.',
      'Place 1N4148 from Output node to GND (Anode at Output for positive shunt clip).'
    ]
  },
  {
    id: 'hw_clamper', title: '7. Clamper Experiments on Breadboard', category: 'Wave Shaping',
    softwareTasks: ['Verify RC >> T condition in Clamper Lab'],
    hardwareTasks: ['Switch real Oscilloscope input coupling to DC COUPLED (AC coupling hides the DC shift!)', 'Observe positive/negative vertical envelope shift'],
    components: ['10 µF Capacitor', '10 kΩ Resistor', '1N4148 Diode', 'Function Gen (1 kHz, 8 Vpp) + Scope'],
    pinNotes: 'CRITICAL: Set oscilloscope channel coupling to DC mode; AC coupling removes the DC clamp offset you are trying to measure!',
    expectedMeasurements: ['τ = 10k × 10µF = 100 ms >> T = 1 ms', 'Output swings from −0.65 V to +7.35 V'],
    wiringSteps: [
      'Connect Function Gen (+) → 10 µF capacitor in series → Output node.',
      'Connect 1N4148 and 10 kΩ resistor in parallel from Output node to GND.'
    ]
  },
  {
    id: 'hw_rectifier', title: '8. Half-Wave & Bridge Rectifier Lab', category: 'Power Electronics',
    softwareTasks: ['Simulate ripple voltage & filter capacitor in Rectifier Simulator'],
    hardwareTasks: ['Use safe low-voltage step-down AC transformer (6–0–6 V or 12 V AC wall adapter)', 'Measure unfiltered DC vs 470 µF filtered DC on Scope + DMM'],
    components: ['4× 1N4007 Diodes', '470 µF 25 V Capacitor', '1 kΩ 1 W Load Resistor', 'Low-Voltage 9–12 V AC Adapter'],
    pinNotes: 'NEVER connect breadboards directly to 110/230 V mains! Use an isolated low-voltage AC transformer secondary only.',
    expectedMeasurements: ['Unfiltered bridge DC ≈ 0.636 × (Vp − 1.4 V)', 'With 470 µF & 1 kΩ: ripple Vr,pp < 0.4 V'],
    wiringSteps: [
      'Arrange 4× 1N4007 in bridge orientation (two cathodes meet at +DC out; two anodes meet at GND).',
      'Add 470 µF capacitor across +DC and GND, observing polarity!'
    ]
  },
  {
    id: 'hw_transistor', title: '9. Transistor Switch & Amplifier Bench Lab', category: 'Active Devices',
    softwareTasks: ['Verify Ib, Ic, and Vce(sat) in NPN Transistor Simulator'],
    hardwareTasks: ['Verify 2N2222 / BC547 pinout (E-B-C vs C-B-E)', 'Switch an LED load cleanly from a 5 V logic toggle'],
    components: ['2N2222 NPN Transistor', '4.7 kΩ Base Resistor', '330 Ω Collector Resistor', 'LED + 9 V Supply'],
    pinNotes: 'Flat face toward you: 2N2222A (TO-92) is E-B-C left-to-right; BC547 is C-B-E! Always check datasheet.',
    expectedMeasurements: ['Base ON: Vbe ≈ 0.7 V, Vce(sat) ≈ 0.15–0.25 V, LED ON', 'Base GND: Vce ≈ 9.0 V, LED OFF'],
    wiringSteps: [
      'Emitter → GND. Collector → LED Cathode; LED Anode → 330 Ω → +9V.',
      'Base → 4.7 kΩ → +5V (ON) or GND (OFF).'
    ]
  },
  {
    id: 'hw_logic_ics', title: '10. Logic Gate ICs (74xx / 74HCxx)', category: 'Digital Hardware',
    softwareTasks: ['Verify Gate & Full Adder truth tables in Digital Logic Simulator'],
    hardwareTasks: ['Power Pin 14 (+5 V) and Pin 7 (GND) with 0.1 µF decoupling cap', 'Tie unused CMOS inputs to GND/VCC (never leave floating!)'],
    components: ['74HC08 (Quad AND), 74HC32 (Quad OR), 74HC86 (Quad XOR)', 'DIP Switches + 10 kΩ Pull-Downs', 'LEDs + 330 Ω Resistors', '5 V Supply'],
    pinNotes: '14-pin DIP notch UP: Pin 1 top-left down to Pin 7 (GND) bottom-left; Pin 8 bottom-right up to Pin 14 (VCC) top-right.',
    expectedMeasurements: ['Logic LOW < 0.4 V, Logic HIGH > 4.2 V (5 V CMOS)', 'Matches software Truth Table 100%'],
    wiringSteps: [
      'Straddle 74HCxx across center ravine. Wire Pin 14 to +5V, Pin 7 to GND.',
      'Use 10 kΩ pull-down resistors on input switches so open switches read clean Logic 0.'
    ]
  },
  {
    id: 'hw_multimeter', title: '11. Digital Multimeter (DMM) Usage', category: 'Test Equipment',
    softwareTasks: ['Compare simulated DC V and I values against bench expectations'],
    hardwareTasks: ['Voltage measured IN PARALLEL (V/Ω jack)', 'Current measured IN SERIES (mA/10A jack — NEVER across a voltage source!)'],
    components: ['Digital Multimeter', 'Red & Black test probes', 'Live test circuit'],
    pinNotes: 'SAFETY RULE: Never plug probe into 10A/mA jack and probe across a battery/supply — you will blow the internal fuse!',
    expectedMeasurements: ['DC Voltage within ±1%', 'Always return red probe to V/Ω jack after measuring current'],
    wiringSteps: [
      'Set dial to V⎓ (DC Volts) > expected circuit voltage.',
      'Touch Black (COM) to circuit GND, Red to test node.'
    ]
  },
  {
    id: 'hw_oscilloscope', title: '12. Oscilloscope Usage & Probe Compensation', category: 'Test Equipment',
    softwareTasks: ['Practice Time/Div, Volt/Div, and Triggering in ElectroLab Virtual Oscilloscope'],
    hardwareTasks: ['Clip 10× probe to front-panel 1 kHz 3 Vpp CAL square terminal', 'Adjust trimmer screw until square corners are sharp (no overshoot/rounding)'],
    components: ['Dual-Channel Oscilloscope', '1×/10× Switchable Passive Probe'],
    pinNotes: 'Verify probe attenuation (1× vs 10×) matches the oscilloscope channel menu setting or voltage readings will be off by 10×.',
    expectedMeasurements: ['Square wave 1.00 kHz, crisp flat tops after compensation'],
    wiringSteps: [
      'Attach BNC probe to CH1, set probe & scope menu to 10×.',
      'Hook probe tip to PROBE COMP terminal and ground alligator clip to lug.'
    ]
  },
  {
    id: 'hw_funcgen', title: '13. Function Generator Usage', category: 'Test Equipment',
    softwareTasks: ['Preview Sine/Square/Triangle waves in Virtual Oscilloscope'],
    hardwareTasks: ['Configure frequency, Vpp/Vrms, and DC offset', 'Remember 50 Ω output termination vs High-Z scope mismatch (2× amplitude note)'],
    components: ['Function / Arbitrary Waveform Generator', 'BNC-to-Alligator cable', 'Oscilloscope'],
    pinNotes: 'Most generators assume a 50 Ω load; into a 1 MΩ oscilloscope input, displayed amplitude is 2× the generator screen unless set to High-Z mode.',
    expectedMeasurements: ['Exact frequency lock on oscilloscope counter', 'Clean sine/square/triangle symmetry'],
    wiringSteps: [
      'Connect BNC from Generator Main Output to Oscilloscope CH1.',
      'Set Generator output impedance setting to High-Z when driving high-impedance breadboard nodes.'
    ]
  },
  {
    id: 'hw_psu', title: '14. Bench DC Power Supply Usage', category: 'Test Equipment',
    softwareTasks: ['Plan expected supply current from ElectroLab Simulator'],
    hardwareTasks: ['Set voltage BEFORE connecting circuit', 'Set safe Current Limit (CC protection) e.g. 100–200 mA before powering prototype'],
    components: ['Dual-Channel Bench DC Power Supply', 'Banana-to-Clip leads'],
    pinNotes: 'Setting a 150 mA current limit protects breadboard components from smoke if you accidentally miswire a rail.',
    expectedMeasurements: ['Supply stays in CV (Constant Voltage) mode; CC LED indicates overload/short'],
    wiringSteps: [
      'Short output leads momentarily with Output ON? Or press Current-Set button to dial 150 mA limit.',
      'Turn Output OFF, connect circuit (+ red, − black), verify polarity, then enable Output.'
    ]
  }
];
