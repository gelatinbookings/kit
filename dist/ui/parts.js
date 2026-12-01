"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ExternalLink, Star } from "lucide-react";
import { useId } from "react";
import { tierLabel } from "../format.js";
import { statusUi } from "../status.js";
import { Chip, Pill, Text, cn, focusRing } from "./primitives.js";
const CARD_PADDING = { none: "", row: "gk:px-4 gk:py-3.5", card: "gk:p-5" };
/** A bordered surface. Every card, row and panel in the kit is one of these. */
export function Card({ nested = false, selected = false, dashed = false, padding = "card", className, children }) {
    return (_jsx("div", { className: cn("gk:border gk:bg-card", nested ? "gk:rounded-xl" : "gk:rounded-2xl", dashed && "gk:border-dashed", selected ? "gk:border-brand-line" : "gk:border-border", CARD_PADDING[padding], className), children: children }));
}
/** A 1px rule between groups inside a card or summary. */
export function Divider({ className }) {
    return _jsx("div", { className: cn("gk:h-px gk:bg-border", className), "aria-hidden": "true" });
}
/** A small bordered tag: a genre on a card or in details. Neutral, never a status. */
export function Tag({ children, className }) {
    return _jsx("span", { className: cn("gk:inline-flex gk:items-center gk:rounded-full gk:border gk:border-border gk:px-2.5 gk:py-0.5 gk:text-xs gk:text-muted-foreground", className), children: children });
}
/** The pill for a booking status, with the label and tone from STATUS_UI. A Make a Deal request has no card, so its waiting label says so. */
export function StatusPill({ status, deal, className }) {
    const ui = statusUi(status, deal);
    return _jsx(Pill, { tone: ui.tone, className: className, children: ui.label });
}
/** Two or three choices of which one is on, in a 36px bar. The chosen one lifts onto a card surface. */
export function Segmented({ value, options, onChange, "aria-label": ariaLabel, className }) {
    return (_jsx("div", { role: "radiogroup", "aria-label": ariaLabel, className: cn("gk:inline-flex gk:h-9 gk:items-stretch gk:rounded-md gk:border gk:border-input gk:bg-muted gk:p-0.5", className), children: options.map((option) => {
            const on = option.value === value;
            return (_jsx("button", { type: "button", role: "radio", "aria-checked": on, onClick: () => onChange(option.value), className: cn("gk:cursor-pointer gk:rounded-[5px] gk:border-0 gk:px-3 gk:text-xs gk:font-medium gk:transition-colors", focusRing, on ? "gk:bg-card gk:text-foreground gk:shadow-sm" : "gk:bg-transparent gk:text-muted-foreground gk:hover:text-foreground"), children: option.label }, option.value));
        }) }));
}
/**
 * A label over a row of chips, in place of a text field. One choice by default,
 * and picking the chosen chip again clears it, so the field stays optional.
 */
export function ChoiceField(props) {
    const labelId = useId();
    const isOn = (value) => (props.multiple ? props.value.includes(value) : props.value === value);
    const toggle = (value) => {
        if (props.multiple)
            props.onChange(props.value.includes(value) ? props.value.filter((other) => other !== value) : [...props.value, value]);
        else
            props.onChange(props.value === value ? null : value);
    };
    return (_jsxs("div", { role: "group", "aria-labelledby": labelId, className: cn("gk:flex gk:flex-col gk:gap-1.5", props.className), children: [_jsx("span", { id: labelId, className: "gk:text-sm gk:font-medium", children: props.label }), _jsx("div", { className: "gk:flex gk:flex-wrap gk:gap-2", children: props.options.map((option) => (_jsx(Chip, { selected: isOn(option.value), onClick: () => toggle(option.value), children: option.label }, option.value))) })] }));
}
/** Five stars, filled to the nearest whole. Screen readers get the number. Never interactive. */
export function StarRating({ value, className }) {
    const filled = Math.min(5, Math.max(0, Math.round(value)));
    return (_jsx("span", { role: "img", "aria-label": `${value} out of 5 stars`, className: cn("gk:inline-flex gk:items-center gk:gap-0.5 gk:text-brand", className), children: [1, 2, 3, 4, 5].map((star) => (_jsx(Star, { className: cn("gk:size-3.5", star <= filled ? "gk:fill-current" : "gk:text-border"), "aria-hidden": "true" }, star))) }));
}
/** One group on the DJ details sheet: an eyebrow, an optional fact beside it, then the content. */
export function DetailSection({ title, hint, children }) {
    return (_jsxs("section", { className: "gk:flex gk:flex-col gk:gap-2", children: [_jsxs("div", { className: "gk:flex gk:flex-wrap gk:items-baseline gk:justify-between gk:gap-x-3 gk:gap-y-0.5", children: [_jsx(Text, { variant: "eyebrow", as: "h4", children: title }), hint ? _jsx(Text, { variant: "helper", as: "span", children: hint }) : null] }), children] }));
}
/** A nested row that may be a link out: a set, an event. */
export function LinkRow({ href, "aria-label": ariaLabel, className, children }) {
    const base = cn("gk:flex gk:items-center gk:gap-3 gk:rounded-xl gk:border gk:border-border gk:bg-card gk:px-3.5 gk:py-3 gk:text-foreground", className);
    if (!href)
        return _jsx("div", { className: base, children: children });
    return (_jsxs("a", { href: href, target: "_blank", rel: "noopener noreferrer", "aria-label": ariaLabel, className: cn(base, "gk:no-underline gk:transition-colors gk:hover:border-brand-line", focusRing), children: [children, _jsx(ExternalLink, { className: "gk:size-3.5 gk:shrink-0 gk:text-muted-foreground", "aria-hidden": "true" })] }));
}
/** A rounded link out with a quiet detail beside its label: a DJ's profile on another platform and their handle there. */
export function LinkChip({ href, label, detail, className }) {
    return (_jsxs("a", { href: href, target: "_blank", rel: "noopener noreferrer", className: cn("gk:inline-flex gk:min-h-9 gk:items-center gk:gap-1.5 gk:rounded-full gk:border gk:border-border gk:bg-card gk:px-3 gk:text-xs gk:font-medium gk:text-foreground gk:no-underline gk:transition-colors gk:hover:border-brand-line", focusRing, className), children: [label, detail ? _jsx("span", { className: "gk:font-normal gk:text-muted-foreground", children: detail }) : null, _jsx(ExternalLink, { className: "gk:size-3 gk:text-muted-foreground", "aria-hidden": "true" })] }));
}
/** The pill for a DJ's tier, as Gelatin issued it. Always neutral. */
export function TierPill({ tier, className }) {
    return _jsx(Pill, { className: className, children: tierLabel(tier) });
}
/** A labelled figure: draw, rate, anything a decision rests on. */
export function StatBlock({ label, value, hint, tone = "neutral", size = "default", className }) {
    return (_jsxs("div", { className: cn("gk:rounded-xl gk:px-3.5 gk:py-3", tone === "brand" && "gk:bg-brand-soft", tone === "neutral" && "gk:border gk:border-border", tone === "dashed" && "gk:border gk:border-dashed gk:border-border", className), children: [_jsx(Text, { variant: "eyebrow", className: tone === "brand" ? "gk:text-brand" : undefined, children: label }), _jsx(Text, { variant: size === "text" ? "cardTitle" : "bigNumber", as: "p", className: cn("gk:mt-1", size === "default" && "gk:text-xl", size === "text" && "gk:text-sm gk:font-medium"), children: value }), hint ? _jsx(Text, { variant: "helper", className: "gk:mt-1", children: hint }) : null] }));
}
/** One line of an order summary: label left, tabular figure right. */
export function LineItem({ label, value, total = false }) {
    return (_jsxs("div", { className: cn("gk:flex gk:justify-between gk:gap-4 gk:text-sm", total && "gk:font-bold"), children: [_jsx("span", { className: total ? undefined : "gk:text-muted-foreground", children: label }), _jsx("span", { className: "gk:tabular-nums", children: value })] }));
}
/** A gray block that holds a layout's shape while data loads. Pulses. */
export function Skeleton({ className }) {
    return _jsx("span", { "aria-hidden": "true", className: cn("gk:block gk:animate-pulse gk:rounded gk:bg-muted", className) });
}
/** The one line that credits Gelatin wherever the catalog appears. */
export function Attribution({ className, align = "left" }) {
    return _jsx(Text, { variant: "helper", className: cn(align === "center" && "gk:text-center", className), children: "DJs, availability and rates from Gelatin" });
}
/** A toast, for an app that has none. Fixed at the top right. */
export function Toast({ title, description, className }) {
    return (_jsxs("div", { role: "status", className: cn("gk:fixed gk:right-4 gk:top-4 gk:z-[60] gk:w-80 gk:max-w-[calc(100%-2rem)] gk:rounded-lg gk:border gk:border-border gk:bg-card gk:px-4 gk:py-3 gk:shadow-lg", className), children: [_jsx(Text, { variant: "label", as: "p", children: title }), description ? _jsx(Text, { variant: "helper", className: "gk:mt-0.5", children: description }) : null] }));
}
