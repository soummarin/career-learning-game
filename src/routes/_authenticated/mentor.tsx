import { useTranslation } from "react-i18next";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { AppShell } from "@/components/game/AppShell";
import { PageHeader } from "@/components/game/PageHeader";
import { getChatHistory, summarizeMentorSession } from "@/lib/mentor.functions";
import { supabase } from "@/integrations/supabase/client";
import { Sparkles, SendHorizontal, Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/mentor")({
  head: () => ({
    meta: [
      { title: "Mentor IA — CareerQuest AI" },
      {
        name: "description",
        content: "Demande conseil à l’Oracle pour ton apprentissage et ta carrière.",
      },
      { property: "og:title", content: "Mentor IA — CareerQuest AI" },
      {
        property: "og:description",
        content: "Demande conseil à l’Oracle pour ton apprentissage et ta carrière.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MentorPage,
});

function MentorPage() {
  const { t } = useTranslation();
  const historyFn = useServerFn(getChatHistory);
  // Read once per visit: useChat owns the conversation afterwards.
  const { data, isError } = useQuery({
    queryKey: ["chat-history"],
    queryFn: () => historyFn(),
    gcTime: 0,
    staleTime: Infinity,
  });

  if (!data) {
    return (
      <AppShell>
        <div className="grid place-items-center min-h-[60vh] text-gold/60">
          {isError ? (
            <p role="alert" className="text-sm text-rose-400">
              {t("mentor.error")}
            </p>
          ) : (
            <Loader2 className="size-6 animate-spin" />
          )}
        </div>
      </AppShell>
    );
  }

  return <ChatSurface history={data} />;
}

// The token is read for each message, so long conversations survive its hourly refresh.
const transport = new DefaultChatTransport({
  api: "/api/chat",
  headers: async (): Promise<Record<string, string>> => {
    const { data } = await supabase.auth.getSession();
    return { Authorization: `Bearer ${data.session?.access_token ?? ""}` };
  },
});

function ChatSurface({ history }: { history: { id: string; role: string; content: string }[] }) {
  const { t } = useTranslation();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const qc = useQueryClient();
  const summarizeFn = useServerFn(summarizeMentorSession);
  const { messages, sendMessage, status, error } = useChat({
    transport,
    messages: history.map((m) => ({
      id: m.id,
      role: m.role as "user" | "assistant",
      parts: [{ type: "text" as const, text: m.content }],
    })),
    onFinish: ({ isError, isAbort }) => {
      if (isError || isAbort) return;
      // Background upkeep: a failed summary is retried after the next reply.
      summarizeFn()
        .then((res) => {
          if (res.updated) qc.invalidateQueries({ queryKey: ["mentor-memory"] });
        })
        .catch((e) => console.error("[mentor] memory not updated", e));
    },
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const busy = status === "submitted" || status === "streaming";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    await sendMessage({ text });
  }

  return (
    <AppShell>
      <div className="px-4 py-6 sm:px-8 sm:py-8 space-y-6 max-w-3xl mx-auto">
        <PageHeader
          eyebrow={t("mentor.eyebrow")}
          title={t("mentor.title")}
          description={t("mentor.subtitle")}
        />
        <div className="rounded-2xl glass-panel-strong border-gold/15 overflow-hidden flex flex-col h-[60vh] min-h-[420px]">
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 && (
              <div className="text-center text-foreground/45 text-sm pt-12">
                <Sparkles className="mx-auto mb-3 size-6 text-gold/60" />
                {t("mentor.empty")}
              </div>
            )}
            {messages.map((m) => {
              const text = (m.parts ?? []).map((p) => (p.type === "text" ? p.text : "")).join("");
              const isUser = m.role === "user";
              return (
                <div
                  key={m.id}
                  className={`max-w-[85%] rounded-lg px-4 py-3 ${
                    isUser
                      ? "ml-auto bg-gold/15 border border-gold/25 text-foreground"
                      : "bg-panel/60 border border-gold/10 text-foreground/90"
                  }`}
                >
                  {isUser ? (
                    <p className="text-sm whitespace-pre-wrap">{text}</p>
                  ) : (
                    <div className="prose prose-sm prose-invert max-w-none prose-headings:font-display prose-headings:text-gold prose-strong:text-gold-soft prose-p:my-2 prose-li:my-0.5">
                      <ReactMarkdown>{text || "…"}</ReactMarkdown>
                    </div>
                  )}
                </div>
              );
            })}
            {busy && (
              <div className="inline-flex items-center gap-2 text-xs text-gold/60 italic">
                <Loader2 className="size-3 animate-spin" /> {t("mentor.thinking")}
              </div>
            )}
            {error && <div className="text-xs text-rose-400">{t("mentor.error")}</div>}
          </div>
          <form onSubmit={submit} className="border-t border-gold/10 p-3 bg-abyss/40">
            <div className="relative">
              <textarea
                aria-label={t("mentor.placeholder")}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void submit(e);
                  }
                }}
                rows={2}
                placeholder={t("mentor.placeholder")}
                className="w-full resize-none rounded-lg bg-abyss/70 border border-gold/10 p-3 pr-12 text-sm focus:outline-none focus:border-gold/40 focus:ring-1 focus:ring-gold/30"
              />
              <button
                aria-label={t("mentor.send")}
                type="submit"
                disabled={busy || !input.trim()}
                className="absolute bottom-2.5 right-2.5 grid size-9 place-items-center rounded-md bg-gold text-background hover:brightness-110 disabled:opacity-40"
              >
                <SendHorizontal className="size-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
