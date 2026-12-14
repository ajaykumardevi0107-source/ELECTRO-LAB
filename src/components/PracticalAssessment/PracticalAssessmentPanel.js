import { useState } from 'react';
import { html } from '../../utilities/reactHtml.js';
import {
  loadPracticalProgress,
  recordPracticalVerification,
  resetPracticalProgress,
  verifyNumericFormulaAnswer
} from '../../utilities/practicalProgress.js';

export const PRACTICAL_TASKS_DATA = {
  led_circuit: {
    id: 'sim_led_circuit',
    title: 'Series LED & Current-Limiting Resistor Practical',
    objective: 'Construct and verify a forward-biased LED circuit with proper DC supply control, SPST switch control, wire continuity, and current-limiting resistance.',
    components: ['DC Power Supply (9 V)', 'SPST Toggle Switch', 'Current-Limiting Resistor (750 Ω)', '5mm Red LED (Vf = 2.0 V)', 'Connecting Wires'],
    instructions: [
      'Ensure DC Power Supply is ON (9 V) and SPST Switch is CLOSED.',
      'Connect R = 750 Ω in series between switch and LED Anode (+).',
      'Connect LED Cathode (−) back to GND via intact return wire.'
    ],
    expectedBehaviour: 'With Vs = 9 V, Vf = 2.0 V, and R = 750 Ω, loop current I = (9 − 2)/750 = 9.33 mA. LED glows steadily. Opening switch or turning power OFF drops I to 0.00 mA and turns LED OFF.',
    simTaskLabel: 'Energize the circuit safely with LED ON and current between 5 mA and 20 mA.',
    verifySimTask: (simResult) => {
      const st = simResult?.circuitStatus;
      if (!st || !st.powerOn) return { pass: false, msg: 'Power supply is OFF. Turn Power Supply ON.' };
      if (!st.switchClosed) return { pass: false, msg: 'Switch is OPEN. Close the switch to complete the loop.' };
      if (!st.wireConnected) return { pass: false, msg: 'Wire is disconnected. Reconnect the broken wire.' };
      if (!st.ledOn) return { pass: false, msg: `LED is OFF (${st.connectionStatus}). Check polarity and Vs > Vf.` };
      const iMa = st.iLed * 1000;
      if (iMa < 5 || iMa > 20) return { pass: false, msg: `Current is ${iMa.toFixed(2)} mA. Adjust R or Vs so 5 mA ≤ I ≤ 20 mA.` };
      return { pass: true, msg: `Verified! LED ON safely at ${iMa.toFixed(2)} mA.` };
    },
    troublePrompt: 'Troubleshooting Task: Test what happens when you switch Fault Mode to "Reversed Polarity" or "Open Wire", observe the 0 mA diagnostic, then restore normal forward wiring.',
    calcPrompt: 'Calculate the exact series resistor R (in Ω) needed for a 9 V supply, Red LED (Vf = 2.0 V), and target current I = 10 mA:',
    calcAnswer: 700,
    calcTolerancePct: 3,
    quiz: {
      q: 'What happens if you click the LED directly while the DC supply is switched OFF?',
      options: ['The LED remains OFF because no electrical current can flow', 'The LED turns ON independently', 'The resistor generates 9 V', 'Current becomes infinite'],
      ans: 0
    }
  },
  wheatstone_bridge: {
    id: 'practical_wheatstone_bridge',
    title: 'Wheatstone Bridge Null-Balance Practical',
    objective: 'Balance a four-arm resistive bridge to achieve zero galvanometer deflection and solve unknown resistance R4.',
    components: ['DC Supply (10 V)', 'Ratio Resistors R1, R2', 'Standard Resistor R3', 'Unknown Arm R4', 'Center-Zero Galvanometer G'],
    instructions: [
      'Connect DC supply across top node A (+Vs) and bottom node C (GND).',
      'Connect Galvanometer between middle junctions B and D.',
      'Tune R3 or R4 until R1/R2 = R3/R4 and Vout = 0.0000 V.'
    ],
    expectedBehaviour: 'At null balance, VB = VD, Vout = 0 V, and Ig = 0 A. Unbalancing any resistor produces non-zero Vout and deflects the galvanometer.',
    simTaskLabel: 'Tune R1, R2, R3, R4 to achieve a BALANCED BRIDGE (Ig = 0 A, Vout = 0 V).',
    verifySimTask: (simResult) => {
      const wb = simResult?.bridgeData;
      if (!wb || !wb.powerOn) return { pass: false, msg: 'Turn DC Supply ON first.' };
      if (!wb.balanced) return { pass: false, msg: `Bridge unbalanced (Vout = ${wb.vOut.toFixed(3)} V). Set R4 = ${wb.r4Balanced.toFixed(0)} Ω.` };
      return { pass: true, msg: 'Verified! BALANCED BRIDGE achieved (Vout = 0.0000 V, Ig = 0 A).' };
    },
    troublePrompt: 'Troubleshooting Task: Unbalance R4 away from R2·R3/R1 to observe deflection direction, then re-balance.',
    calcPrompt: 'If R1 = 1000 Ω, R2 = 2000 Ω, and R3 = 1500 Ω at balance, calculate R4 (in Ω):',
    calcAnswer: 3000,
    calcTolerancePct: 2,
    quiz: {
      q: 'Which formula gives unknown resistance R4 when the Wheatstone Bridge is balanced?',
      options: ['R4 = (R2 × R3) / R1', 'R4 = (R1 × R2) / R3', 'R4 = R1 + R2 + R3', 'R4 = Vs / Ig'],
      ans: 0
    }
  },
  ohms_law: {
    id: 'sim_ohms_law',
    title: "Ohm's Law & DC Loop Practical",
    objective: 'Verify linear V = I × R relationship and switch/power continuity in a closed DC circuit.',
    components: ['DC Power Supply (9 V)', 'SPST Switch', 'Load Resistor R1 (1 kΩ)'],
    instructions: ['Turn DC Supply ON and close the SPST switch.', 'Verify current I = Vs / R1 and power P = Vs × I.'],
    expectedBehaviour: 'At 9 V and 1 kΩ, current equals 9.00 mA and resistor dissipates 81 mW.',
    simTaskLabel: 'Energize the circuit with Power ON, Switch CLOSED, and Wire Connected.',
    verifySimTask: (simResult) => {
      const st = simResult?.circuitStatus;
      if (!st || !st.powerOn || !st.switchClosed || !st.wireConnected) {
        return { pass: false, msg: 'Ensure Power is ON, Switch is CLOSED, and Wire is connected.' };
      }
      return { pass: true, msg: `Verified! Active closed DC loop carrying ${(st.iLed * 1000).toFixed(2)} mA.` };
    },
    troublePrompt: 'Troubleshooting Task: Toggle Switch OPEN and confirm current drops cleanly to 0.00 mA.',
    calcPrompt: 'With Vs = 12 V and R1 = 2400 Ω, calculate the circuit current in mA:',
    calcAnswer: 5,
    calcTolerancePct: 2,
    quiz: {
      q: 'If resistance doubles while DC supply voltage stays constant, what happens to current?',
      options: ['Current halves (I = V/R)', 'Current doubles', 'Current becomes zero', 'Voltage doubles'],
      ans: 0
    }
  }
};

export function PracticalAssessmentPanel({ circuitId, simResult }) {
  const task = PRACTICAL_TASKS_DATA[circuitId] || null;
  const [calcInput, setCalcInput] = useState('');
  const [calcMsg, setCalcMsg] = useState(null);
  const [simMsg, setSimMsg] = useState(null);
  const [quizChoice, setQuizChoice] = useState(null);
  const [quizMsg, setQuizMsg] = useState(null);
  const [progress, setProgress] = useState(() => loadPracticalProgress());

  if (!task) return null;
  const state = progress.completedTasks[task.id] || {};
  const relevantAttempts = progress.attempts.filter((a) => a.practicalId === task.id).slice(0, 5);
  const scoreCount = (state.simVerified ? 1 : 0) + (state.calcVerified ? 1 : 0) + ((state.quizScore || 0) > 0 ? 1 : 0);

  const handleCheckSim = () => {
    const res = task.verifySimTask(simResult);
    setSimMsg(res);
    if (res.pass) {
      setProgress(recordPracticalVerification(task.id, task.title, { simVerified: true }, { type: 'simulation', score: 1, maxScore: 1, passed: true, detail: res.msg }));
    } else {
      setProgress(recordPracticalVerification(task.id, task.title, {}, { type: 'simulation', score: 0, maxScore: 1, passed: false, detail: res.msg }));
    }
  };

  const handleCheckCalc = () => {
    const res = verifyNumericFormulaAnswer(calcInput, task.calcAnswer, task.calcTolerancePct);
    setCalcMsg(res);
    setProgress(recordPracticalVerification(
      task.id,
      task.title,
      res.pass ? { calcVerified: true } : {},
      { type: 'calculation', score: res.pass ? 1 : 0, maxScore: 1, passed: res.pass, detail: res.message }
    ));
  };

  const handleCheckQuiz = () => {
    if (quizChoice === null) return;
    const pass = quizChoice === task.quiz.ans;
    setQuizMsg(pass ? '✓ Correct! Assessment passed.' : '✗ Incorrect — review circuit behaviour and retry.');
    setProgress(recordPracticalVerification(
      task.id,
      task.title,
      { quizScore: pass ? 1 : 0, quizTotal: 1 },
      { type: 'assessment', score: pass ? 1 : 0, maxScore: 1, passed: pass, detail: pass ? 'Final check passed' : 'Final check incorrect' }
    ));
  };

  return html`
    <div className="lab-card p-4 space-y-3.5" style=${{ borderColor: 'rgba(16,185,129,0.35)' }}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5" style=${{ borderColor: 'var(--border-subtle)' }}>
        <div>
          <div className="text-[11px] font-mono text-emerald-400">STUDENT PRACTICAL LEARNING & ASSESSMENT</div>
          <h4 className="font-display font-bold text-base" style=${{ color: 'var(--text-primary)' }}>${task.title}</h4>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="lab-badge ${state.completed ? 'badge-l1' : 'badge-warn'}">
            ${state.completed ? '✓ Completed' : `Score: ${scoreCount}/3`}
          </span>
          <button
            onClick=${() => {
              setCalcMsg(null); setSimMsg(null); setQuizMsg(null); setQuizChoice(null); setCalcInput('');
              setProgress(resetPracticalProgress(task.id));
            }}
            className="lab-btn lab-btn-ghost px-2 py-1 text-[11px]"
          >Reset & Retry</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="p-3 rounded-lg space-y-1.5" style=${{ background: 'var(--bg-input)' }}>
          <div><strong className="text-cyan-400">1. Learning Objective:</strong> <span style=${{ color: 'var(--text-secondary)' }}>${task.objective}</span></div>
          <div><strong className="text-violet-400">2. Required Components:</strong> <span style=${{ color: 'var(--text-secondary)' }}>${task.components.join(', ')}</span></div>
          <div>
            <strong className="text-amber-400">3. Construction Instructions:</strong>
            <ol className="list-decimal pl-4 mt-1 space-y-0.5" style=${{ color: 'var(--text-secondary)' }}>
              ${task.instructions.map((s) => html`<li key=${s}>${s}</li>`)}
            </ol>
          </div>
          <div><strong className="text-emerald-400">4. Expected Behaviour:</strong> <span style=${{ color: 'var(--text-secondary)' }}>${task.expectedBehaviour}</span></div>
        </div>

        <div className="space-y-2.5">
          <!-- 5. Simulation Task -->
          <div className="p-2.5 rounded-lg space-y-1.5" style=${{ background: 'var(--bg-input)' }}>
            <div className="font-semibold text-cyan-300">5. Live Simulation Task: ${task.simTaskLabel}</div>
            <button onClick=${handleCheckSim} className="lab-btn lab-btn-secondary px-3 py-1 text-xs">✓ Verify Live Circuit</button>
            ${simMsg && html`<div className="font-mono ${simMsg.pass ? 'text-emerald-400' : 'text-amber-300'}">${simMsg.msg}</div>`}
          </div>

          <!-- 6. Troubleshooting Task -->
          <div className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)', color: 'var(--text-secondary)' }}>
            <strong className="text-amber-300">6. Troubleshooting:</strong> ${task.troublePrompt}
          </div>

          <!-- 7. Formula Exercise -->
          <div className="p-2.5 rounded-lg space-y-1.5" style=${{ background: 'var(--bg-input)' }}>
            <div className="font-semibold text-violet-300">7. Formula Exercise: ${task.calcPrompt}</div>
            <div className="flex gap-2">
              <input type="number" step="0.01" className="lab-input flex-1 text-xs font-mono" value=${calcInput} onInput=${(e) => setCalcInput(e.target.value)} placeholder="Numeric answer" />
              <button onClick=${handleCheckCalc} className="lab-btn lab-btn-secondary px-3 py-1 text-xs">Check</button>
            </div>
            ${calcMsg && html`<div className="font-mono ${calcMsg.pass ? 'text-emerald-400' : 'text-rose-400'}">${calcMsg.message}</div>`}
          </div>

          <!-- 8. Final Assessment -->
          <div className="p-2.5 rounded-lg space-y-1.5" style=${{ background: 'var(--bg-input)' }}>
            <div className="font-semibold text-emerald-300">8. Final Assessment: ${task.quiz.q}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              ${task.quiz.options.map((opt, idx) => html`
                <button key=${idx} onClick=${() => setQuizChoice(idx)}
                        className="p-1.5 rounded text-left text-[11px]"
                        style=${{ background: 'var(--bg-panel)', border: `1px solid ${quizChoice === idx ? '#22d3ee' : 'var(--border-subtle)'}`, color: 'var(--text-secondary)' }}>
                  ${String.fromCharCode(65 + idx)}. ${opt}
                </button>
              `)}
            </div>
            <div className="flex items-center justify-between gap-2">
              <button onClick=${handleCheckQuiz} className="lab-btn lab-btn-primary px-3 py-1 text-xs">Submit Check</button>
              ${quizMsg && html`<span className="font-mono text-[11px] ${quizChoice === task.quiz.ans ? 'text-emerald-400' : 'text-rose-400'}">${quizMsg}</span>`}
            </div>
          </div>
        </div>
      </div>

      ${relevantAttempts.length > 0 && html`
        <div className="pt-2 border-t text-[11px] font-mono space-y-1" style=${{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
          <div>Recent Attempt History:</div>
          ${relevantAttempts.map((a) => html`
            <div key=${a.id} className="flex justify-between gap-2">
              <span className="truncate">${new Date(a.timestamp).toLocaleTimeString()} • [${a.type}] ${a.detail}</span>
              <span className=${a.passed ? 'text-emerald-400' : 'text-rose-400'}>${a.passed ? 'PASS' : 'RETRY'}</span>
            </div>
          `)}
        </div>
      `}
    </div>
  `;
}
