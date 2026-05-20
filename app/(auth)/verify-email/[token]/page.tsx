import { CheckCircle, XCircle } from "lucide-react";
import { redirect } from "next/navigation";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { connectToDatabase } from "@/lib/db/connect";
import { getOnboardingPath } from "@/lib/auth/redirects";
import { User } from "@/models/User";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

type VerifyTokenPageProps = {
  params: Promise<{
    token: string;
  }>;
};

export default async function VerifyTokenPage({ params }: VerifyTokenPageProps) {
  const { token } = await params;
  await connectToDatabase();

  const user = await User.findOne({
    emailVerificationToken: token,
    emailVerificationExpiry: { $gt: new Date() },
  });

  if (!user) {
    return <VerificationResult success={false} />;
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpiry = undefined;
  await user.save();

  const onboardingPath = getOnboardingPath(user.role);
  redirect(`/login?callbackUrl=${encodeURIComponent(onboardingPath)}`);
}

function VerificationResult({ success }: { success: boolean }) {
  const Icon = success ? CheckCircle : XCircle;

  return (
    <AuthSplitLayout
      eyebrow="Email verification"
      asideTitle={success ? "You are verified and ready to continue." : "That link is no longer valid."}
      asideDescription={
        success
          ? "Sign in to finish onboarding and publish your booking page."
          : "Request a fresh verification email from the verify screen and try again within 24 hours."
      }
    >
      <Card className="shadow-card border-border text-center">
        <CardHeader className="space-y-2">
          <div
            className={
              success
                ? "bg-primary/10 text-primary mx-auto flex size-16 items-center justify-center rounded-full"
                : "bg-destructive/10 text-destructive mx-auto flex size-16 items-center justify-center rounded-full"
            }
          >
            <Icon className="size-8" />
          </div>
          <CardTitle className="font-display text-2xl">
            {success ? "Email verified" : "Verification link invalid"}
          </CardTitle>
          <CardDescription className="text-balance">
            {success
              ? "Your account is active. You can continue setting up Clintra."
              : "This verification link is invalid or has expired. Request a new email and try again."}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <ButtonLink href={success ? "/login" : "/verify-email"} className="w-full sm:w-auto">
            {success ? "Go to login" : "Request a new link"}
          </ButtonLink>
        </CardContent>
        <CardFooter className="flex justify-center pt-0">
          <ButtonLink href="/" variant="link" className="text-sm">
            Back to home
          </ButtonLink>
        </CardFooter>
      </Card>
    </AuthSplitLayout>
  );
}
