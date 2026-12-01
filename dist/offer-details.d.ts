import type { OfferCrowd, OfferDetails, OfferGear, OfferGearItem, OfferNeed, OfferRoom, OfferSlot } from "./types.js";
/** One piece the organizer can pick: the chip's label, and how it reads to the DJ. */
export interface OfferDetailOption<T extends string> {
    value: T;
    label: string;
    sentence: string;
}
export declare const EMPTY_OFFER_DETAILS: OfferDetails;
export declare const OFFER_SLOTS: readonly OfferDetailOption<OfferSlot>[];
export declare const OFFER_ROOMS: readonly OfferDetailOption<OfferRoom>[];
export declare const OFFER_CROWDS: readonly OfferDetailOption<OfferCrowd>[];
export declare const OFFER_GEAR: readonly OfferDetailOption<OfferGear>[];
/** The same list answers both "what's in the booth" and "what the DJ brings". */
export declare const OFFER_GEAR_ITEMS: readonly OfferDetailOption<OfferGearItem>[];
export declare const OFFER_NEEDS: readonly OfferDetailOption<OfferNeed>[];
/**
 * The Partner API takes one `note` string of up to 600 characters, so the
 * picked pieces go over the wire as one sentence each. Nothing picked sends no note.
 */
export declare function composeOfferNote(details: OfferDetails): string | undefined;
/** What describes the night rather than the DJ. A DJ added later starts with these already picked. */
export declare function nightDetails({ room, crowd, gear, booth, brings }: OfferDetails): Pick<OfferDetails, "room" | "crowd" | "gear" | "booth" | "brings">;
