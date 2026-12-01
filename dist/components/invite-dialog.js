"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Check } from "lucide-react";
import { useId, useState } from "react";
import { Dialog } from "../ui/dialog.js";
import { Button, FieldError, Input, Label, Notice } from "../ui/primitives.js";
const EMAIL = /^\S+@\S+\.\S+$/;
/**
 * Invite a DJ the organizer knows who isn't on Gelatin yet. Your backend
 * emails them a link to join; once they're on, the organizer offers them the
 * night like anyone else. Nothing is booked and nothing is charged here.
 */
export function InviteTalentDialog({ open, eventName, defaultName = "", onOpenChange, onSend }) {
    const id = useId();
    const [name, setName] = useState(defaultName);
    const [email, setEmail] = useState("");
    const [note, setNote] = useState("");
    const [tried, setTried] = useState(false);
    const [state, setState] = useState("idle");
    const [result, setResult] = useState(null);
    const nameMissing = name.trim() === "";
    const emailBad = !EMAIL.test(email.trim());
    function close(next) {
        if (state === "sending")
            return;
        onOpenChange(next);
        if (!next) {
            setName(defaultName);
            setEmail("");
            setNote("");
            setTried(false);
            setState("idle");
            setResult(null);
        }
    }
    async function send() {
        setTried(true);
        if (nameMissing || emailBad)
            return;
        setState("sending");
        try {
            setResult(await onSend({ name: name.trim(), email: email.trim(), note: note.trim() || undefined }));
            setState("done");
        }
        catch {
            setState("error");
        }
    }
    if (state === "done") {
        return (_jsx(Dialog, { open: open, onOpenChange: close, title: result?.status === "already_invited" ? `${name.trim()} is already invited` : "Invitation sent", footer: _jsx(Button, { onClick: () => close(false), children: "Done" }), children: _jsx(Notice, { tone: "success", icon: Check, children: result?.status === "already_invited"
                    ? `${name.trim()} already has a link to join. We'll tell you when they do.`
                    : `We'll tell you when ${name.trim()} joins. Then you can offer them ${eventName}. Nothing is booked or charged until you do.` }) }));
    }
    return (_jsx(Dialog, { open: open, onOpenChange: close, title: "Invite a DJ you know", description: `Not on Gelatin yet? We'll email them a link to join. Once they're on, you can offer them ${eventName}.`, footer: _jsxs(_Fragment, { children: [_jsx(Button, { variant: "outline", onClick: () => close(false), disabled: state === "sending", children: "Cancel" }), _jsx(Button, { onClick: () => void send(), loading: state === "sending", children: "Send invitation" })] }), children: _jsxs("form", { className: "gk:flex gk:flex-col gk:gap-4", onSubmit: (event) => {
                event.preventDefault();
                void send();
            }, children: [_jsxs("div", { className: "gk:flex gk:flex-col gk:gap-1.5", children: [_jsx(Label, { htmlFor: `${id}-name`, required: true, children: "Their name" }), _jsx(Input, { id: `${id}-name`, autoComplete: "off", value: name, invalid: tried && nameMissing, onChange: (event) => setName(event.target.value) }), tried && nameMissing ? _jsx(FieldError, { children: "Enter their name." }) : null] }), _jsxs("div", { className: "gk:flex gk:flex-col gk:gap-1.5", children: [_jsx(Label, { htmlFor: `${id}-email`, required: true, children: "Their email" }), _jsx(Input, { id: `${id}-email`, type: "email", autoComplete: "off", value: email, invalid: tried && emailBad, onChange: (event) => setEmail(event.target.value) }), tried && emailBad ? _jsx(FieldError, { children: "Enter an email address." }) : null] }), _jsxs("div", { className: "gk:flex gk:flex-col gk:gap-1.5", children: [_jsx(Label, { htmlFor: `${id}-note`, children: "A note" }), _jsx(Input, { id: `${id}-note`, placeholder: "What the night is, what you'd like them to play", value: note, onChange: (event) => setNote(event.target.value) })] }), state === "error" ? _jsx(Notice, { tone: "error", role: "alert", children: "The invitation didn't send. Try again." }) : null, _jsx("button", { type: "submit", className: "gk:hidden", "aria-hidden": "true", tabIndex: -1 })] }) }));
}
