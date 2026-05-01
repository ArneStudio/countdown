export const LARGE_PILE = [25, 50, 75, 100];

export const SMALL_PILE = [
  1, 1, 2, 2, 3, 3, 4, 4, 5, 5,
  6, 6, 7, 7, 8, 8, 9, 9, 10, 10,
];

export function drawFromPile(pile, alreadyDrawn) {
  const drawnCounts = {};
  for (const n of alreadyDrawn) {
    drawnCounts[n.value] = (drawnCounts[n.value] ?? 0) + 1;
  }

  const pileCounts = {};
  for (const v of pile) {
    pileCounts[v] = (pileCounts[v] ?? 0) + 1;
  }

  const available = [];
  for (const [val, total] of Object.entries(pileCounts)) {
    const used = drawnCounts[val] ?? 0;
    const remaining = total - used;
    for (let i = 0; i < remaining; i++) {
      available.push(Number(val));
    }
  }

  if (available.length === 0) return null;

  const idx = Math.floor(Math.random() * available.length);
  return { value: available[idx], id: crypto.randomUUID() };
}

export function generateTarget() {
  return Math.floor(Math.random() * 900) + 100;
}
