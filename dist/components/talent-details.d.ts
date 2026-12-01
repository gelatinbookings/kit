import type { ReactNode } from "react";
import type { LineupApi } from "../api.js";
import type { PublicDj } from "../types.js";
/**
 * One DJ, enough to decide: the catalog's card, then the rest of their profile
 * when `api` can read it. Until the route exists, or for a DJ with nothing more,
 * the catalog's facts and the link to the full profile stand on their own.
 */
export declare function TalentProfile({ dj, date, dateLabel, api }: {
    dj: PublicDj;
    /** `YYYY-MM-DD`, or empty when no night is chosen. */
    date: string;
    dateLabel: string;
    /** Reads the calendar, sets, reviews, events and social links. Leave out for the catalog's facts alone. */
    api?: Pick<LineupApi, "getDjProfile">;
}): import("react").JSX.Element;
/** The details, opened over whatever the organizer was looking at. */
export declare function TalentProfileSheet({ dj, date, dateLabel, api, onClose, footer }: {
    dj: PublicDj | null;
    date: string;
    dateLabel: string;
    /** Reads the rest of the DJ's profile. Leave out for the catalog's facts alone. */
    api?: Pick<LineupApi, "getDjProfile">;
    onClose: () => void;
    /** The action that fits the page: Add to lineup, Book for an event. */
    footer?: ReactNode;
}): import("react").JSX.Element;
