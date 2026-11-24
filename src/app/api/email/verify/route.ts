import { NextResponse } from "next/server";

interface VerifyEmailBody {
  email: string;
}

// No separate "click the link" step exists in this mock — sending and
// verifying collapse into one call, same simplification as OTP always
// succeeding. A real backend would send an actual link and this endpoint
// would only fire once the recipient clicks it.
export async function POST(request: Request) {
  const body = (await request.json()) as Partial<VerifyEmailBody>;
  if (!body.email) {
    return NextResponse.json({ success: false, message: "email is required" }, { status: 400 });
  }

  return NextResponse.json({ success: true, verified: true, message: `Verification link sent to ${body.email}` });
}
