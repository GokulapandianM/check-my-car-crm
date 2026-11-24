"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  Download,
  FileClock,
  FileX,
  XCircle,
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState } from "@/components/common/ErrorState";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useAdminBookingQuery } from "@/lib/hooks/useAdminBookingQuery";
import { useAdminReportByBookingQuery, useAdminReportViewQuery } from "@/lib/hooks/useAdminReportQuery";
import { useAdminDownloadReport } from "@/lib/hooks/useAdminDownloadReport";
import { useUpdateBookingStatusMutation } from "@/lib/hooks/useAdminBookingMutations";
import { cn } from "@/lib/utils/cn";
import type { InspectionItemStatus } from "@/types/adminReport.types";

interface ReportReviewClientProps {
  bookingId: string;
}

type DisplayItemStatus = "good" | "attention" | "issue";

const ITEM_DISPLAY_STATUS: Record<InspectionItemStatus, DisplayItemStatus> = {
  normal: "good",
  warning: "attention",
  repainted: "attention",
  replaced: "attention",
  not_checked: "attention",
  critical: "issue",
  damaged: "issue",
};

const ITEM_ICON: Record<DisplayItemStatus, typeof CheckCircle2> = {
  good: CheckCircle2,
  attention: AlertTriangle,
  issue: XCircle,
};

const ITEM_COLOR: Record<DisplayItemStatus, string> = {
  good: "#16A34A",
  attention: "#D97706",
  issue: "#B91C1C",
};

function scoreColor(score: number): string {
  if (score >= 85) return "#16A34A";
  if (score >= 60) return "#D97706";
  return "#B91C1C";
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function ReportReviewClient({ bookingId }: ReportReviewClientProps) {
  const [approveOpen, setApproveOpen] = useState(false);

  const { data: booking, isLoading: bookingLoading, isError: bookingError } = useAdminBookingQuery(bookingId);
  const {
    data: reportMeta,
    isLoading: reportMetaLoading,
    isError: reportMetaError,
    refetch: refetchMeta,
  } = useAdminReportByBookingQuery(bookingId);

  const reportId = reportMeta?.status === "generated" ? reportMeta._id : null;
  const { data: report, isLoading: viewLoading, isError: viewError } = useAdminReportViewQuery(reportId);

  const download = useAdminDownloadReport(reportId);
  const updateStatus = useUpdateBookingStatusMutation();

  // Not-yet-generated reports resolve quickly in practice (a couple of
  // seconds), but poll gently rather than leaving the admin stuck on a
  // stale "generating" message if they land here right after submission.
  useEffect(() => {
    if (!reportMeta || reportMeta.status === "generated" || reportMeta.status === "failed") return;
    const interval = setInterval(() => void refetchMeta(), 5000);
    return () => clearInterval(interval);
  }, [reportMeta, refetchMeta]);

  const handleApprove = () => {
    updateStatus.mutate(
      { bookingId, status: "completed" },
      { onSuccess: () => setApproveOpen(false) }
    );
  };

  if (bookingLoading || reportMetaLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  if (bookingError || !booking) {
    return <ErrorState title="Couldn't load this booking" />;
  }

  const backLink = (
    <Link href="/reports" className="mb-4 flex w-fit items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
      <ChevronLeft className="h-3.5 w-3.5" /> Back to Reports
    </Link>
  );

  const vehicleTitle = `${booking.vehicle.brandId.name} ${booking.vehicle.modelId.name} (${booking.vehicle.year})`;
  const alreadyApproved = booking.status === "completed";

  // No report record exists yet, or the lookup genuinely failed for a
  // reason other than "not found" (handled by the hook's retry logic).
  if (reportMetaError || !reportMeta) {
    return (
      <div>
        {backLink}
        <PageHeader title={booking.bookingId} subtitle={vehicleTitle} />
        <div className="mt-5 rounded-2xl border border-border bg-white px-5 py-16 text-center">
          <div className="mx-auto mb-[18px] flex h-[84px] w-[84px] items-center justify-center rounded-full bg-gray-100 text-muted-foreground">
            <FileClock className="h-9 w-9" strokeWidth={1.6} />
          </div>
          <div className="mb-1.5 font-heading text-lg font-bold text-foreground">No report yet</div>
          <p className="text-[13.5px] text-muted-foreground">
            This booking doesn&apos;t have an inspection report submitted yet.
          </p>
        </div>
      </div>
    );
  }

  if (reportMeta.status === "failed") {
    return (
      <div>
        {backLink}
        <PageHeader title={booking.bookingId} subtitle={vehicleTitle} />
        <div className="mt-5 rounded-2xl border border-[#FECACA] bg-white px-5 py-16 text-center">
          <div className="mx-auto mb-[18px] flex h-[84px] w-[84px] items-center justify-center rounded-full bg-[#FEE2E2] text-primary">
            <FileX className="h-9 w-9" strokeWidth={1.6} />
          </div>
          <div className="mb-1.5 font-heading text-lg font-bold text-foreground">Report generation failed</div>
          <p className="mx-auto max-w-md text-[13.5px] text-muted-foreground">
            {reportMeta.errorMessage || "An unexpected error occurred while generating the PDF."} Ask
            engineering to retry generation for inspection {reportMeta.inspection}.
          </p>
        </div>
      </div>
    );
  }

  if (reportMeta.status !== "generated" || viewLoading) {
    return (
      <div>
        {backLink}
        <PageHeader title={booking.bookingId} subtitle={vehicleTitle} />
        <div className="mt-5 rounded-2xl border border-border bg-white px-5 py-16 text-center">
          <div className="mx-auto mb-[18px] flex h-[84px] w-[84px] items-center justify-center rounded-full bg-gray-100 text-muted-foreground">
            <FileClock className="h-9 w-9 animate-pulse" strokeWidth={1.6} />
          </div>
          <div className="mb-1.5 font-heading text-lg font-bold text-foreground">
            {viewLoading ? "Loading report…" : "Report is still generating"}
          </div>
          {!viewLoading && <p className="text-[13.5px] text-muted-foreground">This usually takes a few seconds.</p>}
        </div>
      </div>
    );
  }

  if (viewError || !report) {
    return <ErrorState title="Couldn't load the report" />;
  }

  const topFindings = report.keyFindings.slice(0, 5);

  return (
    <div>
      {backLink}
      <PageHeader
        title={booking.bookingId}
        subtitle={`${vehicleTitle} · Report ${report.reportNumber}`}
        badge={<StatusBadge variant="booking" status={booking.status} />}
        actions={
          <>
            <Button
              variant="outline"
              className="h-10 rounded-[10px]"
              disabled={download.isPending}
              onClick={() => download.mutate()}
            >
              <Download className="h-4 w-4" /> Download PDF
            </Button>
            {!alreadyApproved && (
              <Button className="h-10 rounded-[10px]" onClick={() => setApproveOpen(true)}>
                Approve Report
              </Button>
            )}
          </>
        }
      />

      {alreadyApproved && (
        <div className="mt-5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-[13px] font-medium text-[#15803D]">
          This report has already been approved — the booking is marked completed.
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="mb-3.5 text-[15px] font-semibold text-foreground">Vehicle & Inspection</h3>
          <dl className="grid grid-cols-2 gap-3 text-[13px] sm:grid-cols-3">
            <Row label="Vehicle" value={report.vehicle.title} />
            <Row label="Registration" value={report.vehicle.registrationNumber || "—"} />
            <Row label="Fuel / Transmission" value={`${report.vehicle.fuelType} / ${report.vehicle.transmissionType}`} />
            <Row label="City" value={report.cityName || "—"} />
            <Row label="Inspection Date" value={formatDate(report.inspectionDate)} />
            <Row label="Inspector" value={report.inspectorName} />
          </dl>
        </div>
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-white p-5 shadow-sm">
          <div className="font-heading text-3xl font-bold" style={{ color: report.overallScore !== null ? scoreColor(report.overallScore) : "#9CA3AF" }}>
            {report.overallScore ?? "—"}
          </div>
          {report.rating ? (
            <StatusBadge variant="rating" status={report.rating} />
          ) : (
            <span className="text-[12px] text-muted-foreground">Not Scored</span>
          )}
          {report.verdict && <StatusBadge variant="verdict" status={report.verdict} className="mt-1" />}
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-border bg-white p-5 shadow-sm">
        <h3 className="mb-4 text-[15px] font-semibold text-foreground">Section-wise Breakdown</h3>
        <div className="space-y-3.5">
          {report.sectionScores.map((section) => (
            <div key={section.sectionId}>
              <div className="mb-1 flex justify-between text-[13px]">
                <span className="font-medium text-foreground">{section.sectionName}</span>
                <span className="font-semibold text-foreground">
                  {section.score === null ? "Not scored" : `${section.score}/100`}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${section.score ?? 0}%`,
                    background: section.score === null ? "#D1D5DB" : scoreColor(section.score),
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {topFindings.length > 0 && (
        <div className="mt-5 rounded-2xl border border-border bg-white p-5 shadow-sm">
          <h3 className="mb-3.5 text-[15px] font-semibold text-foreground">Key Findings</h3>
          <ul className="space-y-2.5">
            {topFindings.map((finding) => (
              <li key={`${finding.sectionId}/${finding.itemId}`} className="flex items-start gap-2.5 text-[13px] text-[#374151]">
                <StatusBadge
                  variant="rating"
                  status={finding.status === "critical" ? "critical" : finding.status === "damaged" ? "poor" : "fair"}
                  className="mt-0.5"
                />
                <span>
                  <strong className="font-medium">{finding.label}</strong>
                  {finding.note ? ` — ${finding.note}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 rounded-2xl border border-border bg-white p-5 shadow-sm">
        <h3 className="mb-1 text-[15px] font-semibold text-foreground">Detailed Inspection</h3>
        <Accordion type="multiple" defaultValue={[report.sections[0]?.id]}>
          {report.sections.map((section) => (
            <AccordionItem key={section.id} value={section.id}>
              <AccordionTrigger className="text-[14px] font-semibold text-foreground hover:no-underline">
                <span className="flex items-center gap-2.5">
                  {section.name}
                  <span className="text-xs font-medium text-muted-foreground">
                    {section.score === null ? "Not scored" : `${section.score}/100`}
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="space-y-2.5">
                  {section.items.map((item) => {
                    const displayStatus = item.status ? ITEM_DISPLAY_STATUS[item.status] : null;
                    const Icon = displayStatus ? ITEM_ICON[displayStatus] : null;
                    return (
                      <li key={item.id} className="flex items-start gap-2.5 text-[13px]">
                        {Icon && <Icon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: ITEM_COLOR[displayStatus!] }} />}
                        <span className={cn(displayStatus === "good" || !displayStatus ? "text-[#374151]" : "font-medium text-foreground")}>
                          {item.label}
                          {item.numberValue !== undefined && `: ${item.numberValue}`}
                          {item.textValue && `: ${item.textValue}`}
                          {item.note && <span className="text-muted-foreground"> — {item.note}</span>}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      <ConfirmDialog
        open={approveOpen}
        onOpenChange={setApproveOpen}
        title="Approve this report?"
        description={`This marks ${booking.bookingId} as completed and the customer will see the final report. This can't be undone.`}
        confirmLabel="Approve"
        onConfirm={handleApprove}
        isPending={updateStatus.isPending}
      />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground">{value}</dd>
    </div>
  );
}
