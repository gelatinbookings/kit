import { type LineupApi } from "./api.js";
import type { DjProfile } from "./types.js";
export type DjProfileState = 
/** No API was passed, or the route isn't there yet (`404`): the catalog's facts are all there is. */
{
    status: "catalog-only";
    profile: null;
} | {
    status: "loading";
    profile: null;
} | {
    status: "ready";
    profile: DjProfile;
} | {
    status: "error";
    profile: null;
};
/** Reads the rest of one DJ's profile for the details sheet. */
export declare function useDjProfile(api: Pick<LineupApi, "getDjProfile"> | undefined, djId: string | null): {
    retry: () => void;
    status: "catalog-only";
    profile: null;
} | {
    retry: () => void;
    status: "loading";
    profile: null;
} | {
    retry: () => void;
    status: "ready";
    profile: DjProfile;
} | {
    retry: () => void;
    status: "error";
    profile: null;
};
