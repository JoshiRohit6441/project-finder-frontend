import { useEffect, useRef } from "react";
import { formatChatStamp, initials, visibleMailBody, type MailItem } from "../../lib/mail";
import { cn } from "../../lib/cn";

type Props = {
  messages: MailItem[];
  selfName?: string;
  peerName?: string;
  subtitle?: string;
  className?: string;
  showChannel?: boolean;
};

export function WhatsAppThread({ messages, selfName = "You", peerName = "Lead", subtitle = "WhatsApp", className, showChannel }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = scrollerRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages.length]);

  if (!messages.length) {
    return <p className="px-4 py-10 text-center text-sm text-ink-700/70">No messages yet.</p>;
  }

  return (
    <div className={cn("flex h-[440px] flex-col bg-[#ece5dd]", className)}>
      <div className="flex shrink-0 items-center gap-3 bg-[#075e54] px-4 py-3 text-white">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-xs font-semibold">
          {initials(peerName)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{peerName}</p>
          <p className="text-xs text-white/70">{subtitle}</p>
        </div>
      </div>
      <div ref={scrollerRef} className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <div className="flex min-h-full flex-col justify-end gap-2">
          {messages.map((item) => {
            const mine = item.direction === "outbound";
            return (
              <div key={item._id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[86%] rounded-lg px-3 py-2 text-sm shadow-sm",
                    mine ? "rounded-tr-none bg-[#dcf8c6] text-[#111b21]" : "rounded-tl-none bg-white text-[#111b21]"
                  )}
                >
                  <p className="mb-1 text-[11px] font-medium text-[#075e54]">
                    {mine ? selfName : peerName}
                    {showChannel ? ` · ${item.channel === "email" ? "Email" : "WhatsApp"}` : ""}
                  </p>
                  <p className="whitespace-pre-wrap leading-5">{visibleMailBody(item.bodyText) || item.subject}</p>
                  <p className={cn("mt-1 text-right text-[10px]", item.status === "failed" ? "text-red-700" : "text-[#667781]")}>
                    {formatChatStamp(item.createdAt)}
                    {mine ? ` · ${item.providerStatus || item.status}` : ""}
                    {mine && item.status === "failed" && item.error ? ` — ${item.error}` : ""}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
