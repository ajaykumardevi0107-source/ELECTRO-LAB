export const ANALOG_MODULES = [
  {
    id: 'A1', level: 1, title: 'Module A1: Basic Electrical Circuits',
    summary: 'Voltage, current, resistance, Ohm’s Law, power, series/parallel/combination circuits, resistor identification, colour coding, power ratings, DC sources, LEDs, diodes, and breadboards.',
    simId: 'ohms_law',
    topics: [
      [1, 'Introduction to Basic Electronics', 'ohms_law', 'Study of controlled electron flow through passive components and semiconductors to process signals and power.'],
      [2, 'Voltage', 'ohms_law', 'Electrical potential difference per unit charge between two circuit nodes (1 V = 1 J/C).'],
      [3, 'Current', 'ohms_law', 'Rate of flow of electric charge past a cross-section (1 A = 1 C/s).'],
      [4, 'Resistance', 'ohms_law', 'Opposition offered by a material to steady electric current flow, converting electrical energy to heat.'],
      [5, "Ohm's Law", 'ohms_law', 'Linear proportionality between voltage across an ideal resistor and current through it: V = I·R.'],
      [6, 'Electrical Power', 'ohms_law', 'Rate of electrical energy transfer or dissipation: P = V·I = I²R = V²/R (Watts).'],
      [7, 'Series Circuits', 'series_resistors', 'Single-loop topology where identical current flows through all elements and voltages divide proportionally.'],
      [8, 'Parallel Circuits', 'parallel_resistors', 'Multi-branch topology where every branch shares the same node voltage and currents divide inversely with resistance.'],
      [9, 'Series and Parallel Combination Circuits', 'series_parallel_resistors', 'Combined networks solved via resistor reduction and Modified Nodal Analysis (MNA).'],
      [10, 'Resistor Identification', 'ohms_law', 'Recognizing axial carbon/metal-film packages, SMD codes, and wattage body sizes (1/4 W, 1/2 W, 1 W).'],
      [11, 'Resistor Colour Coding', 'ohms_law', 'Standard 4-band and 5-band axial color rings encoding significant digits, decade multiplier, and tolerance.'],
      [12, 'Resistor Power Ratings', 'ohms_law', 'Maximum safe continuous heat dissipation (e.g., 0.25 W); derate by 2× above calculated I²R.'],
      [13, 'DC Voltage Sources', 'ohms_law', 'Batteries and regulated bench supplies providing constant polarity potential with red (+) and black (−) rails.'],
      [14, 'Basic LED Circuits', 'led_circuit', 'Forward-biased Light Emitting Diode paired with a current-limiting resistor to prevent thermal destruction.'],
      [15, 'Series LED Circuits', 'led_circuit', 'Connecting LEDs in series so identical current flows while forward drops add (Vs > N·Vf).'],
      [16, 'Parallel LED Circuits', 'parallel_led', 'Comparing unsafe shared-resistor parallel LEDs (Config A) vs dedicated per-branch resistors (Config B).'],
      [17, 'Series-Parallel LED Circuits', 'series_parallel_led', 'Multi-branch series LED strings each protected by an individual current-limiting resistor.'],
      [18, 'LED Current Limiting Resistors', 'led_circuit', 'Designing R = (Vs − Vf)/I_target and selecting the nearest E24 standard resistor (e.g., 700 Ω → 750 Ω).'],
      [19, 'Diode Fundamentals', 'pn_diode', 'Two-terminal PN junction conducting Anode → Cathode above barrier voltage (~0.7 V Si) and blocking reverse bias.'],
      [20, 'Breadboard Circuit Connections', 'ohms_law', 'Solderless prototype routing using horizontal power rails, 5-pin vertical terminal columns, and center DIP ravine.'],
      [21, "Kirchhoff's Current Law", 'parallel_resistors', 'Algebraic sum of currents entering any electrical node equals zero (conservation of charge).'],
      [22, "Kirchhoff's Voltage Law", 'series_resistors', 'Algebraic sum of potential differences around any closed loop equals zero (conservation of energy).'],
      [23, 'AC and DC', 'ac_vs_dc', 'Direct Current holds constant polarity (0 Hz); Alternating Current reverses polarity periodically (e.g., 50 Hz sine wave).'],
      [24, 'Capacitors', 'rc_charging', 'Two-terminal passive component storing electrostatic energy between plates: Q = C·V.'],
      [25, 'Inductors', 'rc_charging', 'Coiled conductor storing magnetic energy and opposing rapid changes in current: v = L·(di/dt).']
    ]
  },
  {
    id: 'A1B', level: 1, title: 'Module A1B: Resistor & LED Laboratory Experiments',
    summary: 'Hands-on MNA resistor experiments (Single, Series 6.5 kΩ, Parallel 569 Ω, Series-Parallel) and LED Circuit Labs (Series 750 Ω, Parallel Config A/B, Series-Parallel Arrays).',
    simId: 'series_resistors',
    topics: [
      [26, 'Resistor Lab Exp 1: Single Resistor (9V, 1kΩ)', 'ohms_law', 'Verify I = 9 mA, V = 9 V, and P = 81 mW across a single 1 kΩ resistor.'],
      [27, 'Resistor Lab Exp 2: Series Resistors (1k, 2.2k, 3.3k)', 'series_resistors', 'Verify RT = 6.5 kΩ, I ≈ 1.385 mA, V1 ≈ 1.385 V, V2 ≈ 3.046 V, V3 ≈ 4.569 V and KVL sum = 9 V.'],
      [28, 'Resistor Lab Exp 3: Parallel Resistors (1k, 2.2k, 3.3k)', 'parallel_resistors', 'Verify Req ≈ 569 Ω, I1 = 9 mA, I2 ≈ 4.091 mA, I3 ≈ 2.727 mA, IT ≈ 15.818 mA.'],
      [29, 'Resistor Lab Exp 4: Series-Parallel Network', 'series_parallel_resistors', 'Analyze one series resistor feeding two parallel branches with live MNA node voltages and power.'],
      [30, 'LED Lab (A3): Series LED Circuit (9V, 750Ω)', 'led_circuit', 'Compute R = (9−2)/0.01 = 700 Ω, select 750 Ω standard resistor, and observe I ≈ 9.33 mA.'],
      [31, 'LED Lab (A4): Parallel LED Config A vs Config B', 'parallel_led', 'Compare shared resistor current hogging (Config A) vs dedicated 750 Ω per branch (Config B: 9.33 mA/branch, 28 mA total).'],
      [32, 'LED Lab (A5): Series-Parallel LED Arrays', 'series_parallel_led', 'Design 2-series, 3-series, and multi-branch arrays while preventing Vs ≤ N·Vf forward-bias failures.']
    ]
  },
  {
    id: 'A2', level: 1, title: 'Module A2: Semiconductor Fundamentals',
    summary: 'Intrinsic & extrinsic semiconductors, P/N doping, PN junction physics, forward/reverse bias, Zener, LED, Photodiode, and Schottky diodes.',
    simId: 'pn_diode',
    topics: [
      [33, 'Semiconductor Materials', 'pn_diode', 'Group-IV crystalline solids (Si, Ge) with conductivity between conductors and insulators, governed by an energy bandgap (Eg ≈ 1.12 eV for Si).'],
      [34, 'Intrinsic Semiconductors', 'pn_diode', 'Chemically pure semiconductor crystal where thermally generated electron-hole pairs satisfy n = p = ni.'],
      [35, 'Extrinsic Semiconductors', 'pn_diode', 'Impurity-doped semiconductors whose majority carrier concentration is engineered by donor or acceptor atoms.'],
      [36, 'P-Type Semiconductors', 'pn_diode', 'Silicon doped with trivalent acceptors (B, Ga, In) creating abundant positively charged holes as majority carriers.'],
      [37, 'N-Type Semiconductors', 'pn_diode', 'Silicon doped with pentavalent donors (P, As, Sb) providing free conduction-band electrons as majority carriers.'],
      [38, 'PN Junction Diode', 'pn_diode', 'Metallurgical junction of P and N regions forming a space-charge depletion barrier (~0.7 V in Si) that conducts asymmetrically.'],
      [39, 'Forward Bias', 'pn_diode', 'Positive voltage applied to P-anode relative to N-cathode narrows the depletion region, permitting exponential current above Vf.'],
      [40, 'Reverse Bias', 'pn_diode', 'Negative voltage at anode widens the depletion region, blocking majority carriers and leaving only tiny nA–µA leakage current.'],
      [41, 'Diode Characteristics', 'pn_diode', 'I-V curve governed by Shockley’s equation in forward conduction, reverse saturation, and Zener/avalanche breakdown.'],
      [42, 'Zener Diode', 'zener_diode', 'Heavily doped diode engineered to operate safely in sharp reverse breakdown for shunt voltage regulation.'],
      [43, 'LED', 'led_circuit', 'Light Emitting Diode converting direct bandgap recombination energy into narrow-spectrum photons under forward bias.'],
      [44, 'Photodiode', 'pn_diode', 'Reverse-biased PN/PIN junction generating photocurrent linearly proportional to incident optical irradiance.'],
      [45, 'Schottky Diode', 'pn_diode', 'Metal-semiconductor barrier diode featuring low forward drop (0.2–0.3 V) and zero minority-carrier reverse recovery delay.'],
      [46, 'WHEATSTONE BRIDGE – PRINCIPLE, FORMULA, CIRCUIT DIAGRAM AND PRACTICAL SIMULATION', 'wheatstone_bridge', 'Precision four-resistor bridge network (R1/R2 = R3/R4) using null galvanometer deflection to measure unknown resistance and transducer variations.']
    ]
  },
  {
    id: 'A3', level: 2, title: 'Module A3: Clipper Circuits',
    summary: 'Series, parallel, biased, dual, and multi-level diode wave-shaping circuits with conduction intervals and bias threshold analysis.',
    simId: 'pos_parallel_clipper',
    topics: [
      [47, 'Introduction to Clippers', 'pos_parallel_clipper', 'Diode-resistor wave-shaping networks that remove portions of an AC waveform above or below a chosen threshold without altering the remaining signal.'],
      [48, 'Positive Series Clipper', 'pos_series_clipper', 'Diode in series oriented to block the positive half-cycle (Vout = 0 when Vin ≥ -Vf) and pass the negative half-cycle.'],
      [49, 'Negative Series Clipper', 'neg_series_clipper', 'Series diode oriented to pass positive peaks (Vin - Vf) while blocking negative excursions below Vf.'],
      [50, 'Positive Parallel (Shunt) Clipper', 'pos_parallel_clipper', 'Shunt diode shorts positive excursions above +Vf across the output, protecting downstream loads.'],
      [51, 'Negative Parallel (Shunt) Clipper', 'neg_parallel_clipper', 'Shunt diode conducts during negative half-cycles below -Vf, clamping negative output voltage at -Vf.'],
      [52, 'Biased Positive Series Clipper', 'biased_pos_series_clipper', 'Adds a DC reference battery Vb to shift the positive clipping threshold from 0 V to Vb.'],
      [53, 'Biased Negative Series Clipper', 'biased_neg_series_clipper', 'DC bias Vb shifts the negative blocking threshold so the waveform clips below Vb + Vf.'],
      [54, 'Biased Positive Parallel Clipper', 'biased_pos_parallel_clipper', 'Shunt diode in series with DC bias Vb clips positive peaks cleanly at +(Vb + Vf).'],
      [55, 'Biased Negative Parallel Clipper', 'biased_neg_parallel_clipper', 'Reversed shunt diode with bias Vb clips negative peaks cleanly at -(Vb + Vf).'],
      [56, 'Dual Positive and Negative Clipper', 'dual_pos_neg_clipper', 'Antiparallel diode pair limiting both positive and negative excursions symmetrically.'],
      [57, 'Series Dual Clipper', 'series_dual_clipper', 'Dual-threshold series diode arrangement passing only excursions outside a deadband window.'],
      [58, 'Parallel Dual Clipper', 'parallel_dual_clipper', 'Antiparallel biased shunt branches producing symmetrical or asymmetrical square-like flat-topped outputs.'],
      [59, 'Combination Clipper Circuits', 'combination_diode_network', 'Asymmetric dual clipping network using independent positive and negative bias thresholds.'],
      [60, 'Multi-Level Clipper Circuits', 'combination_diode_network', 'Stepped diode-resistor ladder creating piecewise-linear wave shaping across multiple voltage thresholds.'],
      [61, 'Practical Clipper Applications', 'dual_pos_neg_clipper', 'Overvoltage ESD rail protection, audio soft-clipping overdrive, and square-wave synthesis from sine inputs.']
    ]
  },
  {
    id: 'A4', level: 2, title: 'Module A4: Clamper Circuits',
    summary: 'DC restorers and level shifters using capacitor charge storage, diode switching, and RC time constant design.',
    simId: 'pos_series_clamper',
    topics: [
      [62, 'Introduction to Clampers', 'pos_series_clamper', 'Capacitor-diode-resistor networks that shift the entire AC waveform vertically by adding a DC offset without distorting peak-to-peak amplitude.'],
      [63, 'Positive Clamper', 'pos_series_clamper', 'Shifts the waveform upward so its negative peak sits near 0 V (or -Vf) and positive peak reaches ~2Vp.'],
      [64, 'Negative Clamper', 'neg_series_clamper', 'Shifts the waveform downward so its positive peak sits near 0 V (or +Vf) and negative peak reaches ~-2Vp.'],
      [65, 'Positive Series Clamper', 'pos_series_clamper', 'Series coupling capacitor charges during negative peaks through the shunt diode to restore a positive DC baseline.'],
      [66, 'Negative Series Clamper', 'neg_series_clamper', 'Series capacitor charges during positive peaks, clamping the top envelope to ground.'],
      [67, 'Positive Parallel Clamper', 'pos_parallel_clamper', 'Parallel clamper configuration emphasizing load resistor discharge path and fast diode recharge.'],
      [68, 'Negative Parallel Clamper', 'neg_parallel_clamper', 'Parallel negative DC restorer keeping peak positive excursions tied to reference potential.'],
      [69, 'Biased Positive Clamper', 'biased_pos_clamper', 'Adds DC bias Vb to clamp the negative trough precisely to Vb - Vf.'],
      [70, 'Biased Negative Clamper', 'biased_neg_clamper', 'Adds DC bias Vb to clamp the positive crest precisely to Vb + Vf.'],
      [71, 'Series Clamper Circuits', 'pos_series_clamper', 'Analysis of diode conduction intervals, rapid capacitor charging τ_charge = Rf·C, and slow discharge τ_discharge = R·C.'],
      [72, 'Parallel Clamper Circuits', 'neg_parallel_clamper', 'Comparison of shunt discharge impedance and tilt error when RC < 5T.'],
      [73, 'Practical Clamper Applications', 'biased_pos_clamper', 'Video DC restoration, level shifting for ADC inputs, and input stages of voltage multipliers.']
    ]
  },
  {
    id: 'A5', level: 2, title: 'Module A5: Rectifiers and Voltage Multipliers',
    summary: 'Half-wave, centre-tapped, and bridge rectifiers, C/L/LC/Pi filters, ripple factor, efficiency, and regulation.',
    simId: 'bridge_rectifier',
    topics: [
      [74, 'Half-Wave Rectifier', 'half_wave_rectifier', 'Single-diode rectifier passing one half-cycle per AC period (Vdc = Vp/π, ripple freq = f, η = 40.6%).'],
      [75, 'Full-Wave Rectifier', 'full_wave_rectifier', 'Converts both AC half-cycles into unidirectional pulsating DC, doubling ripple frequency to 2f.'],
      [76, 'Centre-Tapped Rectifier', 'full_wave_rectifier', 'Two-diode full-wave rectifier using a centre-tapped transformer secondary; requires diodes rated for PIV = 2Vp.'],
      [77, 'Bridge Rectifier', 'bridge_rectifier', 'Four-diode bridge requiring no centre tap, achieving PIV = Vp per diode with 2·Vf forward drop.'],
      [78, 'Capacitor Filter', 'bridge_rectifier', 'Shunt electrolytic capacitor storing peak energy during conduction and supplying load current between peaks.'],
      [79, 'Inductor Filter', 'bridge_rectifier', 'Series choke opposing current changes to smooth pulsating rectifier current under heavy loads.'],
      [80, 'LC Filter', 'bridge_rectifier', 'L-section choke-input filter combining series inductance and shunt capacitance for superior ripple attenuation.'],
      [81, 'Pi Filter', 'bridge_rectifier', 'C-L-C three-element π filter delivering ultra-low ripple DC at the expense of higher diode surge current.'],
      [82, 'Ripple Factor', 'bridge_rectifier', 'Ratio of RMS AC ripple component to average DC output voltage: γ = Vr(rms)/Vdc.'],
      [83, 'Rectifier Efficiency', 'bridge_rectifier', 'Ratio of DC power delivered to the load to total AC input power supplied by the transformer secondary.'],
      [84, 'Voltage Regulation', 'zener_diode', 'Percentage drop in output voltage from no-load to full-load conditions: %VR = (V_NL - V_FL)/V_FL × 100%.']
    ]
  },
  {
    id: 'A5B', level: 2, title: 'Module A5B: Power Supply Design (5 V DC Simulator)',
    summary: 'Complete 5 V regulated DC power supply chain: step-down transformer, bridge rectifier, reservoir capacitor ripple, LM7805/AMS1117/LM2596 regulators, dropout & heatsink thermal design.',
    simId: 'psu_5v_dc',
    topics: [
      [85, '5 V DC Power Supply Architecture', 'psu_5v_dc', 'End-to-end AC-to-DC regulated supply: Transformer → Full-Wave Bridge → Reservoir Capacitor → 5 V Regulator → Load.'],
      [86, 'Bridge Rectification in Power Supplies', 'psu_5v_dc', 'Computes secondary peak Vp = Vs·√2 and rectified waveform Vrect(t) = max(|Vp·sin(ωt)| − 1.4 V, 0).'],
      [87, 'Reservoir Capacitor & Ripple Sizing', 'psu_5v_dc', 'Full-wave ripple approximation Vr(pp) = I/(2·f·C) balancing capacitance, mains frequency (50/60 Hz), and load draw.'],
      [88, 'LM7805 Linear Regulator & Dropout Check', 'psu_5v_dc', 'Classic 3-terminal linear pass regulator (Vdrop = 2.0 V) requiring Vcap(min) ≥ 7.0 V to prevent output dropout notch.'],
      [89, 'AMS1117-5.0 LDO vs LM2596-5.0 Buck', 'psu_5v_dc', 'Compares low-dropout 1.15 V LDO headroom against 88% efficient LM2596 switching buck converter power savings.'],
      [90, 'Regulator Thermal & Heatsink Design', 'psu_5v_dc', 'Computes linear heat Pd = (Vin_avg − 5 V)·IL, junction temperature Tj = Ta + Pd·θJA, and aluminum heatsink requirements.']
    ]
  },
  {
    id: 'A6', level: 2, title: 'Module A6: Voltage Multiplier Circuits',
    summary: 'Doublers, triplers, quadruplers, Cockcroft-Walton cascades, charging sequences, and real-world loading losses.',
    simId: 'voltage_doubler',
    topics: [
      [91, 'Introduction to Voltage Multipliers', 'voltage_doubler', 'Diode-capacitor charge-pump networks generating DC multiples of peak AC voltage without heavy step-up transformers (note: Pin ≥ Pout, current capability drops as voltage multiplies).'],
      [92, 'Voltage Doubler', 'voltage_doubler', 'Two-diode, two-capacitor rectifier producing ~2Vp DC output at light load.'],
      [93, 'Half-Wave Voltage Doubler', 'half_wave_doubler', 'Cascade of a clamper stage (C1, D1) and a peak detector (D2, C2) operating at ripple frequency f.'],
      [94, 'Full-Wave Voltage Doubler', 'full_wave_doubler', 'Dual complementary half-wave rectifiers charging two series capacitors on alternate half-cycles (ripple frequency 2f).'],
      [95, 'Voltage Tripler', 'voltage_tripler', 'Three-stage diode-capacitor ladder yielding ≈ 3Vp open-circuit DC minus 3·Vf and load sag.'],
      [96, 'Voltage Quadrupler', 'voltage_quadrupler', 'Four-stage cascade yielding ≈ 4Vp open-circuit DC; demonstrates severe capacitive regulation drop under load.'],
      [97, 'Cascaded Voltage Multiplier', 'cockcroft_walton', 'Modular N-stage Greinacher ladder scaling voltage by 2n·Vp with cubic load-sag scaling ∝ n³.'],
      [98, 'Cockcroft-Walton Voltage Multiplier', 'cockcroft_walton', 'Classic ladder topology analyzing stage capacitor voltage ratings, ripple ΔV, and load-dependent droop.'],
      [99, 'Practical Voltage Multiplier Applications', 'cockcroft_walton', 'Low-current HV bias rails, CRT/photomultiplier supplies, LCD backlights, and safe low-voltage educational demonstrations.']
    ]
  },
  {
    id: 'A7', level: 2, title: 'Module A7: Transistors',
    summary: 'NPN & PNP BJTs, characteristic curves, switching & amplification, CE/CB/CC configurations, MOSFETs, and JFETs.',
    simId: 'npn_transistor',
    topics: [
      [100, 'NPN Transistor', 'npn_transistor', 'Three-layer bipolar transistor where small base-into-emitter current controls larger collector-to-emitter electron current (Ic = β·Ib).'],
      [101, 'PNP Transistor', 'pnp_transistor', 'Complementary BJT using hole majority conduction from emitter to collector when base is pulled ~0.7 V below emitter.'],
      [102, 'BJT Construction', 'npn_transistor', 'Heavily doped Emitter, thin lightly doped Base, and moderately doped wide Collector region engineered for high α ≈ 0.99.'],
      [103, 'BJT Characteristics', 'npn_transistor', 'Input (Ib vs Vbe) and output (Ic vs Vce) curves defining Cutoff, Active, and Saturation operating regions.'],
      [104, 'Transistor as a Switch', 'transistor_switch', 'Driving the BJT cleanly between Cutoff (Ib=0, Vce=Vcc) and hard Saturation (Ib > Ic(sat)/β, Vce≈0.2V).'],
      [105, 'Transistor as an Amplifier', 'transistor_amplifier', 'Biasing at the Q-point in the active region so small AC base variations produce large linear collector voltage swings.'],
      [106, 'Common Emitter Configuration', 'transistor_amplifier', 'Most widely used amplifier configuration offering high voltage gain (Av = -Rc/(r\'e + Re)), high current gain, and 180° phase inversion.'],
      [107, 'Common Base Configuration', 'npn_transistor', 'Low input impedance, high output impedance, unity current gain (α < 1), wide high-frequency bandwidth.'],
      [108, 'Common Collector Configuration', 'npn_transistor', 'Emitter follower providing ~1× voltage gain, high input impedance, and low output impedance for impedance buffering.'],
      [109, 'MOSFET', 'mosfet_switch', 'Voltage-controlled insulated-gate field-effect transistor (Id = k(Vgs - Vth)² in saturation) with virtually zero DC gate current.'],
      [110, 'JFET', 'transistor_amplifier', 'Depletion-mode voltage-controlled transistor using reverse-biased PN gate junction to pinch off channel conduction.']
    ]
  },
  {
    id: 'A7B', level: 2, title: 'Module A7B: Frequency Response & Passive Filters (16 Chapters)',
    summary: 'Complete 16-chapter Frequency Response curriculum: ideal vs practical curves, Series RL/RC LPF & HPF, -3 dB half-power point, Band-Pass, Band-Stop, Bode plots & practical labs.',
    simId: 'rl_low_pass',
    topics: [
      [111, 'Ch 1: Introduction to Filters', 'rc_low_pass', 'Frequency-selective reactive networks separating passband signals from stopband interference.'],
      [112, 'Ch 2: Types of Filters', 'rc_low_pass', 'Classification of Low-Pass, High-Pass, Band-Pass, and Band-Stop filters via H(0), H(fc), and H(∞).'],
      [113, 'Ch 3: Ideal vs Practical Frequency Response', 'rc_low_pass', 'Brick-wall rectangular ideal cutoff contrasted against causal -20 dB/decade practical filter roll-off.'],
      [114, 'Ch 4: Passive Low-Pass Filters', 'rc_low_pass', 'Shunt capacitive bypass and series inductive choke topologies with passive gain bound 0 ≤ |H| ≤ 1.'],
      [115, 'Ch 5: Series RL Low-Pass Filter', 'rl_low_pass', 'Output across R: H(jω)=R/(R+jωL), cutoff fc=R/(2πL), τ=L/R, and phase φ=-tan⁻¹(ωL/R).'],
      [116, 'Ch 6: Series RC Low-Pass Filter', 'rc_low_pass', 'Output across C: H(jω)=1/(1+jωRC), cutoff fc=1/(2πRC), τ=RC, and audio/DAC smoothing.'],
      [117, 'Ch 7: Cutoff Frequency and Half-Power Point', 'rc_low_pass', 'Proof that reactance equality |X|=R drops load power P/Pmax to 50% and voltage amplitude to 70.71%.'],
      [118, 'Ch 8: Understanding -3 dB Frequency', 'rc_low_pass', 'Logarithmic equivalence 10·log10(0.5) = 20·log10(1/√2) = -3.0103 dB for Bode corner measurements.'],
      [119, 'Ch 9: Frequency Response Derivation', 'rc_low_pass', 'Complex jω phasor derivation separating transfer magnitude |N|/|D| and phase angle ∠N−∠D.'],
      [120, 'Ch 10: Passive High-Pass Filters', 'rc_high_pass', 'DC-blocking series capacitors and shunt-inductor topologies with phase lead (+90° → +45° → 0°).'],
      [121, 'Ch 11: Series RL High-Pass Filter', 'rl_high_pass', 'Output across shunt inductor L: H(jω)=jωL/(R+jωL), shorting DC to GND and passing high frequencies.'],
      [122, 'Ch 12: Series RC High-Pass Filter', 'rc_high_pass', 'Output across shunt resistor R: H(jω)=jωRC/(1+jωRC), blocking DC bias in amplifier coupling.'],
      [123, 'Ch 13: Band-Pass Filters', 'rlc_band_pass', 'Series RLC resonance f0=1/(2π√(LC)), Q=(1/R)√(L/C), BW=f2−f1, and unity peak at resonance.'],
      [124, 'Ch 14: Band-Stop Filters', 'rlc_band_stop', 'Shunt series-LC notch filter canceling f0 interferers (50/60 Hz hum) while passing DC and high f.'],
      [125, 'Ch 15: Comparison of All Four Filters', 'rlc_band_pass', 'Unified Bode matrix & complementary identity |H_LPF|² + |H_HPF|² = 1 across frequency.'],
      [126, 'Ch 16: Practical Applications & Filter Experiments', 'rc_low_pass', 'E24 component selection, impedance bridging (RL ≥ 10R), anti-aliasing, and audio/ECG design.']
    ]
  },
  {
    id: 'A8', level: 3, title: 'Module A8: RC Circuits and Filters',
    summary: 'RC charging/discharging transients, time constant, LPF, HPF, BPF, BSF, frequency response, gain, phase shift, and Bode plots.',
    simId: 'rc_low_pass',
    topics: [
      [127, 'RC Charging', 'rc_charging', 'Exponential rise Vc(t) = Vs(1 - e^(-t/RC)) reaching 63.2% in 1τ and 99.3% in 5τ.'],
      [128, 'RC Discharging', 'rc_charging', 'Exponential decay Vc(t) = V0·e^(-t/RC) as stored electrostatic energy dissipates in R.'],
      [129, 'RC Time Constant', 'rc_charging', 'Characteristic timescale τ = R·C (seconds) governing transient bandwidth and pulse rise/fall times.'],
      [130, 'Low-Pass Filter', 'rc_low_pass', 'Passes frequencies below fc = 1/(2πRC) and attenuates high frequencies at -20 dB/decade.'],
      [131, 'High-Pass Filter', 'rc_high_pass', 'Blocks DC and low frequencies below fc while passing high-frequency AC signals with leading phase.'],
      [132, 'Band-Pass Filter', 'rlc_filter', 'Resonant RLC network passing frequencies around f0 = 1/(2π√LC) within bandwidth BW = f0/Q.'],
      [133, 'Band-Stop Filter', 'rlc_filter', 'Notch RLC filter attenuating a narrow stopband around f0 = 1/(2π√LC) while passing adjacent frequencies.'],
      [134, 'Frequency Response', 'rc_low_pass', 'Complex transfer function H(jω) = Vout(jω)/Vin(jω) evaluated across frequency decades.'],
      [135, 'Gain', 'rc_low_pass', 'Magnitude ratio |H(jω)| expressed linearly (V/V) or logarithmically in decibels: 20·log10(|H|).'],
      [136, 'Phase Shift', 'rc_low_pass', 'Frequency-dependent phase angle ∠H(jω) between output and input sinusoids (-45° at fc for LPF, +45° for HPF).'],
      [137, 'Bode Plot', 'rc_low_pass', 'Log-frequency magnitude (dB) and phase (degrees) plots revealing corner frequencies and roll-off slopes.']
    ]
  },
  {
    id: 'A9', level: 3, title: 'Module A9: Operational Amplifiers',
    summary: 'Ideal/practical op-amps, inverting, non-inverting, follower, summing, difference, integrator, differentiator, comparator, and Schmitt trigger.',
    simId: 'op_amp',
    topics: [
      [138, 'Introduction to Op-Amps', 'op_amp', 'High-gain differential IC amplifier analyzed via virtual short (V+ ≈ V-) and zero input bias current assumptions.'],
      [139, 'Inverting Amplifier', 'op_amp', 'Negative feedback forces inverting node to virtual ground, yielding closed-loop gain Av = -Rf/R1.'],
      [140, 'Non-Inverting Amplifier', 'op_amp', 'Input applied to V+ yields in-phase gain Av = 1 + Rf/R1 with very high input impedance.'],
      [141, 'Voltage Follower', 'op_amp', 'Unity-gain buffer (Av = +1) isolating high-impedance sensors from heavy loads.'],
      [142, 'Summing Amplifier', 'op_amp', 'Weighted inverting summer computing Vout = -Rf(V1/R1 + V2/R2 + ...) for analog mixing and DACs.'],
      [143, 'Difference Amplifier', 'op_amp', 'Subtracts two inputs while rejecting common-mode noise: Vout = (Rf/R1)(V2 - V1).'],
      [144, 'Integrator', 'op_amp', 'Feedback capacitor produces Vout(t) = -(1/RC)∫Vin(t)dt, converting square waves into triangle ramps.'],
      [145, 'Differentiator', 'op_amp', 'Input capacitor produces Vout(t) = -RC·dVin/dt, acting as an edge detector / high-pass slope meter.'],
      [146, 'Comparator', 'op_amp', 'Open-loop op-amp snapping output to +Vsat or -Vsat when V+ crosses V-.'],
      [147, 'Schmitt Trigger', 'op_amp', 'Positive-feedback comparator introducing hysteresis (UTP and LTP) to eliminate noisy threshold chatter.']
    ]
  },
  {
    id: 'A10', level: 3, title: 'Module A10: Advanced Analog Circuits',
    summary: 'Barkhausen oscillators, Wien Bridge, RC phase shift, LC oscillators, 555 timer multivibrators, feedback/power amplifiers, regulators, ADC, and DAC.',
    simId: 'oscillator_wien',
    topics: [
      [148, 'Oscillators', 'oscillator_wien', 'Autonomous positive-feedback circuits converting DC supply into periodic AC waveforms satisfying Barkhausen criterion |Aβ| = 1, ∠Aβ = 0°.'],
      [149, 'Wien Bridge Oscillator', 'oscillator_wien', 'Audio-band sine oscillator using lead-lag RC bridge (f0 = 1/(2πRC), β = 1/3, required gain A = 3).'],
      [150, 'RC Phase Shift Oscillator', 'oscillator_wien', 'Three cascaded RC stages providing 180° phase shift at f0 = 1/(2πRC√6) paired with an inverting stage (|Av| ≥ 29).'],
      [151, 'LC Oscillator', 'oscillator_wien', 'RF Colpitts/Hartley tank oscillators resonating at f0 = 1/(2π√(LC)) with high-Q spectral purity.'],
      [152, '555 Timer', 'timer_555', 'Versatile precision timing IC integrating two comparators, an SR flip-flop, a 5 kΩ divider, and a discharge transistor.'],
      [153, 'Astable Multivibrator', 'timer_555', 'Free-running 555 square-wave generator oscillating between 1/3 Vcc and 2/3 Vcc at f = 1.44/((R1+2R2)C).'],
      [154, 'Monostable Multivibrator', 'timer_555', 'One-shot pulse stretcher triggered by a falling edge to emit a single clean pulse of width T = 1.1·R·C.'],
      [155, 'Bistable Multivibrator', 'timer_555', 'Two-state latch/flip-flop holding output HIGH or LOW indefinitely until toggled by SET or RESET triggers.'],
      [156, 'Feedback Amplifiers', 'op_amp', 'Negative feedback topologies (Voltage-Series, Voltage-Shunt, Current-Series, Current-Shunt) trading gain for bandwidth and linearity.'],
      [157, 'Power Amplifiers', 'transistor_amplifier', 'Class A (25–50% max eff.), Class B (78.5% max eff.), and Class AB push-pull stages eliminating crossover distortion.'],
      [158, 'Voltage Regulators', 'voltage_regulator_7805', 'Linear series pass regulators (LM7805/LM317) maintaining tight load and line regulation above dropout headroom.'],
      [159, 'ADC Fundamentals', 'pwm_dac_adc', 'Sampling (Nyquist fs ≥ 2fmax), quantization (LSB = Vref/(2^N - 1)), SAR, and Flash analog-to-digital conversion.'],
      [160, 'DAC Fundamentals', 'pwm_dac_adc', 'R-2R ladder and binary-weighted resistor networks reconstructing stepped analog voltages from N-bit digital codes.']
    ]
  }
];

export function buildAnalogTopicCatalog() {
  const list = [];
  for (const mod of ANALOG_MODULES) {
    for (const [num, title, simId, summary] of mod.topics) {
      const id = `${mod.id}-${num}`;
      list.push({
        id,
        num,
        subject: 'analog',
        moduleId: mod.id,
        moduleTitle: mod.title,
        level: mod.level,
        title,
        simId,
        summary,
        levels: buildThreeTierAnalogContent(num, title, mod.level, simId, summary)
      });
    }
  }
  return list;
}

function buildThreeTierAnalogContent(num, title, level, simId, summary) {
  const formulaMap = {
    ohms_law: { formula: 'V = I × R,  P = V × I = I²R', sample: 'Vs = 9 V, R = 1 kΩ → I = 9/1000 = 9 mA, P = 9 × 0.009 = 81 mW' },
    series_resistors: { formula: 'Req = R1 + R2 + R3;  ΣV_k = Vs', sample: 'R1=1kΩ, R2=2.2kΩ, R3=3.3kΩ, Vs=9V → Req=6.5kΩ, I=1.385mA, V1=1.385V, V2=3.046V, V3=4.569V' },
    parallel_resistors: { formula: '1/Req = 1/R1 + 1/R2 + 1/R3;  IT = ΣI_k', sample: 'R1=1kΩ, R2=2.2kΩ, R3=3.3kΩ, Vs=9V → Req≈569Ω, I1=9mA, I2=4.091mA, I3=2.727mA, IT=15.818mA' },
    series_parallel_resistors: { formula: 'Req = R1 + (R2 || R3),  V2 = Vs·(R2||R3)/Req', sample: 'R1=1kΩ, R2=2.2kΩ, R3=3.3kΩ, Vs=9V → R2||R3=1.32kΩ, Req=2.32kΩ, IT=3.879mA, V_node2=5.121V' },
    wheatstone_bridge: { formula: 'R1/R2 = R3/R4  ⇔  R4 = (R2×R3)/R1;   Vout = Vs × [R4/(R3+R4) − R2/(R1+R2)]', sample: 'Balanced: R1=500Ω, R2=1kΩ, R3=1.2kΩ → R4=2.4kΩ, Vout=0 V, Ig=0 A; Unbalanced (R1=R2=R3=1kΩ, R4=1.5kΩ, Vs=10V) → Vout=+1.000 V' },
    ac_vs_dc: { formula: 'V_DC = const (0 Hz),  v_AC(t) = Vp·sin(2πft),  Vrms = Vp/√2', sample: 'DC: 9.00 V constant; AC: Vp = 5.00 V @ 50 Hz → Vrms = 3.54 V, Vpp = 10.00 V, T = 20 ms' },
    rc_charging: { formula: 'τ = R·C,  Vc(t) = Vs(1 - e^(-t/τ))', sample: 'R=10kΩ, C=100µF, Vs=10V → τ=1.0s; at t=1s, Vc = 6.32 V; at t=5τ, Vc = 9.93 V' },
    rc_low_pass: { formula: 'fc = 1/(2πRC),  |H| = 1/√(1+(f/fc)²),  φ = -tan⁻¹(f/fc)', sample: 'R=1kΩ, C=100nF → fc = 1/(2π×1000×100nF) = 1.59 kHz; at f=fc, |H|=0.7071 (-3.01 dB), φ=-45°' },
    rc_high_pass: { formula: 'fc = 1/(2πRC),  |H| = (f/fc)/√(1+(f/fc)²),  φ = 90° − tan⁻¹(f/fc)', sample: 'R=1kΩ, C=100nF → fc = 1/(2π×1000×100nF) = 1.59 kHz; at f=fc, |H|=0.7071 (-3.01 dB), φ=+45°' },
    rl_low_pass: { formula: 'H(jω) = R/(R+jωL),  fc = R/(2πL),  τ = L/R,  φ = -tan⁻¹(ωL/R)', sample: 'R=1kΩ, L=100mH → fc = 1000/(2π×0.1) = 1.592 kHz, τ = 100 µs; at fc |H|=0.7071, φ=-45°' },
    rl_high_pass: { formula: 'H(jω) = jωL/(R+jωL),  fc = R/(2πL),  τ = L/R,  φ = 90° − tan⁻¹(ωL/R)', sample: 'R=1kΩ, L=100mH → fc = 1000/(2π×0.1) = 1.592 kHz; at fc |H|=0.7071, φ=+45°' },
    rlc_band_pass: { formula: 'f0 = 1/(2π√(LC)),  Q = (1/R)√(L/C),  BW = R/(2πL) = f0/Q', sample: 'R=100Ω, L=25mH, C=1000nF → f0 = 1.007 kHz, Q = 1.58, BW = 637 Hz, |H(f0)| = 1.00' },
    rlc_band_stop: { formula: 'H(jω) = j(ωL-1/ωC)/(R+j(ωL-1/ωC)),  f0 = 1/(2π√(LC))', sample: 'R=100Ω, L=25mH, C=1000nF → notch @ f0 = 1.007 kHz (|H| ≈ 0), H(0) = H(∞) = 1' },
    psu_5v_dc: { formula: 'Vp = Vs√2,  Vrect = max(|Vp·sin ωt|-1.4, 0),  Vr ≈ I/(2fC),  Vout = min(5, max(0, Vcap-Vdrop))', sample: 'Vs=9Vrms, 50Hz, C=1000µF, IL=350mA, LM7805 → Vp=12.73V, Vcap_pk=11.33V, Vr≈3.55Vpp, Vout=5.00V' },
    rlc_filter: { formula: 'f0 = 1/(2π√(LC)),  Q = (1/R)√(L/C),  BW = f0/Q', sample: 'R=100Ω, L=25mH, C=1000nF → f0 = 1.01 kHz, Q = 1.58, BW = 637 Hz' },
    pn_diode: { formula: 'Id = Is(e^(Vd/nVt) - 1);  Id ≈ (Vs - Vf)/R', sample: 'Vs=5V, Si Shockley, R=470Ω → Vd ≈ 0.707 V, Id ≈ 9.13 mA (Const-drop Vf=0.7V: Id=9.15 mA)' },
    led_circuit: { formula: 'R = (Vs - Vf) / I_target,  I = (Vs - Vf) / R', sample: 'Vs=9V, Red Vf=2.0V, I_target=10mA → R=(9-2)/0.01=700Ω; using 750Ω → I=(9-2)/750=9.33 mA' },
    parallel_led: { formula: 'Config B: I_branch = (Vs - Vf)/R,  IT = 3·I_branch', sample: 'Vs=9V, Vf=2.0V, R=750Ω/branch → I_branch = 9.33 mA, IT = 28.0 mA (Config A shared R hogs current)' },
    series_parallel_led: { formula: 'R = (Vs - N_series·Vf) / I_branch,  IT = N_parallel·I_branch', sample: '2s2p (Vs=9V, Vf=2.0V, R=510Ω) → V_string=4.0V, I_branch=(9-4)/510=9.80 mA, IT=19.61 mA' },
    zener_diode: { formula: 'Iz = (Vin - Vz)/Rs - Vz/RL  (Vth ≥ Vz)', sample: 'Vin=12V, Vz=5.1V, Rs=220Ω, RL=1kΩ → Is=31.36 mA, IL=5.10 mA, Iz=26.26 mA, Vout=5.10 V' },
    half_wave_rectifier: { formula: 'Vdc = (Vp - Vf)/π,  γ = 1.21,  η = 40.6%', sample: 'Vp=12V, Vf=0.7V → Vp(out)=11.3V, unfiltered Vdc = 11.3/π = 3.60 V' },
    full_wave_rectifier: { formula: 'Vdc = 2(Vp - Vf)/π,  PIV = 2Vp,  η = 81.2%', sample: 'Vp=12V, Vf=0.7V, unfiltered (C=0µF) → Vp(out)=11.30 V, Vdc ≈ 6.96 V (add 100µF cap → Vdc ≈ 10.6 V)' },
    bridge_rectifier: { formula: 'Vdc = 2(Vp - 2Vf)/π,  PIV = Vp', sample: 'Vp=12V, 2Vf=1.4V, unfiltered (C=0µF) → Vp(out)=10.60 V, Vdc ≈ 6.39 V (add 100µF cap → Vdc ≈ 9.9 V)' },
    pos_series_clipper: { formula: 'Vout = 0 (Vin ≥ -Vf),  Vout = Vin + Vf (Vin < -Vf)', sample: 'Vin = 10 sin(ωt) V, Si Vf=0.7V, RL=1kΩ → +half clipped at 0 V; -half peaks at -9.30 V (Id=9.30 mA)' },
    neg_series_clipper: { formula: 'Vout = Vin - Vf (Vin > Vf),  Vout = 0 (Vin ≤ Vf)', sample: 'Vin = 10 sin(ωt) V, Si Vf=0.7V → -half clipped at 0 V; +half peaks at +9.30 V (Id=9.30 mA)' },
    biased_pos_series_clipper: { formula: 'Vout = Vb (Vin ≥ Vb - Vf),  Vout = Vin + Vf (Vin < Vb - Vf)', sample: 'Vp=10V, Vb=+3V, Vf=0.7V → clips above +2.3V at Vb=+3.00 V; passes -half down to -9.30 V' },
    biased_neg_series_clipper: { formula: 'Vout = Vin - Vf (Vin > Vb + Vf),  Vout = Vb (Vin ≤ Vb + Vf)', sample: 'Vp=10V, Vb=-3V, Vf=0.7V → clips below -2.3V at Vb=-3.00 V; passes +half up to +9.30 V' },
    pos_parallel_clipper: { formula: 'Vout = Vf (Vin > Vf),  Vout = Vin (Vin ≤ Vf)', sample: 'Vin = 10 sin(ωt), Si Vf=0.7V → positive peak clipped flat at +0.70 V; -half passes to -10 V' },
    neg_parallel_clipper: { formula: 'Vout = Vin (Vin ≥ -Vf),  Vout = -Vf (Vin < -Vf)', sample: 'Vin = 10 sin(ωt), Si Vf=0.7V → negative trough clipped flat at -0.70 V; +half passes to +10 V' },
    biased_pos_parallel_clipper: { formula: 'Vout = Vb + Vf (Vin > Vb + Vf),  Vout = Vin (otherwise)', sample: 'Vp=10V, Vb=+3V, Vf=0.7V → positive peaks clipped at +(3 + 0.7) = +3.70 V' },
    biased_neg_parallel_clipper: { formula: 'Vout = Vb - Vf (Vin < Vb - Vf),  Vout = Vin (otherwise)', sample: 'Vp=10V, Vb=-3V, Vf=0.7V → negative peaks clipped at (-3 - 0.7) = -3.70 V' },
    dual_pos_neg_clipper: { formula: 'Vout = +Vf (Vin > Vf),  -Vf (Vin < -Vf),  Vin (|Vin| ≤ Vf)', sample: 'Vin = 10 sin(ωt), Si Vf=0.7V → symmetrical flat-topped clipping between +0.70 V and -0.70 V' },
    series_dual_clipper: { formula: 'Vout = Vin - (|Vb|+Vf) (Vin > lim),  Vin + lim (Vin < -lim),  0 (deadzone)', sample: 'Vp=10V, |Vb|=2V, Vf=0.7V (lim=2.7V) → blocks |Vin|≤2.7V deadband; output peaks at ±7.30 V' },
    parallel_dual_clipper: { formula: 'Vout clamped between +(|Vb|+Vf) and -(|Vb|+Vf)', sample: 'Vp=10V, |Vb|=3V, Vf=0.7V → clips symmetrically at ±3.70 V' },
    combination_diode_network: { formula: 'Vout ≤ +(|Vb|+Vf) on +half,  Vout ≥ -Vf on -half', sample: 'Vp=10V, Vb=2.5V, Vf=0.7V → asymmetric clipping between +3.20 V and -0.70 V' },
    pos_series_clamper: { formula: 'Vc ≈ -(Vp - Vf),  Vout = Vin - Vc ≈ Vin + (Vp - Vf)  (5RC >> T)', sample: 'Vp=8V, Vf=0.7V, R=10kΩ, C=10µF → Vout swings between -0.70 V and +15.30 V (+7.30 V shift)' },
    neg_series_clamper: { formula: 'Vc ≈ +(Vp - Vf),  Vout = Vin - Vc ≈ Vin - (Vp - Vf)  (5RC >> T)', sample: 'Vp=8V, Vf=0.7V → Vout swings between +0.70 V and -15.30 V (-7.30 V shift)' },
    pos_parallel_clamper: { formula: 'Vout_min ≈ -Vf,  ΔV_tilt ≈ Vp·T/(R·C)', sample: 'Vp=8V, Vf=0.7V, R=10kΩ, C=10µF, f=100Hz → τ=10T, positive baseline clamped at -0.70 V' },
    neg_parallel_clamper: { formula: 'Vout_max ≈ +Vf,  ΔV_tilt ≈ Vp·T/(R·C)', sample: 'Vp=8V, Vf=0.7V, R=10kΩ, C=10µF, f=100Hz → positive peaks clamped at +0.70 V' },
    biased_pos_clamper: { formula: 'Vout_min = Vb - Vf,  DC shift = +(Vp + Vb - Vf)', sample: 'Vp=8V, Vb=+3V, Vf=0.7V → trough clamped at +2.30 V, peak reaches +18.30 V' },
    biased_neg_clamper: { formula: 'Vout_max = Vb + Vf,  DC shift = -(Vp - Vb - Vf)', sample: 'Vp=8V, Vb=-3V, Vf=0.7V → peak clamped at -2.30 V, trough reaches -18.30 V' },
    voltage_doubler: { formula: 'V_ideal = 2·Vp = 2√2·Vrms,  Vout = 2Vp - 2Vf - ΔV_load', sample: 'Vrms=9V (Vp=12.73V) → 2× ideal=25.46V; Silicon practical (RL=5kΩ, C=100µF) ≈ 23.4 V' },
    half_wave_doubler: { formula: 'V_ideal = 2·Vp,  Ripple freq = f_in,  Vr,pp ≈ I_L/(f·C)', sample: 'Vrms=9V, RL=5kΩ, C=100µF → C1=+Vp, C2=+2Vp; ripple @ 60 Hz, loaded Vout ≈ 23.4 V' },
    full_wave_doubler: { formula: 'Vout = V(C1) + V(C2) ≈ 2(Vp - Vf) - ΔV_load,  Ripple freq = 2f', sample: 'Vrms=9V (Vp=12.73V) → C1 & C2 each rate 1×Vp (12.7V); ripple @ 120 Hz, loaded Vout ≈ 23.6 V' },
    voltage_tripler: { formula: 'V_ideal = 3·Vp = 2Vp (top) - (-Vp bottom),  Vout ≈ 3(Vp - Vf) - ΔV', sample: 'Vrms=9V (Vp=12.73V) → 3× ideal=38.18V; C1 & C3 @ 12.7V, C2 @ 25.5V; loaded Vout ≈ 34.4 V' },
    voltage_quadrupler: { formula: 'V_ideal = 4·Vp,  ΔV_sag = (IL/fC)(⅔n³ + ½n² - ⅙n)', sample: 'Vrms=9V (Vp=12.73V, n=2) → 4× ideal=50.91V; practical loaded (RL=10kΩ) ≈ 42.8 V' },
    cockcroft_walton: { formula: 'V_ideal = 2N·Vp,  ΔV_sag ∝ I_L/(fC) · ⅔N³', sample: '3-stage (6×) @ Vrms=9V, f=100Hz, RL=15kΩ, C=100µF → ideal 76.37 V, heavy cubic sag under load' },
    npn_transistor: { formula: 'Ib = (Vbb - 0.7)/Rb,  Ic = min(β·Ib, Ic_sat),  Vce = Vcc - Ic·Rc', sample: 'Vcc=12V, Vbb=2V, Rb=10kΩ, Rc=1kΩ, β=100 → Ib=130µA, Ic(sat)=11.8mA (Saturated, Vce=0.2V)' },
    pnp_transistor: { formula: 'Ib = (Veb_drive - 0.7)/Rb,  Ic = min(β·Ib, Ic_sat),  Vc = Ic·Rc', sample: 'Vee=12V, Veb=2V, Rb=10kΩ, Rc=1kΩ, β=100 → Ib=130µA, Saturated Vc=11.8V (Vec=0.2V)' },
    transistor_switch: { formula: 'Cutoff (Vin ≤ 0.7V) vs Saturation (β·Ib ≥ (Vcc-0.2)/Rc)', sample: 'Vcc=12V, Vin=5V, Rb=4.7kΩ, Rc=470Ω → Ib=0.915mA, Ic(sat)=25.11mA, Vce(sat)=0.20V (ON)' },
    transistor_amplifier: { formula: "r'e = 26mV/Ic,  Av = -Rc/(r'e + Re)", sample: "Ic=2mA → r'e=13.0Ω; Rc=2.2kΩ, Re=220Ω → Av = -2200/(13+220) = -9.44 (Vin=20mVp → Vout=189mVp)" },
    mosfet_switch: { formula: 'Cutoff (Vgs≤Vth), Sat: Id=k(Vgs-Vth)², Triode: Id=k[2(Vgs-Vth)Vds-Vds²]', sample: 'Vdd=12V, Vgs=5V, Vth=2V, k=40mA/V², Rd=100Ω → Triode ON: Ids≈107 mA, Vds≈1.32 V' },
    op_amp: { formula: 'Av(inv) = -Rf/R1,  Av(non-inv) = 1 + Rf/R1', sample: 'R1=10kΩ, Rf=47kΩ, Vin=1Vp → Inverting Av=-4.70 (-4.70Vp), Non-Inverting Av=+5.70 (+5.70Vp)' },
    timer_555: { formula: 'f = 1 / [ln(2)·(R1 + 2R2)C],  D = (R1+R2)/(R1+2R2)', sample: 'R1=4.7kΩ, R2=10kΩ, C=10µF, Vcc=9V → f = 5.83 Hz, D = 59.5%, Vc oscillates in [3V, 6V]' },
    oscillator_wien: { formula: 'f0 = 1/(2πRC),  Barkhausen Gain Av = 1 + Rf/R1 ≥ 3', sample: 'R=10kΩ, C=10nF, Rf/R1=2.05 → f0 = 1.59 kHz, Av = 3.05, loop gain Aβ = 1.017 (Sustained)' },
    voltage_regulator_7805: { formula: 'LM7805: Vout = 5.00 V;  LM317: Vout = 1.25(1 + R2/R1)  (Vin ≥ Vout + 2V)', sample: 'LM7805 @ Vin=10V, RL=50Ω → Vout=5.00 V, IL=100 mA, Pd=(10-5)×0.1=0.50 W, η=50.0%' },
    pwm_dac_adc: { formula: 'PWM: Vavg = D·Vcc;  DAC: D = round(Vin/Vref·(2^N - 1)),  Vdac = D·LSB', sample: 'PWM: 60% of 5V → Vavg=3.000 V; 4-bit DAC @ 3.1V (5V ref) → code 9 (0b1001) = 3.000 V' }
  };

  const fm = formulaMap[simId] || formulaMap.ohms_law;

  return {
    beginner: {
      definition: `${title}: ${summary}`,
      introduction: `Welcome to ${title}. At the foundational level, focus on recognizing the circuit symbol, understanding what each component does, and seeing how voltage and current behave qualitatively.`,
      detailedExplanation: `${summary} In real circuits, energy conservation (KVL) and charge conservation (KCL) govern every node and loop. Open the interactive schematic below and click any component to trace how signals move through the circuit.`,
      workingPrinciple: `When power is applied, charge carriers respond to electric potential gradients across the active and passive elements. Adjusting component values changes impedance, threshold levels, or timing constants predictably.`,
      mathematicalFormula: fm.formula,
      derivation: `Derived directly from fundamental circuit laws (Ohm's Law, KCL/KVL, and device I-V boundary conditions).`,
      solvedProblem: fm.sample,
      applications: ['Laboratory instrumentation & power conditioning', 'Signal conditioning & protection circuits', 'Consumer & embedded hardware systems'],
      advantages: ['Simple to prototype on a solderless breadboard', 'Predictable behavior using first-order equations'],
      disadvantages: ['Real components have tolerances (±1% to ±10%) and parasitic drops', 'Excessive power or reverse polarity can damage sensitive parts'],
      experimentProcedure: [
        `Inspect the schematic for ${title} and identify every node.`,
        `Launch the ${title} virtual simulator and set default parameters.`,
        'Vary input voltage/frequency and observe live voltage, current, and waveform changes.'
      ],
      vivaQuestions: [
        { q: `What is the primary function of ${title}?`, a: summary },
        { q: `Which physical law or equation governs ${title}?`, a: `The governing relation is ${fm.formula}.` }
      ],
      mcqs: [
        {
          question: `Which statement best describes ${title}?`,
          options: [summary, 'It stores mechanical kinetic energy in a flywheel', 'It requires zero power supply and violates KVL', 'It converts optical fiber light directly into RF'],
          answerIndex: 0,
          explanation: `${title}: ${summary}`
        }
      ]
    },
    intermediate: {
      definition: `${title} — Circuit Analysis & Practical Design`,
      introduction: `At the intermediate level, we analyze conduction intervals, operating points (Q-points), impedance matching, and component tolerances for ${title}.`,
      detailedExplanation: `Circuit analysis separates the network into linear passive branches and nonlinear semiconductor regions (cut-off, forward conduction, or saturation). Solving each interval piecewise lets us sketch exact output waveforms and compute RMS/DC metrics.`,
      workingPrinciple: `During each operating state, active devices act as either low-resistance closed paths (with Vf or Vce(sat) drop) or high-impedance open switches. Passive RC networks dictate transient rise/fall times and ripple decay.`,
      mathematicalFormula: fm.formula,
      derivation: `Applying KVL around the primary loop and substituting device threshold equations yields: ${fm.formula}.`,
      solvedProblem: `Worked Numerical: ${fm.sample}`,
      applications: ['Regulated DC power supplies', 'Wave-shaping and threshold detection', 'Sensor interfacing and active filtering'],
      advantages: ['Balances analytical accuracy with fast hand calculation', 'Directly guides practical resistor/capacitor/diode selection'],
      disadvantages: ['Piecewise-linear models ignore temperature drift and high-frequency junction capacitance'],
      experimentProcedure: [
        'Calculate expected output theoretically before running simulation.',
        'Compare ideal diode (0 V) vs Silicon (0.7 V) models in the simulator.',
        'Record peak, average, and ripple values in your Experiment Notes.'
      ],
      vivaQuestions: [
        { q: `How do real component drops (like Vf = 0.7 V) affect ${title}?`, a: 'They shift conduction thresholds and reduce peak output amplitude while dissipating heat P = Vf·I.' },
        { q: 'Why must component power and voltage ratings exceed calculated operating values?', a: 'Safety margin (typically 1.5×–2×) prevents thermal runaway, capacitor dielectric breakdown, and diode PIV failure.' }
      ],
      mcqs: [
        {
          question: `In practical ${title} analysis, what happens when load resistance decreases significantly?`,
          options: ['Load current increases and source/capacitive voltage sag increases', 'Load current drops to zero', 'Ideal open-circuit voltage increases', 'Time constant τ increases'],
          answerIndex: 0,
          explanation: 'Lower RL draws higher current I = V/RL, increasing drops across series impedance and accelerating capacitor discharge.'
        }
      ]
    },
    advanced: {
      definition: `${title} — Engineering Modeling, Frequency Response & Troubleshooting`,
      introduction: `At the advanced engineering level, we examine parasitic dynamics, loading effects, non-idealities, frequency roll-off, and design trade-offs in ${title}.`,
      detailedExplanation: `Real-world performance deviates from ideal textbook equations due to finite source impedance, diode reverse recovery time (trr), capacitor ESR, op-amp slew rate/GBWP, and thermal drift (-2 mV/°C for Si PN junctions).`,
      workingPrinciple: `Frequency-domain poles/zeros and nonlinear charge-transfer equations govern stability, harmonic distortion (THD), efficiency, and regulation under dynamic load steps.`,
      mathematicalFormula: fm.formula,
      derivation: `Full engineering model incorporates dynamic resistance rd = nVt/Id, load regulation ΔV(IL), and complex transfer function H(jω) = Vout(jω)/Vin(jω).`,
      solvedProblem: `Design Verification: ${fm.sample} — verify power dissipation P < 50% rated wattage and verify frequency margin against cutoff/Nyquist bounds.`,
      applications: ['Precision instrumentation & mixed-signal front-ends', 'Industrial power electronics & EMC clamping', 'High-reliability aerospace and medical electronics'],
      advantages: ['Enables worst-case Monte Carlo tolerance budgeting and thermal design'],
      disadvantages: ['Higher mathematical complexity requiring numerical time-stepping or SPICE-like iteration'],
      experimentProcedure: [
        'Stress-test extreme parameter corners (minimum RL, high frequency, low RC ratio) in the simulator.',
        'Identify onset of clipping, droop, thermal overload, or attenuation.',
        'Export an experiment report comparing theoretical vs loaded practical measurements.'
      ],
      vivaQuestions: [
        { q: `What is the main failure mode or performance bottleneck in ${title} at high frequency or heavy load?`, a: 'Parasitic junction capacitance, slew-rate limiting, RC droop/sag, or excessive I²R / diode recovery loss.' },
        { q: 'How do you verify a hardware prototype against this virtual model?', a: 'Measure node DC bias with a DMM first, then inspect AC waveforms and phase/ripple on a dual-channel oscilloscope.' }
      ],
      mcqs: [
        {
          question: 'Why does an ideal voltage multiplier fail to deliver infinite power when stages N increase?',
          options: ['Energy is conserved (Pin ≥ Pout) and capacitive reactance drop scales rapidly (~n³), causing severe output sag under load', 'Diode Vf becomes negative', 'AC frequency doubles at each stage', 'Capacitors generate new charge'],
          answerIndex: 0,
          explanation: 'Voltage multipliers trade current capability for higher open-circuit voltage; series capacitor charge transfer introduces ΔV ∝ I_L/(fC) · f(n³).'
        }
      ]
    }
  };
}
