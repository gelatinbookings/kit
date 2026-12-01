"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { Play } from "lucide-react";
import { useState } from "react";
import { calendarCell, calendarRangeLabel, calendarWeeks, durationLabel, eventPlace, eventWhen, nightLabel, pastDateLabel, reviewSummary, socialHandle, socialLabel } from "../dj-profile.js";
import { Card, DetailSection, LinkChip, LinkRow, Skeleton, StarRating } from "../ui/parts.js";
import { LinkButton, Text, cn } from "../ui/primitives.js";
const SHOWN_AT_FIRST = 3;
const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
/** A list that starts short, so one long section can't push the rest off the sheet. */
function ShortList({ items, render }) {
    const [all, setAll] = useState(false);
    const shown = all ? items : items.slice(0, SHOWN_AT_FIRST);
    return (_jsxs(_Fragment, { children: [_jsx("ul", { className: "gk:m-0 gk:flex gk:list-none gk:flex-col gk:gap-2 gk:p-0", children: shown.map((item, index) => (_jsx("li", { children: render(item) }, index))) }), items.length > SHOWN_AT_FIRST ? (_jsx(LinkButton, { tone: "muted", className: "gk:self-start", onClick: () => setAll((current) => !current), children: all ? "Show fewer" : `Show all ${items.length}` })) : null] }));
}
function CalendarKey({ swatch, children }) {
    return (_jsxs("span", { className: "gk:inline-flex gk:items-center gk:gap-1.5", children: [_jsx("span", { className: cn("gk:size-3 gk:rounded-sm", swatch), "aria-hidden": "true" }), children] }));
}
function CalendarCell({ date, isFirstShown }) {
    const { month, day } = calendarCell(date, isFirstShown);
    return (_jsxs("span", { "aria-hidden": "true", className: "gk:flex gk:flex-col gk:items-center gk:leading-none", children: [month ? _jsx("span", { className: "gk:mb-0.5 gk:text-[9px] gk:font-bold gk:uppercase gk:tracking-wide gk:no-underline", children: month }) : null, day] }));
}
function dayClass(day, selected) {
    return cn("gk:flex gk:h-9 gk:items-center gk:justify-center gk:rounded-md gk:text-xs gk:tabular-nums", day.available
        ? "gk:bg-emerald-100 gk:font-semibold gk:text-emerald-700"
        : "gk:bg-muted gk:text-muted-foreground gk:line-through", selected && "gk:ring-2 gk:ring-brand gk:ring-offset-1 gk:ring-offset-card");
}
/**
 * Which nights are open. "Not free" never says why, and a night the API said
 * nothing about stays blank rather than reading as open. Display only.
 */
export function AvailabilityCalendar({ days, selectedDate = "" }) {
    const weeks = calendarWeeks(days);
    if (weeks.length === 0)
        return null;
    const showsSelected = days.some((day) => day.date === selectedDate);
    const firstShown = weeks.flat().find((day) => day !== null)?.date;
    return (_jsxs(Card, { nested: true, padding: "row", className: "gk:flex gk:flex-col gk:gap-3", children: [_jsxs("div", { children: [_jsx("div", { className: "gk:grid gk:grid-cols-7 gk:gap-1 gk:pb-1 gk:text-center gk:text-[10.5px] gk:font-bold gk:text-muted-foreground", "aria-hidden": "true", children: WEEKDAYS.map((weekday, index) => (_jsx("span", { children: weekday }, index))) }), _jsx("ul", { className: "gk:m-0 gk:grid gk:list-none gk:grid-cols-7 gk:gap-1 gk:p-0", children: weeks.flat().map((day, index) => day ? (_jsx("li", { className: dayClass(day, day.date === selectedDate), "aria-label": `${nightLabel(day.date)}: ${day.available ? "open" : "not free"}`, children: _jsx(CalendarCell, { date: day.date, isFirstShown: day.date === firstShown }) }, day.date)) : (_jsx("li", { "aria-hidden": "true" }, `blank-${index}`))) })] }), _jsxs("div", { className: "gk:flex gk:flex-wrap gk:gap-x-4 gk:gap-y-1 gk:text-xs gk:text-muted-foreground", children: [_jsx(CalendarKey, { swatch: "gk:bg-emerald-100", children: "Open" }), _jsx(CalendarKey, { swatch: "bg-muted", children: "Not free" }), showsSelected ? _jsx(CalendarKey, { swatch: "gk:ring-2 gk:ring-brand", children: "Your night" }) : null] })] }));
}
function SetRow({ set }) {
    const duration = durationLabel(set.duration_seconds);
    // Artwork that won't load falls back to the play tile, so it never leaves a hole.
    const [artworkFailed, setArtworkFailed] = useState(false);
    return (_jsxs(LinkRow, { href: set.url, "aria-label": `Listen to ${set.title}, opens in a new tab`, children: [set.artwork_url && !artworkFailed ? (
            // eslint-disable-next-line @next/next/no-img-element -- remote artwork; the host may swap in next/image
            _jsx("img", { src: set.artwork_url, alt: "", loading: "lazy", referrerPolicy: "no-referrer", onError: () => setArtworkFailed(true), className: "gk:size-10 gk:shrink-0 gk:rounded-md gk:bg-muted gk:object-cover" })) : (_jsx("span", { className: "gk:flex gk:size-10 gk:shrink-0 gk:items-center gk:justify-center gk:rounded-md gk:bg-brand-soft gk:text-brand", children: _jsx(Play, { className: "gk:size-4", "aria-hidden": "true" }) })), _jsxs("span", { className: "gk:min-w-0 gk:flex-1", children: [_jsx("span", { className: "gk:block gk:truncate gk:text-sm gk:font-medium", children: set.title }), duration ? _jsx("span", { className: "gk:block gk:text-xs gk:text-muted-foreground", children: duration }) : null] })] }));
}
/** The sets to listen to. Each opens where it lives; nothing plays on the page. */
export function SetList({ sets }) {
    if (sets.length === 0)
        return null;
    return (_jsx(DetailSection, { title: "Sets", children: _jsx(ShortList, { items: sets, render: (set) => _jsx(SetRow, { set: set }) }) }));
}
function ReviewCard({ review }) {
    return (_jsxs(Card, { nested: true, padding: "row", className: "gk:flex gk:flex-col gk:gap-1.5", children: [review.stars !== null ? _jsx(StarRating, { value: review.stars }) : null, review.comment ? _jsx("p", { className: "gk:m-0 gk:break-words gk:text-sm gk:text-foreground", children: review.comment }) : null, _jsx(Text, { variant: "helper", children: [review.reviewer_name, review.event_context, pastDateLabel(review.date)].filter(Boolean).join(" · ") })] }));
}
/** What people who saw the DJ play said. With no reviews the section isn't there, so it can't read as a zero. */
export function PatronReviews({ reviews }) {
    if (reviews.items.length === 0)
        return null;
    return (_jsx(DetailSection, { title: "From patrons", hint: reviewSummary(reviews), children: _jsx(ShortList, { items: reviews.items, render: (review) => _jsx(ReviewCard, { review: review }) }) }));
}
function UpcomingRow({ event }) {
    const place = eventPlace(event);
    return (_jsx(LinkRow, { href: event.url, children: _jsxs("span", { className: "gk:min-w-0 gk:flex-1", children: [_jsx("span", { className: "gk:block gk:truncate gk:text-sm gk:font-medium", children: event.title }), _jsx("span", { className: "gk:block gk:text-xs gk:text-muted-foreground", children: [eventWhen(event), place].filter(Boolean).join(" · ") })] }) }));
}
export function UpcomingEvents({ events }) {
    if (events.length === 0)
        return null;
    return (_jsx(DetailSection, { title: "Upcoming events", children: _jsx(ShortList, { items: events, render: (event) => _jsx(UpcomingRow, { event: event }) }) }));
}
function PastRow({ event }) {
    return (_jsxs(LinkRow, { href: event.url, children: [_jsxs("span", { className: "gk:min-w-0 gk:flex-1", children: [_jsx("span", { className: "gk:block gk:truncate gk:text-sm gk:font-medium", children: event.title }), _jsx("span", { className: "gk:block gk:text-xs gk:text-muted-foreground", children: pastDateLabel(event.date) })] }), event.attendance !== null ? _jsxs("span", { className: "gk:shrink-0 gk:text-xs gk:font-medium gk:tabular-nums gk:text-muted-foreground", children: [event.attendance, " came"] }) : null] }));
}
export function PastEvents({ events }) {
    if (events.length === 0)
        return null;
    return (_jsx(DetailSection, { title: "Past events", children: _jsx(ShortList, { items: events, render: (event) => _jsx(PastRow, { event: event }) }) }));
}
/** Where else to find the DJ: each platform named in words, with the DJ's handle when it has one. */
export function SocialLinks({ links }) {
    if (links.length === 0)
        return null;
    return (_jsx(DetailSection, { title: "Find them on", children: _jsx("ul", { className: "gk:m-0 gk:flex gk:list-none gk:flex-wrap gk:gap-2 gk:p-0", children: links.map((link) => (_jsx("li", { children: _jsx(LinkChip, { href: link.url, label: socialLabel(link.platform), detail: socialHandle(link.handle) }) }, link.url))) }) }));
}
/** Everything the full profile adds. Where to find them comes first so it's in view when the sheet opens, then the order an organizer decides: can they play, how do they sound, what do people say. */
export function DjProfileSections({ profile, date = "" }) {
    return (_jsxs(_Fragment, { children: [_jsx(SocialLinks, { links: profile.social_links }), profile.calendar.length > 0 ? (_jsx(DetailSection, { title: "Calendar", hint: calendarRangeLabel(profile.calendar), children: _jsx(AvailabilityCalendar, { days: profile.calendar, selectedDate: date }) })) : null, _jsx(SetList, { sets: profile.sets }), _jsx(PatronReviews, { reviews: profile.patron_reviews }), _jsx(UpcomingEvents, { events: profile.upcoming_events }), _jsx(PastEvents, { events: profile.past_events })] }));
}
/** Holds the sheet's shape while the profile loads. */
export function DjProfileSkeleton() {
    return (_jsxs("div", { className: "gk:flex gk:flex-col gk:gap-3", children: [_jsx("span", { className: "gk:sr-only", role: "status", children: "Loading the DJ's profile" }), _jsx(Skeleton, { className: "gk:h-3 gk:w-20" }), _jsx(Skeleton, { className: "gk:h-40 gk:w-full gk:rounded-xl" }), _jsx(Skeleton, { className: "gk:h-3 gk:w-16" }), _jsx(Skeleton, { className: "gk:h-16 gk:w-full gk:rounded-xl" }), _jsx(Skeleton, { className: "gk:h-16 gk:w-full gk:rounded-xl" })] }));
}
