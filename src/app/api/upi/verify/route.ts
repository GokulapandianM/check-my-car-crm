import { NextResponse } from "next/server";
import { verifyMockUpi } from "@/lib/mock/onboarding";

interface VerifyUpiBody {
  upiId: string;
}

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<VerifyUpiBody>;
  if (!body.upiId) {
    return NextResponse.json({ success: false, message: "upiId is required" }, { status: 400 });
  }

  const valid = verifyMockUpi(body.upiId);
  if (!valid) {
    return NextResponse.json({ success: false, message: "Enter a valid UPI ID (name@bank)" }, { status: 400 });
  }

  return NextResponse.json({ success: true, verified: true });
}
