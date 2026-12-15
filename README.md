# Gelatin kit

Ready-made talent screens for your app, over Gelatin's Partner API: a lineup step for your event form, a talent grid, a marketplace, DJ profiles and the public lineup. They wear your brand, the same nine settings as your Gelatin booking page, so the two look like one product.

| Component | What it is | Goes in |
| --- | --- | --- |
| [`LineupSection`](#lineupsection) | Browse, offer, card hold and status for an event's DJs | Your event form, after the date and location |
| [`TalentGrid`](#talentgrid) | The DJs open in a city on a night you choose | An event's page, or anywhere the night is known |
| [`TalentMarketplace`](#talentmarketplace) | Search and filters over the grid | A page of its own |
| [`TalentProfile`](#talentprofile), `TalentProfileSheet` | One DJ: draw, rate, calendar, listen links, reviews, gigs | Opens from any of the above, or on its own |
| [`PublicLineup`](#publiclineup) | The confirmed lineup | Your public event page |

## Install

```bash
npm install github:gelatinbookings/kit
```

You'll also want the partner SDK on your server, for the one route below:

```bash
npm install github:gelatinbookings/gelatin-partner-sdk
```

React 18.3 or newer. Import the stylesheet once, for example in `app/layout.tsx`:

```ts
import "@gelatinbookings/kit/styles.css";
```

It holds only the classes the kit uses, every one prefixed `gk:`, so it never meets your own CSS or Tailwind. Its only reset is on the kit's own elements.

## Your brand

Wrap the part of the page that shows the kit in `KitTheme`, with the same settings as your booking page (the developer dashboard's **Your brand** section). Leave any out to keep Gelatin's default for it.

```tsx
import { KitTheme } from "@gelatinbookings/kit";

<KitTheme theme={{
  accent_color: "#0a7c66",     // buttons, links, selection
  on_accent_color: "#ffffff",  // text on accent buttons; picked for contrast if left out
  background_color: "#ffffff",
  surface_color: "#ffffff",    // cards, sheets, dialogs
  text_color: "#111827",
  muted_text_color: "#4b5563",
  border_color: "#e5e7eb",
  radius_px: 8,                // 0 to 24
  font_family: "Space Grotesk" // a font your page already loads
}}>
  …
</KitTheme>
```

Dialogs and sheets open inside `KitTheme`, so they match. For dark mode, pass your dark values: the kit has no mode of its own, and it tells the browser when a theme is dark so date and time inputs draw for it. On the server, `kitThemeStyle(theme)` gives the same `--gk-*` variables for your own stylesheet or a `style` prop. Values that aren't safe (anything but six-digit hex, a radius outside 0–24, a font name with anything but letters, digits and spaces) are left out, never written into a style.

| Gelatin's defaults | Your brand | Your brand, dark |
| --- | --- | --- |
| ![Talent grid in Gelatin's default theme](docs/screenshots/grid-default.png) | ![Talent grid in a teal brand](docs/screenshots/grid-teal.png) | ![Talent grid in a dark brand](docs/screenshots/grid-dark.png) |

## Connect it to your backend: one route

The components never talk to Gelatin. They call your backend, which holds your Partner API key. `createKitRoutes` answers every path they call from one route file:

```ts
// app/api/talent/[...path]/route.ts
import { createPartnerClient } from "@gelatinbookings/partner-sdk/server";
import { createKitRoutes } from "@gelatinbookings/kit/server";

export const { GET, POST } = createKitRoutes({
  client: createPartnerClient({ baseUrl: process.env.GELATIN_API_BASE!, apiKey: process.env.GELATIN_API_KEY! }),
  // Who's signed in, from your session: { external_user_id, email, display_name? }, or null.
  organizer: async (request) => yourSignedInUser(request),
  // Whether this organizer may see this event of yours. Every event read and write asks.
  canAccessEvent: async (organizer, externalEventId) => yourEventBelongsTo(externalEventId, organizer),
});
```

And on the page:

```ts
import { createHttpLineupApi } from "@gelatinbookings/kit";

const api = createHttpLineupApi("/api/talent");
```

What the route does for you:

* **Adds the organizer.** Offers, card holds and booking links go to Gelatin as the signed-in organizer from your session, never one the browser names. A signed-out visitor gets `401` on anything but the public reads.
* **Checks the event.** Every read or write about an event asks `canAccessEvent`; another organizer's event answers `404`, the same as an unknown one, and nothing reaches Gelatin. Cancelling also checks the booking is on that event.
* **Keeps the public reads public.** The catalog, cities, genres, DJ profiles and an event's confirmed lineup need no sign-in. Pending lineup entries are the organizer's only.
* **Passes Gelatin's refusals through** with their status and code (`dj_unavailable`, `portal_required`, …), which the components handle by name. Anything else is a plain `503`, with no internals.
* **Leaves off what you haven't switched on.** Make a Deal's standing answers `404` until you pass `canAccessGroup`; invites answer `404` until you pass `inviteTalent` (or render `LineupSection` with `invites={false}`).

### Inviting a DJ who isn't on Gelatin

The lineup's "Invite a DJ you know" takes a name, an email and a note. Pass `inviteTalent` and send it on with the SDK. You add your event's details, because only your app has them; the kit has already checked the organizer may see the event. Return the SDK's answer as it is.

```ts
export const { GET, POST } = createKitRoutes({
  client: gelatin,
  organizer,
  canAccessEvent,
  inviteTalent: async (input, organizer) => {
    const event = await yourEvent(input.event.externalEventId);
    return gelatin.inviteTalent(event.id, {
      organizer,
      event: { name: event.name, starts_at: event.startsAt, ends_at: event.endsAt, time_zone: event.timeZone, venue_name: event.venueName, city: event.city },
      talent: { name: input.name, email: input.email },
      note: input.note,
    });
  },
});
```

Gelatin emails the DJ, so send no email of your own. What the organizer then sees:

* **Invited, Joined, On Gelatin, Expired** on the DJ's row. The kit reads where each invite stands with the SDK's `getEventTalentInvites` when the lineup opens and when the organizer comes back to the tab. Gelatin emails the organizer once when a DJ they invited can be booked, so nothing polls.
* **Offer [DJ] [Event]** on a row that reads On Gelatin. One press puts the DJ on the lineup as a draft offer; they are booked like any other DJ from there.
* **"[DJ] is already on Gelatin"** in the dialog when the address belongs to a DJ you can already book. No invitation goes out, and the same Offer button is there.
* **Why an invite was refused**: the limit (ten a day, five open for an event), an event that has started, or an address that can't be used.

An invite Gelatin holds stays on the lineup until the event starts; it can't be withdrawn from the kit.

`authorizationPlacement: "gelatin_portal_handoff"` sends organizers to your Gelatin booking page for the card hold instead of taking it on your page. Gelatin's booking page opens from a one-use link your server makes and can't be framed.

## LineupSection

The lineup step of your event form. Organizers browse the event's city and night, add DJs, set each offer (fee, set time, what the night is), and send. Each DJ is a separate booking with its own card hold; status, counters, alternates and cancelling follow on the same section.

```tsx
import { LineupSection, useLineup } from "@gelatinbookings/kit";

const lineup = useLineup({
  api,
  event,
  returnUrl: `https://your.app/events/${event.externalEventId}`,
  initialItems: savedLineup,   // what you saved with this event, or []
  onItemsChange: saveLineup,   // plain JSON: store it with the event
});
<LineupSection lineup={lineup} api={api} event={event} />
```

You keep the controller (`useLineup`), so your form decides when offers go out. `event` is your event: its ID, name, start and end with offset, time zone, venue and a catalog city such as `Atlanta, GA`.

**Save the lineup with your event.** The section doesn't fetch an event's lineup back from Gelatin. Store the items `onItemsChange` hands you, and pass them back as `initialItems` when the form opens. The section then reads each DJ's latest status once, so a booking that changed while the page was closed shows as it is now. Without this, the section starts empty on every reload, even with DJs booked.

![Lineup section with two DJs added](docs/screenshots/lineup-teal.png)

## TalentGrid

The DJs open in a city on a night your app has already chosen, as cards. A name opens the DJ's profile; **Book** hands you the DJ and the night.

```tsx
<TalentGrid api={api} city="Atlanta, GA" date="2026-11-20" onBook={(dj, date) => startBooking(dj, date)} />
```

![Talent grid](docs/screenshots/grid-teal.png)

## TalentMarketplace

The grid with search and filters (city, night, budget, genre, set window), for a page where the organizer picks.

```tsx
<TalentMarketplace api={api} defaultCity="Atlanta, GA" onBook={(dj, date, setWindow) => startBooking(dj, date, setWindow)} />
```

![Talent marketplace](docs/screenshots/marketplace-teal.png)

## TalentProfile

One DJ, enough to decide: venue-confirmed draw, rate, tier, genres, the next four weeks, listen links, anonymous reviews and upcoming gigs. `TalentProfileSheet` is the same in a sheet, with your own footer.

```tsx
<TalentProfileSheet dj={dj} date="2026-11-20" dateLabel="Fri, Nov 20" api={api} onClose={close} footer={<BookButton dj={dj} />} />
```

![DJ profile](docs/screenshots/profile-teal.png)

## PublicLineup

The confirmed lineup for your public event page, with set times on the event's clock. It keeps Gelatin's own look, with "Powered by Gelatin", so organizers and guests see where the talent comes from.

```tsx
const { entries } = await api.getEventLineup(eventId);
<PublicLineup entries={entries} timeZone={event.timeZone} />
```

![Public lineup](docs/screenshots/public-teal.png)

## Try it without a backend

`@gelatinbookings/kit/mock` has a sample backend with made-up DJs in Atlanta, for building your screens before your route exists:

```ts
import { createMockApi } from "@gelatinbookings/kit/mock";
const { api } = createMockApi();
```

## License

MIT. Gelatin and the Gelatin logo are GelatinBookings, LLC's.
