"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { loadStripe } from "@stripe/stripe-js";
import { ArrowRight, TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatMoney } from "../format.js";
import { Dialog } from "../ui/dialog.js";
import { Divider, LineItem } from "../ui/parts.js";
import { Button, Notice, Spinner } from "../ui/primitives.js";
/** Stripe allows one embedded checkout per page, so each waits for the last to be destroyed. */
let teardown = Promise.resolve();
/** Stripe's embedded checkout, served by Gelatin. Card details go to Stripe only. */
export function StripeEmbeddedCheckout({ session, onComplete }) {
    const mount = useRef(null);
    const done = useRef(onComplete);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        done.current = onComplete;
    }, [onComplete]);
    useEffect(() => {
        let cancelled = false;
        const run = teardown.then(async () => {
            if (cancelled)
                return null;
            try {
                const stripe = await loadStripe(session.publishable_key);
                if (!stripe)
                    throw new Error("Stripe.js did not load");
                const created = await stripe.createEmbeddedCheckoutPage({
                    fetchClientSecret: async () => session.client_secret,
                    onComplete: () => done.current(),
                });
                if (cancelled || !mount.current) {
                    created.destroy();
                    return null;
                }
                created.mount(mount.current);
                return created;
            }
            catch {
                if (!cancelled)
                    setFailed(true);
                return null;
            }
        });
        return () => {
            cancelled = true;
            teardown = run.then((created) => created?.destroy()).catch(() => undefined);
        };
    }, [session.client_secret, session.publishable_key]);
    return (_jsxs(_Fragment, { children: [failed ? _jsx(Notice, { tone: "error", role: "alert", children: "Stripe's checkout didn't load. Check your connection and try again." }) : null, _jsx("div", { ref: mount })] }));
}
function FrameMessage({ label }) {
    return (_jsx("div", { className: "gk:flex gk:h-72 gk:items-center gk:justify-center gk:rounded-lg gk:border gk:border-border", children: _jsx(Spinner, { label: label }) }));
}
/**
 * The card hold, per DJ. The service fee line is Gelatin's total minus the
 * offer, because the API returns only the total. Never add fees up here.
 */
export function CheckoutDialog({ checkout, eventLine, onClose, onComplete, onRetry, onContinueInGelatin, onSeeOthers, renderFrame }) {
    if (!checkout)
        return null;
    const { djName, feeCents, totalCents, paidDirectlyCents, currency, step } = checkout;
    const total = formatMoney(totalCents, currency);
    const serviceFee = totalCents - feeCents;
    let body;
    switch (checkout.stage) {
        case "starting":
            body = _jsx(FrameMessage, { label: "Starting\u2026" });
            break;
        case "confirming":
            body = _jsx(FrameMessage, { label: "Confirming card hold\u2026" });
            break;
        case "paying":
            body = renderFrame ? renderFrame(checkout.session, total, onComplete) : _jsx(StripeEmbeddedCheckout, { session: checkout.session, onComplete: onComplete });
            break;
        case "portal":
            body = (_jsx(Notice, { title: "Finish this one in Gelatin", action: _jsxs(Button, { onClick: onContinueInGelatin, children: ["Continue in Gelatin", _jsx(ArrowRight, { className: "gk:size-4", "aria-hidden": "true" })] }), children: "This offer has to be reviewed on Gelatin's page. You weren't charged." }));
            break;
        case "unavailable":
            body = (_jsx(Notice, { tone: "error", role: "alert", icon: TriangleAlert, title: `${djName} is no longer free that night`, action: _jsx(Button, { variant: "danger-outline", onClick: onSeeOthers, children: "See other DJs" }), children: "You weren't charged. Pick another DJ for this slot." }));
            break;
        case "error":
            body = (_jsx(Notice, { tone: "error", role: "alert", icon: TriangleAlert, title: "Checkout didn't start", action: _jsx(Button, { variant: "danger-outline", onClick: onRetry, children: "Try again" }), children: checkout.message }));
            break;
    }
    return (_jsx(Dialog, { open: true, width: "form", onOpenChange: (open) => {
            if (!open)
                onClose();
        }, title: step ? `Hold your card for ${djName} (${step})` : `Hold your card for ${djName}`, description: eventLine, children: _jsxs("div", { className: "gk:flex gk:flex-col gk:gap-4", children: [_jsxs("div", { className: "gk:flex gk:flex-col gk:gap-2", children: [feeCents > 0 && _jsx(LineItem, { label: `${djName}'s fee`, value: formatMoney(feeCents, currency) }), _jsx(LineItem, { label: "Gelatin service fee", value: formatMoney(serviceFee, currency) }), _jsx(Divider, {}), _jsx(LineItem, { label: "Total if accepted", value: total, total: true }), paidDirectlyCents > 0 && _jsx(LineItem, { label: `${djName}'s fee, paid to them directly`, value: formatMoney(paidDirectlyCents, currency) })] }), body, _jsxs(Notice, { children: ["Your card is held, not charged. You're charged only if ", djName, " accepts. If they pass or don't answer, the hold is released."] })] }) }));
}
/**
 * Every DJ waiting on a card, in one checkout. Stripe saves the card and Gelatin
 * places one hold per DJ, so each is still its own booking.
 */
export function PayAllDialog({ payAll, eventLine, onClose, onComplete, onRetry, renderFrame }) {
    if (!payAll)
        return null;
    const { djs, serviceFeeCents, totalCents, currency } = payAll;
    const total = formatMoney(totalCents, currency);
    let body;
    switch (payAll.stage) {
        case "starting":
            body = _jsx(FrameMessage, { label: "Starting\u2026" });
            break;
        case "confirming":
            body = _jsx(FrameMessage, { label: "Confirming card holds\u2026" });
            break;
        case "paying":
            body = renderFrame ? renderFrame(payAll.session, total, onComplete) : _jsx(StripeEmbeddedCheckout, { session: payAll.session, onComplete: onComplete });
            break;
        case "error":
            body = (_jsx(Notice, { tone: "error", role: "alert", icon: TriangleAlert, title: "Checkout didn't start", action: _jsx(Button, { variant: "danger-outline", onClick: onRetry, children: "Try again" }), children: payAll.message }));
            break;
    }
    return (_jsx(Dialog, { open: true, width: "form", onOpenChange: (open) => {
            if (!open)
                onClose();
        }, title: `Hold your card for ${djs.length} DJs`, description: eventLine, children: _jsxs("div", { className: "gk:flex gk:flex-col gk:gap-4", children: [_jsxs("div", { className: "gk:flex gk:flex-col gk:gap-2", children: [djs.filter((dj) => dj.feeCents > 0).map((dj) => _jsx(LineItem, { label: `${dj.name}'s fee`, value: formatMoney(dj.feeCents, currency) }, dj.requestId)), _jsx(LineItem, { label: "Gelatin service fee", value: formatMoney(serviceFeeCents, currency) }), _jsx(Divider, {}), _jsx(LineItem, { label: "Total if all accept", value: total, total: true }), djs.filter((dj) => dj.paidDirectlyCents > 0).map((dj) => (_jsx(LineItem, { label: `${dj.name}'s fee, paid to them directly`, value: formatMoney(dj.paidDirectlyCents, currency) }, `${dj.requestId}-direct`)))] }), body, _jsx(Notice, { children: "Your card is saved and held once for each DJ, not charged. You're charged only for the DJs who accept. If one passes or doesn't answer, that hold is released." })] }) }));
}
