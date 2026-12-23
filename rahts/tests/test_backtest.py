import unittest

from rahts.backtest import backtest
from rahts.cli import synthetic_market


class BacktestTests(unittest.TestCase):
    def test_synthetic_smoke_backtest(self):
        markets = {"SYNTH": synthetic_market("SYNTH", 42, 100)}
        result = backtest(markets)
        self.assertEqual(result.starting_equity, 100_000)
        self.assertGreater(result.ending_equity, 0)
        self.assertTrue(result.equity_curve)


if __name__ == "__main__":
    unittest.main()
