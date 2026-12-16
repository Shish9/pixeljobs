import { describe, expect, it } from "vitest";
import {
  fieldErrors,
  jobSchema,
  sourcedJobSchema,
  onboardingSchema,
  passwordSchema,
  preferencesSchema,
  profileSchema,
  reportSchema,
  resetPasswordSchema,
  safeRedirectPath,
  signUpSchema,
  sniffImageType,
  usernameSchema,
} from "@/lib/validation";
import { toMinorUnits } from "@/lib/currency";

describe("auth schemas", () => {
  it("requires letters and numbers in passwords", () => {
    expect(passwordSchema.safeParse("short1").success).toBe(false);
    expect(passwordSchema.safeParse("longpassword").success).toBe(false);
    expect(passwordSchema.safeParse("12345678").success).toBe(false);
    expect(passwordSchema.safeParse("hewler2026").success).toBe(true);
    expect(passwordSchema.safeParse("هەولێر12345").success).toBe(true);
  });

  it("normalises email and reports field errors as message keys", () => {
    const ok = signUpSchema.safeParse({ displayName: "Aram", email: "  ARAM@Example.com ", password: "hewler2026" });
    expect(ok.success && ok.data.email).toBe("aram@example.com");
    const bad = signUpSchema.safeParse({ displayName: "", email: "nope", password: "x" });
    expect(bad.success).toBe(false);
    if (!bad.success) {
      expect(fieldErrors(bad.error)).toEqual({
        displayName: "validation.tooShort",
        email: "validation.email",
        password: "validation.passwordLength",
      });
    }
  });

  it("checks password confirmation", () => {
    const r = resetPasswordSchema.safeParse({ password: "hewler2026", confirmPassword: "hewler2027" });
    expect(!r.success && fieldErrors(r.error)).toEqual({ confirmPassword: "validation.passwordMatch" });
  });
});

describe("usernames and onboarding", () => {
  it("enforces format and reserved names", () => {
    expect(usernameSchema.safeParse("aram.design").success).toBe(true);
    expect(usernameSchema.safeParse("Aram_K").data).toBe("aram_k");
    expect(usernameSchema.safeParse("ab").success).toBe(false);
    expect(usernameSchema.safeParse(".aram").success).toBe(false);
    expect(usernameSchema.safeParse("aram.").success).toBe(false);
    expect(usernameSchema.safeParse("ئارام").success).toBe(false);
    expect(usernameSchema.safeParse("admin").success).toBe(false);
  });

  it("needs at least one marketplace mode, and nothing else", () => {
    expect(onboardingSchema.safeParse({ isClient: null, isFreelancer: null, city: "" }).success).toBe(false);
    const ok = onboardingSchema.safeParse({ isClient: "on", isFreelancer: null, city: "erbil" });
    expect(ok.success && ok.data).toMatchObject({ isClient: true, isFreelancer: false, city: "erbil" });
    expect(onboardingSchema.safeParse({ isFreelancer: "on", city: "" }).success).toBe(true);
    expect(onboardingSchema.safeParse({ isFreelancer: "on", city: "atlantis" }).success).toBe(false);
  });

  it("counts Employer and Job seeker as modes, in any combination", () => {
    const employer = onboardingSchema.safeParse({ isEmployer: "on", city: "" });
    expect(employer.success && employer.data).toMatchObject({ isEmployer: true, isJobSeeker: false, isClient: false, isFreelancer: false });
    const seeker = onboardingSchema.safeParse({ isJobSeeker: "on", city: "" });
    expect(seeker.success && seeker.data).toMatchObject({ isJobSeeker: true, isEmployer: false });
    const all = onboardingSchema.safeParse({ isClient: "on", isFreelancer: "on", isEmployer: "on", isJobSeeker: "on", city: "" });
    expect(all.success && all.data).toMatchObject({ isClient: true, isFreelancer: true, isEmployer: true, isJobSeeker: true });
    expect(onboardingSchema.safeParse({ isEmployer: null, isJobSeeker: null, isClient: null, isFreelancer: null, city: "" }).success).toBe(false);
  });

  it("accepts the new modes in settings preferences", () => {
    const base = { preferredLocale: "en", preferredCurrency: "IQD", digitStyle: "native" };
    const ok = preferencesSchema.safeParse({ ...base, isEmployer: "on", isJobSeeker: "on" });
    expect(ok.success && ok.data).toMatchObject({ isEmployer: true, isJobSeeker: true, isClient: false, isFreelancer: false });
  });

  it("treats the settings username as optional but validated", () => {
    const base = { displayName: "Aram", headline: "", bio: "", city: "" };
    expect(profileSchema.safeParse({ ...base, username: "" }).success).toBe(true);
    expect(profileSchema.safeParse({ ...base, username: "aram.k" }).success).toBe(true);
    expect(profileSchema.safeParse({ ...base, username: "a" }).success).toBe(false);
    expect(profileSchema.safeParse({ ...base, username: "admin" }).success).toBe(false);
  });
});

describe("security helpers", () => {
  it("only allows same-origin relative redirects", () => {
    expect(safeRedirectPath("/en/dashboard", "/x")).toBe("/en/dashboard");
    expect(safeRedirectPath("//evil.com", "/x")).toBe("/x");
    expect(safeRedirectPath("https://evil.com", "/x")).toBe("/x");
    expect(safeRedirectPath("/\\evil.com", "/x")).toBe("/x");
    expect(safeRedirectPath("/en\r\nSet-Cookie:a", "/x")).toBe("/x");
    expect(safeRedirectPath(undefined, "/x")).toBe("/x");
  });

  it("sniffs image types from magic bytes", () => {
    expect(sniffImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]))).toBe("image/png");
    expect(sniffImageType(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))).toBe("image/webp");
    expect(sniffImageType(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
  });

  it("converts currency amounts to minor units", () => {
    expect(toMinorUnits(250000, "IQD")).toBe(250000);
    expect(toMinorUnits(12.34, "USD")).toBe(1234);
  });
});

describe("job schema (Employer posts a Job)", () => {
  const ok = {
    title: "Graphic designer",
    company: "Acme Studio",
    description: "We are looking for a graphic designer to join our team in Erbil, working on brand and social media.",
    city: "erbil",
    category: "design",
    jobType: "Full-time",
    salaryMin: "",
    salaryMax: "",
    applyUrl: "https://example.com/apply",
    phone: "",
    acceptRules: "on",
  };

  it("accepts a complete Job with an apply link", () => {
    const r = jobSchema.safeParse(ok);
    expect(r.success && r.data).toMatchObject({ title: "Graphic designer", city: "erbil", category: "design", jobType: "Full-time", acceptRules: true, salaryMin: null, salaryMax: null });
  });

  it("needs an apply link or a phone/WhatsApp number, and says which field", () => {
    const none = jobSchema.safeParse({ ...ok, applyUrl: "", phone: "" });
    expect(none.success).toBe(false);
    if (!none.success) expect(fieldErrors(none.error)).toEqual({ contact: "validation.contactRequired" });
    expect(jobSchema.safeParse({ ...ok, applyUrl: "", phone: "0750 123 4567" }).success).toBe(true);
    expect(jobSchema.safeParse({ ...ok, applyUrl: "", phone: "+964 750 123 4567" }).success).toBe(true);
  });

  it("accepts Arabic-Indic digits in the phone number and the salary", () => {
    const r = jobSchema.safeParse({ ...ok, applyUrl: "", phone: "٠٧٥٠١٢٣٤٥٦٧", salaryMin: "٥٠٠٬٠٠٠", salaryMax: "٩٠٠٬٠٠٠" });
    expect(r.success && r.data).toMatchObject({ phone: "07501234567", salaryMin: 500000, salaryMax: 900000 });
  });

  it("rejects unsafe or malformed links and phone numbers", () => {
    expect(jobSchema.safeParse({ ...ok, applyUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(jobSchema.safeParse({ ...ok, applyUrl: "example.com/apply" }).success).toBe(false);
    expect(jobSchema.safeParse({ ...ok, applyUrl: "", phone: "call me" }).success).toBe(false);
  });

  it("takes a salary range in IQD: both ends or neither, min not above max", () => {
    expect(jobSchema.safeParse({ ...ok, salaryMin: "500000", salaryMax: "900000" }).success).toBe(true);
    const half = jobSchema.safeParse({ ...ok, salaryMin: "500000", salaryMax: "" });
    expect(half.success).toBe(false);
    if (!half.success) expect(fieldErrors(half.error)).toEqual({ salaryMax: "validation.salaryBoth" });
    const flipped = jobSchema.safeParse({ ...ok, salaryMin: "900000", salaryMax: "500000" });
    expect(flipped.success).toBe(false);
    if (!flipped.success) expect(fieldErrors(flipped.error)).toEqual({ salaryMax: "validation.budgetRange" });
    expect(jobSchema.safeParse({ ...ok, salaryMin: "0", salaryMax: "10" }).success).toBe(false);
  });

  it("requires the scam rules to be accepted", () => {
    const r = jobSchema.safeParse({ ...ok, acceptRules: null });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error)).toEqual({ acceptRules: "validation.rulesRequired" });
  });

  it("limits lengths and vocabularies", () => {
    expect(jobSchema.safeParse({ ...ok, title: "Abc" }).success).toBe(false);
    expect(jobSchema.safeParse({ ...ok, description: "Too short to describe a job." }).success).toBe(false);
    expect(jobSchema.safeParse({ ...ok, city: "atlantis" }).success).toBe(false);
    expect(jobSchema.safeParse({ ...ok, category: "plumbing" }).success).toBe(false);
    expect(jobSchema.safeParse({ ...ok, jobType: "Volunteer" }).success).toBe(false);
  });

  it("treats the company name as optional (the poster's display name is used)", () => {
    const r = jobSchema.safeParse({ ...ok, company: "" });
    expect(r.success && r.data.company).toBe("");
  });
});

describe("sourced job schema (staff post a Job found elsewhere)", () => {
  const ok = {
    title: "Accountant wanted",
    company: "Rojava Trading",
    description: "Keep the books and prepare monthly reports for the owner of a trading company in Duhok.",
    city: "duhok",
    category: "business",
    jobType: "Full-time",
    salaryMin: "",
    salaryMax: "",
    applyUrl: "https://example.com/apply",
    phone: "",
    sourceName: "Duhok jobs group",
    sourceUrl: "https://example.com/group/post/1",
  };

  it("needs a source name and a real source link, and says which field", () => {
    expect(sourcedJobSchema.safeParse(ok).success).toBe(true);
    const noName = sourcedJobSchema.safeParse({ ...ok, sourceName: "" });
    expect(noName.success).toBe(false);
    if (!noName.success) expect(fieldErrors(noName.error)).toEqual({ sourceName: "validation.sourceName" });
    const bad = sourcedJobSchema.safeParse({ ...ok, sourceUrl: "javascript:alert(1)" });
    expect(bad.success).toBe(false);
    if (!bad.success) expect(fieldErrors(bad.error)).toEqual({ sourceUrl: "validation.url" });
    expect(sourcedJobSchema.safeParse({ ...ok, sourceUrl: "" }).success).toBe(false);
  });

  it("needs the company name (no profile name to fall back on) but not the scam-rules checkbox", () => {
    const r = sourcedJobSchema.safeParse({ ...ok, company: "" });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error)).toEqual({ company: "validation.required" });
  });

  it("keeps the same contact and salary rules as an Employer's Job", () => {
    const none = sourcedJobSchema.safeParse({ ...ok, applyUrl: "", phone: "" });
    expect(none.success).toBe(false);
    if (!none.success) expect(fieldErrors(none.error)).toEqual({ contact: "validation.contactRequired" });
    expect(sourcedJobSchema.safeParse({ ...ok, salaryMin: "500000", salaryMax: "" }).success).toBe(false);
  });
});

describe("report schema", () => {
  const ok = { targetId: "4f1c2b8e-3d5a-4c6b-9e7f-0a1b2c3d4e5f", reason: "scam", details: "" };

  it("accepts a Job as a report target (#21), alongside the existing ones", () => {
    for (const targetType of ["user", "service", "project", "portfolio", "message", "review", "job"]) {
      expect(reportSchema.safeParse({ ...ok, targetType }).success).toBe(true);
    }
  });

  it("refuses unknown targets, non-uuid ids and a missing reason", () => {
    expect(reportSchema.safeParse({ ...ok, targetType: "vacancy" }).success).toBe(false);
    expect(reportSchema.safeParse({ ...ok, targetType: "job", targetId: "12" }).success).toBe(false);
    const noReason = reportSchema.safeParse({ ...ok, targetType: "job", reason: "" });
    expect(noReason.success).toBe(false);
    if (!noReason.success) expect(fieldErrors(noReason.error)).toEqual({ reason: "validation.pickReason" });
  });
});
