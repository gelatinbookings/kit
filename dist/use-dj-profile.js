"use client";
import { useCallback, useEffect, useState } from "react";
import { LineupApiError } from "./api.js";
import { usableProfile } from "./dj-profile.js";
/** Reads the rest of one DJ's profile for the details sheet. */
export function useDjProfile(api, djId) {
    const [state, setState] = useState({ status: api && djId ? "loading" : "catalog-only", profile: null });
    const [attempt, setAttempt] = useState(0);
    // A different DJ, API or retry starts over while rendering (not in an effect).
    const [reading, setReading] = useState({ api, djId, attempt });
    if (reading.api !== api || reading.djId !== djId || reading.attempt !== attempt) {
        setReading({ api, djId, attempt });
        setState({ status: api && djId ? "loading" : "catalog-only", profile: null });
    }
    useEffect(() => {
        if (!api || !djId)
            return;
        const controller = new AbortController();
        api
            .getDjProfile(djId, controller.signal)
            .then((profile) => {
            if (!controller.signal.aborted)
                setState({ status: "ready", profile: usableProfile(profile) });
        })
            .catch((error) => {
            if (controller.signal.aborted)
                return;
            setState(error instanceof LineupApiError && error.status === 404 ? { status: "catalog-only", profile: null } : { status: "error", profile: null });
        });
        return () => controller.abort();
    }, [api, djId, attempt]);
    const retry = useCallback(() => setAttempt((n) => n + 1), []);
    return { ...state, retry };
}
