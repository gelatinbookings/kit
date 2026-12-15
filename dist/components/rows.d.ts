import { type PayAllSummary } from "../lineup-state.js";
import type { LineupBooking, LineupDraft, LineupInvite, OfferDetails, PartnerDeal, PublicDj } from "../types.js";
/** What the organizer tells the DJ about the night: every piece its own field, each one optional. */
export declare function OfferDetailsFields({ djName, details, onChange }: {
    djName: string;
    details: OfferDetails;
    onChange: (patch: Partial<OfferDetails>) => void;
}): import("react").JSX.Element;
/** A picked DJ: the fee, the set time and the details of the night, or the notice when they've been taken. */
export declare function OfferRow({ draft, showFeeError, dateLabel, collapsible, open, onToggle, onFeeChange, onDetailsChange, onSetChange, onDealChange, onRemove, onSeeOthers }: {
    draft: LineupDraft;
    /** Turn on after a send attempt, or once the field has been touched. */
    showFeeError?: boolean;
    dateLabel: string;
    /** Show the control that minimizes this row. For a lineup with more than one DJ to offer. */
    collapsible?: boolean;
    /** Leave out, or true, for the whole row. False shows the DJ and a one-line summary. */
    open?: boolean;
    onToggle?: () => void;
    onFeeChange: (fee: string) => void;
    onDetailsChange: (patch: Partial<OfferDetails>) => void;
    /** Leave out to hide the set time fields; the DJ is then held for the whole event. */
    onSetChange?: (patch: {
        setStart?: string;
        setEnd?: string;
    }) => void;
    /** Leave out to hide the Confirm & Book / Make a Deal choice; every offer is then Confirm & Book. */
    onDealChange?: (deal: PartnerDeal) => void;
    onRemove: () => void;
    onSeeOthers?: () => void;
}): import("react").JSX.Element;
/** A request Gelatin has: its status, what that means, and what to do next. */
export declare function BookingRow({ booking, alternates, portalBusy, excludeDjIds, onPay, onOpenPortal, onCancel, onReplace, onOffer, searchAnotherDate }: {
    booking: LineupBooking;
    /** Undefined while loading. */
    alternates?: PublicDj[];
    portalBusy?: boolean;
    excludeDjIds?: ReadonlySet<string>;
    onPay?: () => void;
    onOpenPortal?: () => void;
    /** The X, on a confirmed DJ or a held card. Leave out to hide it. */
    onCancel?: () => void;
    /** Find another DJ for this slot, on the same rows as the X. Leave out to hide it. */
    onReplace?: () => void;
    onOffer?: (dj: PublicDj) => void;
    searchAnotherDate?: () => void;
}): import("react").JSX.Element | null;
/** Pay for every DJ waiting on a card in one go. Shown once there's more than one. */
export declare function PayAllBar({ summary, onPayAll, busy }: {
    summary: PayAllSummary;
    onPayAll: () => void;
    busy?: boolean;
}): import("react").JSX.Element;
export declare function AlternatesList({ alternates, excludeDjIds, onOffer, searchAnotherDate }: {
    alternates?: PublicDj[];
    excludeDjIds?: ReadonlySet<string>;
    onOffer?: (dj: PublicDj) => void;
    searchAnotherDate?: () => void;
}): import("react").JSX.Element;
/**
 * A DJ the organizer invited who isn't on Gelatin yet. Not a booking: nothing
 * is sent or charged until they join and get an offer. Once they can be
 * booked, `onOffer` puts them on the lineup. `onRemove` only takes the row off
 * this list; leave it out for an invite Gelatin holds, which stays until the
 * event starts.
 */
export declare function InviteRow({ invite, eventName, onOffer, onRemove }: {
    invite: LineupInvite;
    eventName?: string;
    onOffer?: () => void;
    onRemove?: () => void;
}): import("react").JSX.Element;
/** The quiet second way in, under Browse or Add more talent: a DJ who isn't on Gelatin yet. */
export declare function InviteTalentLink({ onClick, disabled, className }: {
    onClick: () => void;
    disabled?: boolean;
    className?: string;
}): import("react").JSX.Element;
export declare function AddMoreTalent({ onClick, disabled }: {
    onClick: () => void;
    disabled?: boolean;
}): import("react").JSX.Element;
