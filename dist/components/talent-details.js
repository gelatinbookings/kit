"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { isNotFree, rateLabel, safeHttps } from "../format.js";
import { Sheet } from "../ui/dialog.js";
import { Attribution, StatBlock, Tag, TierPill } from "../ui/parts.js";
import { Avatar, Button, Eyebrow, Notice, Pill, Text, TextLink } from "../ui/primitives.js";
import { useDjProfile } from "../use-dj-profile.js";
import { DjProfileSections, DjProfileSkeleton } from "./dj-profile.js";
import { DrawBlock } from "./talent-card.js";
/**
 * One DJ, enough to decide: the catalog's card, then the rest of their profile
 * when `api` can read it. Until the route exists, or for a DJ with nothing more,
 * the catalog's facts and the link to the full profile stand on their own.
 */
export function TalentProfile({ dj, date, dateLabel, api }) {
    const profile = safeHttps(dj.profile_url);
    const notFree = isNotFree(dj, date);
    const privateRate = dj.published_rate_cents === null;
    const more = useDjProfile(api, dj.id);
    return (_jsxs("div", { className: "gk:flex gk:flex-col gk:gap-5", children: [_jsxs("div", { className: "gk:flex gk:items-center gk:gap-4", children: [_jsx(Avatar, { name: dj.name, imageUrl: dj.image_url, size: "xl" }), _jsxs("div", { className: "gk:min-w-0 gk:flex-1", children: [_jsx(Text, { variant: "sectionTitle", as: "h3", className: "gk:truncate", children: dj.name }), _jsx("p", { className: "gk:mt-0.5 gk:text-sm gk:text-muted-foreground", children: dj.city }), _jsxs("div", { className: "gk:mt-1.5 gk:flex gk:flex-wrap gk:gap-1.5", children: [_jsx(TierPill, { tier: dj.tier }), date ? _jsx(Pill, { tone: notFree ? "warning" : "success", children: notFree ? `Not free on ${dateLabel}` : `Open on ${dateLabel}` }) : null] })] })] }), _jsxs("div", { className: "gk:grid gk:gap-3 gk:sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]", children: [_jsx(DrawBlock, { draw: dj.draw, size: "large" }), _jsx(StatBlock, { label: "Rate", size: privateRate ? "text" : "large", value: rateLabel(dj), hint: privateRate ? "Make an offer." : "Published rate" })] }), dj.genres.length > 0 ? (_jsxs("div", { className: "gk:flex gk:flex-col gk:gap-2", children: [_jsx(Eyebrow, { children: "Plays" }), _jsx("ul", { className: "gk:m-0 gk:flex gk:list-none gk:flex-wrap gk:gap-1.5 gk:p-0", children: dj.genres.map((genre) => (_jsx("li", { children: _jsx(Tag, { className: "gk:px-3 gk:py-1 gk:font-medium gk:text-foreground", children: genre }) }, genre))) })] })) : null, more.status === "loading" ? _jsx(DjProfileSkeleton, {}) : null, more.status === "ready" ? _jsx(DjProfileSections, { profile: more.profile, date: date }) : null, more.status === "error" ? (_jsxs(Notice, { action: _jsx(Button, { variant: "outline", size: "sm", onClick: more.retry, children: "Try again" }), children: ["The rest of ", dj.name, "'s profile didn't load."] })) : null, profile ? _jsx(TextLink, { href: profile, className: "gk:self-start", children: "View full profile" }) : null, _jsx(Attribution, {})] }));
}
/** The details, opened over whatever the organizer was looking at. */
export function TalentProfileSheet({ dj, date, dateLabel, api, onClose, footer }) {
    return (_jsx(Sheet, { open: dj !== null, onOpenChange: (open) => {
            if (!open)
                onClose();
        }, title: "DJ details", footer: footer, children: _jsx("div", { className: "gk:min-h-0 gk:flex-1 gk:overflow-y-auto gk:px-4 gk:py-5 gk:sm:px-5", children: dj ? _jsx(TalentProfile, { dj: dj, date: date, dateLabel: dateLabel, api: api }, dj.id) : null }) }));
}
