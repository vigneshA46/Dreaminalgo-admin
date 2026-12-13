import React from "react";
import { Text } from "@mantine/core";
import BacktestRunPage, { ExitCell, PriceTime, SideBadge } from "./BacktestRunPage";
import { HeikinAshiOptionsForm } from "./HeikinAshiOptionsForm";
import { HEIKIN_ASHI_DEFAULT_OPTIONS, heikinAshiOptionsValid } from "./heikinAshiOptions";
import { inr, pnlColor } from "./backtestUtils";

const config = {
  title: "Heikin_ashi_strategy",
  endpoint: "/api/backtest/nifty_heikin_ashi_option_buying",
  subtitle:
    "Intraday option buying on the Heikin Ashi chart of each option (CE and PE): a green candle with open = low buys at the next candle's open (1 lot, one position at a time, strike picked at 09:16). Stop = the low of the last red candle with open = high before it; a later red candle with open = high exits at the next candle's open. Trade start and square-off time, day MTM target / SL. Pick one date or a range.",
  dateRange: true,
  defaultOptions: HEIKIN_ASHI_DEFAULT_OPTIONS,
  OptionsForm: HeikinAshiOptionsForm,
  optionsValid: heikinAshiOptionsValid,

  stats: (day, result) => [
    { label: "Day P&L", value: inr(day.dayPnl), color: pnlColor(day.dayPnl) },
    { label: "CE P&L", value: inr(day.ce.pnl), color: pnlColor(day.ce.pnl) },
    { label: "PE P&L", value: inr(day.pe.pnl), color: pnlColor(day.pe.pnl) },
    { label: "Trades", value: day.totalTrades, sub: `${day.stopLosses} stop loss` },
    {
      label: "Win rate",
      value: `${result.summary?.winRatePct ?? 0}%`,
      sub: `avg win ${inr(result.summary?.avgWin)} · avg loss ${inr(result.summary?.avgLoss)}`,
    },
    { label: "Profit factor", value: result.summary?.profitFactor ?? "-", sub: "before charges and slippage" },
  ],

  tradeColumns: [
    { header: "Side", render: (t) => <SideBadge side={t.side} /> },
    { header: "Strike", render: (t) => <Text size="sm" fw={600}>{t.strike}</Text> },
    { header: "Lot (qty)", render: (t) => `${t.lot} (${t.quantity})` },
    { header: "Entry", render: (t) => <PriceTime price={t.entryPrice} time={t.entryTime} /> },
    { header: "Exit", render: (t) => <PriceTime price={t.exitPrice} time={t.exitTime} /> },
    { header: "Stop loss", align: "right", render: (t) => t.initialStop ?? "-" },
    { header: "Entry reason", wrap: true, render: (t) => <Text size="xs">{t.entryReason}</Text> },
    { header: "Exit type", wrap: true, render: (t) => <ExitCell t={t} /> },
    { header: "Points", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.points)}>{t.points}</Text> },
    { header: "P&L", align: "right", render: (t) => <Text size="sm" fw={700} c={pnlColor(t.pnl)}>{inr(t.pnl)}</Text> },
    { header: "Side P&L", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.sidePnlAfter)}>{inr(t.sidePnlAfter)}</Text> },
  ],
};

const BacktestHeikinAshi = () => <BacktestRunPage config={config} />;

export default BacktestHeikinAshi;
