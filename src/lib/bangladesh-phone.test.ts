import assert from "node:assert/strict";
import test from "node:test";
import {
  isValidBangladeshPhone,
  normalizeBangladeshPhone,
} from "./bangladesh-phone";

test("normalizes Bengali digits and whitespace in local and international numbers", () => {
  assert.equal(normalizeBangladeshPhone(" ০১৭ ১২৩৪ ৫৬৭৮ "), "01712345678");
  assert.equal(
    normalizeBangladeshPhone("+৮৮০\u00a0১৭১২-৩৪৫৬৭৮"),
    "+8801712345678",
  );
  assert.equal(isValidBangladeshPhone("01712345678"), true);
  assert.equal(isValidBangladeshPhone("+8801712345678"), true);
});

test("rejects malformed or unsupported Bangladesh phone numbers", () => {
  for (const phone of ["", "01212345678", "0171234567", "+88001712345678", "+12025550123"]) {
    assert.equal(isValidBangladeshPhone(phone), false);
  }
});
