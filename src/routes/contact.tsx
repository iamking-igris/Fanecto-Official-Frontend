import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { submitContact } from "@/api/services/contact";
import { toast } from "sonner";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/contact")({ component: ContactPage });

function ContactPage() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  return (
    <PublicShell>
      <div className="mx-auto max-w-xl px-4 py-12 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Contact</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">Get in touch</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Questions about listings, inspections or your account? Send a message and our team will respond.
        </p>
        {sent ? (
          <div className="mt-8 rounded-2xl bg-card p-6 shadow-[var(--shadow-border)]">
            <p className="font-semibold">Message received</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Your enquiry has been saved. Our team will respond to the email address you provided. For account-specific issues, sign in and open Help & Support for ticket tracking.
            </p>
            <Button className="mt-4" variant="outline" onClick={() => setSent(false)}>Send another</Button>
          </div>
        ) : (
          <form
            className="mt-8 space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (loading) return;
              const data = new FormData(e.currentTarget);
              setLoading(true);
              try {
                await submitContact({
                  name: String(data.get("name") ?? "").trim(),
                  email: String(data.get("email") ?? "").trim(),
                  topic: String(data.get("topic") ?? "").trim(),
                  message: String(data.get("message") ?? "").trim(),
                });
                setSent(true);
                toast.success("Enquiry received.");
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Could not save your enquiry. Try again.");
              } finally {
                setLoading(false);
              }
            }}
          >
            <div>
              <Label htmlFor="name">Full name</Label>
              <Input id="name" name="name" autoComplete="name" minLength={2} maxLength={120} required className="mt-1.5" placeholder="Your name" />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" autoComplete="email" maxLength={320} required className="mt-1.5" placeholder="you@email.com" />
            </div>
            <div>
              <Label htmlFor="topic">Topic</Label>
              <Input id="topic" name="topic" minLength={3} maxLength={180} required className="mt-1.5" placeholder="e.g. Inspection, listing, payment" />
            </div>
            <div>
              <Label htmlFor="msg">Message</Label>
              <Textarea id="msg" name="message" minLength={5} maxLength={5000} required className="mt-1.5" rows={5} placeholder="How can we help?" />
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              We use your contact details to respond to your enquiry. Do not include passwords, identity documents or payment details. <Link to="/privacy" className="underline">Privacy policy</Link>.
            </p>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Sending…" : "Send message"}
            </Button>
          </form>
        )}
      </div>
    </PublicShell>
  );
}
