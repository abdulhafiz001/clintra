import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { KeyRound, ShieldCheck } from "lucide-react";

type ResetPasswordPageProps = {
  params: Promise<{
    token: string;
  }>;
};

export default async function ResetPasswordPage({ params }: ResetPasswordPageProps) {
  const { token } = await params;

  return (
    <AuthSplitLayout
      eyebrow="Secure reset"
      asideTitle="Choose a strong password for your clinic account."
      asideDescription="After reset you can sign in with your email and new password. Links expire for your security."
      bullets={[
        { label: "Encrypted password storage", Icon: ShieldCheck },
        { label: "One-time use reset tokens", Icon: KeyRound },
      ]}
    >
      <Card className="shadow-card border-border">
        <CardHeader className="space-y-1 pb-2">
          <CardTitle className="font-display text-2xl">Choose a new password</CardTitle>
          <CardDescription>Your new password must be at least 8 characters.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-2">
          <ResetPasswordForm token={token} />
          <ButtonLink href="/login" variant="ghost" className="h-auto px-0 text-sm font-semibold">
            Back to login
          </ButtonLink>
        </CardContent>
      </Card>
    </AuthSplitLayout>
  );
}
