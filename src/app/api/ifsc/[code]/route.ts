import { NextResponse } from "next/server";
import { lookupIfsc } from "@/lib/mock/onboarding";

export async function GET(_request: Request, { params }: { params: { code: string } }) {
  const result = lookupIfsc(params.code);
  if (!result) {
    return NextResponse.json({ success: false, message: "IFSC code not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true, ...result });
}
