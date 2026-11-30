"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, X } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

async function uploadToCloudinary(file: File): Promise<string> {
  const sigRes = await fetch("/api/upload", { method: "POST" });
  const sigJson = (await sigRes.json()) as {
    success?: boolean;
    data?: { cloudName: string; apiKey: string; timestamp: number; signature: string; folder: string };
    error?: string;
  };

  if (!sigRes.ok || !sigJson.success || !sigJson.data) {
    throw new Error(sigJson.error ?? "Upload is not available right now.");
  }

  const { cloudName, apiKey, timestamp, signature, folder } = sigJson.data;
  const form = new FormData();
  form.append("file", file);
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("signature", signature);
  form.append("folder", folder);

  const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: form,
  });
  const uploadJson = (await uploadRes.json()) as { secure_url?: string; error?: { message?: string } };

  if (!uploadRes.ok || !uploadJson.secure_url) {
    throw new Error(uploadJson.error?.message ?? "Could not upload image.");
  }

  return uploadJson.secure_url;
}

type ImageUploadFieldProps = {
  label: string;
  hint?: string;
  value?: string;
  onChange: (url: string) => void;
  aspect?: "square" | "wide";
};

export function ImageUploadField({ label, hint, value, onChange, aspect = "square" }: ImageUploadFieldProps) {
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File | null) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      onChange(url);
      toast.success("Image uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="grid gap-2">
      <p className="text-sm font-semibold text-slate-800">{label}</p>
      {hint ? <p className="text-xs text-slate-500">{hint}</p> : null}
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border border-dashed border-slate-200 bg-slate-50/60",
          aspect === "wide" ? "aspect-[16/9]" : "aspect-square max-w-[200px]",
        )}
      >
        {value ? (
          <>
            <Image src={value} alt="" fill className="object-cover" />
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute top-2 right-2 rounded-lg bg-white/90 p-1.5 text-slate-600 shadow-sm transition hover:bg-white"
            >
              <X className="size-4" />
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="flex size-full flex-col items-center justify-center gap-2 text-slate-400 transition hover:bg-white/60 hover:text-[#1a6fd4]"
          >
            {uploading ? <Loader2 className="size-6 animate-spin" /> : <ImagePlus className="size-8" />}
            <span className="text-xs font-bold">{uploading ? "Uploading…" : "Upload image"}</span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0] ?? null)}
      />
      {!value ? (
        <Button type="button" variant="outline" size="sm" className="w-fit rounded-xl" onClick={() => inputRef.current?.click()}>
          Choose file
        </Button>
      ) : null}
    </div>
  );
}
