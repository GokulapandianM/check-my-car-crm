import type { Metadata } from "next";
import { ReportReviewClient } from "./_components/ReportReviewClient";

export const metadata: Metadata = {
  title: "Report Review | Check My Car Admin",
  robots: "noindex, nofollow",
};

interface ReportReviewPageProps {
  params: { bookingId: string };
}

export default function ReportReviewPage({ params }: ReportReviewPageProps) {
  return <ReportReviewClient bookingId={params.bookingId} />;
}
