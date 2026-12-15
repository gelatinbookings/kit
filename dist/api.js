export class LineupApiError extends Error {
    constructor(
    /** Gelatin's error code, such as `dj_unavailable` or `portal_required`. */
    code, message, status, 
    /** On `dj_unavailable`: which request Gelatin refused. */
    externalRequestId = null) {
        super(message);
        this.code = code;
        this.status = status;
        this.externalRequestId = externalRequestId;
        this.name = "LineupApiError";
    }
}
function search(params) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === "")
            continue;
        if (typeof value === "object")
            value.forEach((item) => query.append(key, item));
        else
            query.set(key, String(value));
    }
    const text = query.toString();
    return text ? `?${text}` : "";
}
/** Calls your backend's routes, listed in the README. `createKitRoutes` from `@gelatinbookings/kit/server` answers all of them. */
export function createHttpLineupApi(baseUrl = "/api/talent") {
    async function request(path, init) {
        const response = await fetch(`${baseUrl}${path}`, {
            ...init,
            headers: { "Content-Type": "application/json", ...init?.headers },
        });
        const body = (await response.json().catch(() => ({})));
        if (!response.ok) {
            throw new LineupApiError(body.code ?? "unknown", body.message ?? "Something went wrong. Try again.", response.status, body.external_request_id ?? null);
        }
        return body;
    }
    const post = (path, body, headers) => request(path, { method: "POST", body: JSON.stringify(body), headers });
    return {
        listDjs: (query, signal) => request(`/djs${search({ city: query.city, genre: query.genre, date: query.date, set_starts_at: query.set_starts_at, set_ends_at: query.set_ends_at, time_zone: query.time_zone, budget: query.budget, cursor: query.cursor, limit: query.limit })}`, { signal }),
        getDjProfile: (djId, signal) => request(`/djs/${encodeURIComponent(djId)}`, { signal }),
        listCities: (signal) => request("/cities", { signal }),
        listGenres: (query, signal) => request(`/genres${search({ city: query.city, budget: query.budget })}`, { signal }),
        joinCityWaitlist: (input) => post("/city-waitlist", input),
        submitOffers: ({ idempotencyKey, ...input }) => post("/offers", input, { "Idempotency-Key": idempotencyKey }),
        createPaymentSession: (input) => post("/payment-session", input),
        createEventPaymentSession: ({ externalEventId }) => post(`/events/${encodeURIComponent(externalEventId)}/payment-session`, {}),
        previewCancellation: ({ externalEventId, bookingId }) => post(`/events/${encodeURIComponent(externalEventId)}/bookings/${encodeURIComponent(bookingId)}/cancel/preview`, {}),
        cancelBooking: ({ externalEventId, bookingId, idempotencyKey }) => post(`/events/${encodeURIComponent(externalEventId)}/bookings/${encodeURIComponent(bookingId)}/cancel`, {}, { "Idempotency-Key": idempotencyKey }),
        createPortalLaunch: (input) => post("/portal-launch", input),
        async getEventBookings(externalEventId, etag, signal) {
            const response = await fetch(`${baseUrl}/events/${encodeURIComponent(externalEventId)}/bookings`, {
                signal,
                headers: etag ? { "If-None-Match": etag } : undefined,
            });
            const nextEtag = response.headers.get("ETag");
            if (response.status === 304)
                return { modified: false, etag: nextEtag ?? etag };
            if (!response.ok)
                throw new LineupApiError("unknown", "Could not read booking status.", response.status);
            return { modified: true, etag: nextEtag, data: (await response.json()) };
        },
        listAlternates: (externalEventId, requestId) => request(`/events/${encodeURIComponent(externalEventId)}/bookings/${encodeURIComponent(requestId)}/alternates`),
        getEventLineup: (externalEventId, options) => request(`/events/${encodeURIComponent(externalEventId)}/lineup${search({ include: options?.includePending ? "pending" : undefined })}`),
        getOrganizerStanding: (communityRef, signal) => request(`/organizers/${encodeURIComponent(communityRef)}/standing`, { signal }),
        inviteTalent: (input) => post("/invites", input),
        listInvites: (externalEventId, signal) => request(`/events/${encodeURIComponent(externalEventId)}/invites`, { signal }),
    };
}
/**
 * Gelatin's portal can send the organizer back to offer an alternate, adding
 * these two parameters to the return URL. Only act on a request you sent.
 */
export function readOfferReturn(url) {
    const params = new URL(url).searchParams;
    const requestId = params.get("gelatin_request_id");
    const djId = params.get("gelatin_offer_dj");
    return requestId && djId ? { requestId, djId } : null;
}
