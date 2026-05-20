import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

type Props = {
  name: string;
  verifyUrl: string;
};

export function WelcomeVerifyEmail({ name, verifyUrl }: Props) {
  const display = name.trim() || "there";

  return (
    <Html>
      <Head />
      <Preview>Welcome to Clintra — verify your email to get started.</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Heading style={brand}>Clintra</Heading>
            <Text style={tag}>Care. Connect. Clintra.</Text>
          </Section>
          <Section style={body}>
            <Heading style={h2}>Welcome aboard</Heading>
            <Text style={paragraph}>Hi {display},</Text>
            <Text style={paragraph}>
              Thanks for creating a Clintra account. Verify your email to activate your workspace and continue onboarding.
            </Text>
            <Button href={verifyUrl} style={button}>
              Verify email
            </Button>
            <Text style={muted}>This link expires in 24 hours.</Text>
            <Text style={small}>
              If the button does not work, paste this URL into your browser: <a href={verifyUrl}>{verifyUrl}</a>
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
const muted = { color: "#64748b", fontSize: "13px", lineHeight: "22px", margin: "0 0 12px" };
const small = { color: "#64748b", fontSize: "12px", lineHeight: "20px", margin: "0", wordBreak: "break-all" as const };
const button = {
  backgroundColor: "#00c9a7",
  color: "#1a2b5f",
  padding: "12px 20px",
  borderRadius: "8px",
  fontWeight: 700,
  textDecoration: "none",
  display: "inline-block",
  marginBottom: "16px",
};
const footer = { backgroundColor: "#f7f9fc", padding: "16px 28px" };
const footerText = { color: "#64748b", fontSize: "12px", margin: 0, textAlign: "center" as const };

export default WelcomeVerifyEmail;
