import { NextResponse } from "next/server";
import { saveOnboardingDraft } from "@/lib/mock/onboarding";

interface SaveDraftBody {
  draftId?: string | null;
  data: unknown;
}

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<SaveDraftBody>;
  if (body.data === undefined) {
    return NextResponse.json({ success: false, message: "data is required" }, { status: 400 });
  }

  const draftId = saveOnboardingDraft(body.data, body.draftId);
  return NextResponse.json({ success: true, draftId });
}
