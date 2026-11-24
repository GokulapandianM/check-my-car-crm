import { NextResponse } from "next/server";
import { verifyMockOtp } from "@/lib/mock/onboarding";

interface VerifyOtpBody {
  phone: string;
  code: string;
}

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<VerifyOtpBody>;
  if (!body.phone || !body.code) {
    return NextResponse.json({ success: false, message: "phone and code are required" }, { status: 400 });
  }

  if (!verifyMockOtp(body.code)) {
    return NextResponse.json({ success: false, message: "Enter a valid 4-digit code" }, { status: 400 });
  }

  return NextResponse.json({ success: true, verified: true });
}
