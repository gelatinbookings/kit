"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { isNotFree, rateLabel } from "../format.js";
import { Card, Skeleton, StatBlock, Tag, TierPill } from "../ui/parts.js";
import { Avatar, LinkButton, cn } from "../ui/primitives.js";
import { DjName } from "./dj-card.js";
/** Draw as a range with its window, never one number: a point estimate reads as a guarantee. */
export function DrawBlock({ draw, size = "default" }) {
    if (!draw) {
        return _jsx(StatBlock, { tone: "dashed", size: "text", label: "Draw", value: "Not yet established", hint: "Appears after their first venue-confirmed night." });
    }
    return (_jsx(StatBlock, { tone: "brand", size: size, label: "Venue-confirmed draw", value: `${draw.min}–${draw.max}`, hint: [draw.avg === null ? null : `avg ${draw.avg}`, draw.window].filter(Boolean).join(" · ") }));
}
/** One DJ as a card, for the marketplace grid. */
export function TalentCard({ dj, date, dateLabel, selected = false, onViewDetails, action }) {
    const notFree = isNotFree(dj, date);
    return (_jsxs(Card, { selected: selected, className: cn("gk:flex gk:flex-col gk:gap-3 gk:transition-colors", !selected && "gk:hover:border-brand-line"), children: [_jsxs("div", { className: "gk:flex gk:items-start gk:gap-3", children: [_jsx(Avatar, { name: dj.name, imageUrl: dj.image_url, size: "lg" }), _jsxs("div", { className: "gk:min-w-0 gk:flex-1", children: [_jsx(DjName, { dj: dj, onViewDetails: onViewDetails, className: "gk:block gk:max-w-full" }), _jsx("p", { className: "gk:mt-0.5 gk:truncate gk:text-xs gk:text-muted-foreground", children: dj.city })] }), _jsx(TierPill, { tier: dj.tier, className: "gk:shrink-0" })] }), dj.genres.length > 0 ? (_jsx("ul", { className: "gk:m-0 gk:flex gk:list-none gk:flex-wrap gk:gap-1.5 gk:p-0", children: dj.genres.map((genre) => (_jsx("li", { children: _jsx(Tag, { children: genre }) }, genre))) })) : null, _jsx(DrawBlock, { draw: dj.draw }), _jsxs("div", { className: "gk:mt-auto gk:flex gk:items-center gk:justify-between gk:gap-3 gk:pt-1", children: [_jsxs("div", { className: "gk:min-w-0", children: [_jsx("p", { className: cn("gk:tabular-nums", dj.published_rate_cents === null ? "gk:text-xs gk:text-muted-foreground" : "gk:text-base gk:font-bold"), children: rateLabel(dj) }), notFree ? _jsxs("p", { className: "gk:text-xs gk:font-medium gk:text-amber-700", children: ["Not free on ", dateLabel] }) : null] }), _jsxs("div", { className: "gk:flex gk:shrink-0 gk:items-center gk:gap-3", children: [onViewDetails ? _jsx(LinkButton, { size: "sm", "aria-label": `View details for ${dj.name}`, onClick: onViewDetails, children: "View details" }) : null, action] })] })] }));
}
export function TalentCardSkeleton() {
    return (_jsxs(Card, { className: "gk:flex gk:flex-col gk:gap-3", "aria-hidden": true, children: [_jsxs("div", { className: "gk:flex gk:items-center gk:gap-3", children: [_jsx(Skeleton, { className: "gk:size-11 gk:shrink-0 gk:rounded-full" }), _jsxs("span", { className: "gk:flex gk:flex-1 gk:flex-col gk:gap-2", children: [_jsx(Skeleton, { className: "gk:h-3.5 gk:w-1/2" }), _jsx(Skeleton, { className: "gk:h-3 gk:w-1/3" })] })] }), _jsx(Skeleton, { className: "gk:h-20 gk:rounded-xl" }), _jsx(Skeleton, { className: "gk:h-9 gk:w-2/5 gk:self-end gk:rounded-md" })] }));
}
