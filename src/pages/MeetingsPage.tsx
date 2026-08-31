import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { PageHeader } from "../components/ui/PageHeader";
import { Spinner } from "../components/ui/Spinner";
import { useAsync, useLiveEvents } from "../hooks/useAsync";
import { cn } from "../lib/cn";
import { inviteToMeeting, listMeetings } from "../services/api";
import type { Meeting } from "../types";

const START_HOUR = 8;
const END_HOUR = 20;
const HOUR_HEIGHT = 64;
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, index) => START_HOUR + index);

function startOfWeek(value: Date) {
  const date = new Date(value);
  const day = date.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + mondayOffset);
  date.setHours(0, 0, 0, 0);
  return date;
}

function addDays(value: Date, days: number) {
  const next = new Date(value);
  next.setDate(next.getDate() + days);
  return next;
}

function sameDay(left: Date, right: Date) {
  return left.toDateString() === right.toDateString();
}

function formatRange(start: Date) {
  const end = addDays(start, 6);
  const sameMonth = start.getMonth() === end.getMonth();
  const startLabel = start.toLocaleDateString([], { day: "numeric", month: "short" });
  const endLabel = end.toLocaleDateString([], {
    day: "numeric",
    month: sameMonth ? undefined : "short",
    year: "numeric",
  });
  return `${startLabel} – ${endLabel}`;
}

function eventStyle(meeting: Meeting) {
  const start = new Date(meeting.startAt);
  const end = new Date(meeting.endAt);
  const startFrac = start.getHours() + start.getMinutes() / 60;
  const endFrac = end.getHours() + end.getMinutes() / 60;
  const top = Math.max(0, (startFrac - START_HOUR) * HOUR_HEIGHT);
  const height = Math.max(28, (endFrac - startFrac) * HOUR_HEIGHT - 4);
  return { top, height };
}

function timeLabel(value: string, timezone: string) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: timezone || undefined,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value));
}

function nowLineTop() {
  const now = new Date();
  return (now.getHours() + now.getMinutes() / 60 - START_HOUR) * HOUR_HEIGHT;
}

export function MeetingsPage() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAsync(() => listMeetings({ page: 1, limit: 200 }), []);
  useLiveEvents(["leads", "mailbox"], () => reload(true));
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [selectedId, setSelectedId] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [inviteError, setInviteError] = useState("");
  const [inviteOk, setInviteOk] = useState("");
  const [inviting, setInviting] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const node = scrollerRef.current;
    if (!node) return;
    const top = Math.max(0, nowLineTop() - 80);
    node.scrollTop = top;
  }, [weekStart]);

  const days = useMemo(() => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)), [weekStart]);
  const meetings = data?.items || [];
  const weekMeetings = meetings.filter((item) => {
    const start = new Date(item.startAt);
    return start >= weekStart && start < addDays(weekStart, 7);
  });
  const selected = meetings.find((item) => item._id === selectedId) || null;

  useEffect(() => {
    if (selectedId) return;
    const first = weekMeetings.find((item) => item.status !== "cancelled");
    if (first) setSelectedId(first._id);
  }, [weekMeetings, selectedId]);

  async function sendInvite() {
    if (!selected) return;
    const emails = guestEmail
      .split(/[,;\s]+/)
      .map((item) => item.trim().toLowerCase())
      .filter((item) => item.includes("@"));
    if (!emails.length) {
      setInviteError("Add at least one email");
      setInviteOk("");
      return;
    }
    setInviting(true);
    setInviteError("");
    setInviteOk("");
    try {
      await inviteToMeeting(selected._id, emails);
      setGuestEmail("");
      setInviteOk(`Invite sent to ${emails.join(", ")}`);
      reload(true);
    } catch (err) {
      setInviteError(err instanceof Error ? err.message : "Could not send invite");
    } finally {
      setInviting(false);
    }
  }

  const nowTop = nowLineTop();
  const showNow = nowTop >= 0 && nowTop <= (END_HOUR - START_HOUR) * HOUR_HEIGHT;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader
        className="mb-4 shrink-0"
        title="Meetings"
        description="Week calendar of booked calls. Open an event to send a manual invite."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => setWeekStart(startOfWeek(new Date()))}>
              Today
            </Button>
            <Button variant="secondary" onClick={() => setWeekStart(addDays(weekStart, -7))} aria-label="Previous week">
              ←
            </Button>
            <Button variant="secondary" onClick={() => setWeekStart(addDays(weekStart, 7))} aria-label="Next week">
              →
            </Button>
            <span className="px-2 text-sm font-medium text-ink-800">{formatRange(weekStart)}</span>
          </div>
        }
      />
      {loading && !data ? <Spinner /> : null}
      {error ? <p className="mb-4 text-sm text-red-700">{error}</p> : null}
      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[1fr_320px]">
        <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-[0_8px_24px_rgba(23,27,34,0.04)]">
          <div className="grid shrink-0 grid-cols-[72px_repeat(7,minmax(0,1fr))] border-b border-sand-200">
            <div />
            {days.map((day) => {
              const today = sameDay(day, now);
              return (
                <div key={day.toISOString()} className="px-2 py-3 text-center">
                  <p className="text-[11px] uppercase tracking-wide text-ink-700/55">
                    {day.toLocaleDateString([], { weekday: "short" })}
                  </p>
                  <p
                    className={cn(
                      "mx-auto mt-1 grid h-8 w-8 place-items-center rounded-full text-sm font-semibold",
                      today ? "bg-[#1a73e8] text-white" : "text-ink-900"
                    )}
                  >
                    {day.getDate()}
                  </p>
                </div>
              );
            })}
          </div>
          <div ref={scrollerRef} className="scrollbar-thin min-h-0 flex-1 overflow-auto">
            <div className="grid grid-cols-[72px_repeat(7,minmax(0,1fr))]">
              <div>
                {HOURS.map((hour) => (
                  <div key={hour} className="relative" style={{ height: HOUR_HEIGHT }}>
                    <span className="absolute -top-2 right-3 text-[11px] text-ink-700/50">
                      {hour % 12 || 12} {hour < 12 ? "AM" : "PM"}
                    </span>
                  </div>
                ))}
              </div>
              {days.map((day) => {
                const dayMeetings = weekMeetings.filter(
                  (item) => sameDay(new Date(item.startAt), day) && item.status !== "cancelled"
                );
                const isToday = sameDay(day, now);
                return (
                  <div key={day.toISOString()} className="relative border-l border-sand-100 bg-[#f8f9fa]/40">
                    {HOURS.map((hour) => (
                      <div key={hour} className="border-b border-sand-100" style={{ height: HOUR_HEIGHT }} />
                    ))}
                    {isToday && showNow ? (
                      <div className="pointer-events-none absolute right-0 left-0 z-10" style={{ top: nowTop }}>
                        <span className="absolute -left-1.5 -top-1.5 h-3 w-3 rounded-full bg-[#ea4335]" />
                        <span className="block border-t-2 border-[#ea4335]" />
                      </div>
                    ) : null}
                    {dayMeetings.map((meeting) => {
                      const style = eventStyle(meeting);
                      const active = selectedId === meeting._id;
                      return (
                        <button
                          key={meeting._id}
                          type="button"
                          onClick={() => {
                            setSelectedId(meeting._id);
                            setInviteError("");
                            setInviteOk("");
                          }}
                          className={cn(
                            "absolute left-1 right-1 z-20 overflow-hidden rounded-md px-2 py-1 text-left text-[11px] leading-4 text-white shadow-sm",
                            active ? "bg-[#174ea6] ring-2 ring-[#174ea6]/30" : "bg-[#1a73e8] hover:bg-[#1765cc]"
                          )}
                          style={{ top: style.top, height: style.height }}
                        >
                          <span className="block truncate font-semibold">
                            {meeting.lead?.businessName || meeting.title}
                          </span>
                          <span className="block truncate text-white/85">
                            {timeLabel(meeting.startAt, meeting.timezone)} – {timeLabel(meeting.endAt, meeting.timezone)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <aside className="rounded-2xl border border-sand-200 bg-white p-5 shadow-[0_8px_24px_rgba(23,27,34,0.04)]">
          {selected ? (
            <div className="space-y-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-700/55">Event</p>
                <h2 className="mt-1 font-serif text-2xl text-ink-900">{selected.title}</h2>
                <p className="mt-2 text-sm leading-6 text-ink-800">
                  {new Date(selected.startAt).toLocaleDateString([], {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                  <br />
                  {timeLabel(selected.startAt, selected.timezone)} – {timeLabel(selected.endAt, selected.timezone)}
                  <span className="text-ink-700/60"> · {selected.timezone}</span>
                </p>
                <p className="mt-1 text-xs uppercase tracking-wide text-ink-700/55">{selected.status}</p>
              </div>
              {selected.lead?.businessName ? (
                <button
                  className="text-left text-sm text-[#1a73e8]"
                  onClick={() => navigate(`/leads/${selected.leadId}`)}
                >
                  {selected.lead.businessName}
                  {selected.lead.email ? ` · ${selected.lead.email}` : ""}
                </button>
              ) : null}
              {selected.meetLink ? (
                <a
                  className="block break-all text-sm text-[#1a73e8]"
                  href={selected.meetLink}
                  target="_blank"
                  rel="noreferrer"
                >
                  {selected.meetLink}
                </a>
              ) : (
                <p className="text-sm text-ink-700/70">Meet link appears after Calendar creates the event.</p>
              )}
              {selected.invitedEmails?.length ? (
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink-700/55">Invited</p>
                  <ul className="mt-1 space-y-1 text-sm text-ink-800">
                    {selected.invitedEmails.map((email) => (
                      <li key={email}>{email}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div>
                <p className="mb-2 text-xs uppercase tracking-wide text-ink-700/55">Send invite</p>
                <Input
                  type="text"
                  placeholder="guest@email.com"
                  value={guestEmail}
                  onChange={(event) => setGuestEmail(event.target.value)}
                />
                <p className="mt-1 text-xs text-ink-700/55">One email, or several separated by comma.</p>
                {inviteError ? <p className="mt-2 text-sm text-red-700">{inviteError}</p> : null}
                {inviteOk ? <p className="mt-2 text-sm text-emerald-700">{inviteOk}</p> : null}
                <Button className="mt-3 w-full" disabled={inviting || selected.status === "cancelled"} onClick={sendInvite}>
                  {inviting ? "Sending..." : "Send invitation"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-ink-700/70">
                {meetings.some((item) => item.status === "scheduled")
                  ? "Select a meeting to see details and invite someone manually."
                  : "No booked calls this week. When a client picks a slot, it lands here like Google Calendar."}
              </p>
              {weekMeetings.filter((item) => item.status === "cancelled").length ? (
                <p className="text-xs text-ink-700/55">
                  {weekMeetings.filter((item) => item.status === "cancelled").length} cancelled event
                  {weekMeetings.filter((item) => item.status === "cancelled").length === 1 ? "" : "s"} hidden from the
                  grid.
                </p>
              ) : null}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
