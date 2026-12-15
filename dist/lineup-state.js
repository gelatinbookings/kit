import { calendarDate, formatMoney, formatRate, windowIso, windowLabel } from "./format.js";
import { EMPTY_OFFER_DETAILS, OFFER_ROOMS, OFFER_SLOTS } from "./offer-details.js";
import { isLost, isWaitingOnDj } from "./status.js";
/** The API refuses a fee above 100,000,000 cents. */
const MAX_FEE_DOLLARS = 1000000;
function newId() {
    return globalThis.crypto.randomUUID();
}
export function createDraft(dj, feeCents, deal = "confirm_and_book", details) {
    const cents = feeCents ?? dj.published_rate_cents;
    return {
        kind: "draft",
        id: newId(),
        externalRequestId: newId(),
        dj,
        fee: cents ? String(Math.round(cents / 100)) : "",
        details: { ...EMPTY_OFFER_DETAILS, booth: [], brings: [], needs: [], ...details },
        setStart: "",
        setEnd: "",
        deal,
        taken: false,
    };
}
/** Whole dollars as typed, in cents. Null when it can't be sent. */
export function feeToCents(fee) {
    if (!/^\d+$/.test(fee))
        return null;
    const dollars = Number(fee);
    if (dollars <= 0 || dollars > MAX_FEE_DOLLARS)
        return null;
    return dollars * 100;
}
/** A set window is both times or neither. */
export function setWindowValid(draft) {
    return (draft.setStart === "") === (draft.setEnd === "");
}
/**
 * The draft's set window as ISO instants with the event's offset, or nothing.
 * An end at or before the start is taken as the next calendar day, for a set
 * that crosses midnight.
 */
export function setWindowIso(draft, event) {
    return windowIso(calendarDate(event.startsAt, event.timeZone), draft.setStart, draft.setEnd, event.timeZone);
}
export function draftsOf(items) {
    return items.filter((item) => item.kind === "draft");
}
export function bookingsOf(items) {
    return items.filter((item) => item.kind === "booking");
}
export function invitesOf(items) {
    return items.filter((item) => item.kind === "invite");
}
/** The name on a row, whatever kind it is. */
export function itemName(item) {
    return item.kind === "invite" ? item.name : item.dj.name;
}
/** Does this DJ's name match what the organizer typed? Case, accents and extra spaces don't matter. */
export function matchesQuery(dj, query) {
    const fold = (text) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
    const needle = fold(query);
    return needle === "" || fold(dj.name).includes(needle);
}
/** Could this row go out as it stands? */
export function draftReady(draft) {
    return !draft.taken && feeToCents(draft.fee) !== null && setWindowValid(draft);
}
export function canSend(items) {
    const drafts = draftsOf(items);
    return drafts.length > 0 && drafts.every(draftReady);
}
/** Is the offer under the DJ's published rate? A private rate can't be compared, so it never is. */
export function isBelowRate(draft) {
    const cents = feeToCents(draft.fee);
    const rate = draft.dj.published_rate_cents;
    return cents !== null && rate !== null && cents < rate;
}
/** A minimized row in one line: what's offered, when, and the two details people scan for. */
export function offerSummary(draft) {
    const cents = feeToCents(draft.fee);
    return [
        cents === null ? "No fee yet" : formatRate(cents),
        windowLabel(draft.setStart, draft.setEnd),
        draft.deal === "make_a_deal" ? "Make a Deal" : "",
        OFFER_SLOTS.find((option) => option.value === draft.details.slot)?.label ?? "",
        OFFER_ROOMS.find((option) => option.value === draft.details.room)?.label ?? "",
    ].filter(Boolean).join(" · ");
}
/**
 * Which offer rows stay open as the list changes. Adding DJs opens only the
 * newest, so a long list starts short. Otherwise the organizer's choices stand,
 * and if the only open row was removed, the last one opens.
 */
export function nextOpenDrafts(open, previousIds, ids) {
    const newest = ids.filter((id) => !previousIds.includes(id)).at(-1);
    if (newest !== undefined)
        return new Set([newest]);
    const kept = new Set(ids.filter((id) => open.has(id)));
    const last = ids.at(-1);
    if (kept.size === 0 && open.size > 0 && last !== undefined)
        kept.add(last);
    return kept;
}
/** What the Send button's footnote says, from how the drafts are paid. */
export function sendFootnote(items) {
    const drafts = draftsOf(items);
    const deals = drafts.filter((draft) => draft.deal === "make_a_deal").length;
    if (deals === 0)
        return "Each DJ is a separate booking, with its own card hold. A $7 Gelatin service fee is added to each one. You'll see the exact total before you pay.";
    if (deals === drafts.length)
        return "Each Make a Deal offer holds Gelatin's $7 service fee on your card, charged only if the DJ accepts. You pay each DJ their fee directly, and they confirm it after the night.";
    return "Confirm & Book offers each hold your card for the fee plus a $7 Gelatin service fee. Make a Deal offers hold only Gelatin's $7: you pay those DJs their fee directly.";
}
/** Turn each sent draft into the booking Gelatin created for it, keeping its place in the list. */
export function applyEngagements(items, engagements) {
    return items.map((item) => {
        if (item.kind !== "draft")
            return item;
        const sent = engagements.find((engagement) => engagement.external_request_id === item.externalRequestId);
        if (!sent)
            return item;
        return {
            kind: "booking",
            id: sent.request_id,
            externalRequestId: item.externalRequestId,
            requestId: sent.request_id,
            bookingId: sent.booking_id,
            dj: item.dj,
            feeCents: feeToCents(item.fee) ?? 0,
            totalCents: sent.total_cents,
            currency: sent.currency,
            // Every offer waits for its card hold; Make a Deal's is Gelatin's $7 alone.
            status: "authorization_required",
            deal: sent.deal ?? item.deal,
            offer: { details: item.details, setStart: item.setStart, setEnd: item.setEnd },
        };
    });
}
/** Merge a status read. `amount` is null when there is no live offer, so the last total stays. */
export function applyEventBookings(items, data) {
    const latest = new Map(data.bookings.flatMap((booking) => booking.requests).map((request) => [request.request_id, request]));
    return items.map((item) => {
        if (item.kind !== "booking")
            return item;
        const update = latest.get(item.requestId);
        if (!update)
            return item;
        return {
            ...item,
            status: update.status,
            totalCents: update.amount?.total_cents ?? item.totalCents,
            currency: update.amount?.currency ?? item.currency,
            deal: update.deal ?? item.deal,
        };
    });
}
export function needsPolling(items) {
    return bookingsOf(items).some((booking) => isWaitingOnDj(booking.status));
}
export function unpaidBookings(items) {
    return bookingsOf(items).filter((booking) => booking.status === "authorization_required");
}
export function unpaidCount(items) {
    return unpaidBookings(items).length;
}
/** What paying for every waiting DJ comes to. Each total is Gelatin's; the fee line is total minus offer, never a rate kept here. */
/** Gelatin's flat service fee: all a Make a Deal hold is for (GEL-802). */
export const GELATIN_SERVICE_FEE_CENTS = 700;
/**
 * What a booking's card hold is for (GEL-802). Confirm & Book holds Gelatin's
 * total, the DJ's fee within it. Make a Deal holds Gelatin's $7 alone: its total
 * is the DJ's fee, paid to them directly, never on the card.
 */
export function cardCents(booking) {
    if (booking.deal === "make_a_deal")
        return { feeCents: 0, totalCents: GELATIN_SERVICE_FEE_CENTS, paidDirectlyCents: booking.totalCents };
    return { feeCents: booking.feeCents, totalCents: booking.totalCents, paidDirectlyCents: 0 };
}
export function payAllSummary(bookings) {
    const cards = bookings.map(cardCents);
    const feeCents = cards.reduce((sum, card) => sum + card.feeCents, 0);
    const totalCents = cards.reduce((sum, card) => sum + card.totalCents, 0);
    return { count: bookings.length, feeCents, serviceFeeCents: totalCents - feeCents, totalCents, currency: bookings[0]?.currency ?? "usd" };
}
/** The lines of the cancel dialog, from Gelatin's figures. A line that would read $0 is left out. */
export function cancellationBreakdown(preview, djName, totalCents) {
    const money = (cents) => formatMoney(cents, preview.currency);
    // Make a Deal once its $7 is charged: the $7 isn't refunded, and the DJ's share is owed directly.
    if (preview.deal === "make_a_deal" && !preview.hold_released) {
        return {
            items: preview.gelatin_keeps_cents > 0 ? [{ label: "Gelatin service fee, not refunded", value: money(preview.gelatin_keeps_cents) }] : [],
            total: { label: `You owe ${djName} directly`, value: money(preview.dj_keeps_cents) },
        };
    }
    if (preview.hold_released) {
        return { items: [{ label: "Held on your card", value: money(totalCents) }], total: { label: "You're charged", value: money(0) } };
    }
    return {
        items: [
            { label: "You paid", value: money(preview.charged_cents) },
            ...(preview.dj_keeps_cents > 0 ? [{ label: `${djName} keeps`, value: money(preview.dj_keeps_cents) }] : []),
            ...(preview.gelatin_keeps_cents > 0 ? [{ label: "Gelatin service fee, not refunded", value: money(preview.gelatin_keeps_cents) }] : []),
        ],
        total: { label: "Back to your card", value: money(preview.refund_cents) },
    };
}
export function applyCancellation(items, requestId, cancellation) {
    return items.map((item) => (item.kind === "booking" && item.requestId === requestId ? { ...item, status: "cancelled", cancellation } : item));
}
/** What a cancellation did to the money, in one sentence. */
export function cancellationMoney(booking, cancellation) {
    const money = (cents) => formatMoney(cents, cancellation.currency);
    if (cancellation.holdReleased)
        return "The hold on your card was released and you weren't charged.";
    if (booking.deal === "make_a_deal")
        return cancellation.djKeepsCents > 0 ? `You owe ${booking.dj.name} ${money(cancellation.djKeepsCents)} directly.` : "Nothing is owed.";
    if (cancellation.holdReleased)
        return "The hold on your card was released and you weren't charged.";
    if (cancellation.refundCents > 0)
        return `${money(cancellation.refundCents)} is going back to your card.`;
    return "This one wasn't refundable.";
}
/** The line above the suggestions once a DJ is off the lineup. A booking cancelled elsewhere has no figures here. */
export function cancelledLine(booking) {
    return booking.cancellation ? `${booking.dj.name} cancelled. ${cancellationMoney(booking, booking.cancellation)}` : `${booking.dj.name}'s booking was cancelled.`;
}
/** Someone takes a cancelled slot: the suggestions close and their offer starts, in the same slot. */
export function fillCancelledSlot(items, requestId, dj) {
    const booking = bookingsOf(items).find((item) => item.requestId === requestId);
    if (!booking)
        return [...items];
    return [...items.map((item) => (item === booking ? { ...booking, slotFilled: true } : item)), replacementDraft(booking, dj)];
}
/** The new DJ's offer when replacing: their own rate, in the slot the old one had. */
export function replacementDraft(booking, dj) {
    return {
        ...createDraft(dj, dj.published_rate_cents ?? booking.feeCents, booking.deal, booking.offer?.details),
        setStart: booking.offer?.setStart ?? "",
        setEnd: booking.offer?.setEnd ?? "",
    };
}
/** What the collapsed section says: the count and whatever is still outstanding. */
export function lineupSummary(items) {
    if (items.length === 0)
        return "Book talent for this event";
    const bookings = bookingsOf(items);
    const count = (test) => bookings.filter(test).length;
    const parts = [];
    const add = (n, label) => {
        if (n > 0)
            parts.push(`${n} ${label}`);
    };
    add(count((b) => b.status === "confirmed"), "confirmed");
    add(count((b) => isWaitingOnDj(b.status)), "waiting");
    add(count((b) => b.status === "authorization_required"), "to pay");
    const newOffers = count((b) => b.status === "reauthorization_required");
    add(newOffers, newOffers > 1 ? "new offers" : "new offer");
    add(draftsOf(items).length, "not sent");
    add(invitesOf(items).length, "invited");
    return parts.length > 0 ? parts.join(" · ") : "No one on the lineup yet";
}
/**
 * The lineup with each invite as Gelatin has it. An invite Gelatin knows takes
 * its id, standing and (when bookable) the DJ's card; one sent from another
 * device is added; one Gelatin hasn't answered about stays as it is. Once the
 * invited DJ is on the lineup, as a draft or a live request, the invite's job
 * is done and it goes. Returns `items` itself when nothing changed.
 */
export function mergeInvites(items, invites) {
    const onLineup = new Set(items.flatMap((item) => (item.kind === "invite" || (item.kind === "booking" && isLost(item.status)) ? [] : [item.dj.id])));
    const byEmail = new Map(invites.map((invite) => [invite.email.trim().toLowerCase(), invite]));
    const row = (invite) => invite.dj && onLineup.has(invite.dj.id)
        ? null
        : { kind: "invite", id: invite.id, name: invite.name, email: invite.email, sentAt: invite.sentAt, status: invite.status, ...(invite.dj ? { dj: invite.dj } : {}) };
    const seen = new Set();
    const next = [];
    for (const item of items) {
        if (item.kind !== "invite") {
            next.push(item);
            continue;
        }
        const email = item.email.trim().toLowerCase();
        const known = byEmail.get(email);
        if (!known) {
            next.push(item);
            continue;
        }
        seen.add(email);
        const merged = row(known);
        if (merged)
            next.push(merged);
    }
    for (const [email, invite] of byEmail) {
        if (seen.has(email))
            continue;
        const added = row(invite);
        if (added)
            next.push(added);
    }
    return next.length === items.length && next.every((item, index) => JSON.stringify(item) === JSON.stringify(items[index])) ? items : next;
}
export function newInvite(name, email) {
    return { kind: "invite", id: newId(), name: name.trim(), email: email.trim(), sentAt: new Date().toISOString() };
}
export function dateChangeKind(items) {
    const live = bookingsOf(items).filter((booking) => !isLost(booking.status));
    if (live.some((booking) => booking.status === "confirmed"))
        return "confirmed";
    return live.length > 0 ? "reoffer" : "free";
}
/** Who to mention after publishing. A lost request needs no mention, and an invitation isn't a request yet. */
export function publishLines(items) {
    const names = (test) => items.filter(test).map(itemName);
    return {
        confirmed: names((item) => item.kind === "booking" && item.status === "confirmed"),
        deciding: names((item) => item.kind === "booking" && isWaitingOnDj(item.status)),
        notSent: names((item) => item.kind === "draft" ||
            (item.kind === "booking" && (item.status === "authorization_required" || item.status === "reauthorization_required"))),
    };
}
