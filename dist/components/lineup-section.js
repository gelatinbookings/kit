"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { CalendarClock, ChevronDown, MapPin, Music, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { formatMoney } from "../format.js";
import { draftReady, draftsOf, nextOpenDrafts, payAllSummary, sendFootnote, unpaidBookings } from "../lineup-state.js";
import { Attribution } from "../ui/parts.js";
import { Button, EmptyState, IconTile, Notice, Pill, cn, focusRing } from "../ui/primitives.js";
import { AddMoreTalent, BookingRow, InviteRow, InviteTalentLink, OfferRow, PayAllBar } from "./rows.js";
/** A long-form section card: icon tile, bold title, muted subtitle. */
export function SectionCard({ icon: Icon, title, subtitle, open, onToggle, badge, children }) {
    const header = (_jsxs(_Fragment, { children: [_jsx(IconTile, { icon: Icon, active: open }), _jsxs("span", { className: "gk:min-w-0 gk:flex-1", children: [_jsx("span", { className: "gk:block gk:text-base gk:font-bold", children: title }), _jsx("span", { className: "gk:mt-0.5 gk:block gk:text-xs gk:text-muted-foreground", children: subtitle })] }), badge] }));
    return (_jsxs("section", { className: cn("gk:rounded-2xl gk:border gk:bg-card gk:shadow-sm", open ? "gk:border-brand-line" : "gk:border-border"), children: [onToggle ? (_jsxs("button", { type: "button", onClick: onToggle, "aria-expanded": open, className: cn("gk:flex gk:w-full gk:cursor-pointer gk:items-center gk:gap-3.5 gk:rounded-2xl gk:border-0 gk:bg-transparent gk:px-5 gk:py-4 gk:text-left gk:text-foreground gk:transition-colors gk:hover:bg-muted/60", focusRing), children: [header, _jsx(ChevronDown, { className: cn("gk:size-4 gk:shrink-0 gk:text-muted-foreground gk:transition-transform", open && "gk:rotate-180"), "aria-hidden": "true" })] })) : (_jsx("div", { className: "gk:flex gk:items-center gk:gap-3.5 gk:px-5 gk:py-4", children: header })), open && children ? _jsx("div", { className: "gk:px-5 gk:pb-5", children: children }) : null] }));
}
export function LineupBlocked({ block, onGoToDate, onGoToLocation, onRetry }) {
    if (block === "no-date") {
        return (_jsx(EmptyState, { icon: CalendarClock, title: "Set your date to see who's open", hint: "DJs are available by the night, so there's nothing to show yet.", children: _jsx(Button, { variant: "outline", onClick: onGoToDate, children: "Go to Date & time" }) }));
    }
    if (block === "no-location") {
        return (_jsx(EmptyState, { icon: MapPin, title: "Add a location to see DJs nearby", hint: "DJs are listed by the city they work in, so we need yours.", children: _jsx(Button, { variant: "outline", onClick: onGoToLocation, children: "Go to Location" }) }));
    }
    return (_jsx(Notice, { tone: "error", title: "Talent is unavailable right now", role: "alert", action: _jsx(Button, { variant: "danger-outline", onClick: onRetry, children: "Try again" }), children: "You can finish creating the event and add the lineup later." }));
}
/**
 * Shown when the organizer owes a DJ from an earlier Make a Deal night. Gelatin
 * refuses new offers until it's settled, so Browse and Send are held here too.
 */
export function StandingNotice({ standing, onSettle }) {
    const owed = formatMoney(standing.amount_owed.total_cents, standing.amount_owed.currency);
    return (_jsx(Notice, { tone: "warning", role: "alert", icon: TriangleAlert, title: `Settle ${owed} to add talent`, action: onSettle ? _jsx(Button, { variant: "outline", onClick: () => onSettle(standing.owed), children: "Settle in Gelatin" }) : undefined, children: "You owe a DJ from an earlier Make a Deal night. New offers can go out once that's paid." }));
}
export function LineupEmpty({ dateLabel, cityName, onBrowse, onInvite, disabled = false }) {
    return (_jsxs(_Fragment, { children: [_jsxs(EmptyState, { icon: Music, title: "No talent booked yet", hint: `See which DJs are open on ${dateLabel} in ${cityName}. You offer a fee and hold your card, and you're only charged if the DJ accepts.`, children: [_jsx(Button, { onClick: onBrowse, disabled: disabled, children: "Browse talent" }), onInvite ? _jsx(InviteTalentLink, { onClick: onInvite, disabled: disabled }) : null] }), _jsxs(Notice, { children: [_jsx("span", { className: "gk:font-semibold gk:text-foreground", children: "No lineup right now?" }), " Create the event without talent and add DJs later. Nothing is sent and nothing is charged."] })] }));
}
/** The Lineup section's view. `LineupSectionView` wires it to the API; use this to drive it yourself. */
export function LineupSectionView({ lineup, dateLabel, cityName, eventName, block = null, open, onToggle, onBrowse, onGoToDate, onGoToLocation, onRetry, onSearchAnotherDate, onSettle, onInvite, onReplace }) {
    const [triedSending, setTriedSending] = useState(false);
    const draftIds = draftsOf(lineup.items).map((draft) => draft.id);
    const [seenDraftIds, setSeenDraftIds] = useState(draftIds);
    const [openDrafts, setOpenDrafts] = useState(() => nextOpenDrafts(new Set(), [], draftIds));
    if (draftIds.join() !== seenDraftIds.join()) {
        setSeenDraftIds(draftIds);
        setOpenDrafts(nextOpenDrafts(openDrafts, seenDraftIds, draftIds));
    }
    const toggleDraft = (id) => {
        const next = new Set(openDrafts);
        if (!next.delete(id))
            next.add(id);
        setOpenDrafts(next);
    };
    const empty = lineup.items.every((item) => item.kind === "booking" && item.slotFilled);
    const drafts = lineup.drafts.length;
    const owing = lineup.standing !== null && !lineup.mayAddTalent;
    const unpaid = unpaidBookings(lineup.items);
    function send() {
        setTriedSending(true);
        void lineup.sendOffers();
    }
    return (_jsx(SectionCard, { icon: Music, title: "Lineup", subtitle: lineup.summary, open: open, onToggle: onToggle, badge: empty ? _jsx(Pill, { tone: "brand", children: "New" }) : null, children: _jsxs("div", { className: "gk:flex gk:flex-col gk:gap-3", children: [block ? _jsx(LineupBlocked, { block: block, onGoToDate: onGoToDate, onGoToLocation: onGoToLocation, onRetry: onRetry }) : null, !block && owing && lineup.standing ? _jsx(StandingNotice, { standing: lineup.standing, onSettle: onSettle }) : null, !block && empty ? _jsx(LineupEmpty, { dateLabel: dateLabel, cityName: cityName, onBrowse: onBrowse, onInvite: onInvite, disabled: owing }) : null, lineup.items.map((item) => item.kind === "invite" ? (_jsx(InviteRow, { invite: item, eventName: eventName, onOffer: item.dj ? () => lineup.offerInvited(item.dj) : undefined, 
                    // An invite Gelatin holds comes back on the next read, so only one not yet confirmed can be taken off.
                    onRemove: item.status ? undefined : () => lineup.removeInvite(item.id) }, item.id)) : item.kind === "draft" ? (_jsx(OfferRow, { draft: item, dateLabel: dateLabel, showFeeError: triedSending, 
                    // One DJ needs no minimizing, and a send that failed keeps what needs fixing in view.
                    collapsible: draftIds.length > 1 && !(triedSending && !draftReady(item)), open: draftIds.length < 2 || openDrafts.has(item.id) || (triedSending && !draftReady(item)), onToggle: () => toggleDraft(item.id), onFeeChange: (fee) => lineup.updateDraft(item.id, { fee }), onDetailsChange: (patch) => lineup.updateDraft(item.id, { details: { ...item.details, ...patch } }), onSetChange: (patch) => lineup.updateDraft(item.id, patch), onDealChange: lineup.makeADealOn ? (deal) => lineup.updateDraft(item.id, { deal }) : undefined, onRemove: () => lineup.removeDraft(item.dj.id), onSeeOthers: onBrowse }, item.id)) : (_jsx(BookingRow, { booking: item, alternates: lineup.alternates[item.requestId], excludeDjIds: lineup.selectedDjIds, portalBusy: lineup.portalBusy === item.requestId, onPay: () => void lineup.startCheckout(item), onOpenPortal: () => void lineup.openPortal(item), onCancel: () => void lineup.startCancel(item), onReplace: onReplace ? () => onReplace(item) : undefined, onOffer: (dj) => (item.status === "cancelled" ? lineup.fillSlot(item, dj) : lineup.addDj(dj, dj.published_rate_cents ?? item.feeCents)), searchAnotherDate: onSearchAnotherDate }, item.id))), unpaid.length > 1 ? _jsx(PayAllBar, { summary: payAllSummary(unpaid), onPayAll: () => void lineup.startPayAll(), busy: lineup.payAll?.stage === "starting" }) : null, lineup.sendError ? _jsx(Notice, { tone: "error", role: "alert", children: lineup.sendError }) : null, drafts > 0 ? (_jsxs("div", { className: "gk:flex gk:flex-wrap gk:items-center gk:gap-3", children: [_jsx("p", { className: "gk:min-w-0 gk:flex-[1_1_240px] gk:text-xs gk:text-muted-foreground", children: sendFootnote(lineup.items) }), _jsx(Button, { onClick: send, loading: lineup.sending, disabled: owing || (!lineup.canSend && triedSending), children: lineup.sending ? "Sending" : drafts > 1 ? `Send ${drafts} offers` : "Send offer" })] })) : null, !empty ? _jsx(AddMoreTalent, { onClick: onBrowse, disabled: owing }) : null, !empty && onInvite ? (_jsx("div", { className: "gk:flex gk:justify-center", children: _jsx(InviteTalentLink, { onClick: onInvite, disabled: owing }) })) : null, _jsx(Attribution, { align: "center" })] }) }));
}
