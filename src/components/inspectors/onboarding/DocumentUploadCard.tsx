"use client";

import { useEffect, useRef, useState } from "react";
import { FileText, UploadCloud } from "lucide-react";
import toast from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export interface DocumentUploadCardProps {
  label: string;
  description?: string;
  required: boolean;
  file: File | null;
  onChange: (file: File | null) => void;
  accept?: string;
  maxSizeMb?: number;
  // Only meaningful for image uploads (e.g. Recent Photograph's 500×500px
  // floor) — skipped entirely for non-image accept types.
  minDimension?: number;
  // Purely a display hook — this component doesn't run any upload timer
  // itself; whatever composes it (a later phase's mock-upload flow)
  // supplies the number if it wants a progress bar shown.
  uploadProgress?: number;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function validateMinDimension(file: File, minDimension: number): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img.naturalWidth >= minDimension && img.naturalHeight >= minDimension);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(false);
    };
    img.src = url;
  });
}

/**
 * Single document dropzone — empty (dashed, "drag or browse") vs.
 * uploaded (filename/size, thumbnail if it's an image, Replace/Remove).
 * Reusable beyond onboarding (vehicle docs, report attachments), so it
 * takes no onboarding-specific props — just a file + a change handler.
 */
export function DocumentUploadCard({
  label,
  description,
  required,
  file,
  onChange,
  accept = "image/jpeg,image/png,application/pdf",
  maxSizeMb = 5,
  minDimension,
  uploadProgress,
}: DocumentUploadCardProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function handleFile(candidate: File | undefined) {
    if (!candidate) return;
    const acceptedTypes = accept.split(",");
    if (!acceptedTypes.includes(candidate.type)) {
      toast.error(`${label}: unsupported file type`);
      return;
    }
    if (candidate.size > maxSizeMb * 1024 * 1024) {
      toast.error(`${label} must be under ${maxSizeMb}MB`);
      return;
    }
    if (minDimension && candidate.type.startsWith("image/")) {
      const dimensionsOk = await validateMinDimension(candidate, minDimension);
      if (!dimensionsOk) {
        toast.error(`${label} must be at least ${minDimension}×${minDimension}px`);
        return;
      }
    }
    onChange(candidate);
  }

  return (
    <div className="rounded-xl border border-border bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <span className="text-[13.5px] font-semibold text-foreground">{label}</span>
        </div>
        <Badge variant={required ? "secondary" : "outline"} className="shrink-0 text-[10px]">
          {required ? "Required" : "Optional"}
        </Badge>
      </div>
      {description && <p className="mt-1 text-[11.5px] text-muted-foreground">{description}</p>}

      {file ? (
        <div className="mt-3 flex items-center gap-3 rounded-[10px] border border-[#DCFCE7] bg-[#F0FDF4] p-2.5">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt={label} className="h-10 w-10 shrink-0 rounded-md object-cover" />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white text-muted-foreground">
              <FileText className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-[12px] font-medium text-foreground">{file.name}</div>
            <div className="text-[11px] text-muted-foreground">{formatSize(file.size)} · Just now</div>
            {uploadProgress != null && uploadProgress < 100 && (
              <div className="mt-1 h-1 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full bg-primary transition-all" style={{ width: `${uploadProgress}%` }} />
              </div>
            )}
          </div>
          <div className="flex shrink-0 gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 rounded-lg text-[11px]"
              onClick={() => inputRef.current?.click()}
            >
              Replace
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 rounded-lg text-[11px] text-primary"
              onClick={() => onChange(null)}
            >
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFile(e.dataTransfer.files[0]);
          }}
          className={cn(
            "mt-3 flex w-full items-center justify-center gap-2 rounded-[9px] border-[1.5px] border-dashed py-3 text-[12px] font-semibold transition-colors",
            dragActive ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground hover:border-primary/60"
          )}
        >
          <UploadCloud className="h-4 w-4" /> Drag file here or click to upload
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
    </div>
  );
}
