# Blackjack

A blackjack table in TypeScript, with no framework. Play against the dealer, learn basic strategy, or test yourself on it.

![The table, with a hand in play](docs/screenshot.png)

- **Play**: bet chips from a $1,000 bankroll, then hit, stand, double or split (up to three hands). Blackjack pays 3 to 2, and the dealer draws to 16.
- **Learn the strategy**: the best move is marked on the buttons and on the strategy chart.
- **Test yourself**: you choose first, then you see whether it was the best move. Your score stays in the browser.

The strategy tables are in `src/components/Strategy.ts`. They match the rules of this table: six decks, the dealer stands on every 17, and a dealer blackjack also takes doubled and split bets. `node scripts/strategy.mjs` works them out again from those rules.

For more details on Blackjack rules, check out [this Wikipedia page](https://en.wikipedia.org/wiki/Blackjack).

## Installation & Setup

Follow these steps to run the project locally:

1. **Clone the repository**:
   ```bash
   git clone https://github.com/swan-maillard/blackjack.git
   ```

2. **Navigate to the project folder**:
   ```bash
   cd blackjack
   ```

3. **Install the dependencies**:
   ```bash
   npm install
   ```

4. **Build the project**:
   ```bash
   npm run build
   ```

5. **Start the game**:
   ```bash
   npm run dev
   ```

6. **Open the game**:  
   Once the server is running, open your browser and go to the provided localhost address to start playing the game.

## Authors

- Swan Maillard (maillard.swan@gmail.com)

## License

This project is licensed under the **MIT License**. For more details, please refer to the `LICENSE` file.
