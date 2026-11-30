"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Loader2, MapPin, Save, Sparkles } from "lucide-react";
import { ImageUploadField } from "@/components/shared/ImageUploadField";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

type ClinicPublicData = {
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  coverImage?: string;
  gallery?: string[];
  landingPageSettings?: { mapEmbedUrl?: string; tagline?: string };
};

export function ClinicLandingPageEditor({ initial }: { initial: ClinicPublicData | null }) {
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    description: initial?.description ?? "",
    tagline: initial?.landingPageSettings?.tagline ?? "",
    logo: initial?.logo ?? "",
    coverImage: initial?.coverImage ?? "",
    gallery: initial?.gallery ?? [],
    mapEmbedUrl: initial?.landingPageSettings?.mapEmbedUrl ?? "",
  });

  useEffect(() => {
    if (initial) {
      setForm({
        description: initial.description ?? "",
        tagline: initial.landingPageSettings?.tagline ?? "",
        logo: initial.logo ?? "",
        coverImage: initial.coverImage ?? "",
        gallery: initial.gallery ?? [],
        mapEmbedUrl: initial.landingPageSettings?.mapEmbedUrl ?? "",
      });
    }
  }, [initial]);

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/clinic/public-page", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: form.description.trim(),
          tagline: form.tagline.trim(),
          logo: form.logo,
          coverImage: form.coverImage,
          gallery: form.gallery.filter(Boolean),
          mapEmbedUrl: form.mapEmbedUrl.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Could not save your public page.");
        return;
      }
      toast.success("Public page updated.");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function addGallerySlot() {
    setForm((f) => ({ ...f, gallery: [...f.gallery, ""] }));
  }

  return (
    <section className="grid gap-6 animate-[slideIn_0.3s_ease-out]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex rounded-full bg-[#00c9a7]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#00a893]">
            Public page
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">
            Your clinic online
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Upload your logo, showcase your work, and help patients find you on the map.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {initial?.slug ? (
            <ButtonLink
              href={`/clinic/${initial.slug}`}
              target="_blank"
              variant="outline"
              className="h-11 rounded-xl border-slate-200 text-xs font-bold"
            >
              <ExternalLink className="size-4" />
              Preview page
            </ButtonLink>
          ) : null}
          <Button
            onClick={save}
            disabled={saving}
            className="h-11 rounded-xl bg-[#00c9a7] px-5 text-xs font-bold text-[#1a2b5f] hover:bg-[#00b395]"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Save changes
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-3xl border-slate-100 shadow-sm">
          <CardContent className="grid gap-6 p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <Sparkles className="size-4 text-[#1a6fd4]" />
              Brand & story
            </div>
            <div className="grid gap-2">
              <Label htmlFor="tagline">Short tagline</Label>
              <Input
                id="tagline"
                value={form.tagline}
                onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
                placeholder="Caring for families since 2010"
                className="h-11 rounded-xl"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="desc">About your clinic</Label>
              <Textarea
                id="desc"
                rows={5}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="rounded-xl"
              />
            </div>
            <ImageUploadField
              label="Clinic logo"
              hint="Square logo works best — shown on your public page."
              value={form.logo}
              onChange={(logo) => setForm((f) => ({ ...f, logo }))}
            />
            <ImageUploadField
              label="Cover photo"
              hint="A welcoming photo of your clinic or team."
              value={form.coverImage}
              onChange={(coverImage) => setForm((f) => ({ ...f, coverImage }))}
              aspect="wide"
            />
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-slate-100 shadow-sm">
          <CardContent className="grid gap-6 p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <MapPin className="size-4 text-[#1a6fd4]" />
              Gallery & location
            </div>
            <div className="grid gap-2">
              <Label htmlFor="map">Google Maps embed link</Label>
              <Input
                id="map"
                value={form.mapEmbedUrl}
                onChange={(e) => setForm((f) => ({ ...f, mapEmbedUrl: e.target.value }))}
                placeholder="Paste your Google Maps embed URL"
                className="h-11 rounded-xl"
              />
              <p className="text-xs text-slate-500">
                Open Google Maps → Share → Embed a map → copy the iframe src URL.
              </p>
            </div>

            <div className="grid gap-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-800">Gallery images</p>
                <Button type="button" variant="outline" size="sm" onClick={addGallerySlot} className="rounded-xl text-xs font-bold">
                  Add image
                </Button>
              </div>
              {form.gallery.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-sm text-slate-400">
                  Add photos of your facility, team, or marketing materials.
                </p>
              ) : (
                form.gallery.map((url, i) => (
                  <ImageUploadField
                    key={`gallery-${i}`}
                    label={`Gallery photo ${i + 1}`}
                    value={url}
                    onChange={(next) =>
                      setForm((f) => ({
                        ...f,
                        gallery: f.gallery.map((g, idx) => (idx === i ? next : g)),
                      }))
                    }
                    aspect="wide"
                  />
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
