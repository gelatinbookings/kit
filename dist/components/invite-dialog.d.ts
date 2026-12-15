import type { PublicDj, TalentInviteResult } from "../types.js";
/**
 * Invite a DJ the organizer knows who isn't on Gelatin yet. Gelatin emails
 * them the invitation; once they can be booked, the organizer offers them the
 * night like anyone else. Nothing is booked and nothing is charged here. A DJ
 * who can already be booked isn't emailed: the dialog says so and `onOffer`
 * puts them on the lineup.
 */
export declare function InviteTalentDialog({ open, eventName, defaultName, onOpenChange, onSend, onOffer }: {
    open: boolean;
    /** Names the night in the copy: "offer them Warehouse Friday". */
    eventName: string;
    /** Prefill from a name search that found no one. */
    defaultName?: string;
    onOpenChange: (open: boolean) => void;
    onSend: (input: {
        name: string;
        email: string;
        note?: string;
    }) => Promise<TalentInviteResult>;
    /** Puts a DJ who is already on Gelatin on the lineup. Leave out and the dialog only says they're there. */
    onOffer?: (dj: PublicDj) => void;
}): import("react").JSX.Element;
