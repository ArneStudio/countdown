export function tokensToExpr(tokens) {
  return tokens.map(t => (typeof t === 'string' ? t : String(t.value))).join('');
}

export function tokensToDisplay(tokens) {
  return tokens
    .map(t => {
      if (typeof t === 'object') return String(t.value);
      if (t === '*') return '×';
      if (t === '/') return '÷';
      if (t === '-') return '−';
      return t;
    })
    .join(' ');
}
