# RAHTS Starter v0.1

A Python research prototype for multi-market, hybrid momentum/mean-reversion
trading experiments.

## Run

```bash
python3 -m rahts.cli --equity 100000 --seed 42
```

## Test

```bash
python3 -m unittest discover -s rahts/tests -v
```

## Modules

- `config.py`: strategy and risk parameters
- `indicators.py`: EMA, RSI, ATR and true range
- `strategy.py`: trend, breakout and mean-reversion signals
- `backtest.py`: portfolio simulation, trade accounting and performance metrics
- `cli.py`: synthetic smoke-test runner

The included configuration is experimental and intentionally aggressive. It is
not suitable for live trading. The current backtester is a daily-bar research
prototype and does not normalize instrument currencies or contract specifications.
