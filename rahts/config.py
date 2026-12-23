from dataclasses import dataclass


@dataclass(frozen=True)
class RiskConfig:
    risk_per_trade: float = 0.01
    max_combined_open_risk: float = 0.04
    max_gross_leverage: float = 2.0
    max_positions: int = 5
    daily_loss_limit: float = 0.04
    max_drawdown_halt: float = 0.25
    reward_to_risk: float = 2.0


@dataclass(frozen=True)
class StrategyConfig:
    fast_ema: int = 20
    slow_ema: int = 50
    rsi_period: int = 14
    rsi_oversold: float = 30.0
    rsi_overbought: float = 70.0
    breakout_period: int = 20
    atr_period: int = 14
    atr_stop_multiplier: float = 2.0

