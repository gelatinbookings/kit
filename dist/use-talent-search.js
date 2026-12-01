"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { localTimeZone, windowIso, windowLabel } from "./format.js";
import { matchesQuery } from "./lineup-state.js";
import { BUDGET_BANDS } from "./types.js";
const PAGE_SIZE = 20;
const NO_WINDOW = { start: "", end: "" };
/**
 * The catalog with its filters. Budget takes several bands and genre takes
 * one, because that is what the API filters on. A night can narrow to a set
 * window, and `available` is then for that window rather than the whole night.
 * Used by both the event form's sheet and the marketplace page, so they can't
 * drift apart.
 */
export function useTalentSearch({ api, enabled = true, defaultCity, date: fixedDate, defaultDate = "", defaultSetWindow, timeZone }) {
    const [city, setCityState] = useState(defaultCity);
    const [pickedDate, setPickedDate] = useState(defaultDate);
    const [setWindow, setSetWindowState] = useState(defaultSetWindow ?? NO_WINDOW);
    const [query, setQuery] = useState("");
    const [budget, setBudget] = useState([]);
    const [genre, setGenre] = useState(null);
    const [cities, setCities] = useState([]);
    const [genres, setGenres] = useState([]);
    const [results, setResults] = useState([]);
    const [cursor, setCursor] = useState(null);
    const [status, setStatus] = useState("loading");
    const [loadingMore, setLoadingMore] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const date = fixedDate ?? pickedDate;
    const zone = timeZone ?? localTimeZone();
    // Half a window is still being typed, so the search stays on the whole night until both times are in.
    const window = useMemo(() => (date ? windowIso(date, setWindow.start, setWindow.end, zone) : null), [date, setWindow, zone]);
    const catalogQuery = useMemo(() => window
        ? { city, set_starts_at: window.setStartsAt, set_ends_at: window.setEndsAt, time_zone: zone, budget, genre: genre ?? undefined, limit: PAGE_SIZE }
        : { city, date: date || undefined, budget, genre: genre ?? undefined, limit: PAGE_SIZE }, [budget, city, date, genre, window, zone]);
    // The app changed the city: follow it (React's "adjust state while rendering", not an effect).
    const [followedCity, setFollowedCity] = useState(defaultCity);
    if (followedCity !== defaultCity) {
        setFollowedCity(defaultCity);
        setCityState(defaultCity);
    }
    // A new query (or Try again) is loading from this render on.
    const queryKey = `${enabled}|${attempt}|${JSON.stringify(catalogQuery)}`;
    const [readingKey, setReadingKey] = useState(queryKey);
    if (readingKey !== queryKey) {
        setReadingKey(queryKey);
        setStatus("loading");
    }
    useEffect(() => {
        if (!enabled)
            return;
        const controller = new AbortController();
        api
            .listCities(controller.signal)
            .then((directory) => setCities(directory.countries.flatMap((country) => country.regions.flatMap((region) => region.cities))))
            .catch(() => undefined);
        return () => controller.abort();
    }, [api, enabled]);
    useEffect(() => {
        if (!enabled)
            return;
        const controller = new AbortController();
        api
            .listGenres({ city, budget }, controller.signal)
            .then((directory) => setGenres(directory.genres))
            .catch(() => undefined);
        return () => controller.abort();
    }, [api, enabled, city, budget]);
    useEffect(() => {
        if (!enabled)
            return;
        const controller = new AbortController();
        api
            .listDjs(catalogQuery, controller.signal)
            .then((page) => {
            setResults(page.items);
            setCursor(page.next_cursor);
            setStatus("ready");
        })
            .catch(() => {
            if (!controller.signal.aborted)
                setStatus("error");
        });
        return () => controller.abort();
    }, [api, enabled, catalogQuery, attempt]);
    const loadMore = useCallback(() => {
        if (!cursor)
            return;
        setLoadingMore(true);
        api
            .listDjs({ ...catalogQuery, cursor })
            .then((page) => {
            setResults((current) => [...current, ...page.items]);
            setCursor(page.next_cursor);
        })
            .catch(() => undefined)
            .finally(() => setLoadingMore(false));
    }, [api, cursor, catalogQuery]);
    // The API has no name search, so the name filters what's loaded; "Show more" still pages the rest in.
    const named = useMemo(() => results.filter((dj) => matchesQuery(dj, query)), [query, results]);
    // `available` is always false without a date, so it only means something with one.
    const ordered = useMemo(() => (date ? [...named].sort((a, b) => Number(b.available) - Number(a.available)) : named), [date, named]);
    const openCount = date ? named.filter((dj) => dj.available).length : named.length;
    const budgetLabel = budget.length === 0 ? "Any budget" : BUDGET_BANDS.filter((band) => budget.includes(band.key)).map((band) => band.label).join(", ");
    return {
        city,
        date,
        dateIsFixed: fixedDate !== undefined,
        /** The set window as typed. Only a complete one narrows the search. */
        setWindow,
        /** `10:00 PM – 12:00 AM` once both times are in, else empty. */
        windowLabel: window ? windowLabel(setWindow.start, setWindow.end) : "",
        windowHalf: (setWindow.start === "") !== (setWindow.end === ""),
        timeZone: zone,
        budget,
        budgetLabel,
        genre,
        cities,
        genres,
        results: ordered,
        openCount,
        hasMore: cursor !== null,
        status,
        loadingMore,
        filtered: budget.length > 0 || genre !== null,
        /** What the organizer typed into the name search. */
        query,
        setQuery,
        /** True while a name search is narrowing the list. */
        searching: query.trim() !== "",
        /** How many DJs the catalog returned before the name filter, so "no one named X" can say the roster isn't empty. */
        loadedCount: results.length,
        setCity(label) {
            setCityState(label);
            setGenre(null);
        },
        setDate: setPickedDate,
        setSetWindow(patch) {
            setSetWindowState((current) => ({ ...current, ...patch }));
        },
        clearSetWindow: () => setSetWindowState(NO_WINDOW),
        toggleBudget(band) {
            setBudget((current) => (current.includes(band) ? current.filter((key) => key !== band) : [...current, band]));
        },
        clearBudget: () => setBudget([]),
        setGenre,
        clearFilters() {
            setBudget([]);
            setGenre(null);
            setQuery("");
        },
        loadMore,
        retry: () => setAttempt((n) => n + 1),
    };
}
/** `Fri, Nov 20` with the window after it when there is one, for "Open on …" and "Not free on …". */
export function whenLabel(dateLabel, windowLabel) {
    return windowLabel ? `${dateLabel}, ${windowLabel}` : dateLabel;
}
