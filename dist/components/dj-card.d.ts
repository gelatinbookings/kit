import type { PublicDj } from "../types.js";
export type DjCardState = "idle" | "added" | "in-lineup";
/** A button naming the DJ when a details view is wired up, else a link to their profile. */
export declare function DjName({ dj, onViewDetails, className }: {
    dj: PublicDj;
    onViewDetails?: () => void;
    className?: string;
}): import("react").JSX.Element;
/** The add or remove control, shared by every surface a DJ can be picked from. */
export declare function DjAddButton({ dj, state, date, onToggle, size }: {
    dj: PublicDj;
    state: DjCardState;
    /** `YYYY-MM-DD`, or empty when no night is chosen. */
    date: string;
    onToggle?: () => void;
    size?: "sm" | "default";
}): import("react").JSX.Element;
/** One DJ as a row, for the sheet inside the event form. */
export declare function DjCard({ dj, state, date, dateLabel, onToggle, onViewDetails }: {
    dj: PublicDj;
    state?: DjCardState;
    date?: string;
    dateLabel: string;
    onToggle?: () => void;
    onViewDetails?: () => void;
}): import("react").JSX.Element;
export declare function DjCardSkeleton(): import("react").JSX.Element;
