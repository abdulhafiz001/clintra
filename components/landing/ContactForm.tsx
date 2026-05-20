"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ContactForm() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    setPending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(fd.get("name") ?? ""),
          email: String(fd.get("email") ?? ""),
          message: String(fd.get("message") ?? ""),
        }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string; message?: string };
      if (!res.ok || !json.success) {
        setMessage({ type: "err", text: json.error ?? "Could not send. Try again or email us." });
        return;
      }
      setMessage({ type: "ok", text: json.message ?? "Sent." });
      form.reset();
    } catch {
      setMessage({ type: "err", text: "Network error. Please try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle className="font-display text-xl text-navy">Send a message</CardTitle>
        <CardDescription>We typically reply within one business day.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={onSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-navy">
              Full name
              <Input name="name" required autoComplete="name" placeholder="Your name" />
            </label>
            <label className="grid gap-2 text-sm font-medium text-navy">
              Email
              <Input name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-medium text-navy">
            Message
            <textarea
              name="message"
              required
              placeholder="How can we help?"
              rows={6}
              className="border-input bg-background focus-visible:ring-ring min-h-40 w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
            />
          </label>
          {message ? (
            <p className={`text-sm ${message.type === "ok" ? "text-teal" : "text-destructive"}`}>{message.text}</p>
          ) : null}
          <Button disabled={pending} type="submit">
            {pending ? "Sending…" : "Send message"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
