import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, ShieldCheck } from "lucide-react";

export default function ForgotPasswordPage() {
  return (
    <AuthSplitLayout
      eyebrow="Account recovery"
      asideTitle="Get back into your Clintra workspace."
      asideDescription="We send a time-limited link so you can set a new password without exposing your credentials."
      bullets={[
        { label: "Secure, expiring reset links", Icon: ShieldCheck },
        { label: "Delivered to your account email", Icon: Mail },
      ]}
    >
      <Card className="shadow-card border-border">
        <CardHeader className="space-y-1 pb-2">
          <CardTitle className="font-display text-2xl">Reset your password</CardTitle>
          <CardDescription>
            Enter your account email and we will send a secure reset link if the account exists.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-2">
          <ForgotPasswordForm />
          <ButtonLink href="/login" variant="ghost" className="h-auto px-0 text-sm font-semibold">
            Back to login
          </ButtonLink>
        </CardContent>
      </Card>
    </AuthSplitLayout>
  );
}
