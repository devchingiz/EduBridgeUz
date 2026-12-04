import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/dal";
import { findToken } from "@/lib/auth/tokens";
import { getBootstrapAdminEmails } from "@/lib/env";
import { isAdminPanelRole } from "@/lib/auth/roles";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResendVerificationForm } from "@/components/auth/resend-verification-form";
import { Button } from "@/components/ui/button";
import { VerifyTokenForm } from "./verify-forms";

export const metadata: Metadata = {
  title: "Verify your email",
  robots: { index: false, follow: false },
};

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const isAdminVerificationFlow = Boolean(
    user &&
    (isAdminPanelRole(user.role) ||
      getBootstrapAdminEmails().includes(user.email)),
  );

  if (!params.token && !isAdminVerificationFlow) {
    redirect(user ? "/dashboard" : "/login");
  }

  const tokenRecord = params.token
    ? await findToken(params.token, "EMAIL_VERIFICATION")
    : null;

  if (tokenRecord?.user.emailVerifiedAt) {
    redirect("/dashboard");
  }
  if (params.token && !tokenRecord && user && !isAdminVerificationFlow) {
    redirect("/dashboard");
  }

  if (tokenRecord) {
    return (
      <AuthShell
        title="Confirm your email"
        description={`This confirms ${tokenRecord.user.email} and finishes setting up your account.`}
        footer={
          <p className="text-muted-foreground text-[13px] leading-6">
            The link can be used once and expires in 24 hours.
          </p>
        }
      >
        <VerifyTokenForm token={params.token ?? ""} />
      </AuthShell>
    );
  }

  if (params.token) {
    return (
      <AuthShell
        title="This link is not valid"
        description="The verification link has expired or has already been used. Sign in and request a new one."
        footer={
          <p className="text-muted-foreground text-[13px] leading-6">
            <Link
              href="/login"
              className="text-foreground font-medium underline underline-offset-2"
            >
              Go to sign in
            </Link>
          </p>
        }
      >
        {user && isAdminVerificationFlow ? <ResendVerificationForm /> : null}
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Confirm administrator email"
      description={
        user
          ? `Administrator access requires confirming ${user.email}. Open the email link, then confirm it on this page.`
          : "Open the administrator confirmation link from your email. After confirming, sign in to access administrator tools."
      }
      footer={
        <div className="text-muted-foreground space-y-3 text-[13px] leading-6">
          <p>
            Student accounts do not need email confirmation. Administrator links
            expire after 24 hours.
          </p>
          <p>
            Already verified?{" "}
            <Link
              href="/login"
              className="text-foreground font-medium underline underline-offset-2"
            >
              Sign in
            </Link>
          </p>
        </div>
      }
    >
      <div className="space-y-4">
        {user ? (
          <ResendVerificationForm />
        ) : (
          <Button asChild className="w-full">
            <Link href="/login">Sign in to resend the link</Link>
          </Button>
        )}
      </div>
    </AuthShell>
  );
}
