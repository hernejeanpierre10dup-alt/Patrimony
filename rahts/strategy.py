from dataclasses import dataclass
from typing import Literal, Sequence

from .config import StrategyConfig
from .indicators import atr, ema, rsi


@dataclass(frozen=True)
class PriceBar:
    symbol: str
    date: str
    open: float
    high: float
    low: float
    close: float
    volume: float = 0.0


@dataclass(frozen=True)
class Signal:
    symbol: str
    date: str
    side: Literal["long", "short", "flat"]
    strength: float
    stop_distance: float


def generate_signals(
    bars: Sequence[PriceBar],
    strategy: StrategyConfig | None = None,
) -> list[Signal]:
    strategy = strategy or StrategyConfig()
    if not bars:
        return []

    closes = [bar.close for bar in bars]
    highs = [bar.high for bar in bars]
    lows = [bar.low for bar in bars]
    fast = ema(closes, strategy.fast_ema)
    slow = ema(closes, strategy.slow_ema)
    momentum = rsi(closes, strategy.rsi_period)
    volatility = atr(highs, lows, closes, strategy.atr_period)

    signals: list[Signal] = []
    for index, bar in enumerate(bars):
        if index < strategy.slow_ema or index < strategy.breakout_period:
            signals.append(Signal(bar.symbol, bar.date, "flat", 0.0, volatility[index]))
            continue

        breakout_long = bar.close > max(x.high for x in bars[index - strategy.breakout_period:index])
        breakout_short = bar.close < min(x.low for x in bars[index - strategy.breakout_period:index])
        trend_long = fast[index] > slow[index]
        trend_short = fast[index] < slow[index]
        oversold = momentum[index] < strategy.rsi_oversold
        overbought = momentum[index] > strategy.rsi_overbought

        if trend_long and (breakout_long or oversold):
            side, strength = "long", 1.0
        elif trend_short and (breakout_short or overbought):
            side, strength = "short", 1.0
        else:
            side, strength = "flat", 0.0
        signals.append(Signal(bar.symbol, bar.date, side, strength, volatility[index]))
    return signals
