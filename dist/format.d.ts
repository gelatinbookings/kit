import type { DjDraw, PublicDj } from "./types.js";
/** A tier this UI doesn't know yet is shown as sent, never upgraded to a known one. */
export declare function tierLabel(tier: string): string;
export declare function formatMoney(cents: number, currency?: string): string;
/** `$450` for whole dollars, `$450.50` otherwise. */
export declare function formatRate(cents: number, currency?: string): string;
/** A DJ with no venue-confirmed nights has no draw, never a draw of 0. */
export declare function drawLabel(draw: DjDraw | null): string;
export declare function initials(name: string): string;
/** Only https links and images from Gelatin are ever shown. */
export declare function safeHttps(url: string | null | undefined): string | null;
/** `Fri, Nov 20`, on the event's own calendar. */
export declare function shortDate(iso: string, timeZone: string): string;
/** `2026-11-20`, on the event's own calendar: the catalog's `date` parameter. */
export declare function calendarDate(iso: string, timeZone: string): string;
/** `available` is always false without a date, so it only means "not free" when a night is chosen. */
export declare function isNotFree(dj: Pick<PublicDj, "available">, date: string): boolean;
/** `12:00 AM`, on the event's clock. */
export declare function clockTime(iso: string, timeZone: string): string;
/** `HH:MM` from a time input as `10:00 PM`. Empty in, empty out. */
export declare function clockLabel(time: string): string;
/** `10:00 PM – 12:00 AM`, or empty unless both times are there. */
export declare function windowLabel(start: string, end: string): string;
/**
 * A set window on one night as ISO instants with the zone's offset. An end at
 * or before the start is taken as the next calendar day, for a set that
 * crosses midnight. Null unless both times are there.
 */
export declare function windowIso(day: string, start: string, end: string, timeZone: string): {
    setStartsAt: string;
    setEndsAt: string;
} | null;
/** The browser's zone, for a marketplace page with no event behind it. */
export declare function localTimeZone(): string;
/**
 * The line under a DJ's name on the public lineup: the set's start on the
 * event's clock, then the sound they named, joined with a dot. Null when the
 * API has neither.
 */
export declare function setDetail(entry: {
    set_starts_at?: string | null;
    sound?: string | null;
}, timeZone: string): string | null;
/**
 * A calendar day and a wall-clock time in a zone, as ISO 8601 with that zone's
 * offset. Correct across daylight-saving changes, because the offset is read
 * from the zone for that instant.
 */
export declare function zonedDateTimeToIso(date: string, time: string, timeZone: string): string;
export declare function rateLabel(dj: Pick<PublicDj, "published_rate_cents">): string;
export declare function offerHint(dj: Pick<PublicDj, "published_rate_cents">): string;
