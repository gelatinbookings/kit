import { type ReactNode } from "react";
import type { PaymentSessionResult } from "../types.js";
import type { CheckoutState, PayAllState } from "../use-lineup.js";
/** Stripe's embedded checkout, served by Gelatin. Card details go to Stripe only. */
export declare function StripeEmbeddedCheckout({ session, onComplete }: {
    session: PaymentSessionResult;
    onComplete: () => void;
}): import("react").JSX.Element;
/**
 * The card hold, per DJ. The service fee line is Gelatin's total minus the
 * offer, because the API returns only the total. Never add fees up here.
 */
export declare function CheckoutDialog({ checkout, eventLine, onClose, onComplete, onRetry, onContinueInGelatin, onSeeOthers, renderFrame }: {
    checkout: CheckoutState | null;
    /** "Warehouse Friday · Fri, Nov 20 · The Masquerade" */
    eventLine: string;
    onClose: () => void;
    onComplete: () => void;
    onRetry?: () => void;
    onContinueInGelatin?: () => void;
    onSeeOthers?: () => void;
    /** For the preview, which has no live Stripe keys. Defaults to Stripe's checkout. */
    renderFrame?: (session: PaymentSessionResult, total: string, onComplete: () => void) => ReactNode;
}): import("react").JSX.Element | null;
/**
 * Every DJ waiting on a card, in one checkout. Stripe saves the card and Gelatin
 * places one hold per DJ, so each is still its own booking.
 */
export declare function PayAllDialog({ payAll, eventLine, onClose, onComplete, onRetry, renderFrame }: {
    payAll: PayAllState | null;
    eventLine: string;
    onClose: () => void;
    onComplete: () => void;
    onRetry?: () => void;
    /** For the preview, which has no live Stripe keys. Defaults to Stripe's checkout. */
    renderFrame?: (session: PaymentSessionResult, total: string, onComplete: () => void) => ReactNode;
}): import("react").JSX.Element | null;
