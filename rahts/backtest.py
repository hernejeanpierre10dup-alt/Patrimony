from dataclasses import dataclass
from typing import Iterable, Mapping

from .config import RiskConfig
from .strategy import PriceBar, generate_signals
from .config import StrategyConfig


@dataclass
class Position:
    symbol: str
    side: str
    quantity: float
    entry: float
    stop: float
    target: float
    entry_date: str


@dataclass
class Trade:
    symbol: str
    side: str
    entry_date: str
    exit_date: str
    entry: float
    exit: float
    quantity: float
    pnl: float


@dataclass
class BacktestResult:
    starting_equity: float
    ending_equity: float
    equity_curve: list[tuple[str, float]]
    trades: list[Trade]
    max_drawdown: float
    sharpe_ratio: float
    calmar_ratio: float


def _sharpe_ratio(equity_curve: list[tuple[str, float]]) -> float:
    if len(equity_curve) < 2:
        return 0.0
    returns = []
    for (_, previous), (_, current) in zip(equity_curve, equity_curve[1:]):
        if previous:
            returns.append(current / previous - 1.0)
    if not returns:
        return 0.0
    mean = sum(returns) / len(returns)
    variance = sum((value - mean) ** 2 for value in returns) / max(1, len(returns) - 1)
    std = variance ** 0.5
    return 0.0 if std == 0 else (mean / std) * (252 ** 0.5)


def backtest(
    markets: Mapping[str, Iterable[PriceBar]],
    starting_equity: float = 100_000.0,
    risk: RiskConfig | None = None,
    strategy: StrategyConfig | None = None,
    transaction_cost_bps: float = 1.0,
    slippage_bps: float = 1.0,
) -> BacktestResult:
    risk = risk or RiskConfig()
    strategy = strategy or StrategyConfig()
    markets = {symbol: list(bars) for symbol, bars in markets.items()}
    equity = starting_equity
    positions: dict[str, Position] = {}
    trades: list[Trade] = []
    equity_curve: list[tuple[str, float]] = []
    all_dates = sorted({bar.date for bars in markets.values() for bar in bars})

    peak = starting_equity
    max_drawdown = 0.0
    halt_date = None
    for date in all_dates:
        day_start = equity_curve[-1][1] if equity_curve else starting_equity
        date_bars = {
            symbol: next((bar for bar in bars if bar.date == date), None)
            for symbol, bars in markets.items()
        }
        date_bars = {symbol: bar for symbol, bar in date_bars.items() if bar is not None}

        for symbol, position in list(positions.items()):
            bar = date_bars.get(symbol)
            if bar is None:
                continue
            exit_price = None
            if position.side == "long" and bar.low <= position.stop:
                exit_price = position.stop
            elif position.side == "short" and bar.high >= position.stop:
                exit_price = position.stop
            elif position.side == "long" and bar.high >= position.target:
                exit_price = position.target
            elif position.side == "short" and bar.low <= position.target:
                exit_price = position.target
            if exit_price is not None:
                slippage = slippage_bps / 10_000
                cost = transaction_cost_bps / 10_000
                realized_exit = exit_price * (1 - slippage if position.side == "long" else 1 + slippage)
                pnl = (
                    (realized_exit - position.entry) * position.quantity
                    if position.side == "long"
                    else (position.entry - realized_exit) * position.quantity
                )
                pnl -= realized_exit * position.quantity * cost
                equity += pnl
                trades.append(
                    Trade(
                        symbol,
                        position.side,
                        position.entry_date,
                        date,
                        position.entry,
                        realized_exit,
                        position.quantity,
                        pnl,
                    )
                )
                del positions[symbol]

        for symbol, bar in date_bars.items():
            bars = list(markets[symbol])
            bars_through_date = [item for item in bars if item.date <= date]
            if len(bars_through_date) < 51:
                continue
            signal = generate_signals(bars_through_date, strategy)[-1]
            if signal.side == "flat" or symbol in positions:
                continue
            if len(positions) >= risk.max_positions:
                break
            stop_distance = signal.stop_distance * strategy.atr_stop_multiplier
            if stop_distance <= 0:
                continue
            risk_budget = equity * risk.risk_per_trade
            quantity = risk_budget / stop_distance
            notional = quantity * bar.close
            gross_exposure = sum(
                abs(position.quantity * position.entry) for position in positions.values()
            )
            if gross_exposure + notional > equity * risk.max_gross_leverage:
                continue
            open_risk = sum(
                abs(position.quantity * (position.entry - position.stop))
                for position in positions.values()
            )
            if open_risk + quantity * stop_distance > equity * risk.max_combined_open_risk:
                continue
            slippage = slippage_bps / 10_000
            cost = transaction_cost_bps / 10_000
            entry = bar.close * (1 + slippage if signal.side == "long" else 1 - slippage)
            if signal.side == "long":
                stop = entry - stop_distance
                target = entry + stop_distance * risk.reward_to_risk
            else:
                stop = entry + stop_distance
                target = entry - stop_distance * risk.reward_to_risk
            equity -= notional * cost
            positions[symbol] = Position(
                symbol,
                signal.side,
                quantity,
                entry,
                stop,
                target,
                date,
            )

        marked_equity = equity
        for symbol, position in positions.items():
            bar = date_bars.get(symbol)
            if bar is None:
                continue
            unrealized = (
                (bar.close - position.entry) * position.quantity
                if position.side == "long"
                else (position.entry - bar.close) * position.quantity
            )
            marked_equity += unrealized
        equity_curve.append((date, marked_equity))
        peak = max(peak, marked_equity)
        max_drawdown = max(max_drawdown, (peak - marked_equity) / peak)
        if (day_start - marked_equity) / day_start >= risk.daily_loss_limit:
            halt_date = date
            break
        if max_drawdown >= risk.max_drawdown_halt:
            halt_date = date
            break

    for symbol, position in list(positions.items()):
        bars = markets.get(symbol, [])
        if not bars:
            continue
        exit_bar = (
            next((bar for bar in bars if bar.date == halt_date), bars[-1])
            if halt_date is not None
            else bars[-1]
        )
        slippage = slippage_bps / 10_000
        cost = transaction_cost_bps / 10_000
        realized_exit = exit_bar.close * (1 - slippage if position.side == "long" else 1 + slippage)
        pnl = (
            (realized_exit - position.entry) * position.quantity
            if position.side == "long"
            else (position.entry - realized_exit) * position.quantity
        )
        pnl -= realized_exit * position.quantity * cost
        equity += pnl
        trades.append(
            Trade(
                symbol,
                position.side,
                position.entry_date,
                exit_bar.date,
                position.entry,
                realized_exit,
                position.quantity,
                pnl,
            )
        )

    sharpe = _sharpe_ratio(equity_curve)
    calmar = 0.0 if max_drawdown == 0 else (equity / starting_equity - 1.0) / max_drawdown
    return BacktestResult(
        starting_equity,
        equity,
        equity_curve,
        trades,
        max_drawdown,
        sharpe,
        calmar,
    )
