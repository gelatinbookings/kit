import { type ReactNode } from "react";
import { type KitThemeSettings } from "./theme.js";
/** Where the kit's dialogs and sheets open, so they wear the same brand as the page around them. */
export declare function useKitPortalRoot(): HTMLElement | undefined;
/**
 * Puts the kit's components in your brand. Wrap the part of the page that shows
 * them; their dialogs and sheets open inside it too, so they match. Without it
 * the kit wears Gelatin's defaults, or whatever `--gk-*` variables your own
 * stylesheet sets.
 */
export declare function KitTheme({ theme, className, children }: {
    theme: KitThemeSettings;
    className?: string;
    children: ReactNode;
}): import("react").JSX.Element;
