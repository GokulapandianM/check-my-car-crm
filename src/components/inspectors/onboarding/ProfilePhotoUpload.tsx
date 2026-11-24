"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, X } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export interface ProfilePhotoUploadProps {
  photo: File | null;
  onChange: (file: File | null) => void;
  size?: number;
}

const ACCEPTED_TYPES = ["image/jpeg", "image/png"];
const MAX_SIZE_MB = 5;
const MIN_DIMENSION = 500;

function validateDimensions(file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img.naturalWidth >= MIN_DIMENSION && img.naturalHeight >= MIN_DIMENSION);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(false);
    };
    img.src = url;
  });
}

/** Circular profile-photo dropzone — drag & drop, 500×500px minimum, 5MB max, JPG/PNG only. */
export function ProfilePhotoUpload({ photo, onChange, size = 96 }: ProfilePhotoUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!photo) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error("Photo must be a JPG or PNG file");
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      toast.error(`Photo must be under ${MAX_SIZE_MB}MB`);
      return;
    }
    const dimensionsOk = await validateDimensions(file);
    if (!dimensionsOk) {
      toast.error(`Photo must be at least ${MIN_DIMENSION}×${MIN_DIMENSION}px`);
      return;
    }
    onChange(file);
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
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previewUrl} alt="Profile preview" className="h-full w-full object-cover" />
        ) : (
          <Camera className="h-6 w-6" />
        )}
        {photo && (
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
        <Button type="button" variant="outline" onClick={() => inputRef.current?.click()} className="h-[38px] rounded-[9px] text-[13px]">
          Upload Photo
        </Button>
        <p className="mt-1.5 text-[11.5px] text-muted-foreground">JPG/PNG, min 500×500px, max {MAX_SIZE_MB}MB</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
    </div>
  );
}
