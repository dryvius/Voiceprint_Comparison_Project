/** 生成 1000–9999 的随机四位数字口令（避免首位为 0 的朗读歧义） */
export function generateRandomDigitPrompt(): string {
  const value = Math.floor(1000 + Math.random() * 9000);
  return String(value);
}

export function splitDigitPrompt(digits: string): string[] {
  return digits.split('');
}
