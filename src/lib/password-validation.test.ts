import test from "node:test";
import assert from "node:assert/strict";
import {
  PASSWORD_RULES,
  checkPassword,
  formatUnmetRules,
  getPasswordStrength,
  signupPasswordSchema,
  validateSignupPassword,
} from "./password-validation.js";

test("password rules cover length, case, number and special character", () => {
  assert.equal(PASSWORD_RULES.length, 5);
  const strong = checkPassword("Str0ng!Pass");
  assert.equal(strong.valid, true);
  assert.equal(strong.unmet.length, 0);
  assert.ok(strong.results.every((rule) => rule.passed));
});

test("weak passwords fail with every unmet rule reported", () => {
  const { valid, unmet, results } = checkPassword("weak");
  assert.equal(valid, false);
  assert.ok(unmet.includes("at least 8 characters"));
  assert.ok(unmet.includes("an uppercase letter (A-Z)"));
  assert.ok(unmet.includes("a number (0-9)"));
  assert.ok(unmet.includes("a special character (!@#$%^&* etc.)"));
  assert.ok(!unmet.includes("a lowercase letter (a-z)"));
  assert.equal(results.length, PASSWORD_RULES.length);
});

test("messages match the backend wording exactly", () => {
  assert.equal(
    formatUnmetRules(["at least 8 characters"]),
    "Your password must include at least 8 characters.",
  );
  assert.equal(
    formatUnmetRules(["an uppercase letter (A-Z)", "a number (0-9)"]),
    "Your password must include an uppercase letter (A-Z), and a number (0-9).",
  );
  const result = validateSignupPassword("short");
  assert.equal(result.valid, false);
  assert.equal(
    result.message,
    "Your password must include at least 8 characters, an uppercase letter (A-Z), a number (0-9), and a special character (!@#$%^&* etc.).",
  );
});

test("strength is weak, medium or strong by rules met", () => {
  assert.equal(getPasswordStrength("abcdefg").level, "weak");
  assert.equal(getPasswordStrength("Abcdefgh").level, "medium");
  assert.equal(getPasswordStrength("Abcdefg1").level, "medium");
  assert.equal(getPasswordStrength("Abcdefg1!").level, "strong");
  assert.equal(getPasswordStrength("Abcdefg1!").met, 5);
});

test("signup schema accepts strong passwords and rejects weak ones", () => {
  assert.equal(signupPasswordSchema.safeParse("Str0ng!Pass").success, true);
  const empty = signupPasswordSchema.safeParse("");
  assert.equal(empty.success, false);
  assert.equal(empty.error?.issues[0]?.message, "Enter your password.");
  const weak = signupPasswordSchema.safeParse("weak");
  assert.equal(weak.success, false);
  assert.match(weak.error!.issues[0]!.message, /at least 8 characters/);
});
