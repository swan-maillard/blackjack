/**
 * Works out the best move for every hand, with the exact rules of this game (see Game.ts), and prints the three charts of Strategy.ts.
 *
 *     node scripts/strategy.mjs
 *
 * The rules: six decks, the dealer stands on every 17 and only looks for a blackjack at the end, so a doubled or split bet can be lost to it.
 * You can double any two cards, also after a split, split up to three hands, and draw to split aces.
 *
 * The method: for each hand, the expected gain of every move, counting the cards that are really left in the shoe.
 */
const DECKS = 6, CARDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], DEALER = [2, 3, 4, 5, 6, 7, 8, 9, 10, 1];

/** A shoe is the number of cards left of each value, from ace (index 1) to ten (index 10). */
const fullShoe = () => CARDS.reduce((shoe, card) => {shoe[card] = DECKS * (card === 10 ? 16 : 4); return shoe;}, new Array(11).fill(0));
const without = (cards) => cards.reduce((shoe, card) => {shoe[card]--; return shoe;}, fullShoe());
const size = (shoe) => CARDS.reduce((sum, card) => sum + shoe[card], 0);
/** The best total of a hand, given its sum with aces as 1. */
const best = (sum, ace) => (ace && sum <= 11 ? sum + 10 : sum);

/** Chances of each result for the dealer: [17, 18, 19, 20, 21, bust, blackjack]. */
function dealerOdds(shoe, upcard) {
    const odds = new Array(7).fill(0);
    const draw = (sum, ace, cards, chance) => {
        const total = best(sum, ace);
        if (cards === 2 && total === 21) {odds[6] += chance; return;}
        if (total >= 17) {odds[total > 21 ? 5 : total - 17] += chance; return;}
        const left = size(shoe);
        for (const card of CARDS) {
            if (!shoe[card]) continue;
            const p = shoe[card] / left;
            shoe[card]--; draw(sum + card, ace || card === 1, cards + 1, chance * p); shoe[card]++;
        }
    };
    draw(upcard, upcard === 1, 1, 1);
    return odds;
}

/** The expected gains against one dealer card, for a bet of 1. */
class Table {
    constructor(upcard) {
        this.upcard = upcard;
        this.shoe = without([upcard]);
        this.stands = new Map();
        this.plays = new Map();
    }
    /** What is left of the shoe identifies the cards already drawn. */
    key() {return this.shoe.join();}
    take(card, then) {this.shoe[card]--; const value = then(); this.shoe[card]++; return value;}
    /** The average of `then` over every card that can come next. */
    average(then) {
        const left = size(this.shoe);
        return CARDS.reduce((sum, card) => (this.shoe[card] ? sum + (this.shoe[card] / left) * this.take(card, () => then(card)) : sum), 0);
    }
    stand(sum, ace) {
        const total = best(sum, ace);
        if (total > 21) return -1;
        const id = this.key();
        if (!this.stands.has(id)) this.stands.set(id, dealerOdds(this.shoe, this.upcard));
        return this.stands.get(id).reduce((gain, p, i) => gain + p * (i === 5 ? 1 : i === 6 ? -1 : Math.sign(total - 17 - i)), 0);
    }
    /** The best gain when only hitting and standing are left. The game stops by itself at 21. */
    play(sum, ace) {
        if (sum > 21) return -1;
        if (best(sum, ace) === 21) return this.stand(sum, ace);
        const id = `${this.key()}|${sum}`;
        if (!this.plays.has(id)) this.plays.set(id, Math.max(this.stand(sum, ace), this.hit(sum, ace)));
        return this.plays.get(id);
    }
    hit(sum, ace) {return this.average((card) => this.play(sum + card, ace || card === 1));}
    double(sum, ace) {return 2 * this.average((card) => (sum + card > 21 ? -1 : this.stand(sum + card, ace || card === 1)));}
    /** Two hands start from one card each. A hand that gets the same card again can be split once more. */
    split(card) {
        const ace = card === 1;
        const hand = (again) => this.average((next) => {
            const sum = card + next, soft = ace || next === 1;
            if (best(sum, soft) === 21) return this.stand(sum, soft);
            const keep = Math.max(this.play(sum, soft), this.double(sum, soft));
            return again && next === card ? Math.max(keep, 2 * hand(false)) : keep;
        });
        const once = hand(false), twice = hand(true), pair = this.shoe[card] / size(this.shoe);
        return twice + pair * once + (1 - pair) * twice;
    }
    /** Gains of [hit, stand, double] for two cards. */
    moves(a, b) {
        const ace = a === 1 || b === 1;
        return this.take(a, () => this.take(b, () => [this.hit(a + b, ace), this.stand(a + b, ace), this.double(a + b, ace)]));
    }
}

const cellOf = ([hit, stand, double]) => (double > Math.max(hit, stand) ? (stand > hit ? "Ds" : "D") : hit > stand ? "H" : "S");
const charts = {pair: {}, soft: {}, hard: {}}, close = [];
const put = (chart, row, upcard, cell, gains) => {
    (charts[chart][row] ??= [])[DEALER.indexOf(upcard)] = cell;
    const sorted = [...gains].sort((a, b) => b - a);
    if (sorted[0] - sorted[1] < 0.006) close.push(`${chart} ${row} against ${upcard}: ${cell}, by ${(sorted[0] - sorted[1]).toFixed(4)}`);
};

for (const upcard of DEALER) {
    const table = new Table(upcard);
    /** A total can be made in several ways: each one counts as often as it is dealt. */
    const blend = (hands) => {
        const sum = [0, 0, 0]; let weight = 0;
        for (const [a, b] of hands) {
            const w = table.shoe[a] * (table.shoe[b] - (a === b ? 1 : 0)) * (a === b ? 0.5 : 1); weight += w;
            table.moves(a, b).forEach((gain, i) => (sum[i] += gain * w));
        }
        return sum.map((v) => v / weight);
    };
    for (let total = 5; total <= 17; total++) {
        const hands = [];
        for (let a = 2; a <= 10; a++) for (let b = a + 1; b <= 10; b++) if (a + b === total) hands.push([a, b]);
        const gains = blend(hands); put("hard", total, upcard, cellOf(gains), gains);
    }
    for (let other = 2; other <= 9; other++) {const gains = blend([[1, other]]); put("soft", other + 11, upcard, cellOf(gains), gains);}
    for (const card of CARDS) {
        const gains = table.moves(card, card), split = table.take(card, () => table.take(card, () => table.split(card)));
        put("pair", `${card},${card}`, upcard, split > Math.max(...gains) ? "P" : cellOf(gains), [...gains, split]);
    }
}
for (const [name, rows] of Object.entries(charts)) {
    console.log(`\n${name.padEnd(8)}${DEALER.map((d) => (d === 1 ? "A" : String(d)).padEnd(4)).join("")}`);
    for (const [row, cells] of Object.entries(rows)) console.log(row.padEnd(8) + cells.map((c) => c.padEnd(4)).join(""));
}
console.log(`\nClose calls:\n${close.join("\n")}`);
