// Exact Quine-McCluskey + Minimum-Cover Solver for 2, 3, and 4-variable K-Maps

export function getKMapLayout(numVars) {
  if (numVars === 2) {
    return {
      vars: ['A', 'B'],
      rowVars: 'A',
      colVars: 'B',
      rowLabels: ['0', '1'],
      colLabels: ['0', '1'],
      grid: [
        [0, 1],
        [2, 3]
      ]
    };
  }
  if (numVars === 3) {
    return {
      vars: ['A', 'B', 'C'],
      rowVars: 'A',
      colVars: 'BC',
      rowLabels: ['0', '1'],
      colLabels: ['00', '01', '11', '10'],
      grid: [
        [0, 1, 3, 2],
        [4, 5, 7, 6]
      ]
    };
  }
  return {
    vars: ['A', 'B', 'C', 'D'],
    rowVars: 'AB',
    colVars: 'CD',
    rowLabels: ['00', '01', '11', '10'],
    colLabels: ['00', '01', '11', '10'],
    grid: [
      [0, 1, 3, 2],
      [4, 5, 7, 6],
      [12, 13, 15, 14],
      [8, 9, 11, 10]
    ]
  };
}

function countOnes(str) {
  return (str.match(/1/g) || []).length;
}

function toBinary(num, width) {
  return num.toString(2).padStart(width, '0');
}

function combinePatterns(a, b) {
  let diff = 0;
  let out = '';
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) {
      out += a[i];
    } else if (a[i] !== '-' && b[i] !== '-') {
      diff++;
      if (diff > 1) return null;
      out += '-';
    } else {
      return null;
    }
  }
  return diff === 1 ? out : null;
}

function patternCoversMinterm(pattern, minterm, numVars) {
  const bin = toBinary(minterm, numVars);
  for (let i = 0; i < numVars; i++) {
    if (pattern[i] !== '-' && pattern[i] !== bin[i]) return false;
  }
  return true;
}

function getCoveredMinterms(pattern, numVars) {
  const list = [];
  const total = 1 << numVars;
  for (let m = 0; m < total; m++) {
    if (patternCoversMinterm(pattern, m, numVars)) list.push(m);
  }
  return list;
}

function formatImplicant(pattern, vars, mode = 'SOP') {
  const parts = [];
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] === '-') continue;
    if (mode === 'SOP') {
      parts.push(pattern[i] === '1' ? vars[i] : `${vars[i]}'`);
    } else {
      // POS: 0 -> literal, 1 -> complemented literal
      parts.push(pattern[i] === '0' ? vars[i] : `${vars[i]}'`);
    }
  }
  if (parts.length === 0) return mode === 'SOP' ? '1' : '0';
  return mode === 'SOP' ? parts.join('') : `(${parts.join(' + ')})`;
}

function findPrimeImplicants(targets, dontCares, numVars) {
  const all = [...new Set([...targets, ...dontCares])].sort((a, b) => a - b);
  if (all.length === 0) return [];

  let groups = {};
  for (const m of all) {
    const bin = toBinary(m, numVars);
    const ones = countOnes(bin);
    if (!groups[ones]) groups[ones] = [];
    groups[ones].push({ pattern: bin, minterms: [m], used: false });
  }

  const primeImplicants = new Map();

  while (true) {
    const nextGroups = {};
    const keys = Object.keys(groups).map(Number).sort((a, b) => a - b);
    let combinedAny = false;

    for (let k = 0; k < keys.length - 1; k++) {
      if (keys[k + 1] !== keys[k] + 1) continue;
      for (const itemA of groups[keys[k]]) {
        for (const itemB of groups[keys[k + 1]]) {
          const merged = combinePatterns(itemA.pattern, itemB.pattern);
          if (merged) {
            combinedAny = true;
            itemA.used = true;
            itemB.used = true;
            const ones = countOnes(merged);
            if (!nextGroups[ones]) nextGroups[ones] = [];
            if (!nextGroups[ones].some((x) => x.pattern === merged)) {
              nextGroups[ones].push({
                pattern: merged,
                minterms: [...new Set([...itemA.minterms, ...itemB.minterms])].sort((a, b) => a - b),
                used: false
              });
            }
          }
        }
      }
    }

    for (const k of keys) {
      for (const item of groups[k]) {
        if (!item.used) {
          primeImplicants.set(item.pattern, {
            pattern: item.pattern,
            coveredAll: getCoveredMinterms(item.pattern, numVars),
            literals: item.pattern.replace(/-/g, '').length
          });
        }
      }
    }

    if (!combinedAny) break;
    groups = nextGroups;
  }

  return Array.from(primeImplicants.values());
}

function selectMinimumCover(primeImplicants, requiredTargets) {
  if (requiredTargets.length === 0) return { essential: [], selected: [] };

  const essentialSet = new Set();
  const covered = new Set();

  // Step 1: Identify Essential Prime Implicants
  for (const t of requiredTargets) {
    const covering = primeImplicants.filter((pi) => pi.coveredAll.includes(t));
    if (covering.length === 1) {
      essentialSet.add(covering[0].pattern);
    }
  }

  for (const pi of primeImplicants) {
    if (essentialSet.has(pi.pattern)) {
      pi.coveredAll.forEach((m) => covered.add(m));
    }
  }

  const remainingTargets = requiredTargets.filter((t) => !covered.has(t));
  const selected = primeImplicants.filter((pi) => essentialSet.has(pi.pattern));

  if (remainingTargets.length === 0) {
    return { essential: selected, selected };
  }

  // Step 2: Exact minimum cover search (Petrick / branch-and-bound)
  const candidates = primeImplicants.filter(
    (pi) => !essentialSet.has(pi.pattern) && pi.coveredAll.some((m) => remainingTargets.includes(m))
  );

  let bestCombo = null;
  let bestCost = Infinity;

  function search(idx, currentCoveredSet, chosen) {
    const allDone = remainingTargets.every((t) => currentCoveredSet.has(t));
    const cost = chosen.length * 100 + chosen.reduce((s, p) => s + p.literals, 0);
    if (allDone) {
      if (cost < bestCost) {
        bestCost = cost;
        bestCombo = [...chosen];
      }
      return;
    }
    if (idx >= candidates.length || cost >= bestCost) return;

    // Pick first uncovered target to prune branch
    const nextUncovered = remainingTargets.find((t) => !currentCoveredSet.has(t));
    if (candidates[idx].coveredAll.includes(nextUncovered)) {
      const nextSet = new Set(currentCoveredSet);
      candidates[idx].coveredAll.forEach((m) => nextSet.add(m));
      search(idx + 1, nextSet, [...chosen, candidates[idx]]);
    }
    search(idx + 1, currentCoveredSet, chosen);
  }

  search(0, covered, []);

  // Fallback greedy if search pruned
  if (!bestCombo) {
    const rem = new Set(remainingTargets);
    bestCombo = [];
    while (rem.size > 0) {
      candidates.sort((a, b) => {
        const ca = a.coveredAll.filter((m) => rem.has(m)).length;
        const cb = b.coveredAll.filter((m) => rem.has(m)).length;
        return cb - ca || a.literals - b.literals;
      });
      const pick = candidates[0];
      if (!pick) break;
      bestCombo.push(pick);
      pick.coveredAll.forEach((m) => rem.delete(m));
    }
  }

  return {
    essential: selected,
    selected: [...selected, ...bestCombo]
  };
}

export function solveKMap(numVars = 4, cellValues = [], mode = 'SOP') {
  const total = 1 << numVars;
  const layout = getKMapLayout(numVars);
  const vars = layout.vars;

  const cells = Array.from({ length: total }, (_, i) => {
    const v = cellValues[i];
    return v === 'X' || v === 'x' ? 'X' : (v ? 1 : 0);
  });

  const ones = [];
  const zeros = [];
  const dontCares = [];
  for (let i = 0; i < total; i++) {
    if (cells[i] === 1) ones.push(i);
    else if (cells[i] === 0) zeros.push(i);
    else dontCares.push(i);
  }

  const targets = mode === 'SOP' ? ones : zeros;
  const steps = [];

  if (targets.length === 0) {
    const constExpr = mode === 'SOP' ? '0' : '1';
    const verified = verifyExpression(numVars, cells, [], mode, constExpr);
    steps.push(`All non-don't-care cells for ${mode} target are empty → F = ${constExpr}.`);
    return {
      numVars,
      mode,
      expression: constExpr,
      primeImplicants: [],
      essentialPrimeImplicants: [],
      groups: [],
      steps,
      verified: verified.verified,
      truthTable: verified.truthTable
    };
  }

  if (targets.length + dontCares.length === total) {
    const constExpr = mode === 'SOP' ? '1' : '0';
    const verified = verifyExpression(numVars, cells, [], mode, constExpr);
    steps.push(`All ${total} cells can be grouped into one full-map implicant → F = ${constExpr}.`);
    return {
      numVars,
      mode,
      expression: constExpr,
      primeImplicants: [{ pattern: '-'.repeat(numVars), term: constExpr, cells: Array.from({ length: total }, (_, i) => i) }],
      essentialPrimeImplicants: [],
      groups: [{ pattern: '-'.repeat(numVars), term: constExpr, cells: Array.from({ length: total }, (_, i) => i), isEssential: true }],
      steps,
      verified: verified.verified,
      truthTable: verified.truthTable
    };
  }

  const primeImplicants = findPrimeImplicants(targets, dontCares, numVars);
  const { essential, selected } = selectMinimumCover(primeImplicants, targets);

  const essentialPatterns = new Set(essential.map((e) => e.pattern));
  const groups = selected.map((pi) => ({
    pattern: pi.pattern,
    term: formatImplicant(pi.pattern, vars, mode),
    cells: pi.coveredAll,
    isEssential: essentialPatterns.has(pi.pattern)
  }));

  const expression = mode === 'SOP'
    ? groups.map((g) => g.term).join(' + ')
    : groups.map((g) => g.term).join(' · ');

  steps.push(`1. Identify ${mode === 'SOP' ? 'minterms (1s)' : 'maxterms (0s)'}: ${targets.join(', ')}${dontCares.length ? ` with don't-cares: ${dontCares.join(', ')}` : ''}.`);
  steps.push(`2. Generate ${primeImplicants.length} Prime Implicant(s) by combining adjacent power-of-two cells.`);
  steps.push(`3. Essential Prime Implicants: ${essential.length ? essential.map((e) => formatImplicant(e.pattern, vars, mode)).join(', ') : 'None (cyclic cover resolved via minimum cover)'}.`);
  steps.push(`4. Minimal ${mode} Expression: F(${vars.join(',')}) = ${expression}`);

  const verification = verifyExpression(numVars, cells, groups, mode, expression);
  steps.push(`5. Truth Table Verification: ${verification.verified ? 'PASSED (100% match across all ' + total + ' input combinations)' : 'MISMATCH DETECTED'}.`);

  return {
    numVars,
    mode,
    expression,
    primeImplicants: primeImplicants.map((pi) => ({
      pattern: pi.pattern,
      term: formatImplicant(pi.pattern, vars, mode),
      cells: pi.coveredAll
    })),
    essentialPrimeImplicants: essential.map((e) => ({
      pattern: e.pattern,
      term: formatImplicant(e.pattern, vars, mode),
      cells: e.coveredAll
    })),
    groups,
    steps,
    verified: verification.verified,
    truthTable: verification.truthTable
  };
}

function evalPatternForMinterm(pattern, m, numVars, mode) {
  const bin = toBinary(m, numVars);
  if (mode === 'SOP') {
    for (let i = 0; i < numVars; i++) {
      if (pattern[i] !== '-' && pattern[i] !== bin[i]) return 0;
    }
    return 1;
  } else {
    // POS clause evaluates to 0 only when all non-'-' bits match pattern (which represented 0-group)
    for (let i = 0; i < numVars; i++) {
      if (pattern[i] !== '-' && pattern[i] !== bin[i]) return 1;
    }
    return 0;
  }
}

function verifyExpression(numVars, cells, groups, mode, constExpr) {
  const total = 1 << numVars;
  const truthTable = [];
  let verified = true;

  for (let m = 0; m < total; m++) {
    let evalOut;
    if (constExpr === '0') evalOut = 0;
    else if (constExpr === '1') evalOut = 1;
    else if (mode === 'SOP') {
      evalOut = groups.some((g) => evalPatternForMinterm(g.pattern, m, numVars, 'SOP') === 1) ? 1 : 0;
    } else {
      evalOut = groups.every((g) => evalPatternForMinterm(g.pattern, m, numVars, 'POS') === 1) ? 1 : 0;
    }

    const expected = cells[m];
    const match = expected === 'X' || evalOut === expected;
    if (!match) verified = false;
    truthTable.push({
      minterm: m,
      bits: toBinary(m, numVars).split('').map(Number),
      expected,
      evaluated: evalOut,
      match
    });
  }
  return { verified, truthTable };
}
