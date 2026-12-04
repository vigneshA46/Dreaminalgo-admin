import React from "react";
import { Text } from "@mantine/core";
import BacktestRunPage, { ExitCell, PriceTime, SideBadge } from "./BacktestRunPage";
import { PivotBasedOptionsForm } from "./PivotBasedOptionsForm";
import { PIVOT_BASED_DEFAULT_OPTIONS, pivotBasedOptionsValid } from "./pivotBasedOptions";
import { inr, pnlColor } from "./backtestUtils";

const config = {
  title: "Pivot_based_buying_strategy",
  subtitle:
    "Pivot option buying on the previous day's (or the day before's) pivot levels P, R1–R3, S1–S3. Trade the options on their own charts, or take the signals from the NIFTY chart (close above a pivot buys a CE, close below buys a PE). Settings: candle timeframe, strike (ATM / ITM / OTM or by LTP), strike change, pivot buffer entry, close / tick stop loss, per-trade SL and target (fixed or recover loss), cumulative side target, re-arm, lots (start, max, +N after every M stops), trailing SL (points, money or Heikin Ashi), EMA / VWAP confirmation and day MTM target / SL. The defaults are the old cumulative strategy. Pick one date or a range.",
  endpoint: "/api/backtest/pivot_option_buying_cum",
  dateRange: true,
  defaultOptions: PIVOT_BASED_DEFAULT_OPTIONS,
  OptionsForm: PivotBasedOptionsForm,
  optionsValid: pivotBasedOptionsValid,

  stats: (day, result) => [
    { label: "Day P&L", value: inr(day.dayPnl), color: pnlColor(day.dayPnl) },
    { label: "CE P&L", value: inr(day.ce.pnl), color: pnlColor(day.ce.pnl) },
    { label: "PE P&L", value: inr(day.pe.pnl), color: pnlColor(day.pe.pnl) },
    { label: "Trades", value: day.totalTrades, sub: `${day.targets} target · ${day.stopLosses} pivot SL${day.trailExits || day.tradeStops ? ` · ${(day.trailExits || 0) + (day.tradeStops || 0)} trail / trade SL` : ""}` },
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
    { header: "Pivot", render: (t) => t.pivot },
    { header: "Entry", render: (t) => <Text size="xs">{t.entryType === "TICK" ? "tick" : "candle close"}</Text> },
    { header: "Entry reason", wrap: true, render: (t) => <Text size="xs">{t.entryReason}</Text> },
    { header: "Exit type", wrap: true, render: (t) => <ExitCell t={t} /> },
    { header: "Points", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.points)}>{t.points}</Text> },
    { header: "P&L", align: "right", render: (t) => <Text size="sm" fw={700} c={pnlColor(t.pnl)}>{inr(t.pnl)}</Text> },
    { header: "Side P&L", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.sidePnlAfter)}>{inr(t.sidePnlAfter)}</Text> },
  ],
};

const BacktestPivotCum = () => <BacktestRunPage config={config} />;

export default BacktestPivotCum;
