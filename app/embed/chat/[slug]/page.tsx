import { EmbedChatClient } from "@/components/embed/EmbedChatClient";

export default async function EmbedChatPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <EmbedChatClient slug={slug} />;
}
