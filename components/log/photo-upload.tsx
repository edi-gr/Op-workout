"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type PhotoUploadProps = {
  onPhotoChange: (base64: string | null) => void;
};

export function PhotoUpload({ onPhotoChange }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPreview(result);
      const base64 = result.split(",")[1];
      onPhotoChange(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = () => {
    setPreview(null);
    onPhotoChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        Post-Workout Photo
      </span>
      {preview ? (
        <div className="relative rounded-2xl overflow-hidden">
          <img
            src={preview}
            alt="Workout photo"
            className="h-44 w-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="absolute bottom-3 right-3 h-8 text-xs rounded-xl"
            onClick={handleRemove}
          >
            Remove
          </Button>
        </div>
      ) : (
        <button
          type="button"
          className="h-20 rounded-2xl border-2 border-dashed border-border/50 bg-secondary/30 flex items-center justify-center gap-2 text-muted-foreground hover:bg-secondary/50 transition-colors"
          onClick={() => inputRef.current?.click()}
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="M21 15l-5-5L5 21" />
          </svg>
          <span className="text-sm font-medium">Add Photo</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
