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

export interface BankTransferNotConfirmedEmailProps {
  name: string;
  reference: string;
  reason: string;
  subscribeUrl: string;
}

const text = { margin: "0 0 14px", fontSize: 15, lineHeight: "24px", color: "#2c2c2c" };

export default function BankTransferNotConfirmedEmail({
  name,
  reference,
  reason,
  subscribeUrl,
}: BankTransferNotConfirmedEmailProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>We could not confirm your transfer {reference}.</Preview>
      <Body style={{ backgroundColor: "#f5f0e8", fontFamily: "Arial, sans-serif", padding: 24 }}>
        <Container style={{ maxWidth: 560, backgroundColor: "#ffffff", borderRadius: 14 }}>
          <Section style={{ backgroundColor: "#1a2744", padding: "24px 32px" }}>
            <Text style={{ margin: 0, fontSize: 12, color: "#e8a93e" }}>
              Yoruba Indigenes&apos; Foundation
            </Text>
            <Heading style={{ margin: "8px 0 0", fontSize: 24, color: "#ffffff" }}>
              We couldn&apos;t confirm your transfer
            </Heading>
          </Section>
          <Section style={{ padding: "24px 32px" }}>
            <Text style={text}>Dear {name},</Text>
            <Text style={text}>
              We could not confirm the bank transfer with reference <strong>{reference}</strong>.
            </Text>
            <Text style={{ ...text, backgroundColor: "#f5e6cb", padding: 14, borderRadius: 8 }}>
              {reason}
            </Text>
            <Text style={text}>
              Nothing has been lost. Sign in to start a new payment, or contact us and we will sort
              it out with you.
            </Text>
            <Button
              href={subscribeUrl}
              style={{
                backgroundColor: "#1a2744",
                color: "#ffffff",
                padding: "12px 22px",
                borderRadius: 8,
                fontWeight: "bold",
              }}
            >
              Go to my account
            </Button>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

BankTransferNotConfirmedEmail.PreviewProps = {
  name: "Adebola Balogun",
  reference: "YIF-BT-7K3F9Q",
  reason: "No transfer with this reference has arrived.",
  subscribeUrl: "https://www.yifww.org/subscribe",
} satisfies BankTransferNotConfirmedEmailProps;
