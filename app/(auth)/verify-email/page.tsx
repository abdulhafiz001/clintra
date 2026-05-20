import { Suspense } from "react";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { VerifyEmailCard } from "@/components/auth/VerifyEmailCard";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { Inbox, MailCheck } from "lucide-react";

export default function VerifyEmailPage() {
  return (
    <AuthSplitLayout
      eyebrow="Almost there"
      asideTitle="Confirm your email to unlock onboarding."
      asideDescription="We use verification to protect clinics and patients from fake accounts. You can resend the link anytime."
      bullets={[
        { label: "Secure activation link", Icon: MailCheck },
        { label: "Resume setup after you verify", Icon: Inbox },
      ]}
    >
      <Suspense fallback={<LoadingSkeleton className="w-full" rows={5} />}>
        <VerifyEmailCard />
      </Suspense>
    </AuthSplitLayout>
  );
}
