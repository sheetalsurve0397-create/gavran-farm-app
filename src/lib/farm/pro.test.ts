import { afterEach, describe, expect, it } from "vitest";
import {
  activateProCode,
  activateWithRazorpayPaymentId,
  clearAdminOwner,
  clearProActivation,
  generateActivationCodes,
  getAdminState,
  getProState,
  getUsedPaymentIds,
  isAdminEmail,
  isValidRazorpayPaymentId,
  loginAdminOwner,
  resolveEffectiveAdmin,
  setAdminLockPreview,
  toggleAdminLockPreview,
} from "./pro";

afterEach(() => {
  clearProActivation();
  clearAdminOwner();
  localStorage.clear();
});

describe("Mobile-based PRO activation codes", () => {
  it("starts inactive with 0 days remaining and ebookUnlocked false", () => {
    expect(getProState()).toEqual({
      active: false,
      plan: null,
      daysRemaining: 0,
      expiresAt: null,
      code: null,
      mobile: null,
      ebookUnlocked: false,
    });
  });

  it("generates exact GF and PRO codes from last 4 digits of 10-digit mobile", () => {
    const res = generateActivationCodes("9876543210");
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.last4).toBe(3210);
      expect(res.monthlyCode).toBe("GF6420");
      expect(res.yearlyCode).toBe("PRO9630");
    }

    const zeroRes = generateActivationCodes("9876540000");
    expect(zeroRes.ok).toBe(true);
    if (zeroRes.ok) {
      expect(zeroRes.last4).toBe(0);
      expect(zeroRes.monthlyCode).toBe("GF0");
      expect(zeroRes.yearlyCode).toBe("PRO0");
    }
  });

  it("activates monthly PRO (30 days) bound to mobile without unlocking free e-book for matching GF code", () => {
    const now = new Date("2026-04-01T10:00:00.000Z");
    const res = activateProCode("9876543210", "  gf6420 ", now);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.state.active).toBe(true);
      expect(res.state.plan).toBe("monthly");
      expect(res.state.mobile).toBe("9876543210");
      expect(res.state.daysRemaining).toBe(30);
      expect(res.state.ebookUnlocked).toBe(false);
    }
    expect(getProState(now).active).toBe(true);
    expect(getProState(now).mobile).toBe("9876543210");
  });

  it("activates yearly PRO (365 days) bound to mobile AND unlocks free e-book for matching PRO code", () => {
    const now = new Date("2026-04-01T10:00:00.000Z");
    const res = activateProCode("9876543210", "PRO9630", now);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.state.active).toBe(true);
      expect(res.state.plan).toBe("yearly");
      expect(res.state.mobile).toBe("9876543210");
      expect(res.state.daysRemaining).toBe(365);
      expect(res.state.ebookUnlocked).toBe(true);
    }
  });

  it("rejects mismatched mobile numbers, short numbers, or invalid codes with exact error", () => {
    const badCode = activateProCode("9876543210", "GF99999");
    expect(badCode).toEqual({
      ok: false,
      error: "चुकीचा कोड! हा कोड तुमच्या मोबाईल नंबरशी जुळत नाही.",
    });

    const wrongMobile = activateProCode("9876540000", "GF6420");
    expect(wrongMobile).toEqual({
      ok: false,
      error: "चुकीचा कोड! हा कोड तुमच्या मोबाईल नंबरशी जुळत नाही.",
    });

    const shortMobile = activateProCode("12345", "GF6420");
    expect(shortMobile).toEqual({
      ok: false,
      error: "चुकीचा कोड! हा कोड तुमच्या मोबाईल नंबरशी जुळत नाही.",
    });
    expect(getProState().active).toBe(false);
  });

  it("marks license inactive once expired", () => {
    const start = new Date("2026-04-01T10:00:00.000Z");
    activateProCode("9876543210", "GF6420", start);
    const after31Days = new Date("2026-05-03T10:00:00.000Z");
    expect(getProState(after31Days).active).toBe(false);
  });
});

describe("Strict email-based Admin / Owner access", () => {
  it("recognizes ONLY the two authorized admin emails", () => {
    expect(isAdminEmail("sheetalsurve0397@gmail.com")).toBe(true);
    expect(isAdminEmail("  DATTATRAYSURVE.PUNE@gmail.com ")).toBe(true);
    expect(isAdminEmail("other@gmail.com")).toBe(false);
    expect(isAdminEmail("")).toBe(false);
    expect(isAdminEmail(null)).toBe(false);
  });

  it("allows loginAdminOwner only with authorized email AND ADMIN9185", () => {
    expect(loginAdminOwner("sheetalsurve0397@gmail.com", "PATAN2026").ok).toBe(false);
    expect(loginAdminOwner("other@gmail.com", "ADMIN9185").ok).toBe(false);

    const okRes = loginAdminOwner("dattatraysurve.pune@gmail.com", "ADMIN9185");
    expect(okRes.ok).toBe(true);
    expect(getAdminState().active).toBe(true);
    expect(getAdminState().previewCustomerLock).toBe(false);
  });

  it("auto-unlocks admin for signed-in admin emails and blocks any other signed-in email", () => {
    // Signed in directly as either owner email -> automatic admin access without code
    const admin1Resolved = resolveEffectiveAdmin(
      "sheetalsurve0397@gmail.com",
      true,
      getAdminState(),
    );
    expect(admin1Resolved.isAdmin).toBe(true);
    expect(admin1Resolved.previewCustomerLock).toBe(false);

    const admin2Resolved = resolveEffectiveAdmin(
      "  DATTATRAYSURVE.PUNE@Gmail.com ",
      true,
      getAdminState(),
    );
    expect(admin2Resolved.isAdmin).toBe(true);
    expect(admin2Resolved.email).toBe("dattatraysurve.pune@gmail.com");
    expect(admin2Resolved.previewCustomerLock).toBe(false);

    // Even if localStorage somehow had admin active, a non-admin logged-in user is strictly blocked
    loginAdminOwner("sheetalsurve0397@gmail.com", "ADMIN9185");
    const nonAdminResolved = resolveEffectiveAdmin("customer@gmail.com", true, getAdminState());
    expect(nonAdminResolved.isAdmin).toBe(false);
  });

  it("toggles Lock Preview on and off for verified admins and resets cleanly", () => {
    loginAdminOwner("sheetalsurve0397@gmail.com", "ADMIN9185");
    expect(getAdminState().previewCustomerLock).toBe(false);
    toggleAdminLockPreview("sheetalsurve0397@gmail.com");
    expect(getAdminState().previewCustomerLock).toBe(true);
    setAdminLockPreview(false, "sheetalsurve0397@gmail.com");
    expect(getAdminState().previewCustomerLock).toBe(false);
    clearAdminOwner();
    expect(getAdminState().active).toBe(false);
  });
});

describe("Automatic Razorpay Payment ID verification & anti-sharing", () => {
  it("validates pay_ + 14 alphanumeric characters strictly", () => {
    expect(isValidRazorpayPaymentId("pay_P9x7K2mL8qR1zW")).toBe(true);
    expect(isValidRazorpayPaymentId("  pay_1234567890abcd ")).toBe(true);
    expect(isValidRazorpayPaymentId("pay_short")).toBe(false);
    expect(isValidRazorpayPaymentId("pay_123456789012345")).toBe(false);
    expect(isValidRazorpayPaymentId("order_P9x7K2mL8qR1zW")).toBe(false);
    expect(isValidRazorpayPaymentId("pay_P9x7K2mL8qR1z!")).toBe(false);
  });

  it("unlocks monthly (30d) and yearly (365d + ebook) PRO and blocks reusing the same Payment ID", async () => {
    const start = new Date("2026-05-01T10:00:00.000Z");
    const first = await activateWithRazorpayPaymentId("pay_P9x7K2mL8qR1zW", "yearly", start);
    expect(first.ok).toBe(true);
    if (first.ok) {
      expect(first.state.active).toBe(true);
      expect(first.state.plan).toBe("yearly");
      expect(first.state.daysRemaining).toBe(365);
      expect(first.state.ebookUnlocked).toBe(true);
      expect(first.state.code).toBe("pay_P9x7K2mL8qR1zW");
    }
    expect(getUsedPaymentIds()).toContain("pay_P9x7K2mL8qR1zW");

    const duplicate = await activateWithRazorpayPaymentId("pay_P9x7K2mL8qR1zW", "monthly", start);
    expect(duplicate.ok).toBe(false);
  });
});
