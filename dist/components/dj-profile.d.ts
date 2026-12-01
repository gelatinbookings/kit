import type { DjCalendarDay, DjPastEvent, DjProfile, DjSet, DjSocialLink, DjUpcomingEvent } from "../types.js";
/**
 * Which nights are open. "Not free" never says why, and a night the API said
 * nothing about stays blank rather than reading as open. Display only.
 */
export declare function AvailabilityCalendar({ days, selectedDate }: {
    days: readonly DjCalendarDay[];
    /** `YYYY-MM-DD`: the night the organizer is booking, outlined when it's in range. */
    selectedDate?: string;
}): import("react").JSX.Element | null;
/** The sets to listen to. Each opens where it lives; nothing plays on the page. */
export declare function SetList({ sets }: {
    sets: readonly DjSet[];
}): import("react").JSX.Element | null;
/** What people who saw the DJ play said. With no reviews the section isn't there, so it can't read as a zero. */
export declare function PatronReviews({ reviews }: {
    reviews: DjProfile["patron_reviews"];
}): import("react").JSX.Element | null;
export declare function UpcomingEvents({ events }: {
    events: readonly DjUpcomingEvent[];
}): import("react").JSX.Element | null;
export declare function PastEvents({ events }: {
    events: readonly DjPastEvent[];
}): import("react").JSX.Element | null;
/** Where else to find the DJ: each platform named in words, with the DJ's handle when it has one. */
export declare function SocialLinks({ links }: {
    links: readonly DjSocialLink[];
}): import("react").JSX.Element | null;
/** Everything the full profile adds. Where to find them comes first so it's in view when the sheet opens, then the order an organizer decides: can they play, how do they sound, what do people say. */
export declare function DjProfileSections({ profile, date }: {
    profile: DjProfile;
    date?: string;
}): import("react").JSX.Element;
/** Holds the sheet's shape while the profile loads. */
export declare function DjProfileSkeleton(): import("react").JSX.Element;
