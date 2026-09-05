import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { GmailThread } from "../components/mail/GmailThread";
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

type Tab = "all" | "email" | "whatsapp";

export function InboxPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const focusLead = params.get("lead") || "";
  const [tab, setTab] = useState<Tab>((params.get("channel") as Tab) || "all");
  const messages = useAsync(
    () => listMailboxMessages({ page: 1, limit: 200, channel: tab === "all" ? undefined : tab }),
    [tab]
  );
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
      const hay = [thread.name, thread.email, thread.phone, thread.subject, thread.latest?.bodyText]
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
  const threadMessages = (fullThread.data?.messages || active?.messages || []).filter((item) => {
    if (item.status === "draft") return false;
    if (tab === "email") return item.channel !== "whatsapp";
    if (tab === "whatsapp") return item.channel === "whatsapp";
    return true;
  });
  const showWhatsApp = tab === "whatsapp" || (tab === "all" && threadMessages.some((item) => item.channel === "whatsapp"));

  useLiveEvents(["mailbox", "leads"], () => {
    messages.reload(true);
    fullThread.reload(true);
  });

  async function send() {
    if (!activeLeadId || !draft.trim()) return;
    setBusy(true);
    setSendError("");
    try {
      await sendOutreach(activeLeadId, { channel: tab === "email" ? "email" : "whatsapp", body: draft.trim() });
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
        title="Inbox"
        description="Email and WhatsApp in one place. Filter by channel, then keep the conversation going."
        action={
          <div className="flex flex-wrap gap-2">
            {(["all", "email", "whatsapp"] as const).map((item) => (
              <Button key={item} size="sm" variant={tab === item ? "primary" : "secondary"} onClick={() => setTab(item)}>
                {item === "all" ? "All" : item === "whatsapp" ? "WhatsApp" : "Email"}
              </Button>
            ))}
          </div>
        }
      />
      {messages.data && !threads.length ? (
        <EmptyState title="Inbox is empty" description="Sent outreach and inbound replies appear here." />
      ) : null}
      {threads.length ? (
        <div className="grid min-h-0 flex-1 overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-[0_8px_24px_rgba(23,27,34,0.04)] md:h-full md:grid-cols-[320px_1fr]">
          <aside className="flex min-h-0 flex-col border-b border-sand-200 md:border-b-0 md:border-r">
            <div className="shrink-0 border-b border-sand-200 px-3 py-3">
              <label className="relative block">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-700/40" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search name, email, or message"
                  className="w-full rounded-lg border border-sand-200 bg-sand-50/80 py-2 pl-9 pr-3 text-sm text-ink-900 outline-none placeholder:text-ink-700/40 focus:border-brass-500 focus:bg-white focus:ring-2 focus:ring-brass-400"
                />
              </label>
              <p className="mt-2 px-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-700/45">
                {filtered.length} {filtered.length === 1 ? "conversation" : "conversations"}
              </p>
            </div>
            <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
              {filtered.map((thread) => {
                const selected = thread.id === active?.id;
                const inboundLast = thread.latest?.direction === "inbound";
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => setActiveId(thread.id)}
                    className={cn(
                      "flex w-full gap-3 border-b border-sand-100 px-4 py-3 text-left transition",
                      selected ? "bg-[#e8f0fe]" : "hover:bg-sand-50"
                    )}
                  >
                    <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e8f0fe] text-xs font-semibold text-ink-800">
                      {initials(thread.name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className={cn("truncate text-sm", inboundLast ? "font-semibold text-ink-900" : "font-medium text-ink-900")}>
                          {thread.name}
                        </span>
                        <span className="shrink-0 text-[11px] text-ink-700/55">{formatMailTime(thread.latest.createdAt)}</span>
                      </span>
                      <span className="block truncate text-xs text-ink-700/55">
                        {thread.latest?.channel === "whatsapp" ? "WhatsApp" : "Email"}
                      </span>
                      <span className="block truncate text-xs text-ink-700/60">{mailSnippet(thread.latest.bodyText)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>
          <section className="flex min-h-[420px] min-w-0 flex-col md:min-h-0">
            {active ? (
              <>
                {showWhatsApp ? (
                  <WhatsAppThread
                    className="min-h-0 flex-1"
                    messages={threadMessages}
                    peerName={active.name}
                    subtitle={tab === "all" ? "Email + WhatsApp" : "WhatsApp"}
                    showChannel={tab === "all"}
                  />
                ) : (
                  <GmailThread subject={active.subject} messages={threadMessages} />
                )}
                <div className="shrink-0 space-y-2 border-t border-sand-200 p-4">
                  {sendError ? <p className="text-sm text-red-700">{sendError}</p> : null}
                  <Textarea
                    className="min-h-[80px]"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder={tab === "email" ? "Reply by email…" : "Reply on WhatsApp…"}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button disabled={busy || !draft.trim() || !activeLeadId} onClick={send}>
                      {busy ? "Sending…" : tab === "email" ? "Send email" : "Send WhatsApp"}
                    </Button>
                    {activeLeadId ? (
                      <Button variant="secondary" onClick={() => navigate(`/leads/${activeLeadId}`)}>
                        Open lead
                      </Button>
                    ) : null}
                  </div>
                </div>
              </>
            ) : (
              <p className="px-6 py-16 text-center text-sm text-ink-700/70">Select a conversation.</p>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
