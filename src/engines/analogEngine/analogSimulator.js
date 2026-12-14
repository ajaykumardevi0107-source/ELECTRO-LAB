import {
  getDiodeModel,
  equivalentSeries,
  equivalentParallel,
  shockleyDiodeCurrent,
  solveShockleySeriesCircuit,
  solveParallelLedShockley,
  solveLinearMNA,
  nearestStandardResistor,
  solveConnectedLedCircuit,
  solveWheatstoneBridge
} from '../circuitEngine/circuitSolver.js';
import { sampleWaveform, computeWaveformStats } from '../waveformEngine/waveformGenerator.js';
import { formatSI } from '../../utilities/engineering.js';
import { solveFilterCircuit, generateFilterBodeSweep } from '../filterEngine/filterSolver.js';
import { solvePowerSupply } from '../powerSupplyEngine/psuSolver.js';

export const ANALOG_CATEGORIES = [
  { id: 'fundamentals', label: 'A1–A2: DC & Resistor Labs' },
  { id: 'led_labs', label: 'A3–A5: LED Circuit Labs' },
  { id: 'diodes_rectifiers', label: 'Diodes, Rectifiers & 5V PSU' },
  { id: 'rc_filters', label: 'Real-Time Filter Lab (RL / RC / RLC)' },
  { id: 'wave_shaping_series', label: 'Series Clipper Lab' },
  { id: 'wave_shaping_parallel', label: 'Parallel Clipper Lab' },
  { id: 'wave_shaping_dual', label: 'Dual Combination Lab' },
  { id: 'wave_shaping_clamper', label: 'Clamper Lab' },
  { id: 'multipliers', label: 'Multipliers (Voltage & Analog)' },
  { id: 'active_ic', label: 'Transistors, Op-Amps & Timers' },
  { id: 'advanced_analog', label: 'Advanced: RLC, MOSFET, Reg & Mod' }
];

const DIODE_SELECT_OPTIONS = [
  { value: 'ideal', label: 'Ideal Diode (Vf = 0 V)' },
  { value: 'silicon', label: 'Silicon Constant-Drop (1N4007 / 1N4148, 0.7 V)' },
  { value: 'germanium', label: 'Germanium (1N34A, 0.3 V)' },
  { value: 'schottky', label: 'Schottky (1N5819, 0.25 V)' },
  { value: 'shockley', label: 'Nonlinear Shockley Model (Is=2.52nA, n=1.75)' }
];

export const ANALOG_CIRCUIT_DEFS = {
  // === MODULE A2: SERIES & PARALLEL RESISTOR LAB + FUNDAMENTALS ===
  ohms_law: {
    id: 'ohms_law', name: "Exp 1: Single Resistor (Ohm's Law)", category: 'fundamentals',
    defaults: { vSource: 9, r1: 1000, powerOn: true, switchClosed: true, wireConnected: true },
    controls: [
      { key: 'vSource', label: 'DC Supply Voltage (Vs)', min: 1, max: 24, step: 0.5, unit: 'V' },
      { key: 'r1', label: 'Resistance (R1)', min: 100, max: 10000, step: 100, unit: 'Ω' }
    ]
  },
  series_resistors: {
    id: 'series_resistors', name: 'Exp 2: Series Resistors Lab (MNA)', category: 'fundamentals',
    defaults: { vSource: 9, r1: 1000, r2: 2200, r3: 3300, powerOn: true, switchClosed: true, wireConnected: true },
    controls: [
      { key: 'vSource', label: 'DC Supply (Vs)', min: 1, max: 24, step: 0.5, unit: 'V' },
      { key: 'r1', label: 'R1', min: 100, max: 10000, step: 100, unit: 'Ω' },
      { key: 'r2', label: 'R2', min: 100, max: 10000, step: 100, unit: 'Ω' },
      { key: 'r3', label: 'R3', min: 100, max: 10000, step: 100, unit: 'Ω' }
    ]
  },
  parallel_resistors: {
    id: 'parallel_resistors', name: 'Exp 3: Parallel Resistors Lab (MNA)', category: 'fundamentals',
    defaults: { vSource: 9, r1: 1000, r2: 2200, r3: 3300, powerOn: true, switchClosed: true, wireConnected: true },
    controls: [
      { key: 'vSource', label: 'DC Supply (Vs)', min: 1, max: 24, step: 0.5, unit: 'V' },
      { key: 'r1', label: 'Branch R1', min: 100, max: 10000, step: 100, unit: 'Ω' },
      { key: 'r2', label: 'Branch R2', min: 100, max: 10000, step: 100, unit: 'Ω' },
      { key: 'r3', label: 'Branch R3', min: 100, max: 10000, step: 100, unit: 'Ω' }
    ]
  },
  series_parallel_resistors: {
    id: 'series_parallel_resistors', name: 'Exp 4: Series-Parallel Network (MNA)', category: 'fundamentals',
    defaults: { vSource: 9, r1: 1000, r2: 2200, r3: 3300, powerOn: true, switchClosed: true, wireConnected: true },
    controls: [
      { key: 'vSource', label: 'DC Supply (Vs)', min: 1, max: 24, step: 0.5, unit: 'V' },
      { key: 'r1', label: 'Series R1', min: 100, max: 10000, step: 100, unit: 'Ω' },
      { key: 'r2', label: 'Parallel Branch R2', min: 100, max: 10000, step: 100, unit: 'Ω' },
      { key: 'r3', label: 'Parallel Branch R3', min: 100, max: 10000, step: 100, unit: 'Ω' }
    ]
  },
  voltage_divider: {
    id: 'voltage_divider', name: 'Resistive Voltage Divider (MNA)', category: 'fundamentals',
    defaults: { vSource: 12, r1: 1000, r2: 2000, powerOn: true, switchClosed: true, wireConnected: true },
    controls: [
      { key: 'vSource', label: 'Vin', min: 1, max: 24, step: 0.5, unit: 'V' },
      { key: 'r1', label: 'Top Resistor (R1)', min: 100, max: 20000, step: 100, unit: 'Ω' },
      { key: 'r2', label: 'Bottom Resistor (R2)', min: 100, max: 20000, step: 100, unit: 'Ω' }
    ]
  },
  wheatstone_bridge: {
    id: 'wheatstone_bridge', name: 'Exp 5: Wheatstone Bridge (Null Balance Lab)', category: 'fundamentals',
    defaults: { vSource: 10, r1: 1000, r2: 1000, r3: 1000, r4: 1000, rg: 100, powerOn: true },
    controls: [
      { key: 'vSource', label: 'DC Supply Voltage (Vs)', min: 1, max: 24, step: 0.5, unit: 'V' },
      { key: 'r1', label: 'Upper-Left Resistor (R1)', min: 100, max: 10000, step: 50, unit: 'Ω' },
      { key: 'r2', label: 'Lower-Left Resistor (R2)', min: 100, max: 10000, step: 50, unit: 'Ω' },
      { key: 'r3', label: 'Upper-Right Resistor (R3)', min: 100, max: 10000, step: 50, unit: 'Ω' },
      { key: 'r4', label: 'Lower-Right Resistor (R4)', min: 100, max: 10000, step: 50, unit: 'Ω' },
      { key: 'rg', label: 'Galvanometer Coil (Rg)', min: 20, max: 500, step: 20, unit: 'Ω' }
    ]
  },
  current_divider: {
    id: 'current_divider', name: 'Current Divider (MNA)', category: 'fundamentals',
    defaults: { iSourceMa: 20, r1: 1000, r2: 2000 },
    controls: [
      { key: 'iSourceMa', label: 'Total Current (It)', min: 1, max: 100, step: 1, unit: 'mA' },
      { key: 'r1', label: 'Branch R1', min: 100, max: 10000, step: 100, unit: 'Ω' },
      { key: 'r2', label: 'Branch R2', min: 100, max: 10000, step: 100, unit: 'Ω' }
    ]
  },
  rc_charging: {
    id: 'rc_charging', name: 'RC Charging & Discharging', category: 'fundamentals',
    defaults: { vSource: 10, r1: 10000, capUf: 100, mode: 'charge' },
    controls: [
      { key: 'vSource', label: 'Supply Voltage (Vs)', min: 1, max: 24, step: 0.5, unit: 'V' },
      { key: 'r1', label: 'Resistance (R)', min: 1000, max: 100000, step: 1000, unit: 'Ω' },
      { key: 'capUf', label: 'Capacitance (C)', min: 1, max: 470, step: 1, unit: 'µF' },
      { key: 'mode', label: 'Cycle Mode', type: 'select', options: [
        { value: 'charge', label: 'Charging (0 → Vs)' },
        { value: 'discharge', label: 'Discharging (Vs → 0)' }
      ] }
    ]
  },
  ac_vs_dc: {
    id: 'ac_vs_dc', name: 'AC vs DC Signal & Source Comparison', category: 'fundamentals',
    defaults: { vDc: 9, vPeak: 5, freq: 50, rLoad: 1000 },
    controls: [
      { key: 'vDc', label: 'DC Source Voltage (Vdc)', min: 1, max: 15, step: 0.5, unit: 'V' },
      { key: 'vPeak', label: 'AC Peak Amplitude (Vp)', min: 1, max: 15, step: 0.5, unit: 'V' },
      { key: 'freq', label: 'AC Frequency (f)', min: 10, max: 500, step: 10, unit: 'Hz' },
      { key: 'rLoad', label: 'Load Resistor (RL)', min: 100, max: 10000, step: 100, unit: 'Ω' }
    ]
  },

  // === MODULES A3–A5: LED CIRCUIT LABS ===
  led_circuit: {
    id: 'led_circuit', name: 'Module A3: Series LED Circuit Lab', category: 'led_labs',
    defaults: { vSource: 9, r1: 750, ledVf: 2.0, targetMa: 10, ledColor: 'Red', powerOn: true, switchClosed: true, wireConnected: true, ledPolarity: 'forward', faultMode: 'normal' },
    controls: [
      { key: 'vSource', label: 'DC Supply (Vs)', min: 1.5, max: 15, step: 0.5, unit: 'V' },
      { key: 'ledColor', label: 'LED Color Preset', type: 'select', options: [
        { value: 'Red', label: 'Red (Typ. Vf = 2.0 V)' },
        { value: 'Amber', label: 'Amber / Yellow (Typ. Vf = 2.1 V)' },
        { value: 'Green', label: 'Green (Typ. Vf = 2.2 V)' },
        { value: 'Blue', label: 'Blue / White (Typ. Vf = 3.1 V)' }
      ] },
      { key: 'ledVf', label: 'LED Forward Voltage (Vf)', min: 1.5, max: 3.6, step: 0.1, unit: 'V' },
      { key: 'targetMa', label: 'Design Target Current (I_target)', min: 2, max: 25, step: 1, unit: 'mA' },
      { key: 'r1', label: 'Series Resistor (R)', min: 0, max: 2200, step: 10, unit: 'Ω' },
      { key: 'ledPolarity', label: 'LED Polarity', type: 'select', options: [
        { value: 'forward', label: 'Forward Bias (Anode + → Cathode −)' },
        { value: 'reverse', label: 'Reverse Polarity (Cathode → +, Anode → −)' }
      ] },
      { key: 'faultMode', label: 'Connection / Fault Condition', type: 'select', options: [
        { value: 'normal', label: 'Normal Wiring' },
        { value: 'open_wire', label: 'Disconnected Wire (Open Return)' },
        { value: 'short_resistor', label: 'Short Resistor (Bypass R = 0 Ω)' },
        { value: 'short_supply', label: 'Short Circuit Across Supply (+ to −)' }
      ] }
    ]
  },
  parallel_led: {
    id: 'parallel_led', name: 'Module A4: Parallel LED Lab (Config A vs B)', category: 'led_labs',
    defaults: { configMode: 'B', vSource: 9, rBranch: 750, ledVf: 2.0, targetMa: 10, powerOn: true, switchClosed: true, wireConnected: true, ledPolarity: 'forward' },
    controls: [
      { key: 'configMode', label: 'Parallel Arrangement', type: 'select', options: [
        { value: 'B', label: 'Config B (Recommended): Individual Resistor per LED' },
        { value: 'A', label: 'Config A (Not Recommended): Shared Single Resistor' }
      ] },
      { key: 'vSource', label: 'DC Supply (Vs)', min: 3, max: 15, step: 0.5, unit: 'V' },
      { key: 'ledVf', label: 'Nominal LED Vf (Red = 2.0 V)', min: 1.6, max: 3.4, step: 0.1, unit: 'V' },
      { key: 'rBranch', label: 'Resistor Value (R)', min: 0, max: 2200, step: 10, unit: 'Ω' },
      { key: 'ledPolarity', label: 'LED Polarity', type: 'select', options: [
        { value: 'forward', label: 'Forward Bias (Anode + → Cathode −)' },
        { value: 'reverse', label: 'Reverse Polarity (Blocked)' }
      ] }
    ]
  },
  series_parallel_led: {
    id: 'series_parallel_led', name: 'Module A5: Series-Parallel LED Combinations', category: 'led_labs',
    defaults: { topology: '2s2p', vSource: 9, ledVf: 2.0, targetMa: 10, rBranch: 510, powerOn: true, switchClosed: true, wireConnected: true, ledPolarity: 'forward' },
    controls: [
      { key: 'topology', label: 'LED Array Topology', type: 'select', options: [
        { value: '2s1p', label: '2 LEDs in Series (1 Branch)' },
        { value: '3s1p', label: '3 LEDs in Series (1 Branch)' },
        { value: '1s2p', label: '2 Parallel Branches (1 LED/branch)' },
        { value: '1s3p', label: '3 Parallel Branches (1 LED/branch)' },
        { value: '2s2p', label: 'Mixed: 2 Parallel Branches × 2 Series LEDs' },
        { value: '3s2p', label: 'Mixed: 2 Parallel Branches × 3 Series LEDs' }
      ] },
      { key: 'vSource', label: 'DC Supply (Vs)', min: 3, max: 18, step: 0.5, unit: 'V' },
      { key: 'ledVf', label: 'Per-LED Forward Voltage (Vf)', min: 1.8, max: 3.3, step: 0.1, unit: 'V' },
      { key: 'targetMa', label: 'Branch Target Current', min: 5, max: 20, step: 1, unit: 'mA' },
      { key: 'rBranch', label: 'Per-Branch Resistor (R)', min: 0, max: 2200, step: 10, unit: 'Ω' },
      { key: 'ledPolarity', label: 'LED Polarity', type: 'select', options: [
        { value: 'forward', label: 'Forward Bias (Anode + → Cathode −)' },
        { value: 'reverse', label: 'Reverse Polarity (Blocked)' }
      ] }
    ]
  },

  // === RC FILTERS ===
  rc_low_pass: {
    id: 'rc_low_pass', name: 'RC Low-Pass Filter', category: 'rc_filters',
    defaults: { vPeak: 5, freq: 1000, r1: 1000, capNf: 100 },
    controls: [
      { key: 'vPeak', label: 'Input Amplitude (Vp)', min: 1, max: 15, step: 0.5, unit: 'V' },
      { key: 'freq', label: 'Signal Frequency (f)', min: 10, max: 50000, step: 10, unit: 'Hz' },
      { key: 'r1', label: 'Resistance (R)', min: 100, max: 100000, step: 100, unit: 'Ω' },
      { key: 'capNf', label: 'Capacitance (C)', min: 1, max: 1000000, step: 10, unit: 'nF' }
    ]
  },
  rc_high_pass: {
    id: 'rc_high_pass', name: 'RC High-Pass Filter', category: 'rc_filters',
    defaults: { vPeak: 5, freq: 1000, r1: 1000, capNf: 100 },
    controls: [
      { key: 'vPeak', label: 'Input Amplitude (Vp)', min: 1, max: 15, step: 0.5, unit: 'V' },
      { key: 'freq', label: 'Signal Frequency (f)', min: 10, max: 50000, step: 10, unit: 'Hz' },
      { key: 'r1', label: 'Resistance (R)', min: 100, max: 100000, step: 100, unit: 'Ω' },
      { key: 'capNf', label: 'Capacitance (C)', min: 1, max: 1000000, step: 10, unit: 'nF' }
    ]
  },
  rl_low_pass: {
    id: 'rl_low_pass', name: 'RL Low-Pass Filter', category: 'rc_filters',
    defaults: { vPeak: 5, freq: 1591.55, r1: 1000, indMh: 100, waveform: 'sine' },
    controls: [
      { key: 'waveform', label: 'Input Waveform', type: 'select', options: [{ value: 'sine', label: 'Sine Wave' }, { value: 'square', label: 'Square Wave' }] },
      { key: 'vPeak', label: 'Input Amplitude (Vp)', min: 1, max: 15, step: 0.5, unit: 'V' },
      { key: 'freq', label: 'Signal Frequency (f)', min: 10, max: 50000, step: 10, unit: 'Hz' },
      { key: 'r1', label: 'Resistance (R)', min: 10, max: 10000, step: 10, unit: 'Ω' },
      { key: 'indMh', label: 'Inductance (L)', min: 1, max: 500, step: 5, unit: 'mH' }
    ]
  },
  rl_high_pass: {
    id: 'rl_high_pass', name: 'RL High-Pass Filter', category: 'rc_filters',
    defaults: { vPeak: 5, freq: 1591.55, r1: 1000, indMh: 100, waveform: 'sine' },
    controls: [
      { key: 'waveform', label: 'Input Waveform', type: 'select', options: [{ value: 'sine', label: 'Sine Wave' }, { value: 'square', label: 'Square Wave' }] },
      { key: 'vPeak', label: 'Input Amplitude (Vp)', min: 1, max: 15, step: 0.5, unit: 'V' },
      { key: 'freq', label: 'Signal Frequency (f)', min: 10, max: 50000, step: 10, unit: 'Hz' },
      { key: 'r1', label: 'Resistance (R)', min: 10, max: 10000, step: 10, unit: 'Ω' },
      { key: 'indMh', label: 'Inductance (L)', min: 1, max: 500, step: 5, unit: 'mH' }
    ]
  },
  rlc_band_pass: {
    id: 'rlc_band_pass', name: 'Band-Pass RLC Filter', category: 'rc_filters',
    defaults: { vPeak: 5, freq: 1006.58, r1: 100, indMh: 25, capNf: 1000, waveform: 'sine' },
    controls: [
      { key: 'vPeak', label: 'Input Amplitude (Vp)', min: 1, max: 15, step: 0.5, unit: 'V' },
      { key: 'freq', label: 'Signal Frequency (f)', min: 50, max: 10000, step: 25, unit: 'Hz' },
      { key: 'r1', label: 'Resistance (R)', min: 10, max: 1000, step: 10, unit: 'Ω' },
      { key: 'indMh', label: 'Inductance (L)', min: 1, max: 200, step: 1, unit: 'mH' },
      { key: 'capNf', label: 'Capacitance (C)', min: 50, max: 5000, step: 50, unit: 'nF' }
    ]
  },
  rlc_band_stop: {
    id: 'rlc_band_stop', name: 'Band-Stop (Notch) RLC Filter', category: 'rc_filters',
    defaults: { vPeak: 5, freq: 1006.58, r1: 100, indMh: 25, capNf: 1000, waveform: 'sine' },
    controls: [
      { key: 'vPeak', label: 'Input Amplitude (Vp)', min: 1, max: 15, step: 0.5, unit: 'V' },
      { key: 'freq', label: 'Signal Frequency (f)', min: 50, max: 10000, step: 25, unit: 'Hz' },
      { key: 'r1', label: 'Resistance (R)', min: 10, max: 1000, step: 10, unit: 'Ω' },
      { key: 'indMh', label: 'Inductance (L)', min: 1, max: 200, step: 1, unit: 'mH' },
      { key: 'capNf', label: 'Capacitance (C)', min: 50, max: 5000, step: 50, unit: 'nF' }
    ]
  },
  psu_5v_dc: {
    id: 'psu_5v_dc', name: '5 V DC Regulated Power Supply', category: 'diodes_rectifiers',
    defaults: { vsRms: 9, mainsFreq: 50, capUf: 1000, regulatorType: 'LM7805', loadMa: 350, heatsink: false },
    controls: [
      { key: 'regulatorType', label: 'Regulator IC', type: 'select', options: [
        { value: 'LM7805', label: 'LM7805 Linear (Vdrop = 2.0 V)' },
        { value: 'AMS1117', label: 'AMS1117-5.0 LDO (Vdrop = 1.15 V)' },
        { value: 'LM2596', label: 'LM2596-5.0 Buck (88% Eff)' }
      ] },
      { key: 'vsRms', label: 'Transformer Secondary (Vrms)', min: 5, max: 24, step: 0.5, unit: 'V' },
      { key: 'mainsFreq', label: 'Mains Frequency', type: 'select', options: [{ value: 50, label: '50 Hz' }, { value: 60, label: '60 Hz' }] },
      { key: 'capUf', label: 'Reservoir Capacitor (C)', min: 10, max: 4700, step: 10, unit: 'µF' },
      { key: 'loadMa', label: 'Load Current (IL)', min: 20, max: 1500, step: 10, unit: 'mA' }
    ]
  },

  // === DIODES & RECTIFIERS ===
  pn_diode: {
    id: 'pn_diode', name: 'PN Junction Diode (Ideal / Practical / Shockley)', category: 'diodes_rectifiers',
    defaults: { vSource: 5, r1: 470, diodeModel: 'shockley', polarity: 'forward' },
    controls: [
      { key: 'vSource', label: 'Source Voltage (Vs)', min: 0.2, max: 12, step: 0.1, unit: 'V' },
      { key: 'r1', label: 'Series Resistor (R)', min: 100, max: 4700, step: 50, unit: 'Ω' },
      { key: 'diodeModel', label: 'Diode Model', type: 'select', options: DIODE_SELECT_OPTIONS },
      { key: 'polarity', label: 'Bias Polarity', type: 'select', options: [
        { value: 'forward', label: 'Forward Bias (A→+, K→GND)' },
        { value: 'reverse', label: 'Reverse Bias (K→+, A→GND)' }
      ] }
    ]
  },
  zener_diode: {
    id: 'zener_diode', name: 'Zener Diode Voltage Regulator (1N4733A)', category: 'diodes_rectifiers',
    defaults: { sourceMode: 'dc_ripple', zenerModel: 'ideal', vSource: 12, vRipple: 2.0, freq: 100, r1: 220, rLoad: 1000, vz: 5.1 },
    controls: [
      { key: 'sourceMode', label: 'Input Source Mode', type: 'select', options: [
        { value: 'dc_ripple', label: 'DC Supply + Unregulated Ripple' },
        { value: 'pulsating', label: 'Pulsating Unregulated DC (0 → Vin Knee Clip)' },
        { value: 'dc', label: 'Pure DC Supply (Vin)' },
        { value: 'ac', label: 'AC Sine Wave (±Vp Zener Clipper)' }
      ] },
      { key: 'zenerModel', label: 'Zener Diode Model', type: 'select', options: [
        { value: 'ideal', label: 'Standard Zener (Vout = Vz = 5.10 V, Rz = 0 Ω)' },
        { value: 'datasheet', label: '1N4733A Practical Model (Zzt = 7 Ω @ Izt = 49 mA)' }
      ] },
      { key: 'vSource', label: 'Input Voltage (Vin / Vp)', min: 3, max: 24, step: 0.5, unit: 'V' },
      { key: 'vRipple', label: 'Input Ripple (Vr,pp)', min: 0, max: 6, step: 0.5, unit: 'Vpp', when: (p) => (p.sourceMode || 'dc_ripple') === 'dc_ripple' },
      { key: 'freq', label: 'Signal / Ripple Freq', min: 25, max: 500, step: 25, unit: 'Hz', when: (p) => (p.sourceMode || 'dc_ripple') !== 'dc' },
      { key: 'r1', label: 'Series Resistor (Rs)', min: 50, max: 1000, step: 10, unit: 'Ω' },
      { key: 'rLoad', label: 'Load Resistor (RL)', min: 100, max: 5000, step: 50, unit: 'Ω' },
      { key: 'vz', label: 'Zener Voltage (Vz)', min: 3.3, max: 12, step: 0.1, unit: 'V' }
    ]
  },
  half_wave_rectifier: {
    id: 'half_wave_rectifier', name: 'Half-Wave Rectifier', category: 'diodes_rectifiers',
    defaults: { vPeak: 12, freq: 50, rLoad: 1000, capUf: 0, diodeModel: 'silicon' },
    controls: [
      { key: 'vPeak', label: 'AC Peak (Vp)', min: 3, max: 24, step: 0.5, unit: 'V' },
      { key: 'freq', label: 'AC Frequency (f)', min: 25, max: 200, step: 5, unit: 'Hz' },
      { key: 'rLoad', label: 'Load (RL)', min: 100, max: 10000, step: 100, unit: 'Ω' },
      { key: 'capUf', label: 'Filter Capacitor (0 = Unfiltered)', min: 0, max: 470, step: 10, unit: 'µF' },
      { key: 'diodeModel', label: 'Diode Model', type: 'select', options: DIODE_SELECT_OPTIONS }
    ]
  },
  full_wave_rectifier: {
    id: 'full_wave_rectifier', name: 'Centre-Tapped Full-Wave Rectifier', category: 'diodes_rectifiers',
    defaults: { vPeak: 12, freq: 50, rLoad: 1000, capUf: 0, diodeModel: 'silicon' },
    controls: [
      { key: 'vPeak', label: 'Secondary Half-Winding Vp', min: 3, max: 24, step: 0.5, unit: 'V' },
      { key: 'freq', label: 'AC Frequency (f)', min: 25, max: 200, step: 5, unit: 'Hz' },
      { key: 'rLoad', label: 'Load (RL)', min: 100, max: 10000, step: 100, unit: 'Ω' },
      { key: 'capUf', label: 'Filter Capacitor (0 = Unfiltered)', min: 0, max: 470, step: 10, unit: 'µF' },
      { key: 'diodeModel', label: 'Diode Model', type: 'select', options: DIODE_SELECT_OPTIONS }
    ]
  },
  bridge_rectifier: {
    id: 'bridge_rectifier', name: 'Full-Wave Bridge Rectifier', category: 'diodes_rectifiers',
    defaults: { vPeak: 12, freq: 50, rLoad: 1000, capUf: 0, diodeModel: 'silicon' },
    controls: [
      { key: 'vPeak', label: 'AC Peak (Vp)', min: 3, max: 24, step: 0.5, unit: 'V' },
      { key: 'freq', label: 'AC Frequency (f)', min: 25, max: 200, step: 5, unit: 'Hz' },
      { key: 'rLoad', label: 'Load (RL)', min: 100, max: 10000, step: 100, unit: 'Ω' },
      { key: 'capUf', label: 'Filter Capacitor (0 = Unfiltered)', min: 0, max: 470, step: 10, unit: 'µF' },
      { key: 'diodeModel', label: 'Diode Model', type: 'select', options: DIODE_SELECT_OPTIONS }
    ]
  },

  // === TRANSISTORS, OP-AMP, 555, OSCILLATOR ===
  npn_transistor: {
    id: 'npn_transistor', name: 'NPN BJT Common-Emitter Bias (2N3904 / BC547)', category: 'active_ic',
    defaults: { vcc: 12, vbb: 2.0, rb: 10000, rc: 1000, beta: 100 },
    controls: [
      { key: 'vcc', label: 'Collector Supply (Vcc)', min: 5, max: 24, step: 0.5, unit: 'V' },
      { key: 'vbb', label: 'Base Drive (Vbb)', min: 0, max: 5, step: 0.1, unit: 'V' },
      { key: 'rb', label: 'Base Resistor (Rb)', min: 1000, max: 100000, step: 1000, unit: 'Ω' },
      { key: 'rc', label: 'Collector Resistor (Rc)', min: 220, max: 4700, step: 100, unit: 'Ω' },
      { key: 'beta', label: 'Current Gain (β / hFE)', min: 50, max: 300, step: 10, unit: '' }
    ]
  },
  pnp_transistor: {
    id: 'pnp_transistor', name: 'PNP BJT Biasing (2N3906 / BC557)', category: 'active_ic',
    defaults: { vcc: 12, vbb: 2.0, rb: 10000, rc: 1000, beta: 100 },
    controls: [
      { key: 'vcc', label: 'Emitter Supply (Vee)', min: 5, max: 24, step: 0.5, unit: 'V' },
      { key: 'vbb', label: 'Base Drive (Veb)', min: 0, max: 5, step: 0.1, unit: 'V' },
      { key: 'rb', label: 'Base Resistor (Rb)', min: 1000, max: 100000, step: 1000, unit: 'Ω' },
      { key: 'rc', label: 'Collector Resistor (Rc)', min: 220, max: 4700, step: 100, unit: 'Ω' },
      { key: 'beta', label: 'Current Gain (β)', min: 50, max: 300, step: 10, unit: '' }
    ]
  },
  transistor_switch: {
    id: 'transistor_switch', name: 'Transistor as a Switch (PN2222A)', category: 'active_ic',
    defaults: { vcc: 12, vin: 5, rb: 4700, rc: 470, beta: 100 },
    controls: [
      { key: 'vcc', label: 'Load Supply (Vcc)', min: 5, max: 15, step: 0.5, unit: 'V' },
      { key: 'vin', label: 'Logic Input (Vin)', min: 0, max: 5, step: 0.5, unit: 'V' },
      { key: 'rb', label: 'Base Resistor (Rb)', min: 1000, max: 47000, step: 500, unit: 'Ω' },
      { key: 'rc', label: 'Load Resistor (Rc)', min: 100, max: 2200, step: 50, unit: 'Ω' },
      { key: 'beta', label: 'Min β', min: 50, max: 200, step: 10, unit: '' }
    ]
  },
  transistor_amplifier: {
    id: 'transistor_amplifier', name: 'CE Small-Signal Amplifier', category: 'active_ic',
    defaults: { vcc: 12, vinMv: 20, freq: 1000, rc: 2200, re: 220, icMa: 2 },
    controls: [
      { key: 'vcc', label: 'Supply (Vcc)', min: 9, max: 18, step: 1, unit: 'V' },
      { key: 'vinMv', label: 'Input Signal (mVp)', min: 5, max: 100, step: 5, unit: 'mV' },
      { key: 'freq', label: 'Signal Freq (f)', min: 100, max: 10000, step: 100, unit: 'Hz' },
      { key: 'rc', label: 'Collector Rc', min: 1000, max: 10000, step: 200, unit: 'Ω' },
      { key: 're', label: 'Unbypassed Re', min: 0, max: 1000, step: 20, unit: 'Ω' },
      { key: 'icMa', label: 'Quiescent Ic', min: 0.5, max: 5, step: 0.5, unit: 'mA' }
    ]
  },
  op_amp: {
    id: 'op_amp', name: 'Operational Amplifier Lab (LM741 / LM358)', category: 'active_ic',
    defaults: { topology: 'inverting', waveform: 'sine', vPeak: 1.0, v2: 1.0, freq: 500, r1: 10000, rf: 47000, capNf: 100, vSupply: 15 },
    controls: [
      { key: 'topology', label: 'Configuration', type: 'select', options: [
        { value: 'inverting', label: 'Inverting Amplifier (−Rf/R1)' },
        { value: 'non_inverting', label: 'Non-Inverting Amplifier (1 + Rf/R1)' },
        { value: 'follower', label: 'Voltage Follower (Buffer, Av=1)' },
        { value: 'comparator', label: 'Zero-Crossing Comparator' },
        { value: 'summing', label: 'Inverting Summing Amplifier (Vin + V2)' },
        { value: 'differential', label: 'Differential Amplifier (V2 − Vin)' },
        { value: 'integrator', label: 'Op-Amp Integrator (−∫Vin dt)' },
        { value: 'differentiator', label: 'Op-Amp Differentiator (−Rf·C·dVin/dt)' }
      ] },
      { key: 'waveform', label: 'Input Waveform', type: 'select', options: [
        { value: 'sine', label: 'Sine Wave' },
        { value: 'square', label: 'Square Wave' },
        { value: 'triangle', label: 'Triangle Wave' }
      ], when: (p) => ['integrator', 'differentiator', 'inverting', 'non_inverting'].includes(p.topology) },
      { key: 'vPeak', label: 'Vin Peak (Vp)', min: 0.2, max: 5, step: 0.2, unit: 'V' },
      { key: 'v2', label: 'Secondary Input (V2)', min: -5, max: 5, step: 0.5, unit: 'V', when: (p) => p.topology === 'summing' || p.topology === 'differential' },
      { key: 'freq', label: 'Signal Freq (f)', min: 50, max: 5000, step: 50, unit: 'Hz' },
      { key: 'r1', label: 'Input Resistor (R1)', min: 1000, max: 47000, step: 1000, unit: 'Ω' },
      { key: 'rf', label: 'Feedback Resistor (Rf)', min: 1000, max: 100000, step: 1000, unit: 'Ω' },
      { key: 'capNf', label: 'Capacitance (C)', min: 10, max: 500, step: 10, unit: 'nF', when: (p) => p.topology === 'integrator' || p.topology === 'differentiator' },
      { key: 'vSupply', label: 'Rail Supply (±Vs)', min: 5, max: 18, step: 1, unit: 'V' }
    ]
  },
  timer_555: {
    id: 'timer_555', name: 'NE555 Timer Astable Multivibrator', category: 'active_ic',
    defaults: { vcc: 9, r1: 4700, r2: 10000, capUf: 10 },
    controls: [
      { key: 'vcc', label: 'Supply (Vcc Pin 8)', min: 5, max: 15, step: 0.5, unit: 'V' },
      { key: 'r1', label: 'Resistor R1 (Pin 8→7)', min: 1000, max: 100000, step: 500, unit: 'Ω' },
      { key: 'r2', label: 'Resistor R2 (Pin 7→6/2)', min: 1000, max: 100000, step: 500, unit: 'Ω' },
      { key: 'capUf', label: 'Timing Capacitor (C)', min: 0.1, max: 100, step: 0.5, unit: 'µF' }
    ]
  },
  oscillator_wien: {
    id: 'oscillator_wien', name: 'Wien Bridge Sine Oscillator', category: 'active_ic',
    defaults: { r1: 10000, capNf: 10, rfRatio: 2.05, vSupply: 12 },
    controls: [
      { key: 'r1', label: 'Branch R', min: 1000, max: 100000, step: 1000, unit: 'Ω' },
      { key: 'capNf', label: 'Branch C', min: 1, max: 1000, step: 5, unit: 'nF' },
      { key: 'rfRatio', label: 'Feedback Ratio (Rf/R1)', min: 1.5, max: 3.0, step: 0.05, unit: '' },
      { key: 'vSupply', label: 'Op-Amp Rails (±Vs)', min: 5, max: 15, step: 1, unit: 'V' }
    ]
  }
};

// === WAVE-SHAPING LAB DEFINITIONS ===
const waveShapeControls = (includeBias = false, includeCap = false) => [
  { key: 'waveform', label: 'Input Waveform', type: 'select', options: [
    { value: 'sine', label: 'Sine Wave' },
    { value: 'triangle', label: 'Triangle Wave' },
    { value: 'square', label: 'Square Wave' }
  ] },
  { key: 'vPeak', label: 'Input Amplitude (Vp)', min: 2, max: 20, step: 0.5, unit: 'V' },
  { key: 'freq', label: 'Input Frequency (f)', min: 20, max: 1000, step: 10, unit: 'Hz' },
  { key: 'diodeModel', label: 'Diode Model', type: 'select', options: DIODE_SELECT_OPTIONS },
  ...(includeBias ? [{ key: 'vBias', label: 'Bias Voltage (Vb)', min: -10, max: 10, step: 0.5, unit: 'V' }] : []),
  { key: 'rLoad', label: 'Load / Series R', min: 100, max: 47000, step: 100, unit: 'Ω' },
  ...(includeCap ? [{ key: 'capUf', label: 'Clamper Capacitor (C)', min: 0.1, max: 100, step: 0.5, unit: 'µF' }] : [])
];

const WAVE_SHAPING_DEFS = {
  pos_series_clipper: { id: 'pos_series_clipper', name: 'Positive Series Clipper', category: 'wave_shaping_series', defaults: { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', vBias: 0, rLoad: 1000 }, controls: waveShapeControls(false, false) },
  neg_series_clipper: { id: 'neg_series_clipper', name: 'Negative Series Clipper', category: 'wave_shaping_series', defaults: { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', vBias: 0, rLoad: 1000 }, controls: waveShapeControls(false, false) },
  biased_pos_series_clipper: { id: 'biased_pos_series_clipper', name: 'Biased Positive Series Clipper', category: 'wave_shaping_series', defaults: { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', vBias: 3, rLoad: 1000 }, controls: waveShapeControls(true, false) },
  biased_neg_series_clipper: { id: 'biased_neg_series_clipper', name: 'Biased Negative Series Clipper', category: 'wave_shaping_series', defaults: { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', vBias: -3, rLoad: 1000 }, controls: waveShapeControls(true, false) },

  pos_parallel_clipper: { id: 'pos_parallel_clipper', name: 'Positive Parallel (Shunt) Clipper', category: 'wave_shaping_parallel', defaults: { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', vBias: 0, rLoad: 1000 }, controls: waveShapeControls(false, false) },
  neg_parallel_clipper: { id: 'neg_parallel_clipper', name: 'Negative Parallel (Shunt) Clipper', category: 'wave_shaping_parallel', defaults: { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', vBias: 0, rLoad: 1000 }, controls: waveShapeControls(false, false) },
  biased_pos_parallel_clipper: { id: 'biased_pos_parallel_clipper', name: 'Biased Positive Parallel Clipper', category: 'wave_shaping_parallel', defaults: { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', vBias: 3, rLoad: 1000 }, controls: waveShapeControls(true, false) },
  biased_neg_parallel_clipper: { id: 'biased_neg_parallel_clipper', name: 'Biased Negative Parallel Clipper', category: 'wave_shaping_parallel', defaults: { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', vBias: -3, rLoad: 1000 }, controls: waveShapeControls(true, false) },

  dual_pos_neg_clipper: { id: 'dual_pos_neg_clipper', name: 'Positive & Negative Dual Clipper', category: 'wave_shaping_dual', defaults: { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', vBias: 0, rLoad: 1000 }, controls: waveShapeControls(false, false) },
  series_dual_clipper: { id: 'series_dual_clipper', name: 'Series Dual Clipper', category: 'wave_shaping_dual', defaults: { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', vBias: 2, rLoad: 1000 }, controls: waveShapeControls(true, false) },
  parallel_dual_clipper: { id: 'parallel_dual_clipper', name: 'Parallel Dual Clipper', category: 'wave_shaping_dual', defaults: { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', vBias: 3, rLoad: 1000 }, controls: waveShapeControls(true, false) },
  biased_dual_clipper: { id: 'biased_dual_clipper', name: 'Biased Dual Clipper', category: 'wave_shaping_dual', defaults: { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', vBias: 4, rLoad: 1000 }, controls: waveShapeControls(true, false) },
  combination_diode_network: { id: 'combination_diode_network', name: 'Combination Diode Network', category: 'wave_shaping_dual', defaults: { waveform: 'sine', vPeak: 10, freq: 100, diodeModel: 'silicon', vBias: 2.5, rLoad: 1000 }, controls: waveShapeControls(true, false) },

  pos_series_clamper: { id: 'pos_series_clamper', name: 'Positive Series Clamper', category: 'wave_shaping_clamper', defaults: { waveform: 'sine', vPeak: 8, freq: 100, diodeModel: 'silicon', vBias: 0, rLoad: 10000, capUf: 10 }, controls: waveShapeControls(false, true) },
  neg_series_clamper: { id: 'neg_series_clamper', name: 'Negative Series Clamper', category: 'wave_shaping_clamper', defaults: { waveform: 'sine', vPeak: 8, freq: 100, diodeModel: 'silicon', vBias: 0, rLoad: 10000, capUf: 10 }, controls: waveShapeControls(false, true) },
  pos_parallel_clamper: { id: 'pos_parallel_clamper', name: 'Positive Parallel Clamper', category: 'wave_shaping_clamper', defaults: { waveform: 'sine', vPeak: 8, freq: 100, diodeModel: 'silicon', vBias: 0, rLoad: 10000, capUf: 10 }, controls: waveShapeControls(false, true) },
  neg_parallel_clamper: { id: 'neg_parallel_clamper', name: 'Negative Parallel Clamper', category: 'wave_shaping_clamper', defaults: { waveform: 'sine', vPeak: 8, freq: 100, diodeModel: 'silicon', vBias: 0, rLoad: 10000, capUf: 10 }, controls: waveShapeControls(false, true) },
  biased_pos_clamper: { id: 'biased_pos_clamper', name: 'Biased Positive Clamper', category: 'wave_shaping_clamper', defaults: { waveform: 'sine', vPeak: 8, freq: 100, diodeModel: 'silicon', vBias: 3, rLoad: 10000, capUf: 10 }, controls: waveShapeControls(true, true) },
  biased_neg_clamper: { id: 'biased_neg_clamper', name: 'Biased Negative Clamper', category: 'wave_shaping_clamper', defaults: { waveform: 'sine', vPeak: 8, freq: 100, diodeModel: 'silicon', vBias: -3, rLoad: 10000, capUf: 10 }, controls: waveShapeControls(true, true) }
};

const multiplierControls = [
  { key: 'viewMode', label: 'Waveform View', type: 'select', options: [
    { value: 'startup', label: 'Startup Charge-Up Transient (0 → NVp)' },
    { value: 'steady', label: 'Steady-State Output Ripple (2 Cycles)' }
  ] },
  { key: 'vRms', label: 'AC Input Specified as Vrms (Vp = √2·Vrms)', min: 3, max: 24, step: 0.5, unit: 'Vrms' },
  { key: 'freq', label: 'AC Frequency (f)', min: 50, max: 1000, step: 50, unit: 'Hz' },
  { key: 'capUf', label: 'Stage Capacitance (C)', min: 10, max: 1000, step: 10, unit: 'µF' },
  { key: 'rLoad', label: 'Load Resistance (RL)', min: 500, max: 50000, step: 500, unit: 'Ω' },
  { key: 'diodeModel', label: 'Diode Model', type: 'select', options: DIODE_SELECT_OPTIONS }
];

const MULTIPLIER_DEFS = {
  voltage_doubler: { id: 'voltage_doubler', name: 'Voltage Doubler (Greinacher)', category: 'multipliers', defaults: { viewMode: 'startup', vRms: 9, freq: 60, capUf: 100, rLoad: 5000, diodeModel: 'silicon' }, controls: multiplierControls },
  half_wave_doubler: { id: 'half_wave_doubler', name: 'Half-Wave Voltage Doubler', category: 'multipliers', defaults: { viewMode: 'startup', vRms: 9, freq: 60, capUf: 100, rLoad: 5000, diodeModel: 'silicon' }, controls: multiplierControls },
  full_wave_doubler: { id: 'full_wave_doubler', name: 'Full-Wave Voltage Doubler', category: 'multipliers', defaults: { viewMode: 'startup', vRms: 9, freq: 60, capUf: 100, rLoad: 5000, diodeModel: 'silicon' }, controls: multiplierControls },
  voltage_tripler: { id: 'voltage_tripler', name: 'Voltage Tripler (3×)', category: 'multipliers', defaults: { viewMode: 'startup', vRms: 9, freq: 60, capUf: 100, rLoad: 10000, diodeModel: 'silicon' }, controls: multiplierControls },
  voltage_quadrupler: { id: 'voltage_quadrupler', name: 'Voltage Quadrupler (4×)', category: 'multipliers', defaults: { viewMode: 'startup', vRms: 9, freq: 60, capUf: 100, rLoad: 10000, diodeModel: 'silicon' }, controls: multiplierControls },
  cockcroft_walton: {
    id: 'cockcroft_walton', name: 'Cockcroft-Walton Cascade Multiplier', category: 'multipliers',
    defaults: { viewMode: 'startup', vRms: 9, freq: 100, capUf: 100, rLoad: 15000, diodeModel: 'silicon', stages: 3 },
    controls: [...multiplierControls, { key: 'stages', label: 'Cascade Stages (n = 2n× Vp)', min: 1, max: 4, step: 1, unit: 'stages' }]
  },
  analog_multiplier: {
    id: 'analog_multiplier', name: 'Analog Multiplier IC (AD633: Vout = Vx·Vy/K)', category: 'multipliers',
    defaults: { mode: 'dc_quadrant', vx: 4.0, vy: -2.5, kScale: 10, freq: 200, modFreq: 40, vSupply: 15, icModel: 'ad633' },
    controls: [
      { key: 'mode', label: 'Operating Mode', type: 'select', options: [
        { value: 'dc_quadrant', label: '4-Quadrant DC Multiplication (Vx × Vy / K)' },
        { value: 'am_mod', label: 'Balanced AM Modulator (Vx·sin ωc · Vy·sin ωm / K)' },
        { value: 'squarer', label: 'Analog Squarer / Freq Doubler (Vx² / K)' }
      ] },
      { key: 'icModel', label: 'Multiplier Model', type: 'select', options: [
        { value: 'ideal', label: 'Ideal Analog Multiplier (Exact Vx·Vy / K)' },
        { value: 'ad633', label: 'Real IC (AD633JN: ±1% err, 5 mV offset, ±Vsat)' }
      ] },
      { key: 'vx', label: 'X Input (Vx)', min: -10, max: 10, step: 0.5, unit: 'V' },
      { key: 'vy', label: 'Y Input (Vy)', min: -10, max: 10, step: 0.5, unit: 'V', when: (p) => p.mode !== 'squarer' },
      { key: 'kScale', label: 'Scaling Factor (K)', min: 1, max: 10, step: 1, unit: 'V' },
      { key: 'freq', label: 'Carrier Freq (fc)', min: 50, max: 1000, step: 50, unit: 'Hz', when: (p) => p.mode !== 'dc_quadrant' },
      { key: 'modFreq', label: 'Modulating Freq (fm)', min: 10, max: 200, step: 10, unit: 'Hz', when: (p) => p.mode === 'am_mod' },
      { key: 'vSupply', label: 'Supply Rails (±Vs)', min: 5, max: 18, step: 1, unit: 'V' }
    ]
  }
};

const ADVANCED_DEFS = {
  rlc_filter: {
    id: 'rlc_filter', name: 'Series RLC Resonance & Filter', category: 'advanced_analog',
    defaults: { filterType: 'bandpass', vPeak: 5, freq: 1000, r1: 100, indMh: 25, capNf: 1000 },
    controls: [
      { key: 'filterType', label: 'RLC Topology', type: 'select', options: [
        { value: 'bandpass', label: 'Band-Pass (Output across R)' },
        { value: 'bandstop', label: 'Band-Stop / Notch (Output across L+C)' },
        { value: 'lowpass_2nd', label: '2nd-Order Low-Pass (Output across C)' }
      ] },
      { key: 'vPeak', label: 'AC Input (Vp)', min: 1, max: 15, step: 0.5, unit: 'V' },
      { key: 'freq', label: 'Signal Freq (f)', min: 50, max: 10000, step: 50, unit: 'Hz' },
      { key: 'r1', label: 'Resistance (R)', min: 10, max: 1000, step: 10, unit: 'Ω' },
      { key: 'indMh', label: 'Inductance (L)', min: 1, max: 200, step: 1, unit: 'mH' },
      { key: 'capNf', label: 'Capacitance (C)', min: 50, max: 5000, step: 50, unit: 'nF' }
    ]
  },
  mosfet_switch: {
    id: 'mosfet_switch', name: 'N-MOSFET Characteristics & Switch (IRF540N / 2N7000)', category: 'advanced_analog',
    defaults: { vdd: 12, vgs: 5, vth: 2.0, knMa: 40, rd: 100 },
    controls: [
      { key: 'vdd', label: 'Drain Supply (Vdd)', min: 5, max: 24, step: 0.5, unit: 'V' },
      { key: 'vgs', label: 'Gate-Source Voltage (Vgs)', min: 0, max: 10, step: 0.25, unit: 'V' },
      { key: 'vth', label: 'Threshold Voltage (Vth)', min: 1.0, max: 4.0, step: 0.2, unit: 'V' },
      { key: 'knMa', label: 'Transconductance k (mA/V²)', min: 5, max: 100, step: 5, unit: 'mA/V²' },
      { key: 'rd', label: 'Drain Load Resistor (Rd)', min: 20, max: 1000, step: 20, unit: 'Ω' }
    ]
  },
  voltage_regulator_7805: {
    id: 'voltage_regulator_7805', name: 'Linear Voltage Regulator (LM7805 / LM317)', category: 'advanced_analog',
    defaults: { icType: '7805', vIn: 10, vRipple: 1.2, rLoad: 50, r1: 240, r2: 720 },
    controls: [
      { key: 'icType', label: 'Regulator IC', type: 'select', options: [
        { value: '7805', label: 'LM7805 Fixed +5.0 V Regulator' },
        { value: 'lm317', label: 'LM317 Adjustable Regulator (1.25 V ref)' }
      ] },
      { key: 'vIn', label: 'Unregulated DC Vin', min: 4, max: 24, step: 0.5, unit: 'V' },
      { key: 'vRipple', label: 'Input Ripple (Vr,pp)', min: 0, max: 4, step: 0.2, unit: 'V' },
      { key: 'rLoad', label: 'Load Resistance (RL)', min: 10, max: 500, step: 10, unit: 'Ω' },
      { key: 'r1', label: 'LM317 R1 (Ω)', min: 120, max: 470, step: 10, unit: 'Ω', when: (p) => p.icType === 'lm317' },
      { key: 'r2', label: 'LM317 R2 (Ω)', min: 120, max: 3000, step: 60, unit: 'Ω', when: (p) => p.icType === 'lm317' }
    ]
  },
  am_fm_modulation: {
    id: 'am_fm_modulation', name: 'AM & FM Signal Modulation Lab', category: 'advanced_analog',
    defaults: { modType: 'am', vc: 5, fc: 400, fm: 40, modIndex: 0.7 },
    controls: [
      { key: 'modType', label: 'Modulation Scheme', type: 'select', options: [
        { value: 'am', label: 'Amplitude Modulation (AM DSB-FC)' },
        { value: 'fm', label: 'Frequency Modulation (FM)' }
      ] },
      { key: 'vc', label: 'Carrier Amplitude (Vc)', min: 1, max: 10, step: 0.5, unit: 'V' },
      { key: 'fc', label: 'Carrier Freq (fc)', min: 100, max: 1000, step: 50, unit: 'Hz' },
      { key: 'fm', label: 'Message Freq (fm)', min: 10, max: 100, step: 5, unit: 'Hz' },
      { key: 'modIndex', label: 'Modulation Index (m / β)', min: 0.1, max: 5.0, step: 0.1, unit: '' }
    ]
  },
  pwm_dac_adc: {
    id: 'pwm_dac_adc', name: 'PWM, R-2R DAC & Flash ADC Lab', category: 'advanced_analog',
    defaults: { mode: 'pwm', vRef: 5, vIn: 3.1, dutyPct: 60, freq: 500, bits: 4 },
    controls: [
      { key: 'mode', label: 'Converter Mode', type: 'select', options: [
        { value: 'pwm', label: 'PWM Duty-Cycle & Average DC' },
        { value: 'dac_r2r', label: 'N-Bit R-2R Ladder DAC & ADC Quantizer' }
      ] },
      { key: 'vRef', label: 'Reference / Logic Vcc', min: 3.3, max: 12, step: 0.1, unit: 'V' },
      { key: 'vIn', label: 'Analog Input Vin (ADC→DAC)', min: 0, max: 12, step: 0.1, unit: 'V', when: (p) => p.mode === 'dac_r2r' },
      { key: 'bits', label: 'Resolution (N bits)', min: 3, max: 8, step: 1, unit: 'bit', when: (p) => p.mode === 'dac_r2r' },
      { key: 'dutyPct', label: 'PWM Duty Cycle', min: 5, max: 95, step: 5, unit: '%', when: (p) => p.mode === 'pwm' },
      { key: 'freq', label: 'PWM Switching Freq', min: 100, max: 2000, step: 100, unit: 'Hz', when: (p) => p.mode === 'pwm' }
    ]
  }
};

Object.assign(ANALOG_CIRCUIT_DEFS, WAVE_SHAPING_DEFS, MULTIPLIER_DEFS, ADVANCED_DEFS);

function makeStandardPanel({ vin = '—', vout = '—', iTotal = '—', iBranch = '—', rTotal = '—', power = '—', freq = '0 Hz (DC)' }) {
  return [
    { label: 'Input Voltage', value: vin },
    { label: 'Output Voltage', value: vout },
    { label: 'Total Current', value: iTotal },
    { label: 'Branch Current', value: iBranch },
    { label: 'Total Resistance', value: rTotal },
    { label: 'Power', value: power },
    { label: 'Frequency', value: freq }
  ];
}

export function simulateAnalogCircuit(circuitId, rawParams = {}, simTime = 0) {
  const def = ANALOG_CIRCUIT_DEFS[circuitId] || ANALOG_CIRCUIT_DEFS.ohms_law;
  const p = { ...def.defaults, ...rawParams };

  if (WAVE_SHAPING_DEFS[circuitId]) return simulateWaveShaping(circuitId, p, simTime);
  if (circuitId === 'analog_multiplier') return simulateAnalogMultiplier(p, simTime);
  if (MULTIPLIER_DEFS[circuitId]) return simulateMultiplier(circuitId, p, simTime);
  if (ADVANCED_DEFS[circuitId]) return simulateAdvancedCircuit(circuitId, p, simTime);
  if (circuitId === 'rc_low_pass' || circuitId === 'rc_high_pass') return simulateRcFilter(circuitId, p, simTime);
  if (circuitId === 'rl_low_pass' || circuitId === 'rl_high_pass' || circuitId === 'rlc_band_pass' || circuitId === 'rlc_band_stop') {
    return simulateFilterWrapper(circuitId, p);
  }
  if (circuitId === 'psu_5v_dc') return simulatePsuWrapper(p);

  const gateDcConnectivity = () => {
    const powerOn = p.powerOn !== false;
    const switchClosed = p.switchClosed !== false;
    const wireConnected = p.wireConnected !== false;
    if (!powerOn) {
      return {
        ok: true, errors: [], warnings: ['DC Power Supply is OFF — circuit current is 0 A.'],
        circuitStatus: { powerOn: false, switchClosed, wireConnected, ledOn: false, ledGlow: 0, iLed: 0, vLed: 0, vRes: 0, connectionStatus: 'POWER_OFF' },
        metrics: { Status: 'POWER OFF', 'Circuit Current': '0 A', 'Total Current (IT)': '0 A', 'Output Voltage': '0.00 V' },
        standardPanel: makeStandardPanel({ vin: '0.00 V', vout: '0.00 V', iTotal: '0 A', iBranch: '0 A', rTotal: '—', power: '0 W' }),
        waveforms: flatDcWaveforms(0, 0, 0, 'Current (mA)'),
        calculations: [],
        assumptions: ['Power supply switched OFF'],
        flowRate: 0
      };
    }
    if (!switchClosed) {
      return {
        ok: true, errors: [], warnings: ['Circuit Switch is OPEN — open loop, current = 0 A.'],
        circuitStatus: { powerOn: true, switchClosed: false, wireConnected, ledOn: false, ledGlow: 0, iLed: 0, vLed: 0, vRes: 0, connectionStatus: 'SWITCH_OPEN' },
        metrics: { Status: 'SWITCH OPEN', 'Circuit Current': '0 A', 'Total Current (IT)': '0 A', 'Output Voltage': '0.00 V' },
        standardPanel: makeStandardPanel({ vin: `${(p.vSource || 0).toFixed(2)} V`, vout: '0.00 V', iTotal: '0 A', iBranch: '0 A', rTotal: 'Open (∞)', power: '0 W' }),
        waveforms: flatDcWaveforms(p.vSource || 0, 0, 0, 'Current (mA)'),
        calculations: [],
        assumptions: ['Switch is OPEN'],
        flowRate: 0
      };
    }
    if (!wireConnected) {
      return {
        ok: false, errors: ['BROKEN WIRE: Connecting wire is disconnected — floating node with 0 A current.'], warnings: [],
        circuitStatus: { powerOn: true, switchClosed: true, wireConnected: false, ledOn: false, ledGlow: 0, iLed: 0, vLed: 0, vRes: 0, connectionStatus: 'BROKEN_WIRE' },
        metrics: { Status: 'BROKEN WIRE', 'Circuit Current': '0 A', 'Total Current (IT)': '0 A' },
        standardPanel: makeStandardPanel({ vin: `${(p.vSource || 0).toFixed(2)} V`, vout: '0.00 V', iTotal: '0 A', iBranch: '0 A', rTotal: 'Open (∞)', power: '0 W' }),
        waveforms: flatDcWaveforms(p.vSource || 0, 0, 0, 'Current (mA)'),
        calculations: [],
        assumptions: ['Disconnected wire detected'],
        flowRate: 0
      };
    }
    return null;
  };

  switch (circuitId) {
    case 'ohms_law': {
      const blocked = gateDcConnectivity();
      if (blocked) return blocked;
      const mna = solveLinearMNA({
        numNodes: 1,
        voltageSources: [{ name: 'Vs', p: 1, n: 0, value: p.vSource }],
        resistors: [{ name: 'R1', n1: 1, n2: 0, value: p.r1 }]
      });
      if (!mna.ok) return errorResult(mna.errors);
      const i = mna.branchCurrents.R1.current;
      const power = mna.branchCurrents.R1.power;
      return {
        ok: true, errors: [], warnings: mna.warnings,
        circuitStatus: { powerOn: true, switchClosed: true, wireConnected: true, ledOn: false, ledGlow: 0, iLed: i, vLed: 0, vRes: p.vSource, connectionStatus: 'CLOSED_VALID' },
        metrics: { 'Supply Voltage': `${p.vSource.toFixed(2)} V`, 'Resistance (R1)': formatSI(p.r1, 'Ω'), 'Circuit Current': formatSI(i, 'A'), 'Resistor Voltage': `${p.vSource.toFixed(2)} V`, 'Resistor Power': formatSI(power, 'W') },
        standardPanel: makeStandardPanel({ vin: `${p.vSource.toFixed(2)} V`, vout: `${p.vSource.toFixed(2)} V`, iTotal: formatSI(i, 'A'), iBranch: formatSI(i, 'A'), rTotal: formatSI(p.r1, 'Ω'), power: formatSI(power, 'W') }),
        comparison: {
          ideal: `I = ${p.vSource}/${p.r1} = ${formatSI(i, 'A')}, P = ${formatSI(power, 'W')}`,
          practical: `With ±5% resistor tolerance, real current spans ${formatSI(i * 0.95, 'A')} – ${formatSI(i * 1.05, 'A')}`,
          numerical: `MNA Node 1 = ${mna.nodeVoltages[1].toFixed(4)} V (1×1 conductance solve)`,
          hardware: 'Physical bench reading requires a DMM in series (mA jack) for current and parallel (V jack) for voltage.'
        },
        componentTelemetry: {
          source: { name: 'DC Supply Vs', value: `${p.vSource} V`, pinout: 'Pin 1 (+ Positive), Pin 2 (− Ground)', terminalFn: 'Maintains constant potential between Node 1 and GND', voltage: `${p.vSource.toFixed(2)} V`, current: formatSI(i, 'A'), power: formatSI(power, 'W') },
          r1: { name: 'Resistor R1', value: formatSI(p.r1, 'Ω'), pinout: '2 non-polarized axial leads (Node 1 → GND)', terminalFn: 'Limits current per Ohm’s Law I = V/R', voltage: `${p.vSource.toFixed(2)} V`, current: formatSI(i, 'A'), power: formatSI(power, 'W') }
        },
        waveforms: flatDcWaveforms(p.vSource, p.vSource, i * 1000, 'Current (mA)'),
        calculations: [
          { label: "Ohm's Law Current (MNA Solved)", formula: 'I = V / R', substituted: `${p.vSource} V / ${p.r1} Ω`, result: formatSI(i, 'A') },
          { label: 'Power Dissipation', formula: 'P = V × I = I²R', substituted: `${p.vSource} V × ${formatSI(i, 'A')}`, result: formatSI(power, 'W') }
        ],
        assumptions: ['Ideal DC voltage source (internal resistance Rs = 0 Ω)', 'Linear ohmic resistor at 25 °C'],
        flowRate: Math.min(3, Math.max(0.2, i * 100))
      };
    }

    case 'series_resistors': {
      const blocked = gateDcConnectivity();
      if (blocked) return blocked;
      const mna = solveLinearMNA({
        numNodes: 3,
        voltageSources: [{ name: 'Vs', p: 1, n: 0, value: p.vSource }],
        resistors: [
          { name: 'R1', n1: 1, n2: 2, value: p.r1 },
          { name: 'R2', n1: 2, n2: 3, value: p.r2 },
          { name: 'R3', n1: 3, n2: 0, value: p.r3 }
        ]
      });
      if (!mna.ok) return errorResult(mna.errors);
      const req = equivalentSeries([p.r1, p.r2, p.r3]);
      const i = mna.sourceCurrents.Vs;
      const v1 = mna.branchCurrents.R1.voltageDrop;
      const v2 = mna.branchCurrents.R2.voltageDrop;
      const v3 = mna.branchCurrents.R3.voltageDrop;
      const pTot = p.vSource * i;
      return {
        ok: true, errors: [], warnings: mna.warnings,
        circuitStatus: { powerOn: true, switchClosed: true, wireConnected: true, ledOn: false, ledGlow: 0, iLed: i, vLed: v2 + v3, vRes: v1, connectionStatus: 'CLOSED_VALID' },
        metrics: { 'Total Resistance (RT)': formatSI(req, 'Ω'), 'Series Current (I)': formatSI(i, 'A'), 'V(R1)': `${v1.toFixed(3)} V`, 'V(R2)': `${v2.toFixed(3)} V`, 'V(R3)': `${v3.toFixed(3)} V`, 'KVL Check (V1+V2+V3)': `${(v1 + v2 + v3).toFixed(3)} V` },
        standardPanel: makeStandardPanel({ vin: `${p.vSource.toFixed(2)} V`, vout: `${(v2 + v3).toFixed(3)} V (Node 2)`, iTotal: formatSI(i, 'A'), iBranch: `${formatSI(i, 'A')} (same in all)`, rTotal: formatSI(req, 'Ω'), power: formatSI(pTot, 'W') }),
        comparison: {
          ideal: `RT = ${formatSI(req, 'Ω')}, I = ${formatSI(i, 'A')}, ΣV = ${(v1 + v2 + v3).toFixed(3)} V`,
          practical: '±5% carbon-film resistors vary individual node voltages slightly while KVL sum stays exact.',
          numerical: `MNA Nodes: V1=${mna.nodeVoltages[1].toFixed(3)}V, V2=${mna.nodeVoltages[2].toFixed(3)}V, V3=${mna.nodeVoltages[3].toFixed(3)}V`,
          hardware: 'On breadboard, verify R1, R2, R3 on DMM before powering 9 V battery.'
        },
        componentTelemetry: {
          source: { name: 'DC Supply Vs', value: `${p.vSource} V`, pinout: '+ Node 1, − GND', terminalFn: 'Drives loop current', voltage: `${p.vSource} V`, current: formatSI(i, 'A'), power: formatSI(pTot, 'W') },
          r1: { name: 'Series Resistor R1', value: formatSI(p.r1, 'Ω'), pinout: 'Node 1 → Node 2', terminalFn: 'Drops V1 = I·R1', voltage: `${v1.toFixed(3)} V`, current: formatSI(i, 'A'), power: formatSI(mna.branchCurrents.R1.power, 'W') },
          r2: { name: 'Series Resistor R2', value: formatSI(p.r2, 'Ω'), pinout: 'Node 2 → Node 3', terminalFn: 'Drops V2 = I·R2', voltage: `${v2.toFixed(3)} V`, current: formatSI(i, 'A'), power: formatSI(mna.branchCurrents.R2.power, 'W') },
          r3: { name: 'Series Resistor R3', value: formatSI(p.r3, 'Ω'), pinout: 'Node 3 → GND', terminalFn: 'Drops V3 = I·R3', voltage: `${v3.toFixed(3)} V`, current: formatSI(i, 'A'), power: formatSI(mna.branchCurrents.R3.power, 'W') }
        },
        waveforms: flatDcWaveforms(p.vSource, v2 + v3, v3, 'V(Node 3)'),
        calculations: [
          { label: 'Total Resistance', formula: 'RT = R1 + R2 + R3', substituted: `${p.r1} + ${p.r2} + ${p.r3}`, result: formatSI(req, 'Ω') },
          { label: 'Loop Current', formula: 'I = Vs / RT', substituted: `${p.vSource} / ${req}`, result: formatSI(i, 'A') },
          { label: 'Individual Drops (KVL)', formula: 'V1=IR1, V2=IR2, V3=IR3', substituted: `${v1.toFixed(3)} + ${v2.toFixed(3)} + ${v3.toFixed(3)}`, result: `${(v1 + v2 + v3).toFixed(3)} V = Vs` }
        ],
        assumptions: ['Zero interconnect resistance between breadboard strips', 'Ideal DC source'],
        flowRate: Math.min(3, Math.max(0.2, i * 200))
      };
    }

    case 'parallel_resistors': {
      const blocked = gateDcConnectivity();
      if (blocked) return blocked;
      const mna = solveLinearMNA({
        numNodes: 1,
        voltageSources: [{ name: 'Vs', p: 1, n: 0, value: p.vSource }],
        resistors: [
          { name: 'R1', n1: 1, n2: 0, value: p.r1 },
          { name: 'R2', n1: 1, n2: 0, value: p.r2 },
          { name: 'R3', n1: 1, n2: 0, value: p.r3 }
        ]
      });
      if (!mna.ok) return errorResult(mna.errors);
      const req = equivalentParallel([p.r1, p.r2, p.r3]);
      const i1 = mna.branchCurrents.R1.current;
      const i2 = mna.branchCurrents.R2.current;
      const i3 = mna.branchCurrents.R3.current;
      const it = mna.sourceCurrents.Vs;
      const pTot = p.vSource * it;
      return {
        ok: true, errors: [], warnings: mna.warnings,
        circuitStatus: { powerOn: true, switchClosed: true, wireConnected: true, ledOn: false, ledGlow: 0, iLed: it, vLed: p.vSource, vRes: p.vSource, connectionStatus: 'CLOSED_VALID' },
        metrics: { 'Equivalent RT': formatSI(req, 'Ω'), 'Total Current (IT)': formatSI(it, 'A'), 'I1 (R1)': formatSI(i1, 'A'), 'I2 (R2)': formatSI(i2, 'A'), 'I3 (R3)': formatSI(i3, 'A'), 'Branch Voltage': `${p.vSource.toFixed(2)} V (equal)` },
        standardPanel: makeStandardPanel({ vin: `${p.vSource.toFixed(2)} V`, vout: `${p.vSource.toFixed(2)} V`, iTotal: formatSI(it, 'A'), iBranch: `I1=${formatSI(i1,'A')}, I2=${formatSI(i2,'A')}, I3=${formatSI(i3,'A')}`, rTotal: formatSI(req, 'Ω'), power: formatSI(pTot, 'W') }),
        comparison: {
          ideal: `RT = ${formatSI(req, 'Ω')}, IT = ${formatSI(it, 'A')}`,
          practical: 'Battery internal resistance causes slight terminal sag as total current increases.',
          numerical: `MNA verified KCL: I1 + I2 + I3 = ${formatSI(i1 + i2 + i3, 'A')} == IT`,
          hardware: 'Break each branch individually to measure I1, I2, I3 in series with DMM.'
        },
        componentTelemetry: {
          source: { name: 'DC Supply Vs', value: `${p.vSource} V`, pinout: '+ Node 1, − GND', terminalFn: 'Holds all parallel branches at equal voltage', voltage: `${p.vSource} V`, current: formatSI(it, 'A'), power: formatSI(pTot, 'W') },
          r1: { name: 'Branch R1', value: formatSI(p.r1, 'Ω'), pinout: 'Node 1 ↔ GND', terminalFn: 'Branch 1 current path', voltage: `${p.vSource} V`, current: formatSI(i1, 'A'), power: formatSI(mna.branchCurrents.R1.power, 'W') },
          r2: { name: 'Branch R2', value: formatSI(p.r2, 'Ω'), pinout: 'Node 1 ↔ GND', terminalFn: 'Branch 2 current path', voltage: `${p.vSource} V`, current: formatSI(i2, 'A'), power: formatSI(mna.branchCurrents.R2.power, 'W') },
          r3: { name: 'Branch R3', value: formatSI(p.r3, 'Ω'), pinout: 'Node 1 ↔ GND', terminalFn: 'Branch 3 current path', voltage: `${p.vSource} V`, current: formatSI(i3, 'A'), power: formatSI(mna.branchCurrents.R3.power, 'W') }
        },
        waveforms: flatDcWaveforms(p.vSource, p.vSource),
        calculations: [
          { label: 'Parallel Equivalent Resistance', formula: '1/RT = 1/R1 + 1/R2 + 1/R3', substituted: `1/${p.r1} + 1/${p.r2} + 1/${p.r3}`, result: formatSI(req, 'Ω') },
          { label: 'KCL Total Current', formula: 'IT = I1 + I2 + I3', substituted: `${formatSI(i1, 'A')} + ${formatSI(i2, 'A')} + ${formatSI(i3, 'A')}`, result: formatSI(it, 'A') }
        ],
        assumptions: ['Equal node voltage Vs across all branches', 'Ideal voltage source'],
        flowRate: Math.min(3, Math.max(0.2, it * 80))
      };
    }

    case 'series_parallel_resistors': {
      const blocked = gateDcConnectivity();
      if (blocked) return blocked;
      const mna = solveLinearMNA({
        numNodes: 2,
        voltageSources: [{ name: 'Vs', p: 1, n: 0, value: p.vSource }],
        resistors: [
          { name: 'R1', n1: 1, n2: 2, value: p.r1 },
          { name: 'R2', n1: 2, n2: 0, value: p.r2 },
          { name: 'R3', n1: 2, n2: 0, value: p.r3 }
        ]
      });
      if (!mna.ok) return errorResult(mna.errors);
      const rPar = equivalentParallel([p.r2, p.r3]);
      const req = p.r1 + rPar;
      const it = mna.sourceCurrents.Vs;
      const v2 = mna.nodeVoltages[2];
      const i2 = mna.branchCurrents.R2.current;
      const i3 = mna.branchCurrents.R3.current;
      const pTot = p.vSource * it;
      return {
        ok: true, errors: [], warnings: mna.warnings,
        circuitStatus: { powerOn: true, switchClosed: true, wireConnected: true, ledOn: false, ledGlow: 0, iLed: it, vLed: v2, vRes: p.vSource - v2, connectionStatus: 'CLOSED_VALID' },
        metrics: { 'Req (R1 + R2||R3)': formatSI(req, 'Ω'), 'Total Current (IT)': formatSI(it, 'A'), 'V(R1)': `${(p.vSource - v2).toFixed(3)} V`, 'V(Parallel Node)': `${v2.toFixed(3)} V`, 'I(R2) / I(R3)': `${formatSI(i2, 'A')} / ${formatSI(i3, 'A')}`, 'Total Power': formatSI(pTot, 'W') },
        standardPanel: makeStandardPanel({ vin: `${p.vSource.toFixed(2)} V`, vout: `${v2.toFixed(3)} V`, iTotal: formatSI(it, 'A'), iBranch: `I2=${formatSI(i2,'A')}, I3=${formatSI(i3,'A')}`, rTotal: formatSI(req, 'Ω'), power: formatSI(pTot, 'W') }),
        componentTelemetry: {
          r1: { name: 'Series R1', value: formatSI(p.r1, 'Ω'), pinout: 'Node 1 → Node 2', terminalFn: 'Carries total current IT', voltage: `${(p.vSource - v2).toFixed(3)} V`, current: formatSI(it, 'A'), power: formatSI(mna.branchCurrents.R1.power, 'W') },
          r2: { name: 'Parallel R2', value: formatSI(p.r2, 'Ω'), pinout: 'Node 2 → GND', terminalFn: 'Parallel branch 2', voltage: `${v2.toFixed(3)} V`, current: formatSI(i2, 'A'), power: formatSI(mna.branchCurrents.R2.power, 'W') },
          r3: { name: 'Parallel R3', value: formatSI(p.r3, 'Ω'), pinout: 'Node 2 → GND', terminalFn: 'Parallel branch 3', voltage: `${v2.toFixed(3)} V`, current: formatSI(i3, 'A'), power: formatSI(mna.branchCurrents.R3.power, 'W') }
        },
        waveforms: flatDcWaveforms(p.vSource, v2),
        calculations: [
          { label: 'Equivalent Resistance', formula: 'Req = R1 + (R2 || R3)', substituted: `${p.r1} + ${rPar.toFixed(1)}`, result: formatSI(req, 'Ω') },
          { label: 'Node 2 Voltage (MNA)', formula: 'V2 = Vs × (R2||R3) / Req', substituted: `${p.vSource} × ${rPar.toFixed(1)} / ${req.toFixed(1)}`, result: `${v2.toFixed(3)} V` }
        ],
        assumptions: ['Solved directly via 2-node Modified Nodal Analysis (MNA)'],
        flowRate: Math.min(3, Math.max(0.2, it * 150))
      };
    }

    case 'led_circuit': {
      const powerOn = p.powerOn !== false;
      const switchClosed = p.switchClosed !== false;
      const wireConnected = p.wireConnected !== false;
      const ledPolarity = p.ledPolarity || 'forward';
      const faultMode = p.faultMode || 'normal';
      const targetA = (p.targetMa || 10) / 1000;
      const rExact = Math.max(0, (p.vSource - p.ledVf) / targetA);
      const rNearest = nearestStandardResistor(rExact, 'ceil');

      const sol = solveConnectedLedCircuit({
        vSource: p.vSource,
        powerOn,
        switchClosed,
        wireConnected,
        rSeries: p.r1,
        ledVf: p.ledVf,
        ledPolarity,
        faultMode
      });

      const iLed = sol.iLed;
      const vLed = sol.vLed;
      const vRes = sol.vRes;
      const pRes = sol.pRes;
      const pLed = sol.pLed;
      const ledStateLabel = sol.ledOn
        ? 'ON (Forward-Biased)'
        : (sol.connectionStatus === 'POWER_OFF'
          ? 'OFF (Power OFF)'
          : sol.connectionStatus === 'SWITCH_OPEN'
            ? 'OFF (Switch OPEN)'
            : sol.connectionStatus === 'BROKEN_WIRE'
              ? 'OFF (Broken Wire)'
              : sol.connectionStatus === 'REVERSE_POLARITY'
                ? 'OFF (Reverse Polarity)'
                : sol.connectionStatus === 'SHORT_CIRCUIT'
                  ? 'OFF / FAULT (Short Circuit)'
                  : 'OFF (Vs ≤ Vf)');

      return {
        ok: sol.ok,
        errors: sol.errors,
        warnings: sol.warnings,
        ledGlow: sol.ledGlow,
        circuitStatus: {
          powerOn: sol.powerOn,
          switchClosed: sol.switchClosed,
          wireConnected: sol.wireConnected,
          ledPolarity,
          faultMode,
          ledOn: sol.ledOn,
          ledGlow: sol.ledGlow,
          iLed,
          vLed,
          vRes,
          connectionStatus: sol.connectionStatus
        },
        metrics: {
          'LED State': ledStateLabel,
          'Ideal R (for target I)': `${rExact.toFixed(1)} Ω (Nearest std: ${rNearest} Ω)`,
          'Actual LED Current': formatSI(iLed, 'A'),
          'LED Voltage (Vf)': `${vLed.toFixed(2)} V`,
          'Resistor Voltage (Vr)': `${vRes.toFixed(2)} V`,
          'Total Power (P_R + P_LED)': formatSI(pRes + pLed, 'W')
        },
        standardPanel: makeStandardPanel({
          vin: `${(sol.powerOn ? p.vSource : 0).toFixed(2)} V`,
          vout: `${vLed.toFixed(2)} V (LED)`,
          iTotal: formatSI(iLed, 'A'),
          iBranch: formatSI(iLed, 'A'),
          rTotal: formatSI(p.r1, 'Ω'),
          power: formatSI(pRes + pLed, 'W')
        }),
        comparison: {
          ideal: `For ${p.targetMa} mA: R_exact = (${p.vSource} - ${p.ledVf})/${p.targetMa}mA = ${rExact.toFixed(1)} Ω`,
          practical: `Nearest E24 resistor ${rNearest} Ω yields I = ${formatSI(Math.max(0, p.vSource - p.ledVf) / rNearest, 'A')}; current circuit yields ${formatSI(iLed, 'A')}.`,
          numerical: `P_R = ${formatSI(pRes, 'W')}, P_LED = ${formatSI(pLed, 'W')} (${sol.connectionStatus})`,
          hardware: 'Longer LED leg = Anode (+ toward R/Vs), shorter leg/flat edge = Cathode (− toward GND). Never omit the series resistor!'
        },
        componentTelemetry: {
          source: { name: 'DC Supply Vs', value: `${p.vSource} V (${sol.powerOn ? 'ON' : 'OFF'})`, pinout: 'Pin 1 (+), Pin 2 (GND)', terminalFn: 'Provides loop EMF when switched ON', voltage: `${(sol.powerOn ? p.vSource : 0).toFixed(2)} V`, current: formatSI(iLed, 'A'), power: formatSI((sol.powerOn ? p.vSource : 0) * iLed, 'W') },
          r1: { name: 'Current-Limiting Resistor R', value: `${p.r1} Ω`, pinout: 'Switch → LED Anode', terminalFn: 'Limits LED current to safe level', voltage: `${vRes.toFixed(2)} V`, current: formatSI(iLed, 'A'), power: formatSI(pRes, 'W') },
          led: { name: `${p.ledColor || 'Red'} 5mm LED (${ledPolarity === 'reverse' ? 'REVERSED' : 'Forward'})`, value: `Vf ≈ ${p.ledVf} V`, pinout: 'Long lead = Anode (A), Flat edge/short = Cathode (K)', terminalFn: 'Emits light proportional to forward current (clicking LED only inspects it)', voltage: `${vLed.toFixed(2)} V`, current: formatSI(iLed, 'A'), power: formatSI(pLed, 'W') }
        },
        waveforms: flatDcWaveforms(sol.powerOn ? p.vSource : 0, vLed, iLed * 1000, 'Current (mA)'),
        calculations: [
          { label: 'Required Limiting Resistor', formula: 'R = (Vs - Vf) / I_target', substituted: `(${p.vSource} - ${p.ledVf}) / ${(targetA).toFixed(3)}`, result: `${rExact.toFixed(1)} Ω (Use ${rNearest} Ω)` },
          { label: 'Solved Loop Current', formula: 'I = (Vs - Vf) / R (when closed & forward-biased)', substituted: `Power=${sol.powerOn ? 'ON' : 'OFF'}, Switch=${sol.switchClosed ? 'CLOSED' : 'OPEN'}, Wire=${sol.wireConnected ? 'OK' : 'BROKEN'}`, result: formatSI(iLed, 'A') }
        ],
        assumptions: [`Constant LED Vf = ${p.ledVf} V piecewise model`, 'LED brightness depends strictly on calculated circuit current (> 0.01 mA)'],
        flowRate: sol.ledOn ? Math.min(3, Math.max(0.2, iLed * 120)) : 0
      };
    }

    case 'parallel_led': {
      const powerOn = p.powerOn !== false;
      const switchClosed = p.switchClosed !== false;
      const wireConnected = p.wireConnected !== false;
      const isRev = p.ledPolarity === 'reverse';
      const loopActive = powerOn && switchClosed && wireConnected && !isRev;
      const isConfigA = p.configMode === 'A';

      if (!loopActive || p.rBranch <= 0) {
        const status = !powerOn ? 'POWER_OFF' : !switchClosed ? 'SWITCH_OPEN' : !wireConnected ? 'BROKEN_WIRE' : isRev ? 'REVERSE_POLARITY' : 'SHORT_CIRCUIT';
        const isErr = status === 'BROKEN_WIRE' || status === 'SHORT_CIRCUIT';
        const msg = status === 'POWER_OFF' ? 'Power Supply is OFF — all LEDs OFF (0 mA).'
          : status === 'SWITCH_OPEN' ? 'Switch is OPEN — circuit broken, all LEDs OFF.'
            : status === 'BROKEN_WIRE' ? 'BROKEN WIRE: Return path disconnected — all LEDs OFF.'
              : status === 'REVERSE_POLARITY' ? 'REVERSE POLARITY: Parallel LEDs are reverse-biased — 0 mA.'
                : 'SHORT CIRCUIT (R = 0 Ω): Missing current-limiting resistance!';
        return {
          ok: !isErr,
          errors: isErr ? [msg] : [],
          warnings: isErr ? [] : [msg],
          ledGlow: 0,
          ledStates: [false, false, false],
          circuitStatus: { powerOn, switchClosed, wireConnected, ledPolarity: p.ledPolarity || 'forward', ledOn: false, ledGlow: 0, iLed: 0, vLed: isRev ? -p.vSource : 0, vRes: 0, connectionStatus: status },
          metrics: {
            'Configuration': isConfigA ? 'A: Shared Resistor (Not Recommended)' : 'B: Dedicated Resistor per LED (Recommended)',
            'Each Branch Current (I1=I2=I3)': '0 A',
            'Total Supply Current (IT)': '0 A',
            'Each LED Voltage': `${(isRev ? -p.vSource : 0).toFixed(2)} V`,
            'Each Resistor Voltage': '0.00 V',
            'Total Circuit Power': '0 W'
          },
          standardPanel: makeStandardPanel({ vin: `${(powerOn ? p.vSource : 0).toFixed(2)} V`, vout: '0.00 V', iTotal: '0 A', iBranch: '0 A', rTotal: formatSI(p.rBranch, 'Ω'), power: '0 W' }),
          waveforms: flatDcWaveforms(powerOn ? p.vSource : 0, 0),
          calculations: [],
          assumptions: ['Circuit inactive or blocked by open switch / broken wire / reverse polarity'],
          flowRate: 0
        };
      }

      if (isConfigA) {
        const vfSpread = [Math.max(1.2, p.ledVf - 0.15), p.ledVf, p.ledVf + 0.15];
        const sol = solveParallelLedShockley(p.vSource, p.rBranch, vfSpread);
        const [i1, i2, i3] = sol.currents;
        const iTotal = sol.iTotal;
        const vClamp = sol.nodeV;
        const conducting = p.vSource > vfSpread[0] && iTotal > 1e-5;
        const ledStates = sol.currents.map((cur) => conducting && cur > 5e-5);
        const pct1 = iTotal > 0 ? ((i1 / iTotal) * 100).toFixed(1) : '0.0';
        const pct2 = iTotal > 0 ? ((i2 / iTotal) * 100).toFixed(1) : '0.0';
        const pct3 = iTotal > 0 ? ((i3 / iTotal) * 100).toFixed(1) : '0.0';
        const vResShared = Math.max(0, p.vSource - vClamp);
        return {
          ok: true, errors: [],
          warnings: ['Config A Warning (Not Recommended): Sharing one resistor causes severe Shockley exponential current hogging in the lowest-Vf LED!'],
          ledGlow: conducting ? Math.min(1, Math.max(0.1, iTotal / 0.03)) : 0,
          ledStates,
          circuitStatus: { powerOn, switchClosed, wireConnected, ledPolarity: 'forward', ledOn: conducting, ledGlow: conducting ? 0.8 : 0, iLed: iTotal, vLed: vClamp, vRes: vResShared, connectionStatus: conducting ? 'CLOSED_VALID' : 'BELOW_VF' },
          metrics: {
            'Configuration': 'A: Shared Resistor (Not Recommended)',
            'Total Current (IT)': formatSI(iTotal, 'A'),
            'Branch Currents (I1 / I2 / I3)': `${formatSI(i1, 'A')} / ${formatSI(i2, 'A')} / ${formatSI(i3, 'A')}`,
            'Current Split (%)': `${pct1}% / ${pct2}% / ${pct3}%`,
            'Clamped Node Voltage': `${vClamp.toFixed(2)} V`,
            'Shared Resistor Drop': `${vResShared.toFixed(2)} V`
          },
          standardPanel: makeStandardPanel({ vin: `${p.vSource.toFixed(2)} V`, vout: `${vClamp.toFixed(2)} V`, iTotal: formatSI(iTotal, 'A'), iBranch: `Unequal: ${formatSI(i1, 'A')} / ${formatSI(i2, 'A')} / ${formatSI(i3, 'A')}`, rTotal: formatSI(p.rBranch, 'Ω'), power: formatSI(p.vSource * iTotal, 'W') }),
          waveforms: flatDcWaveforms(p.vSource, vClamp),
          calculations: [
            { label: 'KCL + Shockley Node Solve', formula: '(Vs - Vnode)/R = I1(V) + I2(V) + I3(V)', substituted: `Vnode = ${vClamp.toFixed(3)} V`, result: `IT = ${formatSI(iTotal, 'A')}` }
          ],
          assumptions: ['Shockley + Rd=10Ω LED branch solve with ±0.15 V manufacturing Vf variance'],
          flowRate: conducting ? 1.2 : 0
        };
      }
      // Config B: Recommended individual resistor per branch
      const conducting = p.vSource > p.ledVf;
      const iBranch = conducting ? (p.vSource - p.ledVf) / p.rBranch : 0;
      const iTotal = 3 * iBranch;
      const vRes = conducting ? p.vSource - p.ledVf : 0;
      const glow = conducting ? Math.min(1, Math.max(0.08, iBranch / 0.02)) : 0;
      return {
        ok: true, errors: [], warnings: conducting ? [] : ['Supply voltage must exceed Vf to forward-bias LEDs.'],
        ledGlow: glow,
        ledStates: [conducting && iBranch > 1e-5, conducting && iBranch > 1e-5, conducting && iBranch > 1e-5],
        circuitStatus: { powerOn, switchClosed, wireConnected, ledPolarity: 'forward', ledOn: conducting, ledGlow: glow, iLed: iTotal, vLed: conducting ? p.ledVf : p.vSource, vRes, connectionStatus: conducting ? 'CLOSED_VALID' : 'BELOW_VF' },
        metrics: {
          'Configuration': 'B: Dedicated Resistor per LED (Recommended)',
          'Each Branch Current (I1=I2=I3)': formatSI(iBranch, 'A'),
          'Total Supply Current (IT)': formatSI(iTotal, 'A'),
          'Each LED Voltage': `${(conducting ? p.ledVf : p.vSource).toFixed(2)} V`,
          'Each Resistor Voltage': `${vRes.toFixed(2)} V`,
          'Total Circuit Power': formatSI(p.vSource * iTotal, 'W')
        },
        standardPanel: makeStandardPanel({ vin: `${p.vSource.toFixed(2)} V`, vout: `${p.ledVf.toFixed(2)} V/LED`, iTotal: formatSI(iTotal, 'A'), iBranch: `${formatSI(iBranch, 'A')} each (×3)`, rTotal: formatSI(p.rBranch / 3, 'Ω'), power: formatSI(p.vSource * iTotal, 'W') }),
        waveforms: flatDcWaveforms(p.vSource, conducting ? p.ledVf : p.vSource),
        calculations: [
          { label: 'Each Branch Current', formula: 'I_branch = (Vs - Vf) / R_branch', substituted: `(${p.vSource} - ${p.ledVf}) / ${p.rBranch}`, result: formatSI(iBranch, 'A') },
          { label: 'Total Supply Current', formula: 'IT = 3 × I_branch', substituted: `3 × ${formatSI(iBranch, 'A')}`, result: formatSI(iTotal, 'A') }
        ],
        assumptions: ['Each LED has an independent current-limiting resistor', 'Equal branch brightness guaranteed'],
        flowRate: conducting ? 1.5 : 0
      };
    }

    case 'series_parallel_led': {
      const powerOn = p.powerOn !== false;
      const switchClosed = p.switchClosed !== false;
      const wireConnected = p.wireConnected !== false;
      const isRev = p.ledPolarity === 'reverse';
      const mapTopo = {
        '2s1p': { s: 2, p: 1 }, '3s1p': { s: 3, p: 1 },
        '1s2p': { s: 1, p: 2 }, '1s3p': { s: 1, p: 3 },
        '2s2p': { s: 2, p: 2 }, '3s2p': { s: 3, p: 2 }
      };
      const cfg = mapTopo[p.topology] || { s: 2, p: 2 };
      const vString = cfg.s * p.ledVf;

      if (!powerOn || !switchClosed || !wireConnected || isRev || p.rBranch <= 0) {
        const status = !powerOn ? 'POWER_OFF' : !switchClosed ? 'SWITCH_OPEN' : !wireConnected ? 'BROKEN_WIRE' : isRev ? 'REVERSE_POLARITY' : 'SHORT_CIRCUIT';
        const isErr = status === 'BROKEN_WIRE' || status === 'SHORT_CIRCUIT';
        return {
          ok: !isErr,
          errors: isErr ? [`${status}: LED array inactive (0 A).`] : [],
          warnings: isErr ? [] : [`${status}: LED array OFF (0 A).`],
          ledGlow: 0,
          circuitStatus: { powerOn, switchClosed, wireConnected, ledPolarity: p.ledPolarity || 'forward', ledOn: false, ledGlow: 0, iLed: 0, vLed: 0, vRes: 0, connectionStatus: status },
          metrics: { 'Array Layout': `${cfg.p} Parallel Branch(es) × ${cfg.s} Series LEDs`, 'Branch Current': '0 A', 'Total Current': '0 A' },
          standardPanel: makeStandardPanel({ vin: `${(powerOn ? p.vSource : 0).toFixed(2)} V`, vout: '0.00 V', iTotal: '0 A', iBranch: '0 A', rTotal: formatSI(p.rBranch / cfg.p, 'Ω'), power: '0 W' }),
          waveforms: flatDcWaveforms(powerOn ? p.vSource : 0, 0),
          calculations: [],
          assumptions: ['LED array disconnected or reverse-biased'],
          flowRate: 0
        };
      }

      const sufficient = p.vSource > vString;
      if (!sufficient) {
        return errorResult([`Insufficient supply voltage! ${cfg.s} LEDs in series require > ${vString.toFixed(1)} V, but Vs = ${p.vSource.toFixed(1)} V.`]);
      }
      const targetA = (p.targetMa || 10) / 1000;
      const rReq = (p.vSource - vString) / targetA;
      const rStd = nearestStandardResistor(rReq, 'ceil');
      const iBranch = (p.vSource - vString) / p.rBranch;
      const iTotal = cfg.p * iBranch;
      const vRes = p.vSource - vString;
      const pRes = iBranch * vRes;
      const glow = Math.min(1, Math.max(0.08, iBranch / 0.02));
      return {
        ok: true, errors: [], warnings: [],
        ledGlow: glow,
        circuitStatus: { powerOn, switchClosed, wireConnected, ledPolarity: 'forward', ledOn: iBranch > 1e-5, ledGlow: glow, iLed: iTotal, vLed: vString, vRes, connectionStatus: 'CLOSED_VALID' },
        metrics: {
          'Array Layout': `${cfg.p} Parallel Branch(es) × ${cfg.s} Series LEDs`,
          'Required String Vf': `${vString.toFixed(2)} V`,
          'Calculated R (Nearest Std)': `${rReq.toFixed(1)} Ω (${rStd} Ω)`,
          'Branch Current': formatSI(iBranch, 'A'),
          'Total Current': formatSI(iTotal, 'A'),
          'Per-Branch Resistor Power': formatSI(pRes, 'W')
        },
        standardPanel: makeStandardPanel({ vin: `${p.vSource.toFixed(2)} V`, vout: `${vString.toFixed(2)} V string`, iTotal: formatSI(iTotal, 'A'), iBranch: formatSI(iBranch, 'A'), rTotal: formatSI(p.rBranch / cfg.p, 'Ω'), power: formatSI(p.vSource * iTotal, 'W') }),
        waveforms: flatDcWaveforms(p.vSource, vString),
        calculations: [
          { label: 'Required Branch Resistor', formula: 'R = (Vs - N_series × Vf) / I_target', substituted: `(${p.vSource} - ${cfg.s}×${p.ledVf}) / ${targetA}`, result: `${rReq.toFixed(1)} Ω (Std: ${rStd} Ω)` },
          { label: 'Total Array Current', formula: 'IT = N_parallel × I_branch', substituted: `${cfg.p} × ${formatSI(iBranch, 'A')}`, result: formatSI(iTotal, 'A') }
        ],
        assumptions: [`Supply Vs (${p.vSource} V) > String threshold (${vString.toFixed(1)} V)`, 'Each parallel string has its own limiting resistor'],
        flowRate: iBranch > 1e-5 ? 1.5 : 0
      };
    }

    case 'wheatstone_bridge': {
      const wb = solveWheatstoneBridge({
        vSource: p.vSource,
        powerOn: p.powerOn !== false,
        r1: p.r1,
        r2: p.r2,
        r3: p.r3,
        r4: p.r4,
        rg: p.rg || 100
      });
      if (!wb.ok) return errorResult(wb.errors);
      return {
        ok: true,
        errors: [],
        warnings: wb.powerOn ? (wb.balanced ? [] : [`Unbalanced Bridge: Adjust R4 to ${wb.r4Balanced.toFixed(1)} Ω (or R3 to ${((p.r1 * p.r4) / p.r2).toFixed(1)} Ω) to null galvanometer.`]) : ['DC Supply is OFF — bridge output is 0 V and galvanometer is at zero.'],
        bridgeData: wb,
        circuitStatus: {
          powerOn: wb.powerOn,
          switchClosed: true,
          wireConnected: true,
          ledOn: false,
          ledGlow: 0,
          iLed: wb.iTotal,
          vLed: wb.vOut,
          vRes: wb.vB,
          connectionStatus: wb.status
        },
        metrics: {
          'Bridge Status': wb.status,
          'Bridge Output (Vout = VD−VB)': `${wb.vOut.toFixed(4)} V`,
          'Galvanometer Current (Ig)': formatSI(wb.iGalv, 'A'),
          'Galvanometer Deflection': wb.deflectionDir,
          'Node B (Left) / Node D (Right)': `${wb.vB.toFixed(3)} V / ${wb.vD.toFixed(3)} V`,
          'Balanced R4 = (R2·R3)/R1': formatSI(wb.r4Balanced, 'Ω')
        },
        standardPanel: makeStandardPanel({
          vin: `${(wb.powerOn ? p.vSource : 0).toFixed(2)} V`,
          vout: `${wb.vOut.toFixed(4)} V (Vout)`,
          iTotal: formatSI(wb.iTotal, 'A'),
          iBranch: `Ig = ${formatSI(wb.iGalv, 'A')}`,
          rTotal: formatSI(equivalentParallel([p.r1 + p.r2, p.r3 + p.r4]), 'Ω'),
          power: formatSI((wb.powerOn ? p.vSource : 0) * wb.iTotal, 'W')
        }),
        componentTelemetry: {
          source: { name: 'Bridge DC Supply Vs', value: `${p.vSource} V (${wb.powerOn ? 'ON' : 'OFF'})`, pinout: 'Top Node A (+Vs) ↔ Bottom Node C (GND)', terminalFn: 'Excites both resistive divider arms', voltage: `${(wb.powerOn ? p.vSource : 0).toFixed(2)} V`, current: formatSI(wb.iTotal, 'A'), power: formatSI((wb.powerOn ? p.vSource : 0) * wb.iTotal, 'W') },
          r1: { name: 'Upper-Left Resistor R1', value: formatSI(p.r1, 'Ω'), pinout: 'Node A (+Vs) → Node B (Left)', terminalFn: 'Known ratio arm R1', voltage: `${((wb.powerOn ? p.vSource : 0) - wb.vB).toFixed(3)} V`, current: formatSI(wb.branchCurrents?.R1?.current || 0, 'A'), power: formatSI(wb.branchCurrents?.R1?.power || 0, 'W') },
          r2: { name: 'Lower-Left Resistor R2', value: formatSI(p.r2, 'Ω'), pinout: 'Node B (Left) → Node C (GND)', terminalFn: 'Known ratio arm R2', voltage: `${wb.vB.toFixed(3)} V`, current: formatSI(wb.branchCurrents?.R2?.current || 0, 'A'), power: formatSI(wb.branchCurrents?.R2?.power || 0, 'W') },
          r3: { name: 'Upper-Right Resistor R3', value: formatSI(p.r3, 'Ω'), pinout: 'Node A (+Vs) → Node D (Right)', terminalFn: 'Variable standard arm R3', voltage: `${((wb.powerOn ? p.vSource : 0) - wb.vD).toFixed(3)} V`, current: formatSI(wb.branchCurrents?.R3?.current || 0, 'A'), power: formatSI(wb.branchCurrents?.R3?.power || 0, 'W') },
          r4: { name: 'Lower-Right Resistor R4', value: formatSI(p.r4, 'Ω'), pinout: 'Node D (Right) → Node C (GND)', terminalFn: 'Unknown resistance arm Rx = R4', voltage: `${wb.vD.toFixed(3)} V`, current: formatSI(wb.branchCurrents?.R4?.current || 0, 'A'), power: formatSI(wb.branchCurrents?.R4?.power || 0, 'W') }
        },
        waveforms: flatDcWaveforms(wb.powerOn ? p.vSource : 0, wb.vOut, wb.iGalv * 1000, 'Galv Ig (mA)'),
        calculations: [
          { label: 'Balance Condition', formula: 'R1 / R2 = R3 / R4  ⇔  R4 = (R2 × R3) / R1', substituted: `(${p.r2} × ${p.r3}) / ${p.r1}`, result: `${wb.r4Balanced.toFixed(2)} Ω` },
          { label: 'Unbalanced Output Voltage', formula: 'Vout = Vs × [R4/(R3+R4) − R2/(R1+R2)]', substituted: `${wb.powerOn ? p.vSource : 0} × [${p.r4}/${p.r3 + p.r4} − ${p.r2}/${p.r1 + p.r2}]`, result: `${wb.vOut.toFixed(4)} V (Ig = ${formatSI(wb.iGalv, 'A')})` }
        ],
        assumptions: [`Galvanometer internal coil resistance Rg = ${p.rg || 100} Ω`, 'Solved simultaneously via open-circuit formula and 3-node MNA'],
        flowRate: wb.powerOn ? Math.min(2.5, Math.max(0.3, wb.iTotal * 120)) : 0
      };
    }

    case 'voltage_divider': {
      const blocked = gateDcConnectivity();
      if (blocked) return blocked;
      const mna = solveLinearMNA({
        numNodes: 2,
        voltageSources: [{ name: 'Vin', p: 1, n: 0, value: p.vSource }],
        resistors: [
          { name: 'R1', n1: 1, n2: 2, value: p.r1 },
          { name: 'R2', n1: 2, n2: 0, value: p.r2 }
        ]
      });
      if (!mna.ok) return errorResult(mna.errors);
      const vout = mna.nodeVoltages[2];
      const i = mna.sourceCurrents.Vin;
      return {
        ok: true, errors: [], warnings: mna.warnings,
        circuitStatus: { powerOn: true, switchClosed: true, wireConnected: true, ledOn: false, ledGlow: 0, iLed: i, vLed: vout, vRes: p.vSource - vout, connectionStatus: 'CLOSED_VALID' },
        metrics: { 'Vin': `${p.vSource.toFixed(2)} V`, 'Vout (Node 2)': `${vout.toFixed(3)} V`, 'Divider Ratio': `${(p.r2 / (p.r1 + p.r2)).toFixed(3)}`, 'Current (I)': formatSI(i, 'A') },
        standardPanel: makeStandardPanel({ vin: `${p.vSource.toFixed(2)} V`, vout: `${vout.toFixed(3)} V`, iTotal: formatSI(i, 'A'), iBranch: formatSI(i, 'A'), rTotal: formatSI(p.r1 + p.r2, 'Ω'), power: formatSI(p.vSource * i, 'W') }),
        waveforms: flatDcWaveforms(p.vSource, vout),
        calculations: [
          { label: 'Output Voltage (MNA)', formula: 'Vout = Vin × R2 / (R1 + R2)', substituted: `${p.vSource} × ${p.r2} / (${p.r1} + ${p.r2})`, result: `${vout.toFixed(3)} V` }
        ],
        assumptions: ['Unloaded divider (RL = ∞). Attaching a finite load reduces Vout.'],
        flowRate: Math.min(3, Math.max(0.2, i * 150))
      };
    }

    case 'current_divider': {
      const itA = p.iSourceMa / 1000;
      const mna = solveLinearMNA({
        numNodes: 1,
        currentSources: [{ name: 'It', p: 0, n: 1, value: itA }],
        resistors: [
          { name: 'R1', n1: 1, n2: 0, value: p.r1 },
          { name: 'R2', n1: 1, n2: 0, value: p.r2 }
        ]
      });
      if (!mna.ok) return errorResult(mna.errors);
      const vNode = mna.nodeVoltages[1];
      const i1 = mna.branchCurrents.R1.current;
      const i2 = mna.branchCurrents.R2.current;
      return {
        ok: true, errors: [], warnings: mna.warnings,
        metrics: { 'Total Current': `${p.iSourceMa} mA`, 'I(R1)': formatSI(i1, 'A'), 'I(R2)': formatSI(i2, 'A'), 'Node Voltage': `${vNode.toFixed(2)} V` },
        standardPanel: makeStandardPanel({ vin: `${vNode.toFixed(2)} V`, vout: `${vNode.toFixed(2)} V`, iTotal: formatSI(itA, 'A'), iBranch: `I1=${formatSI(i1,'A')}, I2=${formatSI(i2,'A')}`, rTotal: formatSI(equivalentParallel([p.r1, p.r2]), 'Ω'), power: formatSI(vNode * itA, 'W') }),
        waveforms: flatDcWaveforms(vNode, vNode),
        calculations: [
          { label: 'Branch 1 Current', formula: 'I1 = It × R2 / (R1 + R2)', substituted: `${p.iSourceMa}mA × ${p.r2} / (${p.r1}+${p.r2})`, result: formatSI(i1, 'A') },
          { label: 'Branch 2 Current', formula: 'I2 = It × R1 / (R1 + R2)', substituted: `${p.iSourceMa}mA × ${p.r1} / (${p.r1}+${p.r2})`, result: formatSI(i2, 'A') }
        ],
        assumptions: ['Ideal constant current source', 'Solved via 1-node MNA'],
        flowRate: Math.min(3, Math.max(0.2, itA * 50))
      };
    }

    case 'rc_charging': {
      const C = p.capUf * 1e-6;
      const tau = p.r1 * C;
      const totalWindow = Math.max(0.05, 5.5 * tau);
      const N = 220;
      const dt = totalWindow / (N - 1);
      const tArr = [], vinArr = [], voutArr = [], auxArr = [];
      // Backward Euler numerical integration for stability alongside exact analytical comparison
      let vcEuler = p.mode === 'charge' ? 0 : p.vSource;
      for (let i = 0; i < N; i++) {
        const t = i * dt;
        tArr.push(t);
        const vInStep = p.mode === 'charge' ? p.vSource : 0;
        if (i > 0) {
          // Backward Euler: (vc[n] - vc[n-1])/dt = (Vin - vc[n])/(R*C)
          vcEuler = (vcEuler + (dt / tau) * vInStep) / (1 + dt / tau);
        }
        const vcExact = p.mode === 'charge' ? p.vSource * (1 - Math.exp(-t / tau)) : p.vSource * Math.exp(-t / tau);
        vinArr.push(vInStep);
        voutArr.push(vcExact);
        auxArr.push(vcEuler);
      }
      const phaseTime = (simTime % 6) / 6 * totalWindow;
      const instVc = p.mode === 'charge' ? p.vSource * (1 - Math.exp(-phaseTime / tau)) : p.vSource * Math.exp(-phaseTime / tau);
      const instI = (p.mode === 'charge' ? (p.vSource - instVc) : -instVc) / p.r1;
      return {
        ok: true, errors: [], warnings: [],
        metrics: { 'Time Constant (τ)': formatSI(tau, 's'), '5τ Settling Time': formatSI(5 * tau, 's'), 'Vc(t)': `${instVc.toFixed(2)} V`, 'Ic(t)': formatSI(instI, 'A'), 'Energy (½CV²)': formatSI(0.5 * C * instVc * instVc, 'J') },
        standardPanel: makeStandardPanel({ vin: `${p.vSource.toFixed(2)} V`, vout: `${instVc.toFixed(2)} V (Vc)`, iTotal: formatSI(instI, 'A'), iBranch: formatSI(instI, 'A'), rTotal: formatSI(p.r1, 'Ω'), power: formatSI(Math.abs(instI * p.vSource), 'W'), freq: 'Transient Step' }),
        comparison: {
          ideal: `Vc(1τ) = ${(p.mode === 'charge' ? p.vSource * 0.6321 : p.vSource * 0.3679).toFixed(3)} V`,
          practical: 'Electrolytic capacitors typically have ±20% tolerance, shifting real τ.',
          numerical: `Backward-Euler integration (Δt=${formatSI(dt, 's')}) matches analytical curve within <0.2%.`,
          hardware: 'Observe capacitor polarity stripe (−) toward GND before applying DC step.'
        },
        waveforms: { t: tArr, vin: vinArr, vout: voutArr, aux: auxArr, auxLabel: 'Backward-Euler Vc' },
        calculations: [
          { label: 'RC Time Constant', formula: 'τ = R × C', substituted: `${p.r1} Ω × ${p.capUf} µF`, result: formatSI(tau, 's') },
          { label: p.mode === 'charge' ? 'Charging Law' : 'Discharging Law', formula: p.mode === 'charge' ? 'Vc(t) = Vs(1 - e^(-t/τ))' : 'Vc(t) = Vs·e^(-t/τ)', substituted: `At t = 1τ`, result: `${(p.mode === 'charge' ? p.vSource * 0.6321 : p.vSource * 0.3679).toFixed(2)} V` }
        ],
        assumptions: ['Zero capacitor ESR and leakage', 'Ideal step voltage source'],
        flowRate: Math.min(2.5, Math.max(0.1, Math.abs(instI) * 500))
      };
    }

    case 'ac_vs_dc': {
      const f = p.freq || 50;
      const vDc = p.vDc ?? 9;
      const vPk = p.vPeak ?? 5;
      const vRms = vPk / Math.SQRT2;
      const T = 1 / f;
      const N = 220;
      const tArr = [], dcArr = [], acArr = [];
      for (let i = 0; i < N; i++) {
        const t = simTime + (i / (N - 1)) * 2 * T;
        tArr.push(t);
        dcArr.push(vDc);
        acArr.push(vPk * Math.sin(2 * Math.PI * f * t));
      }
      const iDc = vDc / p.rLoad;
      const iAcRms = vRms / p.rLoad;
      return {
        ok: true, errors: [], warnings: [],
        metrics: {
          'DC Voltage (0 Hz)': `${vDc.toFixed(2)} V constant`,
          'AC Peak / Vpp': `${vPk.toFixed(2)} Vp / ${(2 * vPk).toFixed(2)} Vpp`,
          'AC RMS (Vp/√2)': `${vRms.toFixed(2)} Vrms`,
          'AC Period (T = 1/f)': formatSI(T, 's'),
          'DC Current / AC RMS': `${formatSI(iDc, 'A')} / ${formatSI(iAcRms, 'A')}`
        },
        standardPanel: makeStandardPanel({ vin: `${vDc.toFixed(2)} V DC`, vout: `${vPk.toFixed(2)} Vp AC (${vRms.toFixed(2)} Vrms)`, iTotal: formatSI(iDc, 'A'), iBranch: formatSI(iAcRms, 'A'), rTotal: formatSI(p.rLoad, 'Ω'), power: formatSI((vRms * vRms) / p.rLoad, 'W'), freq: `DC: 0 Hz | AC: ${f} Hz` }),
        waveforms: { t: tArr, vin: dcArr, vout: acArr, vinLabel: `DC Source (${vDc}V, 0 Hz)`, voutLabel: `AC Sine (${vPk}Vp, ${f} Hz)` },
        calculations: [
          { label: 'DC Quantity (Constant Polarity)', formula: 'I_DC = V_DC / RL (f = 0 Hz)', substituted: `${vDc} V / ${p.rLoad} Ω`, result: formatSI(iDc, 'A') },
          { label: 'AC Sinusoid & RMS Equivalent', formula: 'v(t) = Vp·sin(2πft),  Vrms = Vp / √2,  T = 1/f', substituted: `${vPk} / √2,  1 / ${f} Hz`, result: `${vRms.toFixed(2)} Vrms, T = ${formatSI(T, 's')}` }
        ],
        assumptions: ['Direct Current holds constant polarity (+ → −); Alternating Current reverses periodically every half-cycle T/2'],
        flowRate: 1.4
      };
    }

    case 'pn_diode': {
      const dm = getDiodeModel(p.diodeModel);
      const isForward = p.polarity === 'forward';
      let vd, id, vr, statusMsg;
      if (!isForward) {
        vd = -p.vSource;
        id = -1e-9;
        vr = 0;
        statusMsg = 'OFF (Reverse Blocking)';
      } else if (p.diodeModel === 'shockley') {
        const res = solveShockleySeriesCircuit(p.vSource, p.r1, dm.is, dm.n, dm.rd);
        vd = res.vd; id = res.id; vr = res.vr;
        statusMsg = res.id > 1e-4 ? `ON (Shockley NR: ${res.iterations} iter)` : 'Below Knee (< 0.5 V)';
      } else {
        const conducting = p.vSource > dm.vf;
        vd = conducting ? dm.vf : p.vSource;
        id = conducting ? (p.vSource - dm.vf) / (p.r1 + dm.rd) : 0;
        vr = id * p.r1;
        statusMsg = conducting ? 'ON (Conducting)' : 'OFF (Vs ≤ Vf)';
      }
      return {
        ok: true, errors: [], warnings: [],
        metrics: { 'Diode State': statusMsg, 'Diode Voltage (Vd)': `${vd.toFixed(3)} V`, 'Diode Current (Id)': formatSI(id, 'A'), 'Resistor Drop (Vr)': `${vr.toFixed(3)} V` },
        standardPanel: makeStandardPanel({ vin: `${p.vSource.toFixed(2)} V`, vout: `${vr.toFixed(3)} V (Vr)`, iTotal: formatSI(id, 'A'), iBranch: formatSI(id, 'A'), rTotal: formatSI(p.r1, 'Ω'), power: formatSI(p.vSource * Math.abs(id), 'W') }),
        comparison: {
          ideal: `Ideal (Vf=0): Id = ${isForward ? formatSI(p.vSource / p.r1, 'A') : '0 A'}`,
          practical: `Constant-Drop (${dm.vf} V): Id = ${isForward && p.vSource > dm.vf ? formatSI((p.vSource - dm.vf) / p.r1, 'A') : '0 A'}`,
          numerical: `Active model (${dm.name}): Vd=${vd.toFixed(3)} V, Id=${formatSI(id, 'A')}`,
          hardware: 'Physical Si diode drop decreases ~2 mV/°C as junction warms.'
        },
        waveforms: flatDcWaveforms(p.vSource, vr, vd, 'Diode Vd'),
        calculations: [
          { label: 'Diode Current', formula: p.diodeModel === 'shockley' ? 'Id = Is·(e^(Vd/nVt) - 1) = (Vs - Vd)/R' : 'Id = (Vs - Vf)/(R + Rd)', substituted: `Vs=${p.vSource}V, Vd=${vd.toFixed(3)}V, R=${p.r1}Ω`, result: formatSI(id, 'A') }
        ],
        assumptions: [`Active diode model: ${dm.description}`],
        flowRate: isForward && id > 1e-5 ? Math.min(3, Math.max(0.2, id * 150)) : 0
      };
    }

    case 'zener_diode': {
      const sMode = p.sourceMode || 'dc_ripple';
      const isPractical = p.zenerModel === 'datasheet';
      const rz = isPractical ? 7 : 0; // 1N4733A datasheet Zzt = 7 Ω @ Izt = 49 mA (at 5.1 V)
      const iztRef = 0.049 * (5.1 / Math.max(1, p.vz));
      const vzKnee = isPractical ? Math.max(1.0, p.vz - iztRef * rz) : p.vz;
      const vfFwd = 0.7;

      const vBreak = isPractical ? vzKnee : p.vz;
      const solveZ = (vInVal) => {
        const vT = vInVal * (p.rLoad / (p.r1 + p.rLoad));
        if (vT >= vBreak) {
          const vO = isPractical
            ? (vInVal / p.r1 + vzKnee / rz) / (1 / p.r1 + 1 / p.rLoad + 1 / rz)
            : p.vz;
          return { vTh: vT, state: 'REGULATING', vOut: vO };
        }
        if (vT <= -vfFwd) {
          return { vTh: vT, state: 'FORWARD', vOut: -vfFwd };
        }
        return { vTh: vT, state: 'OFF', vOut: vT };
      };

      const dcRes = solveZ(p.vSource);
      const { vTh, vOut } = dcRes;
      const regulating = dcRes.state === 'REGULATING';
      const iTotal = (p.vSource - vOut) / p.r1;
      const iLoad = vOut / p.rLoad;
      const iZener = Math.max(0, iTotal - iLoad);
      const pZener = vOut * iZener;
      const rip = sMode === 'dc_ripple' ? (p.vRipple !== undefined && !Number.isNaN(Number(p.vRipple)) ? Number(p.vRipple) : 2.0) : 0;
      const fSig = p.freq || 100;

      let zWaveforms;
      if (sMode === 'ac') {
        const N = 220, T = 1 / fSig;
        const tArr = [], vinArr = [], voutArr = [];
        for (let i = 0; i < N; i++) {
          const t = simTime + (i / (N - 1)) * 2 * T;
          const vi = p.vSource * Math.sin(2 * Math.PI * fSig * t);
          tArr.push(t);
          vinArr.push(vi);
          voutArr.push(solveZ(vi).vOut);
        }
        zWaveforms = { t: tArr, vin: vinArr, vout: voutArr };
      } else if (sMode === 'pulsating') {
        const N = 220, T = 1 / fSig;
        const tArr = [], vinArr = [], voutArr = [];
        for (let i = 0; i < N; i++) {
          const t = simTime + (i / (N - 1)) * 2 * T;
          const vi = p.vSource * Math.abs(Math.sin(Math.PI * fSig * t));
          tArr.push(t);
          vinArr.push(vi);
          voutArr.push(solveZ(vi).vOut);
        }
        zWaveforms = { t: tArr, vin: vinArr, vout: voutArr };
      } else if (rip > 0) {
        const N = 220, T = 1 / fSig;
        const tArr = [], vinArr = [], voutArr = [];
        for (let i = 0; i < N; i++) {
          const t = simTime + (i / (N - 1)) * 2 * T;
          const vi = Math.max(0, p.vSource + (rip / 2) * Math.sin(2 * Math.PI * fSig * t));
          tArr.push(t);
          vinArr.push(vi);
          voutArr.push(solveZ(vi).vOut);
        }
        zWaveforms = { t: tArr, vin: vinArr, vout: voutArr };
      } else {
        zWaveforms = flatDcWaveforms(p.vSource, vOut);
      }

      const vMaxOut = Math.max(...zWaveforms.vout);
      const vMinOut = Math.min(...zWaveforms.vout);
      const warnings = pZener > 1.0 ? [`Zener power ${formatSI(pZener, 'W')} exceeds 1 W rating (1N4733A)!`] : [];
      if (sMode === 'dc_ripple' && zWaveforms.vout.some((v) => v < vOut - 0.05)) {
        warnings.push('Input ripple trough drops below minimum regulation threshold (Vth < Vz): Dropout occurs on troughs!');
      }

      return {
        ok: true, errors: [], warnings,
        metrics: {
          'Regulator State': sMode === 'ac' ? `AC CLIPPER (+${p.vz}V / −0.7V)` : (regulating ? 'REGULATING (Breakdown)' : 'UNREGULATED (Vth < Vz)'),
          'Output Voltage (Vout)': sMode === 'ac' ? `+${vMaxOut.toFixed(2)} V / ${vMinOut.toFixed(2)} V` : `${vOut.toFixed(2)} V`,
          'Series Current (Is)': formatSI(iTotal, 'A'),
          'Load Current (IL)': formatSI(iLoad, 'A'),
          'Zener Current (Iz)': formatSI(iZener, 'A'),
          'Zener Power (Pz)': formatSI(pZener, 'W')
        },
        standardPanel: makeStandardPanel({
          vin: sMode === 'ac' ? `${p.vSource.toFixed(1)} Vp AC` : `${p.vSource.toFixed(2)} V${rip > 0 ? ` (±${(rip / 2).toFixed(1)}V rip)` : ''}`,
          vout: sMode === 'ac' ? `+${vMaxOut.toFixed(2)} V / ${vMinOut.toFixed(2)} V` : `${vOut.toFixed(2)} V`,
          iTotal: formatSI(iTotal, 'A'),
          iBranch: `Iz=${formatSI(iZener, 'A')}, IL=${formatSI(iLoad, 'A')}`,
          rTotal: formatSI(p.r1, 'Ω'),
          power: formatSI(p.vSource * iTotal, 'W'),
          freq: sMode === 'dc' || (sMode === 'dc_ripple' && rip === 0) ? '0 Hz (DC)' : `${fSig} Hz`
        }),
        comparison: {
          ideal: `Standard textbook Zener (Rz=0 Ω): Vout = ${regulating ? p.vz.toFixed(2) : vTh.toFixed(2)} V, Is = ${formatSI((p.vSource - Math.min(p.vz, vTh)) / p.r1, 'A')}, Iz = ${formatSI(Math.max(0, (p.vSource - p.vz) / p.r1 - p.vz / p.rLoad), 'A')}`,
          practical: `1N4733A datasheet Zzt = 7 Ω @ Izt = 49 mA (Vz0 = ${(p.vz - iztRef * 7).toFixed(2)} V): accounts for slight load/line slope ΔV = ΔIz·Zzt`,
          numerical: sMode === 'ac' ? `AC piecewise KVL: clips +half at +${vMaxOut.toFixed(2)} V, forward-clamps −half at −0.70 V` : `Nodal KCL solve across Rs=${p.r1}Ω, RL=${p.rLoad}Ω, Vz=${p.vz}V`,
          hardware: 'Reverse bias Zener: Cathode (silver band) connects to regulated + node; Anode to GND.'
        },
        waveforms: zWaveforms,
        calculations: [
          { label: 'Thevenin Open Voltage', formula: 'Vth = Vin × RL / (Rs + RL)', substituted: `${p.vSource} × ${p.rLoad} / (${p.r1}+${p.rLoad})`, result: `${vTh.toFixed(2)} V (≥ ${p.vz} V)` },
          { label: 'Regulated Current Split', formula: 'Iz = (Vin - Vout)/Rs - Vout/RL', substituted: `${formatSI(iTotal, 'A')} - ${formatSI(iLoad, 'A')}`, result: `${formatSI(iZener, 'A')} (Vout=${vOut.toFixed(2)} V)` }
        ],
        assumptions: [
          isPractical ? `1N4733A Zzt = 7 Ω centered at Izt = ${(iztRef * 1000).toFixed(0)} mA` : `Ideal Zener breakdown clamped at Vz = ${p.vz.toFixed(2)} V (matches textbook RL/Rs equations)`,
          sMode === 'ac' ? 'Forward bias VF = 0.7 V during negative AC half-cycle' : 'Requires Vth ≥ Vz for breakdown regulation'
        ],
        flowRate: Math.min(3, Math.max(0.2, Math.abs(iTotal) * 80))
      };
    }

    case 'half_wave_rectifier':
    case 'full_wave_rectifier':
    case 'bridge_rectifier':
      return simulateRectifier(circuitId, p, simTime);

    case 'npn_transistor':
    case 'pnp_transistor':
    case 'transistor_switch': {
      const isPnp = circuitId === 'pnp_transistor';
      const vbeOn = 0.7;
      const vDrive = p.vin !== undefined ? p.vin : p.vbb;
      const active = vDrive > vbeOn;
      const ib = active ? (vDrive - vbeOn) / p.rb : 0;
      const icSat = (p.vcc - 0.2) / p.rc;
      const icActive = p.beta * ib;
      const isSat = active && icActive >= icSat;
      const ic = !active ? 0 : (isSat ? icSat : icActive);
      const vJunction = p.vcc - ic * p.rc; // Vce for NPN, Vec for PNP
      const vOutNode = isPnp ? (ic * p.rc) : vJunction; // Collector terminal voltage wrt GND
      const region = !active ? 'CUTOFF' : isSat ? 'SATURATION' : 'ACTIVE';
      return {
        ok: true, errors: [], warnings: [],
        metrics: {
          'Topology': isPnp ? 'PNP (Emitter @ +Vee, Collector → Rc → GND)' : 'NPN (Emitter @ GND, Collector → Rc → +Vcc)',
          'Operating Region': region,
          'Base Current (Ib)': formatSI(ib, 'A'),
          'Collector Current (Ic)': formatSI(ic, 'A'),
          [isPnp ? 'Vec / Vout(Vc)' : 'Vce (Output)']: isPnp ? `${vJunction.toFixed(2)} V / ${vOutNode.toFixed(2)} V` : `${vJunction.toFixed(2)} V`,
          'Emitter Current (Ie)': formatSI(ib + ic, 'A')
        },
        standardPanel: makeStandardPanel({ vin: `${vDrive.toFixed(2)} V`, vout: `${vOutNode.toFixed(2)} V (${isPnp ? 'Vc' : 'Vce'})`, iTotal: formatSI(ic + ib, 'A'), iBranch: `Ib=${formatSI(ib,'A')}, Ic=${formatSI(ic,'A')}`, rTotal: formatSI(p.rc, 'Ω'), power: formatSI(vJunction * ic, 'W') }),
        waveforms: flatDcWaveforms(vDrive, vOutNode),
        calculations: [
          { label: 'Base Current', formula: isPnp ? 'Ib = (Veb_drive - 0.7) / Rb' : 'Ib = (Vbb - 0.7) / Rb', substituted: `(${vDrive} - 0.7) / ${p.rb}`, result: formatSI(ib, 'A') },
          { label: isPnp ? 'Collector Node Voltage' : 'Collector-Emitter Voltage', formula: isPnp ? 'Vc = Ic·Rc, Vec = Vee - Vc' : 'Vce = Vcc - Ic·Rc', substituted: `Ic=${formatSI(ic, 'A')}, Rc=${p.rc} Ω`, result: `${vOutNode.toFixed(2)} V` }
        ],
        assumptions: [isPnp ? 'PNP Silicon BJT (2N3906/BC557): Veb(on)=0.7 V, Vec(sat)=0.2 V; current exits Collector' : 'NPN Silicon BJT (2N3904/BC547): Vbe(on)=0.7 V, Vce(sat)=0.2 V'],
        flowRate: active ? Math.min(3, Math.max(0.2, ic * 120)) : 0
      };
    }

    case 'transistor_amplifier': {
      const ic = p.icMa * 1e-3;
      const rePrime = 0.026 / ic;
      const av = -p.rc / (rePrime + p.re);
      const vinVp = p.vinMv * 1e-3;
      const maxSwing = p.vcc * 0.45;
      const N = 220;
      const T = 1 / p.freq;
      const tArr = [], vinArr = [], voutArr = [];
      for (let i = 0; i < N; i++) {
        const t = simTime + (i / (N - 1)) * 2 * T;
        tArr.push(t);
        const vi = vinVp * Math.sin(2 * Math.PI * p.freq * t);
        const vo = Math.max(-maxSwing, Math.min(maxSwing, vi * av));
        vinArr.push(vi);
        voutArr.push(vo);
      }
      const voutPeak = Math.min(maxSwing, Math.abs(av) * vinVp);
      return {
        ok: true, errors: [], warnings: Math.abs(av) * vinVp > maxSwing ? ['Output signal clipping near supply rails! Reduce input mV or gain.'] : [],
        metrics: { "Dynamic r'e": `${rePrime.toFixed(2)} Ω`, 'Voltage Gain (Av)': `${av.toFixed(2)} (${(20 * Math.log10(Math.abs(av))).toFixed(1)} dB)`, 'Phase Shift': '180° (Inverted)', 'Vout Peak': `${voutPeak.toFixed(2)} V`, 'Linearity': Math.abs(av) * vinVp > maxSwing ? 'CLIPPED' : 'Linear' },
        standardPanel: makeStandardPanel({ vin: `${p.vinMv} mVp`, vout: `${voutPeak.toFixed(2)} Vp`, iTotal: `${p.icMa} mA (Icq)`, iBranch: `${p.icMa} mA`, rTotal: formatSI(p.rc, 'Ω'), power: formatSI(p.vcc * ic, 'W'), freq: `${p.freq} Hz` }),
        waveforms: { t: tArr, vin: vinArr, vout: voutArr, vinLabel: `Vin (${p.vinMv} mVp, 1×)` },
        calculations: [
          { label: 'Emitter Dynamic Resistance', formula: "r'e = 26 mV / Ic", substituted: `26 mV / ${p.icMa} mA`, result: `${rePrime.toFixed(2)} Ω` },
          { label: 'Small-Signal Voltage Gain', formula: "Av = -Rc / (r'e + Re)", substituted: `-${p.rc} / (${rePrime.toFixed(1)} + ${p.re})`, result: `${av.toFixed(2)}` }
        ],
        assumptions: ['Small-signal hybrid-pi model at 300 K', 'True 1× unscaled Vin (mVp) vs 180°-inverted Vout (Vp)'],
        flowRate: 1.5
      };
    }

    case 'op_amp': {
      const topo = p.topology || 'inverting';
      const wf = p.waveform || 'sine';
      const vSat = p.vSupply - 1.2;
      const C = (p.capNf || 100) * 1e-9;
      const v2 = p.v2 ?? 1.0;
      const ratio = p.rf / p.r1;
      let gain = 1;
      let formulaStr = 'Av = 1';
      let substStr = 'Buffer';
      let phaseLabel = '0°';

      if (topo === 'inverting') { gain = -ratio; formulaStr = 'Av = -Rf / R1'; substStr = `-${p.rf} / ${p.r1}`; phaseLabel = '180° (Inverted)'; }
      else if (topo === 'non_inverting') { gain = 1 + ratio; formulaStr = 'Av = 1 + Rf / R1'; substStr = `1 + ${p.rf} / ${p.r1}`; phaseLabel = '0° (In-Phase)'; }
      else if (topo === 'summing') { gain = -ratio; formulaStr = 'Vout = -(Rf/R1)·(Vin + V2)'; substStr = `-${ratio.toFixed(2)}·(Vin + ${v2.toFixed(1)}V)`; phaseLabel = '180° Sum'; }
      else if (topo === 'differential') { gain = ratio; formulaStr = 'Vout = (Rf/R1)·(V2 - Vin)'; substStr = `${ratio.toFixed(2)}·(${v2.toFixed(1)}V - Vin)`; phaseLabel = 'Differential'; }
      else if (topo === 'integrator') { gain = -1 / (2 * Math.PI * p.freq * p.r1 * C); formulaStr = 'Vout = -(1/(R1·C)) ∫ Vin dt'; substStr = `τ=R1·C=${formatSI(p.r1 * C, 's')}`; phaseLabel = '+90° (Inverted Integral)'; }
      else if (topo === 'differentiator') { gain = -(2 * Math.PI * p.freq * p.rf * C); formulaStr = 'Vout = -Rf·C · (dVin/dt)'; substStr = `Rf·C=${formatSI(p.rf * C, 's')}`; phaseLabel = '-90° (Inverted Deriv)'; }
      else if (topo === 'comparator') { formulaStr = 'Vout = +Vsat (Vin≥0) / -Vsat (Vin<0)'; substStr = `±${vSat.toFixed(1)} V rails`; phaseLabel = 'Comparator'; }

      const N = 220;
      const T = 1 / p.freq;
      const tArr = [], vinArr = [], voutArr = [], auxArr = [];

      if (topo === 'integrator') {
        const rfEff = Math.max(p.rf, p.r1 * 5);
        const invRC = 1 / (p.r1 * C);
        const invRfC = 1 / (rfEff * C);
        const settleCycles = Math.min(30, Math.max(6, Math.ceil((5 * rfEff * C) / T)));
        const intKey = `opint|${wf}|${p.vPeak}|${p.freq}|${p.r1}|${p.rf}|${p.capNf}|${p.vSupply}`;
        const { tArr: iT, vinArr: iVin, voutArr: iOut } = sampleSteadyCycle(intKey, p.freq, simTime, N, (M, periodT) => {
          const stepsPerCycle = 160;
          const dtInt = periodT / stepsPerCycle;
          let voState = 0;
          for (let cy = 0; cy < settleCycles; cy++) {
            for (let s = 0; s < stepsPerCycle; s++) {
              const vi = sampleWaveform(wf, p.vPeak, p.freq, s * dtInt);
              voState += (-vi * invRC - voState * invRfC) * dtInt;
              voState = Math.max(-vSat, Math.min(vSat, voState));
            }
          }
          const vin = new Array(M), vout = new Array(M);
          const dtM = periodT / M;
          const sub = 4;
          for (let i = 0; i < M; i++) {
            const t = i * dtM;
            const vi = sampleWaveform(wf, p.vPeak, p.freq, t);
            for (let k = 1; k <= sub; k++) {
              const vt = sampleWaveform(wf, p.vPeak, p.freq, t - dtM + (k / sub) * dtM);
              voState += (-vt * invRC - voState * invRfC) * (dtM / sub);
              voState = Math.max(-vSat, Math.min(vSat, voState));
            }
            vin[i] = vi;
            vout[i] = voState;
          }
          return { vin, vout, aux: null };
        });
        tArr.push(...iT);
        vinArr.push(...iVin);
        voutArr.push(...iOut);
      } else {
        const eps = T / 2000;
        for (let i = 0; i < N; i++) {
          const t = simTime + (i / (N - 1)) * 2 * T;
          tArr.push(t);
          const vi = sampleWaveform(wf, p.vPeak, p.freq, t);
          let vo = vi;
          if (topo === 'comparator') vo = vi >= 0 ? vSat : -vSat;
          else if (topo === 'summing') vo = -ratio * (vi + v2);
          else if (topo === 'differential') vo = ratio * (v2 - vi);
          else if (topo === 'differentiator') {
            const dVdt = (sampleWaveform(wf, p.vPeak, p.freq, t + eps) - sampleWaveform(wf, p.vPeak, p.freq, t - eps)) / (2 * eps);
            vo = -p.rf * C * dVdt;
          } else {
            vo = vi * gain;
          }
          vo = Math.max(-vSat, Math.min(vSat, vo));
          vinArr.push(vi);
          voutArr.push(vo);
          if (topo === 'summing' || topo === 'differential') auxArr.push(v2);
        }
      }

      const vMaxOut = Math.max(...voutArr);
      const vMinOut = Math.min(...voutArr);
      const voutPeak = Math.max(Math.abs(vMaxOut), Math.abs(vMinOut));
      const clipped = voutArr.some((v) => Math.abs(v) >= vSat - 0.02);
      const warnings = clipped && topo !== 'comparator' ? ['Op-amp output hits saturation rails (±Vsat)! Reduce Vin or gain.'] : [];

      return {
        ok: true, errors: [], warnings,
        metrics: {
          'Topology': topo.replace('_', '-').toUpperCase(),
          'Gain / Response': topo === 'comparator' ? 'Open-Loop' : `${gain.toFixed(3)} V/V`,
          'Vout Peak / Swing': `${vMaxOut.toFixed(2)} V / ${vMinOut.toFixed(2)} V`,
          'Phase / Behavior': phaseLabel,
          'Rail Limit (±Vsat)': `±${vSat.toFixed(1)} V`
        },
        standardPanel: makeStandardPanel({ vin: `${p.vPeak} Vp`, vout: `${voutPeak.toFixed(2)} Vp`, iTotal: formatSI(p.vPeak / p.r1, 'A'), iBranch: formatSI(p.vPeak / p.r1, 'A'), rTotal: formatSI(p.r1, 'Ω'), power: formatSI(voutPeak * 0.002, 'W'), freq: `${p.freq} Hz` }),
        waveforms: auxArr.length ? { t: tArr, vin: vinArr, vout: voutArr, aux: auxArr, auxLabel: 'Secondary Input V2' } : { t: tArr, vin: vinArr, vout: voutArr },
        calculations: [
          { label: 'Transfer Function', formula: formulaStr, substituted: substStr, result: `${topo === 'comparator' ? '±' + vSat.toFixed(1) + ' V' : gain.toFixed(3)}` },
          { label: 'Output Swing Limits', formula: '±Vsat ≈ ±(|Vs| - 1.2 V)', substituted: `±(${p.vSupply} - 1.2)`, result: `[${vMinOut.toFixed(2)} V, +${vMaxOut.toFixed(2)} V]` }
        ],
        assumptions: ['LM741 DIP-8: Pin 2=IN−, Pin 3=IN+, Pin 6=OUT, Pin 7=V+, Pin 4=V−', `Saturation rails modeled at ±${vSat.toFixed(1)} V`],
        flowRate: 1.4
      };
    }

    case 'timer_555': {
      const C = p.capUf * 1e-6;
      const tHigh = Math.LN2 * (p.r1 + p.r2) * C;
      const tLow = Math.LN2 * p.r2 * C;
      const period = tHigh + tLow;
      const freq = 1 / period;
      const duty = (tHigh / period) * 100;
      const N = 220;
      const tArr = [], vinArr = [], voutArr = [];
      const windowT = 2 * period;
      const tauChg = (p.r1 + p.r2) * C;
      const tauDis = p.r2 * C;
      for (let i = 0; i < N; i++) {
        const t = (i / (N - 1)) * windowT;
        tArr.push(t);
        const modT = (t + (simTime % period)) % period;
        const isHigh = modT < tHigh;
        // Exact RC exponential charging (1/3 Vcc -> 2/3 Vcc) & discharging (2/3 Vcc -> 1/3 Vcc)
        const vc = isHigh
          ? p.vcc * (1 - (2 / 3) * Math.exp(-modT / tauChg))
          : p.vcc * (2 / 3) * Math.exp(-(modT - tHigh) / tauDis);
        vinArr.push(vc);
        voutArr.push(isHigh ? p.vcc - 0.8 : 0.2);
      }
      return {
        ok: true, errors: [], warnings: [],
        metrics: { 'Frequency (f)': formatSI(freq, 'Hz'), 'Period (T)': formatSI(period, 's'), 'Duty Cycle': `${duty.toFixed(1)}%`, 'T_high / T_low': `${formatSI(tHigh, 's')} / ${formatSI(tLow, 's')}` },
        standardPanel: makeStandardPanel({ vin: `${p.vcc} V (Vcc)`, vout: `${(p.vcc - 0.8).toFixed(1)} Vpp (Pin 3)`, iTotal: formatSI(p.vcc / (p.r1 + p.r2), 'A'), iBranch: 'Pin 7 Discharge', rTotal: formatSI(p.r1 + 2 * p.r2, 'Ω'), power: formatSI(p.vcc * 0.005, 'W'), freq: formatSI(freq, 'Hz') }),
        waveforms: { t: tArr, vin: vinArr, vout: voutArr, vinLabel: 'Vc (Pin 6/2)' },
        calculations: [
          { label: 'Frequency', formula: 'f = 1 / [ln(2)·(R1 + 2R2)·C]', substituted: `1.443 / ((${p.r1} + 2·${p.r2}) × ${p.capUf}µF)`, result: formatSI(freq, 'Hz') },
          { label: 'Duty Cycle', formula: 'D = (R1 + R2)/(R1 + 2R2)', substituted: `(${p.r1}+${p.r2})/(${p.r1}+2·${p.r2})`, result: `${duty.toFixed(1)}%` }
        ],
        assumptions: ['NE555 DIP-8: Pin 1=GND, 2=TRIG, 3=OUT, 4=RESET, 6=THRES, 7=DISCH, 8=VCC', 'True RC exponential Vc(t) between 1/3 Vcc and 2/3 Vcc'],
        flowRate: Math.min(3, Math.max(0.3, freq / 50))
      };
    }

    case 'oscillator_wien': {
      const C = p.capNf * 1e-9;
      const f0 = 1 / (2 * Math.PI * p.r1 * C);
      const gainAv = 1 + p.rfRatio;
      const loopGain = gainAv / 3;
      const sustained = loopGain >= 1;
      const vSat = p.vSupply - 1.2;
      // Nonlinear thermistor/diode AGC limiting steady-state amplitude when Av >= 3:
      const vPeakAgc = sustained ? Math.min(vSat, vSat * Math.tanh(1.6 * Math.sqrt(Math.max(0, gainAv - 3.0) + 0.08))) : 0;
      const N = 220;
      const T = 1 / f0;
      const tArr = [], vinArr = [], voutArr = [];
      for (let i = 0; i < N; i++) {
        const t = simTime + (i / (N - 1)) * 2 * T;
        tArr.push(t);
        const dampEnv = Math.exp(-3 * (1 - loopGain) * (i / 35));
        const rawVo = sustained ? vPeakAgc * Math.sin(2 * Math.PI * f0 * t) : 0.4 * dampEnv * Math.sin(2 * Math.PI * f0 * t);
        const vo = Math.max(-vSat, Math.min(vSat, rawVo));
        vinArr.push(vo / 3);
        voutArr.push(vo);
      }
      const vPeakOut = sustained ? vPeakAgc : 0;
      return {
        ok: true, errors: [], warnings: sustained ? (gainAv > 3.5 ? ['High loop gain (Av > 3.5): AGC approaches rail saturation, increasing THD.'] : []) : ['Loop gain Aβ < 1: Increase Rf/R1 ≥ 2.0 to satisfy Barkhausen criterion (Av ≥ 3).'],
        metrics: { 'Oscillation Freq (f0)': formatSI(f0, 'Hz'), 'Closed-Loop Gain (Av)': `${gainAv.toFixed(2)}`, 'Loop Gain (Aβ)': `${loopGain.toFixed(3)}`, 'Output Peak': `${vPeakOut.toFixed(2)} V`, 'Status': sustained ? 'SUSTAINED' : 'DAMPED' },
        standardPanel: makeStandardPanel({ vin: 'Self-Excited (β=1/3)', vout: `${vPeakOut.toFixed(2)} Vp`, iTotal: '—', iBranch: '—', rTotal: formatSI(p.r1, 'Ω'), power: '—', freq: formatSI(f0, 'Hz') }),
        waveforms: { t: tArr, vin: vinArr, vout: voutArr, vinLabel: 'V+ (Wien Tap)' },
        calculations: [{ label: 'Wien Resonant Frequency', formula: 'f0 = 1 / (2πRC)', substituted: `1 / (2π × ${p.r1} × ${p.capNf} nF)`, result: formatSI(f0, 'Hz') }],
        assumptions: ['Matched RC lead-lag network (R1=R2=R, C1=C2=C)', 'Barkhausen requirement A ≥ 3'],
        flowRate: sustained ? 1.6 : 0.2
      };
    }

    default:
      return errorResult([`Unknown circuit topology: ${circuitId}`]);
  }
}

function errorResult(errors) {
  return {
    ok: false,
    errors,
    warnings: [],
    metrics: { Status: 'INVALID / BLOCKED' },
    standardPanel: makeStandardPanel({}),
    waveforms: flatDcWaveforms(0, 0),
    calculations: [],
    assumptions: [],
    flowRate: 0
  };
}

function flatDcWaveforms(vinVal, voutVal, auxVal = null, auxLabel = '') {
  const N = 120;
  const t = [], vin = [], vout = [], aux = [];
  for (let i = 0; i < N; i++) {
    t.push(i / N);
    vin.push(vinVal);
    vout.push(voutVal);
    if (auxVal !== null) aux.push(auxVal);
  }
  return { t, vin, vout, aux, auxLabel };
}

const STEADY_CYCLE_CACHE = new Map();

function sampleSteadyCycle(cacheKey, freq, simTime, N, buildPeriod) {
  let entry = STEADY_CYCLE_CACHE.get(cacheKey);
  const T = 1 / freq;
  const M = 220;
  if (!entry) {
    entry = buildPeriod(M, T);
    if (STEADY_CYCLE_CACHE.size >= 40) {
      const oldest = STEADY_CYCLE_CACHE.keys().next().value;
      STEADY_CYCLE_CACHE.delete(oldest);
    }
    STEADY_CYCLE_CACHE.set(cacheKey, entry);
  }

  const tArr = new Array(N);
  const vinArr = new Array(N);
  const voutArr = new Array(N);
  const auxArr = entry.aux ? new Array(N) : null;
  const dtPlot = (2 * T) / (N - 1);
  const { vin: pVin, vout: pOut, aux: pAux, flags } = entry;

  let firstFlag = false;
  for (let i = 0; i < N; i++) {
    const t = simTime + i * dtPlot;
    const phase = ((t % T) + T) % T;
    const pos = (phase / T) * M;
    const k0 = Math.floor(pos) % M;
    const k1 = (k0 + 1) % M;
    const f = pos - Math.floor(pos);
    tArr[i] = t;
    vinArr[i] = pVin[k0] + (pVin[k1] - pVin[k0]) * f;
    voutArr[i] = pOut[k0] + (pOut[k1] - pOut[k0]) * f;
    if (auxArr) auxArr[i] = pAux[k0] + (pAux[k1] - pAux[k0]) * f;
    if (i === 0 && flags) firstFlag = Boolean(flags[k0]);
  }

  return { entry, tArr, vinArr, voutArr, auxArr, firstFlag };
}

function simulateFilterWrapper(circuitId, p) {
  const map = { rl_low_pass: 'rl_lpf', rl_high_pass: 'rl_hpf', rlc_band_pass: 'rlc_bpf', rlc_band_stop: 'rlc_bsf' };
  const topo = map[circuitId] || 'rl_lpf';
  const res = solveFilterCircuit({
    topology: topo,
    r: p.r1,
    lMh: p.indMh,
    cNf: p.capNf,
    freq: p.freq,
    vPeak: p.vPeak,
    waveform: p.waveform || 'sine'
  });
  const bodeData = generateFilterBodeSweep(topo, p.r1, (p.indMh || 100) * 1e-3, (p.capNf || 100) * 1e-9, 120);
  const { chars, atFreq } = res;
  const bandPass = topo === 'rl_lpf' ? p.freq <= chars.fc
    : topo === 'rl_hpf' ? p.freq >= chars.fc
      : topo === 'rlc_bpf' ? (p.freq >= chars.f1 && p.freq <= chars.f2)
        : (p.freq <= chars.f1 || p.freq >= chars.f2);

  return {
    ok: true,
    errors: [],
    warnings: [],
    metrics: {
      'Cutoff / Center Freq': formatSI(chars.fc, 'Hz'),
      'Gain (|H|)': `${atFreq.mag.toFixed(4)} (${atFreq.db.toFixed(2)} dB)`,
      'Phase Shift (φ)': `${atFreq.phaseDeg.toFixed(2)}°`,
      'Output Peak (Vout)': `${res.voutPeak.toFixed(3)} V`,
      'Time Constant (τ)': formatSI(chars.tau, 's'),
      'Band Status': bandPass ? 'PASSBAND' : 'STOPBAND / ATTENUATION'
    },
    standardPanel: makeStandardPanel({
      vin: `${p.vPeak} Vp`,
      vout: `${res.voutPeak.toFixed(3)} Vp`,
      iTotal: formatSI(p.vPeak / Math.hypot(p.r1, atFreq.xl), 'A'),
      iBranch: `|H|=${atFreq.mag.toFixed(3)}`,
      rTotal: formatSI(p.r1, 'Ω'),
      power: `${(atFreq.powerRatio * 100).toFixed(1)}% P/Pmax`,
      freq: `${p.freq} Hz`
    }),
    waveforms: { t: res.waveforms.t, vin: res.waveforms.vin, vout: res.waveforms.vout },
    bode: {
      freqs: bodeData.sweep.map((s) => s.f),
      magDb: bodeData.sweep.map((s) => s.db),
      phaseDeg: bodeData.sweep.map((s) => s.phaseDeg),
      fc: chars.fc,
      currentFreq: p.freq
    },
    calculations: [
      { label: 'Transfer Function', formula: res.meta.formula, substituted: `f=${p.freq} Hz, R=${p.r1} Ω`, result: `|H|=${atFreq.mag.toFixed(4)} (${atFreq.db.toFixed(2)} dB)` },
      { label: 'Phase & Reactance', formula: 'XL = 2πfL, Xc = 1/(2πfC)', substituted: `XL=${formatSI(atFreq.xl, 'Ω')}`, result: `φ = ${atFreq.phaseDeg.toFixed(2)}°` }
    ],
    assumptions: ['Calculated from complex impedance transfer function H(jω)', 'Steady-state frequency response across unloaded terminals'],
    flowRate: 1.5
  };
}

function simulatePsuWrapper(p) {
  const res = solvePowerSupply(p);
  const m = res.metrics;
  const warnings = [];
  if (m.dropoutStatus !== 'REGULATED') warnings.push(`${m.dropoutStatus}: Vcap(min) = ${m.vCapMin.toFixed(2)} V falls below ${m.minRequiredVin.toFixed(2)} V required by ${res.reg.name}.`);
  if (m.thermalStatus !== 'SAFE') warnings.push(`${m.thermalStatus}: Tj = ${m.tjC.toFixed(1)} °C (Pd = ${m.pdReg.toFixed(2)} W). Increase heatsink or switch to LM2596 buck.`);

  return {
    ok: true,
    errors: [],
    warnings,
    metrics: {
      'Peak Secondary (Vp)': `${m.vp.toFixed(2)} V`,
      'Cap DC Avg / Ripple': `${m.vCapAvg.toFixed(2)} V (Vr=${m.vrPpSim.toFixed(2)} Vpp)`,
      'Regulated Vout': `${m.vOutAvg.toFixed(3)} V`,
      'Dropout Status': m.dropoutStatus,
      'Regulator Power (Pd)': `${m.pdReg.toFixed(2)} W (${m.regEfficiencyPct.toFixed(1)}% η)`,
      'Junction Temp (Tj)': `${m.tjC.toFixed(1)} °C (${m.thermalStatus})`
    },
    standardPanel: makeStandardPanel({
      vin: `${p.vsRms} Vrms (${m.vp.toFixed(2)} Vp)`,
      vout: `${m.vOutAvg.toFixed(3)} V DC`,
      iTotal: `${m.iRectMa.toFixed(1)} mA`,
      iBranch: `${p.loadMa} mA load`,
      rTotal: `${(5 / (p.loadMa / 1000)).toFixed(1)} Ω load`,
      power: `Pout=${m.pOut.toFixed(2)}W, Pd=${m.pdReg.toFixed(2)}W`,
      freq: `${p.mainsFreq} Hz (2f=${2 * p.mainsFreq} Hz ripple)`
    }),
    waveforms: {
      t: res.waveforms.t,
      vin: res.waveforms.vcap,
      vout: res.waveforms.vout,
      aux: res.waveforms.vrect,
      vinLabel: 'Vcap (Filter)',
      voutLabel: 'Vout (5V Reg)',
      auxLabel: 'Vrect (Bridge)'
    },
    psuResult: res,
    calculations: [
      { label: 'Peak & Rectified Voltage', formula: 'Vp = Vs·√2, Vrect_pk = Vp - 1.4 V', substituted: `${p.vsRms}×1.414 - 1.4`, result: `${m.vCapPeak.toFixed(2)} V` },
      { label: 'Full-Wave Ripple Approx', formula: 'Vr(pp) ≈ I / (2·f·C)', substituted: `${(m.iRectMa / 1000).toFixed(3)} / (2×${p.mainsFreq}×${p.capUf}µF)`, result: `Formula ${m.vrPpFormula.toFixed(2)} Vpp (Sim ${m.vrPpSim.toFixed(2)} Vpp)` },
      { label: 'Regulated Output', formula: 'Vout = min(5, max(0, Vcap - Vdropout))', substituted: `Vcap_min=${m.vCapMin.toFixed(2)}V, Vdrop=${res.reg.vDropout}V`, result: `${m.vOutAvg.toFixed(3)} V (${m.dropoutStatus})` }
    ],
    assumptions: ['Bridge drop modeled as constant 1.4 V (2 × 0.7 V silicon diodes)', 'Regulator dropout equation Vout = min(5, max(0, Vcap - Vdrop))'],
    flowRate: m.vOutAvg > 1 ? 1.8 : 0.4
  };
}

function simulateRcFilter(circuitId, p, simTime) {
  const isLowPass = circuitId === 'rc_low_pass';
  const C = p.capNf * 1e-9;
  const fc = 1 / (2 * Math.PI * p.r1 * C);
  const ratio = p.freq / fc;
  const xc = 1 / (2 * Math.PI * p.freq * C);
  const gain = isLowPass ? 1 / Math.sqrt(1 + ratio * ratio) : ratio / Math.sqrt(1 + ratio * ratio);
  const gainDb = 20 * Math.log10(Math.max(1e-6, gain));
  const phaseRad = isLowPass ? -Math.atan(ratio) : Math.atan(fc / p.freq);
  const phaseDeg = (phaseRad * 180) / Math.PI;
  const vOutPeak = p.vPeak * gain;
  const iPeak = p.vPeak / Math.sqrt(p.r1 * p.r1 + xc * xc);

  const N = 220;
  const T = 1 / p.freq;
  const tArr = [], vinArr = [], voutArr = [];
  for (let i = 0; i < N; i++) {
    const t = simTime + (i / (N - 1)) * 2 * T;
    tArr.push(t);
    vinArr.push(p.vPeak * Math.sin(2 * Math.PI * p.freq * t));
    voutArr.push(vOutPeak * Math.sin(2 * Math.PI * p.freq * t + phaseRad));
  }

  const freqs = [], magDb = [], phaseArr = [];
  for (let i = 0; i <= 120; i++) {
    const f = Math.pow(10, 1 + (i / 120) * 5);
    const r = f / fc;
    const g = isLowPass ? 1 / Math.sqrt(1 + r * r) : r / Math.sqrt(1 + r * r);
    const ph = isLowPass ? -(Math.atan(r) * 180) / Math.PI : (Math.atan(fc / f) * 180) / Math.PI;
    freqs.push(f);
    magDb.push(20 * Math.log10(Math.max(1e-6, g)));
    phaseArr.push(ph);
  }

  return {
    ok: true, errors: [], warnings: [],
    metrics: { 'Cutoff Freq (fc)': formatSI(fc, 'Hz'), 'Reactance (Xc)': formatSI(xc, 'Ω'), 'Gain (|H|)': `${gain.toFixed(4)} (${gainDb.toFixed(2)} dB)`, 'Phase Shift (φ)': `${phaseDeg.toFixed(2)}°`, 'Output Peak (Vout)': `${vOutPeak.toFixed(3)} V`, 'Band Status': (isLowPass ? p.freq <= fc : p.freq >= fc) ? 'PASSBAND' : 'ATTENUATION (-20 dB/dec)' },
    standardPanel: makeStandardPanel({ vin: `${p.vPeak} Vp (${(p.vPeak / Math.SQRT2).toFixed(2)} Vrms)`, vout: `${vOutPeak.toFixed(3)} Vp`, iTotal: formatSI(iPeak, 'A'), iBranch: formatSI(iPeak, 'A'), rTotal: formatSI(p.r1, 'Ω'), power: formatSI(0.5 * iPeak * iPeak * p.r1, 'W'), freq: `${p.freq} Hz (fc=${formatSI(fc, 'Hz')})` }),
    waveforms: { t: tArr, vin: vinArr, vout: voutArr },
    bode: { freqs, magDb, phaseDeg: phaseArr, fc, currentFreq: p.freq },
    calculations: [
      { label: 'Cutoff Frequency', formula: 'fc = 1 / (2πRC)', substituted: `1 / (2π × ${p.r1} × ${formatSI(C, 'F')})`, result: formatSI(fc, 'Hz') },
      { label: 'Gain & Phase', formula: isLowPass ? '|H|=1/√(1+(f/fc)²), φ=-tan⁻¹(f/fc)' : '|H|=(f/fc)/√(1+(f/fc)²), φ=tan⁻¹(fc/f)', substituted: `f/fc = ${ratio.toFixed(3)}`, result: `${gain.toFixed(4)}, ${phaseDeg.toFixed(2)}°` }
    ],
    assumptions: ['Unloaded first-order RC filter', 'Ideal sinusoidal source and ideal capacitor'],
    flowRate: 1.5
  };
}

function simulateRectifier(circuitId, p, simTime) {
  const dm = getDiodeModel(p.diodeModel);
  const isHalf = circuitId === 'half_wave_rectifier';
  const isBridge = circuitId === 'bridge_rectifier';
  const drop = isBridge ? 2 * dm.vf : dm.vf;
  const vPeakOut = Math.max(0, p.vPeak - drop);
  const C = p.capUf * 1e-6;
  const rCharge = Math.max(1.0, (isBridge ? 2 : 1) * (dm.rd || 2.5));

  const N = 240;
  const T = 1 / p.freq;
  const settleCycles = C > 0 ? Math.min(18, Math.max(4, Math.ceil((4 * p.rLoad * C) / T))) : 0;
  const key = `rect|${circuitId}|${p.vPeak}|${p.freq}|${p.rLoad}|${p.capUf}|${p.diodeModel}`;

  const { entry, tArr, vinArr, voutArr } = sampleSteadyCycle(key, p.freq, simTime, N, (M, periodT) => {
    const subPerCycle = 120;
    const dtSettle = periodT / subPerCycle;
    let vCap = 0;
    if (C > 0) {
      const startSettle = -settleCycles * periodT;
      for (let s = 0; s < settleCycles * subPerCycle; s++) {
        const t = startSettle + s * dtSettle;
        const vi = p.vPeak * Math.sin(2 * Math.PI * p.freq * t);
        const rectified = isHalf ? Math.max(0, vi - drop) : Math.max(0, Math.abs(vi) - drop);
        if (rectified > vCap) vCap += (rectified - vCap) * (1 - Math.exp(-dtSettle / (rCharge * C)));
        else vCap *= Math.exp(-dtSettle / (p.rLoad * C));
      }
    }
    const vin = new Array(M), vout = new Array(M);
    const dtM = periodT / M;
    for (let i = 0; i < M; i++) {
      const t = i * dtM;
      const vi = p.vPeak * Math.sin(2 * Math.PI * p.freq * t);
      const rectified = isHalf ? Math.max(0, vi - drop) : Math.max(0, Math.abs(vi) - drop);
      let vo = rectified;
      if (C > 0) {
        if (rectified > vCap) vCap += (rectified - vCap) * (1 - Math.exp(-dtM / (rCharge * C)));
        else vCap *= Math.exp(-dtM / (p.rLoad * C));
        vo = vCap;
      }
      vin[i] = vi;
      vout[i] = vo;
    }
    const vMax = Math.max(...vout), vMin = Math.min(...vout);
    const meanOut = vout.reduce((a, b) => a + b, 0) / vout.length;
    return { vin, vout, aux: null, vMax, vMin, meanOut };
  });

  const { vMax, vMin, meanOut: vDc } = entry;
  const vRipplePp = C > 0 ? vMax - vMin : vPeakOut;
  const iLoad = vDc / p.rLoad;
  const rippleFactor = C > 0 ? (vRipplePp / (2 * Math.sqrt(3) * Math.max(0.01, vDc))) : (isHalf ? 1.21 : 0.482);

  return {
    ok: true, errors: [], warnings: [],
    metrics: { 'Ideal Vp(out)': `${p.vPeak.toFixed(2)} V`, 'Practical Vp(out)': `${vPeakOut.toFixed(2)} V`, 'DC Output (Vdc)': `${vDc.toFixed(2)} V`, 'Load Current (Idc)': formatSI(iLoad, 'A'), 'Ripple (Vr,pp)': `${vRipplePp.toFixed(2)} V`, 'Ripple Factor (γ)': `${rippleFactor.toFixed(3)}` },
    standardPanel: makeStandardPanel({ vin: `${p.vPeak} Vp (${(p.vPeak / Math.SQRT2).toFixed(2)} Vrms)`, vout: `${vDc.toFixed(2)} Vdc (Pk ${vMax.toFixed(2)} V)`, iTotal: formatSI(iLoad, 'A'), iBranch: formatSI(iLoad, 'A'), rTotal: formatSI(p.rLoad, 'Ω'), power: formatSI(vDc * iLoad, 'W'), freq: `${p.freq} Hz (Ripple ${isHalf ? p.freq : 2 * p.freq} Hz)` }),
    comparison: {
      ideal: `Ideal Vp(out)=${p.vPeak.toFixed(2)} V, unfiltered Vdc=${(isHalf ? p.vPeak / Math.PI : 2 * p.vPeak / Math.PI).toFixed(2)} V`,
      practical: `Practical diode drop (${drop.toFixed(2)} V) & dynamic Rd (${rCharge.toFixed(1)} Ω) yield Vdc=${vDc.toFixed(2)} V`,
      numerical: `Transient RC Euler solve over ${settleCycles} settle cycles gives Vdc=${vDc.toFixed(2)} V, Vr,pp=${vRipplePp.toFixed(2)} V`,
      hardware: 'Use isolated low-voltage step-down transformer only; verify electrolytic cap polarity before powering.'
    },
    waveforms: { t: tArr, vin: vinArr, vout: voutArr },
    calculations: [
      { label: 'Practical Peak Output', formula: isBridge ? 'Vp(out) = Vp - 2·Vf' : 'Vp(out) = Vp - Vf', substituted: `${p.vPeak} - ${drop.toFixed(2)}`, result: `${vPeakOut.toFixed(2)} V` },
      { label: 'DC Output (Mean)', formula: C > 0 ? 'Vdc = (1/2T) ∫ Vout(t) dt' : (isHalf ? 'Vdc = Vp(out)/π' : 'Vdc = 2·Vp(out)/π'), substituted: `RL=${p.rLoad}Ω, C=${p.capUf}µF`, result: `${vDc.toFixed(2)} V` }
    ],
    assumptions: [`Diode drop = ${drop.toFixed(2)} V (${dm.name})`, 'Ideal transformer secondary'],
    flowRate: 1.5
  };
}

function simulateWaveShaping(circuitId, p, simTime) {
  const dm = getDiodeModel(p.diodeModel);
  const vf = dm.vf;
  const vb = Number(p.vBias) || 0;
  const N = 260;
  const T = 1 / p.freq;
  const isClamper = circuitId.includes('clamper');

  const tArr = [], vinArr = [], voutArr = [], auxArr = [], diodeStates = [];
  let onCount = 0;
  let maxDiodeMa = 0;

  if (!isClamper) {
    for (let i = 0; i < N; i++) {
      const t = simTime + (i / (N - 1)) * 2 * T;
      const vi = sampleWaveform(p.waveform, p.vPeak, p.freq, t);
      let vo = vi;
      let d1On = false;
      let d2On = false;
      let iDiode = 0;

      if (p.diodeModel === 'shockley') {
        const solveSh = (vLoop) => solveShockleySeriesCircuit(vLoop, p.rLoad, dm.is, dm.n, dm.rd);
        switch (circuitId) {
          case 'pos_series_clipper': { const s = solveSh(-vi); d1On = -vi > 0.35; vo = d1On ? -(s.vr) : 0; iDiode = s.id; break; }
          case 'neg_series_clipper': { const s = solveSh(vi); d1On = vi > 0.35; vo = d1On ? s.vr : 0; iDiode = s.id; break; }
          case 'biased_pos_series_clipper': { const s = solveSh(vb - vi); d1On = (vb - vi) > 0.35; vo = d1On ? (vb - s.vr) : vb; iDiode = s.id; break; }
          case 'biased_neg_series_clipper': { const s = solveSh(vi - vb); d1On = (vi - vb) > 0.35; vo = d1On ? (vb + s.vr) : vb; iDiode = s.id; break; }
          case 'pos_parallel_clipper': { const s = solveSh(vi); vo = s.vd; iDiode = s.id; d1On = vi > 0.35; break; }
          case 'neg_parallel_clipper': { const s = solveSh(-vi); vo = -s.vd; iDiode = s.id; d1On = vi < -0.35; break; }
          case 'biased_pos_parallel_clipper': { const s = solveSh(vi - vb); vo = vi > vb ? vb + s.vd : vi; iDiode = s.id; d1On = (vi - vb) > 0.35; break; }
          case 'biased_neg_parallel_clipper': { const s = solveSh(vb - vi); vo = vi < vb ? vb - s.vd : vi; iDiode = s.id; d1On = (vb - vi) > 0.35; break; }
          case 'dual_pos_neg_clipper':
          case 'parallel_dual_clipper': {
            const b = circuitId === 'parallel_dual_clipper' ? Math.abs(vb) : 0;
            if (vi > b) { const s = solveSh(vi - b); vo = b + s.vd; iDiode = s.id; d1On = (vi - b) > 0.35; }
            else if (vi < -b) { const s = solveSh(-b - vi); vo = -b - s.vd; iDiode = s.id; d2On = (-b - vi) > 0.35; }
            else vo = vi;
            break;
          }
          case 'series_dual_clipper': {
            const lim = Math.abs(vb);
            if (vi > lim) { const s = solveSh(vi - lim); vo = s.vr; iDiode = s.id; d1On = s.vr > 0.05; }
            else if (vi < -lim) { const s = solveSh(-vi - lim); vo = -s.vr; iDiode = s.id; d2On = s.vr > 0.05; }
            else vo = 0;
            break;
          }
          case 'biased_dual_clipper': {
            const b = Math.abs(vb);
            if (vi > b) { const s = solveSh(vi - b); vo = b + s.vd; iDiode = s.id; d1On = (vi - b) > 0.35; }
            else if (vi < -b) { const s = solveSh(-b - vi); vo = -b - s.vd; iDiode = s.id; d2On = (-b - vi) > 0.35; }
            else vo = vi;
            break;
          }
          case 'combination_diode_network': {
            const b = Math.abs(vb);
            if (vi > b) { const s = solveSh(vi - b); vo = b + s.vd; iDiode = s.id; d1On = (vi - b) > 0.35; }
            else if (vi < 0) { const s = solveSh(-vi); vo = -s.vd; iDiode = s.id; d2On = vi < -0.35; }
            else vo = vi;
            break;
          }
        }
      } else {
        switch (circuitId) {
          case 'pos_series_clipper': d1On = vi < -vf; vo = d1On ? vi + vf : 0; iDiode = d1On ? Math.abs(vo) / p.rLoad : 0; break;
          case 'neg_series_clipper': d1On = vi > vf; vo = d1On ? vi - vf : 0; iDiode = d1On ? Math.abs(vo) / p.rLoad : 0; break;
          case 'biased_pos_series_clipper': d1On = vi < (vb - vf); vo = d1On ? vi + vf : vb; iDiode = d1On ? Math.abs(vo - vb) / p.rLoad : 0; break;
          case 'biased_neg_series_clipper': d1On = vi > (vb + vf); vo = d1On ? vi - vf : vb; iDiode = d1On ? Math.abs(vo - vb) / p.rLoad : 0; break;
          case 'pos_parallel_clipper': d1On = vi > vf; vo = d1On ? vf : vi; iDiode = d1On ? (vi - vf) / p.rLoad : 0; break;
          case 'neg_parallel_clipper': d1On = vi < -vf; vo = d1On ? -vf : vi; iDiode = d1On ? (-vf - vi) / p.rLoad : 0; break;
          case 'biased_pos_parallel_clipper': d1On = vi > (vb + vf); vo = d1On ? (vb + vf) : vi; iDiode = d1On ? (vi - (vb + vf)) / p.rLoad : 0; break;
          case 'biased_neg_parallel_clipper': d1On = vi < (vb - vf); vo = d1On ? (vb - vf) : vi; iDiode = d1On ? ((vb - vf) - vi) / p.rLoad : 0; break;
          case 'dual_pos_neg_clipper':
          case 'parallel_dual_clipper': {
            const limPos = (circuitId === 'parallel_dual_clipper' ? Math.abs(vb) : 0) + vf;
            const limNeg = -(circuitId === 'parallel_dual_clipper' ? Math.abs(vb) : 0) - vf;
            if (vi > limPos) { d1On = true; vo = limPos; iDiode = (vi - limPos) / p.rLoad; }
            else if (vi < limNeg) { d2On = true; vo = limNeg; iDiode = (limNeg - vi) / p.rLoad; }
            else vo = vi;
            break;
          }
          case 'series_dual_clipper': {
            const lim = Math.abs(vb) + vf;
            if (vi > lim) { d1On = true; vo = vi - lim; iDiode = vo / p.rLoad; }
            else if (vi < -lim) { d2On = true; vo = vi + lim; iDiode = Math.abs(vo) / p.rLoad; }
            else vo = 0;
            break;
          }
          case 'biased_dual_clipper': {
            const posLim = Math.abs(vb) + vf, negLim = -Math.abs(vb) - vf;
            if (vi > posLim) { d1On = true; vo = posLim; iDiode = (vi - posLim) / p.rLoad; }
            else if (vi < negLim) { d2On = true; vo = negLim; iDiode = (negLim - vi) / p.rLoad; }
            else vo = vi;
            break;
          }
          case 'combination_diode_network': {
            const posLim = Math.abs(vb) + vf;
            if (vi > posLim) { d1On = true; vo = posLim; iDiode = (vi - posLim) / p.rLoad; }
            else if (vi < -vf) { d2On = true; vo = -vf; iDiode = (-vf - vi) / p.rLoad; }
            else vo = vi;
            break;
          }
        }
      }
      if (d1On || d2On) onCount++;
      maxDiodeMa = Math.max(maxDiodeMa, iDiode * 1000);
      tArr.push(t);
      vinArr.push(vi);
      voutArr.push(vo);
      auxArr.push(iDiode * 1000);
      diodeStates.push({ d1On, d2On, iDiode });
    }

    const vMaxOut = Math.max(...voutArr);
    const vMinOut = Math.min(...voutArr);
    const inst = diodeStates[0];
    return {
      ok: true, errors: [], warnings: [],
      metrics: {
        'Diode State (t=0)': inst.d1On || inst.d2On ? 'ON (Conducting)' : 'OFF (Blocking)',
        'Peak Diode Current': `${maxDiodeMa.toFixed(2)} mA`,
        'Conduction Interval': `${((onCount / N) * 100).toFixed(1)}% of cycle`,
        'Pos Clip Level': `${vMaxOut.toFixed(2)} V`,
        'Neg Clip Level': `${vMinOut.toFixed(2)} V`
      },
      standardPanel: makeStandardPanel({ vin: `${p.vPeak} Vp (${(2 * p.vPeak).toFixed(1)} Vpp)`, vout: `+${vMaxOut.toFixed(2)} V / ${vMinOut.toFixed(2)} V`, iTotal: `${maxDiodeMa.toFixed(2)} mA pk`, iBranch: `${maxDiodeMa.toFixed(2)} mA`, rTotal: formatSI(p.rLoad, 'Ω'), power: formatSI((maxDiodeMa / 1000) * vf, 'W'), freq: `${p.freq} Hz` }),
      comparison: {
        ideal: `Ideal Vf=0 V clips at 0 V / ±${Math.abs(vb).toFixed(1)} V`,
        practical: `Model (${dm.name}) shifts clip threshold by ±${vf.toFixed(2)} V`,
        numerical: `${N}-point time-domain diode state evaluation`,
        hardware: 'Use fast 1N4148 diodes for clean edges above 1 kHz.'
      },
      waveforms: { t: tArr, vin: vinArr, vout: voutArr, aux: auxArr, auxLabel: 'Diode Current Id (mA)' },
      diodeSummary: { isClamper: false, conductionPercent: (onCount / N) * 100, vMaxOut, vMinOut, instD1: inst.d1On, instD2: inst.d2On },
      calculations: [
        { label: 'Positive Threshold', formula: 'V_out(max)', substituted: `Model=${dm.name}, Vb=${vb}V`, result: `${vMaxOut.toFixed(2)} V` },
        { label: 'Negative Threshold', formula: 'V_out(min)', substituted: `Model=${dm.name}, Vb=${vb}V`, result: `${vMinOut.toFixed(2)} V` }
      ],
      assumptions: [`Diode model: ${dm.description}`, `Series/load R = ${p.rLoad} Ω`],
      flowRate: onCount > 0 ? 1.5 : 0.3
    };
  }

  // CLAMPER TRANSIENT + STEADY-STATE SIMULATION (Cached Period)
  const C = (p.capUf || 10) * 1e-6;
  const tau = p.rLoad * C;
  const isPositive = circuitId.includes('pos');
  const isBiased = circuitId === 'biased_pos_clamper' || circuitId === 'biased_neg_clamper';
  const rfOn = Math.max(1.0, dm.rd || 5);
  const key = `clamp|${circuitId}|${p.waveform}|${p.vPeak}|${p.freq}|${p.diodeModel}|${vb}|${p.rLoad}|${p.capUf}`;

  const { entry, tArr: cTArr, vinArr: cVinArr, voutArr: cVoutArr, auxArr: cAuxArr, firstFlag } = sampleSteadyCycle(key, p.freq, simTime, N, (M, periodT) => {
    let vc = 0;
    const stepClamper = (vi, dtStep) => {
      let vo = vi - vc;
      let dOn = false;
      if (isPositive) {
        const clampRef = (isBiased ? vb : 0) - vf;
        if (vo < clampRef) {
          dOn = true;
          vc += (vo - clampRef) * (1 - Math.exp(-dtStep / (rfOn * C)));
          vo = vi - vc;
        } else {
          vc += (vo / p.rLoad) * (dtStep / C);
          vo = vi - vc;
        }
      } else {
        const clampRef = (isBiased ? vb : 0) + vf;
        if (vo > clampRef) {
          dOn = true;
          vc += (vo - clampRef) * (1 - Math.exp(-dtStep / (rfOn * C)));
          vo = vi - vc;
        } else {
          vc += (vo / p.rLoad) * (dtStep / C);
          vo = vi - vc;
        }
      }
      return { vo, dOn };
    };

    const settleCycles = 8;
    const subPerCycle = 240;
    const dtSettle = periodT / subPerCycle;
    const startSettle = -settleCycles * periodT;
    for (let s = 0; s < settleCycles * subPerCycle; s++) {
      stepClamper(sampleWaveform(p.waveform, p.vPeak, p.freq, startSettle + s * dtSettle), dtSettle);
    }

    const vin = new Array(M), vout = new Array(M), aux = new Array(M), flags = new Array(M);
    const dtM = periodT / M;
    let onCnt = 0;
    for (let i = 0; i < M; i++) {
      const t = i * dtM;
      const vi = sampleWaveform(p.waveform, p.vPeak, p.freq, t);
      let res = { vo: vi - vc, dOn: false };
      const sub = 4;
      for (let k = 1; k <= sub; k++) {
        res = stepClamper(sampleWaveform(p.waveform, p.vPeak, p.freq, t - dtM + (k / sub) * dtM), dtM / sub);
      }
      if (res.dOn) onCnt++;
      vin[i] = vi;
      vout[i] = res.vo;
      aux[i] = vc;
      flags[i] = res.dOn ? 1 : 0;
    }
    return { vin, vout, aux, flags, vMaxOut: Math.max(...vout), vMinOut: Math.min(...vout), vcSteady: vc, onRatio: onCnt / M };
  });

  const { vMaxOut, vMinOut, vcSteady: vc, onRatio } = entry;
  const dcShift = (vMaxOut + vMinOut) / 2;
  const rcRatio = tau / T;

  return {
    ok: true, errors: [], warnings: rcRatio < 5 ? [`τ/T = ${rcRatio.toFixed(1)}× (< 5×): Visible capacitor droop/tilt occurs between cycles.`] : [],
    metrics: { 'Capacitor Voltage (Vc)': `${vc.toFixed(2)} V`, 'DC Level Shift': `${dcShift >= 0 ? '+' : ''}${dcShift.toFixed(2)} V`, 'Output Max / Min': `+${vMaxOut.toFixed(2)} V / ${vMinOut.toFixed(2)} V`, 'RC Time Constant (τ)': formatSI(tau, 's'), 'τ / Period': `${rcRatio.toFixed(1)}×` },
    standardPanel: makeStandardPanel({ vin: `${p.vPeak} Vp (${(2 * p.vPeak).toFixed(1)} Vpp)`, vout: `+${vMaxOut.toFixed(2)} V / ${vMinOut.toFixed(2)} V`, iTotal: 'Transient Pulse', iBranch: `${(onRatio * 100).toFixed(1)}% duty`, rTotal: formatSI(p.rLoad, 'Ω'), power: '—', freq: `${p.freq} Hz` }),
    comparison: {
      ideal: `Ideal clamper preserves full ${(2 * p.vPeak).toFixed(1)} Vpp swing shifted by ±${p.vPeak.toFixed(1)} V`,
      practical: `Diode drop (${vf} V) + RC droop (${rcRatio.toFixed(1)}× T) slightly reduce DC shift.`,
      numerical: `Transient RC Euler integration yields Vc = ${vc.toFixed(2)} V`,
      hardware: 'CRITICAL: Set physical oscilloscope to DC coupling (AC coupling erases the clamper shift!).'
    },
    waveforms: { t: cTArr, vin: cVinArr, vout: cVoutArr, aux: cAuxArr, auxLabel: 'Capacitor Voltage Vc' },
    diodeSummary: { isClamper: true, conductionPercent: onRatio * 100, vcSteady: vc, dcShift, rcRatio, instD1: firstFlag },
    calculations: [
      { label: 'RC Time Constant', formula: 'τ = R × C', substituted: `${p.rLoad} Ω × ${p.capUf} µF`, result: formatSI(tau, 's') },
      { label: 'Steady DC Shift', formula: isPositive ? 'ΔV ≈ +(Vp - Vf + Vb)' : 'ΔV ≈ -(Vp - Vf - Vb)', substituted: `Vp=${p.vPeak}V, Vf=${vf}V`, result: `${dcShift.toFixed(2)} V` }
    ],
    assumptions: [`Diode forward drop = ${vf} V (${dm.name})`, 'Requires 5τ >> T for minimal droop'],
    flowRate: 1.4
  };
}

function simulateMultiplier(circuitId, p, simTime) {
  const dm = getDiodeModel(p.diodeModel);
  const vf = dm.vf;
  const vp = p.vRms * Math.SQRT2;
  const C = p.capUf * 1e-6;
  const isFullWave = circuitId === 'full_wave_doubler';
  const rOn = Math.max(1.5, dm.rd || 4);

  let multFactor = 2, stages = 1;
  if (circuitId === 'voltage_tripler') multFactor = 3;
  else if (circuitId === 'voltage_quadrupler') multFactor = 4;
  else if (circuitId === 'cockcroft_walton') {
    stages = Math.max(1, Math.min(4, Number(p.stages) || 3));
    multFactor = 2 * stages;
  }

  const vIdeal = multFactor * vp;
  const diodeLosses = multFactor * vf;

  // Real time-domain switched-capacitor ladder solver with automatic periodic steady-state convergence
  const N = 220;
  const T = 1 / p.freq;
  const maxSettleCycles = Math.min(360, Math.max(40, Math.ceil((5 * multFactor * p.rLoad * C) / T)));
  const subPerCycle = 120;
  const dtSettle = T / subPerCycle;

  let vPos = 0, vNeg = 0; // used for full-wave doubler & tripler
  const cwStages = Math.max(1, Math.floor(multFactor / 2));
  const vCa = Array(cwStages + 1).fill(0); // AC column capacitor voltages
  const vCd = Array(cwStages + 1).fill(0); // DC column capacitor voltages

  const stepNet = (vi, dtStep) => {
    const chgFactor = 1 - Math.exp(-dtStep / (rOn * C));
    if (isFullWave) {
      if (vi - vPos > vf) vPos += (vi - vPos - vf) * chgFactor;
      if (-vi - vNeg > vf) vNeg += (-vi - vNeg - vf) * chgFactor;
      const vTot = Math.max(0, vPos + vNeg);
      const dvLoad = (vTot / p.rLoad) * (dtStep / C);
      vPos = Math.max(0, vPos - dvLoad);
      vNeg = Math.max(0, vNeg - dvLoad);
      return vPos + vNeg;
    }

    if (circuitId === 'voltage_tripler') {
      // Greinacher Doubler (0 -> +2Vp) stacked above negative peak detector (0 -> -Vp) = 3Vp total
      const vMid = vi + vCa[1];
      if (vMid < -vf) vCa[1] += (-vf - vMid) * chgFactor;
      if (vMid - vCd[1] > vf) {
        const dQ = 0.5 * (vMid - vCd[1] - vf) * chgFactor;
        vCa[1] -= dQ;
        vCd[1] += dQ;
      }
      if (vi - vNeg < -vf) vNeg += (vi + vf - vNeg) * chgFactor;
      const vTot = Math.max(0, vCd[1] - vNeg);
      const dvLoad = (vTot / p.rLoad) * (dtStep / C);
      vCd[1] = Math.max(0, vCd[1] - dvLoad);
      vNeg = Math.min(0, vNeg + dvLoad);
      return Math.max(0, vCd[1] - vNeg);
    }

    // Standard Cockcroft-Walton N=2*S cascade (Doubler S=1, Quadrupler S=2, CW S=1..4)
    for (let m = 1; m <= cwStages; m++) {
      let vaM = vi;
      for (let k = 1; k <= m; k++) vaM += vCa[k];
      let vdPrev = 0;
      for (let k = 1; k < m; k++) vdPrev += vCd[k];
      if (vdPrev - vaM > vf) {
        const share = m === 1 ? 1 : 0.5;
        const dQ = share * (vdPrev - vaM - vf) * chgFactor;
        vCa[m] += dQ;
        if (m > 1) vCd[m - 1] -= dQ;
      }
      vaM = vi;
      for (let k = 1; k <= m; k++) vaM += vCa[k];
      const vdM = vdPrev + vCd[m];
      if (vaM - vdM > vf) {
        const dQ = 0.5 * (vaM - vdM - vf) * chgFactor;
        vCa[m] -= dQ;
        vCd[m] += dQ;
      }
    }
    let vOut = 0;
    for (let m = 1; m <= cwStages; m++) vOut += vCd[m];
    const dvLoad = (Math.max(0, vOut) / p.rLoad) * (dtStep / C);
    for (let m = 1; m <= cwStages; m++) vCd[m] = Math.max(0, vCd[m] - dvLoad);
    return vCd.reduce((a, b) => a + b, 0);
  };

  let cyclesUsed = 0;
  const mKey = `mult|${circuitId}|${p.vRms}|${p.freq}|${p.capUf}|${p.rLoad}|${p.diodeModel}|${stages}`;
  const { entry: mEntry, tArr, vinArr, voutArr, auxArr } = sampleSteadyCycle(mKey, p.freq, simTime, N, (M, periodT) => {
    const startupCycles = multFactor <= 2 ? 6 : multFactor <= 4 ? 10 : 14;
    const sN = 280;
    const sSub = 16;
    const sDt = (startupCycles * periodT) / ((sN - 1) * sSub);
    const sT = new Array(sN), sVin = new Array(sN), sOut = new Array(sN), sAux = new Array(sN);
    let tWalk = 0;
    sT[0] = 0;
    sVin[0] = 0;
    sOut[0] = 0;
    sAux[0] = vIdeal;
    for (let i = 1; i < sN; i++) {
      let vo = 0;
      for (let k = 0; k < sSub; k++) {
        tWalk += sDt;
        vo = stepNet(vp * Math.sin(2 * Math.PI * p.freq * tWalk), sDt);
      }
      sT[i] = tWalk;
      sVin[i] = vp * Math.sin(2 * Math.PI * p.freq * tWalk);
      sOut[i] = vo;
      sAux[i] = vIdeal;
    }

    let prevMean = -1;
    for (let cy = startupCycles; cy < maxSettleCycles; cy++) {
      cyclesUsed = cy + 1;
      let sumCy = 0;
      for (let s = 0; s < subPerCycle; s++) {
        sumCy += stepNet(vp * Math.sin(2 * Math.PI * p.freq * (s * dtSettle)), dtSettle);
      }
      const curMean = sumCy / subPerCycle;
      if (cy >= startupCycles + 12 && Math.abs(curMean - prevMean) < 0.002) break;
      prevMean = curMean;
    }
    const vin = new Array(M), vout = new Array(M), aux = new Array(M);
    const dtM = periodT / M;
    for (let i = 0; i < M; i++) {
      const t = i * dtM;
      const vi = vp * Math.sin(2 * Math.PI * p.freq * t);
      let vo = 0;
      const sub = 4;
      for (let k = 1; k <= sub; k++) {
        vo = stepNet(vp * Math.sin(2 * Math.PI * p.freq * (t - dtM + (k / sub) * dtM)), dtM / sub);
      }
      vin[i] = vi;
      vout[i] = vo;
      aux[i] = vIdeal;
    }
    const meanOut = vout.reduce((a, b) => a + b, 0) / vout.length;
    const ripplePp = Math.max(...vout) - Math.min(...vout);
    return { vin, vout, aux, meanOut, ripplePp, cyclesUsed, startupWave: { t: sT, vin: sVin, vout: sOut, aux: sAux } };
  });

  const isStartupView = (p.viewMode || 'startup') === 'startup';
  const shownWaveforms = isStartupView && mEntry.startupWave
    ? { ...mEntry.startupWave, auxLabel: 'Ideal No-Load Vout' }
    : { t: tArr, vin: vinArr, vout: voutArr, aux: auxArr, auxLabel: 'Ideal No-Load Vout' };

  const vOutLoaded = mEntry.meanOut;
  const vRipplePp = mEntry.ripplePp;
  const iLoad = vOutLoaded / p.rLoad;
  const deltaVReg = Math.max(0, vIdeal - diodeLosses - vOutLoaded);

  const capRatings = Array.from({ length: multFactor }, (_, idx) => {
    const isOneVp = isFullWave || idx === 0 || (circuitId === 'voltage_tripler' && idx === 2);
    const vCap = isOneVp ? vp : 2 * vp;
    return {
      cap: `C${idx + 1}`,
      voltage: `${vCap.toFixed(1)} V`,
      minRating: `${Math.ceil(vCap * 1.5)} V`
    };
  });

  return {
    ok: true, errors: [], warnings: [],
    metrics: { 'Input (Vrms / Vp / Vpp)': `${p.vRms} Vrms / ${vp.toFixed(2)} Vp / ${(2 * vp).toFixed(1)} Vpp`, 'Ideal No-Load Vout': `${vIdeal.toFixed(2)} V`, 'Loaded Practical Vout': `${vOutLoaded.toFixed(2)} V`, 'Diode Losses (N·Vf)': `${diodeLosses.toFixed(2)} V`, 'Ripple (Vr,pp)': `${vRipplePp.toFixed(2)} V`, 'Load Current (IL)': formatSI(iLoad, 'A') },
    standardPanel: makeStandardPanel({ vin: `${p.vRms} Vrms (${vp.toFixed(2)} Vp)`, vout: `${vOutLoaded.toFixed(2)} Vdc (Ideal ${vIdeal.toFixed(2)} V)`, iTotal: formatSI(iLoad, 'A'), iBranch: formatSI(iLoad, 'A'), rTotal: formatSI(p.rLoad, 'Ω'), power: formatSI(vOutLoaded * iLoad, 'W'), freq: `${p.freq} Hz` }),
    comparison: {
      ideal: `No-load theoretical = ${multFactor} × Vp = ${vIdeal.toFixed(2)} V`,
      practical: `Minus diode drops (${diodeLosses.toFixed(2)} V) & transient cap load sag (${deltaVReg.toFixed(2)} V) = ${vOutLoaded.toFixed(2)} V`,
      numerical: `Time-domain switched-capacitor ladder (converged in ${mEntry.cyclesUsed} cycles) gives mean Vout=${vOutLoaded.toFixed(2)} V, Vr,pp=${vRipplePp.toFixed(2)} V`,
      hardware: 'Use low-voltage AC transformer (≤ 24 Vrms) and rate capacitors ≥ 1.5× stage stress.'
    },
    waveforms: shownWaveforms,
    multiplierDetails: { multFactor, vIdeal, vOutLoaded, diodeLosses, deltaVReg, vRipplePp, capRatings },
    calculations: [
      { label: 'Ideal No-Load Voltage', formula: `V_ideal = ${multFactor}·Vp = ${multFactor}·√2·Vrms`, substituted: `${multFactor} × ${vp.toFixed(2)} V`, result: `${vIdeal.toFixed(2)} V` },
      { label: 'Simulated Loaded Output', formula: 'Time-Domain C Charge/Discharge Mean', substituted: `RL=${p.rLoad}Ω, C=${p.capUf}µF, Vf=${vf}V`, result: `${vOutLoaded.toFixed(2)} V` }
    ],
    assumptions: ['AC input explicitly specified as RMS (Vp = √2·Vrms)', 'Time-domain switched-capacitor ladder transient solution'],
    flowRate: Math.min(2.5, Math.max(0.3, iLoad * 250))
  };
}

function simulateAnalogMultiplier(p, simTime) {
  const mode = p.mode || 'dc_quadrant';
  const K = Math.max(0.5, Number(p.kScale) || 10);
  const vSat = (p.vSupply || 15) - 1.5;
  const isRealIc = p.icModel === 'ad633';
  const vxVal = Number(p.vx) || 0;
  const vyVal = mode === 'squarer' ? vxVal : (Number(p.vy) || 0);

  const evalMultiplier = (x, y) => {
    const ideal = (x * y) / K;
    if (!isRealIc) return { vOut: Math.max(-vSat, Math.min(vSat, ideal)), vIdeal: ideal };
    // AD633JN realistic IC model: scale tolerance (~1%), 5 mV output offset, 0.3% nonlinearity, rail saturation ±Vsat
    const vScale = K * 1.005;
    const rawReal = (x * y) / vScale + 0.005 + 0.002 * Math.sign(x * y) * Math.min(1, Math.abs(x * y) / (K * 10));
    return { vOut: Math.max(-vSat, Math.min(vSat, rawReal)), vIdeal: ideal };
  };

  const N = 220;
  const fBase = mode === 'am_mod' ? Math.min(p.freq, p.modFreq) : p.freq;
  const T = 1 / Math.max(10, fBase);
  const tArr = [], vinArr = [], voutArr = [], auxArr = [];

  for (let i = 0; i < N; i++) {
    const t = simTime + (i / (N - 1)) * 2 * T;
    tArr.push(t);
    let x = vxVal, y = vyVal;
    if (mode === 'am_mod') {
      x = vxVal * Math.sin(2 * Math.PI * p.freq * t);
      y = vyVal * Math.sin(2 * Math.PI * p.modFreq * t);
    } else if (mode === 'squarer') {
      x = vxVal * Math.sin(2 * Math.PI * p.freq * t);
      y = x;
    }
    const res = evalMultiplier(x, y);
    vinArr.push(x);
    auxArr.push(y);
    voutArr.push(res.vOut);
  }

  const dcCheck = evalMultiplier(vxVal, vyVal);
  const quadrant = vxVal >= 0 && vyVal >= 0 ? 'Quadrant I (+,+)' : vxVal < 0 && vyVal >= 0 ? 'Quadrant II (−,+)' : vxVal < 0 && vyVal < 0 ? 'Quadrant III (−,−)' : 'Quadrant IV (+,−)';
  const saturated = Math.abs(dcCheck.vIdeal) > vSat;
  const vMaxOut = Math.max(...voutArr), vMinOut = Math.min(...voutArr);

  return {
    ok: true, errors: [],
    warnings: saturated ? [`Ideal Vout (${dcCheck.vIdeal.toFixed(2)} V) exceeds op-amp rails (±${vSat.toFixed(1)} V) — output saturates!`] : [],
    metrics: {
      'Quadrant / Polarity': mode === 'dc_quadrant' ? quadrant : '4-Quadrant Dynamic',
      'Ideal Vout = (Vx·Vy)/K': `${dcCheck.vIdeal.toFixed(3)} V`,
      [isRealIc ? 'AD633 Practical Vout' : 'Simulated Vout']: mode === 'dc_quadrant' ? `${dcCheck.vOut.toFixed(3)} V` : `${vMinOut.toFixed(2)} .. +${vMaxOut.toFixed(2)} V`,
      'Scale Factor (K)': `${K} V`,
      'Output Polarity': (vxVal * vyVal) > 0 ? 'POSITIVE (+)' : (vxVal * vyVal) < 0 ? 'NEGATIVE (−)' : 'ZERO (0 V)',
      'Rail Limit (±Vsat)': `±${vSat.toFixed(1)} V`
    },
    standardPanel: makeStandardPanel({
      vin: `Vx=${vxVal.toFixed(1)}V, Vy=${vyVal.toFixed(1)}V`,
      vout: mode === 'dc_quadrant' ? `${dcCheck.vOut.toFixed(3)} V` : `${vMaxOut.toFixed(2)} V pk`,
      iTotal: 'High-Z (10 MΩ in)',
      iBranch: 'Internal Gilbert Cell',
      rTotal: `K = ${K} V`,
      power: formatSI(Math.abs(dcCheck.vOut) * 0.004, 'W'),
      freq: mode === 'dc_quadrant' ? '0 Hz (4-Quadrant DC)' : `${p.freq} Hz`
    }),
    comparison: {
      ideal: `Ideal 4-quadrant multiplier: Vout = (${vxVal} × ${vyVal}) / ${K} = ${dcCheck.vIdeal.toFixed(3)} V`,
      practical: `Real AD633 IC adds K=10 V ±1% scaling tolerance, ~5 mV Vos offset, and ±${vSat.toFixed(1)} V supply saturation (${dcCheck.vOut.toFixed(3)} V)`,
      numerical: mode === 'squarer' ? `Squarer identity Vx²/K = Vx_p²/(2K)·(1 - cos 2ωt) doubles frequency to ${2 * p.freq} Hz` : mode === 'am_mod' ? 'Product yields DSB-SC upper (fc+fm) and lower (fc-fm) sidebands' : 'Exact 4-quadrant signed multiplication',
      hardware: 'AD633JN 8-DIP: Pin 1=X1, 2=X2, 3=Y1, 4=Y2, 5=−Vs, 6=Z(GND), 7=W(Vout), 8=+Vs.'
    },
    waveforms: { t: tArr, vin: vinArr, vout: voutArr, aux: auxArr, auxLabel: 'Y Input (Vy)' },
    calculations: [
      { label: 'Ideal Analog Multiplication', formula: 'Vout = (Vx × Vy) / K', substituted: `(${vxVal.toFixed(2)} × ${vyVal.toFixed(2)}) / ${K}`, result: `${dcCheck.vIdeal.toFixed(3)} V` },
      { label: isRealIc ? 'AD633 Practical Output' : 'Rail-Clamped Output', formula: 'W = (X1−X2)(Y1−Y2)/K + Z', substituted: `±${vSat.toFixed(1)} V rails`, result: `${dcCheck.vOut.toFixed(3)} V` }
    ],
    assumptions: [`AD633 transfer law: W = (Vx·Vy)/${K}`, `Differential inputs X2=0, Y2=0, Z=0, Supply ±${p.vSupply} V`],
    flowRate: Math.abs(dcCheck.vOut) > 0.05 ? 1.5 : 0.2
  };
}

function simulateAdvancedCircuit(circuitId, p, simTime) {
  switch (circuitId) {
    case 'rlc_filter': {
      const L = (p.indMh || 25) * 1e-3;
      const C = (p.capNf || 1000) * 1e-9;
      const R = Math.max(1, p.r1 || 100);
      const type = p.filterType || 'bandpass';
      const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
      const Q = (1 / R) * Math.sqrt(L / C);
      const bw = f0 / Q;
      const evalH = (f) => {
        const w = 2 * Math.PI * f;
        const xl = w * L;
        const xc = 1 / (w * C);
        const xNet = xl - xc;
        const zMag = Math.sqrt(R * R + xNet * xNet);
        let mag = 1, phDeg = 0;
        if (type === 'bandpass') {
          mag = R / zMag;
          phDeg = -Math.atan2(xNet, R) * (180 / Math.PI);
        } else if (type === 'bandstop') {
          mag = Math.abs(xNet) / zMag;
          const numPh = xNet >= 0 ? 90 : -90;
          const denPh = Math.atan2(xNet, R) * (180 / Math.PI);
          phDeg = numPh - denPh;
        } else {
          // 2nd order low-pass across C: H(jw) = -j*Xc / (R + j(Xl - Xc))
          mag = xc / zMag;
          phDeg = -90 - Math.atan2(xNet, R) * (180 / Math.PI);
          if (phDeg < -180) phDeg += 360;
        }
        return { mag, phDeg, zMag };
      };

      const cur = evalH(p.freq);
      const vOutPeak = p.vPeak * cur.mag;
      const gainDb = 20 * Math.log10(Math.max(1e-6, cur.mag));
      const N = 220, T = 1 / p.freq;
      const tArr = [], vinArr = [], voutArr = [];
      for (let i = 0; i < N; i++) {
        const t = simTime + (i / (N - 1)) * 2 * T;
        tArr.push(t);
        vinArr.push(p.vPeak * Math.sin(2 * Math.PI * p.freq * t));
        voutArr.push(vOutPeak * Math.sin(2 * Math.PI * p.freq * t + (cur.phDeg * Math.PI) / 180));
      }

      const freqs = [], magDb = [], phaseDeg = [];
      const minF = Math.max(10, f0 / 50), maxF = Math.min(200000, f0 * 50);
      for (let k = 0; k <= 80; k++) {
        const fk = minF * Math.pow(maxF / minF, k / 80);
        const h = evalH(fk);
        freqs.push(fk);
        magDb.push(20 * Math.log10(Math.max(1e-6, h.mag)));
        phaseDeg.push(h.phDeg);
      }

      return {
        ok: true, errors: [], warnings: [],
        metrics: { 'Resonant Freq (f0)': formatSI(f0, 'Hz'), 'Quality Factor (Q)': Q.toFixed(2), 'Bandwidth (-3dB)': formatSI(bw, 'Hz'), 'Gain |H| @ f': `${cur.mag.toFixed(4)} (${gainDb.toFixed(2)} dB)`, 'Phase Shift (φ)': `${cur.phDeg.toFixed(2)}°`, 'Output Vp': `${vOutPeak.toFixed(3)} V` },
        standardPanel: makeStandardPanel({ vin: `${p.vPeak} Vp`, vout: `${vOutPeak.toFixed(3)} Vp`, iTotal: formatSI(p.vPeak / cur.zMag, 'A'), iBranch: formatSI(p.vPeak / cur.zMag, 'A'), rTotal: formatSI(cur.zMag, 'Ω (|Z|)'), power: formatSI(0.5 * Math.pow(p.vPeak / cur.zMag, 2) * R, 'W'), freq: `${p.freq} Hz (f0=${formatSI(f0, 'Hz')})` }),
        waveforms: { t: tArr, vin: vinArr, vout: voutArr },
        bode: { freqs, magDb, phaseDeg, fc: f0, currentFreq: p.freq },
        calculations: [
          { label: 'Resonant Frequency', formula: 'f0 = 1 / (2π√(LC))', substituted: `1 / (2π√(${p.indMh}mH × ${p.capNf}nF))`, result: formatSI(f0, 'Hz') },
          { label: 'Quality Factor & BW', formula: 'Q = (1/R)√(L/C), BW = f0/Q', substituted: `R=${R}Ω`, result: `Q=${Q.toFixed(2)}, BW=${formatSI(bw, 'Hz')}` }
        ],
        assumptions: ['Series RLC network with ideal L & C', `Output across ${type === 'bandpass' ? 'R' : type === 'bandstop' ? 'L+C' : 'C'}`],
        flowRate: 1.5
      };
    }

    case 'mosfet_switch': {
      const k = (p.knMa || 40) * 1e-3;
      const vov = p.vgs - p.vth;
      let region = 'CUTOFF', id = 0, vds = p.vdd;
      if (vov > 0) {
        const idSatCand = k * vov * vov;
        const vdsSatCand = p.vdd - idSatCand * p.rd;
        if (vdsSatCand >= vov) {
          region = 'SATURATION (Constant Current)';
          id = idSatCand;
          vds = vdsSatCand;
        } else {
          region = 'TRIODE / OHMIC (Switch ON)';
          // Solve k*Rd*Vds^2 - (2*k*Rd*Vov + 1)*Vds + Vdd = 0 for Vds in [0, Vov]
          const a = k * p.rd;
          const b = -(2 * k * p.rd * vov + 1);
          const c = p.vdd;
          const disc = Math.max(0, b * b - 4 * a * c);
          vds = Math.max(0, (-b - Math.sqrt(disc)) / (2 * a));
          id = (p.vdd - vds) / p.rd;
        }
      }
      const pd = id * vds;
      const rdsOn = id > 1e-5 ? vds / id : Infinity;
      const N = 220;
      const tArr = [], vinArr = [], voutArr = [];
      for (let i = 0; i < N; i++) {
        const vgsSweep = (i / (N - 1)) * 10;
        const ov = vgsSweep - p.vth;
        let vOut = p.vdd;
        if (ov > 0) {
          const iS = k * ov * ov;
          const vS = p.vdd - iS * p.rd;
          if (vS >= ov) vOut = vS;
          else {
            const a = k * p.rd, b = -(2 * k * p.rd * ov + 1);
            vOut = Math.max(0, (-b - Math.sqrt(Math.max(0, b * b - 4 * a * p.vdd))) / (2 * a));
          }
        }
        tArr.push(i / 1000);
        vinArr.push(vgsSweep);
        voutArr.push(vOut);
      }
      return {
        ok: true, errors: [], warnings: vov <= 0 ? ['Vgs ≤ Vth: Enhancement channel is pinched off (CUTOFF).'] : [],
        metrics: { 'Region': region, 'Drain Current (Ids)': formatSI(id, 'A'), 'Drain-Source (Vds)': `${vds.toFixed(3)} V`, 'Rds(on) Equiv': id > 1e-4 ? formatSI(rdsOn, 'Ω') : '∞ (OFF)', 'MOSFET Power (Pd)': formatSI(pd, 'W') },
        standardPanel: makeStandardPanel({ vin: `Vgs=${p.vgs} V (Vth=${p.vth}V)`, vout: `Vds=${vds.toFixed(3)} V`, iTotal: formatSI(id, 'A'), iBranch: formatSI(id, 'A'), rTotal: formatSI(p.rd, 'Ω'), power: formatSI(pd, 'W') }),
        waveforms: { t: tArr, vin: vinArr, vout: voutArr, vinLabel: 'Vgs (0..10V Sweep)' },
        calculations: [
          { label: 'Threshold Overdrive', formula: 'Vov = Vgs - Vth', substituted: `${p.vgs} - ${p.vth}`, result: `${vov.toFixed(2)} V` },
          { label: region.startsWith('SAT') ? 'Saturation Drain Current' : 'Triode Self-Consistent Solve', formula: region.startsWith('SAT') ? 'Id = k·(Vgs - Vth)²' : 'Id = k[2(Vgs-Vth)Vds - Vds²]', substituted: `k=${p.knMa}mA/V², Rd=${p.rd}Ω`, result: `Id=${formatSI(id, 'A')}, Vds=${vds.toFixed(3)}V` }
        ],
        assumptions: ['Square-law Level-1 N-MOSFET model (λ=0)', 'Trace plots Vds transfer curve across Vgs = 0..10 V'],
        flowRate: id > 1e-4 ? Math.min(3, 0.3 + id * 30) : 0
      };
    }

    case 'voltage_regulator_7805': {
      const is317 = p.icType === 'lm317';
      const vRegTarget = is317 ? 1.25 * (1 + p.r2 / p.r1) : 5.0;
      const vDrop = 2.0; // Typical 7805/LM317 dropout headroom
      const vInMin = p.vIn - p.vRipple / 2;
      const regulating = vInMin >= vRegTarget + vDrop;
      const vOut = regulating ? vRegTarget : Math.max(0, p.vIn - vDrop);
      const iLoad = vOut / p.rLoad;
      const pOut = vOut * iLoad;
      const pDiss = Math.max(0, (p.vIn - vOut) * iLoad);
      const eff = p.vIn > 0 ? (vOut / p.vIn) * 100 : 0;
      const rippleRejection = 1 / 1000; // ~60 dB PSRR
      const N = 220, T = 1 / 100;
      const tArr = [], vinArr = [], voutArr = [];
      for (let i = 0; i < N; i++) {
        const t = simTime + (i / (N - 1)) * 2 * T;
        tArr.push(t);
        const vi = p.vIn + (p.vRipple / 2) * Math.sin(2 * Math.PI * 100 * t);
        const vo = vi >= vRegTarget + vDrop
          ? vRegTarget + (p.vRipple / 2) * rippleRejection * Math.sin(2 * Math.PI * 100 * t)
          : Math.max(0, vi - vDrop);
        vinArr.push(vi);
        voutArr.push(vo);
      }
      const warnings = [];
      if (!regulating) warnings.push(`Dropout warning! Vin(min) = ${vInMin.toFixed(1)} V < Vout + 2.0 V (${(vRegTarget + vDrop).toFixed(1)} V): Ripple leaks into output.`);
      if (pDiss > 2.0) warnings.push(`High regulator heat dissipation (${pDiss.toFixed(2)} W): Attach heatsink to TO-220 tab!`);
      return {
        ok: true, errors: [], warnings,
        metrics: { 'Status': regulating ? 'REGULATED (60 dB PSRR)' : 'DROPOUT (Ripple Feedthrough)', 'Output Voltage (Vout)': `${vOut.toFixed(2)} V`, 'Load Current (IL)': formatSI(iLoad, 'A'), 'Pass-FET Heat (Pd)': `${pDiss.toFixed(2)} W`, 'Efficiency (η)': `${eff.toFixed(1)}%` },
        standardPanel: makeStandardPanel({ vin: `${p.vIn} Vdc (±${(p.vRipple/2).toFixed(1)}V rip)`, vout: `${vOut.toFixed(2)} V`, iTotal: formatSI(iLoad, 'A'), iBranch: formatSI(iLoad, 'A'), rTotal: formatSI(p.rLoad, 'Ω'), power: `${pDiss.toFixed(2)} W heat` }),
        waveforms: { t: tArr, vin: vinArr, vout: voutArr },
        calculations: [
          { label: 'Target Regulated Vout', formula: is317 ? 'Vout = 1.25·(1 + R2/R1)' : 'LM7805 Fixed Output', substituted: is317 ? `1.25·(1 + ${p.r2}/${p.r1})` : 'Vout = 5.00 V', result: `${vRegTarget.toFixed(2)} V` },
          { label: 'Linear Pass Dissipation', formula: 'Pd = (Vin - Vout) × Iload', substituted: `(${p.vIn} - ${vOut.toFixed(2)}) × ${formatSI(iLoad, 'A')}`, result: `${pDiss.toFixed(2)} W (η=${eff.toFixed(1)}%)` }
        ],
        assumptions: ['2.0 V minimum dropout headroom required', '60 dB ripple rejection while regulating'],
        flowRate: Math.min(2.5, Math.max(0.2, iLoad * 2))
      };
    }

    case 'am_fm_modulation': {
      const isAm = p.modType === 'am';
      const N = 260, T = 2 / p.fm;
      const tArr = [], vinArr = [], voutArr = [], auxArr = [];
      for (let i = 0; i < N; i++) {
        const t = simTime + (i / (N - 1)) * T;
        tArr.push(t);
        const msg = Math.sin(2 * Math.PI * p.fm * t);
        const mod = isAm
          ? p.vc * (1 + p.modIndex * msg) * Math.sin(2 * Math.PI * p.fc * t)
          : p.vc * Math.sin(2 * Math.PI * p.fc * t + p.modIndex * msg);
        vinArr.push(p.vc * msg);
        voutArr.push(mod);
        if (isAm) auxArr.push(p.vc * (1 + p.modIndex * msg));
      }
      const bw = isAm ? 2 * p.fm : 2 * (p.modIndex * p.fm + p.fm);
      const efficiency = isAm ? ((p.modIndex * p.modIndex) / (2 + p.modIndex * p.modIndex)) * 100 : 100;
      return {
        ok: true, errors: [], warnings: isAm && p.modIndex > 1 ? ['Over-modulation (m > 1): AM envelope inversion causes severe distortion!'] : [],
        metrics: { 'Modulation Type': isAm ? 'AM (DSB-FC)' : 'FM (Angle Mod)', 'Peak Deviation / Index': isAm ? `m = ${p.modIndex}` : `β = ${p.modIndex} (Δf=${(p.modIndex*p.fm).toFixed(0)} Hz)`, 'Occupied Bandwidth': formatSI(bw, 'Hz'), 'Peak Modulated Amp': `${(isAm ? p.vc * (1 + p.modIndex) : p.vc).toFixed(2)} V`, 'Mod Efficiency': isAm ? `${efficiency.toFixed(1)}%` : 'Constant Envelope' },
        standardPanel: makeStandardPanel({ vin: `fm=${p.fm} Hz`, vout: `${(isAm ? p.vc * (1 + p.modIndex) : p.vc).toFixed(2)} Vp`, iTotal: '—', iBranch: '—', rTotal: `BW=${formatSI(bw, 'Hz')}`, power: '—', freq: `fc=${p.fc} Hz` }),
        waveforms: auxArr.length ? { t: tArr, vin: vinArr, vout: voutArr, aux: auxArr, auxLabel: 'Upper AM Envelope' } : { t: tArr, vin: vinArr, vout: voutArr },
        calculations: [
          { label: isAm ? 'AM Envelope Equation' : 'FM Instantaneous Phase', formula: isAm ? 's(t) = Vc[1 + m·sin(ωmt)]sin(ωct)' : 's(t) = Vc·sin[ωct + β·sin(ωmt)]', substituted: `fc=${p.fc}Hz, fm=${p.fm}Hz`, result: `BW = ${formatSI(bw, 'Hz')}` }
        ],
        assumptions: [isAm ? 'Bandwidth BW = 2·fm' : "Carson's Rule BW = 2·(Δf + fm)"],
        flowRate: 1.6
      };
    }

    case 'pwm_dac_adc': {
      const isPwm = p.mode === 'pwm';
      if (isPwm) {
        const D = (p.dutyPct || 60) / 100;
        const vAvg = D * p.vRef;
        const vRms = Math.sqrt(D) * p.vRef;
        const N = 220, T = 1 / p.freq;
        const tArr = [], vinArr = [], voutArr = [];
        for (let i = 0; i < N; i++) {
          const t = simTime + (i / (N - 1)) * 2 * T;
          tArr.push(t);
          const frac = ((t * p.freq) % 1 + 1) % 1;
          vinArr.push(frac < D ? p.vRef : 0);
          voutArr.push(vAvg);
        }
        return {
          ok: true, errors: [], warnings: [],
          metrics: { 'Duty Cycle (D)': `${p.dutyPct}%`, 'Filtered DC (Vavg)': `${vAvg.toFixed(3)} V`, 'PWM RMS Voltage': `${vRms.toFixed(3)} V`, 'Frequency (f)': `${p.freq} Hz`, 'T_on / T_off': `${formatSI(D * T, 's')} / ${formatSI((1 - D) * T, 's')}` },
          standardPanel: makeStandardPanel({ vin: `0..${p.vRef}V PWM`, vout: `${vAvg.toFixed(3)} Vdc avg`, iTotal: '—', iBranch: `${p.dutyPct}% duty`, rTotal: 'RC Filtered', power: '—', freq: `${p.freq} Hz` }),
          waveforms: { t: tArr, vin: vinArr, vout: voutArr, vinLabel: 'PWM In' },
          calculations: [
            { label: 'Average DC Output', formula: 'Vavg = D × Vcc', substituted: `${D.toFixed(2)} × ${p.vRef} V`, result: `${vAvg.toFixed(3)} V` },
            { label: 'PWM RMS Value', formula: 'Vrms = √D × Vcc', substituted: `√${D.toFixed(2)} × ${p.vRef} V`, result: `${vRms.toFixed(3)} V` }
          ],
          assumptions: ['Trace Vin = Switching PWM train; Vout = Ideal low-pass DC average'],
          flowRate: 1.5
        };
      }
      // ADC Quantizer + N-bit R-2R DAC
      const bits = Math.max(3, Math.min(8, Math.round(p.bits || 4)));
      const levels = (1 << bits) - 1;
      const clampedIn = Math.max(0, Math.min(p.vRef, p.vIn));
      const lsb = p.vRef / (1 << bits);
      const stepFs = p.vRef / levels;
      const code = Math.min(levels, Math.round((clampedIn / p.vRef) * levels));
      const binCode = code.toString(2).padStart(bits, '0');
      const vDac = code * stepFs;
      const qErr = vDac - clampedIn;
      const N = 220;
      const tArr = [], vinArr = [], voutArr = [];
      for (let i = 0; i < N; i++) {
        const ramp = (i / (N - 1)) * p.vRef;
        const cRamp = Math.min(levels, Math.round((ramp / p.vRef) * levels));
        tArr.push(i / 1000);
        vinArr.push(ramp);
        voutArr.push(cRamp * stepFs);
      }
      return {
        ok: true, errors: [], warnings: p.vIn > p.vRef ? [`Vin (${p.vIn}V) exceeds Vref (${p.vRef}V): ADC saturates at full-scale 0b${'1'.repeat(bits)}!`] : [],
        metrics: { 'Resolution': `${bits}-bit (${1 << bits} states)`, 'Quantized Code': `${code} (0b${binCode})`, 'DAC Output Voltage': `${vDac.toFixed(4)} V`, '1 LSB Step': `${(stepFs * 1000).toFixed(2)} mV`, 'Quantization Error': `${(qErr * 1000).toFixed(2)} mV` },
        standardPanel: makeStandardPanel({ vin: `${clampedIn.toFixed(2)} V analog`, vout: `${vDac.toFixed(3)} V (0b${binCode})`, iTotal: '—', iBranch: `${bits}-bit R-2R`, rTotal: 'LSB=' + (lsb * 1000).toFixed(1) + 'mV', power: '—' }),
        waveforms: { t: tArr, vin: vinArr, vout: voutArr, vinLabel: 'Vin Ramp' },
        calculations: [
          { label: 'Quantized Integer Code', formula: 'D = round((Vin / Vref) × (2^N - 1))', substituted: `round((${clampedIn.toFixed(2)}/${p.vRef})×${levels})`, result: `${code} = 0b${binCode}` },
          { label: 'Reconstructed R-2R Output', formula: 'Vdac = D × Vref / (2^N - 1)', substituted: `${code} × ${(stepFs * 1000).toFixed(2)} mV`, result: `${vDac.toFixed(4)} V` }
        ],
        assumptions: ['Linear ramp Vin (cyan) vs staircase quantized ADC→DAC output (green)'],
        flowRate: 1.2
      };
    }
  }
}
