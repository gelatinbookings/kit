"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Check } from "lucide-react";
import { drawLabel, isNotFree, rateLabel, safeHttps } from "../format.js";
import { Card, Skeleton, TierPill } from "../ui/parts.js";
import { Avatar, Button, LinkButton, cn, focusRing } from "../ui/primitives.js";
/** A button naming the DJ when a details view is wired up, else a link to their profile. */
export function DjName({ dj, onViewDetails, className }) {
    const profile = safeHttps(dj.profile_url);
    if (onViewDetails) {
        return (_jsx("button", { type: "button", onClick: onViewDetails, className: cn("gk:cursor-pointer gk:truncate gk:rounded-sm gk:border-0 gk:bg-transparent gk:p-0 gk:text-left gk:text-base gk:font-semibold gk:text-foreground gk:hover:underline", focusRing, className), children: dj.name }));
    }
    if (profile) {
        return (_jsx("a", { href: profile, target: "_blank", rel: "noopener noreferrer", className: cn("gk:truncate gk:text-base gk:font-semibold gk:hover:underline", className), children: dj.name }));
    }
    return _jsx("span", { className: cn("gk:truncate gk:text-base gk:font-semibold", className), children: dj.name });
}
/** The add or remove control, shared by every surface a DJ can be picked from. */
export function DjAddButton({ dj, state, date, onToggle, size = "sm" }) {
    if (state === "in-lineup")
        return _jsx(Button, { variant: "outline", size: size, disabled: true, children: "In lineup" });
    if (state === "idle" && isNotFree(dj, date))
        return _jsx(Button, { variant: "outline", size: size, disabled: true, children: "Not free" });
    const selected = state === "added";
    return (_jsxs(Button, { variant: "outline", size: size, "aria-pressed": selected, "aria-label": `${selected ? "Remove" : "Add"} ${dj.name}`, onClick: onToggle, className: selected ? "gk:border-brand-line gk:bg-brand-soft gk:text-brand gk:hover:bg-brand-soft" : undefined, children: [selected ? _jsx(Check, { className: "gk:size-3.5", "aria-hidden": "true" }) : null, selected ? "Added" : "Add"] }));
}
/** One DJ as a row, for the sheet inside the event form. */
export function DjCard({ dj, state = "idle", date = "2026-11-20", dateLabel, onToggle, onViewDetails }) {
    const notFree = state === "idle" && isNotFree(dj, date);
    const selected = state !== "idle";
    const genres = dj.genres.join(" · ");
    return (_jsxs(Card, { padding: "row", selected: selected, className: cn("gk:flex gk:items-center gk:gap-3 gk:transition-colors", selected ? "gk:bg-brand-soft" : "gk:hover:border-brand-line", notFree && "gk:opacity-70 gk:hover:border-border"), children: [_jsx(Avatar, { name: dj.name, imageUrl: dj.image_url, size: "lg" }), _jsxs("div", { className: "gk:min-w-0 gk:flex-1", children: [_jsxs("div", { className: "gk:flex gk:flex-wrap gk:items-center gk:gap-2", children: [_jsx(DjName, { dj: dj, onViewDetails: onViewDetails }), _jsx(TierPill, { tier: dj.tier })] }), genres ? _jsx("p", { className: "gk:mt-0.5 gk:truncate gk:text-xs gk:text-muted-foreground", children: genres }) : null, notFree ? (_jsxs("p", { className: "gk:mt-0.5 gk:text-xs gk:font-medium gk:text-amber-700", children: ["Not free on ", dateLabel] })) : (_jsx("p", { className: cn("gk:mt-0.5 gk:truncate gk:text-xs", dj.draw ? "gk:font-medium gk:text-brand" : "gk:text-muted-foreground"), children: drawLabel(dj.draw) })), onViewDetails ? _jsx(LinkButton, { size: "sm", "aria-label": `View details for ${dj.name}`, onClick: onViewDetails, children: "View details" }) : null] }), _jsxs("div", { className: "gk:flex gk:shrink-0 gk:flex-col gk:items-end gk:gap-2", children: [_jsx("span", { className: cn("gk:tabular-nums", dj.published_rate_cents === null ? "gk:text-xs gk:text-muted-foreground" : "gk:text-base gk:font-bold"), children: rateLabel(dj) }), _jsx(DjAddButton, { dj: dj, state: state, date: date, onToggle: onToggle })] })] }));
}
export function DjCardSkeleton() {
    return (_jsxs(Card, { padding: "row", className: "gk:flex gk:items-center gk:gap-3", "aria-hidden": true, children: [_jsx(Skeleton, { className: "gk:size-11 gk:shrink-0 gk:rounded-full" }), _jsxs("span", { className: "gk:flex gk:flex-1 gk:flex-col gk:gap-2", children: [_jsx(Skeleton, { className: "gk:h-3.5 gk:w-2/5" }), _jsx(Skeleton, { className: "gk:h-3 gk:w-3/5" })] }), _jsx(Skeleton, { className: "gk:h-9 gk:w-14 gk:rounded-md" })] }));
}
