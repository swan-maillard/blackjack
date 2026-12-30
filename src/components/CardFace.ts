import { Suit } from "./Suit";

// Card fronts, drawn as SVG so they stay sharp at any size.

const RED = "#b81f2a";
const INK = "#16181d";
const BLUE = "#24466f";
const GOLD = "#e3b341";
const PAPER = "#fffdf7";
const HAIR = "#c98d3a";

const PIPS: Record<Suit, string> = {
    [Suit.Hearts]: "M0 9.4C-5.4 4.6-9.2 1-9.2-3.3c0-3.2 2.3-5.4 4.9-5.4 1.9 0 3.5 1 4.3 2.8.8-1.8 2.4-2.8 4.3-2.8 2.6 0 4.9 2.2 4.9 5.4C9.2 1 5.4 4.6 0 9.4z",
    [Suit.Diamonds]: "M0-10.2C2.2-6 4.6-2.8 7.8 0 4.6 2.8 2.2 6 0 10.2-2.2 6-4.6 2.8-7.8 0-4.6-2.8-2.2-6 0-10.2z",
    [Suit.Spades]: "M0-9.8C4.6-4.8 9-1.8 9 2.6c0 2.7-2 4.4-4.2 4.4-1.6 0-3-.8-3.9-2.2.2 2.4 1.1 3.9 2.8 5h-7.4c1.7-1.1 2.6-2.6 2.8-5C-1.8 6.2-3.2 7-4.8 7-7 7-9 5.3-9 2.6c0-4.4 4.4-7.4 9-12.4z",
    [Suit.Clubs]: "M0-9.6c2.5 0 4.4 1.9 4.4 4.2 0 1.3-.5 2.3-1.4 3.1.6-.3 1.3-.5 2-.5 2.4 0 4.3 1.9 4.3 4.3S7.4 5.8 5 5.8c-1.7 0-3.2-.9-4-2.3.2 2.8 1 4.9 2.8 6.3h-7.6C-2 8.4-1.2 6.3-1 3.5c-.8 1.4-2.3 2.3-4 2.3-2.4 0-4.3-1.9-4.3-4.3s1.9-4.3 4.3-4.3c.7 0 1.4.2 2 .5-.9-.8-1.4-1.8-1.4-3.1C-4.4-7.7-2.5-9.6 0-9.6z",
};

const L = 31;
const C = 50;
const R = 69;
// Where the pips go, for 2 to 10. The bottom half is turned upside down.
const LAYOUT: Record<number, [number, number][]> = {
    2: [[C, 27], [C, 113]],
    3: [[C, 27], [C, 70], [C, 113]],
    4: [[L, 27], [R, 27], [L, 113], [R, 113]],
    5: [[L, 27], [R, 27], [C, 70], [L, 113], [R, 113]],
    6: [[L, 27], [R, 27], [L, 70], [R, 70], [L, 113], [R, 113]],
    7: [[L, 27], [R, 27], [C, 48.5], [L, 70], [R, 70], [L, 113], [R, 113]],
    8: [[L, 27], [R, 27], [C, 48.5], [L, 70], [R, 70], [C, 91.5], [L, 113], [R, 113]],
    9: [[L, 27], [R, 27], [L, 55.7], [R, 55.7], [C, 70], [L, 84.3], [R, 84.3], [L, 113], [R, 113]],
    10: [[L, 27], [R, 27], [C, 41.3], [L, 55.7], [R, 55.7], [L, 84.3], [R, 84.3], [C, 98.7], [L, 113], [R, 113]],
};

const RANKS: Record<number, string> = { 1: "A", 11: "J", 12: "Q", 13: "K" };
const SUIT_NAMES: Record<Suit, string> = {
    [Suit.Clubs]: "clubs",
    [Suit.Diamonds]: "diamonds",
    [Suit.Hearts]: "hearts",
    [Suit.Spades]: "spades",
};
const RANK_NAMES: Record<number, string> = { 1: "Ace", 11: "Jack", 12: "Queen", 13: "King" };

export function cardName(value: number, suit: Suit): string {
    return `${RANK_NAMES[value] ?? value} of ${SUIT_NAMES[suit]}`;
}

function pip(suit: Suit, x: number, y: number, scale: number, turned = false): string {
    return `<path d="${PIPS[suit]}" transform="translate(${x} ${y}) scale(${scale})${turned ? " rotate(180)" : ""}"/>`;
}

// Half a court figure, from the crown down to the middle of the card. x runs 0 to 60, y 0 to 51.
function court(value: number, robe: string, trim: string): string {
    const line = `stroke="${INK}" stroke-width="1" stroke-linejoin="round"`;
    const hair =
        value === 13
            ? `<path d="M20 17c-4 6-4 12 0 16l20 0c4-4 4-10 0-16z" fill="${HAIR}" ${line}/>`
            : value === 12
              ? `<path d="M19 17c-6 7-6 17-3 23h28c3-6 3-16-3-23z" fill="${HAIR}" ${line}/>`
              : `<path d="M20 17c-4 4-5 9-3 14h26c2-5 1-10-3-14z" fill="${HAIR}" ${line}/>`;
    const robeShape = `
        <path d="M2 51.5C4 42 11 37 22 35.5h16C49 37 56 42 58 51.5z" fill="${robe}" ${line}/>
        <path d="M9 51.5c1-6 4-10 9-13l5 13zM51 51.5c-1-6-4-10-9-13l-5 13z" fill="${trim}" ${line}/>
        <path d="M23 35.5h14l4 16H19z" fill="${GOLD}" ${line}/>
        <path d="M30 38l3.5 5-3.5 5-3.5-5z" fill="${robe}" ${line}/>
        <path d="M21 36.5c3 4 15 4 18 0l-2-4H23z" fill="${PAPER}" ${line}/>`;
    const face = `
        <path d="M23 16h14v9c0 5-3 8.5-7 8.5S23 30 23 25z" fill="#f7e2c8" ${line}/>
        <path d="M25.5 21.3h2.7M31.8 21.3h2.7M30 21.5v4.3h-1.2M28.3 29h3.4" fill="none" stroke="${INK}" stroke-width=".9"/>`;
    const beard =
        value === 13
            ? `<path d="M22.5 25c2 1 3 2 4 2.3 2-1 5-1 7 0 1-.3 2-1.3 4-2.3 0 7-3 12-7.5 14.5C25.5 37 22.5 32 22.5 25z" fill="${HAIR}" ${line}/><path d="M28 30h4" stroke="${INK}" stroke-width=".9"/>`
            : "";
    const crown =
        value === 13
            ? `<path d="M20 16.5L17 3.5l7 5.5 6-8 6 8 7-5.5-3 13z" fill="${GOLD}" ${line}/><path d="M20 16.5h20v-3.2H20z" fill="${robe}" ${line}/>`
            : value === 12
              ? `<path d="M21 16.5l-3-9 6.5 3.5L30 4.5l5.5 6.5L42 7.5l-3 9z" fill="${GOLD}" ${line}/><g fill="${robe}" ${line}><circle cx="18" cy="6.5" r="1.7"/><circle cx="30" cy="3.2" r="1.7"/><circle cx="42" cy="6.5" r="1.7"/></g>`
              : `<path d="M18.5 16.5c-1-7 6-11 13-10.5 7 .5 11 5 10 10.5z" fill="${robe}" ${line}/><path d="M18.5 16.5h23v-3h-23z" fill="${GOLD}" ${line}/><path d="M38 12C42 9 47 3 53 2.5c-1 5-6 10-13 11z" fill="${trim}" ${line}/>`;
    return hair + robeShape + face + beard + crown;
}

export function cardFace(value: number, suit: Suit): string {
    const red = suit === Suit.Hearts || suit === Suit.Diamonds;
    const color = red ? RED : INK;
    const rank = RANKS[value] ?? String(value);
    const corner = `
        <text x="11.5" y="19" text-anchor="middle" font-size="${rank.length > 1 ? 17 : 20}"${rank.length > 1 ? ' letter-spacing="-1.5"' : ""}>${rank}</text>
        ${pip(suit, 11.5, 28.5, 0.56)}`;

    let middle: string;
    if (value === 1) {
        middle = pip(suit, 50, 70, suit === Suit.Spades ? 3 : 2.3);
    } else if (value <= 10) {
        middle = LAYOUT[value].map(([x, y]) => pip(suit, x, y, 0.98, y > 70)).join("");
    } else {
        const half = `<g transform="translate(20 18.5)">${court(value, red ? RED : BLUE, red ? BLUE : RED)}</g>${pip(suit, 28, 27, 0.66)}`;
        middle = `
            <rect x="19.5" y="15.5" width="61" height="109" fill="${PAPER}" stroke="${BLUE}" stroke-width=".8"/>
            ${half}<g transform="rotate(180 50 70)">${half}</g>
            <path d="M20 70h60" stroke="${INK}" stroke-width="1"/>`;
    }

    return `<svg viewBox="0 0 100 140" role="img" aria-label="${cardName(value, suit)}" fill="${color}" font-family="'Bodoni Moda', serif" font-weight="700">
        ${middle}${corner}<g transform="rotate(180 50 70)">${corner}</g>
    </svg>`;
}
