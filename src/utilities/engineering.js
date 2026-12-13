export function formatSI(value, unit = '', decimals = 2) {
  if (value === null || value === undefined || Number.isNaN(value)) return `— ${unit}`.trim();
  if (!Number.isFinite(value)) return value > 0 ? `∞ ${unit}`.trim() : `-∞ ${unit}`.trim();
  const abs = Math.abs(value);
  if (abs === 0) return `0 ${unit}`.trim();

  const prefixes = [
    { factor: 1e9, symbol: 'G' },
    { factor: 1e6, symbol: 'M' },
    { factor: 1e3, symbol: 'k' },
    { factor: 1, symbol: '' },
    { factor: 1e-3, symbol: 'm' },
    { factor: 1e-6, symbol: 'µ' },
    { factor: 1e-9, symbol: 'n' },
    { factor: 1e-12, symbol: 'p' }
  ];

  for (const p of prefixes) {
    if (abs >= p.factor * (1 - 1e-12)) {
      const scaled = value / p.factor;
      return `${Number(scaled.toFixed(decimals))} ${p.symbol}${unit}`.trim();
    }
  }
  return `${value.toExponential(decimals)} ${unit}`.trim();
}

export function roundTo(num, decimals = 4) {
  if (!Number.isFinite(num)) return num;
  const f = Math.pow(10, decimals);
  return Math.round(num * f) / f;
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function downloadTextFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
