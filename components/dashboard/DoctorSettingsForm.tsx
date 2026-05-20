"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Prefs = {
  emailBooking?: boolean;
  emailCancellation?: boolean;
  emailReminder?: boolean;
  smsBooking?: boolean;
  smsReminder?: boolean;
};

type Persona = {
  tone?: string;
  practiceDescription?: string;
  faqs?: { question: string; answer: string }[];
};

export function DoctorSettingsForm({
  initialPrefs,
  initialPersona,
  embedSnippet,
}: {
  initialPrefs: Prefs;
  initialPersona: Persona;
  embedSnippet: string;
}) {
  const toast = useToast();
  const [prefs, setPrefs] = useState<Prefs>(initialPrefs);
  const [persona, setPersona] = useState<Persona>(initialPersona);
  const [saving, setSaving] = useState(false);
  const [faqQ, setFaqQ] = useState("");
  const [faqA, setFaqA] = useState("");

  async function save(partial: { notificationPreferences?: Prefs; aiPersona?: Persona }) {
    setSaving(true);
    try {
      const res = await fetch("/api/doctors/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(partial),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Save failed");
        return;
      }
      toast.success("Saved.");
    } catch {
      toast.error("Network error.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Tabs defaultValue="notifications" className="grid gap-6">
      <TabsList className="w-full justify-start overflow-x-auto">
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
        <TabsTrigger value="ai">AI assistant</TabsTrigger>
        <TabsTrigger value="embed">Embed</TabsTrigger>
      </TabsList>
      <TabsContent value="notifications">
        <Card>
          <CardHeader>
            <CardTitle>Notification preferences</CardTitle>
            <CardDescription>Control email and SMS for bookings and reminders.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {(
              [
                ["emailBooking", "Email when a patient books"],
                ["emailCancellation", "Email on cancellation"],
                ["emailReminder", "Email reminders before visits"],
                ["smsBooking", "SMS when a patient books"],
                ["smsReminder", "SMS reminders"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="flex items-center justify-between gap-4">
                <Label htmlFor={key}>{label}</Label>
                <Switch
                  id={key}
                  checked={Boolean(prefs[key])}
                  onCheckedChange={(v) => setPrefs((p) => ({ ...p, [key]: v }))}
                />
              </div>
            ))}
            <Button disabled={saving} onClick={() => save({ notificationPreferences: prefs })}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : "Save notifications"}
            </Button>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="ai">
        <Card>
          <CardHeader>
            <CardTitle>AI persona</CardTitle>
            <CardDescription>Used by the embeddable assistant and OpenRouter.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label>Tone</Label>
              <Select
                value={persona.tone ?? "professional"}
                onValueChange={(tone) => setPersona((p) => ({ ...p, tone: tone ?? undefined }))}
              >
                <SelectTrigger className="w-full max-w-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="friendly">Friendly</SelectItem>
                  <SelectItem value="casual">Casual</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="practice-desc">Practice description</Label>
              <Textarea
                id="practice-desc"
                rows={4}
                value={persona.practiceDescription ?? ""}
                onChange={(e) => setPersona((p) => ({ ...p, practiceDescription: e.target.value }))}
              />
            </div>
            <div className="grid gap-2 rounded-lg border p-3">
              <Label>Add FAQ</Label>
              <Textarea placeholder="Question" rows={2} value={faqQ} onChange={(e) => setFaqQ(e.target.value)} />
              <Textarea placeholder="Answer" rows={2} value={faqA} onChange={(e) => setFaqA(e.target.value)} />
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (!faqQ.trim() || !faqA.trim()) return;
                  setPersona((p) => ({
                    ...p,
                    faqs: [...(p.faqs ?? []), { question: faqQ.trim(), answer: faqA.trim() }],
                  }));
                  setFaqQ("");
                  setFaqA("");
                }}
              >
                Add FAQ pair
              </Button>
              <ul className="text-muted-foreground mt-2 space-y-1 text-sm">
                {(persona.faqs ?? []).map((f, i) => (
                  <li key={i}>
                    <strong className="text-foreground">{f.question}</strong> — {f.answer}
                  </li>
                ))}
              </ul>
            </div>
            <Button disabled={saving} onClick={() => save({ aiPersona: persona })}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : "Save AI settings"}
            </Button>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="embed">
        <Card>
          <CardHeader>
            <CardTitle>Embed chat widget</CardTitle>
            <CardDescription>Paste this iframe on any website.</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted overflow-x-auto rounded-lg p-4 text-xs">{embedSnippet}</pre>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
