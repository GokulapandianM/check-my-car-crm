import type { ReactNode } from "react";
import { X } from "lucide-react";
import { OnboardingStepIndicator, type OnboardingStepDef } from "./OnboardingStepIndicator";

export interface OnboardingLayoutProps {
  title?: string;
  subtitle?: string;
  currentStep: number;
  totalSteps: number;
  furthestStep: number;
  steps: OnboardingStepDef[];
  onStepClick: (step: number) => void;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
}

/**
 * Page shell replacing source's centered modal (Phase A's reconciliation
 * — the task targets a dedicated route, not an overlay). Carries over the
 * modal's own visual content as page sections: header+close, progress
 * bar, rail+form body, sticky footer — rather than dialog chrome.
 */
export function OnboardingLayout({
  title = "Add New Inspector",
  subtitle = "Onboard a new certified inspector to your team.",
  currentStep,
  totalSteps,
  furthestStep,
  steps,
  onStepClick,
  onClose,
  children,
  footer,
}: OnboardingLayoutProps) {
  return (
    <div className="flex flex-col gap-4 pb-24">
      <div className="flex items-start justify-between gap-4 rounded-2xl border border-border bg-white p-5">
        <div>
          <h1 className="font-heading text-xl font-bold text-foreground">{title}</h1>
          <p className="mt-1 text-[13.5px] text-muted-foreground">{subtitle}</p>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] text-muted-foreground transition-colors hover:bg-background"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="h-1 overflow-hidden rounded-full bg-background">
        <div
          className="h-full bg-primary transition-all duration-300 ease-out"
          style={{ width: `${(currentStep / totalSteps) * 100}%` }}
        />
      </div>

      <div className="flex overflow-hidden rounded-2xl border border-border bg-white">
        <OnboardingStepIndicator
          steps={steps}
          currentStep={currentStep}
          furthestStep={furthestStep}
          onStepClick={onStepClick}
        />
        <div className="min-w-0 flex-1 animate-in fade-in-0 p-6 duration-200 md:p-8">{children}</div>
      </div>

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white p-4 shadow-[0_-4px_16px_rgba(17,24,39,0.06)]">
        {footer}
      </div>
    </div>
  );
}
