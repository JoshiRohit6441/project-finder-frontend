import type { ThreadMessage } from "../types";

export type MailItem = ThreadMessage & {
  threadId?: string;
  leadId?: string;
  lead?: { businessName: string; email: string; phone?: string } | null;
};

export function visibleMailBody(text: string) {
  const raw = String(text || "").replace(/\r\n/g, "\n");
  const withoutQuote = raw.split(/\nOn .{8,160}(?:\n\S.{0,80})?\s*wrote:\s*\n/i)[0];
  const withoutOriginal = withoutQuote.split(/\n-{5,} ?Original Message ?-{5,}/i)[0];
  const withoutFooter = withoutOriginal.split(/\n---\nIf you prefer not to receive/)[0];
  const cleaned = withoutFooter
    .split("\n")
    .filter((line) => !line.startsWith(">"))
    .join("\n")
    .trim();
  if (cleaned) return cleaned;
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith(">") && !/^On .+wrote:$/i.test(line))
    .slice(0, 12)
    .join("\n")
    .trim();
}

export function stripSlotTable(text: string) {
  return String(text || "").split(/\nAvailable slots —/)[0].trim();
}

export function visibleThreadMessages<T extends { status?: string }>(items: T[]) {
  return items.filter((item) => item.status !== "draft");
}

export function mailSnippet(text: string, length = 90) {
  const clean = visibleMailBody(text).replace(/\s+/g, " ").trim();
  if (clean.length <= length) return clean;
  return `${clean.slice(0, length).trim()}…`;
}

export function initials(name: string) {
  const parts = String(name || "")
    .replace(/@.*/, "")
    .split(/[\s._-]+/)
    .filter(Boolean);
  const letters = (parts[0]?.[0] || "?") + (parts[1]?.[0] || "");
  return letters.toUpperCase();
}

export function formatMailTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return date.toLocaleDateString([], { day: "numeric", month: "short" });
}

export function formatChatStamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function threadKey(item: MailItem) {
  return item.threadId || item.leadId || item._id;
}

export function groupMailThreads(items: MailItem[]) {
  const map = new Map<string, MailItem[]>();
  for (const item of items) {
    const key = threadKey(item);
    const list = map.get(key) || [];
    list.push(item);
    map.set(key, list);
  }
  return [...map.entries()]
    .map(([id, messages]) => {
      const ordered = [...messages].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      const visible = visibleThreadMessages(ordered);
      const latest = visible[visible.length - 1] || ordered[ordered.length - 1];
      const inbound = [...visible].reverse().find((item) => item.direction === "inbound") || visible[0] || latest;
      return {
        id,
        messages: visible,
        latest,
        subject: latest?.subject || "Conversation",
        name: latest?.lead?.businessName || inbound?.from || latest?.to || "Lead",
        email: latest?.lead?.email || inbound?.from || latest?.to || "",
        phone: latest?.lead?.phone || "",
        leadId: latest?.leadId,
      };
    })
    .sort((a, b) => new Date(b.latest.createdAt).getTime() - new Date(a.latest.createdAt).getTime());
}
