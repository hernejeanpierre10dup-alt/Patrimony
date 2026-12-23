import argparse
import math
import random

from .backtest import backtest
from .strategy import PriceBar


def synthetic_market(symbol: str, seed: int, bars: int = 300) -> list[PriceBar]:
    rng = random.Random(seed)
    price = 100.0
    result = []
    for index in range(bars):
        change = rng.gauss(0.0002, 0.012)
        open_price = price
        close = max(1.0, open_price * (1 + change))
        high = max(open_price, close) * (1 + abs(rng.gauss(0.002, 0.004)))
        low = min(open_price, close) * (1 - abs(rng.gauss(0.002, 0.004)))
        result.append(
            PriceBar(
                symbol,
                f"2025-{index + 1:04d}",
                open_price,
                high,
                low,
                close,
                rng.uniform(1000, 5000),
            )
        )
        price = close
    return result


def main() -> None:
    parser = argparse.ArgumentParser(description="RAHTS v0.1 research backtester")
    parser.add_argument("--equity", type=float, default=100_000.0)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    markets = {
        "SYNTH-A": synthetic_market("SYNTH-A", args.seed),
        "SYNTH-B": synthetic_market("SYNTH-B", args.seed + 1),
        "SYNTH-C": synthetic_market("SYNTH-C", args.seed + 2),
    }
    result = backtest(markets, starting_equity=args.equity)
    print(f"Starting equity: {result.starting_equity:,.2f}")
    print(f"Ending equity:   {result.ending_equity:,.2f}")
    print(f"Trades:          {len(result.trades)}")
    print(f"Max drawdown:    {result.max_drawdown:.2%}")
    print(f"Sharpe ratio:    {result.sharpe_ratio:.2f}")
    print(f"Calmar ratio:    {result.calmar_ratio:.2f}")


if __name__ == "__main__":
    main()
