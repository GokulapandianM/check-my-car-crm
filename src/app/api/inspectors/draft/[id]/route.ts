import { NextResponse } from "next/server";
import { getOnboardingDraft } from "@/lib/mock/onboarding";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const data = getOnboardingDraft(params.id);
  if (data === undefined) {
    return NextResponse.json({ success: false, message: "Draft not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true, draftId: params.id, data });
}
