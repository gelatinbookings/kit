import { type ReactNode } from "react";
import type { PartnerBookingStatus, PartnerDeal } from "../types.js";
/**
 * The pieces the feature components are built from, each a named part with
 * one job. Nothing in a feature draws a border, a tag or a line item by hand.
 */
export interface CardProps {
    /** 16px radius, 1px border, card background. `nested` is the 12px-radius row inside a card. */
    nested?: boolean;
    /** Accent border, for the open section or a selected card. */
    selected?: boolean;
    /** Dashed border, for an empty state or a drop zone. */
    dashed?: boolean;
    padding?: "none" | "row" | "card";
    className?: string;
    children: ReactNode;
}
/** A bordered surface. Every card, row and panel in the kit is one of these. */
export declare function Card({ nested, selected, dashed, padding, className, children }: CardProps): import("react").JSX.Element;
/** A 1px rule between groups inside a card or summary. */
export declare function Divider({ className }: {
    className?: string;
}): import("react").JSX.Element;
/** A small bordered tag: a genre on a card or in details. Neutral, never a status. */
export declare function Tag({ children, className }: {
    children: ReactNode;
    className?: string;
}): import("react").JSX.Element;
/** The pill for a booking status, with the label and tone from STATUS_UI. A Make a Deal request has no card, so its waiting label says so. */
export declare function StatusPill({ status, deal, className }: {
    status: PartnerBookingStatus;
    deal?: PartnerDeal;
    className?: string;
}): import("react").JSX.Element;
export interface SegmentedOption<T extends string> {
    value: T;
    label: string;
}
export interface SegmentedProps<T extends string> {
    value: T;
    options: readonly SegmentedOption<T>[];
    onChange: (value: T) => void;
    /** What the choice is, for screen readers: "How you pay KOYO". */
    "aria-label": string;
    className?: string;
}
/** Two or three choices of which one is on, in a 36px bar. The chosen one lifts onto a card surface. */
export declare function Segmented<T extends string>({ value, options, onChange, "aria-label": ariaLabel, className }: SegmentedProps<T>): import("react").JSX.Element;
export type ChoiceFieldProps<T extends string> = {
    label: string;
    options: readonly {
        value: T;
        label: string;
    }[];
    className?: string;
} & ({
    multiple?: false;
    value: T | null;
    onChange: (value: T | null) => void;
} | {
    multiple: true;
    value: readonly T[];
    onChange: (value: T[]) => void;
});
/**
 * A label over a row of chips, in place of a text field. One choice by default,
 * and picking the chosen chip again clears it, so the field stays optional.
 */
export declare function ChoiceField<T extends string>(props: ChoiceFieldProps<T>): import("react").JSX.Element;
export interface StarRatingProps {
    /** 1 to 5. Anything else is held to that range. */
    value: number;
    className?: string;
}
/** Five stars, filled to the nearest whole. Screen readers get the number. Never interactive. */
export declare function StarRating({ value, className }: StarRatingProps): import("react").JSX.Element;
export interface DetailSectionProps {
    title: string;
    /** A short fact beside the title: a range, a count, a rating. */
    hint?: ReactNode;
    children: ReactNode;
}
/** One group on the DJ details sheet: an eyebrow, an optional fact beside it, then the content. */
export declare function DetailSection({ title, hint, children }: DetailSectionProps): import("react").JSX.Element;
export interface LinkRowProps {
    /** Opens in a new tab with the border-hover state. Without it the row is plain and inert. */
    href?: string | null;
    /** What the link does, when the row's text doesn't say. */
    "aria-label"?: string;
    className?: string;
    children: ReactNode;
}
/** A nested row that may be a link out: a set, an event. */
export declare function LinkRow({ href, "aria-label": ariaLabel, className, children }: LinkRowProps): import("react").JSX.Element;
/** A rounded link out with a quiet detail beside its label: a DJ's profile on another platform and their handle there. */
export declare function LinkChip({ href, label, detail, className }: {
    href: string;
    label: ReactNode;
    detail?: ReactNode;
    className?: string;
}): import("react").JSX.Element;
/** The pill for a DJ's tier, as Gelatin issued it. Always neutral. */
export declare function TierPill({ tier, className }: {
    tier: string;
    className?: string;
}): import("react").JSX.Element;
export interface StatBlockProps {
    label: string;
    value: ReactNode;
    hint?: ReactNode;
    /** brand for a fact from Gelatin's data such as draw, neutral for a plain figure, dashed for one not established yet. */
    tone?: "brand" | "neutral" | "dashed";
    /** The big-number role, or the card-title role when the value is words. */
    size?: "large" | "default" | "text";
    className?: string;
}
/** A labelled figure: draw, rate, anything a decision rests on. */
export declare function StatBlock({ label, value, hint, tone, size, className }: StatBlockProps): import("react").JSX.Element;
export interface LineItemProps {
    label: ReactNode;
    value: ReactNode;
    /** The bold total at the bottom of a summary. */
    total?: boolean;
}
/** One line of an order summary: label left, tabular figure right. */
export declare function LineItem({ label, value, total }: LineItemProps): import("react").JSX.Element;
/** A gray block that holds a layout's shape while data loads. Pulses. */
export declare function Skeleton({ className }: {
    className?: string;
}): import("react").JSX.Element;
/** The one line that credits Gelatin wherever the catalog appears. */
export declare function Attribution({ className, align }: {
    className?: string;
    align?: "left" | "center";
}): import("react").JSX.Element;
export interface ToastProps {
    /** Two to four words. */
    title: string;
    /** One sentence. */
    description?: string;
    className?: string;
}
/** A toast, for an app that has none. Fixed at the top right. */
export declare function Toast({ title, description, className }: ToastProps): import("react").JSX.Element;
