import { useEffect, useRef } from "react";
import { formatChatStamp, initials, visibleMailBody, type MailItem } from "../../lib/mail";

type Props = {
  subject: string;
  messages: MailItem[];
};

export function GmailThread({ subject, messages }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = scrollerRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages.length, messages[messages.length - 1]?._id]);

  if (!messages.length) {
    return <p className="px-6 py-16 text-center text-sm text-ink-700/70">Select a conversation.</p>;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      <div className="shrink-0 border-b border-sand-200 px-5 py-4">
        <h2 className="font-serif text-xl text-ink-900">{subject.replace(/^Re:\s*/i, "")}</h2>
        <p className="mt-1 text-xs text-ink-700/60">{messages.length} messages</p>
      </div>
      <div ref={scrollerRef} className="scrollbar-thin min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {messages.map((item) => (
          <article key={item._id} className="rounded-xl border border-sand-200 bg-sand-50/60 p-4">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#c2e7ff] text-xs font-semibold text-ink-900">
                {initials(item.from)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-ink-900">
                    {item.from}
                    <span className="ml-2 font-normal text-ink-700/55">
                      {item.direction === "inbound" ? "client" : "you"}
                    </span>
                  </p>
                  <p className={item.status === "failed" ? "text-xs text-red-700" : "text-xs text-ink-700/55"}>
                    {formatChatStamp(item.createdAt)}
                    {item.direction === "outbound" ? ` · ${item.providerStatus || item.status}` : ""}
                  </p>
                </div>
                <p className="mt-0.5 text-xs text-ink-700/70">to {item.to}</p>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-ink-800">
                  {visibleMailBody(item.bodyText) || item.subject}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
