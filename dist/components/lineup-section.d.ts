import { type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { LineupBooking, OrganizerStanding, OwedAmount } from "../types.js";
import type { LineupController } from "../use-lineup.js";
/** A long-form section card: icon tile, bold title, muted subtitle. */
export declare function SectionCard({ icon: Icon, title, subtitle, open, onToggle, badge, children }: {
    icon: LucideIcon;
    title: string;
    subtitle: ReactNode;
    open: boolean;
    onToggle?: () => void;
    badge?: ReactNode;
    children?: ReactNode;
}): import("react").JSX.Element;
export type LineupBlock = "no-date" | "no-location" | "unavailable" | null;
export declare function LineupBlocked({ block, onGoToDate, onGoToLocation, onRetry }: {
    block: Exclude<LineupBlock, null>;
    onGoToDate?: () => void;
    onGoToLocation?: () => void;
    onRetry?: () => void;
}): import("react").JSX.Element;
/**
 * Shown when the organizer owes a DJ from an earlier Make a Deal night. Gelatin
 * refuses new offers until it's settled, so Browse and Send are held here too.
 */
export declare function StandingNotice({ standing, onSettle }: {
    standing: OrganizerStanding;
    onSettle?: (owed: OwedAmount[]) => void;
}): import("react").JSX.Element;
export declare function LineupEmpty({ dateLabel, cityName, onBrowse, onInvite, disabled }: {
    dateLabel: string;
    cityName: string;
    onBrowse: () => void;
    /** Leave out to hide the invite path. */
    onInvite?: () => void;
    disabled?: boolean;
}): import("react").JSX.Element;
/** The Lineup section's view. `LineupSectionView` wires it to the API; use this to drive it yourself. */
export declare function LineupSectionView({ lineup, dateLabel, cityName, eventName, block, open, onToggle, onBrowse, onGoToDate, onGoToLocation, onRetry, onSearchAnotherDate, onSettle, onInvite, onReplace }: {
    lineup: LineupController;
    dateLabel: string;
    cityName: string;
    /** Names the night on an invited DJ's Offer button. */
    eventName?: string;
    block?: LineupBlock;
    open: boolean;
    onToggle: () => void;
    onBrowse: () => void;
    onGoToDate?: () => void;
    onGoToLocation?: () => void;
    onRetry?: () => void;
    onSearchAnotherDate?: () => void;
    /** Where "Settle in Gelatin" goes when the organizer owes a DJ. Leave out to show the notice with no button. */
    onSettle?: (owed: OwedAmount[]) => void;
    /** Opens Browse to find someone for this booking's slot. Leave out to hide Replace. */
    onReplace?: (booking: LineupBooking) => void;
    /** Opens the invite dialog for a DJ who isn't on Gelatin yet. Leave out to hide the invite path. */
    onInvite?: () => void;
}): import("react").JSX.Element;
