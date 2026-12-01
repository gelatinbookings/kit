import type { ReactNode } from "react";
import { type PublishLines } from "../lineup-state.js";
import type { LineupEntry } from "../types.js";
import type { CancelState } from "../use-lineup.js";
/** Shown before the date picker saves, once a request is out but nobody is charged. */
export declare function ChangeDateDialog({ open, names, currentDate, nextDate, onKeep, onConfirm }: {
    open: boolean;
    names: readonly string[];
    currentDate: string;
    nextDate: string;
    onKeep: () => void;
    onConfirm: () => void;
}): import("react").JSX.Element;
/** A confirmed DJ agreed to this night, so moving it means cancelling them and offering again. */
export declare function ConfirmedBookingDialog({ open, djName, date, onKeep, onCancelBooking }: {
    open: boolean;
    djName: string;
    date: string;
    onKeep: () => void;
    onCancelBooking: () => void;
}): import("react").JSX.Element;
/**
 * Cancel a DJ, or swap them for the one just picked. Every figure and the rule in
 * words come from Gelatin, read when this opens, so nothing here decides a refund.
 */
export declare function CancelBookingDialog({ cancelling, onKeep, onConfirm, onRetry }: {
    cancelling: CancelState | null;
    onKeep: () => void;
    onConfirm: () => void;
    onRetry?: () => void;
}): import("react").JSX.Element | null;
/** Saving a draft doesn't stop the clock on a request that's already out. */
export declare function DraftHoldNotice({ djName }: {
    djName: string;
}): import("react").JSX.Element;
/** After Create & Publish. Publishing never waits on talent. */
export declare function PublishedPanel({ eventName, lines, actions }: {
    eventName: string;
    lines: PublishLines;
    actions: ReactNode;
}): import("react").JSX.Element;
/**
 * The public lineup: Gelatin's own component, fed from the Partner API. Display
 * data only, with no prices, offers or booker details. A pending entry is never
 * named, because that DJ may still say no. Each confirmed DJ's set time and
 * sound come from the API and show under the name.
 */
export declare function PublicLineup({ entries, timeZone, details }: {
    entries: LineupEntry[];
    /** The event's IANA time zone, so set times read on the event's clock. */
    timeZone: string;
    /** Overrides the line under a DJ's name, by `dj_id`. */
    details?: Readonly<Record<string, string>>;
}): import("react").JSX.Element;
