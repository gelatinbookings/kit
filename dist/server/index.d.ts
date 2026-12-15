/**
 * The kit's server half: one route file answers every path the components call
 * (`createHttpLineupApi`, under `/api/talent` by default). It adds the signed-in
 * organizer, checks they may see the event, and passes each call to the partner
 * SDK client you made with your API key. The key never reaches the browser.
 *
 *   // app/api/talent/[...path]/route.ts
 *   import { createPartnerClient } from "@gelatinbookings/partner-sdk/server";
 *   import { createKitRoutes } from "@gelatinbookings/kit/server";
 *
 *   export const { GET, POST } = createKitRoutes({
 *     client: createPartnerClient({ baseUrl: process.env.GELATIN_API_BASE!, apiKey: process.env.GELATIN_API_KEY! }),
 *     organizer: async (request) => yourSignedInUser(request),   // { external_user_id, email } or null
 *     canAccessEvent: async (organizer, eventId) => yourEventBelongsTo(eventId, organizer),
 *   });
 */
/** The signed-in organizer, as your app knows them. */
export type KitOrganizer = {
    /** Your stable ID for the user. Gelatin keeps the first email it sees for it. */
    external_user_id: string;
    email: string;
    display_name?: string;
    email_verified?: boolean;
};
type ReadOptions = {
    signal?: AbortSignal;
};
type WriteOptions = {
    idempotencyKey?: string;
    signal?: AbortSignal;
};
type Conditional<T> = {
    modified: true;
    etag: string | null;
    data: T;
} | {
    modified: false;
    etag: string | null;
};
/**
 * The partner SDK calls the kit makes. `createPartnerClient` from
 * `@gelatinbookings/partner-sdk/server` gives you one; the kit doesn't depend
 * on the SDK, so any client with these methods works.
 */
export interface KitGelatinClient {
    listDjs(query: object, options?: ReadOptions): Promise<unknown>;
    getDj(djId: string, options?: ReadOptions): Promise<Conditional<KitDjDetail>>;
    getDjAvailability(djId: string, query: {
        from: string;
        to: string;
        time_zone?: string;
    }, options?: ReadOptions): Promise<Conditional<{
        days: Array<{
            date: string;
            status: string;
        }>;
    }>>;
    listCities(options?: ReadOptions): Promise<unknown>;
    listGenres(query: object, options?: ReadOptions): Promise<unknown>;
    joinCityWaitlist(input: {
        email: string;
        city: string;
        consent: true;
        source?: string;
    }, options?: WriteOptions): Promise<unknown>;
    submitBookingRequests(input: never, options?: WriteOptions): Promise<unknown>;
    createPaymentSession(input: {
        external_event_id: string;
        external_user_id: string;
        resource: {
            kind: "request";
            id: string;
        };
    }, options?: WriteOptions): Promise<unknown>;
    createEventPaymentSession(input: {
        external_event_id: string;
        external_user_id: string;
    }, options?: WriteOptions): Promise<unknown>;
    previewCancellation(bookingId: string, options?: WriteOptions): Promise<unknown>;
    cancelBooking(bookingId: string, options?: WriteOptions): Promise<unknown>;
    createPortalLaunch(input: {
        external_event_id: string;
        external_user_id: string;
        resource: {
            kind: "request" | "booking";
            id: string;
        };
        return_url: string;
    }, options?: WriteOptions): Promise<unknown>;
    /** Each request's `booking_id` (partner API, GEL-1076) lets cancelling check the booking is on the event; without it, cancelling answers 404. */
    getEventBookings(eventId: string, options?: ReadOptions & {
        ifNoneMatch?: string;
    }): Promise<Conditional<{
        bookings: Array<{
            requests: object[];
        }>;
    }>>;
    listAlternates(eventId: string, requestId: string, options?: ReadOptions): Promise<unknown>;
    getEventLineup(eventId: string, options?: ReadOptions & {
        includePending?: boolean;
    }): Promise<Conditional<unknown>>;
    getOrganizerStanding(communityRef: string, options?: ReadOptions & {
        externalUserId?: string;
    }): Promise<unknown>;
    /** The invites read. A client without it (an SDK before `getEventTalentInvites`) answers the invites route 404. */
    getEventTalentInvites?(eventId: string, options?: ReadOptions): Promise<Conditional<{
        invites: Array<{
            invite_id: string;
            name: string;
            email: string;
            sent_at: string;
            status: string;
            dj_id: string | null;
        }>;
    }>>;
}
export type KitRoutesOptions = {
    client: KitGelatinClient;
    /** Who's signed in, from your session. Null for a visitor: they get the public reads only. */
    organizer: (request: Request) => Promise<KitOrganizer | null>;
    /** Whether this organizer may see this event of yours. Every event read and write asks; no answers 404. */
    canAccessEvent: (organizer: KitOrganizer, externalEventId: string) => Promise<boolean>;
    /** Where the routes are mounted. Defaults to `/api/talent`, as `createHttpLineupApi()` calls them. */
    basePath?: string;
    /** `partner_event_flow` (default) takes the card hold on your page; `gelatin_portal_handoff` sends the organizer to Gelatin's booking page for it. */
    authorizationPlacement?: "partner_event_flow" | "gelatin_portal_handoff";
    /** Make a Deal only: whether this organizer runs the group with this `community_ref`. Leave out and the standing route answers 404. */
    canAccessGroup?: (organizer: KitOrganizer, communityRef: string) => Promise<boolean>;
    /**
     * Invite a DJ who isn't on Gelatin yet. Build your event's details and call
     * the SDK's `inviteTalent`; return its answer as it is. Gelatin sends the
     * email. The kit has already checked the organizer may see the event.
     * Leave out and the invite route answers 404 (pass `invites={false}` to `LineupSection`).
     */
    inviteTalent?: (input: KitTalentInvite, organizer: KitOrganizer) => Promise<unknown>;
    /** For tests: today, for the profile's four-week calendar. */
    now?: () => Date;
};
type Handler = (request: Request) => Promise<Response>;
/** What the lineup's invite dialog sends. `event` is the browser's copy: read your own event by `externalEventId` instead of trusting it. */
export interface KitTalentInvite {
    event: Record<string, unknown> & {
        externalEventId: string;
    };
    name: string;
    email: string;
    note?: string;
}
/** The partner API's public profile of one DJ (`getDj`), the parts the kit shows. */
export type KitDjDetail = {
    id: string;
    name?: string;
    city?: string;
    tier?: string;
    image_url?: string | null;
    draw?: unknown;
    genres?: string[];
    published_rate_cents?: number | null;
    profile_page_url?: string;
    profile_url?: string;
    rating: {
        average: number;
        count: number;
    } | null;
    reviews: Array<{
        text: string;
        date: string;
        venue_name: string | null;
    }>;
    listen: Array<{
        platform: string;
        url: string;
    }>;
    socials: Array<{
        platform: string;
        handle: string | null;
        url: string;
    }>;
    upcoming_gigs: Array<{
        title: string;
        venue_name: string | null;
        city: string | null;
        starts_at: string;
        time_zone: string;
        ticket_url: string | null;
    }>;
};
/**
 * A lineup card from a DJ's full profile. `available` is not checked here:
 * sending the offer checks the night, and refuses with `dj_unavailable`.
 */
export declare function cardFromDetail(detail: KitDjDetail): {
    id: string;
    name: string;
    city: string;
    tier: string;
    profile_url: string;
    image_url: string | null;
    draw: {} | null;
    genres: string[];
    published_rate_cents: number | null;
    available: boolean;
};
/** The profile sheet's shape from Gelatin's: listen links as sets, anonymous reviews, gigs as upcoming events. */
export declare function profileFromDetail(detail: KitDjDetail, days: Array<{
    date: string;
    status: string;
}>): {
    id: string;
    calendar: {
        date: string;
        available: boolean;
    }[];
    sets: {
        id: string;
        title: string;
        duration_seconds: null;
        artwork_url: null;
        url: string;
    }[];
    patron_reviews: {
        average: number | null;
        count: number;
        items: {
            id: string;
            reviewer_name: null;
            stars: null;
            comment: string;
            event_context: string | null;
            date: string;
        }[];
    };
    upcoming_events: {
        id: string;
        title: string;
        venue: string | null;
        city: string | null;
        starts_at: string;
        time_zone: string;
        url: string | null;
    }[];
    past_events: never[];
    social_links: {
        platform: string;
        url: string;
        handle: string | null;
    }[];
};
/** `GET` and `POST` for a catch-all route such as `app/api/talent/[...path]/route.ts`. */
export declare function createKitRoutes(options: KitRoutesOptions): {
    GET: Handler;
    POST: Handler;
};
export {};
