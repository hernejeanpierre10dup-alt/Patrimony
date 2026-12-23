from typing import Iterable, Sequence


def ema(values: Sequence[float], period: int) -> list[float]:
    if period < 1:
        raise ValueError("period must be positive")
    if not values:
        return []
    alpha = 2.0 / (period + 1)
    result = [float(values[0])]
    for value in values[1:]:
        result.append(alpha * float(value) + (1 - alpha) * result[-1])
    return result


def rsi(values: Sequence[float], period: int = 14) -> list[float]:
    if period < 1:
        raise ValueError("period must be positive")
    if not values:
        return []
    output = [50.0] * len(values)
    gains = []
    losses = []
    for previous, current in zip(values, values[1:]):
        change = float(current) - float(previous)
        gains.append(max(change, 0.0))
        losses.append(max(-change, 0.0))
    if not gains:
        return output
    if len(gains) < period:
        avg_gain = sum(gains) / len(gains)
        avg_loss = sum(losses) / len(losses)
        if avg_gain == 0 and avg_loss == 0:
            output[-1] = 50.0
        elif avg_loss == 0:
            output[-1] = 100.0
        else:
            rs = avg_gain / avg_loss
            output[-1] = 100.0 - (100.0 / (1.0 + rs))
        return output

    avg_gain = sum(gains[:period]) / period
    avg_loss = sum(losses[:period]) / period
    if avg_gain == 0 and avg_loss == 0:
        output[period] = 50.0
    elif avg_loss == 0:
        output[period] = 100.0
    else:
        rs = avg_gain / avg_loss
        output[period] = 100.0 - (100.0 / (1.0 + rs))
    for index in range(period, len(gains)):
        avg_gain = (avg_gain * (period - 1) + gains[index]) / period
        avg_loss = (avg_loss * (period - 1) + losses[index]) / period
        if avg_gain == 0 and avg_loss == 0:
            output[index + 1] = 50.0
        elif avg_loss == 0:
            output[index + 1] = 100.0
        else:
            rs = avg_gain / avg_loss
            output[index + 1] = 100.0 - (100.0 / (1.0 + rs))
    return output


def true_range(high: Sequence[float], low: Sequence[float], close: Sequence[float]) -> list[float]:
    if not (len(high) == len(low) == len(close)):
        raise ValueError("high, low and close must have equal lengths")
    result: list[float] = []
    for index in range(len(close)):
        if index == 0:
            result.append(float(high[index]) - float(low[index]))
            continue
        result.append(
            max(
                float(high[index]) - float(low[index]),
                abs(float(high[index]) - float(close[index - 1])),
                abs(float(low[index]) - float(close[index - 1])),
            )
        )
    return result


def atr(high: Sequence[float], low: Sequence[float], close: Sequence[float], period: int = 14) -> list[float]:
    if period < 1:
        raise ValueError("period must be positive")
    tr = true_range(high, low, close)
    if not tr:
        return []
    output = [tr[0]]
    for index in range(1, len(tr)):
        output.append((output[-1] * (period - 1) + tr[index]) / period)
    return output
