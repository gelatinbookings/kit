"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { Sheet } from "../ui/dialog.js";
import { Attribution } from "../ui/parts.js";
import { Button } from "../ui/primitives.js";
import { useTalentSearch, whenLabel } from "../use-talent-search.js";
import { DjAddButton, DjCard } from "./dj-card.js";
import { InviteTalentLink } from "./rows.js";
import { TalentProfileSheet } from "./talent-details.js";
import { TalentFilters } from "./talent-filters.js";
import { TalentResults } from "./talent-results.js";
/** Browse talent, over the event form, with the event's city and date applied. A set window can narrow the night. */
export function BrowseTalentSheet({ open, onOpenChange, api, defaultCity, date, dateLabel, timeZone, stateOf, onToggle, addedCount, defaultEmail, onInvite, replacing }) {
    const search = useTalentSearch({ api, enabled: open, defaultCity, date, timeZone });
    const [details, setDetails] = useState(null);
    const when = whenLabel(dateLabel, search.windowLabel);
    return (_jsxs(_Fragment, { children: [_jsxs(Sheet, { open: open, onOpenChange: onOpenChange, title: replacing ? `Replace ${replacing}` : "Browse talent", description: search.status === "loading" ? "Finding who's open…" : `${search.openCount} ${search.openCount === 1 ? "DJ" : "DJs"} open on ${when}${replacing ? `. ${replacing} stays on your lineup until you choose.` : ""}`, footer: _jsxs("div", { className: "gk:flex gk:flex-wrap gk:items-center gk:gap-3", children: [_jsxs("div", { className: "gk:flex gk:min-w-0 gk:flex-[1_1_200px] gk:flex-col gk:gap-1", children: [_jsx(Attribution, {}), onInvite ? _jsx(InviteTalentLink, { onClick: () => onInvite(search.query.trim()) }) : null] }), _jsx(Button, { variant: replacing ? "outline" : "primary", onClick: () => onOpenChange(false), className: "gk:max-sm:w-full", children: replacing ? `Keep ${replacing}` : addedCount > 0 ? `Done · ${addedCount} added` : "Done" })] }), children: [_jsx("div", { className: "gk:border-b gk:border-border gk:px-4 gk:py-3 gk:sm:px-5", children: _jsx(TalentFilters, { search: search, dateLabel: dateLabel }) }), _jsx("div", { className: "gk:min-h-0 gk:flex-1 gk:overflow-y-auto gk:px-4 gk:py-4 gk:sm:px-5", children: _jsx(TalentResults, { search: search, api: api, layout: "list", defaultEmail: defaultEmail, onInvite: onInvite, renderDj: (dj) => (_jsx(DjCard, { dj: dj, date: date, dateLabel: when, state: stateOf(dj), onToggle: () => onToggle(dj), onViewDetails: () => setDetails(dj) }, dj.id)) }) })] }), _jsx(TalentProfileSheet, { dj: details, date: date, dateLabel: when, api: api, onClose: () => setDetails(null), footer: details ? (_jsx("div", { className: "gk:flex gk:justify-end", children: _jsx(DjAddButton, { dj: details, state: stateOf(details), date: date, size: "default", onToggle: () => onToggle(details) }) })) : null })] }));
}
