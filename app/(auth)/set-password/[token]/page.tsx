import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { SetPasswordForm } from "@/components/auth/SetPasswordForm";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { KeyRound, ShieldCheck } from "lucide-react";

type SetPasswordPageProps = {
  params: Promise<{ token: string }>;
};

export default async function SetPasswordPage({ params }: SetPasswordPageProps) {
  const { token } = await params;

  return (
    <AuthSplitLayout
      eyebrow="Account setup"
      asideTitle="Set your password to activate your Clintra account."
      asideDescription="Your invitation link is unique to you and expires after 72 hours."
      bullets={[
        { label: "Encrypted password storage", Icon: ShieldCheck },
        { label: "One-time setup link", Icon: KeyRound },
      ]}
    >
      <Card className="shadow-card border-border">
        <CardHeader className="space-y-1 pb-2">
          <CardTitle className="font-display text-2xl">Set your password</CardTitle>
          <CardDescription>Choose a password of at least 8 characters.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-2">
          <SetPasswordForm token={token} />
          <ButtonLink href="/login" variant="ghost" className="h-auto px-0 text-sm font-semibold">
            Back to login
          </ButtonLink>
        </CardContent>
      </Card>
    </AuthSplitLayout>
  );
}
