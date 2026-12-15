"use client";

import { useRef, useState } from "react";
import { Eye, FileText, Loader2, UploadCloud } from "lucide-react";
import toast from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { openUploadedDocument, useUploadDocument } from "@/lib/hooks/useUploadDocument";
import type { UploadedDocument } from "@/types/onboarding";

const DEFAULT_ACCEPT = "image/jpeg,image/png,image/webp,application/pdf";

export interface DocumentUploadCardProps {
  label: string;
  description?: string;
  required: boolean;
  file: UploadedDocument | null;
  onChange: (file: UploadedDocument | null) => void;
  accept?: string;
  maxSizeMb?: number;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Single document dropzone. The picked file is uploaded to the backend
 * straight away; once stored, it shows a thumbnail (images) or a PDF icon,
 * with View / Replace / Remove.
 */
export function DocumentUploadCard({
  label,
  description,
  required,
  file,
  onChange,
  accept = DEFAULT_ACCEPT,
  maxSizeMb = 10,
}: DocumentUploadCardProps) {
  const [dragActive, setDragActive] = useState(false);
  const [thumbnailFailed, setThumbnailFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useUploadDocument();

  async function handleFile(candidate: File | undefined) {
    if (!candidate) return;
    if (!accept.split(",").includes(candidate.type)) {
      toast.error(`${label}: please upload ${accept.includes("image") ? "a JPG, PNG or PDF" : "a PDF"} file`);
      return;
    }
    if (candidate.size > maxSizeMb * 1024 * 1024) {
      toast.error(`${label} must be under ${maxSizeMb}MB`);
      return;
    }
    const uploaded = await upload.mutateAsync(candidate).catch(() => null);
    if (uploaded) {
      setThumbnailFailed(false);
      onChange(uploaded);
    }
  }

  const isImage = file?.contentType.startsWith("image/") ?? false;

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

      {upload.isPending ? (
        <div className="mt-3 flex items-center justify-center gap-2 rounded-[9px] border-[1.5px] border-dashed border-primary/40 py-3 text-[12px] font-semibold text-primary">
          <Loader2 className="h-4 w-4 animate-spin" /> Uploading…
        </div>
      ) : file ? (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-[10px] border border-[#DCFCE7] bg-[#F0FDF4] p-2.5">
          <button
            type="button"
            onClick={() => void openUploadedDocument(file)}
            aria-label={`View ${label}`}
            className="shrink-0"
          >
            {isImage && !thumbnailFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={file.url}
                alt={label}
                onError={() => setThumbnailFailed(true)}
                className="h-12 w-12 rounded-md object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 flex-col items-center justify-center rounded-md bg-white text-primary">
                <FileText className="h-5 w-5" />
                <span className="text-[9px] font-bold">{isImage ? "IMG" : "PDF"}</span>
              </div>
            )}
          </button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[12px] font-medium text-foreground">{file.fileName}</div>
            <div className="text-[11px] text-success">{formatSize(file.sizeBytes)} · Uploaded</div>
          </div>
          <div className="flex shrink-0 gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 gap-1 rounded-lg text-[11px]"
              onClick={() => void openUploadedDocument(file)}
            >
              <Eye className="h-3 w-3" /> View
            </Button>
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
            void handleFile(e.dataTransfer.files[0]);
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
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          // Reset so picking the same file again (after Remove) still fires.
          e.target.value = "";
        }}
      />
    </div>
  );
}
