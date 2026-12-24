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
        <p className="mt-3 text-sm text-muted-foreground">Last updated: December 2026. This is product copy for the Fanecto frontend and has not been legally reviewed.</p>
        <div className="mt-10 space-y-8 text-sm leading-relaxed text-foreground/90">
          <Section title="1. Introduction">
            Fanecto is a housing marketplace that helps people discover homes, request physical inspections, connect with roommates and complete certain payments. By using Fanecto you agree to these terms.
          </Section>
          <Section title="2. Accounts">
            You must provide accurate information and keep your login secure. Account types include student, apartment seeker, landlord, agent and inspector. Admin accounts are provisioned internally and are not available via public registration.
          </Section>
          <Section title="3. Listings">
            Landlords and verified agents are responsible for the accuracy of property information, photos and availability. Fanecto may review, reject, suspend or remove listings that violate these terms or appear fraudulent.
          </Section>
          <Section title="4. Verification and trust signals">
            Identity checks, business document review and Fanecto Verified status are trust signals. They do not constitute legal verification of property ownership or title. Users must perform their own legal due diligence.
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
