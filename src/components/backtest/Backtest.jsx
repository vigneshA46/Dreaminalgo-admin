import React from "react";
import { Badge, Box, Card, Group, SimpleGrid, Tabs, Text, ThemeIcon } from "@mantine/core";
import { IconArrowRight, IconChartCandle, IconPlayerPlay, IconUsers } from "@tabler/icons-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import BacktestAccess from "./BacktestAccess";

// one card per strategy that has a backtest API
const strategies = [
  {
    title: "Gann_levels_strategy",
    description:
      "Gann lines from the day's first price (bullish = open + 0.01%, bearish = open - 0.154%). Option based: a candle of the option closing above its own bullish line buys it. Index based: a NIFTY close above the bullish line buys a CE, below the bearish line a PE. Trade target / SL in points, day limits, max trades.",
    tags: ["NIFTY", "Options", "Gann levels"],
    path: "/backtest/gann-levels-strategy",
  },
  {
    title: "VAS_levels_strategy",
    description:
      "ENTRY line = close of the first 5-minute candle (rounded), target / SL 25 points either side. Option based: a candle of the option closing above its own ENTRY buys it. Index based: a NIFTY close above ENTRY buys a CE, below ENTRY a PE. Entry / exit timeframes, close or tick SL, trades per side, max trades, day limits.",
    tags: ["NIFTY", "Options", "VAS levels"],
    path: "/backtest/vas-levels-strategy",
  },
  {
    title: "multi_indicator_holding_strategy",
    description:
      "Signals from the NIFTY chart, trades in options: an EMA 5 / 10 crossover with MACD, Supertrend and RSI agreeing buys a CE or a PE; any one turning opposite exits. Held over days or intraday, lots alternating 2 / 4.",
    tags: ["NIFTY", "Options", "Multi indicator"],
    path: "/backtest/multi-indicator-holding",
  },
  {
    title: "Heikin_ashi_strategy",
    description:
      "NIFTY intraday option buying on the Heikin Ashi candles of the NIFTY index: a green candle buys a CE, a red candle buys a PE. Stop at the signal candle's low / high, moving with each next candle. Timeframe, strike, trade start / square-off time and day MTM limits.",
    tags: ["NIFTY", "Options", "Heikin Ashi"],
    path: "/backtest/heikin-ashi-strategy",
  },
  {
    title: "Reversal_levels_strategy",
    description:
      "NIFTY option buying on support / resistance levels from 4H and 1H swing pivots of the NIFTY index. Bounce, breakout and break-and-retest modes (any combination), separate entry and exit timeframes, EMA / Supertrend confirmation, " +
      "stop beyond the level, index target (next level or R multiple), per-trade SL / target, trailing, re-entry switches, max entries per level / day, lots, no-trade weekdays and day MTM limits.",
    tags: ["NIFTY", "Options", "Support / resistance"],
    path: "/backtest/reversal-levels-strategy",
  },
  {
    title: "Supertrend_strategy",
    description:
      "NIFTY option buying on the Supertrend of the NIFTY index (period / factor are inputs): bullish buys a CE, bearish buys a PE, strike chosen at entry. Candle-close and / or tick entry, optional first-candle-close rule for the first entry, exit when the Supertrend turns, " +
      "per-trade SL and target, trailing, re-entry switches, max trades per day, lots with +N after M stops, no-entry times, no-trade weekdays and day MTM limits.",
    tags: ["NIFTY", "Options", "Supertrend"],
    path: "/backtest/supertrend-strategy",
  },
  {
    title: "Range_tracing_strategy",
    description:
      "NIFTY CE + PE range breakout. The range is drawn once a day from a tracked candle or time window (high / low, open / close or one line). Option charts buy a break above their own range; index mode buys a CE above / a PE below the NIFTY range. " +
      "Candle-close and / or tick entry, stop on the other line or the broken line, per-trade SL and target, lots, trailing, EMA / VWAP confirmation, no-entry times, no-trade weekdays and day limits.",
    tags: ["NIFTY", "Options", "Range breakout"],
    path: "/backtest/range-tracing-strategy",
  },
  {
    title: "Pivot_based_buying_strategy",
    description:
      "NIFTY CE + PE option buying on pivot levels (P, R1–R3, S1–S3) of the previous day or the day before, on the option charts or on the NIFTY chart (close above a pivot buys a CE, below buys a PE). " +
      "Strike by ATM / ITM / LTP, buffer entry, close / tick stop, per-trade SL and target, cumulative side target, lots with +N after every M stops, trailing (points / money / Heikin Ashi), EMA / VWAP confirmation, re-arm and day MTM limits. Defaults = the old cumulative strategy.",
    tags: ["NIFTY", "Options", "1-min data"],
    path: "/backtest/pivot-cumulative-option-buying",
  },
  {
    title: "nifty_option_pivot_buffer",
    description:
      "NIFTY CE + PE option buying, all tick based. Pivot touch arms it, entry at pivot + 25% of the gap to the next pivot, " +
      "target entry + 30% of the gap, SL back at the pivot. 1 lot, same 09:17 selection and strike change.",
    tags: ["NIFTY", "Options", "1-min data"],
    path: "/backtest/nifty-option-pivot-buffer",
  },
  {
    title: "nifty_option_pivot_fixed_target",
    description:
      "NIFTY CE + PE option buying. Same pivot touch and entry as pivot_cumulative (candle close with avg-price rule, " +
      "or tick at pivot + 8). Fixed +10 point target, SL candle close below the pivot. 1 lot.",
    tags: ["NIFTY", "Options", "1-min data"],
    path: "/backtest/nifty-option-pivot-fixed-target",
  },
  {
    title: "nifty_option_level_breakout",
    description:
      "NIFTY ATM CE + PE (strike from the 09:15 close, fixed all day). range = prev-day (H − L) × 26.11%, " +
      "buy above = open + range, targets every range up to T11. 5-min close above buy above → 1 lot. " +
      "The only exit is the Supertrend (10, 3) of the option's 5-min chart turning sell (square off 15:14).",
    tags: ["NIFTY", "Options", "5-min + Supertrend"],
    path: "/backtest/nifty-option-level-breakout",
  },
  {
    title: "nifty_hourly_range_touch",
    description:
      "NIFTY hourly High / Low of the first 5 hours, each traded in the next hour. Line touch + 3-min NIFTY close beyond it " +
      "with avg-price confirmation → ATM CE / PE, 1 lot. SL 3-min close back through the line, cycle limits −₹3,500 / +₹5,000, max 2 entries per cycle.",
    tags: ["NIFTY", "Options", "1-hour + 3-min"],
    path: "/backtest/nifty-hourly-range-touch",
  },
  {
    title: "nifty_hourly_range_touch_1m",
    description:
      "Same as nifty_hourly_range_touch with 1-min NIFTY candles: line touch + 1-min close beyond it with avg-price confirmation → " +
      "ATM CE / PE, 1 lot. SL 1-min close back through the line, cycle limits −₹3,500 / +₹5,000, max 2 entries per cycle.",
    tags: ["NIFTY", "Options", "1-hour + 1-min"],
    path: "/backtest/nifty-hourly-range-touch-1m",
  },
  {
    title: "nifty_hourly_range_touch_custom",
    description:
      "Hourly High / Low touch strategy with your settings: 1 / 3 / 5-min candles, strike (default ITM2), day / cycle SL and profit, trade profit. " +
      "Also exits when NIFTY touches the cycle's other line, which stays armed for the next entry. No entry limit.",
    tags: ["NIFTY", "Options", "Custom settings"],
    path: "/backtest/nifty-hourly-range-touch-custom",
  },
  {
    title: "nifty_hourly_open_close_touch",
    description:
      "Same as nifty_hourly_range_touch_custom, but each hour's range is its Open and Close (upper = larger, lower = smaller) instead of High / Low. " +
      "Your settings: 1 / 3 / 5-min candles, strike, day / cycle SL and profit, trade profit.",
    tags: ["NIFTY", "Options", "Open / Close range"],
    path: "/backtest/nifty-hourly-open-close-touch",
  },
  {
    title: "nifty_futures_pivot_vwap_option_buying",
    description:
      "Low-budget, always 1 lot. 5-min candles of the current-month NIFTY futures with the daily pivot P and the futures' VWAP. CE and PE nearest Rs. 200 picked at 09:20; a close above both buys CE, below both buys PE; exits on a close back through either line. " +
      "One overall MTM of +/-Rs. 3,000 for the day. Runs on the Cloudflare data only (needs NIFTY futures history).",
    tags: ["NIFTY", "Futures signals", "Cloudflare data only"],
    path: "/backtest/nifty-futures-pivot-vwap",
  },
  {
    title: "nifty_first_candle_line_option_buying",
    description:
      "NIFTY option buying on 1-minute data with your settings: timeframe, strike (ATM / ITM / OTM), close or tick based SL, day target and day SL on or off (points or rupees). " +
      "The first candle's close of each option is its reference line; a close above it (with the average price confirming) buys; lots, trade target, re-entry and strike (ATM / ITM / by LTP) are inputs. Everything closes at 15:20.",
    tags: ["NIFTY", "Options", "Custom settings"],
    path: "/backtest/nifty-first-candle-line",
  },
  {
    title: "nifty_rsi_ema_crossover_option_buying",
    description:
      "NIFTY option buying, CE and PE on their own charts. Strike at 09:16 by LTP (nearest 180 by default) or ATM / ITM. After a fresh EMA 9 over EMA 21 crossover, a candle close with RSI above 50 buys 1 lot, once per crossover and only before the reverse crossover. Per-trade target / SL in points (20 / 20), trades per day, day MTM target / SL.",
    tags: ["NIFTY", "Options", "EMA + RSI", "Custom settings"],
    path: "/backtest/nifty-rsi-ema-crossover",
  },
  {
    title: "nifty_range_lines_option_selling",
    description:
      "NIFTY option SELLING from the top / bottom lines of the 09:55-10:00 candle. CE = ATM - 400, PE = ATM + 400 (strike is an input). An index close above the top line (with the average confirming) sells PE, below the bottom line sells CE; bought back when the index closes back over its line. Profit lock (SL 15 / TSL 30 / step 10) and a day target of 38 points, all inputs.",
    tags: ["NIFTY", "Options", "Selling", "Custom settings"],
    path: "/backtest/nifty-range-lines-selling",
  },
  {
    title: "nifty_bearish_breakout_option_buying",
    description:
      "NIFTY CE + PE, each on one strike priced at or just above 200 at 09:30. Latest bearish 15-min candle marks its high; a tick above high + 4 buys 1 lot, " +
      "SL = low of that 15-min candle, then trail on the low − 2 of each completed 5-min Heikin Ashi candle. Fresh bearish candle needed after every exit. Square off 15:14.",
    tags: ["NIFTY", "Options", "15-min + 5-min HA"],
    path: "/backtest/nifty-bearish-breakout-option-buying",
  },  {
    title: "nifty_hull_ma_option_buying",
    description:
      "NIFTY Hull MA (24) on 1 / 3 / 5 / 15-min candles. From 09:30 every colour change is a signal: green buys CE, red buys PE (ATM or ITM1–ITM5), the other side is closed. " +
      "1 lot, optional day MTM target and day MTM SL, square off 15:14.",
    tags: ["NIFTY", "Options", "Hull MA 24"],
    path: "/backtest/nifty-hull-ma-option-buying",
  },  {
    title: "nifty_ema_crossover_retest_option_buying",
    description:
      "NIFTY EMA 5 / EMA 10 crossover with retest on 1 / 3 / 5 / 15-min candles. Crossover → a candle closes beyond EMA 10 → a candle retests EMA 5 → buy CE (bullish) or PE (bearish), ATM or ITM1–ITM4. " +
      "Exit on the reverse crossover. 1 lot, optional day MTM target and day MTM SL, square off 15:14.",
    tags: ["NIFTY", "Options", "EMA 5 / 10"],
    path: "/backtest/nifty-ema-crossover-retest-option-buying",
  },  {
    title: "nifty_ema_supertrend_option_buying",
    description:
      "NIFTY EMA 5 / EMA 10 crossover with retest, filtered by Supertrend (10, 1.5), on 1 / 3 / 5 / 15-min candles. A candle must close beyond EMA 10 and the EMA 5 retest must happen with the Supertrend on the trade's side → buy CE (bullish) or PE (bearish), ATM or ITM1–ITM4. " +
      "Exit when the Supertrend turns against the trade. 1 lot, optional day MTM target and day MTM SL, square off 15:14.",
    tags: ["NIFTY", "Options", "EMA 5 / 10 + Supertrend"],
    path: "/backtest/nifty-ema-supertrend-option-buying",
  },  {
    title: "nifty_ema_supertrend_rejection_option_buying",
    description:
      "NIFTY EMA 5 / EMA 10 crossover with Supertrend (10, 1.5) confirmation, entered on a Supertrend LINE retest with rejection: a candle touches the line and closes on the trade's side of it → buy CE (bullish) or PE (bearish) at the next candle open, ATM or ITM1–ITM4. " +
      "Exit at the close of the candle where the Supertrend turns against the trade. 1 lot, optional day MTM target and day MTM SL, square off 15:14.",
    tags: ["NIFTY", "Options", "Supertrend rejection"],
    path: "/backtest/nifty-ema-supertrend-rejection-option-buying",
  },  {
    title: "nifty_supertrend_ema_buying_1min",
    description:
      "NIFTY option buying on EMA 5 / EMA 10 + Supertrend (10, 1.5) of the index, 1 / 3 / 5 / 15-min candles. First entry needs the close beyond the 09:16 line, later entries only Supertrend + EMA order. " +
      "ITM4, lots 2, 4, 2, 4, half the lots booked at ₹3,000 trade profit, the rest rides till the Supertrend flips. Day MTM target / SL (each on or off), square off 15:14.",
    tags: ["NIFTY", "Options", "EMA 5 / 10 + Supertrend"],
    path: "/backtest/nifty-supertrend-ema-buying-1min",
  },  {
    title: "nifty_sd_fib_buy_above_st",
    description:
      "NIFTY ATM CE + PE, each on its own chart. Levels from a one-year NIFTY daily volatility × the option's 09:15 open; only BUY ABOVE (0.2611 of the 1SD range) trades. " +
      "Entry on a tick through BUY ABOVE + 8 or a 5-min close above it with the option's Supertrend (10, 3) bullish; exits only on Supertrend bearish (5-min close) or 15:14. 1 lot, re-entries, no day limits.",
    tags: ["NIFTY", "Options", "Volatility + Fib", "Supertrend"],
    path: "/backtest/nifty-sd-fib-buy-above-st",
  },




];

const Backtest = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "access" ? "access" : "run";

  return (
    <Box p="md">
      <Text size="xl" fw={700}>
        Backtest
      </Text>
      <Text size="sm" c="dimmed" mb="lg">
        Run a strategy on historical Dhan data, or choose which users can backtest it
      </Text>

      <Tabs value={tab} onChange={(v) => setParams(v === "access" ? { tab: "access" } : {})}>
        <Tabs.List mb="lg">
          <Tabs.Tab value="run" leftSection={<IconPlayerPlay size={16} />}>
            Run backtest
          </Tabs.Tab>
          <Tabs.Tab value="access" leftSection={<IconUsers size={16} />}>
            User access
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="run">
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
            {strategies.map((s) => (
              <Card
                key={s.path}
                withBorder
                radius="md"
                padding="lg"
                style={{ cursor: "pointer" }}
                onClick={() => navigate(s.path)}
              >
                <Group justify="space-between" mb="sm">
                  <ThemeIcon size={42} radius="md" variant="light">
                    <IconChartCandle size={24} />
                  </ThemeIcon>
                  <IconArrowRight size={20} color="gray" />
                </Group>

                <Text fw={600} mb={6} style={{ wordBreak: "break-word" }}>
                  {s.title}
                </Text>
                <Text size="sm" c="dimmed" mb="md">
                  {s.description}
                </Text>

                <Group gap={6}>
                  {s.tags.map((t) => (
                    <Badge key={t} variant="light" size="sm">
                      {t}
                    </Badge>
                  ))}
                </Group>
              </Card>
            ))}
          </SimpleGrid>
        </Tabs.Panel>

        <Tabs.Panel value="access">{tab === "access" && <BacktestAccess />}</Tabs.Panel>
      </Tabs>
    </Box>
  );
};

export default Backtest;
