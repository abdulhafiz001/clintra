"use client";

import { ExternalLink, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type LandingSettings = {
  headline?: string;
  subheading?: string;
  metaDescription?: string;
};

export function DoctorLandingPageEditor({
  initial,
  publicProfileUrl,
}: {
  initial: LandingSettings;
  publicProfileUrl: string;
}) {
  const toast = useToast();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [headline, setHeadline] = useState(initial.headline ?? "");
  const [subheading, setSubheading] = useState(initial.subheading ?? "");
  const [metaDescription, setMetaDescription] = useState(initial.metaDescription ?? "");

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/doctors/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          landingPageSettings: {
            headline: headline.trim(),
            subheading: subheading.trim(),
            metaDescription: metaDescription.trim(),
          },
        }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error ?? "Could not save.");
        return;
      }
      toast.success("Landing page copy saved.");
      router.refresh();
    } catch {
      toast.error("Network error.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="border-border shadow-card">
      <CardHeader>
        <CardTitle className="font-display text-xl">Public profile copy</CardTitle>
        <CardDescription>
          This text appears on your public booking page. Leave fields blank to fall back to your bio where noted below.
        </CardDescription>
        <ButtonLink href={publicProfileUrl} target="_blank" rel="noreferrer" variant="outline" size="sm" className="mt-2 w-fit gap-2">
          Open public page
          <ExternalLink className="size-3.5" />
        </ButtonLink>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="lp-headline">Hero headline (optional)</Label>
          <Input
            id="lp-headline"
            placeholder="e.g. Family physician focused on preventive care"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="lp-sub">Intro paragraph (optional)</Label>
          <Textarea
            id="lp-sub"
            rows={5}
            placeholder="Shown under your name. If empty, your account bio is used."
            value={subheading}
            onChange={(e) => setSubheading(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="lp-meta">Meta description (optional, SEO)</Label>
          <Textarea
            id="lp-meta"
            rows={2}
            placeholder="Short summary for search results"
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
          />
        </div>
        <Button type="button" disabled={saving} onClick={save}>
          {saving ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving…
            </>
          ) : (
            "Save landing page"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
