import { type LineupApi } from "./index.js";
import type { EventTalentInvite, PublicDj } from "./index.js";
export declare const SAMPLE_DJS: PublicDj[];
export type DjAnswer = "accept" | "new_price" | "pass" | "no_answer";
export interface MockOptions {
    /** Invites the event already has, to show where each stands. Ones sent in the session are added as `invited`. */
    invites?: EventTalentInvite[];
    /** Email addresses of sample DJs, by DJ id: inviting one answers `already_on_gelatin`. */
    onGelatin?: Record<string, string>;
    /** Every catalog read fails, to show the unavailable state. */
    catalogDown?: boolean;
    /** The next send is refused for this DJ, to show the taken notice. */
    takenDjId?: string;
    /** Gelatin has Make a Deal switched on for this partner. Off, the standing read answers 404 as the real API does. */
    makeADeal?: boolean;
    /** The organizer owes a DJ from an earlier Make a Deal night, so they can't add talent. */
    owes?: boolean;
    /** `missing` answers 404, as before the route exists. `down` fails, to show Try again. */
    profileRoute?: "live" | "missing" | "down";
    /** How close the event is, for what a cancellation refunds. */
    cancelWindow?: "over_7_days" | "two_to_7_days" | "under_48_hours";
    /** `off`: one checkout isn't on for this partner. `saved`: the organizer already has a saved card. Either way each DJ's checkout opens in turn. */
    eventCheckout?: "on" | "off" | "saved";
}
export declare function createMockApi(options?: MockOptions): {
    api: LineupApi;
    /** The organizer paid what they owed, so they may add talent again. */
    settled(): void;
    /** Gelatin's Stripe webhook landing a moment after checkout finishes. */
    holdPlaced(requestId: string): void;
    /** The webhook for the one checkout: one hold per DJ, a moment later. */
    eventHoldsPlaced(): void;
    answer(requestId: string, answer: DjAnswer): void;
    /** A portal review, then the DJ answering. */
    reviewed(requestId: string): void;
    cancelLive(): void;
};
export type MockApi = ReturnType<typeof createMockApi>;
export { MockCheckoutFrame } from "./mock-checkout.js";
