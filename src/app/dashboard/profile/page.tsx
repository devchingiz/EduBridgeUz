import type { Metadata } from "next";
import Link from "next/link";

import { GateBanner } from "@/components/dashboard/gate-banner";
import { ProfileHero } from "@/components/dashboard/profile-hero";
import { Button } from "@/components/ui/button";
import { getWorkspaceStatus, requireUser } from "@/lib/auth/dal";
import { COUNTRY_OPTIONS } from "@/lib/data/countries";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = {
  title: "Profile",
  robots: { index: false, follow: false },
};

export default async function ProfilePage() {
  const session = await requireUser();
  const status = await getWorkspaceStatus(session.user);
  const profile = status.profile;
  const completionPercent = Math.round(
    [
      Boolean(profile?.nationality),
      Boolean(profile?.residenceCountry),
      Boolean(profile?.targetDegree),
      Boolean(profile?.fieldsOfStudy.length),
    ].filter(Boolean).length * 25,
  );

  return (
    <div className="space-y-6">
      <ProfileHero
        user={session.user}
        profile={profile}
        completionPercent={completionPercent}
        profileComplete={status.profileComplete}
        canUseWorkspace={status.canUseWorkspace}
      />

      <GateBanner status={status} />

      {status.canUseWorkspace ? (
        <div id="profile-form" className="scroll-mt-24">
          <ProfileForm
            isMinor={status.isMinor}
            countryOptions={COUNTRY_OPTIONS}
            defaults={{
              name: session.user.name,
              nationality: profile?.nationality ?? "",
              residenceCountry: profile?.residenceCountry ?? "",
              currentDegree: profile?.currentDegree ?? "",
              targetDegree: profile?.targetDegree ?? "",
              fieldsOfStudy: profile?.fieldsOfStudy ?? [],
              englishTest: profile?.englishTest ?? "",
              englishScore: profile?.englishScore ?? "",
              budgetAmount: profile?.budgetAmount?.toString() ?? "",
              budgetCurrency: profile?.budgetCurrency ?? "",
              guardianName: profile?.guardianName ?? "",
              guardianEmail: profile?.guardianEmail ?? "",
            }}
          />
        </div>
      ) : (
        <div className="surface-card p-5 sm:p-6">
          <h2 className="text-sm font-semibold">Your profile is locked</h2>
          <p className="text-muted-foreground mt-2 max-w-prose text-[13px] leading-6">
            A parent or guardian must approve your account before you can add
            study preferences.
          </p>
          <Button asChild variant="outline" className="mt-4">
            <Link href="/dashboard/guardian-consent">
              Open guardian consent
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
