import unittest

from rahts.indicators import ema, rsi, atr


class IndicatorTests(unittest.TestCase):
    def test_ema_stays_within_prices(self):
        result = ema([10, 11, 12, 13], 3)
        self.assertEqual(len(result), 4)
        self.assertGreater(result[-1], result[0])

    def test_rsi_returns_percentage_range(self):
        result = rsi([100 + index for index in range(30)], 14)
        self.assertTrue(all(0 <= value <= 100 for value in result))

    def test_atr_positive(self):
        result = atr([12, 13, 14], [10, 11, 12], [11, 12, 13], 14)
        self.assertTrue(all(value >= 0 for value in result))

    def test_rsi_flat_market_is_neutral(self):
        result = rsi([100] * 20, 14)
        self.assertEqual(result[-1], 50.0)


if __name__ == "__main__":
    unittest.main()
