"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Check, ExternalLink, Loader2 } from "lucide-react";
import { initials, safeHttps } from "../format.js";
/**
 * The kit's own small controls: button, input, chip, avatar and type roles,
 * styled only by the `--gk-*` theme, so they wear your brand without your
 * component library.
 */
export function cn(...classes) {
    return classes.filter(Boolean).join(" ");
}
export const focusRing = "gk:focus-visible:outline-none gk:focus-visible:ring-2 gk:focus-visible:ring-ring gk:focus-visible:ring-offset-2 gk:focus-visible:ring-offset-background";
const VARIANTS = {
    primary: "gk:border-0 gk:bg-brand gk:text-white gk:hover:bg-brand-strong",
    secondary: "gk:border-0 gk:bg-secondary gk:text-secondary-foreground gk:hover:bg-accent",
    outline: "gk:border gk:border-input gk:bg-background gk:text-foreground gk:hover:bg-accent",
    ghost: "gk:border-0 gk:bg-transparent gk:text-muted-foreground gk:hover:bg-accent gk:hover:text-foreground",
    destructive: "gk:border-0 gk:bg-destructive gk:text-white gk:hover:opacity-90",
    "danger-outline": "gk:border gk:border-red-200 gk:text-red-700 gk:hover:bg-red-100",
};
const SIZES = {
    default: "gk:h-10 gk:px-4",
    sm: "gk:h-9 gk:px-3",
    lg: "gk:h-11 gk:px-4",
    icon: "gk:size-10",
};
/** The kit's button: your corner radius, 14px medium text, 16px side padding. */
export function Button({ variant = "primary", size = "default", loading = false, className, children, disabled, type = "button", ...props }) {
    return (_jsxs("button", { type: type, disabled: disabled || loading, className: cn("gk:inline-flex gk:shrink-0 gk:cursor-pointer gk:items-center gk:justify-center gk:gap-2 gk:rounded-md gk:text-sm gk:font-medium gk:transition-colors gk:disabled:cursor-not-allowed gk:disabled:opacity-50", focusRing, VARIANTS[variant], SIZES[size], className), ...props, children: [loading ? _jsx(Loader2, { className: "gk:size-4 gk:animate-spin", "aria-hidden": "true" }) : null, children] }));
}
function linkClass(tone, size) {
    return cn("gk:inline-flex gk:cursor-pointer gk:items-center gk:gap-1.5 gk:font-medium gk:no-underline gk:transition-colors", focusRing, size === "sm" ? "gk:min-h-6 gk:text-xs" : "gk:min-h-10 gk:text-sm", tone === "brand" ? "gk:text-brand gk:hover:text-brand" : "gk:text-muted-foreground gk:hover:text-foreground");
}
/** A button that reads as a link, with no box. For a quiet action beside a main one. */
export function LinkButton({ tone = "brand", size = "default", className, type = "button", children, ...props }) {
    return (_jsx("button", { type: type, className: cn(linkClass(tone, size), "gk:border-0 gk:bg-transparent gk:p-0 gk:disabled:cursor-not-allowed gk:disabled:opacity-50", className), ...props, children: children }));
}
/** The same quiet action when it goes somewhere: opens in a new tab, with the external-link icon. */
export function TextLink({ href, tone = "brand", size = "default", className, children }) {
    return (_jsxs("a", { href: href, target: "_blank", rel: "noopener noreferrer", className: cn(linkClass(tone, size), className), children: [children, _jsx(ExternalLink, { className: "gk:size-3.5", "aria-hidden": "true" })] }));
}
export function Input({ className, invalid, ...props }) {
    return (_jsx("input", { "aria-invalid": invalid || undefined, className: cn("gk:h-10 gk:w-full gk:rounded-md gk:border gk:bg-transparent gk:px-3 gk:text-sm gk:text-foreground gk:transition-colors gk:placeholder:text-muted-foreground gk:scheme-light gk:disabled:cursor-not-allowed gk:disabled:opacity-50", focusRing, invalid ? "gk:border-red-500" : "gk:border-input gk:hover:border-brand-line", className), ...props }));
}
export function Label({ required, children, className, ...props }) {
    return (_jsxs("label", { className: cn("gk:text-sm gk:font-medium", className), ...props, children: [children, required ? _jsx("span", { className: "gk:text-brand", children: " *" }) : null] }));
}
export function FieldError({ id, children }) {
    return _jsx("p", { id: id, className: "gk:text-xs gk:text-red-500", children: children });
}
/** A 36px round toggle, with a check when selected. */
export function Chip({ selected, onClick, children }) {
    return (_jsxs("button", { type: "button", "aria-pressed": selected, onClick: onClick, className: cn("gk:inline-flex gk:min-h-9 gk:cursor-pointer gk:items-center gk:gap-1 gk:rounded-full gk:border gk:px-3 gk:text-xs gk:font-medium gk:transition-colors", focusRing, selected
            ? "gk:border-brand-line gk:bg-brand-soft gk:text-brand"
            : "gk:border-border gk:bg-card gk:text-muted-foreground gk:hover:border-brand-line"), children: [selected ? _jsx(Check, { className: "gk:size-3", "aria-hidden": "true" }) : null, children] }));
}
const PILL_TONES = {
    warning: "gk:bg-amber-50 gk:text-amber-700",
    brand: "gk:bg-brand-soft gk:text-brand",
    success: "gk:bg-emerald-100 gk:text-emerald-700",
    neutral: "gk:bg-muted gk:text-muted-foreground",
};
/** A status or tier pill: round, 10px bold uppercase. */
export function Pill({ tone = "neutral", children, className }) {
    return (_jsx("span", { className: cn("gk:inline-flex gk:items-center gk:rounded-full gk:px-2 gk:py-0.5 gk:text-[10px] gk:font-bold gk:uppercase gk:tracking-wide", PILL_TONES[tone], className), children: children }));
}
/** A small uppercase label above a group. The same as `<Text variant="eyebrow">`. */
export function Eyebrow({ children, className }) {
    return _jsx(Text, { variant: "eyebrow", className: className, children: children });
}
const AVATAR_BOX = {
    sm: "gk:size-8 gk:text-[11px]",
    md: "gk:size-10 gk:text-[13px]",
    lg: "gk:size-11 gk:text-[13px]",
    xl: "gk:size-16 gk:text-xl",
};
/** A DJ's photo, or their initials on an accent-tinted tile when there isn't one. Always round. */
export function Avatar({ name, imageUrl, size = "md", muted = false, className }) {
    const src = safeHttps(imageUrl);
    if (src) {
        return (
        // eslint-disable-next-line @next/next/no-img-element -- a catalog photo; the host may swap in next/image
        _jsx("img", { src: src, alt: `${name}'s photo`, loading: "lazy", referrerPolicy: "no-referrer", className: cn("gk:shrink-0 gk:rounded-full gk:object-cover", muted && "gk:grayscale", AVATAR_BOX[size], className) }));
    }
    return (_jsx("span", { role: "img", "aria-label": name, className: cn("gk:flex gk:shrink-0 gk:items-center gk:justify-center gk:rounded-full gk:font-bold", AVATAR_BOX[size], muted ? "gk:bg-muted gk:text-muted-foreground" : "gk:bg-brand-soft gk:text-brand", className), children: initials(name) }));
}
/** The 44px icon tile on a section card or a detail row: accent-tinted with an accent icon, or filled when active. */
export function IconTile({ icon: Icon, active = false, className }) {
    return (_jsx("span", { className: cn("gk:flex gk:size-11 gk:shrink-0 gk:items-center gk:justify-center gk:rounded-xl", active ? "gk:bg-brand gk:text-white" : "gk:bg-brand-soft gk:text-brand", className), children: _jsx(Icon, { className: "gk:size-5", "aria-hidden": "true" }) }));
}
const TEXT_CLASS = {
    pageTitle: "gk:text-3xl gk:font-bold gk:tracking-tight",
    heroTitle: "gk:text-[28px] gk:font-extrabold gk:tracking-tight",
    sectionTitle: "gk:text-xl gk:font-semibold",
    cardTitle: "gk:text-base gk:font-semibold",
    bigNumber: "gk:text-[34px] gk:font-extrabold gk:leading-none gk:tracking-tight gk:tabular-nums",
    body: "gk:text-sm",
    label: "gk:text-sm gk:font-medium",
    helper: "gk:text-xs gk:text-muted-foreground",
    eyebrow: "gk:text-[10.5px] gk:font-bold gk:uppercase gk:tracking-[0.08em] gk:text-muted-foreground",
    pill: "gk:text-[10px] gk:font-bold gk:uppercase gk:tracking-wide",
};
const TEXT_TAG = {
    pageTitle: "h1",
    heroTitle: "h1",
    sectionTitle: "h2",
    cardTitle: "h3",
    bigNumber: "p",
    body: "p",
    label: "span",
    helper: "p",
    eyebrow: "p",
    pill: "span",
};
/** The kit's type scale, in your font; the variant picks size, weight and color. */
export function Text({ variant = "body", as, className, children }) {
    const Tag = (as ?? TEXT_TAG[variant]);
    return _jsx(Tag, { className: cn("gk:m-0", TEXT_CLASS[variant], className), children: children });
}
const NOTICE_TONES = {
    muted: "gk:bg-muted gk:text-muted-foreground",
    warning: "gk:border gk:border-amber-200 gk:bg-amber-50 gk:text-amber-700",
    error: "gk:border gk:border-red-200 gk:bg-red-50 gk:text-red-700",
    success: "gk:bg-emerald-100 gk:text-emerald-700",
};
/** An inline notice: 12px radius, 12px text, colored by tone. */
export function Notice({ tone = "muted", title, children, icon: Icon, action, role }) {
    return (_jsxs("div", { role: role, className: cn("gk:flex gk:flex-wrap gk:items-center gk:gap-3 gk:rounded-xl gk:px-4 gk:py-3 gk:text-xs", NOTICE_TONES[tone]), children: [Icon ? _jsx(Icon, { className: "gk:size-4 gk:shrink-0", "aria-hidden": "true" }) : null, _jsxs("div", { className: "gk:min-w-0 gk:flex-[1_1_220px]", children: [title ? _jsx("p", { className: "gk:text-sm gk:font-semibold", children: title }) : null, children ? _jsx("div", { className: title ? "gk:mt-0.5" : undefined, children: children }) : null] }), action ? _jsx("div", { className: "gk:flex gk:flex-wrap gk:gap-2", children: action }) : null] }));
}
/** A dashed, centered box with an icon, one bold line, a hint and an action. */
export function EmptyState({ icon: Icon, title, hint, children, className }) {
    return (_jsxs("div", { className: cn("gk:flex gk:flex-col gk:items-center gk:gap-1.5 gk:rounded-2xl gk:border gk:border-dashed gk:border-border gk:px-6 gk:py-8 gk:text-center", className), children: [Icon ? _jsx(Icon, { className: "gk:mb-1.5 gk:size-6 gk:text-muted-foreground", "aria-hidden": "true" }) : null, _jsx("p", { className: "gk:text-sm gk:font-semibold", children: title }), hint ? _jsx("p", { className: "gk:max-w-[44ch] gk:text-xs gk:text-muted-foreground", children: hint }) : null, children ? _jsx("div", { className: "gk:mt-3 gk:flex gk:flex-col gk:items-center gk:gap-2", children: children }) : null] }));
}
export function Spinner({ label }) {
    return (_jsxs("span", { role: "status", className: "gk:inline-flex gk:items-center gk:gap-2 gk:text-sm gk:text-muted-foreground", children: [_jsx(Loader2, { className: "gk:size-4 gk:animate-spin", "aria-hidden": "true" }), label] }));
}
