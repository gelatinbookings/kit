import { type ReactNode } from "react";
import type { LineupApi } from "../api.js";
import type { PublicDj } from "../types.js";
import type { TalentSearch } from "../use-talent-search.js";
export declare function CityWaitlist({ city, defaultEmail, onJoin }: {
    city: string;
    defaultEmail?: string;
    onJoin: (email: string) => Promise<void>;
}): import("react").JSX.Element;
/** Every state a catalog read can land in, around whatever renders each DJ. */
export declare function TalentResults({ search, api, layout, defaultEmail, onInvite, renderDj }: {
    search: TalentSearch;
    api: LineupApi;
    layout: "list" | "grid";
    defaultEmail?: string;
    /** A name search that finds no one offers to invite them; gets the name typed. */
    onInvite?: (name: string) => void;
    renderDj: (dj: PublicDj) => ReactNode;
}): import("react").JSX.Element;
