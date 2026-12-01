import type { PartnerBookingStatus, PartnerDeal } from "./types.js";
export type StatusTone = "warning" | "brand" | "success" | "neutral";
export type StatusAction = 
/** Stripe's checkout on this page. */
"pay"
/** Gelatin's portal, for an offer only the organizer can answer. */
 | "review"
/** Nothing to do but wait, or cancel. */
 | "none"
/** The request is over: show who else is open. */
 | "alternates";
export interface StatusUi {
    label: string;
    tone: StatusTone;
    action: StatusAction;
}
export declare const STATUS_UI: Record<PartnerBookingStatus, StatusUi>;
/** The two ways to pay, as the organizer picks between them on an offer. */
export declare const DEAL_UI: Record<PartnerDeal, {
    label: string;
    hint: (djName: string) => string;
}>;
export declare const DEAL_OPTIONS: {
    value: PartnerDeal;
    label: string;
}[];
/** The pill for a status. Make a Deal has no card, so its waiting label says so. */
export declare function statusUi(status: PartnerBookingStatus, deal?: PartnerDeal): StatusUi;
/** The sentence under a booking row. `total` is Gelatin's figure, already formatted. */
export declare function statusLine(status: PartnerBookingStatus, djName: string, total: string, deal?: PartnerDeal): string;
export declare const LOST_STATUSES: readonly PartnerBookingStatus[];
export declare function isLost(status: PartnerBookingStatus): boolean;
/** The row offers cancel and replace once the card is held or the DJ is confirmed. A Make a Deal offer holds no card, so it waits for confirmed. */
export declare function canCancel(status: PartnerBookingStatus, deal?: PartnerDeal): boolean;
/** A DJ still has to answer, so the status can change without the organizer doing anything. */
export declare function isWaitingOnDj(status: PartnerBookingStatus): boolean;
