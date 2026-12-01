import type { TalentSearch } from "../use-talent-search.js";
/** One of the four filter controls: an eyebrow label over the current value, 52px tall. */
export declare function FilterButton({ label, value, open, onClick }: {
    label: string;
    value: string;
    open: boolean;
    onClick: () => void;
}): import("react").JSX.Element;
/** A name, over the four filters. The API has no name search, so this narrows what's loaded. Pair with `useTalentSearch`. */
export declare function TalentFilters({ search, dateLabel }: {
    search: TalentSearch;
    dateLabel: string;
}): import("react").JSX.Element;
