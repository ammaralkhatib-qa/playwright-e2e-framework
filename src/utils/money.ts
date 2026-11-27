/** Extracts the amount from labels such as "$29.99" or "Item total: $29.99". */
export function parseMoney(text: string): number {
  const match = /\$(\d+(?:\.\d{1,2})?)/.exec(text);
  if (!match) {
    throw new Error(`No currency amount found in "${text}"`);
  }
  return Number(match[1]);
}

/** Rounds to cents, avoiding binary floating-point drift (e.g. 0.1 + 0.2). */
export function roundToCents(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function sum(amounts: number[]): number {
  return roundToCents(amounts.reduce((total, amount) => total + amount, 0));
}
