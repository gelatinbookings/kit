"use client";
import { jsxs as _jsxs, jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { Check, Info, TriangleAlert } from "lucide-react";
import { safeHttps, setDetail } from "../format.js";
import { cancellationBreakdown } from "../lineup-state.js";
import { EventLineup } from "../shared/event-lineup.js";
import { Dialog } from "../ui/dialog.js";
import { Divider, LineItem } from "../ui/parts.js";
import { Button, Notice, Spinner } from "../ui/primitives.js";
function joinNames(names) {
    if (names.length <= 1)
        return names.join("");
    return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
/** Shown before the date picker saves, once a request is out but nobody is charged. */
export function ChangeDateDialog({ open, names, currentDate, nextDate, onKeep, onConfirm }) {
    return (_jsx(Dialog, { open: open, onOpenChange: (next) => {
            if (!next)
                onKeep();
        }, title: `Change the date to ${nextDate}?`, footer: _jsxs(_Fragment, { children: [_jsxs(Button, { variant: "outline", onClick: onKeep, children: ["Keep ", currentDate] }), _jsx(Button, { variant: "destructive", onClick: onConfirm, children: "Change date" })] }), children: _jsxs("div", { className: "gk:flex gk:flex-col gk:gap-2 gk:text-sm gk:text-muted-foreground", children: [_jsxs("p", { children: ["The date is part of the offer. Changing it cancels the request to ", joinNames(names), ", releases any hold on your card, and you offer again for the new night. They may not be free."] }), _jsx("p", { children: "We'll tell your pass holders about the new date." })] }) }));
}
/** A confirmed DJ agreed to this night, so moving it means cancelling them and offering again. */
export function ConfirmedBookingDialog({ open, djName, date, onKeep, onCancelBooking }) {
    return (_jsx(Dialog, { open: open, onOpenChange: (next) => {
            if (!next)
                onKeep();
        }, title: `${djName} is confirmed for ${date}`, footer: _jsxs(_Fragment, { children: [_jsx(Button, { variant: "outline", onClick: onKeep, children: "Keep this date" }), _jsxs(Button, { variant: "destructive", onClick: onCancelBooking, children: ["Cancel ", djName] })] }), children: _jsxs("p", { className: "gk:text-sm gk:text-muted-foreground", children: ["You've been charged and ", djName, " has agreed to this night. To change the date, cancel this booking and offer again for the new night. You'll see what happens to your payment before you confirm."] }) }));
}
const BLOCKED_COPY = {
    event_started: "The event has started, so this booking can't be cancelled.",
    already_cancelled: "This booking was already cancelled.",
    already_completed: "This booking is finished, so it can't be cancelled.",
    not_cancellable: "This booking can't be cancelled right now.",
};
/**
 * Cancel a DJ, or swap them for the one just picked. Every figure and the rule in
 * words come from Gelatin, read when this opens, so nothing here decides a refund.
 */
export function CancelBookingDialog({ cancelling, onKeep, onConfirm, onRetry }) {
    if (!cancelling)
        return null;
    const { booking, replacement } = cancelling;
    const name = booking.dj.name;
    const title = replacement ? `Replace ${name} with ${replacement.name}?` : `Cancel ${name}?`;
    const ready = cancelling.stage === "ready" || cancelling.stage === "cancelling" ? cancelling : null;
    const preview = ready?.preview ?? null;
    const blocked = preview && !preview.cancellable ? preview.blocked_reason ?? "not_cancellable" : null;
    const lines = preview && !blocked ? cancellationBreakdown(preview, name, booking.totalCents) : null;
    const noRefund = preview !== null && preview.deal === "confirm_and_book" && !preview.hold_released && preview.refund_cents === 0;
    return (_jsx(Dialog, { open: true, onOpenChange: (next) => {
            if (!next && cancelling.stage !== "cancelling")
                onKeep();
        }, title: title, description: replacement ? `${name} is told and comes off your lineup. Then you can send your offer to ${replacement.name}.` : `${name} is told and comes off your lineup.`, footer: blocked || cancelling.stage === "error" ? (_jsxs(_Fragment, { children: [_jsx(Button, { variant: "outline", onClick: onKeep, children: "Close" }), cancelling.stage === "error" ? _jsx(Button, { onClick: onRetry, children: "Try again" }) : null] })) : (_jsxs(_Fragment, { children: [_jsxs(Button, { variant: "outline", onClick: onKeep, disabled: cancelling.stage === "cancelling", children: ["Keep ", name] }), _jsx(Button, { variant: "destructive", onClick: onConfirm, loading: cancelling.stage === "cancelling", disabled: cancelling.stage === "loading", children: replacement ? `Replace ${name}` : `Cancel ${name}` })] })), children: _jsxs("div", { className: "gk:flex gk:flex-col gk:gap-4", children: [cancelling.stage === "loading" ? _jsx(Spinner, { label: "Checking your refund\u2026" }) : null, cancelling.stage === "error" ? _jsx(Notice, { tone: "error", role: "alert", icon: TriangleAlert, children: cancelling.message }) : null, blocked ? _jsx(Notice, { tone: "warning", role: "alert", icon: TriangleAlert, children: BLOCKED_COPY[blocked] }) : null, lines ? (_jsxs("div", { className: "gk:flex gk:flex-col gk:gap-2", children: [lines.items.map((item) => _jsx(LineItem, { label: item.label, value: item.value }, item.label)), lines.items.length > 0 ? _jsx(Divider, {}) : null, _jsx(LineItem, { label: lines.total.label, value: lines.total.value, total: true })] })) : null, preview && !blocked ? _jsx(Notice, { tone: noRefund ? "warning" : "muted", icon: noRefund ? TriangleAlert : undefined, children: preview.rule.text }) : null, ready?.error ? _jsx(Notice, { tone: "error", role: "alert", icon: TriangleAlert, children: ready.error }) : null] }) }));
}
/** Saving a draft doesn't stop the clock on a request that's already out. */
export function DraftHoldNotice({ djName }) {
    return (_jsxs(Notice, { icon: Info, children: [djName, " already has your request. Saving a draft doesn't pause it, and your card stays held until they answer."] }));
}
/** After Create & Publish. Publishing never waits on talent. */
export function PublishedPanel({ eventName, lines, actions }) {
    const { confirmed, deciding, notSent } = lines;
    const noLineup = confirmed.length === 0 && deciding.length === 0 && notSent.length === 0;
    return (_jsxs("div", { className: "gk:flex gk:flex-col gk:gap-4 gk:rounded-2xl gk:border gk:border-border gk:bg-card gk:p-6", children: [_jsx("span", { className: "gk:flex gk:size-11 gk:items-center gk:justify-center gk:rounded-full gk:bg-green-100 gk:text-green-600", children: _jsx(Check, { className: "gk:size-5", "aria-hidden": "true" }) }), _jsxs("div", { children: [_jsxs("h2", { className: "gk:text-xl gk:font-semibold", children: [eventName, " is live"] }), _jsx("p", { className: "gk:mt-1 gk:text-sm gk:text-muted-foreground", children: "Your event page is published and passes are on sale." })] }), noLineup ? (_jsxs(Notice, { children: [_jsx("span", { className: "gk:font-semibold", children: "Published with no lineup." }), " Nothing was sent and nothing was charged. Add talent any time."] })) : null, confirmed.length > 0 ? (_jsxs(Notice, { tone: "success", children: [_jsxs("span", { className: "gk:font-semibold", children: [joinNames(confirmed), " confirmed."] }), " On your public lineup now."] })) : null, deciding.length > 0 ? (_jsxs(Notice, { children: [_jsxs("span", { className: "gk:font-semibold", children: [joinNames(deciding), " still deciding."] }), " They join your public lineup once they accept. Your card stays held until then."] })) : null, notSent.length > 0 ? (_jsxs(Notice, { tone: "warning", children: [_jsxs("span", { className: "gk:font-semibold", children: [joinNames(notSent), " not sent yet."] }), " They won't see your request until you finish it in Lineup."] })) : null, _jsx("div", { className: "gk:flex gk:flex-wrap gk:justify-end gk:gap-3", children: actions })] }));
}
/**
 * The public lineup: Gelatin's own component, fed from the Partner API. Display
 * data only, with no prices, offers or booker details. A pending entry is never
 * named, because that DJ may still say no. Each confirmed DJ's set time and
 * sound come from the API and show under the name.
 */
export function PublicLineup({ entries, timeZone, details = {} }) {
    return (_jsx(EventLineup, { djs: entries
            .filter((entry) => entry.status === "confirmed")
            .map((entry) => ({
            id: entry.dj_id,
            name: entry.name,
            href: safeHttps(entry.profile_url),
            imageUrl: safeHttps(entry.image_url),
            detail: details[entry.dj_id] ?? setDetail(entry, timeZone),
        })), pendingSlots: entries.filter((entry) => entry.status === "pending").map(() => ({})), linkTarget: "_blank", poweredByGelatin: true }));
}
