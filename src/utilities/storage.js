const LS_KEY = 'elecspark_state_v1';
const LEGACY_LS_KEY = 'electrolab_state_v1';
const DB_NAME = 'ElecSparkDB';
const DB_VERSION = 1;
const STORE_EXPERIMENTS = 'experiments';

export const DEFAULT_USER_STATE = {
  theme: 'dark',
  learnerName: 'Electronics Engineer',
  dailyGoalTopics: 3,
  todayCompletedCount: 0,
  todayDate: new Date().toISOString().slice(0, 10),
  defaultDiodeModel: 'silicon',
  defaultSimSpeed: 1,
  completedAnalogTopics: [],
  completedDigitalTopics: [],
  lastTopic: { subject: 'analog', id: 'A1-1', title: 'Introduction to Electronics' },
  simulationCount: 0,
  quizHistory: [],
  recentExperiments: [],
  notesBySim: {}
};

export function loadUserState() {
  try {
    const raw = localStorage.getItem(LS_KEY) || localStorage.getItem(LEGACY_LS_KEY);
    if (!raw) return { ...DEFAULT_USER_STATE };
    const parsed = JSON.parse(raw);
    const today = new Date().toISOString().slice(0, 10);
    const merged = { ...DEFAULT_USER_STATE, ...parsed };
    if (merged.todayDate !== today) {
      merged.todayDate = today;
      merged.todayCompletedCount = 0;
    }
    return merged;
  } catch {
    return { ...DEFAULT_USER_STATE };
  }
}

export function saveUserState(state) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_EXPERIMENTS)) {
        db.createObjectStore(STORE_EXPERIMENTS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

const LS_EXP_FALLBACK = 'elecspark_experiments_fallback_v1';

export async function getAllSavedExperiments() {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_EXPERIMENTS, 'readonly');
      const store = tx.objectStore(STORE_EXPERIMENTS);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result || []).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      return JSON.parse(localStorage.getItem(LS_EXP_FALLBACK) || '[]');
    } catch {
      return [];
    }
  }
}

export async function saveExperimentRecord(record) {
  const item = {
    ...record,
    id: record.id || `exp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    updatedAt: Date.now()
  };
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_EXPERIMENTS, 'readwrite');
      tx.objectStore(STORE_EXPERIMENTS).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const list = await getAllSavedExperiments();
    const next = [item, ...list.filter((x) => x.id !== item.id)];
    localStorage.setItem(LS_EXP_FALLBACK, JSON.stringify(next));
  }
  return item;
}

export async function deleteExperimentRecord(id) {
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_EXPERIMENTS, 'readwrite');
      tx.objectStore(STORE_EXPERIMENTS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const list = await getAllSavedExperiments();
    localStorage.setItem(LS_EXP_FALLBACK, JSON.stringify(list.filter((x) => x.id !== id)));
  }
}

export function buildExperimentMarkdownReport(exp) {
  const lines = [
    `# ElecSpark Experiment Report: ${exp.name}`,
    ``,
    `- **Circuit Type**: ${exp.circuitLabel || exp.circuitId}`,
    `- **Category**: ${exp.category || 'Analog/Digital Lab'}`,
    `- **Saved At**: ${new Date(exp.updatedAt || Date.now()).toLocaleString()}`,
    ``,
    `## Parameters`,
    ...Object.entries(exp.params || {}).map(([k, v]) => `- **${k}**: \`${v}\``),
    ``,
    `## Measured / Simulated Outputs`,
    ...Object.entries(exp.metrics || {}).map(([k, v]) => `- **${k}**: \`${v}\``),
    ``,
    `## Observation Notes`,
    exp.notes ? exp.notes : '_No observation notes recorded._',
    ``
  ];
  return lines.join('\n');
}
