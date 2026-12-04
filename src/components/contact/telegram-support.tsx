import { ArrowUpRight, LifeBuoy, Send } from "lucide-react";
import Link from "next/link";

export const TELEGRAM_CHANNEL = {
  label: "Official Telegram Channel",
  username: "@EducationBridgeUz",
  href: "https://t.me/EducationBridgeUz",
} as const;

export const TELEGRAM_ADMIN = {
  label: "Contact Administrator",
  username: "@chingizsobirjonov",
  href: "https://t.me/chingizsobirjonov",
} as const;

export function TelegramSupportCompact() {
  return (
    <section className="border-border/80 bg-card/70 rounded-2xl border p-3">
      <div className="flex items-center gap-2">
        <span className="bg-primary/10 text-primary grid size-7 place-items-center rounded-lg">
          <LifeBuoy aria-hidden="true" className="size-3.5" />
        </span>
        <div>
          <p className="text-[11.5px] font-semibold">Need a hand?</p>
          <p className="text-muted-foreground text-[10px]">
            Updates and direct support on Telegram.
          </p>
        </div>
      </div>
      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
        {[TELEGRAM_CHANNEL, TELEGRAM_ADMIN].map((contact) => (
          <a
            key={contact.href}
            href={contact.href}
            target="_blank"
            rel="noopener noreferrer"
            className="border-border/80 text-muted-foreground hover:border-primary/25 hover:bg-primary/5 hover:text-primary inline-flex min-w-0 items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[10.5px] font-medium transition-all duration-200 hover:-translate-y-px"
          >
            <Send aria-hidden="true" className="size-3 shrink-0" />
            <span className="truncate">
              {contact === TELEGRAM_CHANNEL ? "Channel" : "Admin"}
            </span>
            <ArrowUpRight aria-hidden="true" className="size-3 shrink-0" />
          </a>
        ))}
      </div>
      <Link
        href="/contact"
        className="text-muted-foreground hover:text-primary mt-2 inline-flex items-center gap-1 text-[10.5px] transition-colors"
      >
        More contact options
        <ArrowUpRight aria-hidden="true" className="size-3" />
      </Link>
    </section>
  );
}
