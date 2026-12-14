const PRACTICAL_LS_KEY = 'electrolab_practical_progress_v1';

export const DEFAULT_PRACTICAL_PROGRESS = {
  completedTasks: {}, // { [practicalId]: { simVerified: bool, troubleVerified: bool, calcVerified: bool, quizScore: number, quizTotal: number, completed: bool, updatedAt: number } }
  attempts: [] // [{ id, practicalId, title, type, score, maxScore, passed, detail, timestamp }]
};

export function loadPracticalProgress() {
  try {
    const raw = localStorage.getItem(PRACTICAL_LS_KEY);
    if (!raw) return { completedTasks: {}, attempts: [] };
    const parsed = JSON.parse(raw);
    return {
      completedTasks: parsed.completedTasks || {},
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : []
    };
  } catch {
    return { completedTasks: {}, attempts: [] };
  }
}

export function savePracticalProgress(state) {
  try {
    localStorage.setItem(PRACTICAL_LS_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

export function recordPracticalVerification(practicalId, title, patch, attemptInfo = null) {
  const state = loadPracticalProgress();
  const prev = state.completedTasks[practicalId] || {
    simVerified: false,
    troubleVerified: false,
    calcVerified: false,
    quizScore: 0,
    quizTotal: 0,
    completed: false
  };
  const merged = { ...prev, ...patch, updatedAt: Date.now() };
  const quizPassed = merged.quizTotal > 0 ? merged.quizScore >= Math.ceil(merged.quizTotal * 0.6) : false;
  merged.completed = Boolean(merged.simVerified && merged.calcVerified && (merged.quizTotal === 0 || quizPassed));

  state.completedTasks[practicalId] = merged;

  if (attemptInfo) {
    state.attempts = [
      {
        id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        practicalId,
        title,
        ...attemptInfo,
        timestamp: Date.now()
      },
      ...state.attempts
    ].slice(0, 60);
  }

  savePracticalProgress(state);
  return state;
}

export function resetPracticalProgress(practicalId = null) {
  if (!practicalId) {
    const fresh = { completedTasks: {}, attempts: [] };
    savePracticalProgress(fresh);
    return fresh;
  }
  const state = loadPracticalProgress();
  delete state.completedTasks[practicalId];
  state.attempts = state.attempts.filter((a) => a.practicalId !== practicalId);
  savePracticalProgress(state);
  return state;
}

export function verifyNumericFormulaAnswer(userInput, expected, tolerancePct = 2) {
  const num = Number(String(userInput).trim());
  if (!Number.isFinite(num)) {
    return { valid: false, pass: false, message: 'Enter a valid numeric value.' };
  }
  const tol = Math.max(1e-4, Math.abs(expected) * (tolerancePct / 100));
  const diff = Math.abs(num - expected);
  const pass = diff <= tol;
  return {
    valid: true,
    pass,
    entered: num,
    expected,
    message: pass
      ? `Correct! ${num} matches expected ${Number(expected.toFixed(4))} (within ±${tolerancePct}% tolerance).`
      : `Incorrect (${num}). Check the formula and units, then retry.`
  };
}
