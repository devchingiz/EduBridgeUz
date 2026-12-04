import type { Metadata } from "next";
import { ArrowUpRight, MessagesSquare, Send, UsersRound } from "lucide-react";

import {
  TELEGRAM_ADMIN,
  TELEGRAM_CHANNEL,
} from "@/components/contact/telegram-support";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Contact EduBridge",
  description:
    "Join the official EduBridge Telegram community or contact the project administrator for help.",
};

const contacts = [
  {
    title: "Join Our Community",
    username: TELEGRAM_CHANNEL.username,
    href: TELEGRAM_CHANNEL.href,
    description:
      "Follow official announcements, product updates, university and scholarship news, and new educational opportunities.",
    action: "Join the official channel",
    icon: UsersRound,
    accent: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  {
    title: "Need Help? Contact Our Admin",
    username: TELEGRAM_ADMIN.username,
    href: TELEGRAM_ADMIN.href,
    description:
      "Ask questions, get technical assistance, report a problem, or share suggestions and feedback about EduBridge.",
    action: "Message the administrator",
    icon: MessagesSquare,
    accent: "bg-primary/10 text-primary",
  },
] as const;

export default function ContactPage() {
  return (
    <div className="section-shell">
      <div className="site-container">
        <div className="mx-auto max-w-5xl">
          <Badge variant="outline" className="gap-1.5">
            <Send aria-hidden="true" className="size-3" />
            Community &amp; support
          </Badge>
          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.035em] text-balance sm:text-4xl">
            Stay connected with EduBridge
          </h1>
          <p className="text-muted-foreground mt-3 max-w-2xl text-[15px] leading-7">
            Get the latest education updates or reach a real person when you
            need help with the platform.
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {contacts.map((contact) => {
              const Icon = contact.icon;
              return (
                <article
                  key={contact.href}
                  className="group border-border bg-card hover:border-primary/25 relative flex min-h-72 flex-col overflow-hidden rounded-3xl border p-6 shadow-[0_1px_2px_rgb(23_22_56/0.03),0_24px_50px_-40px_rgb(86_54_245/0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_55px_-38px_rgb(86_54_245/0.5)] sm:p-8"
                >
                  <div
                    aria-hidden="true"
                    className="from-primary/8 pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b to-transparent opacity-80"
                  />
                  <div className="relative">
                    <span
                      className={`grid size-12 place-items-center rounded-2xl ${contact.accent}`}
                    >
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <h2 className="mt-5 text-xl font-semibold tracking-[-0.025em]">
                      {contact.title}
                    </h2>
                    <p className="text-primary mt-1 text-sm font-medium">
                      {contact.username}
                    </p>
                    <p className="text-muted-foreground mt-3 text-sm leading-6">
                      {contact.description}
                    </p>
                  </div>
                  <a
                    href={contact.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-primary text-primary-foreground hover:bg-primary/92 focus-visible:ring-ring focus-visible:ring-offset-background mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-[0_10px_24px_-12px_rgb(86_54_245/0.75)] transition-all duration-200 hover:-translate-y-px hover:shadow-[0_16px_32px_-14px_rgb(86_54_245/0.8)] focus-visible:ring-2 focus-visible:ring-offset-2"
                  >
                    <Send aria-hidden="true" className="size-4" />
                    {contact.action}
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
