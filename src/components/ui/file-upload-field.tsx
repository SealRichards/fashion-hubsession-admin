"use client";

import React, { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";

type FileUploadFieldProps = {
  id?: string;
  accept?: string;
  multiple?: boolean;
  previewUrl?: string | null;
  fileName?: string | null;
  placeholder?: string;
  helperText?: string;
  onFilesSelected: (files: File[]) => void;
  className?: string;
};

export function FileUploadField({
  id,
  accept = "image/*",
  multiple = false,
  previewUrl,
  fileName,
  placeholder = "Click to upload or drag & drop",
  helperText = "PNG, JPG or WEBP",
  onFilesSelected,
  className,
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    onFilesSelected(Array.from(fileList));
  };

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed px-4 py-3 transition",
        dragging
          ? "border-brand-gold bg-brand-gold/10"
          : "border-brand-black/20 bg-white/95 hover:border-brand-gold",
        className,
      )}
    >
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {previewUrl ? (
        <img
          src={previewUrl}
          alt="Selected preview"
          className="h-10 w-10 shrink-0 rounded-xl object-cover border border-brand-black/10"
        />
      ) : (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F2EC] text-brand-black">
          <UploadCloud className="h-4 w-4" />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-brand-black">
          {fileName || placeholder}
        </p>
        <p className="text-[11px] text-brand-taupe">{helperText}</p>
      </div>

      <span className="shrink-0 rounded-full bg-brand-black px-3 py-1 text-[11px] font-medium text-white">
        Browse
      </span>
    </div>
  );
}
