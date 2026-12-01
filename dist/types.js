/**
 * The Partner API shapes this UI reads, as they go over the wire. These mirror
 * `@gelatinbookings/partner-sdk/types`; use that package on your backend.
 */
export const BUDGET_BANDS = [
    { key: "under_300", label: "Under $300" },
    { key: "300_to_600", label: "$300–600" },
    { key: "600_to_1000", label: "$600–1,000" },
    { key: "1000_plus", label: "$1,000+" },
];
