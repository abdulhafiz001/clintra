"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

export function EmbedChatClient({ slug }: { slug: string }) {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doctorSlug: slug, message: text }),
      });
      const json = (await res.json()) as { data?: { reply?: string }; error?: string };
      const reply = json.data?.reply ?? json.error ?? "Sorry, something went wrong.";
      setMessages((m) => [...m, { role: "assistant", text: reply }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", text: "Network error. Try again later." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-background flex min-h-screen flex-col p-3">
      <Card className="flex flex-1 flex-col overflow-hidden">
        <CardHeader className="border-b py-3">
          <CardTitle className="text-base">Book with this practice</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-2 p-3">
          <ScrollArea className="h-72 rounded-md border p-2">
            <div className="space-y-2 text-sm">
              {messages.length === 0 ? (
                <p className="text-muted-foreground">Ask about services, location, or how booking works.</p>
              ) : (
                messages.map((msg, i) => (
                  <div key={i} className={msg.role === "user" ? "text-right" : "text-left"}>
                    <span
                      className={`inline-block max-w-[95%] rounded-lg px-3 py-2 ${
                        msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
                      }`}
                    >
                      {msg.text}
                    </span>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a message…" />
            <Button type="submit" disabled={loading || !input.trim()}>
              {loading ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            </Button>
          </form>
          <p className="text-muted-foreground text-[11px]">Powered by Clintra · Use the main site to complete a booking.</p>
        </CardContent>
      </Card>
    </div>
  );
}
