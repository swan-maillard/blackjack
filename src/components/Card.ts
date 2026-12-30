import { cardFace } from "./CardFace";
import { Suit } from "./Suit";

export { Suit };

export default class Card {
    private readonly _value: number;
    private readonly _suit: Suit;

    constructor(value: number, suit: Suit) {
        this._value = value;
        this._suit = suit;
    }

    isAce(): boolean {
        return this._value === 1;
    }

    /** The front of the card, as SVG markup. */
    getFace(): string {
        return cardFace(this._value, this._suit);
    }

    getScore(): number {
        return this._value > 10 ? 10 : this._value;
    }
}
