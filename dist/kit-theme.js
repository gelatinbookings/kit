"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState } from "react";
import { kitThemeStyle } from "./theme.js";
/** The element the kit's dialogs and sheets open in: the nearest `KitTheme`, or `<body>`. */
const PortalRoot = createContext(null);
/** Where the kit's dialogs and sheets open, so they wear the same brand as the page around them. */
export function useKitPortalRoot() {
    return useContext(PortalRoot) ?? undefined;
}
/**
 * Puts the kit's components in your brand. Wrap the part of the page that shows
 * them; their dialogs and sheets open inside it too, so they match. Without it
 * the kit wears Gelatin's defaults, or whatever `--gk-*` variables your own
 * stylesheet sets.
 */
export function KitTheme({ theme, className, children }) {
    const [root, setRoot] = useState(null);
    const vars = kitThemeStyle(theme);
    const style = { ...vars, ...(vars["--gk-font"] ? { fontFamily: "var(--gk-font)" } : {}) };
    return (_jsx("div", { ref: setRoot, className: className, style: style, children: _jsx(PortalRoot.Provider, { value: root, children: children }) }));
}
