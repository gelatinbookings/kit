import type { ReactNode } from "react";
declare const WIDTHS: {
    readonly confirm: "gk:max-w-md";
    readonly form: "gk:max-w-2xl";
};
/** A centred dialog: dimmed backdrop, rounded panel, header with a bottom border. Opens inside the nearest `KitTheme`. */
export declare function Dialog({ open, onOpenChange, title, description, width, children, footer }: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: ReactNode;
    description?: ReactNode;
    width?: keyof typeof WIDTHS;
    children?: ReactNode;
    footer?: ReactNode;
}): import("react").JSX.Element;
/** The right-hand sheet Browse talent opens in, so a half-filled form stays where it is. */
export declare function Sheet({ open, onOpenChange, title, description, children, footer }: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: ReactNode;
    description?: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
}): import("react").JSX.Element;
export {};
