export const RESISTOR_COLORS = [
  { name: 'Black', digit: 0, mult: 1, tol: null, hex: '#111827', text: '#ffffff' },
  { name: 'Brown', digit: 1, mult: 10, tol: '±1%', hex: '#78350f', text: '#ffffff' },
  { name: 'Red', digit: 2, mult: 100, tol: '±2%', hex: '#dc2626', text: '#ffffff' },
  { name: 'Orange', digit: 3, mult: 1000, tol: null, hex: '#ea580c', text: '#ffffff' },
  { name: 'Yellow', digit: 4, mult: 10000, tol: null, hex: '#eab308', text: '#0f172a' },
  { name: 'Green', digit: 5, mult: 100000, tol: '±0.5%', hex: '#16a34a', text: '#ffffff' },
  { name: 'Blue', digit: 6, mult: 1000000, tol: '±0.25%', hex: '#2563eb', text: '#ffffff' },
  { name: 'Violet', digit: 7, mult: 10000000, tol: '±0.1%', hex: '#7c3aed', text: '#ffffff' },
  { name: 'Grey', digit: 8, mult: null, tol: '±0.05%', hex: '#64748b', text: '#ffffff' },
  { name: 'White', digit: 9, mult: null, tol: null, hex: '#f8fafc', text: '#0f172a' },
  { name: 'Gold', digit: null, mult: 0.1, tol: '±5%', hex: '#d97706', text: '#ffffff' },
  { name: 'Silver', digit: null, mult: 0.01, tol: '±10%', hex: '#94a3b8', text: '#0f172a' }
];

export const ELECTRONIC_COMPONENTS = [
  {
    id: 'resistor', name: 'Resistor', category: 'Passive', symbolType: 'resistor',
    functionDesc: 'Limits electric current, divides voltage, and sets RC time constants or bias currents.',
    specs: ['Range: 1 Ω – 10 MΩ (E12/E24 series)', 'Power Rating: 0.25 W, 0.5 W, 1 W, 5 W', 'Tolerance: ±1% (metal film), ±5% (carbon film)'],
    pins: '2 non-polarized terminals (bidirectional)',
    workingPrinciple: 'Resists carrier drift velocity according to V = I·R, dissipating P = I²R as heat.',
    applications: ['LED current limiting', 'Voltage dividers & pull-up/pull-down networks', 'Op-amp feedback gain setting']
  },
  {
    id: 'capacitor', name: 'Capacitor', category: 'Passive', symbolType: 'capacitor',
    functionDesc: 'Stores electrostatic energy, blocks DC while passing AC, and smooths power supply ripple.',
    specs: ['Range: 1 pF – 10,000 µF', 'Voltage Rating: 16 V, 25 V, 50 V, 400 V', 'Types: Ceramic (non-polarized), Electrolytic (polarized)'],
    pins: 'Ceramic: non-polarized; Electrolytic: Long lead = Anode (+), Stripe = Cathode (−)',
    workingPrinciple: 'Accumulates opposite charges ±Q on parallel plates across an insulator: I = C·(dV/dt).',
    applications: ['RC filters & timing circuits', 'Power supply decoupling & rectifier smoothing', 'AC coupling & clamper circuits']
  },
  {
    id: 'inductor', name: 'Inductor', category: 'Passive', symbolType: 'inductor',
    functionDesc: 'Stores energy in a magnetic field, opposes sudden current changes, and forms resonant LC tanks.',
    specs: ['Range: 1 µH – 100 mH', 'DC Resistance (DCR) & Saturation Current Isat', 'Core: Air, Ferrite, Iron Powder'],
    pins: '2 non-polarized coil terminals',
    workingPrinciple: 'Faraday-Lenz induction creates back-EMF v = L·(di/dt), giving impedance XL = 2πfL.',
    applications: ['LC & Pi rectifier filters', 'Buck/Boost DC-DC switching converters', 'RF oscillators & EMI chokes']
  },
  {
    id: 'led', name: 'LED (Light Emitting Diode)', category: 'Semiconductor', symbolType: 'led',
    functionDesc: 'Emits narrow-band visible or IR light when forward-biased with a current-limiting resistor.',
    specs: ['Vf: 1.8 V (Red), 2.0 V (Yellow), 2.2 V (Green), 3.1 V (Blue/White)', 'Nominal If: 5–20 mA', 'Max Reverse Voltage Vr: ~5 V'],
    pins: 'Anode (+) = Longer lead; Cathode (−) = Shorter lead & flat rim edge',
    workingPrinciple: 'Electrons recombine with holes across a direct bandgap junction, releasing photons (hν ≈ Eg).',
    applications: ['Logic HIGH/LOW visual indicators', '7-segment numeric displays', 'Optocouplers & optical fiber transmitters']
  },
  {
    id: 'diode', name: 'PN Junction Diode', category: 'Semiconductor', symbolType: 'diode',
    functionDesc: 'Unidirectional semiconductor switch conducting forward current while blocking reverse polarity.',
    specs: ['Silicon (1N4007): Vf ≈ 0.7 V, 1 A, PIV = 1000 V', 'Signal (1N4148): Vf ≈ 0.7 V, trr = 4 ns', 'Schottky (1N5819): Vf ≈ 0.25 V'],
    pins: 'Anode (A) → Cathode (K, marked with silver/black band)',
    workingPrinciple: 'Forward bias shrinks the PN depletion barrier; reverse bias widens it to block majority current.',
    applications: ['Half-wave & Bridge rectifiers', 'Clipper & Clamper wave shapers', 'Flyback inductive kickback protection']
  },
  {
    id: 'zener', name: 'Zener Diode', category: 'Semiconductor', symbolType: 'zener',
    functionDesc: 'Maintains a stable reference voltage across a load by operating safely in reverse Zener breakdown.',
    specs: ['Breakdown Vz: 2.4 V – 200 V (e.g., 1N4733A = 5.1 V)', 'Power Rating: 0.5 W, 1 W, 5 W', 'Dynamic Zener Impedance Rz: 5–30 Ω'],
    pins: 'Used reverse-biased: Cathode (band) to positive rail, Anode to ground',
    workingPrinciple: 'Heavy doping creates a narrow junction where quantum tunneling / avalanche holds V ≈ Vz across varying Iz.',
    applications: ['Shunt DC voltage regulators', 'Precision voltage references', 'Bidirectional surge & ESD clamping']
  },
  {
    id: 'npn', name: 'NPN Transistor (BJT)', category: 'Transistor', symbolType: 'npn',
    functionDesc: 'Current-controlled bipolar transistor used for low-side switching and linear signal amplification.',
    specs: ['Common: 2N2222, BC547, 2N3904', 'Vbe(on) ≈ 0.7 V, Vce(sat) ≈ 0.2 V', 'hFE (β): 100–300, Ic(max): 100–800 mA'],
    pins: '3 pins: Collector (C), Base (B), Emitter (E) — check datasheet (2N2222: E-B-C; BC547: C-B-E)',
    workingPrinciple: 'Small base-emitter current Ib injects electrons into thin base, sweeping Ic = β·Ib into collector.',
    applications: ['Relay/LED microcontroller drivers', 'Common-Emitter audio amplifiers', 'TTL logic gates & differential pairs']
  },
  {
    id: 'pnp', name: 'PNP Transistor (BJT)', category: 'Transistor', symbolType: 'pnp',
    functionDesc: 'Complementary BJT conducting from Emitter to Collector when Base is pulled ~0.7 V below Emitter.',
    specs: ['Common: 2N2907, BC557, 2N3906', 'Veb(on) ≈ 0.7 V', 'hFE (β): 100–300'],
    pins: '3 pins: Emitter (E, arrow pointing IN), Base (B), Collector (C)',
    workingPrinciple: 'Hole injection from P-type Emitter across thin N-type Base provides complementary high-side control.',
    applications: ['High-side load switching', 'Class-AB complementary push-pull output stages', 'Current mirrors']
  },
  {
    id: 'mosfet', name: 'MOSFET (Enhancement)', category: 'Transistor', symbolType: 'mosfet',
    functionDesc: 'Voltage-controlled power and logic switch with ultra-high gate impedance and milliohm Rds(on).',
    specs: ['N-Channel (IRFZ44N / 2N7000): Vgs(th) ≈ 1.5–4 V', 'Rds(on): 5 mΩ – 2 Ω', 'Zero steady-state DC gate current'],
    pins: 'TO-220 standard: Gate (G), Drain (D), Source (S) from left to right',
    workingPrinciple: 'Electric field across SiO2 gate oxide inverts a conductive channel between Drain and Source.',
    applications: ['CMOS digital logic ICs', 'High-efficiency PWM motor & SMPS drivers', 'Reverse-polarity protection']
  },
  {
    id: 'jfet', name: 'JFET', category: 'Transistor', symbolType: 'jfet',
    functionDesc: 'Normally-ON depletion field-effect transistor pinched off by reverse-biasing its PN gate.',
    specs: ['Common: 2N5457, J113', 'Idss: 1–20 mA, Pinch-off Vp: -1 V to -6 V', 'Input impedance > 10⁹ Ω'],
    pins: '3 pins: Drain (D), Source (S), Gate (G)',
    workingPrinciple: 'Reverse gate bias widens the channel depletion zone, modulating drain current Id = Idss(1 - Vgs/Vp)².',
    applications: ['Ultra-low-noise guitar/mic preamps', 'Voltage-controlled resistors (AGC)', 'Analog switches & constant-current diodes']
  },
  {
    id: 'opamp', name: 'Operational Amplifier (Op-Amp)', category: 'Analog IC', symbolType: 'opamp',
    functionDesc: 'High-gain differential amplifier configured with external negative or positive feedback.',
    specs: ['LM741 (general), TL072 (JFET low-noise), LM358 (single-supply)', 'Open-loop gain Aol > 10⁵', 'GBWP: 1–10 MHz'],
    pins: 'DIP-8 (LM741): 1=Null, 2=IN−, 3=IN+, 4=V−, 5=Null, 6=OUT, 7=V+, 8=NC',
    workingPrinciple: 'Negative feedback drives differential input (V+ − V−) ≈ 0, making closed-loop gain depend strictly on external resistors.',
    applications: ['Inverting/Non-inverting amplifiers & buffers', 'Active filters, integrators & summers', 'Schmitt triggers & Wien oscillators']
  },
  {
    id: 'logic_gate', name: 'Logic Gate ICs (74xx / 4000)', category: 'Digital IC', symbolType: 'logic_gate',
    functionDesc: 'Monolithic Boolean gates implementing AND, OR, NOT, NAND, NOR, and XOR functions.',
    specs: ['74HC00 (Quad NAND), 74HC08 (Quad AND), 74HC32 (Quad OR), 74HC04 (Hex NOT), 74HC86 (Quad XOR)', 'Supply: 2–6 V (HC CMOS) or 5 V (LS TTL)'],
    pins: 'Standard 14-pin DIP: Pin 14 = Vcc, Pin 7 = GND, notch at top left',
    workingPrinciple: 'Complementary CMOS or TTL transistor stages force outputs cleanly to Vcc (1) or GND (0).',
    applications: ['Hardware adders, multiplexers & decoders', 'Clock gating & glue logic', 'Breadboard digital verification']
  },
  {
    id: 'ic_555', name: 'Integrated Circuits (NE555 / 7805)', category: 'Integrated Circuit', symbolType: 'ic_555',
    functionDesc: 'Multi-transistor monolithic subsystems such as precision timers, voltage regulators, and counters.',
    specs: ['NE555 Timer: Vcc 4.5–16 V, 200 mA sink/source', '7805 Regulator: Fixed 5.0 V up to 1.5 A'],
    pins: 'NE555 DIP-8: 1=GND, 2=TRIG, 3=OUT, 4=RESET, 5=CTRL, 6=THRESH, 7=DISCH, 8=VCC',
    workingPrinciple: 'Combines comparators, flip-flops, bandgap references, and pass devices on one silicon die.',
    applications: ['PWM motor speed & LED blinkers', 'Clean regulated 5 V logic power rails', 'Debounced monostable pulse generators']
  },
  {
    id: 'battery', name: 'DC Battery / Cell', category: 'Power Source', symbolType: 'battery',
    functionDesc: 'Electrochemical energy source providing portable constant DC potential difference.',
    specs: ['AA Alkaline: 1.5 V, Li-Ion: 3.7 V, 9V PP3: 9 V', 'Internal ESR: 0.05–2 Ω', 'Capacity rated in mAh / Wh'],
    pins: 'Positive terminal (+) long thin plate in symbol; Negative (−) short thick plate',
    workingPrinciple: 'Redox chemical reactions maintain fixed electrochemical EMF across terminals until depleted.',
    applications: ['Portable bench prototypes', 'Low-noise reference testing', 'Backup RTC memory power']
  },
  {
    id: 'switch', name: 'Switches (SPST / SPDT / Tactile)', category: 'Electromechanical', symbolType: 'switch',
    functionDesc: 'Mechanical contacts that make or break electrical continuity for user inputs and power control.',
    specs: ['Types: SPST, SPDT, DPDT, Momentary Pushbutton', 'Contact bounce: 1–10 ms (requires debouncing in digital logic)'],
    pins: 'SPST: 2 terminals; SPDT: Common (COM), Normally Open (NO), Normally Closed (NC)',
    workingPrinciple: 'Metallic wiper bridges stationary contacts mechanically; digital inputs require pull-up/pull-down resistors.',
    applications: ['Digital logic HIGH/LOW input toggles', 'Reset buttons & mode selectors', 'Power isolation']
  },
  {
    id: 'voltage_source', name: 'AC / DC Voltage Sources', category: 'Power Source', symbolType: 'voltage_source',
    functionDesc: 'Benchtop DC supply or AC function generator delivering controlled excitation to circuits.',
    specs: ['Bench DC: 0–30 V with adjustable current limit', 'Function Gen: Sine/Square/Triangle 1 Hz – 20 MHz, 50 Ω output Z'],
    pins: 'Red (+) / Black (−) banana jacks or BNC coaxial output (center = signal, shield = GND)',
    workingPrinciple: 'Active feedback holds terminal voltage constant up to the programmed current limit.',
    applications: ['Powering analog & digital breadboards', 'Sweeping Bode frequency response', 'Testing clippers, clampers & rectifiers']
  }
];
