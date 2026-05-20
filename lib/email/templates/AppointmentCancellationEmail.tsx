import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

type Props = {
  recipientName: string;
  doctorName: string;
  dateLabel: string;
  timeRange: string;
  isPatient: boolean;
};

export function AppointmentCancellationEmail({
  recipientName,
  doctorName,
  dateLabel,
  timeRange,
  isPatient,
}: Props) {
  const preview = isPatient
    ? `Your visit with ${doctorName} on ${dateLabel} was cancelled.`
    : `Appointment cancelled: ${recipientName} — ${dateLabel}.`;

  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Heading style={brand}>Clintra</Heading>
            <Text style={tag}>Care. Connect. Clintra.</Text>
          </Section>
          <Section style={body}>
            <Heading style={h2}>Appointment cancelled</Heading>
            <Text style={paragraph}>{isPatient ? `Hi ${recipientName},` : `Hello,`}</Text>
            <Text style={paragraph}>
              {isPatient ? (
                <>
                  Your appointment with <strong>{doctorName}</strong> on <strong>{dateLabel}</strong> ({timeRange}) has been
                  cancelled. If you still need care, please book anew time on their Clintra page.
                </>
              ) : (
                <>
                  The appointment for <strong>{recipientName}</strong> on <strong>{dateLabel}</strong> ({timeRange}) with{" "}
                  <strong>{doctorName}</strong> has been cancelled.
                </>
              )}
            </Text>
          </Section>
          <Section style={footer}>
            <Text style={footerText}>© Clintra · Built for Nigerian healthcare</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const main = { backgroundColor: "#f7f9fc", fontFamily: "Inter, system-ui, sans-serif" };
const container = {
  maxWidth: "560px",
  margin: "0 auto",
  backgroundColor: "#ffffff",
  borderRadius: "12px",
  overflow: "hidden" as const,
  border: "1px solid #e2e8f0",
};
const header = { backgroundColor: "#1a2b5f", padding: "24px 28px" };
const brand = { color: "#ffffff", margin: 0, fontSize: "22px" };
const tag = { color: "#b8e8df", margin: "8px 0 0", fontSize: "13px" };
const body = { padding: "28px" };
const h2 = { color: "#1a2b5f", fontSize: "22px", margin: "0 0 16px" };
const paragraph = { color: "#334155", fontSize: "15px", lineHeight: "24px", margin: "0 0 16px" };
const footer = { backgroundColor: "#f7f9fc", padding: "16px 28px" };
const footerText = { color: "#64748b", fontSize: "12px", margin: 0, textAlign: "center" as const };

export default AppointmentCancellationEmail;
