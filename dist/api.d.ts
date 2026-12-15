import type { BookingRequestResult, BudgetBand, CancellationPreview, CancellationResult, CityDirectory, CityWaitlistResult, ConditionalRead, DjAlternates, DjCatalogPage, DjCatalogQuery, DjProfile, EventBookings, EventPaymentSessionResult, GenreDirectory, LineupEntry, LineupEvent, OrganizerStanding, PartnerDeal, PaymentSessionResult, PortalLaunchResult, EventTalentInvite, TalentInviteInput, TalentInviteResult } from "./types.js";
export interface OfferInput {
    externalRequestId: string;
    djId: string;
    feeCents: number;
    note?: string;
    /** The organizer's set window for this DJ, ISO 8601 with the event's offset. Both or neither. */
    setStartsAt?: string;
    setEndsAt?: string;
    /** Left out means `confirm_and_book`. */
    deal?: PartnerDeal;
}
export interface SubmitOffersInput {
    event: LineupEvent;
    offers: OfferInput[];
    externalSubmissionId: string;
    externalBookingId: string;
    /** The same key on a retry returns the same result. A changed send needs a new key. */
    idempotencyKey: string;
    returnUrl: string;
}
/**
 * Everything the UI needs. It is written against your own backend, which
 * holds the Partner API key, adds the signed-in organizer, and calls Gelatin.
 */
export interface LineupApi {
    listDjs(query: DjCatalogQuery, signal?: AbortSignal): Promise<DjCatalogPage>;
    /** The rest of a DJ's profile for the details sheet. Answer 404 until the route exists; the sheet then shows the catalog's facts. */
    getDjProfile(djId: string, signal?: AbortSignal): Promise<DjProfile>;
    listCities(signal?: AbortSignal): Promise<CityDirectory>;
    listGenres(query: {
        city?: string;
        budget?: readonly BudgetBand[];
    }, signal?: AbortSignal): Promise<GenreDirectory>;
    joinCityWaitlist(input: {
        email: string;
        city: string;
        consent: true;
        source?: string;
    }): Promise<CityWaitlistResult>;
    submitOffers(input: SubmitOffersInput): Promise<BookingRequestResult>;
    createPaymentSession(input: {
        externalEventId: string;
        requestId: string;
    }): Promise<PaymentSessionResult>;
    /** One checkout for every DJ waiting on a card. Refused with `event_checkout_unavailable` or `card_already_saved`; the kit then takes each DJ's checkout in turn. */
    createEventPaymentSession(input: {
        externalEventId: string;
    }): Promise<EventPaymentSessionResult>;
    /** What cancelling would do right now. Reads only. A booking that can't be cancelled answers with `cancellable: false`. */
    previewCancellation(input: {
        externalEventId: string;
        bookingId: string;
    }): Promise<CancellationPreview>;
    /** Cancels, applying the plan the preview showed. The same key on a retry returns the same answer. */
    cancelBooking(input: {
        externalEventId: string;
        bookingId: string;
        idempotencyKey: string;
    }): Promise<CancellationResult>;
    createPortalLaunch(input: {
        externalEventId: string;
        resource: {
            kind: "request" | "booking";
            id: string;
        };
        returnUrl: string;
    }): Promise<PortalLaunchResult>;
    getEventBookings(externalEventId: string, etag: string | null, signal?: AbortSignal): Promise<ConditionalRead<EventBookings>>;
    listAlternates(externalEventId: string, requestId: string): Promise<DjAlternates>;
    getEventLineup(externalEventId: string, options?: {
        includePending?: boolean;
    }): Promise<{
        entries: LineupEntry[];
    }>;
    /** Whether the organizer may add talent. Only meaningful when Gelatin has Make a Deal on for you; otherwise 404. */
    getOrganizerStanding(communityRef: string, signal?: AbortSignal): Promise<OrganizerStanding>;
    /**
     * Invite a DJ who isn't on Gelatin yet. Your backend passes it to Gelatin,
     * which emails them; nothing is booked. Refused with `invite_limit_reached`,
     * `event_started` or `conflict`.
     */
    inviteTalent(input: TalentInviteInput): Promise<TalentInviteResult>;
    /** The event's invites and where each stands. Optional: without it the lineup shows only the invites sent in this session. */
    listInvites?(externalEventId: string, signal?: AbortSignal): Promise<{
        invites: EventTalentInvite[];
    }>;
}
export declare class LineupApiError extends Error {
    /** Gelatin's error code, such as `dj_unavailable` or `portal_required`. */
    readonly code: string;
    readonly status: number;
    /** On `dj_unavailable`: which request Gelatin refused. */
    readonly externalRequestId: string | null;
    constructor(
    /** Gelatin's error code, such as `dj_unavailable` or `portal_required`. */
    code: string, message: string, status: number, 
    /** On `dj_unavailable`: which request Gelatin refused. */
    externalRequestId?: string | null);
}
/** Calls your backend's routes, listed in the README. `createKitRoutes` from `@gelatinbookings/kit/server` answers all of them. */
export declare function createHttpLineupApi(baseUrl?: string): LineupApi;
/**
 * Gelatin's portal can send the organizer back to offer an alternate, adding
 * these two parameters to the return URL. Only act on a request you sent.
 */
export declare function readOfferReturn(url: string): {
    requestId: string;
    djId: string;
} | null;
