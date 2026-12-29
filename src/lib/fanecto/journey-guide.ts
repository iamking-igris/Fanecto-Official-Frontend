// Version and stage counts must match app/services/journey_guide.py.
export const GUIDE_VERSION = 1;
export type GuideRole = "student" | "seeker" | "landlord" | "agent";
export type GuideIcon = "home" | "search" | "message" | "inspection" | "check" | "payment" | "users" | "handshake" | "document" | "growth" | "building";
export interface GuideStep {
  title: string;
  body: string;
  icon: GuideIcon;
  flow: readonly [string, string];
  optional?: boolean;
}
export interface JourneyGuide {
  heading: string;
  description: string;
  steps: readonly GuideStep[];
}
export interface JourneyGuideStatus {
  role: string;
  version: number;
  required: boolean;
  total_steps: number;
  completed_steps: number;
  completed: boolean;
  completed_at: string | null;
}

const student: JourneyGuide = {
  heading: "Your apartment journey",
  description: "Find it. Verify it. Rent it.",
  steps: [
    { title: "Discover available apartments", body: "Browse Homes to compare apartments, photos, rent, location, facilities and availability. Save the homes you like so you can revisit them.", icon: "search", flow: ["Explore homes", "Save your shortlist"] },
    { title: "Confirm availability", body: "Message the landlord or authorised agent on Fanecto. Ask whether the apartment is still available and express your interest before booking an inspection.", icon: "message", flow: ["Send an enquiry", "Confirm availability"] },
    { title: "Book an inspection", body: "Choose an inspector, agree on timing and cost, then accept their payment request if you wish to proceed. The landlord or agent must approve property access. Track the inspection and read the report in your Inspections area before deciding whether to rent.", icon: "inspection", flow: ["Book an inspection", "Review the report"] },
    { title: "Confirm your rental interest", body: "If the apartment suits you after reviewing the inspection, tell the landlord or agent you would like to proceed. Confirm the rental terms, duration, rent and any refundable caution fee.", icon: "check", flow: ["Review the property", "Confirm your interest"] },
    { title: "Make payment and secure your apartment", body: "Review the landlord's or agent's rental agreement and payment request. If you agree, pay through Fanecto's payment partner, Paystack, with charges shown before checkout. Keep your receipt and rental agreement for future reference.", icon: "payment", flow: ["Review payment request", "Keep your receipt"] },
    { title: "Create a roommate listing", body: "If you want someone to share your apartment with, visit Roommates and create a free listing. Describe the accommodation, location, shared costs and preferences. You do not have to find a roommate.", icon: "users", flow: ["Create a listing", "Receive requests"], optional: true },
    { title: "Confirm your roommate request", body: "When someone sends a connection request, check whether you are still looking for a roommate. Review the request and approve it only if you are interested. Requests are free to send.", icon: "check", flow: ["Review the request", "Approve if interested"], optional: true },
    { title: "Connect with your roommate", body: "After the listing owner approves the request, the connecting user can pay the ₦3,000 roommate connection fee. Once payment is confirmed, chat opens for both parties. This is separate from an apartment inspection fee.", icon: "handshake", flow: ["Connection fee confirmed", "Chat becomes available"], optional: true },
  ],
};
const landlord: JourneyGuide = {
  heading: "Your property management journey",
  description: "List. Manage. Rent.",
  steps: [
    { title: "List your apartment", body: "Add your property details, photos, rental prices and amenities. Manage the total and available units so students can see up-to-date availability.", icon: "home", flow: ["Add property details", "Manage available units"] },
    { title: "Assign an agent", body: "If you work with an agent, assign a property through Fanecto. Agree on their duties and commission or fees. Any separate agreed agent fees should be clearly communicated and are not the Fanecto checkout fee.", icon: "handshake", flow: ["Agree on responsibilities", "Assign a property"], optional: true },
    { title: "Confirm apartment availability", body: "Respond to enquiries from interested students. Confirm that a unit is still available and update the listing when its availability changes.", icon: "message", flow: ["Receive enquiries", "Confirm availability"] },
    { title: "Manage inspection requests", body: "Review inspection access requests, then approve or decline them based on actual availability. Coordinate the visit so the inspector can access the property.", icon: "inspection", flow: ["Review booking", "Confirm access"] },
    { title: "Process rental requests", body: "When a student decides to rent after an inspection, confirm rental terms and prepare the agreement and payment request through Fanecto. Review the amounts and unit availability before sending.", icon: "document", flow: ["Confirm rental terms", "Send payment request"] },
    { title: "Receive your rental payment", body: "Once the student completes payment, track the transaction and your rental proceeds through Fanecto and Paystack. Funds settle according to the applicable settlement process and payout status.", icon: "payment", flow: ["Payment confirmed", "Monitor settlement"] },
  ],
};
const agent: JourneyGuide = {
  heading: "Your agent journey",
  description: "Manage properties. Build your portfolio.",
  steps: [
    { title: "List and manage apartments", body: "Manage apartments assigned to you by landlords, as well as listings you are authorised to manage independently. Keep photos, prices and available units up to date.", icon: "building", flow: ["Manage listings", "Update availability"] },
    { title: "Confirm apartment availability", body: "Reply to student enquiries and confirm whether the requested apartment is still available. Keep your listing details accurate.", icon: "message", flow: ["Receive enquiries", "Confirm availability"] },
    { title: "Manage inspection requests", body: "Review inspection access requests for properties you manage. Approve or decline access as appropriate and coordinate the visit.", icon: "inspection", flow: ["Review booking", "Confirm access"] },
    { title: "Process rental requests", body: "After an inspection, confirm the student's rental interest and terms. Prepare the appropriate rental agreement and send a payment request through Fanecto.", icon: "document", flow: ["Confirm rental terms", "Send payment request"] },
    { title: "Receive rental payments", body: "Track successful payments and any proceeds due to you through Fanecto and Paystack, according to your agreed payment arrangement and the applicable settlement process.", icon: "payment", flow: ["Payment confirmed", "Monitor settlement"] },
    { title: "Find potential landlords", body: "Identify property owners who could benefit from your professional property management services and discuss their needs.", icon: "search", flow: ["Discover opportunities", "Understand owner needs"] },
    { title: "Pitch Fanecto's management service", body: "Introduce Fanecto to interested landlords. Explain how listings, student enquiries, inspections and rental payments work, and the value of your property management service.", icon: "message", flow: ["Introduce Fanecto", "Discuss management"] },
    { title: "Submit a management proposal", body: "Prepare a clear proposal with the services you offer, responsibilities, management fees and proposed terms. Send it to the landlord for review.", icon: "document", flow: ["Prepare proposal", "Landlord reviews"] },
    { title: "Secure agreement and property allocation", body: "When the landlord accepts your proposal, finalise the management agreement and have the landlord assign the agreed property to you through Fanecto.", icon: "handshake", flow: ["Agree on terms", "Receive property allocation"] },
    { title: "Grow your property portfolio", body: "Continue building landlord relationships, securing management agreements and managing your authorised properties. Keep each listing accurate and respond to students promptly.", icon: "growth", flow: ["Manage properties well", "Grow your portfolio"] },
  ],
};
export function guideForRole(role: string | null | undefined): JourneyGuide | null {
  switch (role) {
    case "student":
    case "seeker": return student;
    case "landlord": return landlord;
    case "agent": return agent;
    default: return null;
  }
}
export function isMatchingGuideStatus(status: JourneyGuideStatus, role: string, guide: JourneyGuide): boolean {
  return !!status && status.role === role && status.version === GUIDE_VERSION && status.required === true &&
    status.total_steps === guide.steps.length && Number.isInteger(status.completed_steps) &&
    status.completed_steps >= 0 && status.completed_steps <= status.total_steps &&
    typeof status.completed === "boolean" &&
    (status.completed
      ? status.completed_steps === status.total_steps && typeof status.completed_at === "string" && !!status.completed_at
      : status.completed_steps < status.total_steps && status.completed_at === null);
}
export function resumeGuideIndex(status: JourneyGuideStatus): number {
  return Math.max(0, Math.min(status.completed_steps, status.total_steps - 1));
}

/** Roles that complete the mandatory journey guide only open the old dashboard
 * tour on explicit request. Inspector/admin first-login behavior is unchanged. */
export function shouldStartDashboardTour(
  role: string,
  seen: boolean,
  replayRequested: boolean,
): boolean {
  return replayRequested || (!seen && guideForRole(role) === null);
}
