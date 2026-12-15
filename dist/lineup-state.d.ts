import type { EventTalentInvite, BookingCancellation, BookingRequestEngagement, CancellationPreview, EventBookings, LineupBooking, LineupDraft, LineupEvent, LineupInvite, LineupItem, OfferDetails, PartnerDeal, PublicDj } from "./types.js";
export declare function createDraft(dj: PublicDj, feeCents?: number | null, deal?: PartnerDeal, details?: Partial<OfferDetails>): LineupDraft;
/** Whole dollars as typed, in cents. Null when it can't be sent. */
export declare function feeToCents(fee: string): number | null;
/** A set window is both times or neither. */
export declare function setWindowValid(draft: Pick<LineupDraft, "setStart" | "setEnd">): boolean;
/**
 * The draft's set window as ISO instants with the event's offset, or nothing.
 * An end at or before the start is taken as the next calendar day, for a set
 * that crosses midnight.
 */
export declare function setWindowIso(draft: Pick<LineupDraft, "setStart" | "setEnd">, event: Pick<LineupEvent, "startsAt" | "timeZone">): {
    setStartsAt: string;
    setEndsAt: string;
} | null;
export declare function draftsOf(items: readonly LineupItem[]): LineupDraft[];
export declare function bookingsOf(items: readonly LineupItem[]): LineupBooking[];
export declare function invitesOf(items: readonly LineupItem[]): LineupInvite[];
/** The name on a row, whatever kind it is. */
export declare function itemName(item: LineupItem): string;
/** Does this DJ's name match what the organizer typed? Case, accents and extra spaces don't matter. */
export declare function matchesQuery(dj: Pick<PublicDj, "name">, query: string): boolean;
/** Could this row go out as it stands? */
export declare function draftReady(draft: LineupDraft): boolean;
export declare function canSend(items: readonly LineupItem[]): boolean;
/** Is the offer under the DJ's published rate? A private rate can't be compared, so it never is. */
export declare function isBelowRate(draft: Pick<LineupDraft, "fee" | "dj">): boolean;
/** A minimized row in one line: what's offered, when, and the two details people scan for. */
export declare function offerSummary(draft: LineupDraft): string;
/**
 * Which offer rows stay open as the list changes. Adding DJs opens only the
 * newest, so a long list starts short. Otherwise the organizer's choices stand,
 * and if the only open row was removed, the last one opens.
 */
export declare function nextOpenDrafts(open: ReadonlySet<string>, previousIds: readonly string[], ids: readonly string[]): Set<string>;
/** What the Send button's footnote says, from how the drafts are paid. */
export declare function sendFootnote(items: readonly LineupItem[]): string;
/** Turn each sent draft into the booking Gelatin created for it, keeping its place in the list. */
export declare function applyEngagements(items: readonly LineupItem[], engagements: readonly BookingRequestEngagement[]): LineupItem[];
/** Merge a status read. `amount` is null when there is no live offer, so the last total stays. */
export declare function applyEventBookings(items: readonly LineupItem[], data: EventBookings): LineupItem[];
export declare function needsPolling(items: readonly LineupItem[]): boolean;
export declare function unpaidBookings(items: readonly LineupItem[]): LineupBooking[];
export declare function unpaidCount(items: readonly LineupItem[]): number;
export interface PayAllSummary {
    count: number;
    feeCents: number;
    serviceFeeCents: number;
    totalCents: number;
    currency: string;
}
/** What paying for every waiting DJ comes to. Each total is Gelatin's; the fee line is total minus offer, never a rate kept here. */
/** Gelatin's flat service fee: all a Make a Deal hold is for (GEL-802). */
export declare const GELATIN_SERVICE_FEE_CENTS = 700;
/**
 * What a booking's card hold is for (GEL-802). Confirm & Book holds Gelatin's
 * total, the DJ's fee within it. Make a Deal holds Gelatin's $7 alone: its total
 * is the DJ's fee, paid to them directly, never on the card.
 */
export declare function cardCents(booking: Pick<LineupBooking, "deal" | "feeCents" | "totalCents">): {
    feeCents: number;
    totalCents: number;
    paidDirectlyCents: number;
};
export declare function payAllSummary(bookings: readonly LineupBooking[]): PayAllSummary;
export interface CancellationBreakdown {
    items: {
        label: string;
        value: string;
    }[];
    total: {
        label: string;
        value: string;
    };
}
/** The lines of the cancel dialog, from Gelatin's figures. A line that would read $0 is left out. */
export declare function cancellationBreakdown(preview: CancellationPreview, djName: string, totalCents: number): CancellationBreakdown;
export declare function applyCancellation(items: readonly LineupItem[], requestId: string, cancellation: BookingCancellation): LineupItem[];
/** What a cancellation did to the money, in one sentence. */
export declare function cancellationMoney(booking: Pick<LineupBooking, "dj" | "deal">, cancellation: BookingCancellation): string;
/** The line above the suggestions once a DJ is off the lineup. A booking cancelled elsewhere has no figures here. */
export declare function cancelledLine(booking: Pick<LineupBooking, "dj" | "deal" | "cancellation">): string;
/** Someone takes a cancelled slot: the suggestions close and their offer starts, in the same slot. */
export declare function fillCancelledSlot(items: readonly LineupItem[], requestId: string, dj: PublicDj): LineupItem[];
/** The new DJ's offer when replacing: their own rate, in the slot the old one had. */
export declare function replacementDraft(booking: LineupBooking, dj: PublicDj): LineupDraft;
/** What the collapsed section says: the count and whatever is still outstanding. */
export declare function lineupSummary(items: readonly LineupItem[]): string;
/**
 * The lineup with each invite as Gelatin has it. An invite Gelatin knows takes
 * its id, standing and (when bookable) the DJ's card; one sent from another
 * device is added; one Gelatin hasn't answered about stays as it is. Once the
 * invited DJ is on the lineup, as a draft or a live request, the invite's job
 * is done and it goes. Returns `items` itself when nothing changed.
 */
export declare function mergeInvites(items: readonly LineupItem[], invites: readonly EventTalentInvite[]): LineupItem[];
export declare function newInvite(name: string, email: string): LineupInvite;
export type DateChangeKind = 
/** Nothing is out, so the date can just change. */
"free"
/** Requests are out but nobody has been charged: changing means offering again. */
 | "reoffer"
/** Someone is booked and paid: they have to be cancelled before the date can change. */
 | "confirmed";
export declare function dateChangeKind(items: readonly LineupItem[]): DateChangeKind;
export interface PublishLines {
    confirmed: string[];
    deciding: string[];
    notSent: string[];
}
/** Who to mention after publishing. A lost request needs no mention, and an invitation isn't a request yet. */
export declare function publishLines(items: readonly LineupItem[]): PublishLines;
