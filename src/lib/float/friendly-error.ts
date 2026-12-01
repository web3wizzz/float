export function friendlyError(raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (/ContractReverted|execution reverted/i.test(raw)) {
    return "Transaction failed. Check limits, ownership, or allowlist.";
  }
  if (/PayeeNotAllowed/i.test(raw)) return "Payee is not on the allowlist.";
  if (/PerTxLimitExceeded|per-transaction/i.test(raw)) return "Exceeds per-payment limit.";
  if (/DailyLimitExceeded|daily/i.test(raw)) return "Exceeds daily limit.";
  if (/OnlyOwner|only the owner/i.test(raw)) return "Only the owner can do this.";
  return raw;
}
