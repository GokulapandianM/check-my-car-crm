import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export interface FormActionsProps {
  onBack?: () => void;
  backLabel?: string;
  showBack?: boolean;
  onContinue: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  isSubmitting?: boolean;
  className?: string;
}

/**
 * Generic Back/Continue button pair for any multi-step form — the
 * draft-save button that sits alongside it in Inspector Onboarding is
 * page-specific (its logic doesn't belong in a shared primitive), so it's
 * composed separately by whatever renders this.
 */
export function FormActions({
  onBack,
  backLabel = "← Back",
  showBack = true,
  onContinue,
  continueLabel = "Continue →",
  continueDisabled = false,
  isSubmitting = false,
  className,
}: FormActionsProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      {showBack && (
        <Button type="button" variant="ghost" onClick={onBack} className="h-[46px] rounded-[11px] px-5 text-[14px] font-semibold">
          {backLabel}
        </Button>
      )}
      <Button
        type="button"
        onClick={onContinue}
        disabled={continueDisabled || isSubmitting}
        className="h-[46px] rounded-[11px] px-6 text-[14.5px] font-bold shadow-[0_4px_14px_rgba(232,51,58,0.28)]"
      >
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {continueLabel}
      </Button>
    </div>
  );
}
