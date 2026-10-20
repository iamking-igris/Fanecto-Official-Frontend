/** Common Nigerian banks for mock payout setup — not a live directory. */
export const NIGERIAN_BANKS = [
  "Access Bank",
  "Citibank Nigeria",
  "Ecobank Nigeria",
  "Fidelity Bank",
  "First Bank of Nigeria",
  "First City Monument Bank (FCMB)",
  "Globus Bank",
  "Guaranty Trust Bank (GTBank)",
  "Heritage Bank",
  "Jaiz Bank",
  "Keystone Bank",
  "Kuda Bank",
  "OPay",
  "PalmPay",
  "Polaris Bank",
  "Providus Bank",
  "Stanbic IBTC Bank",
  "Standard Chartered Bank",
  "Sterling Bank",
  "Union Bank of Nigeria",
  "United Bank for Africa (UBA)",
  "Unity Bank",
  "Wema Bank",
  "Zenith Bank",
] as const;

export function maskAccountNumber(acct: string): string {
  const d = acct.replace(/\D/g, "");
  if (d.length < 4) return "****";
  return `${"•".repeat(Math.max(0, d.length - 4))}${d.slice(-4)}`;
}

export function isValidNuban(acct: string): boolean {
  const d = acct.replace(/\D/g, "");
  return d.length === 10;
}
