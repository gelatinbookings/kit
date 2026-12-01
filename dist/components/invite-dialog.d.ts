import type { TalentInviteResult } from "../types.js";
/**
 * Invite a DJ the organizer knows who isn't on Gelatin yet. Your backend
 * emails them a link to join; once they're on, the organizer offers them the
 * night like anyone else. Nothing is booked and nothing is charged here.
 */
export declare function InviteTalentDialog({ open, eventName, defaultName, onOpenChange, onSend }: {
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
}): import("react").JSX.Element;
