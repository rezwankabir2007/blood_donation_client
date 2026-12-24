import { z } from "zod";

export interface PasswordRule {
  id: "length" | "uppercase" | "lowercase" | "number" | "special";
  /** Phrase used inside the combined error message (lowercase). */
  phrase: string;
  /** Label shown in the live requirement checklist. */
  label: string;
  test: (password: string) => boolean;
}

/**
 * Signup password rules. Keep these identical to
 * `blood_donation_server/src/validators/password-validator.js` so the
 * frontend and backend validate passwords the same way.
 */
export const PASSWORD_RULES: readonly PasswordRule[] = [
  {
    id: "length",
    phrase: "at least 8 characters",
    label: "At least 8 characters",
    test: (password) => password.length >= 8,
  },
  {
    id: "uppercase",
    phrase: "an uppercase letter (A-Z)",
    label: "Uppercase letter (A-Z)",
    test: (password) => /[A-Z]/.test(password),
  },
  {
    id: "lowercase",
    phrase: "a lowercase letter (a-z)",
    label: "Lowercase letter (a-z)",
    test: (password) => /[a-z]/.test(password),
  },
  {
    id: "number",
    phrase: "a number (0-9)",
    label: "Number (0-9)",
    test: (password) => /[0-9]/.test(password),
  },
  {
    id: "special",
    phrase: "a special character (!@#$%^&* etc.)",
    label: "Special character (!@#$%^&*)",
    test: (password) => /[^A-Za-z0-9]/.test(password),
  },
] as const;

export type PasswordStrength = "weak" | "medium" | "strong";

export interface PasswordCheck {
  valid: boolean;
  /** Phrases for every rule the password does not satisfy. */
  unmet: string[];
  /** Per-rule pass/fail, in rule order, for live checklists. */
  results: { id: PasswordRule["id"]; label: string; passed: boolean }[];
}

export function checkPassword(password: string): PasswordCheck {
  const results = PASSWORD_RULES.map((rule) => ({
    id: rule.id,
    label: rule.label,
    passed: rule.test(password),
  }));
  const unmet = PASSWORD_RULES.filter((rule) => !rule.test(password)).map(
    (rule) => rule.phrase,
  );
  return { valid: unmet.length === 0, unmet, results };
}

export function formatUnmetRules(unmet: string[]): string {
  if (unmet.length === 1) {
    return `Your password must include ${unmet[0]}.`;
  }
  return `Your password must include ${unmet.slice(0, -1).join(", ")}, and ${unmet[unmet.length - 1]}.`;
}

export function validateSignupPassword(password: string): {
  valid: boolean;
  message?: string;
} {
  const { valid, unmet } = checkPassword(password);
  if (valid) {
    return { valid: true };
  }
  return { valid: false, message: formatUnmetRules(unmet) };
}

/**
 * Weak: fewer than 3 rules met. Medium: 3-4 rules. Strong: every rule met.
 */
export function getPasswordStrength(password: string): {
  level: PasswordStrength;
  met: number;
  total: number;
} {
  const met = PASSWORD_RULES.filter((rule) => rule.test(password)).length;
  const total = PASSWORD_RULES.length;
  const level: PasswordStrength =
    met === total ? "strong" : met >= 3 ? "medium" : "weak";
  return { level, met, total };
}

/** Zod schema for signup passwords; mirrors the backend validator exactly. */
export const signupPasswordSchema = z.string().superRefine((password, ctx) => {
  if (password.length === 0) {
    ctx.addIssue({ code: "custom", message: "Enter your password." });
    return;
  }
  const { valid, unmet } = checkPassword(password);
  if (!valid) {
    ctx.addIssue({ code: "custom", message: formatUnmetRules(unmet) });
  }
});
