import { NextResponse } from "next/server";

interface SendOtpBody {
  phone: string;
}

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<SendOtpBody>;
  if (!body.phone) {
    return NextResponse.json({ success: false, message: "phone is required" }, { status: 400 });
  }

  return NextResponse.json({ success: true, message: `OTP sent to +91 ${body.phone}` });
}
