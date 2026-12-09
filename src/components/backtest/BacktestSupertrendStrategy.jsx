import React from "react";
import { Text } from "@mantine/core";
import BacktestRunPage, { ExitCell, PriceTime, SideBadge } from "./BacktestRunPage";
import { SupertrendOptionsForm } from "./SupertrendOptionsForm";
import { SUPERTREND_DEFAULT_OPTIONS, supertrendOptionsValid } from "./supertrendOptions";
import { inr, pnlColor } from "./backtestUtils";

const config = {
  title: "Supertrend_strategy",
  endpoint: "/api/backtest/nifty_supertrend_option_buying",
  subtitle:
    "Supertrend (period / factor are inputs) of the NIFTY index on 1 / 3 / 5 / 15-min candles: bullish buys a CE, bearish buys a PE (strike chosen at entry: ATM / ITM / OTM / LTP). Entry on a candle close and / or a tick through the Supertrend line; an optional first-entry rule (the close beyond the first candle's close); exit when the Supertrend turns. Per-trade SL and target (points or money, fixed or recover loss), trailing (points / money / Heikin Ashi), re-entry switches after a stop / target, max trades per day, lots (+N after M stops or targets), no-entry time ranges, no-trade weekdays and day MTM target / SL. Pick one date or a range.",
  dateRange: true,
  defaultOptions: SUPERTREND_DEFAULT_OPTIONS,
  OptionsForm: SupertrendOptionsForm,
  optionsValid: supertrendOptionsValid,

  stats: (day, result) => [
    { label: "Day P&L", value: inr(day.dayPnl), color: pnlColor(day.dayPnl) },
    { label: "CE P&L", value: inr(day.ce.pnl), color: pnlColor(day.ce.pnl) },
    { label: "PE P&L", value: inr(day.pe.pnl), color: pnlColor(day.pe.pnl) },
    { label: "Trades", value: day.totalTrades, sub: `${day.supertrendExits || 0} Supertrend · ${day.targets} target${day.trailExits || day.tradeStops ? ` · ${(day.trailExits || 0) + (day.tradeStops || 0)} trail / trade SL` : ""}` },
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
    { header: "Entry type", render: (t) => <Text size="xs">{t.entryType === "TICK" ? "tick" : "candle close"}</Text> },
    { header: "Entry reason", wrap: true, render: (t) => <Text size="xs">{t.entryReason}</Text> },
    { header: "Exit type", wrap: true, render: (t) => <ExitCell t={t} /> },
    { header: "Points", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.points)}>{t.points}</Text> },
    { header: "P&L", align: "right", render: (t) => <Text size="sm" fw={700} c={pnlColor(t.pnl)}>{inr(t.pnl)}</Text> },
    { header: "Side P&L", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.sidePnlAfter)}>{inr(t.sidePnlAfter)}</Text> },
  ],
};

const BacktestSupertrendStrategy = () => <BacktestRunPage config={config} />;

export default BacktestSupertrendStrategy;
