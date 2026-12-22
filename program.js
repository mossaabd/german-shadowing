/* The 12 days as lists of steps. k: step, d: dialogue, the rest: what that step needs. */
const LAST_DAY = 12;
const ids = (a, b) => DIALOGUES.slice(a - 1, b).map(d => d.id);
const newDialogue = day => day === 6 || day === 12 ? null : DIALOGUES[day < 6 ? day - 1 : day - 2];
const dayTitle = day => newDialogue(day)?.title ?? (day === 6 ? "Review and speaking" : "Final test");

function dayPlan(day) {
  const speakAll = ds => ds.flatMap(d => [{ k: "speak1", d }, { k: "speak2", d }]);
  if (day === 6) {
    const ds = ids(1, 5);
    return [{ k: "gaps", d: ds[0], ds }, { k: "fast", d: ds[0], now: ds, old: [], rounds: 1, max: 25 },
      ...speakAll(ds), { k: "hearAll", d: ds[0], ds }];
  }
  if (day === 12) {
    const ds = ids(6, 10);
    return [{ k: "gaps", d: ds[0], ds }, { k: "fast", d: ds[0], now: [], old: ids(1, 10), rounds: 1, max: 25 },
      ...speakAll(ds), { k: "test", d: "01" }, { k: "compare", d: "01" }];
  }
  const d = newDialogue(day).id, old = ids(1, 10).filter(x => x < d), early = day <= 2;
  return [
    ...(old.length ? [{ k: "gaps", d, ds: old.slice(-4) }] : []),
    { k: "listen2", d },
    { k: "lines", d, slow: day === 1 ? 6 : early ? 5 : 4, full: early ? 9 : 8 },
    { k: "withText", d, n: early ? 7 : 5 },
    { k: "noText", d, n: early ? 5 : 4 },
    { k: "fast", d, now: [d], old, rounds: day === 1 ? 4 : early ? 3 : 2, max: 24 },
    { k: "gaps", d, ds: Array(day === 1 ? 3 : 2).fill(d) },
    { k: "speak1", d }, { k: "speak2", d }, { k: "review", d },
  ];
}

const SLOW = 0.75;
/* Estimated minutes, with 20 seconds to read and start each step. */
function minutes(s) {
  const D = id => DIALOGUES.find(d => d.id === id), { sec, lines } = D(s.d), n = lines.length;
  const cards = () => Math.min(s.max, [...s.now.flatMap(d => Array(s.rounds).fill(d)), ...s.old]
    .reduce((sum, d) => sum + D(d).lines.flatMap(l => l.p.filter(p => p.en)).length, 0));
  const t = {
    gaps: () => s.ds.reduce((sum, d) => sum + 2 * D(d).sec + D(d).lines.length, 0),
    listen2: () => 2 * (sec + n / 4 + 1),
    lines: () => s.slow * (sec / SLOW + .7 * n) + s.full * (sec + .7 * n),
    withText: () => s.n * (sec + n / 4 + 1),
    noText: () => (s.n + 2) * (sec + n / 4 + 1),
    fast: () => cards() * 8.5,
    speak1: () => 90, speak2: () => 75, test: () => 90,
    review: () => 135, compare: () => 150, hearAll: () => s.ds.length * 50,
  }[s.k]();
  return (t + 20) / 60;
}
