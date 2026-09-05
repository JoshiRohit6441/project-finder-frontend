import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { Spinner } from "../components/ui/Spinner";
import { Table } from "../components/ui/Table";
import { Textarea } from "../components/ui/Textarea";
import { useAsync, useLiveEvents } from "../hooks/useAsync";
import { addCallLog, listCallQueue } from "../services/api";
import type { Lead } from "../types";

const OUTCOMES = [
  { id: "reached", label: "Reached" },
  { id: "no_answer", label: "No answer" },
  { id: "callback", label: "Callback" },
  { id: "whatsapp_saved", label: "WhatsApp saved" },
  { id: "email_saved", label: "Email saved" },
  { id: "not_fit", label: "Not a fit" },
] as const;

function telHref(phone: string) {
  const cleaned = String(phone || "").replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "";
}

export function CallQueuePage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const campaignId = params.get("campaignId") || undefined;
  const { data, loading, error, reload } = useAsync(
    () => listCallQueue({ page: 1, limit: 80, campaignId }),
    [campaignId]
  );
  useLiveEvents(["leads"], () => reload(true));
  const [activeId, setActiveId] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");

  async function log(id: string, outcome: string) {
    setBusy(`${id}:${outcome}`);
    setActionError("");
    try {
      await addCallLog(id, { outcome, note: activeId === id ? note : "" });
      if (activeId === id) setNote("");
      reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not save call");
    } finally {
      setBusy("");
    }
  }

  return (
    <div>
      <PageHeader
        title="Call queue"
        description="Leads that need a call — no email, callback requested, or not contacted yet."
      />
      {actionError ? <p className="mb-4 text-sm text-red-700">{actionError}</p> : null}
      {loading ? <Spinner /> : null}
      {error ? <p className="text-red-700">{error}</p> : null}
      {data && !data.items.length ? (
        <EmptyState title="Queue is empty" description="New phone-only leads and callbacks will land here." />
      ) : null}
      {data?.items.length ? (
        <Table
          rows={data.items}
          rowKey={(row) => row._id}
          columns={[
            {
              key: "name",
              header: "Business",
              value: (row: Lead) => row.businessName,
              render: (row) => (
                <button type="button" className="text-left font-medium text-ink-900 hover:underline" onClick={() => navigate(`/leads/${row._id}`)}>
                  {row.businessName}
                </button>
              ),
            },
            { key: "location", header: "Location", render: (row) => row.location || row.country },
            { key: "phone", header: "Phone", render: (row) => row.phone || "—" },
            {
              key: "why",
              header: "Why",
              render: (row) =>
                row.needsContact ? <Badge value="need a call" /> : row.lastCallOutcome ? <Badge value={row.lastCallOutcome.replace(/_/g, " ")} /> : "Not contacted",
            },
            {
              key: "call",
              header: "",
              render: (row) => {
                const href = telHref(row.phone);
                return href ? (
                  <Button size="sm" onClick={() => window.open(href, "_self")}>
                    Call
                  </Button>
                ) : (
                  <span className="text-xs text-ink-700/60">No number</span>
                );
              },
            },
            {
              key: "log",
              header: "Log",
              render: (row) => (
                <div className="min-w-[220px] space-y-2">
                  <div className="flex flex-wrap gap-1">
                    {OUTCOMES.map((item) => (
                      <Button
                        key={item.id}
                        size="sm"
                        variant="secondary"
                        disabled={Boolean(busy)}
                        onClick={() => log(row._id, item.id)}
                      >
                        {busy === `${row._id}:${item.id}` ? "…" : item.label}
                      </Button>
                    ))}
                  </div>
                  {activeId === row._id ? (
                    <Textarea
                      className="min-h-[64px] text-sm"
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      placeholder="Call note"
                    />
                  ) : (
                    <button type="button" className="text-xs text-brass-600 hover:underline" onClick={() => { setActiveId(row._id); setNote(""); }}>
                      Add note
                    </button>
                  )}
                </div>
              ),
            },
          ]}
        />
      ) : null}
    </div>
  );
}
