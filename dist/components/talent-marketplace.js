"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { shortDate } from "../format.js";
import { Attribution } from "../ui/parts.js";
import { Button } from "../ui/primitives.js";
import { useTalentSearch, whenLabel } from "../use-talent-search.js";
import { TalentCard } from "./talent-card.js";
import { TalentProfileSheet } from "./talent-details.js";
import { TalentFilters } from "./talent-filters.js";
import { TalentResults } from "./talent-results.js";
/** `YYYY-MM-DD` as `Fri, Nov 20`, on that calendar day wherever the browser is. */
function dayLabel(date) {
    return date ? shortDate(`${date}T12:00:00Z`, "UTC") : "";
}
/**
 * The marketplace as a page of its own, away from any one event. Render it
 * inside your own page layout, under whatever title block fits. Booking
 * needs an event, so `onBook` hands the DJ and the night to you: open your
 * event form, or let the organizer pick one of their events. The organizer can
 * narrow a night to a set window, and `onBook` gets that window too.
 */
export function TalentMarketplace({ api, defaultCity, defaultDate = "", defaultSetWindow, timeZone, defaultEmail, onBook, bookLabel = "Book", renderAction, onInvite }) {
    const search = useTalentSearch({ api, defaultCity, defaultDate, defaultSetWindow, timeZone });
    const [details, setDetails] = useState(null);
    const dateLabel = dayLabel(search.date);
    const when = whenLabel(dateLabel, search.windowLabel);
    const pickedWindow = search.windowLabel ? search.setWindow : undefined;
    const summary = search.status === "loading"
        ? "Finding who's open…"
        : search.date
            ? `${search.openCount} ${search.openCount === 1 ? "DJ" : "DJs"} open on ${when} in ${search.city}`
            : `${search.openCount} ${search.openCount === 1 ? "DJ" : "DJs"} in ${search.city}`;
    const action = (dj) => (renderAction ? renderAction(dj, search.date, pickedWindow) : bookButton(dj));
    const bookButton = (dj) => {
        const notFree = Boolean(search.date) && !dj.available;
        return (_jsx(Button, { size: "sm", disabled: notFree, "aria-label": `${bookLabel} ${dj.name}`, onClick: () => onBook(dj, search.date, pickedWindow), children: notFree ? "Not free" : bookLabel }));
    };
    return (_jsxs("div", { className: "gk:flex gk:flex-col gk:gap-4", children: [_jsx(TalentFilters, { search: search, dateLabel: dateLabel }), _jsx("p", { className: "gk:text-sm gk:text-muted-foreground", "aria-live": "polite", children: summary }), _jsx(TalentResults, { search: search, api: api, layout: "grid", defaultEmail: defaultEmail, onInvite: onInvite, renderDj: (dj) => (_jsx(TalentCard, { dj: dj, date: search.date, dateLabel: when, onViewDetails: () => setDetails(dj), action: action(dj) }, dj.id)) }), _jsx(Attribution, {}), _jsx(TalentProfileSheet, { dj: details, date: search.date, dateLabel: when, api: api, onClose: () => setDetails(null), footer: details ? _jsx("div", { className: "gk:flex gk:justify-end gk:gap-3", children: action(details) }) : null })] }));
}
