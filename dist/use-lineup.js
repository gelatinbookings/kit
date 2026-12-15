"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LineupApiError } from "./api.js";
import { formatMoney } from "./format.js";
import { applyCancellation, applyEngagements, applyEventBookings, bookingsOf, cancellationMoney, cardCents, canSend, createDraft, draftsOf, feeToCents, fillCancelledSlot, invitesOf, mergeInvites, lineupSummary, needsPolling, newInvite, payAllSummary, setWindowIso, unpaidBookings, unpaidCount, } from "./lineup-state.js";
import { composeOfferNote, nightDetails } from "./offer-details.js";
import { isLost } from "./status.js";
const POLL_EVERY_MS = 5000;
const POLL_FOR_MS = 30 * 60000;
/** Stripe tells Gelatin about a hold by webhook, which takes a few seconds. */
const CONFIRM_FOR_MS = 2 * 60000;
/** Pay all waits less: a card that was refused for one DJ leaves that row as it was, so the wait can't tell it from a slow one. */
const CONFIRM_ALL_FOR_MS = 45000;
export function useLineup({ api, event, returnUrl, initialItems = [], makeADeal = false, notify, navigate, onItemsChange }) {
    const [items, setItems] = useState(initialItems);
    const [sending, setSending] = useState(false);
    const [sendError, setSendError] = useState(null);
    const [checkout, setCheckout] = useState(null);
    const [portalBusy, setPortalBusy] = useState(null);
    const [alternates, setAlternates] = useState({});
    const [payAll, setPayAll] = useState(null);
    const [cancelling, setCancelling] = useState(null);
    const batchSize = useRef(0);
    /** Pay all fell back to one checkout per DJ, so finishing one opens the next. */
    const payingInTurn = useRef(false);
    const itemsRef = useRef(items);
    const notifyRef = useRef(notify);
    const changeRef = useRef(onItemsChange);
    const firstRender = useRef(true);
    useEffect(() => {
        notifyRef.current = notify;
        changeRef.current = onItemsChange;
    }, [notify, onItemsChange]);
    useEffect(() => {
        itemsRef.current = items;
        if (firstRender.current)
            firstRender.current = false;
        else
            changeRef.current?.(items);
    }, [items]);
    // A retry of the same send reuses these, so it can never become a second booking.
    const attempt = useRef(null);
    // ─── Status reads ──────────────────────────────────────────────────────────
    const etag = useRef(null);
    const reading = useRef(false);
    const eventId = event.externalEventId;
    const refresh = useCallback(async () => {
        if (reading.current || bookingsOf(itemsRef.current).length === 0)
            return;
        reading.current = true;
        try {
            const result = await api.getEventBookings(eventId, etag.current);
            if (result.etag !== null)
                etag.current = result.etag;
            if (result.modified)
                setItems((current) => applyEventBookings(current, result.data));
        }
        catch {
            // The next read tries again; the last known status stays on screen.
        }
        finally {
            reading.current = false;
        }
    }, [api, eventId]);
    // Saved bookings may have moved on while the form was closed: read them once on open.
    useEffect(() => {
        void refresh();
    }, [refresh]);
    const confirming = checkout?.stage === "confirming" || payAll?.stage === "confirming";
    const shouldPoll = needsPolling(items) || confirming;
    useEffect(() => {
        if (!shouldPoll)
            return;
        const started = Date.now();
        const timer = window.setInterval(() => {
            if (Date.now() - started > POLL_FOR_MS)
                window.clearInterval(timer);
            else if (document.visibilityState === "visible")
                void refresh();
        }, confirming ? Math.min(POLL_EVERY_MS, 3000) : POLL_EVERY_MS);
        return () => window.clearInterval(timer);
    }, [shouldPoll, confirming, refresh]);
    // ─── Invites: where each one stands ─────────────────────────────────────────
    /** Gelatin emails the organizer when an invited DJ can be booked, so this reads on open and on coming back, never on a timer. */
    const refreshInvites = useCallback(async () => {
        if (!api.listInvites)
            return;
        try {
            const { invites } = await api.listInvites(eventId);
            setItems((current) => mergeInvites(current, invites));
        }
        catch {
            // The invites already on screen stay; the next read tries again.
        }
    }, [api, eventId]);
    useEffect(() => {
        void refreshInvites();
    }, [refreshInvites]);
    // The organizer may have acted in Gelatin's tab, so read as soon as they come back.
    useEffect(() => {
        const onReturn = () => {
            if (document.visibilityState !== "visible")
                return;
            void refresh();
            void refreshInvites();
        };
        document.addEventListener("visibilitychange", onReturn);
        window.addEventListener("focus", onReturn);
        return () => {
            document.removeEventListener("visibilitychange", onReturn);
            window.removeEventListener("focus", onReturn);
        };
    }, [refresh, refreshInvites]);
    // ─── Make a Deal: the organizer's standing ─────────────────────────────────
    const communityRef = makeADeal ? event.communityRef : undefined;
    const [standing, setStanding] = useState(null);
    /** False once Gelatin answers 404: Make a Deal isn't on for this partner, whatever the option says. */
    const [dealOffered, setDealOffered] = useState(true);
    const [standingAttempt, setStandingAttempt] = useState(0);
    useEffect(() => {
        if (!communityRef) {
            setStanding(null);
            return;
        }
        const controller = new AbortController();
        api
            .getOrganizerStanding(communityRef, controller.signal)
            .then((result) => {
            setStanding(result);
            setDealOffered(true);
        })
            .catch((error) => {
            if (error instanceof LineupApiError && error.status === 404)
                setDealOffered(false);
            // Any other failure: the last standing stays, and sending still asks Gelatin.
        });
        return () => controller.abort();
    }, [api, communityRef, standingAttempt]);
    const refreshStanding = useCallback(() => setStandingAttempt((n) => n + 1), []);
    const makeADealOn = Boolean(communityRef) && dealOffered;
    const mayAddTalent = standing?.may_add_talent ?? true;
    // ─── Hold confirmation ─────────────────────────────────────────────────────
    useEffect(() => {
        if (checkout?.stage !== "confirming")
            return;
        const booking = bookingsOf(items).find((item) => item.requestId === checkout.requestId);
        if (booking && booking.status !== "authorization_required") {
            notifyRef.current?.("Card held", `${booking.dj.name} has your request now.`);
            const next = payingInTurn.current ? unpaidBookings(items)[0] : undefined;
            if (next)
                void startCheckoutRef.current(next);
            else {
                payingInTurn.current = false;
                setCheckout(null);
            }
            return;
        }
        const timer = window.setTimeout(() => {
            setCheckout(null);
            notifyRef.current?.("Still confirming", `Your card hold for ${checkout.djName} is taking longer than usual. This row updates when it's through.`);
        }, CONFIRM_FOR_MS);
        return () => window.clearTimeout(timer);
    }, [checkout, items]);
    useEffect(() => {
        if (payAll?.stage !== "confirming")
            return;
        const asked = new Set(payAll.djs.map((dj) => dj.requestId));
        const left = unpaidBookings(items).filter((booking) => asked.has(booking.requestId));
        if (left.length === 0) {
            setPayAll(null);
            notifyRef.current?.("Cards held", `${payAll.djs.length} DJs have your requests now.`);
            return;
        }
        const timer = window.setTimeout(() => {
            setPayAll(null);
            notifyRef.current?.("Check your lineup", `Anyone still marked Payment needed wasn't held. You can pay for them on their row.`);
        }, CONFIRM_ALL_FOR_MS);
        return () => window.clearTimeout(timer);
    }, [payAll, items]);
    // ─── Alternates, once for each lost request ────────────────────────────────
    const askedAlternates = useRef(new Set());
    useEffect(() => {
        for (const booking of bookingsOf(items)) {
            if (!isLost(booking.status) || booking.slotFilled || askedAlternates.current.has(booking.requestId))
                continue;
            askedAlternates.current.add(booking.requestId);
            api
                .listAlternates(eventId, booking.requestId)
                .then((result) => setAlternates((current) => ({ ...current, [booking.requestId]: result.items })))
                .catch(() => setAlternates((current) => ({ ...current, [booking.requestId]: [] })));
        }
    }, [api, eventId, items]);
    // ─── Picking and editing ───────────────────────────────────────────────────
    const addDj = useCallback((dj, feeCents, deal) => {
        setSendError(null);
        setItems((current) => current.some((item) => item.kind !== "invite" && item.dj.id === dj.id && !(item.kind === "booking" && isLost(item.status)))
            ? current
            : [...current, createDraft(dj, feeCents, deal, lastNight(current))]);
    }, []);
    // ─── Inviting a DJ who isn't on Gelatin ────────────────────────────────────
    /** Gelatin emails them the invitation. The row stays on the lineup so the organizer remembers who they asked. */
    const invite = useCallback(async (input) => {
        const result = await api.inviteTalent({ event, ...input });
        // Already bookable: no invitation went out, so there is no row. The dialog offers them the night.
        if (result.status === "already_on_gelatin")
            return result;
        const email = input.email.trim().toLowerCase();
        setItems((current) => (current.some((item) => item.kind === "invite" && item.email.toLowerCase() === email) ? current : [...current, newInvite(input.name, input.email)]));
        notifyRef.current?.(result.status === "sent" ? "Invitation sent" : "Already invited", result.status === "sent" ? `We'll email you when ${input.name.trim()} can be booked.` : `${input.name.trim()} already has an invitation.`);
        void refreshInvites();
        return result;
    }, [api, event, refreshInvites]);
    const removeInvite = useCallback((id) => {
        setItems((current) => current.filter((item) => !(item.kind === "invite" && item.id === id)));
    }, []);
    /** An invited DJ who can now be booked goes on the lineup as a draft, and their invite row goes. */
    const offerInvited = useCallback((dj) => {
        setSendError(null);
        setItems((current) => {
            const taken = current.some((item) => item.kind !== "invite" && item.dj.id === dj.id && !(item.kind === "booking" && isLost(item.status)));
            const rest = current.filter((item) => !(item.kind === "invite" && item.dj?.id === dj.id));
            return taken ? rest : [...rest, createDraft(dj, undefined, undefined, lastNight(rest))];
        });
    }, []);
    const removeDraft = useCallback((djId) => {
        setSendError(null);
        setItems((current) => current.filter((item) => !(item.kind === "draft" && item.dj.id === djId)));
    }, []);
    const updateDraft = useCallback((id, patch) => {
        setItems((current) => current.map((item) => (item.kind === "draft" && item.id === id ? { ...item, ...patch } : item)));
    }, []);
    // ─── Sending ───────────────────────────────────────────────────────────────
    const sendOffers = useCallback(async () => {
        const drafts = draftsOf(itemsRef.current);
        if (sending || !canSend(itemsRef.current) || !mayAddTalent)
            return;
        const offers = drafts.map((draft) => ({
            externalRequestId: draft.externalRequestId,
            djId: draft.dj.id,
            feeCents: feeToCents(draft.fee) ?? 0,
            note: composeOfferNote(draft.details),
            ...(setWindowIso(draft, event) ?? {}),
            // Confirm & Book is the default on the wire, so only Make a Deal is named.
            ...(makeADealOn && draft.deal === "make_a_deal" ? { deal: draft.deal } : {}),
        }));
        const signature = JSON.stringify([event, offers]);
        if (attempt.current?.signature !== signature) {
            attempt.current = {
                signature,
                key: crypto.randomUUID(),
                submission: crypto.randomUUID(),
                booking: crypto.randomUUID(),
            };
        }
        setSending(true);
        setSendError(null);
        try {
            const result = await api.submitOffers({
                event,
                offers,
                externalSubmissionId: attempt.current.submission,
                externalBookingId: attempt.current.booking,
                idempotencyKey: attempt.current.key,
                returnUrl,
            });
            attempt.current = null;
            setItems((current) => applyEngagements(current, result.engagements));
            batchSize.current = unpaidCount(itemsRef.current) + result.engagements.length;
        }
        catch (error) {
            if (error instanceof LineupApiError && error.code === "dj_unavailable") {
                // Gelatin created nothing, so every draft stays editable.
                setItems((current) => current.map((item) => item.kind === "draft" && item.externalRequestId === error.externalRequestId ? { ...item, taken: true } : item));
                if (!error.externalRequestId)
                    setSendError("One of your DJs is no longer free that night. Check your picks and send again.");
            }
            else if (error instanceof LineupApiError && error.code === "organizer_owes") {
                setSendError("You still owe a DJ from an earlier night. Settle that in Gelatin, then send again.");
                refreshStanding();
            }
            else {
                setSendError(error instanceof Error ? error.message : "Your offers didn't send. Try again.");
            }
        }
        finally {
            setSending(false);
        }
    }, [api, event, makeADealOn, mayAddTalent, refreshStanding, returnUrl, sending]);
    // ─── Card hold ─────────────────────────────────────────────────────────────
    const startCheckout = useCallback(async (booking) => {
        const unpaid = unpaidCount(itemsRef.current);
        const card = cardCents(booking);
        const base = {
            requestId: booking.requestId,
            djName: booking.dj.name,
            feeCents: card.feeCents,
            totalCents: card.totalCents,
            paidDirectlyCents: card.paidDirectlyCents,
            currency: booking.currency,
            step: batchSize.current > 1 ? `${Math.max(1, batchSize.current - unpaid + 1)} of ${batchSize.current}` : null,
        };
        setCheckout({ ...base, stage: "starting" });
        try {
            const session = await api.createPaymentSession({ externalEventId: eventId, requestId: booking.requestId });
            setCheckout({ ...base, totalCents: session.total_cents, currency: session.currency, stage: "paying", session });
        }
        catch (error) {
            const code = error instanceof LineupApiError ? error.code : null;
            if (code === "portal_required")
                setCheckout({ ...base, stage: "portal" });
            else if (code === "dj_unavailable")
                setCheckout({ ...base, stage: "unavailable" });
            else
                setCheckout({ ...base, stage: "error", message: "Checkout didn't start, and you weren't charged. Try again." });
        }
    }, [api, eventId]);
    const startCheckoutRef = useRef(startCheckout);
    useEffect(() => {
        startCheckoutRef.current = startCheckout;
    }, [startCheckout]);
    const completeCheckout = useCallback(() => {
        setCheckout((current) => (current ? { ...current, stage: "confirming" } : current));
        void refresh();
    }, [refresh]);
    const closeCheckout = useCallback(() => {
        payingInTurn.current = false;
        setCheckout(null);
    }, []);
    // ─── Pay all ───────────────────────────────────────────────────────────────
    /**
     * One checkout for every DJ waiting on a card. Gelatin saves the card and places
     * one hold per DJ. Where it can't (off for this partner, or the organizer already
     * has a saved card), each DJ's own checkout opens in turn instead.
     */
    const startPayAll = useCallback(async () => {
        const waiting = unpaidBookings(itemsRef.current);
        if (waiting.length === 0)
            return;
        const { feeCents, serviceFeeCents, totalCents, currency } = payAllSummary(waiting);
        const base = {
            djs: waiting.map((booking) => ({ requestId: booking.requestId, name: booking.dj.name, feeCents: cardCents(booking).feeCents, paidDirectlyCents: cardCents(booking).paidDirectlyCents })),
            feeCents,
            serviceFeeCents,
            totalCents,
            currency,
        };
        setPayAll({ ...base, stage: "starting" });
        try {
            const session = await api.createEventPaymentSession({ externalEventId: eventId });
            setPayAll({ ...base, totalCents: session.total_cents, currency: session.currency, stage: "paying", session });
        }
        catch (error) {
            const code = error instanceof LineupApiError ? error.code : null;
            const first = waiting[0];
            if ((code === "event_checkout_unavailable" || code === "card_already_saved") && first) {
                setPayAll(null);
                payingInTurn.current = true;
                batchSize.current = waiting.length;
                void startCheckout(first);
            }
            else if (code === "nothing_to_pay") {
                setPayAll(null);
                void refresh();
            }
            else {
                setPayAll({ ...base, stage: "error", message: "Checkout didn't start, and you weren't charged. Try again." });
            }
        }
    }, [api, eventId, refresh, startCheckout]);
    const completePayAll = useCallback(() => {
        setPayAll((current) => (current ? { ...current, stage: "confirming" } : current));
        void refresh();
    }, [refresh]);
    const closePayAll = useCallback(() => setPayAll(null), []);
    // ─── Cancel and replace ────────────────────────────────────────────────────
    // A retry of the same cancel reuses this, so it can never move money twice.
    const cancelAttempt = useRef(null);
    /** Opens the cancel dialog and asks Gelatin what would happen. With a replacement, the dialog offers the swap instead. */
    const startCancel = useCallback(async (booking, replacement = null) => {
        setCancelling({ booking, replacement, stage: "loading" });
        try {
            const preview = await api.previewCancellation({ externalEventId: event.externalEventId, bookingId: booking.bookingId });
            setCancelling({ booking, replacement, stage: "ready", preview, error: null });
        }
        catch {
            setCancelling({ booking, replacement, stage: "error", message: "We couldn't check what cancelling would do. Nothing has changed." });
        }
    }, [api, event.externalEventId]);
    const confirmCancel = useCallback(async () => {
        if (cancelling?.stage !== "ready")
            return;
        const { booking, replacement, preview } = cancelling;
        if (cancelAttempt.current?.bookingId !== booking.bookingId)
            cancelAttempt.current = { bookingId: booking.bookingId, key: crypto.randomUUID() };
        setCancelling({ booking, replacement, preview, stage: "cancelling", error: null });
        try {
            const result = await api.cancelBooking({ externalEventId: event.externalEventId, bookingId: booking.bookingId, idempotencyKey: cancelAttempt.current.key });
            cancelAttempt.current = null;
            const cancellation = { refundCents: result.refund_cents, djKeepsCents: result.dj_keeps_cents, holdReleased: result.hold_released, currency: result.currency };
            setItems((current) => {
                const cancelled = applyCancellation(current, booking.requestId, cancellation);
                return replacement ? fillCancelledSlot(cancelled, booking.requestId, replacement) : cancelled;
            });
            setCancelling(null);
            const money = cancellationMoney(booking, cancellation);
            if (replacement)
                notifyRef.current?.(`${booking.dj.name} replaced`, `${money} Your offer to ${replacement.name} is ready to send.`);
            else
                notifyRef.current?.(`${booking.dj.name} cancelled`, money);
        }
        catch (error) {
            setCancelling({ booking, replacement, preview, stage: "ready", error: error instanceof Error ? error.message : "That didn't go through. Nothing has changed." });
        }
    }, [api, cancelling, event.externalEventId]);
    const closeCancel = useCallback(() => setCancelling(null), []);
    /** Offer one of the suggestions for a cancelled slot. */
    const fillSlot = useCallback((booking, dj) => {
        setSendError(null);
        setItems((current) => fillCancelledSlot(current, booking.requestId, dj));
    }, []);
    // ─── Gelatin's portal ──────────────────────────────────────────────────────
    /**
     * Minted on each tap: the link is single-use and lasts about 60 seconds. The
     * tab opens before the request so browsers don't block it, and the form the
     * organizer is filling in stays open behind it.
     */
    const openPortal = useCallback(async (booking) => {
        const tab = window.open("about:blank", "_blank");
        if (tab)
            tab.opener = null;
        setPortalBusy(booking.requestId);
        try {
            const launch = await api.createPortalLaunch({
                externalEventId: eventId,
                resource: { kind: "request", id: booking.requestId },
                returnUrl,
            });
            if (tab)
                tab.location.href = launch.url;
            else
                (navigate ?? ((url) => window.location.assign(url)))(launch.url);
        }
        catch {
            tab?.close();
            notifyRef.current?.("Couldn't open Gelatin", "Try again in a moment.");
        }
        finally {
            setPortalBusy(null);
        }
    }, [api, eventId, navigate, returnUrl]);
    const selectedDjIds = useMemo(() => new Set(items.flatMap((item) => (item.kind === "invite" || (item.kind === "booking" && isLost(item.status)) ? [] : [item.dj.id]))), [items]);
    return {
        items,
        drafts: draftsOf(items),
        bookings: bookingsOf(items),
        invites: invitesOf(items),
        summary: lineupSummary(items),
        selectedDjIds,
        canSend: canSend(items) && mayAddTalent,
        sending,
        sendError,
        checkout,
        payAll,
        cancelling,
        portalBusy,
        alternates,
        /** True when offers may be Make a Deal: the option is on, the event has a `communityRef`, and Gelatin has it on for you. */
        makeADealOn,
        /** The organizer's standing with Gelatin, once read. Null when Make a Deal is off. */
        standing,
        /** False while the organizer owes a DJ; Browse and Send are then held. */
        mayAddTalent,
        refreshStanding,
        addDj,
        removeDraft,
        updateDraft,
        invite,
        removeInvite,
        offerInvited,
        sendOffers,
        startCheckout,
        completeCheckout,
        closeCheckout,
        startPayAll,
        completePayAll,
        closePayAll,
        startCancel,
        confirmCancel,
        closeCancel,
        fillSlot,
        openPortal,
        refresh,
    };
}
/** The night as the last picked DJ's row describes it, so the next DJ doesn't start from blank. */
function lastNight(items) {
    const drafts = draftsOf(items);
    const last = drafts[drafts.length - 1];
    return last ? nightDetails(last.details) : undefined;
}
export function formatTotal(booking) {
    return formatMoney(booking.totalCents, booking.currency);
}
