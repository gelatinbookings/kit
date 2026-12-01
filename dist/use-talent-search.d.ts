import type { LineupApi } from "./api.js";
import { type BudgetBand, type DirectoryCity, type DirectoryGenre, type PublicDj } from "./types.js";
export type TalentSearchStatus = "loading" | "ready" | "error";
/** A set window on the clock of the night being searched: `HH:MM` to `HH:MM`. */
export interface SetWindow {
    start: string;
    end: string;
}
/**
 * The catalog with its filters. Budget takes several bands and genre takes
 * one, because that is what the API filters on. A night can narrow to a set
 * window, and `available` is then for that window rather than the whole night.
 * Used by both the event form's sheet and the marketplace page, so they can't
 * drift apart.
 */
export declare function useTalentSearch({ api, enabled, defaultCity, date: fixedDate, defaultDate, defaultSetWindow, timeZone }: {
    api: LineupApi;
    /** Hold off reading until a sheet is open. */
    enabled?: boolean;
    defaultCity: string;
    /** `YYYY-MM-DD`, when an event decides the night and it can't be changed here. */
    date?: string;
    /** `YYYY-MM-DD` to start from when the organizer picks the night themselves. */
    defaultDate?: string;
    /** A set window to start from. */
    defaultSetWindow?: SetWindow;
    /** The zone the window's times are on: the event's, or the browser's for a page with no event. */
    timeZone?: string;
}): {
    city: string;
    date: string;
    dateIsFixed: boolean;
    /** The set window as typed. Only a complete one narrows the search. */
    setWindow: SetWindow;
    /** `10:00 PM – 12:00 AM` once both times are in, else empty. */
    windowLabel: string;
    windowHalf: boolean;
    timeZone: string;
    budget: ("under_300" | "300_to_600" | "600_to_1000" | "1000_plus")[];
    budgetLabel: string;
    genre: string | null;
    cities: DirectoryCity[];
    genres: DirectoryGenre[];
    results: PublicDj[];
    openCount: number;
    hasMore: boolean;
    status: TalentSearchStatus;
    loadingMore: boolean;
    filtered: boolean;
    /** What the organizer typed into the name search. */
    query: string;
    setQuery: import("react").Dispatch<import("react").SetStateAction<string>>;
    /** True while a name search is narrowing the list. */
    searching: boolean;
    /** How many DJs the catalog returned before the name filter, so "no one named X" can say the roster isn't empty. */
    loadedCount: number;
    setCity(label: string): void;
    setDate: import("react").Dispatch<import("react").SetStateAction<string>>;
    setSetWindow(patch: Partial<SetWindow>): void;
    clearSetWindow: () => void;
    toggleBudget(band: BudgetBand): void;
    clearBudget: () => void;
    setGenre: import("react").Dispatch<import("react").SetStateAction<string | null>>;
    clearFilters(): void;
    loadMore: () => void;
    retry: () => void;
};
export type TalentSearch = ReturnType<typeof useTalentSearch>;
/** `Fri, Nov 20` with the window after it when there is one, for "Open on …" and "Not free on …". */
export declare function whenLabel(dateLabel: string, windowLabel: string): string;
