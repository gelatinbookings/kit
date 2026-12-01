import type { LineupApi } from "../api.js";
import type { PublicDj } from "../types.js";
import { type DjCardState } from "./dj-card.js";
/** Browse talent, over the event form, with the event's city and date applied. A set window can narrow the night. */
export declare function BrowseTalentSheet({ open, onOpenChange, api, defaultCity, date, dateLabel, timeZone, stateOf, onToggle, addedCount, defaultEmail, onInvite, replacing }: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    api: LineupApi;
    defaultCity: string;
    /** `YYYY-MM-DD` on the event's calendar. */
    date: string;
    dateLabel: string;
    /** The event's zone, so a set window is on its clock. */
    timeZone?: string;
    stateOf: (dj: PublicDj) => DjCardState;
    onToggle: (dj: PublicDj) => void;
    addedCount: number;
    defaultEmail?: string;
    /** Invite a DJ who isn't on Gelatin yet; gets the name the organizer searched for, when there is one. */
    onInvite?: (name: string) => void;
    /** The DJ being replaced. Picking someone then ends the search, instead of adding to a list. */
    replacing?: string;
}): import("react").JSX.Element;
