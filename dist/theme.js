/** Gelatin's booking-page defaults, which the stylesheet falls back to. */
export const KIT_THEME_DEFAULTS = {
    accent: "#001efe",
    onAccent: "#ffffff",
    background: "#f4f1f2",
    surface: "#f8f8f8",
    text: "#030303",
    mutedText: "#4d4d4d",
    border: "#e4e4e4",
    radiusPx: 12,
};
const HEX = /^#[0-9a-f]{6}$/;
const FONT = /^[A-Za-z0-9 ]{1,60}$/;
const READABLE = 4.5;
function hex(value) {
    const v = value?.trim().toLowerCase();
    return v && HEX.test(v) ? v : null;
}
function luminance(color) {
    const channel = (i) => {
        const c = parseInt(color.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}
/** WCAG contrast ratio between two six-digit hex colours. */
export function contrastRatio(a, b) {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
}
/**
 * The `--gk-*` CSS variables for your brand settings, for a `style` prop or your
 * own stylesheet. Values that aren't safe (not six-digit hex, a radius outside
 * 0–24, a font name with anything but letters, digits and spaces) are left out,
 * never written into a style.
 */
export function kitThemeStyle(theme) {
    const vars = {};
    const accent = hex(theme.accent_color);
    const surface = hex(theme.surface_color);
    const text = hex(theme.text_color);
    if (accent) {
        vars["--gk-accent"] = accent;
        // The accent as link text only where it reads on the cards; otherwise the text colour.
        vars["--gk-accent-text"] = contrastRatio(accent, surface ?? KIT_THEME_DEFAULTS.surface) >= READABLE ? accent : text ?? KIT_THEME_DEFAULTS.text;
    }
    const onAccent = hex(theme.on_accent_color)
        ?? (accent ? (contrastRatio("#ffffff", accent) >= contrastRatio(KIT_THEME_DEFAULTS.text, accent) ? "#ffffff" : KIT_THEME_DEFAULTS.text) : null);
    if (onAccent)
        vars["--gk-on-accent"] = onAccent;
    const background = hex(theme.background_color);
    if (background)
        vars["--gk-background"] = background;
    if (surface)
        vars["--gk-surface"] = surface;
    if (text)
        vars["--gk-text"] = text;
    const muted = hex(theme.muted_text_color);
    if (muted)
        vars["--gk-muted-text"] = muted;
    const border = hex(theme.border_color);
    if (border)
        vars["--gk-border"] = border;
    const radius = theme.radius_px;
    if (typeof radius === "number" && Number.isInteger(radius) && radius >= 0 && radius <= 24)
        vars["--gk-radius"] = `${radius}px`;
    const font = theme.font_family?.trim();
    if (font && FONT.test(font))
        vars["--gk-font"] = `"${font}", system-ui, sans-serif`;
    // The cards decide (the page behind them when no card colour is set), so the
    // browser draws date and time inputs and scrollbars for a light or dark theme.
    const ground = surface ?? background;
    if (ground)
        vars["--gk-color-scheme"] = luminance(ground) < 0.18 ? "dark" : "light";
    return vars;
}
