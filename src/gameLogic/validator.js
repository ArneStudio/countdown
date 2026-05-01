function tokenize(input) {
  const clean = input.replace(/\s+/g, '');
  if (clean.length === 0) throw new Error('Expression is empty');

  const tokens = [];
  const re = /(\d+)|([+\-*/()])/g;
  let lastEnd = 0;
  let m;

  while ((m = re.exec(clean)) !== null) {
    if (m.index !== lastEnd) {
      throw new Error(`Invalid character at position ${lastEnd}`);
    }
    if (m[1] !== undefined) {
      tokens.push({ type: 'NUM', value: parseInt(m[1], 10) });
    } else {
      tokens.push({ type: 'OP', value: m[2] });
    }
    lastEnd = m.index + m[0].length;
  }

  if (lastEnd !== clean.length) {
    throw new Error(`Invalid character at position ${lastEnd}`);
  }

  return tokens;
}

// Recursive descent parser.
// Returns { value: number, used: number[] }
// Throws on invalid syntax, non-integer division, negative intermediates.

function parseExpr(tokens, pos) {
  let { value: left, used } = parseTerm(tokens, pos);

  while (pos.i < tokens.length) {
    const op = tokens[pos.i];
    if (op.type !== 'OP' || (op.value !== '+' && op.value !== '-')) break;
    pos.i++;
    const right = parseTerm(tokens, pos);
    used = used.concat(right.used);
    if (op.value === '+') {
      left = left + right.value;
    } else {
      left = left - right.value;
      if (left < 0) throw new Error('Negative intermediate result is not allowed');
    }
  }

  return { value: left, used };
}

function parseTerm(tokens, pos) {
  let { value: left, used } = parseFactor(tokens, pos);

  while (pos.i < tokens.length) {
    const op = tokens[pos.i];
    if (op.type !== 'OP' || (op.value !== '*' && op.value !== '/')) break;
    pos.i++;
    const right = parseFactor(tokens, pos);
    used = used.concat(right.used);
    if (op.value === '*') {
      left = left * right.value;
    } else {
      if (right.value === 0) throw new Error('Division by zero');
      if (left % right.value !== 0) throw new Error('Division must produce a whole number');
      left = left / right.value;
    }
    if (left < 0) throw new Error('Negative intermediate result is not allowed');
  }

  return { value: left, used };
}

function parseFactor(tokens, pos) {
  if (pos.i >= tokens.length) throw new Error('Unexpected end of expression');

  const tok = tokens[pos.i];

  if (tok.type === 'OP' && tok.value === '(') {
    pos.i++;
    const result = parseExpr(tokens, pos);
    if (pos.i >= tokens.length || tokens[pos.i].value !== ')') {
      throw new Error('Missing closing parenthesis');
    }
    pos.i++;
    return result;
  }

  if (tok.type === 'NUM') {
    pos.i++;
    return { value: tok.value, used: [tok.value] };
  }

  throw new Error(`Unexpected token: ${tok.value}`);
}

export function validateExpression(input, drawnNumbers) {
  let tokens;
  try {
    tokens = tokenize(input);
  } catch (e) {
    return { valid: false, value: null, error: e.message };
  }

  let parsed;
  const pos = { i: 0 };
  try {
    parsed = parseExpr(tokens, pos);
  } catch (e) {
    return { valid: false, value: null, error: e.message };
  }

  if (pos.i !== tokens.length) {
    return { valid: false, value: null, error: 'Unexpected token after expression' };
  }

  // Check that used numbers are a subset of drawn numbers (with multiplicity)
  const drawnCounts = {};
  for (const n of drawnNumbers) {
    drawnCounts[n.value] = (drawnCounts[n.value] ?? 0) + 1;
  }
  const usedCounts = {};
  for (const n of parsed.used) {
    usedCounts[n] = (usedCounts[n] ?? 0) + 1;
  }
  for (const [val, count] of Object.entries(usedCounts)) {
    const available = drawnCounts[Number(val)] ?? 0;
    if (available < count) {
      return {
        valid: false,
        value: null,
        error: `${val} used ${count} time(s) but only drawn ${available} time(s)`,
      };
    }
  }

  return { valid: true, value: parsed.value, error: null };
}
