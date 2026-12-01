import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/**
 * The lineup on a public event page. Gelatin's event page and its partners'
 * event pages all render this one component, so the lineup reads the same
 * wherever a guest finds the night.
 *
 * It has no stylesheet and no dependencies beyond React, and it uses no hooks,
 * so it renders on the server or client. Its colors are Gelatin's values behind
 * private variable names: a host's own `--color-accent` can't change it.
 */
const INK = "var(--event-lineup-ink, oklch(10% 0 0))";
const PAPER = "var(--event-lineup-paper, oklch(98% 0 0))";
const ASH = "var(--event-lineup-ash, oklch(42% 0 0))";
const MIST = "var(--event-lineup-mist, oklch(92% 0 0))";
const ACCENT = "var(--event-lineup-accent, #001EFE)";
const DISPLAY = "var(--event-lineup-font-display, inherit)";
const micro = {
    fontFamily: "var(--event-lineup-font-body, inherit)",
    fontSize: "0.6875rem",
    fontWeight: 500,
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    color: ASH,
};
const avatar = {
    width: 34,
    height: 34,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    fontFamily: DISPLAY,
    fontWeight: 700,
    fontSize: "0.8125rem",
    flexShrink: 0,
};
const row = { display: "flex", alignItems: "center", gap: 10 };
/** For Gelatin's own pages: follow the site's tokens and fonts wherever they change. */
export const GELATIN_SITE_TOKENS = {
    "--event-lineup-ink": "var(--color-ink)",
    "--event-lineup-paper": "var(--color-paper)",
    "--event-lineup-ash": "var(--color-ash)",
    "--event-lineup-mist": "var(--color-mist)",
    "--event-lineup-accent": "var(--color-accent)",
    "--event-lineup-font-display": "var(--font-display)",
    "--event-lineup-font-body": "var(--font-body)",
};
function DjRow({ dj }) {
    return (_jsxs(_Fragment, { children: [dj.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- remote avatar, and this component runs outside Next too
            _jsx("img", { src: dj.imageUrl, alt: "", width: 34, height: 34, style: { borderRadius: "50%", objectFit: "cover", flexShrink: 0 } })) : (_jsx("span", { "aria-hidden": true, style: { ...avatar, background: INK, color: PAPER }, children: dj.name.trim().charAt(0).toUpperCase() })), _jsxs("span", { style: { minWidth: 0 }, children: [_jsx("span", { "data-event-lineup-name": true, style: { display: "block", fontWeight: 600, fontSize: "0.9375rem" }, children: dj.name }), dj.detail ? _jsx("span", { style: micro, children: dj.detail }) : null] })] }));
}
export function EventLineup({ djs, pendingSlots = [], linkAs: LinkComponent = "a", linkTarget, poweredByGelatin = false, style }) {
    if (djs.length === 0 && pendingSlots.length === 0)
        return null;
    const opensElsewhere = linkTarget === "_blank" ? { target: "_blank", rel: "noopener noreferrer" } : {};
    return (_jsxs("div", { style: {
            border: `1px solid ${MIST}`,
            borderRadius: 14,
            background: PAPER,
            color: INK,
            padding: "16px 24px",
            ...style,
        }, children: [_jsx("p", { style: { ...micro, color: ACCENT, letterSpacing: "0.06em", margin: "0 0 8px" }, children: "Lineup" }), _jsx("style", { children: "[data-event-lineup-link]:hover [data-event-lineup-name],[data-event-lineup-link]:focus-visible [data-event-lineup-name]{text-decoration:underline;text-underline-offset:3px}" }), _jsxs("ol", { style: { listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }, children: [djs.map((dj) => (_jsx("li", { children: dj.href ? (_jsx(LinkComponent, { href: dj.href, ...opensElsewhere, "data-event-lineup-link": true, style: { ...row, textDecoration: "none", color: "inherit" }, children: _jsx(DjRow, { dj: dj }) })) : (_jsx("span", { style: row, children: _jsx(DjRow, { dj: dj }) })) }, dj.id))), pendingSlots.map((slot, index) => (_jsxs("li", { style: row, children: [_jsx("span", { "aria-hidden": true, style: { ...avatar, border: `1.5px dashed ${MIST}`, color: ASH }, children: "?" }), _jsxs("span", { style: { minWidth: 0 }, children: [_jsxs("span", { style: { display: "block", fontWeight: 600, fontSize: "0.9375rem", color: ASH }, children: ["TBD", slot.time ? _jsx("span", { style: { ...micro, fontWeight: 400, marginLeft: 8 }, children: slot.time }) : null] }), _jsx("span", { style: { ...micro, display: "block" }, children: "DJ lineup will show up shortly. Check back later." })] })] }, `tbd-${index}`)))] }), poweredByGelatin ? (_jsxs("p", { style: { display: "flex", alignItems: "center", gap: 7, margin: "12px 0 0", paddingTop: 10, borderTop: `1px solid ${MIST}`, fontSize: "0.6875rem", color: ASH }, children: [_jsx("span", { "aria-hidden": true, style: { width: 6, height: 6, borderRadius: "50%", background: ACCENT, flexShrink: 0 } }), _jsxs("span", { children: ["Powered by ", _jsx("strong", { style: { color: INK }, children: "Gelatin" })] })] })) : null] }));
}
