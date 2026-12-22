export function normalizeBangladeshPhone(value: string): string {
  return value
    .replace(/[০-৯]/g, (digit) =>
      String.fromCharCode(digit.charCodeAt(0) - 0x09e6 + 0x30),
    )
    .replace(/[\s()-]/gu, "");
}

export function isValidBangladeshPhone(value: string): boolean {
  return /^(?:01[3-9]\d{8}|\+8801[3-9]\d{8})$/.test(value);
}
