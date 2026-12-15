import { useState, useEffect } from 'react';
import { html } from '../../utilities/reactHtml.js';

const STORAGE_KEY = 'elecspark_google_docs_urls_v1';

const DEFAULT_STUDY_DOCS = [
  {
    id: 'doc1',
    title: '1. Introduction to Frequency Response and Filters',
    desc: 'Passband, transition band, stopband, capacitive/inductive reactance fundamentals, and frequency-dependent voltage division.',
    offlineSummary: 'Reactive components vary with frequency (Xc = 1/2πfC, XL = 2πfL), allowing passive RL/RC/RLC networks to select desired frequency bands while attenuating noise. Passive filter voltage gain always satisfies 0 ≤ |H(jω)| ≤ 1 for 1st-order topologies.',
    equations: ['Xc = 1 / (2πfC)', 'XL = 2πfL', '|H(jω)| = |Vout(jω) / Vin(jω)|']
  },
  {
    id: 'doc2',
    title: '2. RL and RC Low-Pass Filter Notes',
    desc: 'Complete circuit topologies, complex divider derivations, phase lag equations, and worked examples for Series RL & RC LPFs.',
    offlineSummary: 'Series RC LPF takes output across shunt C: H(jω) = 1/(1 + jωRC), fc = 1/(2πRC), τ = RC. Series RL LPF takes output across shunt R: H(jω) = R/(R + jωL), fc = R/(2πL), τ = L/R. Both attenuate at -20 dB/decade above fc and reach -45° phase lag at fc.',
    equations: ['RC LPF: fc = 1/(2πRC), φ = -tan⁻¹(ωRC)', 'RL LPF: fc = R/(2πL), φ = -tan⁻¹(ωL/R)', 'At f = fc: |H| = 0.7071 (-3.01 dB)']
  },
  {
    id: 'doc3',
    title: '3. RL and RC High-Pass Filter Notes',
    desc: 'DC-blocking series capacitor and shunt-inductor high-pass filters with +90° → +45° → 0° phase lead characteristics.',
    offlineSummary: 'Series RC HPF places C in series and takes Vout across shunt R (blocking 0 Hz DC). Series RL HPF places R in series and takes Vout across shunt L (shorting 0 Hz DC to ground). Both roll up at +20 dB/decade below fc.',
    equations: ['RC HPF: H(jω) = jωRC/(1+jωRC)', 'RL HPF: H(jω) = jωL/(R+jωL)', 'Phase lead: φ = 90° − tan⁻¹(f/fc)']
  },
  {
    id: 'doc4',
    title: '4. Cutoff Frequency and -3 dB Explanation',
    desc: 'Derivation linking 50% power attenuation (10 log10(0.5)) and 70.71% amplitude (20 log10(1/√2)) to -3.0103 dB.',
    offlineSummary: 'Because load power P = V²/R scales with voltage squared, half power (P/Pmax = 1/2) corresponds to Vout/Vin = 1/√2 ≈ 0.7071. Both decibel scales yield exactly -3.0103 dB.',
    equations: ['P/Pmax = |H|² = (1/√2)² = 0.50', '10·log10(0.5) = 20·log10(0.7071) = -3.0103 dB']
  },
  {
    id: 'doc5',
    title: '5. Band-Pass and Band-Stop Filters',
    desc: 'Series RLC resonance (f0, Q factor, BW = f2 − f1) and shunt series-LC notch rejection topologies.',
    offlineSummary: 'At resonant frequency f0 = 1/(2π√(LC)), inductive and capacitive reactances cancel (XL = Xc). Series RLC Band-Pass outputs across R yielding |H(f0)| = 1; Passive RLC Band-Stop shorts the LC tank across Vout yielding |H(f0)| = 0.',
    equations: ['f0 = 1/(2π√(LC))', 'Q = (1/R)√(L/C)', 'BW = f2 − f1 = R/(2πL) = f0/Q']
  },
  {
    id: 'doc6',
    title: '6. Important Formula Handbook',
    desc: 'Quick-reference exam engineering formulas covering Analog filters, rectifiers, clippers, clampers, multipliers, and 5 V regulators.',
    offlineSummary: 'Consolidated cheat sheet of SI units, time constants, Reactances, Bode decibels, Full-Wave Ripple I/(2fC), Regulator Thermal Tj = Ta + Pd·θJA, and Digital Boolean laws.',
    equations: ['Vp = Vrms·√2', 'Vr(pp) ≈ I / (2·f·C)', 'Pd(linear) = (Vin_avg − Vout)·IL', 'Tj = Ta + Pd·θJA']
  },
  {
    id: 'doc7',
    title: '7. Numerical Problems with Solutions',
    desc: '32+ solved engineering numerical problems across RL/RC/RLC filters and regulated 5 V DC power supplies.',
    offlineSummary: 'Step-by-step substitution benchmarks covering cutoff design (E24 capacitor-first rule), ripple capacitor sizing C = I/(2f·Vr), and regulator heatsink θJA selection.',
    equations: ['Example: R=1kΩ, C=100nF → fc = 1.592 kHz', 'Example: Vs=9Vrms → Vp=12.73V → Vrect_pk=11.33V']
  },
  {
    id: 'doc8',
    title: '8. Practical Laboratory Experiments',
    desc: 'Safe low-voltage bench procedures, dual-channel oscilloscope hookup guides, and troubleshooting checklists.',
    offlineSummary: 'Follow safe low-voltage (< 24 V AC/DC) transformer/bench isolation. Always verify DC bias with DMM before checking AC phase lag/lead on scope.',
    equations: ['Impedance Bridging Rule: RL ≥ 10 · R_filter', 'Probe Compensation: Check 1 kHz square cal']
  },
  {
    id: 'doc9',
    title: '9. MCQ Question Bank',
    desc: '80+ multiple-choice assessment questions spanning Chapters 1–16 of Frequency Response & Power Supplies.',
    offlineSummary: 'Self-test across filter classification, Bode roll-off slopes (-20 dB/dec), RLC quality factor, and linear/LDO/buck efficiency comparison.',
    equations: ['1st-Order Slope: -20 dB/dec (-6 dB/oct)', '2nd-Order Slope: -40 dB/dec']
  },
  {
    id: 'doc10',
    title: '10. 5 V DC Power Supply Design and Working Principle',
    desc: 'Complete design guide comparing LM7805 Linear, AMS1117-5.0 LDO, and LM2596-5.0 Buck Switching stages.',
    offlineSummary: 'Traces AC mains transformer step-down, 4-diode bridge rectification (1.4 V loss), reservoir capacitor droop Vr = I/(2fC), dropout margin Vcap_min ≥ 5 + Vdrop, and heatsink thermal resistance calculation.',
    equations: ['Vout = min(5, max(0, Vcap − Vdropout))', 'LM7805 Vdrop ≈ 2.0V | AMS1117 ≈ 1.15V | LM2596 ≈ 0.6V']
  }
];

function toGoogleDocsEmbedUrl(rawUrl) {
  const s = (rawUrl || '').trim();
  if (!s) return null;
  const m = s.match(/https:\/\/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/);
  if (!m) return null;
  const docId = m[1];
  return {
    docId,
    openUrl: `https://docs.google.com/document/d/${docId}/edit`,
    previewUrl: `https://docs.google.com/document/d/${docId}/preview`,
    pdfUrl: `https://docs.google.com/document/d/${docId}/export?format=pdf`
  };
}

export function GoogleDocsLibraryPage() {
  const [urlMap, setUrlMap] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  });
  const [selectedId, setSelectedId] = useState('doc1');
  const [draftUrl, setDraftUrl] = useState('');
  const [adminMode, setAdminMode] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');

  const selectedDoc = DEFAULT_STUDY_DOCS.find((d) => d.id === selectedId) || DEFAULT_STUDY_DOCS[0];
  const configuredUrl = urlMap[selectedDoc.id] || '';
  const parsedDoc = toGoogleDocsEmbedUrl(configuredUrl);

  useEffect(() => {
    setDraftUrl(urlMap[selectedId] || '');
    setStatusMsg('');
  }, [selectedId]);

  const handleSaveUrl = () => {
    const trimmed = draftUrl.trim();
    if (trimmed && !toGoogleDocsEmbedUrl(trimmed)) {
      setStatusMsg('Please enter a valid Google Docs URL starting with https://docs.google.com/document/d/...');
      return;
    }
    const next = { ...urlMap, [selectedId]: trimmed };
    if (!trimmed) delete next[selectedId];
    setUrlMap(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
    setIframeKey((k) => k + 1);
    setStatusMsg(trimmed ? 'Google Docs URL saved for this study material.' : 'Cleared external Google Docs URL.');
  };

  const handleDownloadOfflineSheet = () => {
    const content = `<!doctype html><html><head><meta charset="utf-8"><title>${selectedDoc.title}</title>
<style>body{font-family:system-ui,sans-serif;max-width:780px;margin:40px auto;padding:24px;line-height:1.6;color:#0f172a}h1{color:#0369a1}pre{background:#f1f5f9;padding:12px;border-radius:8px;font-family:monospace}</style>
</head><body><h1>${selectedDoc.title}</h1><p><strong>ElecSpark Study Material</strong></p><p>${selectedDoc.desc}</p><h2>Engineering Summary</h2><p>${selectedDoc.offlineSummary}</p><h2>Key Equations</h2><pre>${selectedDoc.equations.join('\n')}</pre></body></html>`;
    const blob = new Blob([content], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedDoc.id}_elecspark_notes.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return html`
    <div className="space-y-4 page-enter">
      <div className="lab-card glow-cyan p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="lab-badge badge-l2">Study Materials</span>
            <span className="lab-badge badge-l1">Google Docs Library + Offline PDF/Print Notes</span>
          </div>
          <h2 className="font-display font-bold text-xl sm:text-2xl" style=${{ color: 'var(--text-primary)' }}>
            Engineering Study Materials & Google Docs Library
          </h2>
          <p className="text-xs" style=${{ color: 'var(--text-secondary)' }}>
            Attach your own Google Docs document links (zero invented URLs) or study directly using built-in downloadable engineering notes and Print-to-PDF.
          </p>
        </div>

        <button onClick=${() => setAdminMode(!adminMode)} className=${`lab-btn text-xs ${adminMode ? 'lab-btn-purple' : 'lab-btn-secondary'}`}>
          ⚙ ${adminMode ? 'Hide Admin URL Config' : 'Configure Google Docs URL'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <!-- Document List -->
        <div className="lg:col-span-4 lab-card p-3 space-y-1.5 max-h-[75vh] overflow-y-auto">
          <div className="text-xs font-mono font-bold px-2 py-1" style=${{ color: 'var(--accent-cyan-bright)' }}>
            CURATED STUDY DOCUMENTS (${DEFAULT_STUDY_DOCS.length})
          </div>
          ${DEFAULT_STUDY_DOCS.map((doc) => {
            const hasUrl = Boolean(toGoogleDocsEmbedUrl(urlMap[doc.id]));
            return html`
              <button
                key=${doc.id}
                onClick=${() => setSelectedId(doc.id)}
                className="w-full text-left p-2.5 rounded-lg text-xs transition-all space-y-1"
                style=${selectedId === doc.id
                  ? { background: 'rgba(6,182,212,0.18)', border: '1px solid var(--accent-cyan)', color: 'var(--text-primary)' }
                  : { background: 'var(--bg-input)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold truncate">${doc.title}</span>
                  ${hasUrl && html`<span className="text-[10px] font-mono text-emerald-400 shrink-0">LINKED</span>`}
                </div>
                <div className="text-[11px] truncate" style=${{ color: 'var(--text-muted)' }}>${doc.desc}</div>
              </button>
            `;
          })}
        </div>

        <!-- Viewer & Controls -->
        <div className="lg:col-span-8 space-y-4">
          <div className="lab-card p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-lg" style=${{ color: 'var(--text-primary)' }}>${selectedDoc.title}</h3>
                <p className="text-xs mt-1" style=${{ color: 'var(--text-secondary)' }}>${selectedDoc.desc}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                ${parsedDoc && html`
                  <a href=${parsedDoc.openUrl} target="_blank" rel="noopener noreferrer" className="lab-btn lab-btn-primary text-xs">
                    ↗ Open in Google Docs
                  </a>
                  <a href=${parsedDoc.pdfUrl} target="_blank" rel="noopener noreferrer" className="lab-btn lab-btn-secondary text-xs">
                    ⬇ Google Docs PDF
                  </a>
                  <button onClick=${() => setIframeKey((k) => k + 1)} className="lab-btn lab-btn-ghost text-xs">
                    ↻ Refresh
                  </button>
                `}
                <button onClick=${handleDownloadOfflineSheet} className="lab-btn lab-btn-secondary text-xs">
                  ⬇ Download Study Sheet
                </button>
                <button onClick=${() => window.print()} className="lab-btn lab-btn-ghost text-xs">
                  🖨 Print / Save PDF
                </button>
              </div>
            </div>

            ${adminMode && html`
              <div className="p-3 rounded-lg space-y-2" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-strong)' }}>
                <div className="text-xs font-mono font-bold" style=${{ color: '#c4b5fd' }}>Administrator Document URL Configuration</div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="url"
                    className="lab-input flex-1 min-w-[220px] text-xs"
                    placeholder="Paste https://docs.google.com/document/d/<DOC_ID>/edit"
                    value=${draftUrl}
                    onInput=${(e) => setDraftUrl(e.target.value)}
                  />
                  <button onClick=${handleSaveUrl} className="lab-btn lab-btn-primary text-xs">Save URL</button>
                </div>
                ${statusMsg && html`<div className="text-xs font-mono text-cyan-400">${statusMsg}</div>`}
              </div>
            `}

            ${parsedDoc
              ? html`
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono" style=${{ color: 'var(--text-muted)' }}>
                      Embedded Google Docs Viewer (requires document sharing set to "Anyone with the link can view"):
                    </div>
                    <iframe
                      key=${iframeKey}
                      src=${parsedDoc.previewUrl}
                      title=${selectedDoc.title}
                      className="w-full rounded-xl border bg-white"
                      style=${{ height: '420px', borderColor: 'var(--border-subtle)' }}
                    ></iframe>
                  </div>
                `
              : html`
                  <div className="p-4 rounded-xl space-y-3" style=${{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold" style=${{ color: 'var(--accent-cyan-bright)' }}>BUILT-IN STUDY NOTES (NO GOOGLE DOC URL CONFIGURED YET)</span>
                      <button onClick=${() => setAdminMode(true)} className="text-xs underline" style=${{ color: '#c4b5fd' }}>Link Google Doc</button>
                    </div>
                    <p className="text-sm leading-relaxed" style=${{ color: 'var(--text-primary)' }}>${selectedDoc.offlineSummary}</p>
                    <div className="p-3 rounded-lg font-mono text-xs space-y-1" style=${{ background: 'var(--bg-panel)', color: '#34d399' }}>
                      <div className="text-[10px] font-bold" style=${{ color: 'var(--text-muted)' }}>KEY FORMULAS & BENCHMARKS</div>
                      ${selectedDoc.equations.map((eq) => html`<div key=${eq}>• ${eq}</div>`)}
                    </div>
                  </div>
                `}
          </div>
        </div>
      </div>
    </div>
  `;
}
