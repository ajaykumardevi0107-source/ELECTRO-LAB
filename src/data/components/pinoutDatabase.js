// Verified Datasheet Pinout Database (TI, STMicroelectronics, onsemi, Vishay)
// Package views always specify exact physical orientation so pin numbers are unambiguous.

export const VERIFIED_PINOUTS = {
  diodes: [
    {
      id: '1N4007',
      partNumber: '1N4001 – 1N4007',
      manufacturer: 'Vishay / onsemi',
      package: 'DO-41 Axial (2-lead)',
      category: 'Standard Recovery Power Rectifier',
      specs: 'IF(AV) = 1.0 A | VRRM = 50 V (1N4001) to 1000 V (1N4007) | VF ≈ 1.0–1.1 V @ 1 A (~0.7 V @ low mA)',
      pin1Rule: 'Silver/White cathode band on body end marks Pin 1 (Cathode, K).',
      datasheetRef: 'Vishay 1N4001–1N4007 Datasheet (https://www.vishay.com/)',
      pins: [
        { num: 1, name: 'K (Cathode)', type: 'Negative / Band', fn: 'Current exits here in forward bias; marked by body ring' },
        { num: 2, name: 'A (Anode)', type: 'Positive', fn: 'Current enters here in forward bias' }
      ]
    },
    {
      id: '1N4148',
      partNumber: '1N4148',
      manufacturer: 'Vishay / onsemi',
      package: 'DO-35 Glass Axial (2-lead)',
      category: 'Fast Switching Small-Signal Diode',
      specs: 'IF(max) = 200–300 mA | VRRM = 100 V | trr ≤ 4 ns | VF ≈ 0.72 V @ 10 mA',
      pin1Rule: 'Black band on glass encapsulation marks Cathode (K).',
      datasheetRef: 'Vishay / onsemi 1N4148 Datasheet (https://www.onsemi.com/)',
      pins: [
        { num: 1, name: 'K (Cathode)', type: 'Negative / Band', fn: 'Marked by dark band on glass sleeve' },
        { num: 2, name: 'A (Anode)', type: 'Positive', fn: 'Positive terminal for forward conduction' }
      ]
    },
    {
      id: '1N5819',
      partNumber: '1N5819',
      manufacturer: 'onsemi / STMicroelectronics',
      package: 'DO-41 Axial (2-lead)',
      category: 'Schottky Barrier Rectifier',
      specs: 'IF(AV) = 1.0 A | VRRM = 40 V | VF ≈ 0.32–0.45 V @ 1 A (~0.25 V @ low mA)',
      pin1Rule: 'Band on axial body marks Cathode (K).',
      datasheetRef: 'onsemi 1N5817–1N5819 Datasheet (https://www.onsemi.com/)',
      pins: [
        { num: 1, name: 'K (Cathode)', type: 'Negative / Band', fn: 'Metal-semiconductor barrier cathode end' },
        { num: 2, name: 'A (Anode)', type: 'Positive', fn: 'Anode terminal' }
      ]
    },
    {
      id: '1N4733A',
      partNumber: '1N4733A (Zener 5.1 V)',
      manufacturer: 'Vishay / onsemi',
      package: 'DO-41 Glass/Plastic Axial',
      category: '1 W Silicon Zener Voltage Regulator',
      specs: 'VZ = 5.1 V (±5%) @ IZT = 49 mA | PD(max) = 1.0 W | ZZT = 7 Ω',
      pin1Rule: 'Band marks Cathode (K). Connect Cathode toward + rail via Rs for reverse-breakdown regulation.',
      datasheetRef: 'Vishay 1N4728A–1N4764A Datasheet (https://www.vishay.com/)',
      pins: [
        { num: 1, name: 'K (Cathode)', type: 'Regulated + Node', fn: 'Connected to positive regulated node in reverse bias' },
        { num: 2, name: 'A (Anode)', type: 'Reference / GND', fn: 'Connected to ground/lower potential in shunt regulation' }
      ]
    }
  ],

  transistors: [
    {
      id: 'BC547',
      partNumber: 'BC547 / BC548',
      manufacturer: 'onsemi / Fairchild',
      package: 'TO-92 (Flat face toward viewer, leads down)',
      category: 'NPN General-Purpose Small-Signal BJT',
      specs: 'VCEO = 45 V (BC547) / 30 V (BC548) | IC(max) = 100 mA | hFE = 110–800',
      pin1Rule: 'Looking at flat side with leads down: Left = Pin 1 (C), Middle = Pin 2 (B), Right = Pin 3 (E).',
      datasheetRef: 'onsemi BC546/547/548 Datasheet (https://www.onsemi.com/)',
      pins: [
        { num: 1, name: 'C (Collector)', type: 'Output / Load', fn: 'Primary electron sink terminal' },
        { num: 2, name: 'B (Base)', type: 'Control', fn: 'Small IB controls IC = β·IB' },
        { num: 3, name: 'E (Emitter)', type: 'Reference', fn: 'Heavily doped emitter (usually toward GND)' }
      ]
    },
    {
      id: 'BC557',
      partNumber: 'BC557',
      manufacturer: 'onsemi',
      package: 'TO-92 (Flat face toward viewer, leads down)',
      category: 'PNP Complementary Small-Signal BJT',
      specs: 'VCEO = -45 V | IC(max) = -100 mA | hFE = 125–800 (Complementary to BC547)',
      pin1Rule: 'Looking at flat side with leads down: 1 = Collector (C), 2 = Base (B), 3 = Emitter (E).',
      datasheetRef: 'onsemi BC556/557/558 Datasheet (https://www.onsemi.com/)',
      pins: [
        { num: 1, name: 'C (Collector)', type: 'Output', fn: 'Hole collector connected toward negative/load' },
        { num: 2, name: 'B (Base)', type: 'Control', fn: 'Pulled ~0.7 V below Emitter to turn ON' },
        { num: 3, name: 'E (Emitter)', type: 'Supply', fn: 'Connected toward positive supply VEE' }
      ]
    },
    {
      id: 'PN2222A',
      partNumber: 'PN2222A / 2N2222',
      manufacturer: 'onsemi',
      package: 'TO-92 (PN2222A flat face) | Note: TO-18 metal 2N2222 tab = E',
      category: 'NPN Switching & Amplifier BJT',
      specs: 'VCEO = 40 V | IC(max) = 600–800 mA | hFE = 100–300 @ 150 mA',
      pin1Rule: 'PN2222A TO-92 flat face toward viewer: 1 = Emitter (E), 2 = Base (B), 3 = Collector (C) — REVERSED vs BC547!',
      datasheetRef: 'onsemi PN2222A Datasheet (https://www.onsemi.com/)',
      pins: [
        { num: 1, name: 'E (Emitter)', type: 'Reference', fn: 'Pin 1 on TO-92 (adjacent to metal tab on TO-18)' },
        { num: 2, name: 'B (Base)', type: 'Control', fn: 'Center pin on TO-92' },
        { num: 3, name: 'C (Collector)', type: 'Output / Load', fn: 'Pin 3 on TO-92 (connected to case on TO-18)' }
      ]
    },
    {
      id: '2N3904',
      partNumber: '2N3904',
      manufacturer: 'onsemi',
      package: 'TO-92 (Flat face toward viewer, leads down)',
      category: 'NPN General-Purpose BJT',
      specs: 'VCEO = 40 V | IC(max) = 200 mA | hFE = 100–300 @ 10 mA | fT = 300 MHz',
      pin1Rule: 'TO-92 flat face toward viewer: 1 = Emitter (E), 2 = Base (B), 3 = Collector (C).',
      datasheetRef: 'onsemi 2N3904 Datasheet (https://www.onsemi.com/)',
      pins: [
        { num: 1, name: 'E (Emitter)', type: 'Reference', fn: 'Left pin when flat face faces viewer' },
        { num: 2, name: 'B (Base)', type: 'Control', fn: 'Center control pin' },
        { num: 3, name: 'C (Collector)', type: 'Output', fn: 'Right pin' }
      ]
    },
    {
      id: '2N3906',
      partNumber: '2N3906',
      manufacturer: 'onsemi',
      package: 'TO-92 (Flat face toward viewer, leads down)',
      category: 'PNP General-Purpose BJT (Complement to 2N3904)',
      specs: 'VCEO = -40 V | IC(max) = -200 mA | hFE = 100–300',
      pin1Rule: 'TO-92 flat face toward viewer: 1 = Emitter (E), 2 = Base (B), 3 = Collector (C).',
      datasheetRef: 'onsemi 2N3906 Datasheet (https://www.onsemi.com/)',
      pins: [
        { num: 1, name: 'E (Emitter)', type: 'Supply', fn: 'Left pin when flat face faces viewer' },
        { num: 2, name: 'B (Base)', type: 'Control', fn: 'Center control pin' },
        { num: 3, name: 'C (Collector)', type: 'Output', fn: 'Right pin' }
      ]
    },
    {
      id: '2N7000',
      partNumber: '2N7000',
      manufacturer: 'onsemi',
      package: 'TO-92 (Flat face toward viewer, leads down)',
      category: 'N-Channel Enhancement MOSFET',
      specs: 'VDSS = 60 V | ID = 200 mA | VGS(th) = 0.8–3.0 V | RDS(on) ≈ 1.8–5 Ω',
      pin1Rule: 'TO-92 flat face toward viewer: 1 = Source (S), 2 = Gate (G), 3 = Drain (D). (ESD sensitive!)',
      datasheetRef: 'onsemi 2N7000 Datasheet (https://www.onsemi.com/)',
      pins: [
        { num: 1, name: 'S (Source)', type: 'Reference', fn: 'Source terminal (typically grounded in low-side switch)' },
        { num: 2, name: 'G (Gate)', type: 'Voltage Input', fn: 'Insulated oxide gate (>10^9 Ω DC impedance)' },
        { num: 3, name: 'D (Drain)', type: 'Output / Load', fn: 'Sinks load current when VGS > VGS(th)' }
      ]
    }
  ],

  ics: [
    {
      id: 'NE555',
      partNumber: 'NE555 / LM555',
      manufacturer: 'Texas Instruments / STMicroelectronics',
      package: '8-Pin PDIP (Top View, Notch/Dot at Top-Left)',
      category: 'Precision Analog/Digital Timer IC',
      specs: 'VCC = 4.5–16 V | Max Output Current = ±200 mA | Internal 3×5 kΩ divider',
      pin1Rule: 'Notch on top edge: Pin 1 (GND) is top-left, counter-clockwise to Pin 8 (VCC) top-right.',
      datasheetRef: 'TI NE555 Precision Timers Datasheet (https://www.ti.com/)',
      pins: [
        { num: 1, name: 'GND', type: 'Ground', fn: 'Ground reference (0 V)' },
        { num: 2, name: 'TRIG', type: 'Input', fn: 'Active-LOW trigger (< 1/3 VCC sets output HIGH)' },
        { num: 3, name: 'OUT', type: 'Output', fn: 'Push-pull timer output stage' },
        { num: 4, name: 'RESET', type: 'Input', fn: 'Active-LOW reset (tie to VCC when unused)' },
        { num: 5, name: 'CONT', type: 'Control', fn: '2/3 VCC threshold node (bypass with 10 nF to GND)' },
        { num: 6, name: 'THRES', type: 'Input', fn: 'Resets output LOW when voltage rises > 2/3 VCC' },
        { num: 7, name: 'DISCH', type: 'Open-Collector', fn: 'Discharges timing capacitor when OUT is LOW' },
        { num: 8, name: 'VCC', type: 'Power', fn: 'Positive supply rail (+4.5 V to +16 V)' }
      ]
    },
    {
      id: 'LM741',
      partNumber: 'LM741 / uA741',
      manufacturer: 'Texas Instruments / STMicroelectronics',
      package: '8-Pin PDIP (Top View)',
      category: 'General-Purpose Single Operational Amplifier',
      specs: 'Supply = ±5 V to ±18 V | GBWP = 1 MHz | Slew Rate = 0.5 V/µs | Internally compensated',
      pin1Rule: 'Pin 1 is top-left below notch; Pin 7 is VCC+, Pin 4 is VCC−.',
      datasheetRef: 'TI LM741 Operational Amplifier Datasheet (https://www.ti.com/)',
      pins: [
        { num: 1, name: 'OFFSET NULL', type: 'Trim', fn: 'DC offset nulling potentiometer terminal' },
        { num: 2, name: 'IN−', type: 'Inverting Input', fn: '180° out-of-phase differential input' },
        { num: 3, name: 'IN+', type: 'Non-Inverting Input', fn: 'In-phase differential input' },
        { num: 4, name: 'VCC− (V−)', type: 'Power', fn: 'Negative supply rail' },
        { num: 5, name: 'OFFSET NULL', type: 'Trim', fn: 'Second offset trim terminal' },
        { num: 6, name: 'OUT', type: 'Output', fn: 'Amplifier output' },
        { num: 7, name: 'VCC+ (V+)', type: 'Power', fn: 'Positive supply rail' },
        { num: 8, name: 'NC', type: 'No Connect', fn: 'Not internally connected' }
      ]
    },
    {
      id: 'LM358',
      partNumber: 'LM358',
      manufacturer: 'Texas Instruments / STMicroelectronics / onsemi',
      package: '8-Pin PDIP (Top View)',
      category: 'Dual Low-Power Single-Supply Op-Amp',
      specs: 'Single Supply = 3–32 V (or ±1.5–16 V) | Common-mode includes GND | Two independent op-amps',
      pin1Rule: 'Pin 1 is Op-Amp 1 Output; Pin 4 is GND/V−; Pin 8 is VCC+.',
      datasheetRef: 'TI LM358 Dual Operational Amplifiers Datasheet (https://www.ti.com/)',
      pins: [
        { num: 1, name: '1OUT', type: 'Output', fn: 'Channel 1 Output' },
        { num: 2, name: '1IN−', type: 'Input', fn: 'Channel 1 Inverting Input' },
        { num: 3, name: '1IN+', type: 'Input', fn: 'Channel 1 Non-Inverting Input' },
        { num: 4, name: 'GND / V−', type: 'Ground / Power', fn: 'Ground or negative rail' },
        { num: 5, name: '2IN+', type: 'Input', fn: 'Channel 2 Non-Inverting Input' },
        { num: 6, name: '2IN−', type: 'Input', fn: 'Channel 2 Inverting Input' },
        { num: 7, name: '2OUT', type: 'Output', fn: 'Channel 2 Output' },
        { num: 8, name: 'VCC+', type: 'Power', fn: 'Positive supply (+3 V to +32 V)' }
      ]
    },
    {
      id: '7400',
      partNumber: '7400 / 74LS00 / 74HC00',
      manufacturer: 'Texas Instruments',
      package: '14-Pin PDIP (Top View)',
      category: 'Quadruple 2-Input Positive-NAND Gates',
      specs: 'VCC = 5 V (LS) or 2–6 V (HC) | Y = (A·B)\' | 4 independent NAND gates',
      pin1Rule: 'Standard 14-pin DIP: Pin 7 = GND, Pin 14 = VCC.',
      datasheetRef: 'TI SN74LS00 / SN74HC00 Datasheet (https://www.ti.com/)',
      pins: [
        { num: 1, name: '1A', type: 'Input', fn: 'Gate 1 Input A' }, { num: 2, name: '1B', type: 'Input', fn: 'Gate 1 Input B' },
        { num: 3, name: '1Y', type: 'Output', fn: 'Gate 1 Output' }, { num: 4, name: '2A', type: 'Input', fn: 'Gate 2 Input A' },
        { num: 5, name: '2B', type: 'Input', fn: 'Gate 2 Input B' }, { num: 6, name: '2Y', type: 'Output', fn: 'Gate 2 Output' },
        { num: 7, name: 'GND', type: 'Ground', fn: 'Ground (0 V)' }, { num: 8, name: '3Y', type: 'Output', fn: 'Gate 3 Output' },
        { num: 9, name: '3A', type: 'Input', fn: 'Gate 3 Input A' }, { num: 10, name: '3B', type: 'Input', fn: 'Gate 3 Input B' },
        { num: 11, name: '4Y', type: 'Output', fn: 'Gate 4 Output' }, { num: 12, name: '4A', type: 'Input', fn: 'Gate 4 Input A' },
        { num: 13, name: '4B', type: 'Input', fn: 'Gate 4 Input B' }, { num: 14, name: 'VCC', type: 'Power', fn: 'Supply Voltage (+5 V)' }
      ]
    },
    {
      id: '7402',
      partNumber: '7402 / 74LS02 / 74HC02',
      manufacturer: 'Texas Instruments',
      package: '14-Pin PDIP (Top View)',
      category: 'Quadruple 2-Input Positive-NOR Gates',
      specs: 'VCC = 5 V (LS) | Y = (A+B)\' | CAUTION: Gate pinout is OUTPUT-FIRST (Pin 1 = 1Y), opposite of 7400!',
      pin1Rule: 'Pin 1 is 1Y (Output!), Pin 2=1A, Pin 3=1B; Pin 7=GND, Pin 14=VCC.',
      datasheetRef: 'TI SN74LS02 / SN74HC02 Datasheet (https://www.ti.com/)',
      pins: [
        { num: 1, name: '1Y', type: 'Output', fn: 'Gate 1 Output (differs from 7400!)' }, { num: 2, name: '1A', type: 'Input', fn: 'Gate 1 Input A' },
        { num: 3, name: '1B', type: 'Input', fn: 'Gate 1 Input B' }, { num: 4, name: '2Y', type: 'Output', fn: 'Gate 2 Output' },
        { num: 5, name: '2A', type: 'Input', fn: 'Gate 2 Input A' }, { num: 6, name: '2B', type: 'Input', fn: 'Gate 2 Input B' },
        { num: 7, name: 'GND', type: 'Ground', fn: 'Ground (0 V)' }, { num: 8, name: '3A', type: 'Input', fn: 'Gate 3 Input A' },
        { num: 9, name: '3B', type: 'Input', fn: 'Gate 3 Input B' }, { num: 10, name: '3Y', type: 'Output', fn: 'Gate 3 Output' },
        { num: 11, name: '4A', type: 'Input', fn: 'Gate 4 Input A' }, { num: 12, name: '4B', type: 'Input', fn: 'Gate 4 Input B' },
        { num: 13, name: '4Y', type: 'Output', fn: 'Gate 4 Output' }, { num: 14, name: 'VCC', type: 'Power', fn: 'Supply Voltage (+5 V)' }
      ]
    },
    {
      id: '7404',
      partNumber: '7404 / 74LS04 / 74HC04',
      manufacturer: 'Texas Instruments',
      package: '14-Pin PDIP (Top View)',
      category: 'Hex Inverters (6× NOT Gates)',
      specs: 'VCC = 5 V (LS) or 2–6 V (HC) | Y = A\' | 6 independent inverters',
      pin1Rule: 'Pin 7 = GND, Pin 14 = VCC; alternating Input/Output pairs.',
      datasheetRef: 'TI SN74LS04 / SN74HC04 Datasheet (https://www.ti.com/)',
      pins: [
        { num: 1, name: '1A', type: 'Input', fn: 'Inv 1 In' }, { num: 2, name: '1Y', type: 'Output', fn: 'Inv 1 Out' },
        { num: 3, name: '2A', type: 'Input', fn: 'Inv 2 In' }, { num: 4, name: '2Y', type: 'Output', fn: 'Inv 2 Out' },
        { num: 5, name: '3A', type: 'Input', fn: 'Inv 3 In' }, { num: 6, name: '3Y', type: 'Output', fn: 'Inv 3 Out' },
        { num: 7, name: 'GND', type: 'Ground', fn: 'Ground (0 V)' }, { num: 8, name: '4Y', type: 'Output', fn: 'Inv 4 Out' },
        { num: 9, name: '4A', type: 'Input', fn: 'Inv 4 In' }, { num: 10, name: '5Y', type: 'Output', fn: 'Inv 5 Out' },
        { num: 11, name: '5A', type: 'Input', fn: 'Inv 5 In' }, { num: 12, name: '6Y', type: 'Output', fn: 'Inv 6 Out' },
        { num: 13, name: '6A', type: 'Input', fn: 'Inv 6 In' }, { num: 14, name: 'VCC', type: 'Power', fn: 'Supply (+5 V)' }
      ]
    },
    {
      id: '7408',
      partNumber: '7408 / 74LS08 / 74HC08',
      manufacturer: 'Texas Instruments',
      package: '14-Pin PDIP (Top View)',
      category: 'Quadruple 2-Input Positive-AND Gates',
      specs: 'VCC = 5 V | Y = A · B | 4 independent AND gates',
      pin1Rule: 'Pin 7 = GND, Pin 14 = VCC; same gate pin order as 7400.',
      datasheetRef: 'TI SN74LS08 / SN74HC08 Datasheet (https://www.ti.com/)',
      pins: [
        { num: 1, name: '1A', type: 'Input', fn: 'Gate 1 In A' }, { num: 2, name: '1B', type: 'Input', fn: 'Gate 1 In B' },
        { num: 3, name: '1Y', type: 'Output', fn: 'Gate 1 Out' }, { num: 4, name: '2A', type: 'Input', fn: 'Gate 2 In A' },
        { num: 5, name: '2B', type: 'Input', fn: 'Gate 2 In B' }, { num: 6, name: '2Y', type: 'Output', fn: 'Gate 2 Out' },
        { num: 7, name: 'GND', type: 'Ground', fn: 'Ground (0 V)' }, { num: 8, name: '3Y', type: 'Output', fn: 'Gate 3 Out' },
        { num: 9, name: '3A', type: 'Input', fn: 'Gate 3 In A' }, { num: 10, name: '3B', type: 'Input', fn: 'Gate 3 In B' },
        { num: 11, name: '4Y', type: 'Output', fn: 'Gate 4 Out' }, { num: 12, name: '4A', type: 'Input', fn: 'Gate 4 In A' },
        { num: 13, name: '4B', type: 'Input', fn: 'Gate 4 In B' }, { num: 14, name: 'VCC', type: 'Power', fn: 'Supply (+5 V)' }
      ]
    },
    {
      id: '7432',
      partNumber: '7432 / 74LS32 / 74HC32',
      manufacturer: 'Texas Instruments',
      package: '14-Pin PDIP (Top View)',
      category: 'Quadruple 2-Input Positive-OR Gates',
      specs: 'VCC = 5 V | Y = A + B | 4 independent OR gates',
      pin1Rule: 'Pin 7 = GND, Pin 14 = VCC.',
      datasheetRef: 'TI SN74LS32 / SN74HC32 Datasheet (https://www.ti.com/)',
      pins: [
        { num: 1, name: '1A', type: 'Input', fn: 'Gate 1 In A' }, { num: 2, name: '1B', type: 'Input', fn: 'Gate 1 In B' },
        { num: 3, name: '1Y', type: 'Output', fn: 'Gate 1 Out' }, { num: 4, name: '2A', type: 'Input', fn: 'Gate 2 In A' },
        { num: 5, name: '2B', type: 'Input', fn: 'Gate 2 In B' }, { num: 6, name: '2Y', type: 'Output', fn: 'Gate 2 Out' },
        { num: 7, name: 'GND', type: 'Ground', fn: 'Ground (0 V)' }, { num: 8, name: '3Y', type: 'Output', fn: 'Gate 3 Out' },
        { num: 9, name: '3A', type: 'Input', fn: 'Gate 3 In A' }, { num: 10, name: '3B', type: 'Input', fn: 'Gate 3 In B' },
        { num: 11, name: '4Y', type: 'Output', fn: 'Gate 4 Out' }, { num: 12, name: '4A', type: 'Input', fn: 'Gate 4 In A' },
        { num: 13, name: '4B', type: 'Input', fn: 'Gate 4 In B' }, { num: 14, name: 'VCC', type: 'Power', fn: 'Supply (+5 V)' }
      ]
    },
    {
      id: '7486',
      partNumber: '7486 / 74LS86 / 74HC86',
      manufacturer: 'Texas Instruments',
      package: '14-Pin PDIP (Top View)',
      category: 'Quadruple 2-Input Exclusive-OR (XOR) Gates',
      specs: 'VCC = 5 V | Y = A ⊕ B | 4 independent XOR gates',
      pin1Rule: 'Pin 7 = GND, Pin 14 = VCC.',
      datasheetRef: 'TI SN74LS86 / SN74HC86 Datasheet (https://www.ti.com/)',
      pins: [
        { num: 1, name: '1A', type: 'Input', fn: 'Gate 1 In A' }, { num: 2, name: '1B', type: 'Input', fn: 'Gate 1 In B' },
        { num: 3, name: '1Y', type: 'Output', fn: 'Gate 1 Out' }, { num: 4, name: '2A', type: 'Input', fn: 'Gate 2 In A' },
        { num: 5, name: '2B', type: 'Input', fn: 'Gate 2 In B' }, { num: 6, name: '2Y', type: 'Output', fn: 'Gate 2 Out' },
        { num: 7, name: 'GND', type: 'Ground', fn: 'Ground (0 V)' }, { num: 8, name: '3Y', type: 'Output', fn: 'Gate 3 Out' },
        { num: 9, name: '3A', type: 'Input', fn: 'Gate 3 In A' }, { num: 10, name: '3B', type: 'Input', fn: 'Gate 3 In B' },
        { num: 11, name: '4Y', type: 'Output', fn: 'Gate 4 Out' }, { num: 12, name: '4A', type: 'Input', fn: 'Gate 4 In A' },
        { num: 13, name: '4B', type: 'Input', fn: 'Gate 4 In B' }, { num: 14, name: 'VCC', type: 'Power', fn: 'Supply (+5 V)' }
      ]
    },
    {
      id: '7474',
      partNumber: '7474 / 74LS74A / 74HC74',
      manufacturer: 'Texas Instruments',
      package: '14-Pin PDIP (Top View)',
      category: 'Dual Positive-Edge-Triggered D Flip-Flop with Preset & Clear',
      specs: 'VCC = 5 V | Active-LOW asynchronous PRE\' & CLR\' | Rising-edge CLK',
      pin1Rule: 'Pin 7 = GND, Pin 14 = VCC; symmetric dual flip-flops on left (1–6) and right (8–13).',
      datasheetRef: 'TI SN74LS74A / SN74HC74 Datasheet (https://www.ti.com/)',
      pins: [
        { num: 1, name: "1CLR'", type: 'Async Input', fn: 'FF1 Active-LOW Clear' }, { num: 2, name: '1D', type: 'Input', fn: 'FF1 Data Input' },
        { num: 3, name: '1CLK', type: 'Clock', fn: 'FF1 Rising-Edge Clock' }, { num: 4, name: "1PRE'", type: 'Async Input', fn: 'FF1 Active-LOW Preset' },
        { num: 5, name: '1Q', type: 'Output', fn: 'FF1 True Output' }, { num: 6, name: "1Q'", type: 'Output', fn: 'FF1 Complement Output' },
        { num: 7, name: 'GND', type: 'Ground', fn: 'Ground (0 V)' }, { num: 8, name: "2Q'", type: 'Output', fn: 'FF2 Complement Output' },
        { num: 9, name: '2Q', type: 'Output', fn: 'FF2 True Output' }, { num: 10, name: "2PRE'", type: 'Async Input', fn: 'FF2 Active-LOW Preset' },
        { num: 11, name: '2CLK', type: 'Clock', fn: 'FF2 Rising-Edge Clock' }, { num: 12, name: '2D', type: 'Input', fn: 'FF2 Data Input' },
        { num: 13, name: "2CLR'", type: 'Async Input', fn: 'FF2 Active-LOW Clear' }, { num: 14, name: 'VCC', type: 'Power', fn: 'Supply (+5 V)' }
      ]
    },
    {
      id: '7476',
      partNumber: '7476 / 74LS76A',
      manufacturer: 'Texas Instruments',
      package: '16-Pin PDIP (Top View)',
      category: 'Dual J-K Flip-Flop with Preset and Clear',
      specs: 'VCC = 5 V | CAUTION: Non-standard power pins! Pin 5 = VCC, Pin 13 = GND!',
      pin1Rule: '16-pin DIP with NON-CORNER power pins: Pin 5 = VCC, Pin 13 = GND! Verify before powering!',
      datasheetRef: 'TI SN74LS76A Datasheet (https://www.ti.com/)',
      pins: [
        { num: 1, name: '1CLK', type: 'Clock', fn: 'FF1 Clock (falling-edge on LS76A)' }, { num: 2, name: "1PRE'", type: 'Async Input', fn: 'FF1 Active-LOW Preset' },
        { num: 3, name: "1CLR'", type: 'Async Input', fn: 'FF1 Active-LOW Clear' }, { num: 4, name: '1J', type: 'Input', fn: 'FF1 J Input' },
        { num: 5, name: 'VCC', type: 'Power', fn: 'Supply (+5 V) — NOT Pin 16!' }, { num: 6, name: '2CLK', type: 'Clock', fn: 'FF2 Clock' },
        { num: 7, name: "2PRE'", type: 'Async Input', fn: 'FF2 Active-LOW Preset' }, { num: 8, name: "2CLR'", type: 'Async Input', fn: 'FF2 Active-LOW Clear' },
        { num: 9, name: '2J', type: 'Input', fn: 'FF2 J Input' }, { num: 10, name: "2Q'", type: 'Output', fn: 'FF2 Complement Output' },
        { num: 11, name: '2Q', type: 'Output', fn: 'FF2 True Output' }, { num: 12, name: '2K', type: 'Input', fn: 'FF2 K Input' },
        { num: 13, name: 'GND', type: 'Ground', fn: 'Ground (0 V) — NOT Pin 8!' }, { num: 14, name: "1Q'", type: 'Output', fn: 'FF1 Complement Output' },
        { num: 15, name: '1Q', type: 'Output', fn: 'FF1 True Output' }, { num: 16, name: '1K', type: 'Input', fn: 'FF1 K Input' }
      ]
    }
  ]
};
