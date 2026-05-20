import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
import { serverError, validationError } from "@/lib/api/responses";
import { connectToDatabase } from "@/lib/db/connect";
import { z } from "zod";
import { Doctor } from "@/models/Doctor";

const chatSchema = z.object({
  doctorSlug: z.string().min(2),
  message: z.string().min(1).max(2000),
});

export async function POST(request: Request) {
  try {
    const limited = rateLimit(request, "ai-chat", 20, 60_000);
    if (limited) return limited;

    const payload: unknown = await request.json();
    const parsed = chatSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);

    await connectToDatabase();
    const doctor = await Doctor.findOne({ slug: parsed.data.doctorSlug }).select("firstName lastName aiPersona specialty").lean();

    if (!doctor) {
      return validationError("Assistant not found for this practice.");
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        success: true,
        data: {
          reply: `Thanks for your message. ${doctor.firstName} ${doctor.lastName} will confirm availability soon. For faster booking, use the book button on this page.`,
        },
      });
    }

    const persona = doctor.aiPersona as { tone?: string; practiceDescription?: string; faqs?: { question: string; answer: string }[] } | undefined;
    const tone = persona?.tone ?? "professional";
    const faqText =
      persona?.faqs?.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join("\n") ?? "";

    const system = `You are Clintra's scheduling assistant for Dr. ${doctor.firstName} ${doctor.lastName} (${doctor.specialty}). Tone: ${tone}. 
${persona?.practiceDescription ? `Practice: ${persona.practiceDescription}\n` : ""}
${faqText ? `FAQs:\n${faqText}\n` : ""}
You cannot actually book or see live calendars. Offer to help with general questions and direct users to use the booking form on the site for a specific date and time. Keep replies under 120 words.`;

    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
        "X-Title": "Clintra",
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL ?? "openai/gpt-4o-mini",
        messages: [
          { role: "system", content: system },
          { role: "user", content: parsed.data.message },
        ],
        max_tokens: 400,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { success: false, error: "Assistant unavailable.", detail: errText.slice(0, 200) },
        { status: 502 },
      );
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const reply = data.choices?.[0]?.message?.content?.trim() ?? "Thanks for your message. Please use the booking form to choose a time.";

    return NextResponse.json({ success: true, data: { reply } });
  } catch (error) {
    return serverError(error, "Chat failed.");
  }
}
