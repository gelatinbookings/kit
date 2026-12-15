import { LineupApiError, calendarDate } from "./index.js";
/**
 * Sample data standing in for your backend, so the preview runs with no
 * keys. DJs and prices here are made up. Totals follow Gelatin's fee model: the
 * DJ's fee plus a flat $7. The real figure always comes from the API.
 */
const SERVICE_FEE_CENTS = 700;
/** Illustrated sample avatars, so no real person appears in the preview. */
const photo = (id) => `https://api.dicebear.com/9.x/notionists-neutral/svg?seed=${id}&backgroundColor=e5e7eb,f3f4f6,d1d5db`;
const dj = (id, name, tier, genres, rate, draw, available = true, hasPhoto = true) => ({
    id,
    name,
    city: "Atlanta",
    tier,
    profile_url: `https://book.example.com/djs/${id}`,
    image_url: hasPhoto ? photo(id) : null,
    draw,
    genres,
    published_rate_cents: rate,
    available,
});
const window90 = "last 90 days";
export const SAMPLE_DJS = [
    dj("koyo", "KOYO", "top_performer", ["House", "Afrobeats"], 45000, { min: 180, max: 260, avg: 215, window: window90 }),
    dj("nightform", "NIGHTFORM", "city_pillar", ["Techno", "Bass"], null, { min: 240, max: 330, avg: 281, window: window90 }),
    dj("blkmtn", "BLKMTN", "resident", ["Baile funk", "Jersey club"], 39000, { min: 150, max: 205, avg: 172, window: window90 }),
    dj("sable", "Sable Hart", "verified", ["Soul", "Disco"], 27500, { min: 95, max: 140, avg: 118, window: window90 }),
    dj("tunde", "Tunde O.", "verified", ["Afrobeats", "Hip-hop"], null, null, true, false),
    dj("mara", "Mara Vale", "resident", ["House", "Disco"], 52000, { min: 130, max: 190, avg: 160, window: window90 }, false),
];
const BANDS = {
    koyo: "300_to_600",
    nightform: "600_to_1000",
    blkmtn: "300_to_600",
    sable: "under_300",
    tunde: "under_300",
    mara: "300_to_600",
};
const wait = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));
/** What each sample DJ says they'll play, once confirmed. */
const SOUNDS = { koyo: "House / Afrobeats mix", nightform: "Peak-time techno", blkmtn: "Baile funk and Jersey club", sable: "Soul and disco, all vinyl", mara: "Disco house" };
const SAMPLE_ZONE = "America/New_York";
const sampleLink = (path) => `https://www.example.com/${path}`;
/** Made-up profiles. Tunde O. is deliberately thin, to show the sections that aren't there. */
const SAMPLE_PROFILES = {
    koyo: {
        // As `createKitRoutes` gives them: the partner API's listen links, by platform.
        sets: [
            { id: "listen-0", title: "SoundCloud", duration_seconds: null, artwork_url: null, url: sampleLink("soundcloud/koyo") },
            { id: "listen-1", title: "Spotify", duration_seconds: null, artwork_url: null, url: sampleLink("spotify/koyo") },
        ],
        patron_reviews: {
            average: 4.8,
            count: 12,
            items: [
                { id: "r1", reviewer_name: null, stars: null, comment: "Packed floor from the first track to the last. Read the room all night.", event_context: "The Low Room", date: "2026-10-31" },
                { id: "r2", reviewer_name: null, stars: null, comment: "Best set I've heard this year. The Afrobeats run around midnight had everybody moving.", event_context: "Copper Hall", date: "2026-10-17" },
                { id: "r3", reviewer_name: null, stars: null, comment: "Great energy. Sound was a little loud where I stood, but the music was right.", event_context: null, date: "2026-10-03" },
                { id: "r4", reviewer_name: null, stars: null, comment: null, event_context: "The Low Room", date: "2026-09-26" },
            ],
        },
        upcoming_events: [
            { id: "u1", title: "Sunday Bounce", venue: "Copper Hall", city: "Atlanta", starts_at: "2026-11-29T21:00:00Z", time_zone: SAMPLE_ZONE, url: sampleLink("events/sunday-bounce") },
            { id: "u2", title: "Night Market", venue: "The Low Room", city: "Atlanta", starts_at: "2026-12-05T03:00:00Z", time_zone: SAMPLE_ZONE, url: null },
        ],
        // The partner API has no past events; the section stays hidden.
        past_events: [],
        social_links: [
            { platform: "instagram", url: sampleLink("instagram/koyo"), handle: "koyo" },
            { platform: "tiktok", url: sampleLink("tiktok/koyo"), handle: "koyo.dj" },
        ],
    },
    tunde: {
        sets: [],
        patron_reviews: { average: null, count: 0, items: [] },
        upcoming_events: [],
        past_events: [],
        social_links: [{ platform: "instagram", url: sampleLink("instagram/tunde"), handle: "tunde.o" }],
    },
};
const OTHER_PROFILE = (name) => ({
    sets: [{ id: "listen-0", title: "Mixcloud", duration_seconds: null, artwork_url: null, url: sampleLink("mixcloud/dj") }],
    patron_reviews: {
        average: 4.5,
        count: 2,
        items: [
            { id: "r1", reviewer_name: null, stars: null, comment: "Kept the room going all night.", event_context: "The Low Room", date: "2026-10-24" },
            { id: "r2", reviewer_name: null, stars: null, comment: "Really good. I'd go again.", event_context: null, date: "2026-10-10" },
        ],
    },
    upcoming_events: [{ id: "u1", title: "Friday Frequency", venue: "Copper Hall", city: "Atlanta", starts_at: "2026-12-05T03:00:00Z", time_zone: SAMPLE_ZONE, url: null }],
    past_events: [],
    social_links: [
        { platform: "instagram", url: sampleLink("instagram/dj"), handle: name.toLowerCase().replace(/[^a-z0-9]+/g, ".") },
    ],
});
/** Four weeks from a fixed Monday, so stories render the same. A night with a gig is never open, and the story's night follows the catalog. */
function sampleCalendar(dj, profile) {
    const gigs = new Set(profile.upcoming_events.map((event) => calendarDate(event.starts_at, event.time_zone)));
    const seed = dj.id.length;
    return Array.from({ length: 28 }, (_, index) => {
        const date = new Date(Date.UTC(2026, 10, 16 + index)).toISOString().slice(0, 10);
        const available = date === "2026-11-20" ? dj.available : !gigs.has(date) && (index + seed) % 5 !== 0;
        return { date, available };
    });
}
const RULES = {
    hold: "You haven't been charged, so cancelling is free. Any hold on your card is released.",
    over_7_days: "7 or more days before the event, you get the DJ's fee back. Gelatin's service fee isn't refunded.",
    two_to_7_days: "Between 2 and 7 days before the event, the DJ keeps half their fee and you get the other half back. Gelatin's service fee isn't refunded.",
    under_48_hours: "Less than 48 hours before the event, the DJ keeps their whole fee. Gelatin's service fee isn't refunded.",
};
const DJ_SHARE = { over_7_days: 0, two_to_7_days: 0.5, under_48_hours: 1 };
/** A set window overlaps the sample DJs' other bookings between these hours (on the event's clock, UTC here). */
const BUSY_WINDOW = { djId: "koyo", from: "2026-11-21T06:00:00Z", to: "2026-11-21T09:00:00Z" };
const overlaps = (aStart, aEnd, bStart, bEnd) => new Date(aStart).getTime() < new Date(bEnd).getTime() && new Date(bStart).getTime() < new Date(aEnd).getTime();
export function createMockApi(options = {}) {
    const requests = new Map();
    let revision = 1;
    let takenDjId = options.takenDjId;
    let owes = options.owes ?? false;
    const invites = [...(options.invites ?? [])];
    const onGelatin = new Map(Object.entries(options.onGelatin ?? {}).map(([email, djId]) => [email.toLowerCase(), djId]));
    const setStatus = (requestId, status, amountCents) => {
        const request = requests.get(requestId);
        if (!request)
            return;
        request.status = status;
        if (amountCents !== undefined)
            request.amount = { currency: "usd", total_cents: amountCents };
        revision += 1;
    };
    const previewOf = (bookingId) => {
        const request = [...requests.values()].find((item) => `bkg_${item.request_id}` === bookingId);
        if (!request)
            throw new LineupApiError("resource_unavailable", "That booking is unavailable.", 404);
        const window = options.cancelWindow ?? "over_7_days";
        const djKeeps = Math.round(request.feeCents * DJ_SHARE[window]);
        const base = { booking_id: bookingId, cancellable: true, blocked_reason: null, currency: "usd" };
        // GEL-802: once Make a Deal's $7 is charged it's kept, and the DJ's share is owed directly.
        if (request.deal === "make_a_deal" && request.status === "confirmed") {
            return { ...base, deal: "make_a_deal", charged_cents: SERVICE_FEE_CENTS, refund_cents: 0, dj_keeps_cents: djKeeps, gelatin_keeps_cents: SERVICE_FEE_CENTS, hold_released: false, rule: { code: window, text: djKeeps > 0 ? `You owe the DJ ${window === "two_to_7_days" ? "half their fee" : "their whole fee"}, paid to them directly.` : "7 or more days before the event, cancelling costs nothing." } };
        }
        if (request.status !== "confirmed") {
            return { ...base, deal: request.deal ?? "confirm_and_book", charged_cents: 0, refund_cents: 0, dj_keeps_cents: 0, gelatin_keeps_cents: 0, hold_released: true, rule: { code: "free_before_acceptance", text: RULES.hold } };
        }
        return {
            ...base,
            deal: "confirm_and_book",
            charged_cents: request.amount?.total_cents ?? 0,
            refund_cents: request.feeCents - djKeeps,
            dj_keeps_cents: djKeeps,
            gelatin_keeps_cents: SERVICE_FEE_CENTS,
            hold_released: false,
            rule: { code: window, text: RULES[window] },
        };
    };
    const api = {
        async listDjs(query) {
            await wait();
            if (options.catalogDown)
                throw new LineupApiError("temporarily_unavailable", "Talent is unavailable.", 503);
            if (query.city !== "Atlanta, GA")
                return { items: [], next_cursor: null };
            const items = SAMPLE_DJS.filter((item) => (!query.budget?.length || query.budget.includes(BANDS[item.id])) &&
                (!query.genre || item.genres.includes(query.genre))).map((item) => {
                // With a window, `available` is for that window: one sample DJ has a set elsewhere late in the night.
                if (!query.set_starts_at || !query.set_ends_at)
                    return item;
                const busy = item.id === BUSY_WINDOW.djId && overlaps(query.set_starts_at, query.set_ends_at, BUSY_WINDOW.from, BUSY_WINDOW.to);
                return busy ? { ...item, available: false } : item;
            });
            return { items, next_cursor: null };
        },
        async getDjProfile(djId) {
            await wait(350);
            const route = options.profileRoute ?? "live";
            if (route === "missing")
                throw new LineupApiError("not_found", "No such route.", 404);
            if (route === "down")
                throw new LineupApiError("temporarily_unavailable", "The profile is unavailable.", 503);
            const item = SAMPLE_DJS.find((candidate) => candidate.id === djId);
            if (!item)
                throw new LineupApiError("not_found", "No such DJ.", 404);
            const profile = SAMPLE_PROFILES[djId] ?? OTHER_PROFILE(item.name);
            return { id: djId, calendar: sampleCalendar(item, profile), ...profile };
        },
        async listCities() {
            return {
                countries: [
                    {
                        code: "US",
                        name: "United States",
                        regions: [
                            {
                                code: "GA",
                                name: "Georgia",
                                cities: [
                                    { name: "Atlanta", label: "Atlanta, GA", dj_count: SAMPLE_DJS.length },
                                    { name: "Savannah", label: "Savannah, GA", dj_count: 0 },
                                ],
                            },
                        ],
                    },
                ],
            };
        },
        async listGenres(query) {
            if (query.city !== "Atlanta, GA")
                return { genres: [] };
            const counts = new Map();
            for (const item of SAMPLE_DJS) {
                if (query.budget?.length && !query.budget.includes(BANDS[item.id]))
                    continue;
                for (const genre of item.genres)
                    counts.set(genre, (counts.get(genre) ?? 0) + 1);
            }
            return { genres: [...counts].map(([name, dj_count]) => ({ name, dj_count })).sort((a, b) => b.dj_count - a.dj_count) };
        },
        async joinCityWaitlist(input) {
            await wait();
            return { status: "subscribed", city: { name: input.city.split(",")[0] ?? input.city, region: "GA", label: input.city } };
        },
        async submitOffers(input) {
            await wait(500);
            const refused = input.offers.find((offer) => offer.djId === takenDjId);
            if (refused) {
                takenDjId = undefined;
                throw new LineupApiError("dj_unavailable", "That DJ is no longer free.", 409, refused.externalRequestId);
            }
            if (owes && input.offers.some((offer) => offer.deal === "make_a_deal")) {
                throw new LineupApiError("organizer_owes", "This organizer owes a DJ and can't add talent until that's settled.", 403);
            }
            const engagements = input.offers.map((offer, index) => {
                const requestId = `req_${offer.djId}_${Date.now()}_${index}`;
                const deal = offer.deal ?? "confirm_and_book";
                // Make a Deal's total is the DJ's fee, paid to them directly; its card holds Gelatin's $7 alone (GEL-802).
                const total = deal === "make_a_deal" ? offer.feeCents : offer.feeCents + SERVICE_FEE_CENTS;
                requests.set(requestId, {
                    external_request_id: offer.externalRequestId,
                    request_id: requestId,
                    dj_id: offer.djId,
                    status: "authorization_required",
                    offer_revision: 1,
                    pending_party: null,
                    amount: { currency: "usd", total_cents: total },
                    ...(deal === "make_a_deal" ? { deal } : {}),
                    feeCents: offer.feeCents,
                    setStartsAt: offer.setStartsAt ?? null,
                    setEndsAt: offer.setEndsAt ?? null,
                });
                return {
                    id: `eng_${requestId}`,
                    external_request_id: offer.externalRequestId,
                    dj_id: offer.djId,
                    request_id: requestId,
                    booking_id: `bkg_${requestId}`,
                    offer_id: `off_${requestId}`,
                    revision: 1,
                    total_cents: total,
                    currency: "usd",
                    ...(deal === "make_a_deal" ? { deal } : {}),
                };
            });
            revision += 1;
            return { group_id: "grp_preview", event_id: input.event.externalEventId, engagements };
        },
        async createPaymentSession({ requestId }) {
            await wait(700);
            const request = requests.get(requestId);
            if (!request?.amount)
                throw new LineupApiError("resource_unavailable", "This offer can't be paid.", 409);
            const held = request.deal === "make_a_deal" ? SERVICE_FEE_CENTS : request.amount.total_cents;
            return { client_secret: "preview_secret", publishable_key: "preview_key", total_cents: held, currency: "usd" };
        },
        async createEventPaymentSession() {
            await wait(700);
            if (options.eventCheckout === "off")
                throw new LineupApiError("event_checkout_unavailable", "One checkout isn't available for this partner.", 409);
            if (options.eventCheckout === "saved")
                throw new LineupApiError("card_already_saved", "This organizer already has a saved card.", 409);
            const waiting = [...requests.values()].filter((request) => request.status === "authorization_required");
            if (waiting.length === 0)
                throw new LineupApiError("nothing_to_pay", "No DJ on this event needs a card hold now.", 409);
            return { client_secret: "preview_secret", publishable_key: "preview_key", total_cents: waiting.reduce((sum, request) => sum + (request.deal === "make_a_deal" ? SERVICE_FEE_CENTS : (request.amount?.total_cents ?? 0)), 0), currency: "usd", dj_count: waiting.length };
        },
        async previewCancellation({ bookingId }) {
            await wait(500);
            return previewOf(bookingId);
        },
        async cancelBooking({ bookingId }) {
            await wait(700);
            const preview = previewOf(bookingId);
            const request = [...requests.values()].find((item) => `bkg_${item.request_id}` === bookingId);
            if (request)
                setStatus(request.request_id, "cancelled");
            return { ...preview, status: "cancelled", already_cancelled: false };
        },
        async createPortalLaunch() {
            await wait();
            return { url: "/states#portal", expires_at: new Date(Date.now() + 60000).toISOString() };
        },
        async getEventBookings(externalEventId, etag) {
            const tag = `"${revision}"`;
            if (etag === tag)
                return { modified: false, etag };
            return {
                modified: true,
                etag: tag,
                data: {
                    external_event_id: externalEventId,
                    revision,
                    bookings: [{ partner_booking_id: "pbk_preview", external_booking_id: "ebk_preview", requests: [...requests.values()] }],
                },
            };
        },
        async listAlternates(_externalEventId, requestId) {
            await wait();
            const request = requests.get(requestId);
            return {
                request_id: requestId,
                dj_id: request?.dj_id ?? "",
                date: "2026-11-20",
                city: "Atlanta, GA",
                budget: { currency: "usd", dj_fee_cents: request?.feeCents ?? 0 },
                items: SAMPLE_DJS.filter((item) => item.available && item.id !== request?.dj_id).slice(0, 5),
            };
        },
        async getEventLineup() {
            return {
                entries: [...requests.values()]
                    .filter((request) => request.status === "confirmed")
                    .map((request) => {
                    const item = SAMPLE_DJS.find((candidate) => candidate.id === request.dj_id);
                    return {
                        dj_id: request.dj_id,
                        name: item?.name ?? "",
                        status: "confirmed",
                        profile_url: item?.profile_url ?? "",
                        image_url: item?.image_url ?? null,
                        set_starts_at: request.setStartsAt,
                        set_ends_at: request.setEndsAt,
                        sound: SOUNDS[request.dj_id] ?? null,
                    };
                }),
            };
        },
        async inviteTalent(input) {
            await wait(500);
            const key = input.email.trim().toLowerCase();
            const known = SAMPLE_DJS.find((dj) => dj.id === onGelatin.get(key));
            if (known)
                return { status: "already_on_gelatin", djId: known.id, dj: known };
            if (invites.some((invite) => invite.email.toLowerCase() === key))
                return { status: "already_invited" };
            invites.push({ id: `inv_${invites.length + 1}`, name: input.name.trim(), email: key, sentAt: new Date().toISOString(), status: "invited" });
            return { status: "sent" };
        },
        async listInvites() {
            await wait();
            return { invites: invites.map((invite) => ({ ...invite })) };
        },
        async getOrganizerStanding(communityRef) {
            await wait();
            if (!options.makeADeal)
                throw new LineupApiError("not_found", "Make a Deal isn't on for this partner.", 404);
            return owes
                ? {
                    community_ref: communityRef,
                    may_add_talent: false,
                    amount_owed: { currency: "usd", total_cents: 35000 },
                    owed: [{ external_request_id: "ext_owed_1", dj_id: "sable", reason: "unpaid_fee", amount: { currency: "usd", total_cents: 35000 }, due_at: "2026-10-30T04:00:00Z" }],
                }
                : { community_ref: communityRef, may_add_talent: true, amount_owed: { currency: "usd", total_cents: 0 }, owed: [] };
        },
    };
    return {
        api,
        /** The organizer paid what they owed, so they may add talent again. */
        settled() {
            owes = false;
            revision += 1;
        },
        /** Gelatin's Stripe webhook landing a moment after checkout finishes. */
        holdPlaced(requestId) {
            setTimeout(() => setStatus(requestId, "requested"), 900);
        },
        /** The webhook for the one checkout: one hold per DJ, a moment later. */
        eventHoldsPlaced() {
            setTimeout(() => {
                for (const request of requests.values()) {
                    if (request.status === "authorization_required")
                        setStatus(request.request_id, "requested");
                }
            }, 900);
        },
        answer(requestId, answer) {
            const request = requests.get(requestId);
            if (!request)
                return;
            if (answer === "accept")
                setStatus(requestId, "confirmed");
            if (answer === "pass")
                setStatus(requestId, "declined");
            if (answer === "no_answer")
                setStatus(requestId, "expired");
            if (answer === "new_price")
                setStatus(requestId, "reauthorization_required", request.feeCents + 7000 + (request.deal === "make_a_deal" ? 0 : SERVICE_FEE_CENTS));
        },
        /** A portal review, then the DJ answering. */
        reviewed(requestId) {
            setStatus(requestId, "negotiating");
        },
        cancelLive() {
            for (const request of requests.values()) {
                if (!["declined", "expired", "cancelled"].includes(request.status))
                    setStatus(request.request_id, "cancelled");
            }
        },
    };
}
export { MockCheckoutFrame } from "./mock-checkout.js";
