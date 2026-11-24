import { NextResponse } from "next/server";
import { MOCK_BANKS } from "@/lib/mock/onboarding";

export async function GET() {
  return NextResponse.json({ success: true, banks: MOCK_BANKS });
}
