import { createFileRoute } from "@tanstack/react-router";
import { PublicShell } from "@/components/layout/public-shell";
import { formatPlatformFeeLabel } from "@/lib/fanecto/platform-config";
import { usePlatformConfig } from "@/lib/fanecto/use-platform-config";

export const Route = createFileRoute("/terms")({ component: TermsPage });

function TermsPage() {
  const fee = formatPlatformFeeLabel(usePlatformConfig().platformFeePct);
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-4 py-12 sm:py-16 prose-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Legal</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">Terms of use</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated: 30 December 2026.</p>
        <div className="mt-10 space-y-8 text-sm leading-relaxed text-foreground/90">
          <Section title="1. Introduction">
            Fanecto is a housing marketplace that helps people discover homes, request physical inspections, connect with roommates and complete certain payments. By using Fanecto you agree to these terms.
          </Section>
          <Section title="2. Accounts">
            You must provide accurate information and keep your login secure. Account types include student, apartment seeker, landlord, agent and inspector. Admin accounts are provisioned internally and are not available via public registration. If you are under 18, involve your parent or legal guardian in any arrangement requiring their authorisation.
          </Section>
          <Section title="3. Listings">
            Landlords and agents must obtain identity approval and submit proof of ownership or property-specific authority before a listing can be published. You may prepare drafts while verification is pending. You are responsible for accurate property information, photos, availability and your continuing authority to list. Fanecto may pause or remove listings when approval is withdrawn or management changes.
          </Section>
          <Section title="4. Verification and trust signals">
            Fanecto reviews identity and property evidence manually. Landlords must submit NIMC identity evidence and property ownership or authority evidence. Agents must submit NIMC identity evidence, property-specific authorisation, and CAC registration evidence only if operating as a registered business. Students and apartment seekers do not require routine manual identity-document approval. Account security, account standing, rental and inspection rules remain in effect. Under-18 users must involve a parent or legal guardian in arrangements requiring their authorisation; contact Help & Support for assistance. Providers and inspectors who need guardian-assisted review must contact Help & Support before submitting documents. Inspectors must complete identity checks, onboarding and training and remain subject to monitoring. Pending, rejected or revoked providers cannot publish, initiate new rental negotiations or payment requests, or accept new management work. Existing paid transactions, tenancy records, support, disputes and appropriate communications remain available. Fanecto may request further information, reject or revoke approval; users can request review through Help & Support. Identity approval, property-authority review and the Fanecto Verified badge are separate trust signals, not official authentication of identity or legal title. Users must perform their own legal due diligence.
          </Section>
          <Section title="5. Inspections">
            Inspections are physical visits that produce condition reports. They are not legal due diligence, ownership guarantees or safety certifications. {/* LEGAL REVIEW: inspection chat now opens before payment; sentence about unlock-after-payment needs lawyer update */}
            Communication with an inspector unlocks after successful payment of the inspection fee.
          </Section>
          <Section title="6. Payments">
            Fanecto adds {fee} of the agreed rent to the tenant’s bill. Refundable caution fees are exempt. The provider keeps the agreed rent. Roommate connection costs ₦3,000 for the person connecting. Students pay the inspection quote. Fanecto deducts a 20% platform fee from the inspector’s payout. The fee applies to all quoted items except any exempt transport. The inspector receives 80% of the quote. Existing agreements and quotes retain their original totals. Fanecto does not operate a stored-value wallet.
          </Section>
          <Section title="7. Roommates">
            Roommate listings are free to post. Connecting costs ₦3,000. There are no roommate reviews. Use the feature for housing compatibility only.
          </Section>
          <Section title="8. Messaging">
            Keep rental chats and payments on Fanecto so both parties can track rent and reduce the risk of scams.
            In student–landlord rental chats, do not exchange phone or WhatsApp numbers, social handles, external links,
            bank account details or instructions to contact or pay outside Fanecto. We screen message text, rent notes, attachment captions and filenames.
            Automated image and voice-note content checks are temporarily paused. The same rules apply to all attachments.
            Videos and documents are not accepted in these chats.
            Blocked student messages carry no strikes. Clear landlord violations can count automatically.
            Uncertain matches are blocked pending review without a strike.
            Four confirmed flags reset the flag counter and suspend landlord activity for 72 hours.
            The third suspension triggers a ban until an administrator restores access. Records, support and appeals
            remain accessible. To dispute a decision, open Account standing in Messages.
          </Section>
          <Section title="9. Prohibited use">
            Fraud, impersonation, unauthorized listings, harassment, and misuse of verification materials are prohibited and may lead to suspension.
          </Section>
          <Section title="10. Limitation of liability">
            Fanecto provides a marketplace and related tools. We do not guarantee outcomes of housing decisions, legal title, or the conduct of other users.
          </Section>
          <Section title="11. Contact">
            For questions about these terms, use the Contact page or signed-in Help & Support.
          </Section>
        </div>
      </article>
    </PublicShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-semibold text-foreground">{title}</h2>
      <p className="mt-2 text-muted-foreground">{children}</p>
    </section>
  );
}
