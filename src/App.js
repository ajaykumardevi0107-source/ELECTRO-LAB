import { useState, useEffect, useMemo } from 'react';
import { html } from './utilities/reactHtml.js';
import { Sidebar } from './components/Sidebar/Sidebar.js';
import { Header } from './components/Header/Header.js';
import { DashboardPage } from './pages/Dashboard/DashboardPage.js';
import { CurriculumPage } from './pages/Analog/CurriculumPage.js';
import { SimulatorPage } from './pages/Simulator/SimulatorPage.js';
import { PowerSupplySimulator } from './components/PowerSupply/PowerSupplySimulator.js';
import { FilterLearningModule } from './pages/Filters/FilterLearningModule.js';
import { GoogleDocsLibraryPage } from './pages/StudyMaterials/GoogleDocsLibraryPage.js';
import { OscilloscopePage } from './pages/Oscilloscope/OscilloscopePage.js';
import { KMapPage } from './pages/KMap/KMapPage.js';
import { ComponentsPage } from './pages/Components/ComponentsPage.js';
import { HardwareLabPage } from './pages/HardwareLab/HardwareLabPage.js';
import { VirtualElectronicsLabPage } from './pages/VirtualLab/VirtualElectronicsLabPage.js';
import { CalculationsPage } from './pages/Calculations/CalculationsPage.js';
import { ExaminationPage, VivaPreparationPage } from './pages/Examination/ExaminationPage.js';
import { ExperimentsPage, LearningProgressPage, SettingsPage } from './pages/Experiments/ExperimentsPage.js';
import { AboutPage } from './pages/About/AboutPage.js';
import { ANALOG_MODULES, buildAnalogTopicCatalog } from './data/analogTopics/analogCurriculum.js';
import { DIGITAL_MODULES, buildDigitalTopicCatalog } from './data/digitalTopics/digitalCurriculum.js';
import {
  DEFAULT_USER_STATE,
  loadUserState,
  saveUserState,
  getAllSavedExperiments,
  saveExperimentRecord,
  deleteExperimentRecord
} from './utilities/storage.js';

export function App() {
  const [activePage, setActivePage] = useState(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('circuit')) return 'simulator';
    return q.get('page') || 'dashboard';
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userState, setUserState] = useState(() => loadUserState());
  const [savedExperiments, setSavedExperiments] = useState([]);
  const [selectedAnalogTopic, setSelectedAnalogTopic] = useState(null);
  const [selectedDigitalTopic, setSelectedDigitalTopic] = useState(null);
  const [simLaunch, setSimLaunch] = useState(() => {
    const q = new URLSearchParams(window.location.search);
    const cid = q.get('circuit');
    if (!cid) return null;
    const overrides = {};
    for (const [k, v] of q.entries()) {
      if (k !== 'circuit' && k !== 'page' && k !== 'subject') {
        const num = Number(v);
        overrides[k] = Number.isNaN(num) || v === '' ? v : num;
      }
    }
    return { type: 'topic', subject: q.get('subject') || 'analog', simId: cid, params: overrides, ts: 1 };
  });
  const [searchQuery, setSearchQuery] = useState('');

  const analogTopics = useMemo(() => buildAnalogTopicCatalog(), []);
  const digitalTopics = useMemo(() => buildDigitalTopicCatalog(), []);
  const allTopics = useMemo(() => [...analogTopics, ...digitalTopics], [analogTopics, digitalTopics]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', userState.theme || 'dark');
    saveUserState(userState);
  }, [userState]);

  useEffect(() => {
    getAllSavedExperiments().then(setSavedExperiments);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return allTopics.filter((t) => t.title.toLowerCase().includes(q) || t.summary.toLowerCase().includes(q));
  }, [searchQuery, allTopics]);

  const handleOpenTopic = (topic) => {
    if (!topic) return;
    setUserState((prev) => ({
      ...prev,
      lastTopic: { subject: topic.subject, id: topic.id, title: topic.title }
    }));
    if (topic.subject === 'analog') {
      setSelectedAnalogTopic(topic);
      setActivePage('analog');
    } else {
      setSelectedDigitalTopic(topic);
      setActivePage('digital');
    }
  };

  const handleToggleComplete = (topic) => {
    setUserState((prev) => {
      const key = topic.subject === 'analog' ? 'completedAnalogTopics' : 'completedDigitalTopics';
      const exists = prev[key].includes(topic.id);
      const nextArr = exists ? prev[key].filter((id) => id !== topic.id) : [...prev[key], topic.id];
      return {
        ...prev,
        [key]: nextArr,
        todayCompletedCount: exists ? prev.todayCompletedCount : prev.todayCompletedCount + 1
      };
    });
  };

  const handleLaunchSimulator = (topic) => {
    if (topic && topic.simId === 'KMAP') {
      setActivePage('kmap');
      return;
    }
    setSimLaunch(topic ? { type: 'topic', subject: topic.subject, simId: topic.simId, ts: Date.now() } : null);
    setActivePage('simulator');
  };

  const handleSaveExperiment = async (record) => {
    const saved = await saveExperimentRecord(record);
    const list = await getAllSavedExperiments();
    setSavedExperiments(list);
    setUserState((prev) => ({ ...prev, simulationCount: prev.simulationCount + 1 }));
    return saved;
  };

  const handleDeleteExperiment = async (id) => {
    await deleteExperimentRecord(id);
    const list = await getAllSavedExperiments();
    setSavedExperiments(list);
  };

  const handleLoadExperiment = (exp) => {
    setSimLaunch({ type: 'experiment', experiment: exp, ts: Date.now() });
    setActivePage('simulator');
  };

  const analogPct = Math.round((userState.completedAnalogTopics.length / analogTopics.length) * 100);
  const digitalPct = Math.round((userState.completedDigitalTopics.length / digitalTopics.length) * 100);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return html`<${DashboardPage}
          userState=${userState}
          analogTopics=${analogTopics}
          digitalTopics=${digitalTopics}
          savedExperiments=${savedExperiments}
          onNavigate=${setActivePage}
          onOpenTopic=${handleOpenTopic}
          onLoadExperiment=${handleLoadExperiment}
        />`;
      case 'analog':
        return html`<${CurriculumPage}
          subject="analog"
          modules=${ANALOG_MODULES}
          topics=${analogTopics}
          completedIds=${userState.completedAnalogTopics}
          selectedTopic=${selectedAnalogTopic}
          onSelectTopic=${(t) => {
            setSelectedAnalogTopic(t);
            if (t) setUserState((p) => ({ ...p, lastTopic: { subject: 'analog', id: t.id, title: t.title } }));
          }}
          onToggleComplete=${handleToggleComplete}
          onLaunchSimulator=${handleLaunchSimulator}
          onNavigate=${setActivePage}
        />`;
      case 'digital':
        return html`<${CurriculumPage}
          subject="digital"
          modules=${DIGITAL_MODULES}
          topics=${digitalTopics}
          completedIds=${userState.completedDigitalTopics}
          selectedTopic=${selectedDigitalTopic}
          onSelectTopic=${(t) => {
            setSelectedDigitalTopic(t);
            if (t) setUserState((p) => ({ ...p, lastTopic: { subject: 'digital', id: t.id, title: t.title } }));
          }}
          onToggleComplete=${handleToggleComplete}
          onLaunchSimulator=${handleLaunchSimulator}
          onNavigate=${setActivePage}
        />`;
      case 'simulator':
        return html`<${SimulatorPage}
          initialLaunch=${simLaunch}
          userState=${userState}
          savedExperiments=${savedExperiments}
          onSaveExperiment=${handleSaveExperiment}
          onIncrementSimCount=${() => setUserState((p) => ({ ...p, simulationCount: p.simulationCount + 1 }))}
        />`;
      case 'power_supply':
        return html`<${PowerSupplySimulator} onBack=${() => setActivePage('analog')} />`;
      case 'filters':
        return html`<${FilterLearningModule} onBack=${() => setActivePage('analog')} />`;
      case 'study_materials':
        return html`<${GoogleDocsLibraryPage} />`;
      case 'oscilloscope':
        return html`<${OscilloscopePage} />`;
      case 'kmap':
        return html`<${KMapPage} />`;
      case 'components':
        return html`<${ComponentsPage} />`;
      case 'hardware':
        return html`<${HardwareLabPage} onLaunchSimulator=${() => handleLaunchSimulator(null)} onLaunchVirtualLab=${() => setActivePage('virtual_lab')} />`;
      case 'virtual_lab':
        return html`<${VirtualElectronicsLabPage} />`;
      case 'calculations':
        return html`<${CalculationsPage} />`;
      case 'examination':
        return html`<${ExaminationPage}
          userState=${userState}
          onRecordQuiz=${(rec) => setUserState((p) => ({ ...p, quizHistory: [rec, ...p.quizHistory] }))}
        />`;
      case 'viva':
        return html`<${VivaPreparationPage} analogTopics=${analogTopics} digitalTopics=${digitalTopics} />`;
      case 'experiments':
        return html`<${ExperimentsPage}
          savedExperiments=${savedExperiments}
          onLoadExperiment=${handleLoadExperiment}
          onDeleteExperiment=${handleDeleteExperiment}
        />`;
      case 'progress':
        return html`<${LearningProgressPage}
          userState=${userState}
          analogModules=${ANALOG_MODULES}
          analogTopics=${analogTopics}
          digitalModules=${DIGITAL_MODULES}
          digitalTopics=${digitalTopics}
          onNavigate=${setActivePage}
        />`;
      case 'about':
        return html`<${AboutPage} onNavigate=${setActivePage} />`;
      case 'settings':
        return html`<${SettingsPage}
          userState=${userState}
          onUpdateSettings=${(patch) => setUserState((p) => ({ ...p, ...patch }))}
          onResetProgress=${() => setUserState({ ...DEFAULT_USER_STATE, theme: userState.theme, learnerName: userState.learnerName })}
        />`;
      default:
        return null;
    }
  };

  return html`
    <div className="app-shell">
      <${Sidebar}
        activePage=${activePage}
        onNavigate=${(id) => {
          setActivePage(id);
          if (id === 'analog') setSelectedAnalogTopic(null);
          if (id === 'digital') setSelectedDigitalTopic(null);
        }}
        isOpen=${sidebarOpen}
        onClose=${() => setSidebarOpen(false)}
        analogPct=${analogPct}
        digitalPct=${digitalPct}
      />

      <div className="lab-main">
        <${Header}
          activePage=${activePage}
          activeTopic=${activePage === 'analog' ? selectedAnalogTopic : activePage === 'digital' ? selectedDigitalTopic : null}
          userState=${userState}
          onToggleTheme=${() => setUserState((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}
          onOpenMenu=${() => setSidebarOpen(true)}
          searchQuery=${searchQuery}
          onSearchChange=${setSearchQuery}
          searchResults=${searchResults}
          onSelectTopic=${handleOpenTopic}
          onNavigate=${(id) => {
            setActivePage(id);
            if (id === 'analog') setSelectedAnalogTopic(null);
            if (id === 'digital') setSelectedDigitalTopic(null);
          }}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          ${renderPage()}
        </main>

        <footer className="px-4 sm:px-6 py-4 border-t text-xs font-mono relative"
                style=${{ borderColor: 'var(--border-subtle)', background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="led-dot led-dot-cyan" style=${{ width: '7px', height: '7px' }}></span>
              <strong style=${{ color: 'var(--text-primary)' }}>ElecSpark – Interactive Electronics Learning & Simulation Platform</strong>
              <span className="hidden md:inline"> • Learn Electronics. Design Circuits. Simulate Real-Time. Master Engineering.</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button onClick=${() => setActivePage('analog')} className="hover:underline" style=${{ color: 'var(--accent-cyan-bright)' }}>Analog</button>
              <button onClick=${() => setActivePage('digital')} className="hover:underline" style=${{ color: 'var(--accent-purple-bright)' }}>Digital</button>
              <button onClick=${() => setActivePage('simulator')} className="hover:underline" style=${{ color: 'var(--accent-spark-bright)' }}>Simulator</button>
              <button onClick=${() => setActivePage('virtual_lab')} className="hover:underline" style=${{ color: 'var(--accent-emerald-bright)' }}>Breadboard</button>
              <button onClick=${() => setActivePage('kmap')} className="hover:underline" style=${{ color: 'var(--accent-blue-bright)' }}>K-Map</button>
              <button onClick=${() => setActivePage('about')} className="hover:underline" style=${{ color: 'var(--text-secondary)' }}>About</button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  `;
}
