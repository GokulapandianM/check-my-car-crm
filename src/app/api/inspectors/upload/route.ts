import { NextResponse } from "next/server";

// Mock upload — accepts real multipart form data (so the client's actual
// File objects exercise a real request), returns a fake S3-style URL.
// Nothing is actually persisted server-side; this only exists to give the
// UI something realistic to show as "uploaded".
export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ success: false, message: "file is required" }, { status: 400 });
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
  const url = `https://mock-checkmycar-uploads.s3.amazonaws.com/inspectors/${Date.now()}-${safeName}`;

  return NextResponse.json({
    success: true,
    url,
    fileName: file.name,
    sizeBytes: file.size,
    contentType: file.type,
  });
}
