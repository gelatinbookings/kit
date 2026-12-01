import { type ReactNode } from "react";
import type { LineupApi } from "../api.js";
import type { LineupEvent, OwedAmount, PaymentSessionResult } from "../types.js";
import type { LineupController } from "../use-lineup.js";
import { type LineupBlock } from "./lineup-section.js";
/**
 * Everything the Lineup section needs, in one component: the section, Browse
 * talent and the card hold. Put it in your event form, after the date and location.
 *
 *   const lineup = useLineup({ api, event, returnUrl, notify: toast });
 *   <LineupSection lineup={lineup} api={api} event={event} />
 */
export declare function LineupSection({ lineup, api, event, block, defaultOpen, defaultEmail, onGoToDate, onGoToLocation, onRetry, onSettle, invites, renderCheckoutFrame }: {
    lineup: LineupController;
    api: LineupApi;
    event: LineupEvent;
    /** Set this when the form has no date or location yet. */
    block?: LineupBlock;
    defaultOpen?: boolean;
    /** Prefills the city waitlist form. */
    defaultEmail?: string;
    onGoToDate?: () => void;
    onGoToLocation?: () => void;
    onRetry?: () => void;
    /** Where "Settle in Gelatin" goes when the organizer owes a DJ from a Make a Deal night. */
    onSettle?: (owed: OwedAmount[]) => void;
    /** Hide the invite path (a DJ who isn't on Gelatin yet). On by default. */
    invites?: boolean;
    /** For the preview only. Leave unset to use Stripe's checkout. */
    renderCheckoutFrame?: (session: PaymentSessionResult, total: string, onComplete: () => void) => ReactNode;
}): import("react").JSX.Element;
/**
 * Guards your event form's date field. Call `requestChange` instead of saving the new
 * date, render `dialog` anywhere, and `apply` runs only if the change may go ahead.
 */
export declare function useDateChangeGuard({ lineup, event, formatDate }: {
    lineup: LineupController;
    event: LineupEvent;
    formatDate?: (date: string) => string;
}): {
    requestChange: (next: string, apply: () => void) => void;
    dialog: import("react").JSX.Element | null;
};
