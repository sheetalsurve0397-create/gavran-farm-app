import { describe, expect, it } from "vitest";
import { langToSpeechLocale, normalizeDevanagariDigits, parseSpokenNumber } from "./voice-parse";

describe("voice-parse", () => {
  it("maps app languages to Web Speech API Indian locales", () => {
    expect(langToSpeechLocale("mr")).toBe("mr-IN");
    expect(langToSpeechLocale("hi")).toBe("hi-IN");
    expect(langToSpeechLocale("en")).toBe("en-IN");
  });

  it("normalizes Devanagari numerals cleanly", () => {
    expect(normalizeDevanagariDigits("२५०.५")).toBe("250.5");
    expect(normalizeDevanagariDigits("१२० अंडी")).toBe("120 अंडी");
  });

  it("extracts numbers from digits and Marathi/Hindi/English spoken words", () => {
    expect(parseSpokenNumber("240")).toBe("240");
    expect(parseSpokenNumber("₹ 1,450.50")).toBe("1450.5");
    expect(parseSpokenNumber("३५०")).toBe("350");
    expect(parseSpokenNumber("दोनशे पन्नास")).toBe("250");
    expect(parseSpokenNumber("तीन हजार पाचशे")).toBe("3500");
    expect(parseSpokenNumber("two hundred fifty")).toBe("250");
    expect(parseSpokenNumber("रमेश पाटील")).toBeNull();
  });
});
