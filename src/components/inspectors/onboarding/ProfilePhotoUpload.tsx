"use client";

import { useRef, useState } from "react";
import { Camera, Loader2, X } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { useUploadDocument } from "@/lib/hooks/useUploadDocument";
import type { UploadedDocument } from "@/types/onboarding";

export interface ProfilePhotoUploadProps {
  photo: UploadedDocument | null;
  onChange: (file: UploadedDocument | null) => void;
  size?: number;
}

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_MB = 5;

/** Circular profile-photo dropzone — uploads on pick, JPG/PNG/WebP up to 5MB. */
export function ProfilePhotoUpload({ photo, onChange, size = 96 }: ProfilePhotoUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useUploadDocument();

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error("Photo must be a JPG, PNG or WebP image");
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      toast.error(`Photo must be under ${MAX_SIZE_MB}MB`);
      return;
    }
    const uploaded = await upload.mutateAsync(file).catch(() => null);
    if (uploaded) {
      setPreviewFailed(false);
      onChange(uploaded);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-[18px]">
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload profile photo"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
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
          "relative flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed text-muted-foreground transition-colors",
          dragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary"
        )}
        style={{ width: size, height: size }}
      >
        {upload.isPending ? (
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        ) : photo && !previewFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo.url}
            alt="Profile preview"
            onError={() => setPreviewFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : photo ? (
          <span className="px-2 text-center text-[11px] font-semibold text-success">Photo uploaded</span>
        ) : (
          <Camera className="h-6 w-6" />
        )}
        {photo && !upload.isPending && (
          <button
            type="button"
            aria-label="Remove photo"
            onClick={(e) => {
              e.stopPropagation();
              onChange(null);
            }}
            className="absolute right-0 top-0 flex h-6 w-6 items-center justify-center rounded-full bg-charcoal text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      <div>
        <Button
          type="button"
          variant="outline"
          disabled={upload.isPending}
          onClick={() => inputRef.current?.click()}
          className="h-[38px] rounded-[9px] text-[13px]"
        >
          {upload.isPending ? "Uploading…" : photo ? "Change Photo" : "Upload Photo"}
        </Button>
        <p className="mt-1.5 text-[11.5px] text-muted-foreground">JPG, PNG or WebP, max {MAX_SIZE_MB}MB</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        className="hidden"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
