import type { CSSProperties, ElementType } from "react";
/** For Gelatin's own pages: follow the site's tokens and fonts wherever they change. */
export declare const GELATIN_SITE_TOKENS: CSSProperties;
export interface EventLineupDj {
    /** Unique within this lineup. */
    id: string;
    name: string;
    /** The DJ's public profile. Null shows the name without a link. */
    href: string | null;
    imageUrl?: string | null;
    /** The line under the name, already formatted: "12:00 AM · Pioneer CDJ-3000s". */
    detail?: string | null;
}
/** A slot someone was offered but hasn't settled. It never names them. */
export interface EventLineupPendingSlot {
    /** The set time, already formatted in the event's time zone. */
    time?: string | null;
}
export interface EventLineupProps {
    djs: readonly EventLineupDj[];
    pendingSlots?: readonly EventLineupPendingSlot[];
    /** The host's link component, such as `next/link`. Defaults to a plain anchor. */
    linkAs?: ElementType;
    /** `_blank` for a profile that lives on another site. */
    linkTarget?: "_blank";
    /** Credit Gelatin under the list. For partner pages; Gelatin's own page leaves it off. */
    poweredByGelatin?: boolean;
    /** For the host page's layout, such as the space above the card. */
    style?: CSSProperties;
}
export declare function EventLineup({ djs, pendingSlots, linkAs: LinkComponent, linkTarget, poweredByGelatin, style }: EventLineupProps): import("react").JSX.Element | null;
