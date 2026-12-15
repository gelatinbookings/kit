"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { calendarDate, shortDate } from "../format.js";
import { dateChangeKind } from "../lineup-state.js";
import { isLost } from "../status.js";
import { BrowseTalentSheet } from "./browse-talent.js";
import { CheckoutDialog, PayAllDialog } from "./checkout.js";
import { CancelBookingDialog, ChangeDateDialog, ConfirmedBookingDialog } from "./event-dialogs.js";
import { InviteTalentDialog } from "./invite-dialog.js";
import { LineupSectionView } from "./lineup-section.js";
/**
 * Everything the Lineup section needs, in one component: the section, Browse
 * talent and the card hold. Put it in your event form, after the date and location.
 *
 *   const lineup = useLineup({ api, event, returnUrl, notify: toast });
 *   <LineupSection lineup={lineup} api={api} event={event} />
 */
export function LineupSection({ lineup, api, event, block = null, defaultOpen = true, defaultEmail, onGoToDate, onGoToLocation, onRetry, onSettle, invites = true, renderCheckoutFrame }) {
    const [open, setOpen] = useState(defaultOpen);
    const [browsing, setBrowsing] = useState(false);
    const [replacing, setReplacing] = useState(null);
    const [inviting, setInviting] = useState(null);
    const openInvite = invites ? (name = "") => setInviting({ name }) : undefined;
    const dateLabel = event.startsAt ? shortDate(event.startsAt, event.timeZone) : "";
    const date = event.startsAt ? calendarDate(event.startsAt, event.timeZone) : "";
    const cityName = event.city.split(",")[0] ?? event.city;
    function stateOf(dj) {
        const item = lineup.items.find((candidate) => candidate.kind !== "invite" && candidate.dj.id === dj.id && !(candidate.kind === "booking" && isLost(candidate.status)));
        if (!item)
            return "idle";
        return item.kind === "draft" ? "added" : "in-lineup";
    }
    function closeBrowse() {
        setBrowsing(false);
        setReplacing(null);
    }
    function toggle(dj) {
        if (replacing) {
            if (stateOf(dj) !== "idle")
                return;
            void lineup.startCancel(replacing, dj);
            closeBrowse();
            return;
        }
        if (stateOf(dj) === "added")
            lineup.removeDraft(dj.id);
        else
            lineup.addDj(dj);
    }
    const eventLine = [event.name, dateLabel, event.venueName].filter(Boolean).join(" · ");
    const paying = lineup.checkout ? lineup.bookings.find((item) => item.requestId === lineup.checkout?.requestId) : undefined;
    return (_jsxs(_Fragment, { children: [_jsx(LineupSectionView, { lineup: lineup, dateLabel: dateLabel, cityName: cityName, eventName: event.name, block: block, open: open, onToggle: () => setOpen((current) => !current), onBrowse: () => setBrowsing(true), onGoToDate: onGoToDate, onGoToLocation: onGoToLocation, onRetry: onRetry, onSearchAnotherDate: onGoToDate, onSettle: onSettle, onInvite: openInvite ? () => openInvite() : undefined, onReplace: (booking) => {
                    setReplacing(booking);
                    setBrowsing(true);
                } }), _jsx(BrowseTalentSheet, { open: browsing, onOpenChange: (next) => {
                    if (next)
                        setBrowsing(true);
                    else
                        closeBrowse();
                }, replacing: replacing?.dj.name, api: api, defaultCity: event.city, date: date, dateLabel: dateLabel, timeZone: event.timeZone, stateOf: stateOf, onToggle: toggle, addedCount: lineup.drafts.length, defaultEmail: defaultEmail, onInvite: openInvite
                    ? (name) => {
                        setBrowsing(false);
                        openInvite(name);
                    }
                    : undefined }), openInvite ? (_jsx(InviteTalentDialog, { open: inviting !== null, eventName: event.name, defaultName: inviting?.name ?? "", onOpenChange: (next) => {
                    if (!next)
                        setInviting(null);
                }, onSend: lineup.invite, onOffer: (dj) => {
                    lineup.offerInvited(dj);
                    setInviting(null);
                } }, inviting?.name ?? "")) : null, _jsx(CheckoutDialog, { checkout: lineup.checkout, eventLine: eventLine, onClose: lineup.closeCheckout, onComplete: lineup.completeCheckout, onRetry: () => {
                    if (paying)
                        void lineup.startCheckout(paying);
                }, onContinueInGelatin: () => {
                    lineup.closeCheckout();
                    if (paying)
                        void lineup.openPortal(paying);
                }, onSeeOthers: () => {
                    lineup.closeCheckout();
                    setBrowsing(true);
                }, renderFrame: renderCheckoutFrame }), _jsx(PayAllDialog, { payAll: lineup.payAll, eventLine: eventLine, onClose: lineup.closePayAll, onComplete: lineup.completePayAll, onRetry: () => void lineup.startPayAll(), renderFrame: renderCheckoutFrame }), _jsx(CancelBookingDialog, { cancelling: lineup.cancelling, onKeep: lineup.closeCancel, onConfirm: () => void lineup.confirmCancel(), onRetry: () => {
                    if (lineup.cancelling)
                        void lineup.startCancel(lineup.cancelling.booking, lineup.cancelling.replacement);
                } })] }));
}
/**
 * Guards your event form's date field. Call `requestChange` instead of saving the new
 * date, render `dialog` anywhere, and `apply` runs only if the change may go ahead.
 */
export function useDateChangeGuard({ lineup, event, formatDate = (date) => date }) {
    const [pending, setPending] = useState(null);
    const kind = dateChangeKind(lineup.items);
    const live = lineup.bookings.filter((booking) => !isLost(booking.status));
    const current = event.startsAt ? shortDate(event.startsAt, event.timeZone) : "";
    const confirmed = live.find((booking) => booking.status === "confirmed");
    function requestChange(next, apply) {
        if (kind === "free")
            apply();
        else
            setPending({ next, apply });
    }
    const dialog = pending ? (kind === "confirmed" && confirmed ? (_jsx(ConfirmedBookingDialog, { open: true, djName: confirmed.dj.name, date: current, onKeep: () => setPending(null), onCancelBooking: () => {
            setPending(null);
            void lineup.startCancel(confirmed);
        } })) : (_jsx(ChangeDateDialog, { open: true, names: live.map((booking) => booking.dj.name), currentDate: current, nextDate: formatDate(pending.next), onKeep: () => setPending(null), onConfirm: () => {
            pending.apply();
            setPending(null);
        } }))) : null;
    return { requestChange, dialog };
}
