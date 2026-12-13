import React from "react";
import { Text } from "@mantine/core";
import BacktestRunPage, { ExitCell, PriceTime, SideBadge } from "./BacktestRunPage";
import { RangeTracingOptionsForm } from "./RangeTracingOptionsForm";
import { RANGE_TRACING_DEFAULT_OPTIONS, rangeTracingOptionsValid } from "./rangeTracingOptions";
import { RangePanel } from "./RangePanel";
import { inr, pnlColor } from "./backtestUtils";

const config = {
  title: "Range_tracing_strategy",
  endpoint: "/api/backtest/range_tracing_strategy",
  subtitle:
    "Range breakout on CE / PE options. The range is drawn once a day from a candle (start + timeframe) or a time window, from its high / low, open / close or a single value (close, open, high, low); nothing trades before it is complete. Option mode: each option on its own chart, buying a break above its range. Index mode: a break above the NIFTY range buys a CE, a break below buys a PE (strike chosen at entry). Normal or Heikin Ashi candles (or no range: the candle colour alone). Entry on a candle close and / or a tick beyond the line (buffer), stop on the other line or the broken line (close / tick), per-trade SL and target (fixed or recover loss), re-arm, lots (+N after M stops or targets), trailing (points / money / Heikin Ashi), Supertrend / RSI / Hull / EMA / VWAP confirmation, candle-low trailing, colour change exit, per-side limits, trade start / square-off time, no-entry time ranges, no-trade weekdays and day MTM target / SL. Pick one date or a range.",
  dateRange: true,
  defaultOptions: RANGE_TRACING_DEFAULT_OPTIONS,
  OptionsForm: RangeTracingOptionsForm,
  optionsValid: rangeTracingOptionsValid,

  stats: (day, result) => [
    { label: "Day P&L", value: inr(day.dayPnl), color: pnlColor(day.dayPnl) },
    { label: "CE P&L", value: inr(day.ce.pnl), color: pnlColor(day.ce.pnl) },
    { label: "PE P&L", value: inr(day.pe.pnl), color: pnlColor(day.pe.pnl) },
    { label: "Trades", value: day.totalTrades, sub: `${day.targets} target · ${day.stopLosses} range SL${day.colourExits ? ` · ${day.colourExits} colour` : ""}${day.trailExits || day.tradeStops ? ` · ${(day.trailExits || 0) + (day.tradeStops || 0)} trail / trade SL` : ""}` },
    {
      label: "Win rate",
      value: `${result.summary?.winRatePct ?? 0}%`,
      sub: `avg win ${inr(result.summary?.avgWin)} · avg loss ${inr(result.summary?.avgLoss)}`,
    },
    { label: "Max lot", value: result.summary?.maxLotUsed ?? "-", sub: `profit factor ${result.summary?.profitFactor ?? "-"}` },
  ],

  tradeColumns: [
    { header: "Side", render: (t) => <SideBadge side={t.side} /> },
    { header: "Strike", render: (t) => <Text size="sm" fw={600}>{t.strike}</Text> },
    { header: "Lot (qty)", render: (t) => `${t.lot} (${t.quantity})` },
    { header: "Entry", render: (t) => <PriceTime price={t.entryPrice} time={t.entryTime} /> },
    { header: "Exit", render: (t) => <PriceTime price={t.exitPrice} time={t.exitTime} /> },
    { header: "Line", render: (t) => t.pivot },
    { header: "Stop line", render: (t) => <Text size="xs">{t.slLine ?? "-"}</Text> },
    { header: "Entry", render: (t) => <Text size="xs">{t.entryType === "TICK" ? "tick" : "candle close"}</Text> },
    { header: "Entry reason", wrap: true, render: (t) => <Text size="xs">{t.entryReason}</Text> },
    { header: "Exit type", wrap: true, render: (t) => <ExitCell t={t} /> },
    { header: "Points", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.points)}>{t.points}</Text> },
    { header: "P&L", align: "right", render: (t) => <Text size="sm" fw={700} c={pnlColor(t.pnl)}>{inr(t.pnl)}</Text> },
    { header: "Side P&L", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.sidePnlAfter)}>{inr(t.sidePnlAfter)}</Text> },
  ],

  extraPanels: (day) => <RangePanel range={day.range} />,
};

const BacktestRangeTracing = () => <BacktestRunPage config={config} />;

export default BacktestRangeTracing;
