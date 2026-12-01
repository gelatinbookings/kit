import { type ReactNode } from "react";
import type { LineupApi } from "../api.js";
import type { PublicDj } from "../types.js";
import { type SetWindow } from "../use-talent-search.js";
/**
 * The marketplace as a page of its own, away from any one event. Render it
 * inside your own page layout, under whatever title block fits. Booking
 * needs an event, so `onBook` hands the DJ and the night to you: open your
 * event form, or let the organizer pick one of their events. The organizer can
 * narrow a night to a set window, and `onBook` gets that window too.
 */
export declare function TalentMarketplace({ api, defaultCity, defaultDate, defaultSetWindow, timeZone, defaultEmail, onBook, bookLabel, renderAction, onInvite }: {
    api: LineupApi;
    defaultCity: string;
    /** `YYYY-MM-DD`. */
    defaultDate?: string;
    /** A set window to start from, on the night's clock. */
    defaultSetWindow?: SetWindow;
    /** The zone a set window is on. Defaults to the browser's. */
    timeZone?: string;
    defaultEmail?: string;
    /** The window is present only when the organizer searched one. */
    onBook: (dj: PublicDj, date: string, setWindow?: SetWindow) => void;
    bookLabel?: string;
    /** Replaces the Book button on each card, for a page with its own idea of what to do. */
    renderAction?: (dj: PublicDj, date: string, setWindow?: SetWindow) => ReactNode;
    /** Invite a DJ who isn't on Gelatin yet; gets the name the organizer searched for. The invite needs an event, so the page decides where it goes. */
    onInvite?: (name: string) => void;
}): import("react").JSX.Element;
