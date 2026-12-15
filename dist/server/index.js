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
const json = (status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "private, no-store", ...headers } });
const refuse = (status, code, message) => json(status, { code, message });
const notFound = () => refuse(404, "not_found", "That isn't available.");
const signIn = () => refuse(401, "sign_in_required", "Sign in to continue.");
/** A refusal from Gelatin, by the SDK's shape: its status and code go back to the components. */
function gelatinRefusal(error) {
    if (!(error instanceof Error))
        return null;
    const e = error;
    if (typeof e.status !== "number" || typeof e.code !== "string" || e.status < 400 || e.status > 499)
        return null;
    return json(e.status, { code: e.code, message: e.message, ...(typeof e.externalRequestId === "string" ? { external_request_id: e.externalRequestId } : {}) });
}
const text = (value, max = 500) => typeof value === "string" && value.length > 0 && value.length <= max;
const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
async function body(request) {
    try {
        const parsed = await request.json();
        return isObject(parsed) ? parsed : null;
    }
    catch {
        return null;
    }
}
/** The kit's offers, as Gelatin's booking request, for the signed-in organizer. Null when the body isn't one. */
function bookingRequest(input, organizer, placement) {
    const event = input.event;
    const offers = input.offers;
    if (!isObject(event) || !Array.isArray(offers) || offers.length === 0 || offers.length > 25)
        return null;
    const { externalEventId, name, startsAt, endsAt, timeZone, venueName, venueAddress } = event;
    if (!text(externalEventId, 200) || !text(name, 200) || !text(startsAt, 40) || !text(endsAt, 40) || !text(timeZone, 80) || !text(venueName, 200))
        return null;
    if (!text(input.returnUrl, 2000))
        return null;
    const requests = [];
    for (const offer of offers) {
        if (!isObject(offer) || !text(offer.djId, 100) || typeof offer.feeCents !== "number" || !Number.isInteger(offer.feeCents) || offer.feeCents <= 0)
            return null;
        requests.push({
            ...(text(offer.externalRequestId, 200) ? { external_request_id: offer.externalRequestId } : {}),
            dj_id: offer.djId,
            initial_offer: { currency: "usd", dj_fee_cents: offer.feeCents, ...(text(offer.note, 600) ? { note: offer.note } : {}) },
            ...(offer.deal === "make_a_deal" || offer.deal === "confirm_and_book" ? { deal: offer.deal } : {}),
            ...(text(offer.setStartsAt, 40) && text(offer.setEndsAt, 40) ? { set_starts_at: offer.setStartsAt, set_ends_at: offer.setEndsAt } : {}),
        });
    }
    const communityRef = text(event.communityRef, 200) ? event.communityRef : undefined;
    return {
        eventId: externalEventId,
        request: {
            external_event_id: externalEventId,
            ...(text(input.externalBookingId, 200) ? { external_booking_id: input.externalBookingId } : {}),
            organizer: {
                external_user_id: organizer.external_user_id,
                email: organizer.email,
                ...(organizer.display_name ? { display_name: organizer.display_name } : {}),
                ...(organizer.email_verified !== undefined ? { email_verified: organizer.email_verified } : {}),
                ...(communityRef ? { community_ref: communityRef } : {}),
            },
            event: { name, starts_at: startsAt, ends_at: endsAt, time_zone: timeZone, venue_name: venueName, ...(text(venueAddress, 300) ? { venue_address: venueAddress } : {}) },
            requests,
            authorization_placement: placement,
            return_url: input.returnUrl,
        },
    };
}
const PLATFORMS = {
    soundcloud: "SoundCloud", mixcloud: "Mixcloud", spotify: "Spotify", youtube: "YouTube", twitch: "Twitch",
    instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook", x: "X", linktree: "Linktree", website: "Website",
};
function addDays(date, days) {
    const d = new Date(`${date}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}
/**
 * A lineup card from a DJ's full profile. `available` is not checked here:
 * sending the offer checks the night, and refuses with `dj_unavailable`.
 */
export function cardFromDetail(detail) {
    return {
        id: detail.id,
        name: detail.name ?? "",
        city: detail.city ?? "",
        tier: detail.tier ?? "verified",
        profile_url: detail.profile_page_url ?? detail.profile_url ?? "",
        image_url: detail.image_url ?? null,
        draw: detail.draw ?? null,
        genres: detail.genres ?? [],
        published_rate_cents: detail.published_rate_cents ?? null,
        available: true,
    };
}
/** The profile sheet's shape from Gelatin's: listen links as sets, anonymous reviews, gigs as upcoming events. */
export function profileFromDetail(detail, days) {
    return {
        id: detail.id,
        calendar: days.map((day) => ({ date: day.date, available: day.status === "available" })),
        sets: (detail.listen ?? []).map((link, i) => ({ id: `listen-${i}`, title: PLATFORMS[link.platform] ?? link.platform, duration_seconds: null, artwork_url: null, url: link.url })),
        patron_reviews: {
            average: detail.rating?.average ?? null,
            count: detail.rating?.count ?? 0,
            items: (detail.reviews ?? []).map((review, i) => ({ id: `review-${i}`, reviewer_name: null, stars: null, comment: review.text, event_context: review.venue_name, date: review.date })),
        },
        upcoming_events: (detail.upcoming_gigs ?? []).map((gig, i) => ({ id: `gig-${i}`, title: gig.title, venue: gig.venue_name, city: gig.city, starts_at: gig.starts_at, time_zone: gig.time_zone, url: gig.ticket_url })),
        past_events: [],
        social_links: (detail.socials ?? []).map((link) => ({ platform: link.platform, url: link.url, handle: link.handle })),
    };
}
/** The catalog filters the kit sends, read from the query string. */
function catalogQuery(params) {
    const query = {};
    for (const key of ["city", "date", "genre", "set_starts_at", "set_ends_at", "time_zone", "cursor"]) {
        const value = params.get(key);
        if (value)
            query[key] = value;
    }
    const budget = params.getAll("budget");
    if (budget.length)
        query.budget = budget;
    const limit = Number(params.get("limit"));
    if (Number.isInteger(limit) && limit > 0)
        query.limit = limit;
    return query;
}
/** `GET` and `POST` for a catch-all route such as `app/api/talent/[...path]/route.ts`. */
export function createKitRoutes(options) {
    const { client } = options;
    const base = (options.basePath ?? "/api/talent").replace(/\/+$/, "");
    const placement = options.authorizationPlacement ?? "partner_event_flow";
    function route(request) {
        const path = new URL(request.url).pathname;
        if (path !== base && !path.startsWith(`${base}/`))
            return null;
        return path.slice(base.length).split("/").filter(Boolean).map(decodeURIComponent);
    }
    /** The signed-in organizer when they may see the event; otherwise the response to send. */
    async function owner(request, eventId) {
        const organizer = await options.organizer(request);
        if (!organizer)
            return signIn();
        return (await options.canAccessEvent(organizer, eventId)) ? organizer : notFound();
    }
    /** A bookable DJ's card, or nothing: the invite still shows without it. */
    async function cardOf(djId, signal) {
        try {
            const read = await client.getDj(djId, { signal });
            return read.modified && read.data.name ? cardFromDetail(read.data) : undefined;
        }
        catch {
            return undefined;
        }
    }
    async function guarded(run) {
        try {
            return await run();
        }
        catch (error) {
            return gelatinRefusal(error) ?? refuse(503, "temporarily_unavailable", "Talent is unavailable right now. Try again in a minute.");
        }
    }
    const GET = (request) => guarded(async () => {
        const parts = route(request);
        if (!parts)
            return notFound();
        const params = new URL(request.url).searchParams;
        const signal = request.signal;
        const [head, id, sub, requestId, tail] = parts;
        if (head === "djs" && parts.length === 1)
            return json(200, await client.listDjs(catalogQuery(params), { signal }));
        if (head === "djs" && parts.length === 2 && id) {
            const today = (options.now?.() ?? new Date()).toISOString().slice(0, 10);
            const [read, calendar] = await Promise.all([
                client.getDj(id, { signal }),
                // The calendar is a nicety: the profile shows without it.
                client.getDjAvailability(id, { from: today, to: addDays(today, 27) }, { signal }).catch(() => null),
            ]);
            if (!read.modified)
                return notFound();
            return json(200, profileFromDetail(read.data, calendar?.modified ? calendar.data.days : []));
        }
        if (head === "cities" && parts.length === 1)
            return json(200, await client.listCities({ signal }));
        if (head === "genres" && parts.length === 1) {
            const query = {};
            if (params.get("city"))
                query.city = params.get("city");
            if (params.getAll("budget").length)
                query.budget = params.getAll("budget");
            return json(200, await client.listGenres(query, { signal }));
        }
        if (head === "events" && id && sub === "lineup" && parts.length === 3) {
            const includePending = params.get("include") === "pending";
            if (includePending) {
                const who = await owner(request, id);
                if (who instanceof Response)
                    return who;
            }
            const read = await client.getEventLineup(id, { signal, includePending });
            return read.modified ? json(200, read.data) : notFound();
        }
        if (head === "events" && id && sub === "invites" && parts.length === 3) {
            const read = client.getEventTalentInvites?.bind(client);
            if (!read)
                return notFound();
            const who = await owner(request, id);
            if (who instanceof Response)
                return who;
            const result = await read(id, { signal });
            const invites = result.modified ? result.data.invites : [];
            return json(200, {
                invites: await Promise.all(invites.map(async (invite) => {
                    const dj = invite.status === "bookable" && invite.dj_id ? await cardOf(invite.dj_id, signal) : undefined;
                    return { id: invite.invite_id, name: invite.name, email: invite.email, sentAt: invite.sent_at, status: invite.status, ...(dj ? { dj } : {}) };
                })),
            });
        }
        if (head === "events" && id && sub === "bookings" && parts.length === 3) {
            const who = await owner(request, id);
            if (who instanceof Response)
                return who;
            const ifNoneMatch = request.headers.get("if-none-match") ?? undefined;
            const read = await client.getEventBookings(id, { signal, ifNoneMatch });
            const etag = read.etag ? { ETag: read.etag } : {};
            return read.modified ? json(200, read.data, etag) : new Response(null, { status: 304, headers: { ...etag, "cache-control": "private, no-store" } });
        }
        if (head === "events" && id && sub === "bookings" && requestId && tail === "alternates" && parts.length === 5) {
            const who = await owner(request, id);
            if (who instanceof Response)
                return who;
            return json(200, await client.listAlternates(id, requestId, { signal }));
        }
        if (head === "organizers" && id && sub === "standing" && parts.length === 3) {
            if (!options.canAccessGroup)
                return notFound();
            const organizer = await options.organizer(request);
            if (!organizer)
                return signIn();
            if (!(await options.canAccessGroup(organizer, id)))
                return notFound();
            return json(200, await client.getOrganizerStanding(id, { signal, externalUserId: organizer.external_user_id }));
        }
        return notFound();
    });
    const POST = (request) => guarded(async () => {
        const parts = route(request);
        if (!parts)
            return notFound();
        const signal = request.signal;
        const idempotencyKey = request.headers.get("idempotency-key") ?? undefined;
        const [head, id, sub, bookingId, tail, last] = parts;
        if (head === "city-waitlist" && parts.length === 1) {
            const input = await body(request);
            if (!input || !text(input.email, 254) || !text(input.city, 200) || input.consent !== true)
                return refuse(400, "invalid_request", "Enter your email and agree to hear from us.");
            return json(200, await client.joinCityWaitlist({ email: input.email, city: input.city, consent: true, ...(text(input.source, 80) ? { source: input.source } : {}) }, { signal }));
        }
        if (head === "offers" && parts.length === 1) {
            const organizer = await options.organizer(request);
            if (!organizer)
                return signIn();
            const input = await body(request);
            const built = input && bookingRequest(input, organizer, placement);
            if (!built)
                return refuse(400, "invalid_request", "Those offers couldn't be read. Reload the page and try again.");
            if (!(await options.canAccessEvent(organizer, built.eventId)))
                return notFound();
            return json(200, await client.submitBookingRequests(built.request, { signal, idempotencyKey }));
        }
        if (head === "payment-session" && parts.length === 1) {
            const input = await body(request);
            if (!input || !text(input.externalEventId, 200) || !text(input.requestId, 100))
                return refuse(400, "invalid_request", "That payment couldn't be read.");
            const who = await owner(request, input.externalEventId);
            if (who instanceof Response)
                return who;
            return json(200, await client.createPaymentSession({ external_event_id: input.externalEventId, external_user_id: who.external_user_id, resource: { kind: "request", id: input.requestId } }, { signal, idempotencyKey }));
        }
        if (head === "events" && id && sub === "payment-session" && parts.length === 3) {
            const who = await owner(request, id);
            if (who instanceof Response)
                return who;
            return json(200, await client.createEventPaymentSession({ external_event_id: id, external_user_id: who.external_user_id }, { signal, idempotencyKey }));
        }
        if (head === "portal-launch" && parts.length === 1) {
            const input = await body(request);
            const resource = input?.resource;
            if (!input || !text(input.externalEventId, 200) || !text(input.returnUrl, 2000) || !isObject(resource) || (resource.kind !== "request" && resource.kind !== "booking") || !text(resource.id, 100)) {
                return refuse(400, "invalid_request", "That link couldn't be made.");
            }
            const who = await owner(request, input.externalEventId);
            if (who instanceof Response)
                return who;
            return json(200, await client.createPortalLaunch({ external_event_id: input.externalEventId, external_user_id: who.external_user_id, resource: { kind: resource.kind, id: resource.id }, return_url: input.returnUrl }, { signal, idempotencyKey }));
        }
        // /events/:eventId/bookings/:bookingId/cancel[/preview]
        if (head === "events" && id && sub === "bookings" && bookingId && tail === "cancel" && (parts.length === 5 || (parts.length === 6 && last === "preview"))) {
            const who = await owner(request, id);
            if (who instanceof Response)
                return who;
            // The booking must be on this event: read its status and find it there.
            const status = await client.getEventBookings(id, { signal });
            const onEvent = status.modified && status.data.bookings.some((group) => group.requests.some((item) => item.booking_id === bookingId));
            if (!onEvent)
                return notFound();
            return json(200, parts.length === 6
                ? await client.previewCancellation(bookingId, { signal })
                : await client.cancelBooking(bookingId, { signal, idempotencyKey }));
        }
        if (head === "invites" && parts.length === 1) {
            if (!options.inviteTalent)
                return notFound();
            const input = await body(request);
            const event = input?.event;
            const note = input?.note;
            if (!input || !isObject(event) || !text(event.externalEventId, 200) || !text(input.name, 200) || !text(input.email, 254) || !(note === undefined || note === "" || text(note, 500))) {
                const organizer = await options.organizer(request);
                return organizer ? refuse(400, "invalid_request", "That invite couldn't be read.") : signIn();
            }
            const who = await owner(request, event.externalEventId);
            if (who instanceof Response)
                return who;
            const result = await options.inviteTalent({ event: { ...event, externalEventId: event.externalEventId }, name: input.name, email: input.email, ...(note ? { note } : {}) }, who);
            // The SDK's answer as it is: only the status goes to the browser, and the DJ's id when they're already bookable.
            const answer = isObject(result) ? result : {};
            if (answer.status === "already_on_gelatin") {
                const djId = text(answer.dj_id, 100) ? answer.dj_id : text(answer.djId, 100) ? answer.djId : null;
                if (!djId)
                    return refuse(503, "temporarily_unavailable", "Talent is unavailable right now. Try again in a minute.");
                const dj = await cardOf(djId, signal);
                return json(200, { status: "already_on_gelatin", djId, ...(dj ? { dj } : {}) });
            }
            return json(200, { status: answer.status === "already_invited" ? "already_invited" : "sent" });
        }
        return notFound();
    });
    return { GET, POST };
}
