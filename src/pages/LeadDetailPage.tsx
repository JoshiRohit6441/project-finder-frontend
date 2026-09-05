import { type ReactNode, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { WhatsAppThread } from "../components/mail/WhatsAppThread";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Checkbox } from "../components/ui/Checkbox";
import { Field } from "../components/ui/Field";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { PageHeader } from "../components/ui/PageHeader";
import { Spinner } from "../components/ui/Spinner";
import { Textarea } from "../components/ui/Textarea";
import { useAsync, useLiveEvents } from "../hooks/useAsync";
import { projectLabel } from "../constants";
import { stripSlotTable, visibleThreadMessages } from "../lib/mail";
import { addCallLog, approveLeadOutreach, approveMessage, assignLead, completeMeeting, createMeeting, findLeadEmail, getLead, getLeadThread, getMeetingSlots, listLeadUsers, listMeetings, prepareOutreach, sendLeadProposal, sendOutreach, updateLeadContact, updateLeadFlags, updateLeadNotes, updateLeadStatus } from "../services/api";
import type { Lead, Slot, ThreadMessage } from "../types";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[140px_1fr] gap-3 border-b border-sand-100 py-3 text-sm last:border-0">
      <span className="text-ink-700/70">{label}</span>
      <div className="min-w-0 text-ink-900">{children}</div>
    </div>
  );
}

function linkClass() {
  return "break-all text-brass-600 underline-offset-2 hover:underline";
}

function websiteHref(url: string) {
  const raw = String(url || "").trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach((key) => parsed.searchParams.delete(key));
    return parsed.toString();
  } catch {
    return raw.startsWith("http") ? raw : `https://${raw}`;
  }
}

function telHref(phone: string) {
  const cleaned = String(phone || "").replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "";
}

function mapEmbedSrc(lead: Lead) {
  const query = [lead.businessName, lead.address || lead.location, lead.country].filter(Boolean).join(", ");
  if (query) return `https://www.google.com/maps?q=${encodeURIComponent(query)}&hl=en&z=16&output=embed`;
  const cid = String(lead.sourceUrl || "").match(/[?&]cid=(\d+)/)?.[1];
  return cid ? `https://www.google.com/maps?cid=${encodeURIComponent(cid)}&output=embed` : "";
}

export function LeadDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data, loading, error, reload } = useAsync(() => getLead(id!), [id]);
  const threadState = useAsync(() => getLeadThread(id!), [id]);
  const meetingsState = useAsync(() => listMeetings({ page: 1, limit: 20, leadId: id }), [id]);
  const usersState = useAsync(() => listLeadUsers(), []);
  useLiveEvents(["mailbox", "leads"], () => {
    reload(true);
    threadState.reload(true);
    meetingsState.reload(true);
  });
  const [draft, setDraft] = useState<ThreadMessage | null>(null);
  const [draftBody, setDraftBody] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactOptIn, setContactOptIn] = useState(false);
  const [sendChannel, setSendChannel] = useState<"email" | "whatsapp">("email");
  const [chatTab, setChatTab] = useState<"all" | "email" | "whatsapp">("all");
  const [templateKind, setTemplateKind] = useState<"intro" | "followup" | "meeting">("intro");
  const [notesDraft, setNotesDraft] = useState("");
  const [callNote, setCallNote] = useState("");

  useEffect(() => {
    setNotesDraft(data?.notes || "");
  }, [data?.notes]);

  useEffect(() => {
    if (draft) return;
    const pending = (threadState.data?.messages || []).find(
      (item) => item.status === "draft" && item.direction === "outbound"
    );
    if (!pending) return;
    setDraft(pending);
    setDraftBody(stripSlotTable(pending.bodyText));
  }, [threadState.data, draft]);

  async function run(label: string, fn: () => Promise<void>) {
    setBusy(label);
    setActionError("");
    try {
      await fn();
      reload();
      threadState.reload();
      meetingsState.reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy("");
    }
  }

  if (loading) return <Spinner />;
  if (error) return <p className="text-red-700">{error}</p>;
  if (!data) return null;

  const messages = threadState.data?.messages || [];
  const visibleMessages = visibleThreadMessages(messages);
  const pendingDraft = messages.find((item) => item.status === "draft" && item.direction === "outbound") || null;
  const booked = (meetingsState.data?.items || []).find((item) => item.status === "scheduled");
  const bookedLabel = booked
    ? `${new Date(booked.startAt).toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })} – ${new Date(booked.endAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`
    : "";
  const site = websiteHref(data.website);
  const mail = data.email && !data.email.includes("*") ? data.email : "";
  const phone = telHref(data.phone);
  const mapSrc = mapEmbedSrc(data);
  const preferred = data.preferredChannel === "email" || data.preferredChannel === "whatsapp" ? data.preferredChannel : "both";
  const hasEmail = Boolean(mail);
  const hasPhone = String(data.phone || "").replace(/\D/g, "").length >= 8;
  const nextChannel = preferred === "both" ? sendChannel : preferred;
  const canPrepare = nextChannel === "whatsapp" ? hasPhone : hasEmail;
  const canSend =
    data.leadScore >= 70 &&
    ["qualified", "ready_for_outreach"].includes(data.status) &&
    (nextChannel === "whatsapp" ? hasPhone && Boolean(data.whatsappOptIn) : hasEmail);
  const chatMessages = visibleMessages.filter((item) => {
    if (chatTab === "email") return item.channel !== "whatsapp";
    if (chatTab === "whatsapp") return item.channel === "whatsapp";
    return true;
  });

  return (
    <div>
      <PageHeader
        title={data.businessName}
        description={`${projectLabel(data.pitch?.service || data.project)} · ${data.category} · ${data.country}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              className="w-36"
              value={templateKind}
              onChange={(event) => setTemplateKind(event.target.value as typeof templateKind)}
            >
              <option value="intro">Intro template</option>
              <option value="followup">Follow-up</option>
              <option value="meeting">Meeting</option>
            </Select>
            <Button
              variant="secondary"
              disabled={Boolean(busy) || !canPrepare}
              onClick={() =>
                run("prepare", async () => {
                  const result = await prepareOutreach(id!, nextChannel, templateKind);
                  setDraft(result.message);
                  setDraftBody(result.message.bodyText);
                })
              }
            >
              {busy === "prepare" ? "Preparing..." : nextChannel === "whatsapp" ? "Prepare WhatsApp" : "Prepare email"}
            </Button>
            <Button
              disabled={Boolean(busy) || !canSend}
              onClick={() => run("send", async () => { await sendOutreach(id!, { channel: nextChannel, templateKind }); })}
            >
              {busy === "send" ? "Sending..." : "Send now"}
            </Button>
            {data.status === "human_review_required" || (data.leadScore > 0 && data.leadScore < 70) ? (
              <Button
                variant="secondary"
                disabled={Boolean(busy)}
                onClick={() => run("qualify", async () => { await approveLeadOutreach(id!); })}
              >
                {busy === "qualify" ? "Approving..." : "Approve outreach"}
              </Button>
            ) : null}
          </div>
        }
      />
      {actionError ? <p className="mb-4 text-sm text-red-700">{actionError}</p> : null}
      {!hasEmail || !hasPhone || (nextChannel === "whatsapp" && hasPhone && !data.whatsappOptIn) ? (
        <Card className="mb-6">
          <h2 className="font-serif text-xl">Call and add contact</h2>
          <p className="mt-1 text-sm text-ink-700/70">
            Add email, WhatsApp, or both. You can keep talking on either channel after that.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {phone ? (
              <Button onClick={() => window.open(phone, "_self")}>
                Call {data.phone}
              </Button>
            ) : (
              <p className="text-sm text-ink-700">No Maps phone — look them up and type the number after the call.</p>
            )}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <Field label="Email">
              <Input value={contactEmail} onChange={(event) => setContactEmail(event.target.value)} placeholder={mail || "name@business.com"} />
            </Field>
            <Field label="WhatsApp / phone">
              <Input value={contactPhone} onChange={(event) => setContactPhone(event.target.value)} placeholder={data.phone || "+91 ..."} />
            </Field>
          </div>
          <div className="mt-3">
            <Checkbox
              label="They agreed to WhatsApp on the call"
              checked={contactOptIn}
              onChange={(event) => setContactOptIn(event.target.checked)}
            />
          </div>
          <Button
            className="mt-4"
            disabled={Boolean(busy) || (!contactEmail && !contactPhone)}
            onClick={() =>
              run("contact", async () => {
                await updateLeadContact(id!, {
                  email: contactEmail || undefined,
                  phone: contactPhone || undefined,
                  whatsappOptIn: contactOptIn || undefined,
                });
                setContactEmail("");
                setContactPhone("");
                setContactOptIn(false);
              })
            }
          >
            {busy === "contact" ? "Saving..." : "Save contact"}
          </Button>
        </Card>
      ) : null}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center gap-2">
            <Badge value={data.status} />
            <span className="text-sm text-ink-700">Score {data.leadScore} · Confidence {data.confidence}</span>
          </div>
          <Row label="Approach">{projectLabel(data.pitch?.service || data.project)}</Row>
          <Row label="Source">{data.source || "scrape"}</Row>
          {data.closedReason ? <Row label="Closed">{data.closedReason}</Row> : null}
          <Row label="Location">{data.location || data.address || "—"}</Row>
          <Row label="Rating">{`${data.rating} / ${data.reviewCount} reviews`}</Row>
          <Row label="Website">
            {site ? (
              <a className={linkClass()} href={site} target="_blank" rel="noreferrer">
                {site.replace(/^https?:\/\//, "")}
              </a>
            ) : (
              "—"
            )}
          </Row>
          <Row label="Email">
            <div className="flex flex-wrap items-center gap-2">
              {mail ? (
                <a className={linkClass()} href={`mailto:${mail}`}>
                  {mail}
                </a>
              ) : (
                <span>{data.email || "—"}</span>
              )}
              {!mail && data.website ? (
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={Boolean(busy)}
                  onClick={() => run("find-email", async () => { await findLeadEmail(id!); })}
                >
                  {busy === "find-email" ? "Looking..." : "Find email"}
                </Button>
              ) : null}
            </div>
          </Row>
          <Row label="Assigned">
            <Select
              value={typeof data.assignedTo === "object" && data.assignedTo ? data.assignedTo._id : data.assignedTo || ""}
              onChange={(event) =>
                run("assign", async () => {
                  await assignLead(id!, event.target.value || null);
                })
              }
            >
              <option value="">Unassigned</option>
              {(usersState.data?.items || []).map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name || user.email}
                </option>
              ))}
            </Select>
          </Row>
          <Row label="Contact on">
            <div className="flex flex-wrap gap-2">
              {(["email", "whatsapp", "both"] as const).map((value) => (
                <Button
                  key={value}
                  variant={preferred === value ? "primary" : "secondary"}
                  size="sm"
                  disabled={Boolean(busy)}
                  onClick={() =>
                    run("channel", async () => {
                      await updateLeadFlags(id!, { preferredChannel: value });
                      if (value !== "both") setSendChannel(value);
                    })
                  }
                >
                  {value === "both" ? "Email + WhatsApp" : value === "whatsapp" ? "WhatsApp" : "Email"}
                </Button>
              ))}
            </div>
          </Row>
          {preferred === "both" ? (
            <Row label="Send next on">
              <div className="flex flex-wrap gap-2">
                <Button variant={sendChannel === "email" ? "primary" : "secondary"} size="sm" onClick={() => setSendChannel("email")}>
                  Email
                </Button>
                <Button variant={sendChannel === "whatsapp" ? "primary" : "secondary"} size="sm" onClick={() => setSendChannel("whatsapp")}>
                  WhatsApp
                </Button>
              </div>
            </Row>
          ) : null}
          <Row label="Channel flags">
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={Boolean(busy)}
                onClick={() =>
                  run("phone", async () => {
                    await updateLeadFlags(id!, { phoneVerified: !data.phoneVerified });
                  })
                }
              >
                {data.phoneVerified ? "Phone verified" : "Mark phone verified"}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={Boolean(busy)}
                onClick={() =>
                  run("optin", async () => {
                    await updateLeadFlags(id!, { whatsappOptIn: !data.whatsappOptIn });
                  })
                }
              >
                {data.whatsappOptIn ? "WhatsApp opt-in" : "Mark WhatsApp opt-in"}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={Boolean(busy)}
                onClick={() =>
                  run("consent", async () => {
                    await updateLeadFlags(id!, { consent: true, lawfulBasis: "recorded_consent" });
                  })
                }
              >
                Record consent
              </Button>
            </div>
          </Row>
          <Row label="Phone">
            {phone ? (
              <a className={linkClass()} href={phone}>
                {data.phone}
              </a>
            ) : (
              data.phone || "—"
            )}
          </Row>
          {mapSrc ? (
            <div className="mt-4 overflow-hidden rounded-xl border border-sand-200">
              <iframe
                title={`${data.businessName} map`}
                src={mapSrc}
                className="h-64 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          ) : null}
          {data.websiteAudit?.speedScore || data.websiteAudit?.seoScore ? (
            <Row label="Site audit">
              {[
                data.websiteAudit.speedScore != null ? `Speed ${data.websiteAudit.speedScore}` : "",
                data.websiteAudit.seoScore != null ? `SEO ${data.websiteAudit.seoScore}` : "",
                data.websiteAudit.ssl ? "SSL" : "No SSL",
                data.websiteAudit.mobileFriendly ? "Mobile ok" : "Mobile weak",
                data.websiteAudit.hasGoogleAnalytics ? "GA" : "No analytics",
                data.websiteAudit.hasMetaPixel ? "Meta Pixel" : "No Pixel",
              ]
                .filter(Boolean)
                .join(" · ")}
            </Row>
          ) : null}
          {data.socials && Object.keys(data.socials).length ? (
            <Row label="Socials">
              <div className="flex flex-wrap gap-2">
                {Object.entries(data.socials).map(([name, href]) =>
                  href ? (
                    <a key={name} className={linkClass()} href={href} target="_blank" rel="noreferrer">
                      {name}
                    </a>
                  ) : null
                )}
              </div>
            </Row>
          ) : null}
          {data.email?.includes("*") ? (
            <p className="mt-4 text-sm text-red-700">This email is masked or incomplete, so it is excluded from outreach.</p>
          ) : data.leadScore < 70 && data.status === "human_review_required" ? (
            <p className="mt-4 text-sm text-rose-800">Score is below 70. Auto-send is blocked until you approve this lead.</p>
          ) : (
            <p className="mt-4 text-sm leading-6 text-ink-800">{data.aiReason || "Verification pending."}</p>
          )}
        </Card>
        <Card>
          <h2 className="mb-3 font-serif text-xl">Approach with</h2>
          {data.approachServices?.length || data.pitch?.service ? (
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                {(data.approachServices?.length
                  ? data.approachServices
                  : [{ service: data.pitch?.service, label: data.pitch?.label }]
                ).map((item) => (
                  <Badge key={item.service || item.label} value={item.label || item.service || ""} />
                ))}
              </div>
              <p className="text-sm leading-6 text-ink-800">{data.pitch?.angle}</p>
              {data.approachServices?.length ? (
                <ul className="mt-3 space-y-2 text-sm text-ink-800">
                  {data.approachServices.map((item) => (
                    <li key={`${item.service}-${item.evidence}`}>
                      <span className="font-medium">{item.label || projectLabel(item.service)}</span>
                      <span className="text-ink-700/80"> — {item.reason}</span>
                      {item.evidence ? <span className="block text-xs text-ink-700/60">Evidence: {item.evidence}</span> : null}
                    </li>
                  ))}
                </ul>
              ) : data.pitch?.talkingPoints?.length ? (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink-800">
                  {data.pitch.talkingPoints.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-ink-700/70">
              After scrape, AI reads the website, social links, SEO, and ad pixels, then lists realistic services to pitch.
            </p>
          )}
        </Card>
        <Card>
          <h2 className="mb-3 font-serif text-xl">Notes & calls</h2>
          <Field label="Internal notes">
            <Textarea value={notesDraft} onChange={(event) => setNotesDraft(event.target.value)} />
          </Field>
          <Button
            className="mt-3"
            variant="secondary"
            size="sm"
            disabled={Boolean(busy)}
            onClick={() => run("notes", async () => { await updateLeadNotes(id!, notesDraft); })}
          >
            {busy === "notes" ? "Saving..." : "Save notes"}
          </Button>
          <div className="mt-5 space-y-2">
            <p className="text-sm font-medium text-ink-800">Log a call</p>
            <Textarea className="min-h-[72px]" value={callNote} onChange={(event) => setCallNote(event.target.value)} placeholder="What they said" />
            <div className="flex flex-wrap gap-2">
              {(["reached", "no_answer", "callback", "whatsapp_saved", "email_saved", "not_fit"] as const).map((outcome) => (
                <Button
                  key={outcome}
                  size="sm"
                  variant="secondary"
                  disabled={Boolean(busy)}
                  onClick={() =>
                    run(`call-${outcome}`, async () => {
                      await addCallLog(id!, { outcome, note: callNote });
                      setCallNote("");
                    })
                  }
                >
                  {outcome.replace(/_/g, " ")}
                </Button>
              ))}
            </div>
          </div>
          {data.callLog?.length ? (
            <ul className="mt-4 space-y-2 text-sm text-ink-800">
              {[...data.callLog].reverse().slice(0, 8).map((item, index) => (
                <li key={`${item.at}-${index}`} className="border-b border-sand-100 pb-2 last:border-0">
                  <span className="font-medium">{item.outcome.replace(/_/g, " ")}</span>
                  <span className="text-ink-700/60"> · {item.at ? new Date(item.at).toLocaleString() : ""}</span>
                  {item.note ? <p className="mt-1 text-ink-800">{item.note}</p> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-ink-700/70">No calls logged yet.</p>
          )}
        </Card>
        <Card>
          <h2 className="mb-3 font-serif text-xl">Meeting slots</h2>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              run("slots", async () => {
                const result = await getMeetingSlots(id!);
                setSlots(result.slots);
              })
            }
          >
            Suggest slots
          </Button>
          <div className="mt-3 space-y-2">
            {slots.map((slot) => (
              <button
                key={slot.startAt}
                className="block w-full rounded-lg border border-sand-200 px-3 py-2 text-left text-sm hover:bg-sand-50"
                onClick={() =>
                  run("meet", async () => {
                    await createMeeting({ leadId: id!, startAt: slot.startAt, endAt: slot.endAt });
                    setSlots([]);
                  })
                }
              >
                {slot.label}
              </button>
            ))}
          </div>
          {booked ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={Boolean(busy)}
                onClick={() => run("proposal", async () => { await sendLeadProposal(id!); })}
              >
                {busy === "proposal" ? "Sending..." : "Send proposal"}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={Boolean(busy)}
                onClick={() => run("complete", async () => { await completeMeeting(booked._id); })}
              >
                Mark meeting done
              </Button>
              <Button
                size="sm"
                disabled={Boolean(busy)}
                onClick={() => run("won", async () => { await updateLeadStatus(id!, "won"); })}
              >
                Won
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={Boolean(busy)}
                onClick={() => run("lost", async () => { await updateLeadStatus(id!, "lost", "Lost after meeting"); })}
              >
                Lost
              </Button>
            </div>
          ) : null}
        </Card>
        <Card className="overflow-hidden p-0 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 px-5 py-4">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif text-xl">Conversation</h2>
              {(["all", "email", "whatsapp"] as const).map((tab) => (
                <Button key={tab} variant={chatTab === tab ? "primary" : "secondary"} size="sm" onClick={() => setChatTab(tab)}>
                  {tab === "all" ? "All" : tab === "whatsapp" ? "WhatsApp" : "Email"}
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => navigate(`/inbox?lead=${data._id}`)}>
                Inbox
              </Button>
              <Button variant="secondary" size="sm" onClick={() => navigate(`/mailbox?lead=${data._id}`)}>
                Mailbox
              </Button>
              <Button variant="secondary" size="sm" onClick={() => navigate(`/whatsapp?lead=${data._id}`)}>
                WhatsApp window
              </Button>
            </div>
          </div>
          {booked ? (
            <div className="border-b border-sand-200 bg-[#e8f0fe] px-5 py-3 text-sm text-ink-900">
              Confirmed meeting: <span className="font-medium">{bookedLabel}</span>
              {booked.meetLink ? (
                <>
                  {" · "}
                  <a className="text-[#1a73e8]" href={booked.meetLink} target="_blank" rel="noreferrer">
                    Meet link
                  </a>
                </>
              ) : null}
            </div>
          ) : null}
          <WhatsAppThread
            messages={chatMessages}
            selfName="Rohit Joshi"
            peerName={data.businessName}
            subtitle={chatTab === "email" ? "Email" : chatTab === "whatsapp" ? data.phone || "WhatsApp" : "Email + WhatsApp"}
            showChannel={chatTab === "all"}
          />
          {draft ? (
            <div className="space-y-3 border-t border-sand-200 p-5">
              <p className="text-sm font-medium text-ink-800">
                {pendingDraft ? "Unsent confirmation — send this after the client’s last mail." : "Draft reply"}
              </p>
              <Textarea value={draftBody} onChange={(event) => setDraftBody(event.target.value)} />
              <Button
                disabled={Boolean(busy)}
                onClick={() =>
                  run("approve", async () => {
                    await approveMessage(draft._id, draftBody);
                    setDraft(null);
                  })
                }
              >
                {busy === "approve" ? "Sending..." : "Approve and send"}
              </Button>
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
