import React from "react";
import { Text } from "@mantine/core";
import { ExitCell, PriceTime, SideBadge } from "./BacktestRunPage";
import { inr, isGoldMarket, pnlColor } from "./backtestUtils";
import { GannOptionsForm } from "./GannOptionsForm";
import { GANN_DEFAULT_OPTIONS, gannOptionsValid } from "./gannOptions";

const lines = (day) => {
  const L = day.levels || {};
  if (L.index) return { value: `${L.index.bullish} / ${L.index.bearish}`, sub: `${isGoldMarket() ? "Gold" : "NIFTY"} open ${L.index.base} · bullish / bearish` };
  if (L.CE) return { value: `${isGoldMarket() ? "BUY" : "CE"} ${L.CE.bullish}`, sub: `${isGoldMarket() ? "SELL" : "PE"} ${L.PE?.bullish} · bullish lines` };
  return { value: "-", sub: "" };
};

export const GANN_VIEW = {
  subtitle:
    "Gann lines from the day's first price: GANN BULLISH = open + 0.01%, GANN BEARISH = open - 0.154%. Option based: at 09:16 the CE and PE strikes are picked and a candle of the option closing above its own bullish line buys it. Index based: a NIFTY candle closing above the bullish line buys a CE, below the bearish line buys a PE. Trade target / SL are option points from the entry; plus day profit / SL and max trades per day. Optional entry confirmations (Supertrend, EMA) and a day-open rule for later entries. Option based runs also show the NIFTY chart with its own Gann lines for reference. Square off 15:14.",
  goldSubtitle:
    "Gann lines from the day's first price in your trading window: GANN BULLISH = open + 0.01%, GANN BEARISH = open - 0.154%. Gold based: a gold candle closing above the bullish line buys, below the bearish line sells (one position at a time). Side based: each side (BUY gold, SELL = mirrored gold) on its own chart, a close above its own bullish line enters. Trade target / SL are price points from the entry; plus day profit / SL and max trades per day. Optional entry confirmations (Supertrend, EMA) and a day-open rule for later entries. Everything is closed at the window end. Results in USD.",
  goldHideColumns: ["Strike"],
  dateRange: true,
  defaultOptions: GANN_DEFAULT_OPTIONS,
  OptionsForm: GannOptionsForm,
  optionsValid: gannOptionsValid,

  stats: (day, result) => [
    { label: "Day P&L", value: inr(day.dayPnl), color: pnlColor(day.dayPnl) },
    { label: isGoldMarket() ? "BUY P&L" : "CE P&L", value: inr(day.ce.pnl), color: pnlColor(day.ce.pnl) },
    { label: isGoldMarket() ? "SELL P&L" : "PE P&L", value: inr(day.pe.pnl), color: pnlColor(day.pe.pnl) },
    { label: "Trades", value: day.totalTrades, sub: `${day.targetExits || 0} target · ${day.slExits || 0} SL` },
    { label: "Gann lines", ...lines(day) },
    { label: "Win rate", value: `${result.summary?.winRatePct ?? 0}%`, sub: `avg win ${inr(result.summary?.avgWin)} · avg loss ${inr(result.summary?.avgLoss)}` },
  ],

  tradeColumns: [
    { header: "Side", render: (t) => <SideBadge side={t.side} /> },
    { header: "Strike", render: (t) => <Text size="sm" fw={600}>{t.strike}</Text> },
    { header: "Lot (qty)", render: (t) => `${t.lot} (${t.quantity})` },
    { header: "Entry", render: (t) => <PriceTime price={t.entryPrice} time={t.entryTime} /> },
    { header: "Exit", render: (t) => <PriceTime price={t.exitPrice} time={t.exitTime} /> },
    { header: "Entry reason", wrap: true, render: (t) => <Text size="xs">{t.entryReason}</Text> },
    { header: "Exit type", wrap: true, render: (t) => <ExitCell t={t} /> },
    { header: "Points", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.points)}>{t.points}</Text> },
    { header: "P&L", align: "right", render: (t) => <Text size="sm" fw={700} c={pnlColor(t.pnl)}>{inr(t.pnl)}</Text> },
    { header: "Side P&L", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.sidePnlAfter)}>{inr(t.sidePnlAfter)}</Text> },
  ],
};
