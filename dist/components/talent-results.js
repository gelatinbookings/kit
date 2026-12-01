"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Check, MapPin, Search, UserPlus } from "lucide-react";
import { useId, useState } from "react";
import { Button, EmptyState, Input, Label, Notice, Spinner, cn } from "../ui/primitives.js";
import { DjCardSkeleton } from "./dj-card.js";
import { TalentCardSkeleton } from "./talent-card.js";
export function CityWaitlist({ city, defaultEmail = "", onJoin }) {
    const [email, setEmail] = useState(defaultEmail);
    const [consent, setConsent] = useState(false);
    const [state, setState] = useState("idle");
    const emailId = useId();
    const cityName = city.split(",")[0];
    if (state === "done") {
        return _jsx(EmptyState, { icon: Check, title: "You're on the list", hint: `We'll email ${email} when DJs join ${cityName}.` });
    }
    const valid = /^\S+@\S+\.\S+$/.test(email) && consent;
    return (_jsxs("form", { className: "gk:flex gk:flex-col gk:gap-2 gk:rounded-2xl gk:border gk:border-dashed gk:border-border gk:p-6", onSubmit: (event) => {
            event.preventDefault();
            if (!valid)
                return;
            setState("sending");
            onJoin(email).then(() => setState("done"), () => setState("error"));
        }, children: [_jsxs("p", { className: "gk:flex gk:items-center gk:gap-2 gk:text-sm gk:font-semibold", children: [_jsx(MapPin, { className: "gk:size-4 gk:text-muted-foreground", "aria-hidden": "true" }), "No DJs in ", cityName, " yet"] }), _jsx("p", { className: "gk:text-xs gk:text-muted-foreground", children: "We'll email you when DJs join here." }), _jsx(Label, { htmlFor: emailId, className: "gk:mt-2", children: "Email" }), _jsx(Input, { id: emailId, type: "email", autoComplete: "email", value: email, onChange: (event) => setEmail(event.target.value) }), _jsxs("label", { className: "gk:flex gk:cursor-pointer gk:items-start gk:gap-2 gk:text-xs gk:text-muted-foreground gk:transition-colors gk:hover:text-foreground", children: [_jsx("input", { type: "checkbox", checked: consent, onChange: (event) => setConsent(event.target.checked), className: "gk:mt-0.5 gk:cursor-pointer gk:accent-brand" }), "Notify me when Gelatin has DJs in ", cityName, "."] }), state === "error" ? _jsx("p", { className: "gk:text-xs gk:text-red-500", children: "That didn't go through. Try again." }) : null, _jsx(Button, { type: "submit", className: "gk:mt-1", disabled: !valid, loading: state === "sending", children: "Notify me" })] }));
}
/** Every state a catalog read can land in, around whatever renders each DJ. */
export function TalentResults({ search, api, layout, defaultEmail, onInvite, renderDj }) {
    const grid = layout === "grid";
    const wrap = cn(grid ? "gk:grid gk:gap-4 gk:sm:grid-cols-2 gk:xl:grid-cols-3" : "gk:flex gk:flex-col gk:gap-2.5");
    const { status, results, filtered, openCount, date } = search;
    if (status === "loading") {
        const Skeleton = grid ? TalentCardSkeleton : DjCardSkeleton;
        return (_jsxs("div", { className: wrap, children: [_jsx("span", { className: "gk:sr-only", role: "status", children: "Loading DJs" }), _jsx(Skeleton, {}), _jsx(Skeleton, {}), _jsx(Skeleton, {})] }));
    }
    if (status === "error") {
        return (_jsx(Notice, { tone: "error", role: "alert", title: "Talent is unavailable right now", action: _jsx(Button, { variant: "danger-outline", onClick: search.retry, children: "Try again" }), children: "You can finish creating the event and add the lineup later." }));
    }
    if (results.length === 0 && search.searching && search.loadedCount > 0) {
        const name = search.query.trim();
        return (_jsxs(EmptyState, { icon: UserPlus, title: `No DJ named “${name}” in ${search.city}`, hint: "They may not be on Gelatin yet. Invite them, and you can offer them the night once they join.", children: [onInvite ? _jsxs(Button, { onClick: () => onInvite(name), children: ["Invite ", name] }) : null, _jsx(Button, { variant: "outline", onClick: () => search.setQuery(""), children: "Clear search" })] }));
    }
    if (results.length === 0 && filtered) {
        return (_jsx(EmptyState, { icon: Search, title: "No DJs match these filters", hint: "Try a wider budget or fewer genres.", children: _jsx(Button, { variant: "outline", onClick: search.clearFilters, children: "Clear filters" }) }));
    }
    if (results.length === 0) {
        return (_jsx(CityWaitlist, { city: search.city, defaultEmail: defaultEmail, onJoin: async (email) => {
                await api.joinCityWaitlist({ email, city: search.city, consent: true, source: "empty_state" });
            } }, search.city));
    }
    return (_jsxs("div", { className: "gk:flex gk:flex-col gk:gap-4", children: [date && openCount === 0 ? (search.windowLabel ? (_jsx(Notice, { title: "No one is free for that window at this budget yet", children: "Try a wider window, a higher budget or another date." })) : (_jsx(Notice, { title: "No one is free that night at this budget yet", children: "Try a higher budget or another date." }))) : null, _jsx("div", { className: wrap, children: results.map(renderDj) }), search.hasMore ? (_jsx("div", { className: "gk:flex gk:justify-center", children: search.loadingMore ? _jsx(Spinner, { label: "Loading more DJs" }) : _jsx(Button, { variant: "outline", onClick: search.loadMore, children: "Show more DJs" }) })) : null] }));
}
