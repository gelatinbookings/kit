import { type ReactNode } from "react";
import type { LineupApi } from "../api.js";
import type { PublicDj } from "../types.js";
import { type SetWindow } from "../use-talent-search.js";
/**
 * The DJs open in a city on a night your app has already chosen, such as an
 * event's, as cards. A name opens the DJ's profile; Book hands the DJ and the
 * night back to you. For a page where the organizer picks the city and night
 * themselves, use `TalentMarketplace`.
 */
export declare function TalentGrid({ api, city, date, setWindow, timeZone, defaultEmail, onBook, bookLabel, renderAction, onInvite }: {
    api: LineupApi;
    /** A catalog city, as `listCities` names it, such as `Atlanta, GA`. Changing it reads that city. */
    city: string;
    /** `YYYY-MM-DD`. Leave out to show everyone in the city, whatever night. */
    date?: string;
    /** A set window on the night's clock, to show only who's free for it. */
    setWindow?: SetWindow;
    /** The zone the set window is on. Defaults to the browser's. */
    timeZone?: string;
    defaultEmail?: string;
    onBook: (dj: PublicDj, date: string, setWindow?: SetWindow) => void;
    bookLabel?: string;
    /** Replaces the Book button on each card. */
    renderAction?: (dj: PublicDj, date: string, setWindow?: SetWindow) => ReactNode;
    /** Invite a DJ who isn't on Gelatin yet; gets the name the organizer searched for. */
    onInvite?: (name: string) => void;
}): import("react").JSX.Element;
