// Matches check-my-car-api's ReportViewData / Report document exactly
// (src/modules/reports/reports.service.ts) — same shape the customer app
// consumes, raw values rather than display strings.
export type InspectionItemStatus =
  | "normal"
  | "warning"
  | "critical"
  | "repainted"
  | "replaced"
  | "damaged"
  | "not_checked";

export type InspectionItemType = "status_select" | "number_input" | "composite" | "text_area" | "photo";

export type InspectionRating = "excellent" | "good" | "fair" | "poor" | "critical";

export type InspectionVerdict = "recommended" | "recommended_with_conditions" | "not_recommended";

export type ReportStatus = "draft" | "generating" | "generated" | "failed" | "sent";

export interface AdminReportMeta {
  _id: string;
  inspection: string;
  booking: string;
  reportNumber: string;
  shareToken: string;
  status: ReportStatus;
  reportKey?: string;
  generatedAt?: string;
  errorMessage?: string;
}

export interface ReportSectionScore {
  sectionId: string;
  sectionName: string;
  score: number | null;
  weight: number;
}

export interface ReportKeyFinding {
  sectionId: string;
  itemId: string;
  label: string;
  status: InspectionItemStatus;
  note?: string;
}

export interface ReportItemView {
  id: string;
  label: string;
  guidance?: string;
  type: InspectionItemType;
  status?: InspectionItemStatus;
  numberValue?: number;
  textValue?: string;
  subItemRows: Array<{ label: string; value: string }>;
  note?: string;
  photoUrls: string[];
}

export interface ReportSectionView {
  id: string;
  name: string;
  score: number | null;
  items: ReportItemView[];
}

export interface ReportViewData {
  reportNumber: string;
  shareToken: string;
  generatedAt: string | null;
  inspectionDate: string | null;
  inspectorName: string;
  templateName: string;
  vehicle: {
    title: string;
    registrationNumber: string;
    fuelType: string;
    transmissionType: string;
  };
  cityName: string;
  overallScore: number | null;
  rating: InspectionRating | null;
  verdict: InspectionVerdict | null;
  sectionScores: ReportSectionScore[];
  keyFindings: ReportKeyFinding[];
  sections: ReportSectionView[];
}
