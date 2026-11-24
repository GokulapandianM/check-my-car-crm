import { NextResponse } from "next/server";
import { createInspector, listInspectors, type CreateInspectorInput } from "@/lib/mock/inspectors";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  // `available=true` is the original Bookings-assign-flow shortcut
  // (Phase E) — kept working alongside the fuller Inspector Management
  // filter set added here, rather than replaced by it.
  const availableOnly = searchParams.get("available") === "true";
  const minRatingParam = searchParams.get("minRating");

  const inspectors = listInspectors({
    city: searchParams.get("city") ?? undefined,
    status: availableOnly ? "available" : searchParams.get("status") ?? undefined,
    accountStatus: searchParams.get("accountStatus") ?? undefined,
    minRating: minRatingParam ? Number(minRatingParam) : undefined,
    certification: searchParams.get("certification") ?? undefined,
    search: searchParams.get("search") ?? undefined,
    sort: (searchParams.get("sort") as "newest" | "rating" | "jobs" | "az" | "recent" | null) ?? undefined,
  });

  return NextResponse.json({ success: true, inspectors, total: inspectors.length });
}

// Document files never reach this endpoint as JSON — they're handled by
// POST /api/inspectors/upload separately (the Inspector record itself has
// no document-URL fields to attach them to; onboarding's Step 3 uploads
// exist purely client-side/for the mock-upload demo).
export async function POST(request: Request) {
  const body = (await request.json()) as Partial<CreateInspectorInput>;

  if (!body.fullName || !body.phone || !body.email || !body.city) {
    return NextResponse.json(
      { success: false, message: "Full name, phone, email, and city are required" },
      { status: 400 }
    );
  }

  const inspector = createInspector({
    fullName: body.fullName,
    phone: body.phone,
    email: body.email,
    dateOfBirth: body.dateOfBirth ?? "",
    gender: body.gender ?? "",
    addressLine1: body.addressLine1 ?? "",
    addressLine2: body.addressLine2 ?? "",
    city: body.city,
    state: body.state ?? "",
    pincode: body.pincode ?? "",
    experienceYears: body.experienceYears ?? 0,
    certifications: body.certifications ?? [],
    languages: body.languages ?? [],
    assignedCities: body.assignedCities ?? [body.city],
    serviceRadius: body.serviceRadius ?? 15,
    hourlyRate: body.hourlyRate ?? 0,
    bankName: body.bankName ?? "",
    accountNumberLast4: body.accountNumberLast4 ?? "0000",
    ifscCode: body.ifscCode ?? "",
    branchName: body.branchName ?? "",
    upiId: body.upiId ?? "",
  });

  return NextResponse.json({ success: true, inspector }, { status: 201 });
}
