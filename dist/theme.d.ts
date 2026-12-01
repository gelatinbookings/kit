/**
 * Your brand, in the same nine settings as your booking page (the developer
 * dashboard's Your brand section and the branding API use these names), so one
 * set of values gives the kit and the booking page one look. Leave any out to
 * keep Gelatin's default for it.
 */
export type KitThemeSettings = {
    /** Buttons, links and selection. Six-digit hex, such as `#0a7c66`. */
    accent_color?: string | null;
    /** Text on accent buttons. Picked for contrast when left out. */
    on_accent_color?: string | null;
    /** Behind everything. */
    background_color?: string | null;
    /** Cards, sheets and dialogs. */
    surface_color?: string | null;
    text_color?: string | null;
    muted_text_color?: string | null;
    border_color?: string | null;
    /** Corner radius of cards and buttons, 0 to 24 px. */
    radius_px?: number | null;
    /** A font family your page already loads, such as `Space Grotesk`. */
    font_family?: string | null;
};
/** Gelatin's booking-page defaults, which the stylesheet falls back to. */
export declare const KIT_THEME_DEFAULTS: {
    readonly accent: "#001efe";
    readonly onAccent: "#ffffff";
    readonly background: "#f4f1f2";
    readonly surface: "#f8f8f8";
    readonly text: "#030303";
    readonly mutedText: "#4d4d4d";
    readonly border: "#e4e4e4";
    readonly radiusPx: 12;
};
/** WCAG contrast ratio between two six-digit hex colours. */
export declare function contrastRatio(a: string, b: string): number;
/**
 * The `--gk-*` CSS variables for your brand settings, for a `style` prop or your
 * own stylesheet. Values that aren't safe (not six-digit hex, a radius outside
 * 0–24, a font name with anything but letters, digits and spaces) are left out,
 * never written into a style.
 */
export declare function kitThemeStyle(theme: KitThemeSettings): Record<string, string>;
