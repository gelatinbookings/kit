import type { ButtonHTMLAttributes, ComponentProps, InputHTMLAttributes, ReactNode } from "react";
import { type LucideIcon } from "lucide-react";
/**
 * The kit's own small controls: button, input, chip, avatar and type roles,
 * styled only by the `--gk-*` theme, so they wear your brand without your
 * component library.
 */
export declare function cn(...classes: Array<string | false | null | undefined>): string;
export declare const focusRing = "gk:focus-visible:outline-none gk:focus-visible:ring-2 gk:focus-visible:ring-ring gk:focus-visible:ring-offset-2 gk:focus-visible:ring-offset-background";
export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive" | "danger-outline";
export type ButtonSize = "default" | "sm" | "lg" | "icon";
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    /** primary for the one main action, outline for Cancel and Back, ghost for icon-only row actions, destructive for a change that can't be undone. */
    variant?: ButtonVariant;
    /** 40px by default, 44px for checkout, 36px in a row, or a 40px square for an icon. */
    size?: ButtonSize;
    /** Shows a spinner in place of the icon and keeps the label. */
    loading?: boolean;
}
/** The kit's button: your corner radius, 14px medium text, 16px side padding. */
export declare function Button({ variant, size, loading, className, children, disabled, type, ...props }: ButtonProps): import("react").JSX.Element;
export interface LinkButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    /** brand for a row's quiet action in your accent, muted for a secondary one. */
    tone?: "brand" | "muted";
    /** default is 14px with a 40px hit target; sm is 12px with 24px, for inside a card. */
    size?: "default" | "sm";
}
/** A button that reads as a link, with no box. For a quiet action beside a main one. */
export declare function LinkButton({ tone, size, className, type, children, ...props }: LinkButtonProps): import("react").JSX.Element;
/** The same quiet action when it goes somewhere: opens in a new tab, with the external-link icon. */
export declare function TextLink({ href, tone, size, className, children }: {
    href: string;
    tone?: "brand" | "muted";
    size?: "default" | "sm";
    className?: string;
    children: ReactNode;
}): import("react").JSX.Element;
export declare function Input({ className, invalid, ...props }: InputHTMLAttributes<HTMLInputElement> & {
    invalid?: boolean;
}): import("react").JSX.Element;
export declare function Label({ required, children, className, ...props }: ComponentProps<"label"> & {
    required?: boolean;
}): import("react").JSX.Element;
export declare function FieldError({ id, children }: {
    id?: string;
    children: ReactNode;
}): import("react").JSX.Element;
/** A 36px round toggle, with a check when selected. */
export declare function Chip({ selected, onClick, children }: {
    selected: boolean;
    onClick: () => void;
    children: ReactNode;
}): import("react").JSX.Element;
export type PillTone = "warning" | "brand" | "success" | "neutral";
export interface PillProps {
    /** warning, brand, success or neutral; see STATUS_COLORS. */
    tone?: PillTone;
    children: ReactNode;
    className?: string;
}
/** A status or tier pill: round, 10px bold uppercase. */
export declare function Pill({ tone, children, className }: PillProps): import("react").JSX.Element;
/** A small uppercase label above a group. The same as `<Text variant="eyebrow">`. */
export declare function Eyebrow({ children, className }: {
    children: ReactNode;
    className?: string;
}): import("react").JSX.Element;
export type AvatarSize = "sm" | "md" | "lg" | "xl";
export interface AvatarProps {
    /** The DJ's name, for the initials and the image's description. */
    name: string;
    /** The DJ's photo from the catalog. Only an https URL is used; anything else shows initials. */
    imageUrl?: string | null;
    /** 32, 40, 44 or 64px. */
    size?: AvatarSize;
    /** Muted instead of the accent, for a DJ who passed or whose request ended. */
    muted?: boolean;
    className?: string;
}
/** A DJ's photo, or their initials on an accent-tinted tile when there isn't one. Always round. */
export declare function Avatar({ name, imageUrl, size, muted, className }: AvatarProps): import("react").JSX.Element;
export interface IconTileProps {
    icon: LucideIcon;
    /** Accent fill with the text-on-accent colour, for the open section. */
    active?: boolean;
    className?: string;
}
/** The 44px icon tile on a section card or a detail row: accent-tinted with an accent icon, or filled when active. */
export declare function IconTile({ icon: Icon, active, className }: IconTileProps): import("react").JSX.Element;
export type TextVariant = "pageTitle" | "heroTitle" | "sectionTitle" | "cardTitle" | "bigNumber" | "body" | "label" | "helper" | "eyebrow" | "pill";
export interface TextProps {
    /** One of the kit's type roles. Each has its size, weight and color. */
    variant?: TextVariant;
    /** The element to render; each variant has a sensible default. */
    as?: keyof React.JSX.IntrinsicElements;
    className?: string;
    children: ReactNode;
}
/** The kit's type scale, in your font; the variant picks size, weight and color. */
export declare function Text({ variant, as, className, children }: TextProps): import("react").JSX.Element;
export type NoticeTone = "muted" | "warning" | "error" | "success";
export interface NoticeProps {
    /** muted for an explanation, warning, error or success for a state. */
    tone?: NoticeTone;
    title?: ReactNode;
    children?: ReactNode;
    /** A 16px Lucide icon at the left. */
    icon?: LucideIcon;
    /** Buttons at the right; they wrap under the text on a phone. */
    action?: ReactNode;
    /** alert for something that just went wrong, status for progress. */
    role?: "alert" | "status";
}
/** An inline notice: 12px radius, 12px text, colored by tone. */
export declare function Notice({ tone, title, children, icon: Icon, action, role }: NoticeProps): import("react").JSX.Element;
export interface EmptyStateProps {
    /** A 24px Lucide icon. */
    icon?: LucideIcon;
    title: ReactNode;
    hint?: ReactNode;
    /** The action, usually one button. */
    children?: ReactNode;
    className?: string;
}
/** A dashed, centered box with an icon, one bold line, a hint and an action. */
export declare function EmptyState({ icon: Icon, title, hint, children, className }: EmptyStateProps): import("react").JSX.Element;
export declare function Spinner({ label }: {
    label: string;
}): import("react").JSX.Element;
