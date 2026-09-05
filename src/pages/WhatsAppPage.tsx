import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { WhatsAppThread } from "../components/mail/WhatsAppThread";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { Spinner } from "../components/ui/Spinner";
import { Textarea } from "../components/ui/Textarea";
import { useAsync, useLiveEvents } from "../hooks/useAsync";
import { formatMailTime, groupMailThreads, initials, mailSnippet, type MailItem } from "../lib/mail";
import { cn } from "../lib/cn";
import { getLeadThread, listMailboxMessages, sendOutreach } from "../services/api";

export function WhatsAppPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const focusLead = params.get("lead") || "";
  const messages = useAsync(() => listMailboxMessages({ page: 1, limit: 200, channel: "whatsapp" }), []);
  const [activeId, setActiveId] = useState("");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [sendError, setSendError] = useState("");

  const threads = useMemo(() => groupMailThreads((messages.data?.items || []) as MailItem[]), [messages.data]);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return threads;
    return threads.filter((thread) => {
      const hay = [thread.name, thread.phone, thread.email, thread.latest?.bodyText, thread.latest?.from, thread.latest?.to]
        .join(" ")
        .toLowerCase();
      return hay.includes(needle);
    });
  }, [threads, query]);

  useEffect(() => {
    if (!filtered.length) return;
    const match = focusLead ? filtered.find((thread) => thread.leadId === focusLead) : null;
    setActiveId((current) => {
      if (current && filtered.some((thread) => thread.id === current)) return current;
      return match?.id || filtered[0].id;
    });
  }, [filtered, focusLead]);

  const active = filtered.find((thread) => thread.id === activeId) || filtered[0];
  const activeLeadId = active?.leadId || "";
  const fullThread = useAsync(
    () => (activeLeadId ? getLeadThread(activeLeadId) : Promise.resolve({ thread: null, messages: [] })),
    [activeLeadId]
  );
  const threadMessages = (fullThread.data?.messages || active?.messages || []).filter(
    (item) => item.status !== "draft" && item.channel === "whatsapp"
  );
  useLiveEvents(["mailbox", "leads"], () => {
    messages.reload(true);
    fullThread.reload(true);
  });

  async function send() {
    if (!activeLeadId || !draft.trim()) return;
    setBusy(true);
    setSendError("");
    try {
      await sendOutreach(activeLeadId, { channel: "whatsapp", body: draft.trim() });
      setDraft("");
      messages.reload();
      fullThread.reload();
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "Could not send");
    } finally {
      setBusy(false);
    }
  }

  if (messages.loading && !messages.data) return <Spinner />;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <PageHeader
        className="mb-4 shrink-0"
        title="WhatsApp"
        description="WhatsApp conversations. Reply here, or open the lead to also continue on email."
      />
      {messages.data && !threads.length ? (
        <EmptyState
          title="No WhatsApp chats yet"
          description="On a lead, pick WhatsApp and send. Those chats appear here like Mailbox."
        />
      ) : null}
      {threads.length ? (
        <div className="grid min-h-0 flex-1 overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-[0_8px_24px_rgba(23,27,34,0.04)] md:h-full md:grid-cols-[320px_1fr]">
          <aside className="flex min-h-0 flex-col border-b border-sand-200 bg-[#fff] md:border-b-0 md:border-r">
            <div className="shrink-0 border-b border-sand-200 bg-[#075e54] px-3 py-3">
              <label className="relative block">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search chats"
                  className="w-full rounded-lg border-0 bg-white/15 py-2 pl-9 pr-3 text-sm text-white outline-none placeholder:text-white/50 focus:bg-white/20"
                />
              </label>
              <p className="mt-2 px-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-white/60">
                {filtered.length} {filtered.length === 1 ? "chat" : "chats"}
              </p>
            </div>
            <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
              {filtered.length ? (
                filtered.map((thread) => {
                  const selected = thread.id === active?.id;
                  return (
                    <button
                      key={thread.id}
                      type="button"
                      onClick={() => setActiveId(thread.id)}
                      className={cn(
                        "flex w-full gap-3 border-b border-sand-100 px-4 py-3 text-left transition",
                        selected ? "bg-[#e7f8ef]" : "hover:bg-sand-50"
                      )}
                    >
                      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#25d366] text-xs font-semibold text-white">
                        {initials(thread.name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-medium text-ink-900">{thread.name}</span>
                          <span className="shrink-0 text-[11px] text-ink-700/55">{formatMailTime(thread.latest.createdAt)}</span>
                        </span>
                        <span className="block truncate text-xs text-ink-700/60">{thread.phone || thread.email}</span>
                        <span className="block truncate text-xs text-ink-700/60">{mailSnippet(thread.latest.bodyText)}</span>
                      </span>
                    </button>
                  );
                })
              ) : (
                <p className="px-4 py-10 text-center text-sm text-ink-700/60">No chats match “{query}”.</p>
              )}
            </div>
          </aside>
          <section className="flex min-h-[420px] min-w-0 flex-col md:min-h-0">
            {active ? (
              <>
                <WhatsAppThread
                  className="h-auto min-h-0 flex-1"
                  messages={threadMessages}
                  selfName="You"
                  peerName={active.name}
                  subtitle={active.phone || "WhatsApp"}
                />
                <div className="shrink-0 space-y-2 border-t border-sand-200 bg-[#f0f2f5] p-3">
                  {sendError ? <p className="text-xs text-red-700">{sendError}</p> : null}
                  <div className="flex gap-2">
                    <Textarea
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      placeholder="Type a WhatsApp message"
                      className="min-h-[72px] flex-1"
                    />
                    <Button disabled={busy || !draft.trim()} onClick={send}>
                      {busy ? "Sending..." : "Send"}
                    </Button>
                  </div>
                  {active.leadId ? (
                    <Button variant="secondary" size="sm" onClick={() => navigate(`/leads/${active.leadId}`)}>
                      Open lead — email + WhatsApp
                    </Button>
                  ) : null}
                </div>
              </>
            ) : (
              <p className="px-6 py-16 text-center text-sm text-ink-700/70">Select a chat.</p>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
