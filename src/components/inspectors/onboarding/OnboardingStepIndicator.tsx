import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface OnboardingStepDef {
  n: number;
  label: string;
}

export interface OnboardingStepIndicatorProps {
  steps: OnboardingStepDef[];
  currentStep: number;
  // Steps beyond this haven't been reached/validated yet — clicking them
  // is a no-op. Source lets you jump to any step with no guard at all;
  // this is the Phase A reconciliation for "never allow proceeding with
  // invalid data."
  furthestStep: number;
  onStepClick: (step: number) => void;
}

/** Vertical step rail — desktop/tablet only (mobile relies on OnboardingLayout's progress bar, per source's own `railStyle: isMobile ? 'display:none' : ...`). */
export function OnboardingStepIndicator({ steps, currentStep, furthestStep, onStepClick }: OnboardingStepIndicatorProps) {
  return (
    <div className="hidden w-[250px] shrink-0 flex-col gap-1 border-r border-border bg-white p-5 md:flex">
      {steps.map((step) => {
        const done = step.n < currentStep;
        const active = step.n === currentStep;
        const reachable = step.n <= furthestStep;

        return (
          <button
            key={step.n}
            type="button"
            disabled={!reachable}
            onClick={() => onStepClick(step.n)}
            className={cn(
              "flex items-center gap-3 rounded-[10px] p-2.5 text-left transition-colors",
              active && "bg-primary/[0.09]",
              reachable && !active && "hover:bg-gray-50",
              !reachable && "cursor-not-allowed opacity-60"
            )}
          >
            <span
              className={cn(
                "flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border-2 text-[13px] font-bold",
                active && "border-primary bg-primary text-white",
                done && "border-success bg-success text-white",
                !active && !done && "border-border bg-white text-muted-foreground"
              )}
            >
              {done ? <Check className="h-4 w-4" /> : step.n}
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-muted-foreground">Step {step.n}</div>
              <div className={cn("text-[13.5px] font-semibold", active ? "text-primary" : "text-foreground")}>
                {step.label}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
