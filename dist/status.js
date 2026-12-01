export const STATUS_UI = {
    authorization_required: { label: "Payment needed", tone: "warning", action: "pay" },
    reauthorization_required: { label: "New offer from the DJ", tone: "warning", action: "review" },
    requested: { label: "Card held · waiting for the DJ", tone: "brand", action: "none" },
    negotiating: { label: "Negotiating", tone: "brand", action: "review" },
    confirmed: { label: "Confirmed", tone: "success", action: "none" },
    declined: { label: "Passed", tone: "neutral", action: "alternates" },
    expired: { label: "Expired", tone: "neutral", action: "alternates" },
    cancelled: { label: "Cancelled", tone: "neutral", action: "alternates" },
};
/** The two ways to pay, as the organizer picks between them on an offer. */
export const DEAL_UI = {
    confirm_and_book: {
        label: "Confirm & Book",
        hint: (djName) => `Your card is held and charged only if ${djName} accepts. Gelatin's service fee is added.`,
    },
    make_a_deal: {
        label: "Make a Deal",
        hint: (djName) => `Gelatin's $7 service fee is held on your card and charged only if ${djName} accepts. You pay ${djName} their fee directly, and they confirm it after the night.`,
    },
};
export const DEAL_OPTIONS = Object.keys(DEAL_UI).map((value) => ({ value, label: DEAL_UI[value].label }));
/** The pill for a status. Make a Deal holds only Gelatin's $7, so its waiting label says so. */
export function statusUi(status, deal = "confirm_and_book") {
    const ui = STATUS_UI[status];
    if (deal === "make_a_deal" && status === "requested")
        return { ...ui, label: "$7 held · waiting for the DJ" };
    return ui;
}
/** The sentence under a booking row. `total` is Gelatin's figure, already formatted. */
export function statusLine(status, djName, total, deal = "confirm_and_book") {
    // GEL-802: Make a Deal holds and charges Gelatin's $7; `total` is the DJ's fee, paid directly.
    if (deal === "make_a_deal") {
        switch (status) {
            case "authorization_required":
                return `${djName} won't see this request until Gelatin's $7 service fee is held on your card. You pay them ${total} directly.`;
            case "requested":
                return `Gelatin's $7 is held on your card and charged only if ${djName} accepts. You pay them ${total} directly.`;
            case "negotiating":
                return `You and ${djName} are working out the fee in Gelatin.`;
            case "reauthorization_required":
                return `${djName} came back with a new fee of ${total}. Gelatin's $7 is held again for it once you agree.`;
            case "confirmed":
                return `${djName} is on your lineup. Gelatin's $7 was charged; you pay them ${total} directly, and they'll confirm it after the night.`;
            default:
                break;
        }
    }
    switch (status) {
        case "authorization_required":
            return `${djName} won't see this request until your card is held for ${total}.`;
        case "requested":
            return `${total} held on your card. You're charged only if ${djName} accepts.`;
        case "negotiating":
            return `You and ${djName} are working out the fee in Gelatin.`;
        case "reauthorization_required":
            return `${djName} came back with a new price, for a new total of ${total}. Your earlier hold was released.`;
        case "confirmed":
            return `${total} charged. ${djName} is on your lineup.`;
        case "declined":
            return `${djName} passed on this one. Your hold was released and you weren't charged.`;
        case "expired":
            return `${djName} didn't answer in time. Your hold was released and you weren't charged.`;
        case "cancelled":
            return "This booking was cancelled.";
    }
}
export const LOST_STATUSES = ["declined", "expired", "cancelled"];
export function isLost(status) {
    return LOST_STATUSES.includes(status);
}
/** The row offers cancel and replace once the card is held or the DJ is confirmed; Make a Deal holds Gelatin's $7 too (GEL-802). */
// The deal stays in the signature for apps that pass it; both deals cancel the same way now.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function canCancel(status, _deal = "confirm_and_book") {
    return status === "confirmed" || status === "requested";
}
/** A DJ still has to answer, so the status can change without the organizer doing anything. */
export function isWaitingOnDj(status) {
    return status === "requested" || status === "negotiating";
}
