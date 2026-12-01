export const EMPTY_OFFER_DETAILS = { slot: null, room: null, crowd: null, gear: null, booth: [], brings: [], needs: [] };
export const OFFER_SLOTS = [
    { value: "opening", label: "Opening", sentence: "Opening set." },
    { value: "support", label: "Support", sentence: "Support set." },
    { value: "headline", label: "Headline", sentence: "Headline set." },
    { value: "closing", label: "Closing", sentence: "Closing set." },
];
export const OFFER_ROOMS = [
    { value: "club", label: "Club", sentence: "In a club." },
    { value: "lounge", label: "Lounge", sentence: "In a lounge." },
    { value: "bar", label: "Bar", sentence: "In a bar." },
    { value: "warehouse", label: "Warehouse", sentence: "In a warehouse." },
    { value: "rooftop", label: "Rooftop", sentence: "On a rooftop." },
    { value: "outdoors", label: "Outdoors", sentence: "Outdoors." },
    { value: "restaurant", label: "Restaurant", sentence: "In a restaurant." },
    { value: "hotel", label: "Hotel", sentence: "In a hotel." },
    { value: "event_hall", label: "Event hall", sentence: "In an event hall." },
    { value: "theater", label: "Theater", sentence: "In a theater." },
    { value: "festival", label: "Festival", sentence: "At a festival." },
    { value: "gallery", label: "Gallery", sentence: "In a gallery." },
    { value: "pop_up", label: "Pop-up", sentence: "At a pop-up." },
    { value: "boat", label: "Boat", sentence: "On a boat." },
    { value: "private_home", label: "Private home", sentence: "At a private home." },
];
export const OFFER_CROWDS = [
    { value: "under_100", label: "Under 100", sentence: "Expecting under 100 people." },
    { value: "100_300", label: "100–300", sentence: "Expecting 100 to 300 people." },
    { value: "300_1000", label: "300–1,000", sentence: "Expecting 300 to 1,000 people." },
    { value: "over_1000", label: "Over 1,000", sentence: "Expecting over 1,000 people." },
];
export const OFFER_GEAR = [
    { value: "house", label: "House gear", sentence: "House gear in the booth" },
    { value: "dj", label: "DJ brings gear", sentence: "Bring your own gear" },
    { value: "both", label: "Some of each", sentence: "Some house gear, some of your own." },
];
/** The same list answers both "what's in the booth" and "what the DJ brings". */
export const OFFER_GEAR_ITEMS = [
    { value: "cdj_3000", label: "CDJ-3000s", sentence: "CDJ-3000s" },
    { value: "cdj_2000", label: "CDJ-2000s", sentence: "CDJ-2000s" },
    { value: "xdj", label: "XDJs", sentence: "XDJs" },
    { value: "turntables", label: "Turntables", sentence: "turntables" },
    { value: "controller", label: "DJ controller", sentence: "a DJ controller" },
    { value: "mixer", label: "Mixer", sentence: "a mixer" },
    { value: "monitors", label: "Booth monitors", sentence: "booth monitors" },
    { value: "speakers", label: "PA speakers", sentence: "PA speakers" },
    { value: "subwoofers", label: "Subwoofers", sentence: "subwoofers" },
    { value: "microphone", label: "Microphone", sentence: "a microphone" },
    { value: "lights", label: "Lights", sentence: "lights" },
    { value: "laptop_stand", label: "Laptop stand", sentence: "a laptop stand" },
];
export const OFFER_NEEDS = [
    { value: "soundcheck", label: "Soundcheck", sentence: "a soundcheck" },
    { value: "clean_edits", label: "Clean edits", sentence: "clean edits" },
    { value: "requests", label: "Takes requests", sentence: "requests taken" },
    { value: "flyer", label: "Posts the flyer", sentence: "the flyer posted" },
];
function sentenceOf(options, value) {
    return options.find((option) => option.value === value)?.sentence ?? null;
}
/** "a", "a and b", "a, b and c", in the options' order however they were clicked. */
function listOf(options, values) {
    const words = options.filter((option) => values.includes(option.value)).map((option) => option.sentence);
    return words.length < 2 ? (words[0] ?? "") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}
function gearSentence({ gear, booth, brings }) {
    if (!gear)
        return null;
    const sentence = sentenceOf(OFFER_GEAR, gear);
    const inBooth = listOf(OFFER_GEAR_ITEMS, booth);
    const bringing = listOf(OFFER_GEAR_ITEMS, brings);
    if (gear === "house")
        return `${sentence}${inBooth ? `: ${inBooth}` : ""}.`;
    if (gear === "dj")
        return `${sentence}${bringing ? `: ${bringing}` : ""}.`;
    if (!inBooth && !bringing)
        return sentence;
    return [inBooth ? `In the booth: ${inBooth}.` : null, bringing ? `Bring your own: ${bringing}.` : null].filter(Boolean).join(" ");
}
/**
 * The Partner API takes one `note` string of up to 600 characters, so the
 * picked pieces go over the wire as one sentence each. Nothing picked sends no note.
 */
export function composeOfferNote(details) {
    const needs = listOf(OFFER_NEEDS, details.needs);
    const sentences = [
        sentenceOf(OFFER_SLOTS, details.slot),
        sentenceOf(OFFER_ROOMS, details.room),
        sentenceOf(OFFER_CROWDS, details.crowd),
        gearSentence(details),
        needs ? `Also needed: ${needs}.` : null,
    ].filter((sentence) => sentence !== null);
    return sentences.length > 0 ? sentences.join(" ") : undefined;
}
/** What describes the night rather than the DJ. A DJ added later starts with these already picked. */
export function nightDetails({ room, crowd, gear, booth, brings }) {
    return { room, crowd, gear, booth: [...booth], brings: [...brings] };
}
