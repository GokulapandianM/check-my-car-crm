// Same 15-bank list BankDetailsForm currently hardcodes for its Select
// options — that duplication is temporary; Phase H wires the component to
// this endpoint via useBanks() and drops its own local copy.
export const MOCK_BANKS = [
  "State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Punjab National Bank",
  "Bank of Baroda", "Canara Bank", "Union Bank of India", "IDBI Bank", "IndusInd Bank",
  "Kotak Mahindra Bank", "Yes Bank", "RBL Bank", "Federal Bank", "Karnataka Bank",
];

const IFSC_BANK_MAP: Record<string, string> = {
  HDFC: "HDFC Bank", ICIC: "ICICI Bank", SBIN: "State Bank of India", UTIB: "Axis Bank",
  PUNB: "Punjab National Bank", BARB: "Bank of Baroda", CNRB: "Canara Bank", UBIN: "Union Bank of India",
  IBKL: "IDBI Bank", INDB: "IndusInd Bank", KKBK: "Kotak Mahindra Bank", YESB: "Yes Bank",
  RATN: "RBL Bank", FDRL: "Federal Bank", KARB: "Karnataka Bank",
};
const BRANCH_AREAS = ["Main Branch", "RS Puram", "Anna Nagar", "MG Road", "Koramangala", "Andheri East", "Connaught Place", "Salt Lake"];

export interface IfscLookupResult {
  bankName: string;
  branchName: string;
}

// Deterministic mock — real bank if the 4-letter prefix is recognized,
// otherwise a generic fallback name so the lookup never just fails for a
// well-formed but unlisted code.
export function lookupIfsc(code: string): IfscLookupResult | null {
  if (code.length < 11) return null;
  const prefix = code.slice(0, 4).toUpperCase();
  const bankName = IFSC_BANK_MAP[prefix] ?? "Partner Bank";
  const seed = code.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const branchName = BRANCH_AREAS[seed % BRANCH_AREAS.length];
  return { bankName, branchName };
}

// Any 4-digit code succeeds — matches the mega-prompt's explicit "OTP
// verification always succeeds for demo" spec.
export function verifyMockOtp(code: string): boolean {
  return /^\d{4}$/.test(code);
}

export function verifyMockUpi(upiId: string): boolean {
  return /^[\w.-]+@[\w]+$/.test(upiId);
}

// Drafts store the raw, non-file-shaped onboarding fields as an opaque
// JSON blob — same globalThis pattern as every other mutable mock store
// in this app, keyed by a generated draftId.
declare global {
  // eslint-disable-next-line no-var
  var __mockOnboardingDrafts: Record<string, unknown> | undefined;
}

function getDraftStore(): Record<string, unknown> {
  if (!globalThis.__mockOnboardingDrafts) {
    globalThis.__mockOnboardingDrafts = {};
  }
  return globalThis.__mockOnboardingDrafts;
}

export function saveOnboardingDraft(data: unknown, existingDraftId?: string | null): string {
  const id = existingDraftId ?? `draft_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  getDraftStore()[id] = data;
  return id;
}

export function getOnboardingDraft(id: string): unknown | undefined {
  return getDraftStore()[id];
}
