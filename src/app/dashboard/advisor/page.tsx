import type { Metadata } from "next";
import { Sparkles } from "lucide-react";

import { AdvisorClient } from "@/components/advisor/advisor-client";
import { PageHeader } from "@/components/dashboard/page-header";
import { GateBanner } from "@/components/dashboard/gate-banner";
import { getWorkspaceStatus, requireUser } from "@/lib/auth/dal";
import { getAdvisorConfig, getAdvisorStatus } from "@/lib/advisor/config";
import {
  getAdvisorConversation,
  listAdvisorConversations,
} from "@/lib/advisor/service";
import { advisorIdSchema } from "@/lib/advisor/validation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI Advisor",
  robots: { index: false, follow: false },
};

export default async function AdvisorPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const session = await requireUser();
  const [{ c }, workspaceStatus] = await Promise.all([
    searchParams,
    getWorkspaceStatus(session.user),
  ]);
  const status = getAdvisorStatus();
  const config = status.enabled ? getAdvisorConfig() : null;
  const conversationId = advisorIdSchema.safeParse(c);

  const conversations = workspaceStatus.canUseWorkspace
    ? await listAdvisorConversations(session.user.id)
    : [];
  const initialConversation =
    workspaceStatus.canUseWorkspace && conversationId.success
      ? await getAdvisorConversation(session.user.id, conversationId.data)
      : null;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Your study copilot"
        title="AI Advisor"
        description="Get workspace-aware guidance with source citations. Verify important admissions and funding details with the official provider."
        icon={Sparkles}
      />

      <GateBanner status={workspaceStatus} />

      {!status.enabled ? (
        <div
          role="status"
          className="border-warning/30 bg-warning/10 text-foreground rounded-2xl border px-4 py-3 text-sm leading-6"
        >
          {status.reason === "missing_key"
            ? "The AI Advisor is currently unavailable because its provider is not configured on this server."
            : "The AI Advisor is currently unavailable because its provider configuration needs attention."}
        </div>
      ) : null}

      <AdvisorClient
        initialConversations={conversations}
        initialConversation={initialConversation}
        status={status}
        maxInputChars={config?.maxInputChars ?? 4_000}
        workspaceUnlocked={workspaceStatus.canUseWorkspace}
      />
    </div>
  );
}
