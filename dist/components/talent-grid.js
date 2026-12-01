"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { shortDate } from "../format.js";
import { useTalentSearch, whenLabel } from "../use-talent-search.js";
import { Attribution } from "../ui/parts.js";
import { Button } from "../ui/primitives.js";
import { TalentCard } from "./talent-card.js";
import { TalentProfileSheet } from "./talent-details.js";
import { TalentResults } from "./talent-results.js";
/**
 * The DJs open in a city on a night your app has already chosen, such as an
 * event's, as cards. A name opens the DJ's profile; Book hands the DJ and the
 * night back to you. For a page where the organizer picks the city and night
 * themselves, use `TalentMarketplace`.
 */
export function TalentGrid({ api, city, date = "", setWindow, timeZone, defaultEmail, onBook, bookLabel = "Book", renderAction, onInvite }) {
    const search = useTalentSearch({ api, defaultCity: city, date, defaultSetWindow: setWindow, timeZone });
    const [profile, setProfile] = useState(null);
    const dateLabel = date ? shortDate(`${date}T12:00:00Z`, "UTC") : "";
    const when = whenLabel(dateLabel, search.windowLabel);
    const window = search.windowLabel ? search.setWindow : undefined;
    const summary = search.status === "loading"
        ? "Finding who's open…"
        : date
            ? `${search.openCount} ${search.openCount === 1 ? "DJ" : "DJs"} open on ${when} in ${search.city}`
            : `${search.openCount} ${search.openCount === 1 ? "DJ" : "DJs"} in ${search.city}`;
    const action = (dj) => {
        if (renderAction)
            return renderAction(dj, date, window);
        const notFree = Boolean(date) && !dj.available;
        return (_jsx(Button, { size: "sm", disabled: notFree, "aria-label": `${bookLabel} ${dj.name}`, onClick: () => onBook(dj, date, window), children: notFree ? "Not free" : bookLabel }));
    };
    return (_jsxs("div", { className: "gk:flex gk:flex-col gk:gap-4", children: [_jsx("p", { className: "gk:text-sm gk:text-muted-foreground", "aria-live": "polite", children: summary }), _jsx(TalentResults, { search: search, api: api, layout: "grid", defaultEmail: defaultEmail, onInvite: onInvite, renderDj: (dj) => _jsx(TalentCard, { dj: dj, date: date, dateLabel: when, onViewDetails: () => setProfile(dj), action: action(dj) }, dj.id) }), _jsx(Attribution, {}), _jsx(TalentProfileSheet, { dj: profile, date: date, dateLabel: when, api: api, onClose: () => setProfile(null), footer: profile ? _jsx("div", { className: "gk:flex gk:justify-end gk:gap-3", children: action(profile) }) : null })] }));
}
