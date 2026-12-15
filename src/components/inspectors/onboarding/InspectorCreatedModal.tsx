import { useState } from "react";
import { Check, Copy, KeyRound } from "lucide-react";
import toast from "react-hot-toast";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { CreateInspectorResult } from "@/lib/api/adminInspectors.api";

export interface InspectorCreatedModalProps {
  open: boolean;
  result: CreateInspectorResult | null;
  onAddAnother: () => void;
  onBackToList: () => void;
}

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

/**
 * Success state for the onboarding flow. Shows the inspector's login
 * details once — the temporary password isn't stored anywhere readable, so
 * the admin must share it with the inspector now.
 */
export function InspectorCreatedModal({ open, result, onAddAnother, onBackToList }: InspectorCreatedModalProps) {
  const [copied, setCopied] = useState(false);
  if (!result) return null;
  const { user, temporaryPassword } = result;

  async function copyLoginDetails() {
    const text = `Check My Car Inspector login\nApp: https://inspector.checkmycar.co.in\nPhone: ${user.phone}\nEmail: ${user.email}\nTemporary password: ${temporaryPassword}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Login details copied");
    } catch {
      toast.error("Couldn't copy — please note the password down manually");
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent
        className="max-w-[440px] rounded-2xl text-center"
        hideCloseButton
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full bg-primary text-2xl font-bold text-white">
          {initials(user.fullName)}
        </div>

        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">Inspector created successfully!</h2>
          <p className="mt-1 text-[13.5px] text-muted-foreground">{user.fullName}</p>
        </div>

        <div className="flex flex-col gap-2 rounded-xl bg-background p-3.5 text-left text-[12.5px] text-foreground">
          <div className="flex items-center gap-2 font-semibold">
            <KeyRound className="h-4 w-4 text-primary" /> Inspector app login
          </div>
          <div>
            Phone: <span className="font-semibold">{user.phone}</span>
          </div>
          <div className="break-all">
            Email: <span className="font-semibold">{user.email}</span>
          </div>
          <div>
            Temporary password: <span className="font-mono text-[14px] font-bold">{temporaryPassword}</span>
          </div>
          <p className="text-[11.5px] text-muted-foreground">
            Share these with the inspector now — the password won&apos;t be shown again. They log in at
            inspector.checkmycar.co.in.
          </p>
          <Button type="button" variant="outline" onClick={() => void copyLoginDetails()} className="mt-1 h-9 gap-1.5 rounded-[9px] text-[12.5px]">
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy login details"}
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          <Button type="button" onClick={onBackToList} className="h-11 rounded-[10px] text-[13.5px]">
            Back to Inspector List
          </Button>
          <Button type="button" variant="outline" onClick={onAddAnother} className="h-11 rounded-[10px] text-[13.5px]">
            Add Another Inspector
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
