export function scoreResult(expressionValue, target) {
  if (expressionValue === null || expressionValue === undefined) {
    return { score: 0, diff: null };
  }
  const diff = Math.abs(expressionValue - target);
  if (diff === 0)  return { score: 10, diff: 0 };
  if (diff <= 5)   return { score: 7,  diff };
  if (diff <= 10)  return { score: 5,  diff };
  return                  { score: 0,  diff };
}
