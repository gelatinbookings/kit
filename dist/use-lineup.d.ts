import { type LineupApi } from "./api.js";
import type { CancellationPreview, LineupBooking, LineupEvent, LineupItem, OfferDetails, OrganizerStanding, PartnerDeal, PaymentSessionResult, PublicDj } from "./types.js";
export type CheckoutStage = {
    stage: "starting";
} | {
    stage: "paying";
    session: PaymentSessionResult;
} | {
    stage: "confirming";
}
/** Gelatin wants this one finished in its portal (`409 portal_required`). */
 | {
    stage: "portal";
}
/** The DJ was taken before the hold (`409 dj_unavailable`). */
 | {
    stage: "unavailable";
} | {
    stage: "error";
    message: string;
};
export type CheckoutState = CheckoutStage & {
    requestId: string;
    djName: string;
    /** The DJ's fee on the card: none on Make a Deal (GEL-802). */
    feeCents: number;
    totalCents: number;
    /** Make a Deal: the DJ's fee, paid to them directly, never on the card. */
    paidDirectlyCents: number;
    currency: string;
    /** "1 of 2" when several offers went out together. */
    step: string | null;
};
export type PayAllStage = {
    stage: "starting";
} | {
    stage: "paying";
    session: PaymentSessionResult;
} | {
    stage: "confirming";
} | {
    stage: "error";
    message: string;
};
export type PayAllState = PayAllStage & {
    djs: {
        requestId: string;
        name: string;
        feeCents: number;
        paidDirectlyCents: number;
    }[];
    feeCents: number;
    serviceFeeCents: number;
    totalCents: number;
    currency: string;
};
export type CancelState = {
    booking: LineupBooking;
    /** Who takes the slot, when the organizer is replacing rather than cancelling. */
    replacement: PublicDj | null;
} & ({
    stage: "loading";
} | {
    stage: "ready" | "cancelling";
    preview: CancellationPreview;
    error: string | null;
} | {
    stage: "error";
    message: string;
});
export interface LineupNotify {
    (title: string, description: string): void;
}
export interface UseLineupOptions {
    api: LineupApi;
    event: LineupEvent;
    /** Where Gelatin's portal sends the organizer back. Its origin must be registered with Gelatin. */
    returnUrl: string;
    /** Requests already saved with this event, restored when the form reopens. */
    initialItems?: LineupItem[];
    /**
     * Offer Make a Deal beside Confirm & Book. Gelatin switches it on per partner;
     * leave this off until they have for you. Needs `event.communityRef`, and the
     * organizer's standing is read before any offer goes out.
     */
    makeADeal?: boolean;
    /** Your toast, if you have one: a 2–4 word title and one sentence. */
    notify?: LineupNotify;
    /** Hook for a portal link the browser wouldn't open. Defaults to same-tab navigation. */
    navigate?: (url: string) => void;
    /** Save these with the event, so requests survive a reload. They are plain JSON. */
    onItemsChange?: (items: LineupItem[]) => void;
}
export declare function useLineup({ api, event, returnUrl, initialItems, makeADeal, notify, navigate, onItemsChange }: UseLineupOptions): {
    items: LineupItem[];
    drafts: import("./types.js").LineupDraft[];
    bookings: LineupBooking[];
    invites: import("./types.js").LineupInvite[];
    summary: string;
    selectedDjIds: Set<string>;
    canSend: boolean;
    sending: boolean;
    sendError: string | null;
    checkout: CheckoutState | null;
    payAll: PayAllState | null;
    cancelling: CancelState | null;
    portalBusy: string | null;
    alternates: Record<string, PublicDj[]>;
    /** True when offers may be Make a Deal: the option is on, the event has a `communityRef`, and Gelatin has it on for you. */
    makeADealOn: boolean;
    /** The organizer's standing with Gelatin, once read. Null when Make a Deal is off. */
    standing: OrganizerStanding | null;
    /** False while the organizer owes a DJ; Browse and Send are then held. */
    mayAddTalent: boolean;
    refreshStanding: () => void;
    addDj: (dj: PublicDj, feeCents?: number | null, deal?: PartnerDeal) => void;
    removeDraft: (djId: string) => void;
    updateDraft: (id: string, patch: {
        fee?: string;
        details?: OfferDetails;
        setStart?: string;
        setEnd?: string;
        deal?: PartnerDeal;
    }) => void;
    invite: (input: {
        name: string;
        email: string;
        note?: string;
    }) => Promise<{
        status: "sent" | "already_invited";
    } | {
        status: "already_on_gelatin";
        djId: string;
        dj?: PublicDj;
    }>;
    removeInvite: (id: string) => void;
    offerInvited: (dj: PublicDj) => void;
    sendOffers: () => Promise<void>;
    startCheckout: (booking: LineupBooking) => Promise<void>;
    completeCheckout: () => void;
    closeCheckout: () => void;
    startPayAll: () => Promise<void>;
    completePayAll: () => void;
    closePayAll: () => void;
    startCancel: (booking: LineupBooking, replacement?: PublicDj | null) => Promise<void>;
    confirmCancel: () => Promise<void>;
    closeCancel: () => void;
    fillSlot: (booking: LineupBooking, dj: PublicDj) => void;
    openPortal: (booking: LineupBooking) => Promise<void>;
    refresh: () => Promise<void>;
};
export type LineupController = ReturnType<typeof useLineup>;
export declare function formatTotal(booking: Pick<LineupBooking, "totalCents" | "currency">): string;
