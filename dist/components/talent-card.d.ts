import type { ReactNode } from "react";
import type { DjDraw, PublicDj } from "../types.js";
/** Draw as a range with its window, never one number: a point estimate reads as a guarantee. */
export declare function DrawBlock({ draw, size }: {
    draw: DjDraw | null;
    size?: "default" | "large";
}): import("react").JSX.Element;
/** One DJ as a card, for the marketplace grid. */
export declare function TalentCard({ dj, date, dateLabel, selected, onViewDetails, action }: {
    dj: PublicDj;
    /** `YYYY-MM-DD`, or empty when no night is chosen. */
    date: string;
    dateLabel: string;
    selected?: boolean;
    onViewDetails?: () => void;
    /** The button at the bottom right: Book, Add, or whatever the page needs. */
    action?: ReactNode;
}): import("react").JSX.Element;
export declare function TalentCardSkeleton(): import("react").JSX.Element;
