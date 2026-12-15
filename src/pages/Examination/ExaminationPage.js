import { useState, useEffect, useMemo } from 'react';
import { html } from '../../utilities/reactHtml.js';
import { QUESTION_BANK } from '../../data/questions/questionBank.js';

export function ExaminationPage({ userState, onRecordQuiz }) {
  const [levelFilter, setLevelFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [timerActive, setTimerActive] = useState(false);

  const questions = useMemo(
    () => QUESTION_BANK.filter((q) => (levelFilter === 'all' || q.level === levelFilter) && (subjectFilter === 'all' || q.subject === subjectFilter)),
    [levelFilter, subjectFilter]
  );

  useEffect(() => {
    if (!timerActive || submitted) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setSubmitted(true);
          setTimerActive(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerActive, submitted]);

  const checkCorrect = (q, ans) => {
    if (ans === undefined || ans === '') return false;
    if (q.type === 'fill_blank') {
      return q.acceptedAnswers.includes(String(ans).trim().toLowerCase());
    }
    if (q.type === 'numerical') {
      const n = Number(ans);
      return !Number.isNaN(n) && Math.abs(n - q.numericAnswer) <= (q.tolerance || 1);
    }
    return Number(ans) === q.answer;
  };

  const scoreInfo = useMemo(() => {
    let correct = 0;
    const byTopic = {};
    questions.forEach((q) => {
      const ok = checkCorrect(q, answers[q.id]);
      if (ok) correct++;
      if (!byTopic[q.topic]) byTopic[q.topic] = { total: 0, ok: 0 };
      byTopic[q.topic].total++;
      if (ok) byTopic[q.topic].ok++;
    });
    const pct = questions.length ? Math.round((correct / questions.length) * 100) : 0;
    return { correct, total: questions.length, pct, byTopic };
  }, [questions, answers]);

  const handleSubmit = () => {
    setSubmitted(true);
    setTimerActive(false);
    onRecordQuiz({
      date: new Date().toISOString(),
      level: levelFilter,
      subject: subjectFilter,
      score: scoreInfo.correct,
      total: scoreInfo.total,
      pct: scoreInfo.pct
    });
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(600);
    setTimerActive(true);
  };

  const weakTopics = Object.entries(scoreInfo.byTopic)
    .filter(([, st]) => st.ok < st.total)
    .map(([topic]) => topic);

  return html`
    <div className="space-y-4 page-enter">
      <!-- Exam Controls -->
      <div className="lab-card glow-rose p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <select className="lab-select text-xs" value=${levelFilter} onChange=${(e) => { setLevelFilter(e.target.value); setSubmitted(false); }}>
            <option value="all">All Levels (${QUESTION_BANK.length} Questions)</option>
            <option value="beginner">Level 1: Beginner</option>
            <option value="intermediate">Level 2: Intermediate</option>
            <option value="advanced">Level 3: Advanced</option>
          </select>
          <select className="lab-select text-xs" value=${subjectFilter} onChange=${(e) => { setSubjectFilter(e.target.value); setSubmitted(false); }}>
            <option value="all">Analog + Digital</option>
            <option value="analog">Analog Only</option>
            <option value="digital">Digital Only</option>
          </select>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="px-3 py-1.5 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)', color: secondsLeft < 60 ? '#fb7185' : 'var(--accent-cyan-bright)' }}>
            ⏱ ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}
          </div>
          <button onClick=${() => setTimerActive(!timerActive)} className="lab-btn lab-btn-ghost px-2.5 py-1 text-xs">
            ${timerActive ? 'Pause Timer' : 'Start Timed Mode'}
          </button>
          <button onClick=${handleReset} className="lab-btn lab-btn-secondary px-2.5 py-1 text-xs">Reset Exam</button>
        </div>
      </div>

      ${submitted && html`
        <div className="lab-card p-4 space-y-2" style=${{ borderColor: 'var(--accent-cyan)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-bold text-lg text-emerald-400">
              Examination Result: ${scoreInfo.correct} / ${scoreInfo.total} (${scoreInfo.pct}%)
            </h3>
            <span className="lab-badge ${scoreInfo.pct >= 75 ? 'badge-l1' : 'badge-warn'}">
              ${scoreInfo.pct >= 75 ? 'PASS — Strong Mastery' : 'Revision Recommended'}
            </span>
          </div>
          ${weakTopics.length > 0 && html`
            <div className="text-xs" style=${{ color: 'var(--text-secondary)' }}>
              <strong className="text-amber-400">Recommended Revision Topics: </strong>
              ${weakTopics.join(', ')}
            </div>
          `}
        </div>
      `}

      <!-- Questions -->
      <div className="space-y-3">
        ${questions.map((q, idx) => {
          const val = answers[q.id];
          const ok = checkCorrect(q, val);
          return html`
            <div key=${q.id} className="lab-card p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="lab-badge badge-l${q.level === 'beginner' ? 1 : q.level === 'intermediate' ? 2 : 3}">
                    ${q.level.toUpperCase()}
                  </span>
                  <span className="text-xs font-mono" style=${{ color: '#a78bfa' }}>${q.type.replace('_', ' ').toUpperCase()} • ${q.topic}</span>
                </div>
                ${submitted && html`
                  <span className="text-xs font-mono font-bold ${ok ? 'text-emerald-400' : 'text-rose-400'}">
                    ${ok ? '✓ +1 Mark' : '✗ 0 Marks'}
                  </span>
                `}
              </div>

              <div className="text-sm font-medium" style=${{ color: 'var(--text-primary)' }}>
                ${idx + 1}. ${q.question}
              </div>

              ${q.options
                ? html`
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    ${q.options.map((opt, oi) => {
                      const picked = Number(val) === oi;
                      const isRight = oi === q.answer;
                      let border = picked ? 'var(--accent-cyan)' : 'var(--border-subtle)';
                      if (submitted) {
                        if (isRight) border = '#10b981';
                        else if (picked) border = '#f43f5e';
                      }
                      return html`
                        <button
                          key=${oi}
                          disabled=${submitted}
                          onClick=${() => setAnswers((p) => ({ ...p, [q.id]: oi }))}
                          className="p-2.5 rounded-lg text-left text-xs transition-all"
                          style=${{ background: 'var(--bg-input)', border: `1.5px solid ${border}`, color: 'var(--text-primary)' }}
                        >
                          ${String.fromCharCode(65 + oi)}. ${opt}
                        </button>
                      `;
                    })}
                  </div>
                `
                : html`
                  <div className="flex items-center gap-2">
                    <input
                      type=${q.type === 'numerical' ? 'number' : 'text'}
                      disabled=${submitted}
                      className="lab-input text-xs font-mono max-w-xs"
                      placeholder=${q.type === 'numerical' ? `Enter number (${q.unit || ''})` : 'Type answer...'}
                      value=${val || ''}
                      onInput=${(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                    />
                    ${q.unit && html`<span className="text-xs font-mono" style=${{ color: 'var(--text-muted)' }}>${q.unit}</span>`}
                  </div>
                `}

              ${(submitted || (val !== undefined && q.options)) && html`
                <div className="p-2.5 rounded-lg text-xs" style=${{ background: 'rgba(6,182,212,0.08)', color: 'var(--accent-cyan-bright)' }}>
                  <strong>Explanation:</strong> ${q.explanation}
                  ${submitted && !q.options && html`<span className="ml-2 font-mono text-emerald-400">(Expected: ${q.answerText || q.numericAnswer} ${q.unit || ''})</span>`}
                </div>
              `}
            </div>
          `;
        })}
      </div>

      <div className="flex justify-end">
        <button onClick=${handleSubmit} className="lab-btn lab-btn-primary px-6 py-2.5">
          Submit Examination & Grade
        </button>
      </div>

      <!-- Score History -->
      ${userState.quizHistory.length > 0 && html`
        <div className="lab-card p-4 space-y-2">
          <h4 className="font-display font-semibold text-sm" style=${{ color: 'var(--text-primary)' }}>Score History</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
            ${userState.quizHistory.slice(0, 6).map((h, i) => html`
              <div key=${i} className="p-2.5 rounded-lg" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                <div className="font-bold text-cyan-400">${h.score}/${h.total} (${h.pct}%)</div>
                <div style=${{ color: 'var(--text-muted)' }}>${h.level} • ${h.subject}</div>
              </div>
            `)}
          </div>
        </div>
      `}
    </div>
  `;
}

export function VivaPreparationPage({ analogTopics, digitalTopics }) {
  const [subject, setSubject] = useState('all');
  const [tier, setTier] = useState('beginner');
  const [revealed, setRevealed] = useState({});
  const [search, setSearch] = useState('');

  const items = useMemo(() => {
    const all = [...analogTopics, ...digitalTopics];
    return all
      .filter((t) => subject === 'all' || t.subject === subject)
      .filter((t) => !search.trim() || t.title.toLowerCase().includes(search.toLowerCase()))
      .slice(0, 40)
      .flatMap((t) =>
        (t.levels[tier]?.vivaQuestions || []).map((vq, idx) => ({
          key: `${t.id}_${tier}_${idx}`,
          topic: t.title,
          subject: t.subject,
          level: t.level,
          q: vq.q,
          a: vq.a
        }))
      );
  }, [analogTopics, digitalTopics, subject, tier, search]);

  return html`
    <div className="space-y-4 page-enter">
      <div className="lab-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg" style=${{ color: 'var(--text-primary)' }}>Viva Voce & Practical Oral Exam Preparation</h2>
          <p className="text-xs" style=${{ color: 'var(--text-secondary)' }}>Practice examiner questions by level and test yourself before revealing answers.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input type="text" className="lab-input text-xs" placeholder="Filter by topic..." value=${search} onInput=${(e) => setSearch(e.target.value)} />
          <select className="lab-select text-xs" value=${subject} onChange=${(e) => setSubject(e.target.value)}>
            <option value="all">Analog + Digital</option>
            <option value="analog">Analog Electronics</option>
            <option value="digital">Digital Electronics</option>
          </select>
          <select className="lab-select text-xs" value=${tier} onChange=${(e) => setTier(e.target.value)}>
            <option value="beginner">Beginner Viva</option>
            <option value="intermediate">Practical / Intermediate Viva</option>
            <option value="advanced">Engineering / Advanced Viva</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${items.map((item) => {
          const show = !!revealed[item.key];
          return html`
            <div key=${item.key} className="lab-card p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="lab-badge badge-l${item.level}">${item.subject.toUpperCase()} • ${item.topic}</span>
                <button
                  onClick=${() => setRevealed((p) => ({ ...p, [item.key]: !p[item.key] }))}
                  className="text-xs font-mono underline"
                  style=${{ color: 'var(--accent-cyan-bright)' }}
                >
                  ${show ? 'Hide Answer' : 'Reveal Answer'}
                </button>
              </div>
              <div className="text-sm font-semibold" style=${{ color: 'var(--text-primary)' }}>${item.q}</div>
              ${show && html`
                <div className="p-2.5 rounded-lg text-xs" style=${{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: '#34d399' }}>
                  ${item.a}
                </div>
              `}
            </div>
          `;
        })}
      </div>
    </div>
  `;
}
