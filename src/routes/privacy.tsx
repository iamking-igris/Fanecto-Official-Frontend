import { createFileRoute } from "@tanstack/react-router";
import { PublicShell } from "@/components/layout/public-shell";

export const Route = createFileRoute("/privacy")({ component: PrivacyPage });

function PrivacyPage() {
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Legal</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">Privacy policy</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated: 31 December 2026. This policy explains how Fanecto handles personal information.</p>
        <div className="mt-10 space-y-8 text-sm leading-relaxed">
          <Section title="Information we collect">
            Account details (name, email, phone, role), listing and property information, verification documents (reviewed privately), transaction records, messages on the platform, and support requests.
          </Section>
          <Section title="How we use information">
            To operate the marketplace, process verification and inspections, facilitate payments, prevent fraud, improve the product, and respond to support requests.
          </Section>
          <Section title="Why we process personal information">
            We process information needed to provide requested marketplace services, meet applicable obligations and protect users against fraud, with consideration for individual privacy rights. Where consent is required, we request it separately; accepting a privacy notice alone does not grant consent.
          </Section>
          <Section title="Public contact enquiries">
            When you submit our Contact form, we store your name, email address, topic and message so authorised administrators can review your enquiry and resolve it. We retain reply history for support and accountability and use our email delivery provider to send replies to the address you supplied. Do not include identity documents, passwords or payment details in the form. Contact enquiries and replies are retained as necessary for support and applicable obligations; you can request correction or deletion using the Contact page.
          </Section>
          <Section title="Google sign-in">
            If you choose to continue with Google, we receive the account identifier, email address, name and email-verification information needed to authenticate you and connect your Fanecto account. We request only basic sign-in and profile information, not access to your Gmail, Drive or contacts. Google handles its own sign-in and consent screen. We keep the account identifier and related account details for sign-in; temporary sign-in records expire and are removed. Google tokens are not retained. Connecting Google does not replace Fanecto's separate identity or property review.
          </Section>
          <Section title="Verification documents">
            Fanecto manually reviews evidence to assess identity and authority and reduce fraud. Landlords, agents and inspectors submit NIMC-issued identity evidence; landlords also submit ownership or authority evidence for each property, and agents submit property-specific authorisation and CAC registration evidence only when operating as a registered business. Students and apartment seekers are not required to submit identity documents for routine account review. Historical submissions remain private and subject to applicable retention and deletion procedures. Inspectors must also complete onboarding and training. Submit only necessary details, redact unrelated personal information, and never enter a raw NIN in the verification form. Documents are stored privately, not displayed on public profiles, and accessible to authorised reviewers through time-limited links. Fanecto records decisions and document access for accountability. Manual document review is not official NIMC authentication or legal title verification.
          </Section>
          <Section title="Rental chat screening">
            We automatically check student–landlord rental text, agreement notes, attachment captions and filenames
            to detect off-platform contact and payment requests. Automated photo text extraction and voice-note
            transcription are temporarily paused.
            Blocked content is not delivered. Uploaded files use private storage. The moderation history keeps
            limited, masked excerpts, identifiers, reasons, decisions and appeals for authorized review, not full
            transcripts. Checks can miss details or make mistakes. Appeal in Messages or contact Support.
          </Section>
          <Section title="Sharing">
            We share information with payment processors as needed to complete transactions, with inspectors for booked visits, and when required by law. Private verification evidence is processed using our hosting and storage providers for review and security. It is not shared with other marketplace users or sent in notification messages. If an external identity verification provider is introduced, we will explain its use and required permissions before processing. We do not sell personal information.
          </Section>
          <Section title="Sign-in protection and security monitoring">
            Fanecto uses short-lived, keyed fingerprints of network and sign-in identifiers to limit repeated authentication attempts. We keep aggregate security activity counts for seven days to detect operational issues and abuse, including rejected sign-ins and blocked requests. These monitoring counters do not include passwords, authentication tokens, raw IP addresses or email addresses. Other account and hosting records may have different retention requirements.
          </Section>
          <Section title="Security and retention">
            Verification documents and decisions are retained only as necessary for trust review, fraud prevention, dispute resolution and applicable legal obligations. We limit access to authorised reviewers. You may request deletion or correction through Settings or Help & Support; some records may need to be retained for legitimate legal or dispute purposes. No storage or review system is risk-free.
          </Section>
          <Section title="Your choices">
            You may request access to your personal information, correction of inaccurate data, deletion, restriction or objection where applicable, and review of a verification decision through Help & Support. If you are under 18, contact Help & Support before submitting identity evidence so any required parent or legal guardian authorisation can be arranged. Do not upload identity evidence through the adult self-service form. You may also contact the Nigeria Data Protection Commission about a privacy concern.
          </Section>
          <Section title="Contact">
            Privacy questions can be sent via the Contact page or Help & Support when signed in.
          </Section>
        </div>
      </article>
    </PublicShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-2 text-muted-foreground">{children}</p>
    </section>
  );
}
