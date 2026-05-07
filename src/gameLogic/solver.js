const PREC = { '+': 1, '-': 1, '*': 2, '/': 2 };

function applyOp(a, b, op) {
  switch (op) {
    case '+': return a + b;
    case '-': return a >= b ? a - b : null; // no negative intermediates
    case '*': return a * b;
    case '/': return b !== 0 && a % b === 0 ? a / b : null; // integer division only
    default:  return null;
  }
}

function fmtOp(op) {
  if (op === '*') return '×';
  if (op === '/') return '÷';
  if (op === '-') return '−';
  return '+';
}

function formatExpr(a, b, op) {
  const opPrec = PREC[op];
  // Left operand needs parens only if its precedence is strictly lower
  const aStr = a.prec < opPrec ? `(${a.expr})` : a.expr;
  // Right operand of non-commutative ops needs parens when same or lower precedence
  // e.g. a-(b+c), a/(b*c), a-(b-c)
  const rightNeedsParens =
    b.prec < opPrec ||
    ((op === '-' || op === '/') && b.prec !== Infinity && b.prec <= opPrec);
  const bStr = rightNeedsParens ? `(${b.expr})` : b.expr;
  return `${aStr} ${fmtOp(op)} ${bStr}`;
}

function tryOp(a, b, op, rest, target, best) {
  const val = applyOp(a.value, b.value, op);
  if (val === null || val < 0) return;

  const node = { value: val, expr: formatExpr(a, b, op), prec: PREC[op] };
  search([...rest, node], target, best);
}

function search(nodes, target, best) {
  // Check all current nodes as candidate answers (you don't have to use all 5)
  for (const node of nodes) {
    const diff = Math.abs(node.value - target);
    if (!best.found || diff < best.found.diff ||
        (diff === best.found.diff && node.expr.length < best.found.expr.length)) {
      best.found = { value: node.value, expr: node.expr, diff };
    }
  }

  if (best.found?.diff === 0 || nodes.length < 2) return;

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];
      const rest = nodes.filter((_, k) => k !== i && k !== j);

      tryOp(a, b, '+', rest, target, best);
      tryOp(a, b, '-', rest, target, best);
      tryOp(b, a, '-', rest, target, best);
      tryOp(a, b, '*', rest, target, best);
      tryOp(a, b, '/', rest, target, best);
      tryOp(b, a, '/', rest, target, best);

      if (best.found?.diff === 0) return;
    }
  }
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function randomExpr(numbers) {
  if (numbers.length === 1) {
    return { value: numbers[0].value, expr: String(numbers[0].value), prec: Infinity };
  }

  const shuffled = shuffle(numbers);
  const split = 1 + Math.floor(Math.random() * (shuffled.length - 1));
  const a = randomExpr(shuffled.slice(0, split));
  const b = randomExpr(shuffled.slice(split));

  for (const op of shuffle(['+', '-', '*', '/'])) {
    const val = applyOp(a.value, b.value, op);
    if (val !== null && val >= 0 && val < 1000) {
      return { value: val, expr: formatExpr(a, b, op), prec: PREC[op] };
    }
    if (op === '-' || op === '/') {
      const val2 = applyOp(b.value, a.value, op);
      if (val2 !== null && val2 >= 0 && val2 < 1000) {
        return { value: val2, expr: formatExpr(b, a, op), prec: PREC[op] };
      }
    }
  }

  // fallback: pick the smaller of a+b or just a (if sum would exceed limit)
  const sum = a.value + b.value;
  if (sum < 1000) return { value: sum, expr: formatExpr(a, b, '+'), prec: 1 };
  return a.value >= b.value ? a : b;
}

export function findBestSolution(drawnNumbers, target) {
  const nodes = drawnNumbers.map(n => ({
    value: n.value,
    expr: String(n.value),
    prec: Infinity,
  }));
  const best = { found: null };
  search(nodes, target, best);
  return best.found;
}

// Generates a puzzle by building a random valid expression from the drawn numbers.
// Returns { target, solutionExpr } — guaranteed to have a solution.
export function generatePuzzle(drawnNumbers) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const shuffled = shuffle(drawnNumbers);
    // Use between 2 and all numbers
    const count = 2 + Math.floor(Math.random() * (drawnNumbers.length - 1));
    const result = randomExpr(shuffled.slice(0, count));
    if (result.value >= 10 && result.value < 1000) {
      return { target: result.value, solutionExpr: `${result.expr} = ${result.value}` };
    }
  }

  // Last resort: sum all numbers (always gives a valid answer)
  const total = drawnNumbers.reduce((s, n) => s + n.value, 0);
  const expr = drawnNumbers.map(n => String(n.value)).join(' + ');
  return { target: total, solutionExpr: `${expr} = ${total}` };
}
