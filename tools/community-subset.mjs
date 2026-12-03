// Deterministic, balanced subset of the CCAR-F community bank.
// CCAR-F keeps 500 questions in total: 96 question types x 4 business contexts (384) + 116 community questions.
// The subset keeps every scenario above the 15 questions an exam draws per scenario, and rotates through
// domains inside each scenario so no domain disappears.
export const COMMUNITY_TOTAL = 116;

/** @param {{id: string, s: string, d: number}[]} concepts in source order */
export function selectCommunitySubset(concepts, total = COMMUNITY_TOTAL) {
  const byScenario = new Map();
  concepts.forEach((c) => {
    if (!byScenario.has(c.s)) byScenario.set(c.s, []);
    byScenario.get(c.s).push(c);
  });
  const scenarios = [...byScenario.keys()];
  // Split the total as evenly as possible; larger scenarios get the remainder first.
  const base = Math.floor(total / scenarios.length);
  let extra = total - base * scenarios.length;
  const quota = new Map();
  scenarios
    .slice()
    .sort((a, b) => byScenario.get(b).length - byScenario.get(a).length)
    .forEach((s) => { quota.set(s, base + (extra > 0 ? 1 : 0)); extra--; });

  const keep = new Set();
  scenarios.forEach((s) => {
    const byDomain = new Map();
    byScenario.get(s).forEach((c) => {
      if (!byDomain.has(c.d)) byDomain.set(c.d, []);
      byDomain.get(c.d).push(c);
    });
    const domains = [...byDomain.keys()].sort((a, b) => a - b);
    let picked = 0;
    for (let round = 0; picked < quota.get(s); round++) {
      let progressed = false;
      for (const d of domains) {
        const c = byDomain.get(d)[round];
        if (c && picked < quota.get(s)) { keep.add(c.id); picked++; progressed = true; }
      }
      if (!progressed) break;
    }
  });
  // Preserve the original order of the bank.
  return concepts.filter((c) => keep.has(c.id));
}
