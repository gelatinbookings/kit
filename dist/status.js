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
        hint: (djName) => `No card hold and no charge here. You pay ${djName} directly, and they confirm it after the night.`,
    },
};
export const DEAL_OPTIONS = Object.keys(DEAL_UI).map((value) => ({ value, label: DEAL_UI[value].label }));
/** The pill for a status. Make a Deal has no card, so its waiting label says so. */
export function statusUi(status, deal = "confirm_and_book") {
    const ui = STATUS_UI[status];
    if (deal === "make_a_deal" && status === "requested")
        return { ...ui, label: "Waiting for the DJ" };
    return ui;
}
/** The sentence under a booking row. `total` is Gelatin's figure, already formatted. */
export function statusLine(status, djName, total, deal = "confirm_and_book") {
    if (deal === "make_a_deal") {
        switch (status) {
            case "requested":
                return `${djName} has your offer of ${total}. No card is held: you pay them directly.`;
            case "negotiating":
                return `You and ${djName} are working out the fee in Gelatin.`;
            case "reauthorization_required":
                return `${djName} came back with a new fee of ${total}. Review it in Gelatin.`;
            case "confirmed":
                return `${djName} is on your lineup. You pay them ${total} directly, and they'll confirm it after the night.`;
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
/** The row offers cancel and replace once the card is held or the DJ is confirmed. A Make a Deal offer holds no card, so it waits for confirmed. */
export function canCancel(status, deal = "confirm_and_book") {
    return status === "confirmed" || (status === "requested" && deal === "confirm_and_book");
}
/** A DJ still has to answer, so the status can change without the organizer doing anything. */
export function isWaitingOnDj(status) {
    return status === "requested" || status === "negotiating";
}
