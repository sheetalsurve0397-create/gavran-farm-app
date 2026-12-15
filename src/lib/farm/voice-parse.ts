import type { Lang } from "@/lib/i18n";

export function langToSpeechLocale(lang: Lang): string {
  if (lang === "hi") return "hi-IN";
  if (lang === "en") return "en-IN";
  return "mr-IN";
}

const DEVANAGARI_DIGITS = "०१२३४५६७८९";

export function normalizeDevanagariDigits(text: string): string {
  return text.replace(/[०-९]/g, (ch) => {
    const idx = DEVANAGARI_DIGITS.indexOf(ch);
    return idx >= 0 ? String(idx) : ch;
  });
}

const SINGLE_WORDS: Record<string, number> = {
  // Marathi / Hindi 0-99
  शून्य: 0,
  एक: 1,
  दोन: 2,
  दो: 2,
  तीन: 3,
  चार: 4,
  पाच: 5,
  पांच: 5,
  सहा: 6,
  छह: 6,
  सात: 7,
  आठ: 8,
  नऊ: 9,
  नव: 9,
  नौ: 9,
  दहा: 10,
  दस: 10,
  अकरा: 11,
  ग्यारह: 11,
  बारा: 12,
  बारह: 12,
  तेरा: 13,
  तेरह: 13,
  चौदा: 14,
  चौदह: 14,
  पंधरा: 15,
  पंद्रह: 15,
  सोळा: 16,
  सोलह: 16,
  सतरा: 17,
  सत्रह: 17,
  अठरा: 18,
  अठारह: 18,
  एकोणीस: 19,
  उन्नीस: 19,
  वीस: 20,
  बीस: 20,
  एकवीस: 21,
  बावीस: 22,
  तेवीस: 23,
  चोवीस: 24,
  पंचवीस: 25,
  पच्चीस: 25,
  सव्वीस: 26,
  सत्तावीस: 27,
  अठ्ठावीस: 28,
  एकोणतीस: 29,
  तीस: 30,
  पस्तीस: 35,
  पैंतीस: 35,
  चाळीस: 40,
  चालीस: 40,
  पंचेचाळीस: 45,
  पैंतालीस: 45,
  पन्नास: 50,
  पचास: 50,
  साठ: 60,
  सत्तर: 70,
  ऐंशी: 80,
  अस्सी: 80,
  नव्वद: 90,
  नब्बे: 90,
  // Compound hundreds in Marathi
  एकशे: 100,
  शंभर: 100,
  सौ: 100,
  दोनशे: 200,
  तीनशे: 300,
  चारशे: 400,
  पाचशे: 500,
  सहाशे: 600,
  सातशे: 700,
  आठशे: 800,
  नऊशे: 900,
  // Fractional Marathi/Hindi shorthand
  अर्धा: 0.5,
  आधा: 0.5,
  सव्वा: 1.25,
  दीड: 1.5,
  डेढ: 1.5,
  अडीच: 2.5,
  ढाई: 2.5,
  // English words
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  fifteen: 15,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

const MULTIPLIERS: Record<string, number> = {
  शे: 100,
  सौ: 100,
  hundred: 100,
  हजार: 1000,
  हजारो: 1000,
  thousand: 1000,
  लाख: 100000,
  lakh: 100000,
};

/**
 * Extracts a clean numeric string from Marathi, Hindi, or English speech transcripts.
 * Handles Devanagari numerals (०-९), commas, currency symbols, and common spoken number words.
 */
export function parseSpokenNumber(transcript: string): string | null {
  const normalized = normalizeDevanagariDigits(transcript).trim();
  if (!normalized) return null;

  // 1. Direct numeric sequence match (e.g. "250", "₹ 1,250.50", "12.5 किलो")
  const compact = normalized.replace(/,/g, "");
  const digitMatch = compact.match(/\d+(?:\.\d+)?/);
  if (digitMatch) {
    const val = Number(digitMatch[0]);
    if (Number.isFinite(val)) return String(val);
  }

  // 2. Spoken word sequence parsing (e.g. "दोनशे पन्नास", "तीन हजार पाचशे", "two hundred fifty")
  const tokens = normalized
    .toLowerCase()
    .replace(/[₹.,!?/]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  let total = 0;
  let current = 0;
  let matchedAny = false;

  for (const tok of tokens) {
    if (tok === "साडे") {
      current += 0.5;
      matchedAny = true;
      continue;
    }
    const mult = MULTIPLIERS[tok];
    if (mult) {
      matchedAny = true;
      if (current === 0) current = 1;
      if (mult >= 1000) {
        total += current * mult;
        current = 0;
      } else {
        current = current * mult;
      }
      continue;
    }
    const single = SINGLE_WORDS[tok];
    if (single !== undefined) {
      matchedAny = true;
      current += single;
    }
  }

  if (!matchedAny) return null;
  const result = Math.round((total + current) * 100) / 100;
  return Number.isFinite(result) ? String(result) : null;
}
