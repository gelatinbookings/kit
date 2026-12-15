/**
 * The Partner API shapes this UI reads, as they go over the wire. These mirror
 * `@gelatinbookings/partner-sdk/types`; use that package on your backend.
 */
export declare const BUDGET_BANDS: readonly [{
    readonly key: "under_300";
    readonly label: "Under $300";
}, {
    readonly key: "300_to_600";
    readonly label: "$300–600";
}, {
    readonly key: "600_to_1000";
    readonly label: "$600–1,000";
}, {
    readonly key: "1000_plus";
    readonly label: "$1,000+";
}];
export type BudgetBand = (typeof BUDGET_BANDS)[number]["key"];
export type DjTier = "verified" | "top_performer" | "resident" | "city_pillar";
export interface DjDraw {
    min: number;
    max: number;
    avg: number | null;
    window: string;
}
export interface PublicDj {
    id: string;
    name: string;
    city: string;
    tier: DjTier;
    profile_url: string;
    image_url: string | null;
    draw: DjDraw | null;
    genres: string[];
    published_rate_cents: number | null;
    available: boolean;
}
/** One night on a DJ's calendar. Open or not free; the reason is never disclosed. */
export interface DjCalendarDay {
    /** `YYYY-MM-DD`. */
    date: string;
    available: boolean;
}
/** A set to listen to. It opens at the provider or on the DJ's profile; the file never travels. */
export interface DjSet {
    id: string;
    title: string;
    duration_seconds: number | null;
    artwork_url: string | null;
    url: string;
}
export interface DjUpcomingEvent {
    id: string;
    title: string;
    venue: string | null;
    city: string | null;
    /** ISO 8601 instant. */
    starts_at: string;
    /** The night's own IANA zone. */
    time_zone: string;
    url: string | null;
}
export interface DjPastEvent {
    id: string;
    title: string;
    /** `YYYY-MM-DD`. */
    date: string;
    /** The verified head count. Null when none exists; never shown as 0. */
    attendance: number | null;
    url: string | null;
}
/** A review from someone who saw the DJ play. Contact details are never part of it. */
export interface DjPatronReview {
    id: string;
    /** Gelatin's reviews are anonymous: null. */
    reviewer_name: string | null;
    /** 1 to 5, when known; Gelatin gives an average for the DJ instead, so null there. */
    stars: number | null;
    comment: string | null;
    /** Where they saw the DJ. */
    event_context: string | null;
    /** `YYYY-MM-DD`. */
    date: string;
}
export interface DjSocialLink {
    /** `instagram`, `tiktok`, `soundcloud` and so on. An unknown one is shown as sent. */
    platform: string;
    url: string;
    /** The DJ's handle on that platform, with or without the `@`. Leave it out where a platform has none. */
    handle?: string | null;
}
/** What the full profile adds to the catalog's card, from `GET /djs/{id}`. */
export interface DjProfile {
    id: string;
    /** The nights ahead, usually four weeks. */
    calendar: DjCalendarDay[];
    sets: DjSet[];
    /** Null average when there are no reviews; never shown as 0. */
    patron_reviews: {
        average: number | null;
        count: number;
        items: DjPatronReview[];
    };
    upcoming_events: DjUpcomingEvent[];
    past_events: DjPastEvent[];
    social_links: DjSocialLink[];
}
export interface DjCatalogQuery {
    city?: string;
    /** One genre: the API filters on a single value. */
    genre?: string;
    /** `YYYY-MM-DD`. Can't be combined with a set window. */
    date?: string;
    /** A set window instead of a date: both with an offset, plus the event's zone. `available` is then for the window. */
    set_starts_at?: string;
    set_ends_at?: string;
    time_zone?: string;
    /** Any number of bands. */
    budget?: readonly BudgetBand[];
    cursor?: string;
    limit?: number;
}
export interface DjCatalogPage {
    items: PublicDj[];
    next_cursor: string | null;
}
export interface DirectoryCity {
    name: string;
    label: string;
    dj_count: number;
}
export interface CityDirectory {
    countries: Array<{
        code: string | null;
        name: string;
        regions: Array<{
            code: string | null;
            name: string;
            cities: DirectoryCity[];
        }>;
    }>;
}
export interface DirectoryGenre {
    name: string;
    dj_count: number;
}
export interface GenreDirectory {
    genres: DirectoryGenre[];
}
export interface CityWaitlistResult {
    status: "subscribed" | "already_subscribed";
    city: {
        name: string;
        region: string;
        label: string;
    };
}
export type PartnerBookingStatus = "authorization_required" | "requested" | "negotiating" | "reauthorization_required" | "confirmed" | "declined" | "expired" | "cancelled";
export interface Money {
    currency: string;
    total_cents: number;
}
/**
 * How the organizer pays. `confirm_and_book`: a card hold, charged when the DJ
 * accepts. `make_a_deal`: the card holds Gelatin's $7 service fee alone, charged
 * if the DJ accepts; the organizer pays the DJ's fee directly, and while they owe
 * a DJ they can't add talent. Make a
 * Deal is switched on per partner by Gelatin.
 */
export type PartnerDeal = "confirm_and_book" | "make_a_deal";
/** One amount the organizer owes a DJ directly. */
export interface OwedAmount {
    external_request_id: string;
    dj_id: string;
    /** `unpaid_fee`: the DJ said a Make a Deal fee wasn't paid. `cancellation`: the DJ's share of a late cancellation. */
    reason: "unpaid_fee" | "cancellation";
    amount: Money;
    due_at: string;
}
/** Whether the organizer may add talent, and what they owe. `community_ref` is your ID for them, as you sent it. */
export interface OrganizerStanding {
    community_ref: string;
    may_add_talent: boolean;
    amount_owed: Money;
    owed: OwedAmount[];
}
export interface BookingRequestEngagement {
    id: string;
    external_request_id: string;
    dj_id: string;
    request_id: string;
    booking_id: string;
    offer_id: string;
    revision: number;
    /** What the organizer pays. On Make a Deal, the DJ's fee, paid to the DJ directly. */
    total_cents: number;
    currency: string;
    /** Sent only for Make a Deal; read absent as `confirm_and_book`. */
    deal?: PartnerDeal;
}
export interface BookingRequestResult {
    group_id: string;
    event_id: string;
    engagements: BookingRequestEngagement[];
}
export interface PaymentSessionResult {
    client_secret: string;
    publishable_key: string;
    total_cents: number;
    currency: string;
}
/** One checkout for every DJ on the event: it saves the card, then Gelatin places one hold per DJ. */
export interface EventPaymentSessionResult extends PaymentSessionResult {
    /** How many DJs the saved card will hold. */
    dj_count: number;
}
export type CancellationBlock = "event_started" | "already_cancelled" | "already_completed" | "not_cancellable";
/** What cancelling a booking would do right now, from Gelatin. Never worked out here. */
export interface CancellationPreview {
    booking_id: string;
    deal: PartnerDeal;
    cancellable: boolean;
    blocked_reason: CancellationBlock | null;
    currency: string;
    /** What was charged to the organizer's card. Zero while the card is only held. */
    charged_cents: number;
    /** What goes back to the organizer's card. */
    refund_cents: number;
    /** Confirm & Book: what the DJ is paid from the charge. Make a Deal: what the organizer owes the DJ directly. */
    dj_keeps_cents: number;
    /** The Gelatin service fee kept under the policy. */
    gelatin_keeps_cents: number;
    /** Nothing was charged: the card hold is released. */
    hold_released: boolean;
    /** The rule in plain words, shown before the organizer confirms. */
    rule: {
        code: string;
        text: string;
    };
}
export interface CancellationResult extends CancellationPreview {
    status: "cancelled";
    already_cancelled: boolean;
}
/** What a cancellation did, kept on the row so the money stays explained. */
export interface BookingCancellation {
    refundCents: number;
    djKeepsCents: number;
    holdReleased: boolean;
    currency: string;
}
export interface PortalLaunchResult {
    url: string;
    expires_at: string;
}
export interface DjBookingStatus {
    external_request_id: string;
    request_id: string;
    dj_id: string;
    status: PartnerBookingStatus;
    offer_revision: number;
    pending_party: "organizer" | "dj" | null;
    amount: Money | null;
    /** Sent only for Make a Deal; read absent as `confirm_and_book`. */
    deal?: PartnerDeal;
}
export interface EventBookings {
    external_event_id: string;
    revision: number;
    bookings: Array<{
        partner_booking_id: string;
        external_booking_id: string;
        requests: DjBookingStatus[];
    }>;
}
export type ConditionalRead<T> = {
    modified: false;
    etag: string | null;
} | {
    modified: true;
    etag: string | null;
    data: T;
};
export interface DjAlternates {
    request_id: string;
    dj_id: string;
    date: string;
    city: string | null;
    budget: {
        currency: string;
        dj_fee_cents: number;
    };
    items: PublicDj[];
}
export interface LineupEntry {
    dj_id: string;
    name: string;
    status: "confirmed" | "pending";
    profile_url: string;
    image_url: string | null;
    /** When the set starts, as a UTC instant. Null when no set time was chosen, and always null on a pending entry. */
    set_starts_at?: string | null;
    set_ends_at?: string | null;
    /** The sound the DJ named for this set, up to 80 characters. Null until they do, and always null on a pending entry. */
    sound?: string | null;
}
/** The event being built, from your event form. */
export interface LineupEvent {
    /** Your own event ID. */
    externalEventId: string;
    name: string;
    /** ISO 8601 with an offset. */
    startsAt: string;
    endsAt: string;
    /** IANA zone, for example `America/New_York`. */
    timeZone: string;
    venueName: string;
    venueAddress?: string;
    /** A `label` from the city directory, for example `Atlanta, GA`. */
    city: string;
    /** Your ID for the organizer or group running the event (the API's `community_ref`). Needed for Make a Deal; amounts owed attach to it. */
    communityRef?: string;
}
export type OfferSlot = "opening" | "support" | "headline" | "closing";
export type OfferRoom = "club" | "lounge" | "bar" | "warehouse" | "rooftop" | "outdoors" | "restaurant" | "hotel" | "event_hall" | "theater" | "festival" | "gallery" | "pop_up" | "boat" | "private_home";
export type OfferCrowd = "under_100" | "100_300" | "300_1000" | "over_1000";
export type OfferGear = "house" | "dj" | "both";
export type OfferGearItem = "cdj_3000" | "cdj_2000" | "xdj" | "turntables" | "controller" | "mixer" | "monitors" | "speakers" | "subwoofers" | "microphone" | "lights" | "laptop_stand";
export type OfferNeed = "soundcheck" | "clean_edits" | "requests" | "flyer";
/** What the organizer tells the DJ about the night, one piece at a time. Every piece is optional. */
export interface OfferDetails {
    slot: OfferSlot | null;
    room: OfferRoom | null;
    crowd: OfferCrowd | null;
    gear: OfferGear | null;
    /** What's in the booth. Only read when the house has some of the gear. */
    booth: OfferGearItem[];
    /** What the DJ brings. Only read when the DJ has some of the gear. */
    brings: OfferGearItem[];
    needs: OfferNeed[];
}
/** A DJ picked in Browse talent. Nothing has gone to Gelatin yet. */
export interface LineupDraft {
    kind: "draft";
    id: string;
    externalRequestId: string;
    dj: PublicDj;
    /** Whole dollars, as typed. */
    fee: string;
    details: OfferDetails;
    /** The set's start and end as `HH:MM` on the event's clock. Both or neither; empty holds the DJ for the whole event. */
    setStart: string;
    setEnd: string;
    deal: PartnerDeal;
    /** Gelatin refused this DJ with `409 dj_unavailable` on the last send. */
    taken: boolean;
}
/** A request Gelatin has. Its status always comes from the server. */
export interface LineupBooking {
    kind: "booking";
    id: string;
    externalRequestId: string;
    requestId: string;
    bookingId: string;
    dj: PublicDj;
    feeCents: number;
    /** What the organizer pays, from Gelatin. Never computed here. */
    totalCents: number;
    currency: string;
    status: PartnerBookingStatus;
    deal: PartnerDeal;
    /** The night as it was offered, so a replacement can take the same slot. */
    offer?: Pick<LineupDraft, "details" | "setStart" | "setEnd">;
    /** Set once the organizer cancels this booking here. */
    cancellation?: BookingCancellation;
    /** A cancelled booking whose slot now has someone else, so nothing of it is shown. */
    slotFilled?: boolean;
}
/** A DJ the organizer knows who isn't on Gelatin yet. Gelatin emails them the invitation; your backend sends none. */
export interface TalentInviteInput {
    event: LineupEvent;
    name: string;
    email: string;
    /** What the night is and what the organizer would like them to play. */
    note?: string;
}
/**
 * `already_invited`: this email was invited to this event before; nothing was sent again.
 * `already_on_gelatin`: the DJ can already be booked, so nothing was sent.
 * `dj` is their card when your backend could read it; offer them the night with it.
 */
export type TalentInviteResult = {
    status: "sent" | "already_invited";
} | {
    status: "already_on_gelatin";
    djId: string;
    dj?: PublicDj;
};
/**
 * `invited`: emailed, not on Gelatin yet. `joined`: on Gelatin, not bookable
 * yet (payouts, usually). `bookable`: you can offer them the night.
 * `expired`: the event started before they joined.
 */
export type TalentInviteStatus = "invited" | "joined" | "bookable" | "expired";
/** One invite as Gelatin has it. `dj` comes with `bookable`. */
export interface EventTalentInvite {
    id: string;
    name: string;
    email: string;
    /** ISO 8601. */
    sentAt: string;
    status: TalentInviteStatus;
    dj?: PublicDj;
}
/** An invitation on the lineup. No booking exists until the DJ joins and the organizer offers. */
export interface LineupInvite {
    kind: "invite";
    id: string;
    name: string;
    email: string;
    /** ISO 8601. */
    sentAt: string;
    /** Where the invite stands, once read from Gelatin. Missing on one just sent. */
    status?: TalentInviteStatus;
    /** At `bookable`: the DJ's card, ready to add to the lineup. */
    dj?: PublicDj;
}
export type LineupItem = LineupDraft | LineupBooking | LineupInvite;
