import { Mail, MessageSquareText } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Inspector } from "@/types/inspector";

export interface InspectorCreatedModalProps {
  open: boolean;
  inspector: Inspector | null;
  onViewProfile: () => void;
  onAddAnother: () => void;
  onBackToList: () => void;
}

/**
 * Terminal success state for the whole onboarding flow — a real modal
 * (not just a toast, per Phase A's reconciliation) since creating an
 * inspector is a significant, first-impression moment. DialogContent's
 * own zoom-in-95 open animation already gives this the "celebratory
 * scale" feel Step 14 asks for, for free.
 */
export function InspectorCreatedModal({
  open,
  inspector,
  onViewProfile,
  onAddAnother,
  onBackToList,
}: InspectorCreatedModalProps) {
  if (!inspector) return null;

  return (
    <Dialog open={open}>
      <DialogContent
        className="max-w-[440px] rounded-2xl text-center"
        hideCloseButton
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <div
          className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full text-2xl font-bold text-white"
          style={{ background: inspector.avatarColor }}
        >
          {inspector.initials}
        </div>

        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">
            Inspector {inspector.id} created successfully!
          </h2>
          <p className="mt-1 text-[13.5px] text-muted-foreground">{inspector.name}</p>
        </div>

        <div className="flex flex-col gap-2.5 rounded-xl bg-background p-3.5 text-left">
          <div className="flex items-start gap-2.5 text-[12.5px] text-foreground">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            Welcome email + credentials sent to <span className="font-semibold">{inspector.email}</span>
          </div>
          <div className="flex items-start gap-2.5 text-[12.5px] text-foreground">
            <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            Setup completion SMS sent to <span className="font-semibold">{inspector.phone}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Button type="button" onClick={onViewProfile} className="h-11 rounded-[10px] text-[13.5px]">
            View Inspector Profile
          </Button>
          <Button type="button" variant="outline" onClick={onAddAnother} className="h-11 rounded-[10px] text-[13.5px]">
            Add Another Inspector
          </Button>
          <Button type="button" variant="ghost" onClick={onBackToList} className="h-11 rounded-[10px] text-[13.5px] text-muted-foreground">
            Back to Inspector List
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
