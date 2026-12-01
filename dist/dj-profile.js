import { clockTime, safeHttps, shortDate } from "./format.js";
const SOCIAL_LABELS = {
    instagram: "Instagram",
    tiktok: "TikTok",
    soundcloud: "SoundCloud",
    mixcloud: "Mixcloud",
    spotify: "Spotify",
    youtube: "YouTube",
    apple_music: "Apple Music",
    website: "Website",
};
/** A platform this UI doesn't know yet is shown as sent, tidied. */
export function socialLabel(platform) {
    const known = SOCIAL_LABELS[platform];
    if (known)
        return known;
    const words = platform.replace(/[_-]+/g, " ").trim();
    return words ? words.charAt(0).toUpperCase() + words.slice(1) : "Link";
}
/** `@koyo`, however the handle was sent. Null when there isn't one. */
export function socialHandle(handle) {
    const bare = handle?.trim().replace(/^@+/, "");
    return bare ? `@${bare}` : null;
}
/** Only https links from Gelatin are shown. A set or social link without one has nothing to open, so it goes. */
export function usableProfile(profile) {
    const seen = new Set();
    return {
        ...profile,
        sets: profile.sets.flatMap((set) => {
            const url = safeHttps(set.url);
            return url ? [{ ...set, url, artwork_url: safeHttps(set.artwork_url) }] : [];
        }),
        upcoming_events: profile.upcoming_events.map((event) => ({ ...event, url: safeHttps(event.url) })),
        past_events: profile.past_events.map((event) => ({ ...event, url: safeHttps(event.url) })),
        social_links: profile.social_links.flatMap((link) => {
            const url = safeHttps(link.url);
            if (!url || seen.has(url))
                return [];
            seen.add(url);
            return [{ ...link, url }];
        }),
    };
}
function utcDay(date) {
    return new Date(`${date}T00:00:00Z`);
}
function isoDay(day) {
    return day.toISOString().slice(0, 10);
}
/**
 * The nights as Sunday-first weeks. A cell is null when the API said nothing
 * about that night, which reads as blank: a gap is never shown as open.
 */
export function calendarWeeks(days) {
    if (days.length === 0)
        return [];
    const known = new Map(days.map((day) => [day.date, day]));
    const sorted = [...known.keys()].sort();
    const cursor = utcDay(sorted[0]);
    cursor.setUTCDate(cursor.getUTCDate() - cursor.getUTCDay());
    const last = utcDay(sorted[sorted.length - 1]);
    const weeks = [];
    while (cursor.getTime() <= last.getTime()) {
        const week = [];
        for (let i = 0; i < 7; i += 1) {
            week.push(known.get(isoDay(cursor)) ?? null);
            cursor.setUTCDate(cursor.getUTCDate() + 1);
        }
        weeks.push(week);
    }
    return weeks;
}
/** `YYYY-MM-DD` as `Fri, Nov 20`, on that calendar day wherever the browser is. */
export function nightLabel(date) {
    return shortDate(`${date}T12:00:00Z`, "UTC");
}
function monthDay(date) {
    return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" }).format(utcDay(date));
}
/** What a calendar cell says: the day, with the month over it on the first night shown and each month's first. */
export function calendarCell(date, isFirstShown) {
    const day = Number(date.slice(8));
    if (!isFirstShown && day !== 1)
        return { month: null, day };
    return { month: new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short" }).format(utcDay(date)), day };
}
/** `Nov 16 – Dec 13`: the nights a calendar covers. */
export function calendarRangeLabel(days) {
    const sorted = days.map((day) => day.date).sort();
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    if (!first || !last)
        return null;
    return `${monthDay(first)} – ${monthDay(last)}`;
}
/** `Oct 31, 2026`, for a night that has happened. */
export function pastDateLabel(date) {
    return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" }).format(utcDay(date));
}
/** `62 min`, or nothing when the length isn't known. */
export function durationLabel(seconds) {
    if (seconds === null || !Number.isFinite(seconds) || seconds <= 0)
        return null;
    return `${Math.max(1, Math.round(seconds / 60))} min`;
}
/** `Sat, Nov 14 · 10:00 PM`, on the night's own clock. */
export function eventWhen(event) {
    return `${shortDate(event.starts_at, event.time_zone)} · ${clockTime(event.starts_at, event.time_zone)}`;
}
/** `The Low Room · Atlanta`, leaving out whatever is missing or just repeats the title. */
export function eventPlace(event) {
    return [event.venue, event.city].filter((part) => part && part !== event.title).join(" · ") || null;
}
/** `4.8 from 12 patrons`. Null with no reviews or no average, so it can never read as a zero. */
export function reviewSummary(reviews) {
    if (reviews.count <= 0 || reviews.average === null)
        return null;
    return `${reviews.average.toFixed(1)} from ${reviews.count} ${reviews.count === 1 ? "patron" : "patrons"}`;
}
