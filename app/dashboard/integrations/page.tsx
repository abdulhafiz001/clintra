import { CheckCircle, CircleDashed } from "lucide-react";
import { getPaystackConfig } from "@/lib/integrations/paystack";

const integrations = [
  {
    name: "Paystack",
    description: "Subscription billing and card payments.",
    envs: ["PAYSTACK_SECRET_KEY", "NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY"],
  },
  {
    name: "Cloudinary",
    description: "Signed image uploads for logos, covers, and doctor photos.",
    envs: ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"],
  },
  {
    name: "Termii",
    description: "SMS reminders and booking notifications.",
    envs: ["TERMII_API_KEY", "TERMII_SENDER_ID"],
  },
];

function isConfigured(envs: string[]) {
  return envs.every((env) => Boolean(process.env[env]));
}

export default function IntegrationsPage() {
  const paystack = getPaystackConfig();

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-teal">Integrations</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-navy">Production Integrations</h1>
        <p className="mt-2 text-muted">Helpers are wired with graceful missing-env states. Secrets are never faked.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {integrations.map((integration) => {
          const configured = integration.name === "Paystack" ? paystack.isConfigured : isConfigured(integration.envs);
          const Icon = configured ? CheckCircle : CircleDashed;
          return (
            <article key={integration.name} className="rounded-xl border border-border bg-white p-6 shadow-card">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl font-bold text-navy">{integration.name}</h2>
                <Icon className={`size-5 ${configured ? "text-[#10b981]" : "text-muted"}`} />
              </div>
              <p className="mt-3 text-sm text-muted">{integration.description}</p>
              <p className="mt-4 text-xs font-bold uppercase tracking-wide text-muted">
                {configured ? "Configured" : "Missing env"}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
