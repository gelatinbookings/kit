import type { DjCalendarDay, DjProfile, DjUpcomingEvent } from "./types.js";
/** A platform this UI doesn't know yet is shown as sent, tidied. */
export declare function socialLabel(platform: string): string;
/** `@koyo`, however the handle was sent. Null when there isn't one. */
export declare function socialHandle(handle: string | null | undefined): string | null;
/** Only https links from Gelatin are shown. A set or social link without one has nothing to open, so it goes. */
export declare function usableProfile(profile: DjProfile): DjProfile;
/**
 * The nights as Sunday-first weeks. A cell is null when the API said nothing
 * about that night, which reads as blank: a gap is never shown as open.
 */
export declare function calendarWeeks(days: readonly DjCalendarDay[]): Array<Array<DjCalendarDay | null>>;
/** `YYYY-MM-DD` as `Fri, Nov 20`, on that calendar day wherever the browser is. */
export declare function nightLabel(date: string): string;
/** What a calendar cell says: the day, with the month over it on the first night shown and each month's first. */
export declare function calendarCell(date: string, isFirstShown: boolean): {
    month: string | null;
    day: number;
};
/** `Nov 16 – Dec 13`: the nights a calendar covers. */
export declare function calendarRangeLabel(days: readonly DjCalendarDay[]): string | null;
/** `Oct 31, 2026`, for a night that has happened. */
export declare function pastDateLabel(date: string): string;
/** `62 min`, or nothing when the length isn't known. */
export declare function durationLabel(seconds: number | null): string | null;
/** `Sat, Nov 14 · 10:00 PM`, on the night's own clock. */
export declare function eventWhen(event: Pick<DjUpcomingEvent, "starts_at" | "time_zone">): string;
/** `The Low Room · Atlanta`, leaving out whatever is missing or just repeats the title. */
export declare function eventPlace(event: Pick<DjUpcomingEvent, "title" | "venue" | "city">): string | null;
/** `4.8 from 12 patrons`. Null with no reviews or no average, so it can never read as a zero. */
export declare function reviewSummary(reviews: DjProfile["patron_reviews"]): string | null;
