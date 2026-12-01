const TIER_LABELS = {
    verified: "Verified",
    top_performer: "Top performer",
    resident: "Resident",
    city_pillar: "City pillar",
};
/** A tier this UI doesn't know yet is shown as sent, never upgraded to a known one. */
export function tierLabel(tier) {
    return TIER_LABELS[tier] ?? tier;
}
export function formatMoney(cents, currency = "usd") {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
}
/** `$450` for whole dollars, `$450.50` otherwise. */
export function formatRate(cents, currency = "usd") {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency.toUpperCase(),
        minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
    }).format(cents / 100);
}
/** A DJ with no venue-confirmed nights has no draw, never a draw of 0. */
export function drawLabel(draw) {
    if (!draw)
        return "Draw not yet established";
    return [`Draw ${draw.min}–${draw.max}`, draw.avg === null ? null : `avg ${draw.avg}`, draw.window]
        .filter(Boolean)
        .join(" · ");
}
export function initials(name) {
    return (name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("") || "DJ");
}
/** Only https links and images from Gelatin are ever shown. */
export function safeHttps(url) {
    return url && url.startsWith("https://") ? url : null;
}
/** `Fri, Nov 20`, on the event's own calendar. */
export function shortDate(iso, timeZone) {
    return new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", month: "short", day: "numeric" }).format(new Date(iso));
}
/** `2026-11-20`, on the event's own calendar: the catalog's `date` parameter. */
export function calendarDate(iso, timeZone) {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(iso));
    const value = (type) => parts.find((part) => part.type === type)?.value ?? "";
    return `${value("year")}-${value("month")}-${value("day")}`;
}
/** `available` is always false without a date, so it only means "not free" when a night is chosen. */
export function isNotFree(dj, date) {
    return Boolean(date) && !dj.available;
}
/** `12:00 AM`, on the event's clock. */
export function clockTime(iso, timeZone) {
    return new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).format(new Date(iso));
}
/** `HH:MM` from a time input as `10:00 PM`. Empty in, empty out. */
export function clockLabel(time) {
    if (!/^\d{2}:\d{2}$/.test(time))
        return "";
    const [hh, mm] = time.split(":").map(Number);
    return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", hour: "numeric", minute: "2-digit" }).format(new Date(Date.UTC(2000, 0, 1, hh, mm)));
}
/** `10:00 PM – 12:00 AM`, or empty unless both times are there. */
export function windowLabel(start, end) {
    const from = clockLabel(start);
    const to = clockLabel(end);
    return from && to ? `${from} – ${to}` : "";
}
/**
 * A set window on one night as ISO instants with the zone's offset. An end at
 * or before the start is taken as the next calendar day, for a set that
 * crosses midnight. Null unless both times are there.
 */
export function windowIso(day, start, end, timeZone) {
    if (!day || !start || !end)
        return null;
    const setStartsAt = zonedDateTimeToIso(day, start, timeZone);
    let setEndsAt = zonedDateTimeToIso(day, end, timeZone);
    if (new Date(setEndsAt).getTime() <= new Date(setStartsAt).getTime()) {
        const next = new Date(new Date(`${day}T12:00:00Z`).getTime() + 86400000).toISOString().slice(0, 10);
        setEndsAt = zonedDateTimeToIso(next, end, timeZone);
    }
    return { setStartsAt, setEndsAt };
}
/** The browser's zone, for a marketplace page with no event behind it. */
export function localTimeZone() {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}
/**
 * The line under a DJ's name on the public lineup: the set's start on the
 * event's clock, then the sound they named, joined with a dot. Null when the
 * API has neither.
 */
export function setDetail(entry, timeZone) {
    const parts = [entry.set_starts_at ? clockTime(entry.set_starts_at, timeZone) : null, entry.sound?.trim() || null].filter(Boolean);
    return parts.length ? parts.join(" · ") : null;
}
/**
 * A calendar day and a wall-clock time in a zone, as ISO 8601 with that zone's
 * offset. Correct across daylight-saving changes, because the offset is read
 * from the zone for that instant.
 */
export function zonedDateTimeToIso(date, time, timeZone) {
    const [y, m, d] = date.split("-").map(Number);
    const [hh, mm] = time.split(":").map(Number);
    const asUtc = Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1, hh ?? 0, mm ?? 0);
    const offsetAt = (instant) => {
        const parts = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(instant));
        const get = (type) => Number(parts.find((part) => part.type === type)?.value);
        return Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute")) - instant;
    };
    let instant = asUtc - offsetAt(asUtc);
    instant = asUtc - offsetAt(instant);
    const offset = offsetAt(instant) / 60000;
    const sign = offset >= 0 ? "+" : "-";
    const pad = (n) => String(Math.abs(n)).padStart(2, "0");
    const local = new Date(instant + offset * 60000);
    return `${local.getUTCFullYear()}-${pad(local.getUTCMonth() + 1)}-${pad(local.getUTCDate())}T${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())}:00${sign}${pad(Math.trunc(offset / 60))}:${pad(offset % 60)}`;
}
export function rateLabel(dj) {
    return dj.published_rate_cents === null ? "Private rate" : formatRate(dj.published_rate_cents);
}
export function offerHint(dj) {
    return dj.published_rate_cents === null
        ? "Rate is private. Make an offer."
        : `Published rate ${formatRate(dj.published_rate_cents)}`;
}
