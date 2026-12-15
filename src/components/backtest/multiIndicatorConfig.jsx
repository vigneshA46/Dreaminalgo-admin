import React from "react";
import { Text } from "@mantine/core";
import { ExitCell, PriceTime, SideBadge } from "./BacktestRunPage";
import { inr, pnlColor } from "./backtestUtils";
import { MultiIndicatorOptionsForm } from "./MultiIndicatorOptionsForm";
import { MIH_DEFAULT_OPTIONS, mihOptionsValid } from "./multiIndicatorOptions";

const holding = (p) => (p ? `${p.side} ${p.strike} · ${p.lot} lot` : "nothing");

export const MULTI_INDICATOR_VIEW = {
  subtitle:
    "Signals from the NIFTY chart, trades in options. An EMA 5 / 10 crossover starts a signal; the option (CE up, PE down) is bought on the first candle close where EMA, MACD (12, 26, 9), Supertrend (10, 1.5) and RSI (50) all agree. Exit when any one of them turns opposite. Positions can be held over days (closed on expiry at the latest) or intraday; lots alternate 2 / 4 on every entry. A held trade is booked on the day it closes.",
  dateRange: true,
  defaultOptions: MIH_DEFAULT_OPTIONS,
  OptionsForm: MultiIndicatorOptionsForm,
  optionsValid: mihOptionsValid,

  stats: (day, result) => [
    { label: "Day P&L (closed)", value: inr(day.dayPnl), color: pnlColor(day.dayPnl) },
    { label: "CE P&L", value: inr(day.ce.pnl), color: pnlColor(day.ce.pnl) },
    { label: "PE P&L", value: inr(day.pe.pnl), color: pnlColor(day.pe.pnl) },
    { label: "Trades closed", value: day.totalTrades, sub: `${day.signalExits || 0} indicator exit · ${day.carriedTrades || 0} from earlier days` },
    { label: "Held overnight", value: holding(day.openPosition), sub: day.openPosition ? `open P&L ${inr(day.openPosition.unrealised)}` : "flat at the close" },
    { label: "Win rate", value: `${result.summary?.winRatePct ?? 0}%`, sub: `avg win ${inr(result.summary?.avgWin)} · avg loss ${inr(result.summary?.avgLoss)}` },
  ],

  tradeColumns: [
    { header: "Side", render: (t) => <SideBadge side={t.side} /> },
    { header: "Strike", render: (t) => <Text size="sm" fw={600}>{t.strike}</Text> },
    { header: "Lot (qty)", render: (t) => `${t.lot} (${t.quantity})` },
    { header: "Entry", render: (t) => <PriceTime price={t.entryPrice} time={t.daysHeld ? `${t.entryDate.slice(5)} ${t.entryTime}` : t.entryTime} /> },
    { header: "Exit", render: (t) => <PriceTime price={t.priceEstimated ? `${t.exitPrice} (est.)` : t.exitPrice} time={t.exitTime} /> },
    { header: "Entry reason", wrap: true, render: (t) => <Text size="xs">{t.entryReason}</Text> },
    { header: "Exit type", wrap: true, render: (t) => <ExitCell t={t} /> },
    { header: "Points", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.points)}>{t.points}</Text> },
    { header: "P&L", align: "right", render: (t) => <Text size="sm" fw={700} c={pnlColor(t.pnl)}>{inr(t.pnl)}</Text> },
  ],
};
