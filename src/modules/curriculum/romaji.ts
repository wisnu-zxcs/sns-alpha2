/**
 * Minimal hiragana → romaji (Hepburn) table used only to cross-check the
 * romaji written in content. It covers just the kana SNS content currently
 * uses; extend it when a new lesson introduces new kana. An unknown
 * character makes the check fail loudly instead of passing silently.
 *
 * を is rendered "o" because SNS content only uses it as the particle.
 */
const table: Record<string, string> = {
  あ: "a", い: "i", う: "u", え: "e", お: "o",
  か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko",
  て: "te", を: "o", ら: "ra", ま: "ma", す: "su",
};

export function hiraganaToRomaji(kana: string): string | null {
  let out = "";
  for (const ch of kana) {
    const r = table[ch];
    if (r === undefined) return null;
    out += r;
  }
  return out;
}

export function isSupportedKana(ch: string): boolean {
  return ch in table;
}
