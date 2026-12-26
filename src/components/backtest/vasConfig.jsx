import React from "react";
import { Text } from "@mantine/core";
import { ExitCell, PriceTime, SideBadge } from "./BacktestRunPage";
import { inr, isGoldMarket, pnlColor } from "./backtestUtils";
import { VasOptionsForm } from "./VasOptionsForm";
import { VAS_DEFAULT_OPTIONS, vasOptionsValid } from "./vasOptions";

const lines = (day) => {
  const L = day.levels || {};
  if (L.index) return { value: `${L.index.entry}`, sub: `${isGoldMarket() ? "Gold" : "NIFTY"} ENTRY · tgt ${L.index.target ?? "-"} / sl ${L.index.sl ?? "-"} (CE side)` };
  if (L.CE) return { value: `${isGoldMarket() ? "BUY" : "CE"} ${L.CE.entry}`, sub: `${isGoldMarket() ? "SELL" : "PE"} ${L.PE?.entry} · ENTRY lines` };
  return { value: "-", sub: "" };
};

export const VAS_VIEW = {
  subtitle:
    "Lines from the first 5-minute candle (09:15-09:20): ENTRY = its close rounded, target = ENTRY + points, SL = ENTRY - points (25 / 25 in the indicator). Option based: at 09:16 the CE and PE strikes are picked and an option candle closing above its own ENTRY buys it. Index based: a NIFTY candle closing above ENTRY buys a CE, below ENTRY buys a PE (target / SL in NIFTY points). Target is a tick; the SL is a candle close (exit timeframe) or a tick. Optional: trailing SL, point based entry / exit, retest entry, entry confirmations (Supertrend, EMA) and a day-open rule for later entries. Plus trades per side, max trades per day and day profit / SL. Option based runs also show the NIFTY chart with its own lines for reference. Square off 15:14.",
  goldSubtitle:
    "Lines from the first 5-minute candle of your trading window: ENTRY = its close rounded, target = ENTRY + points, SL = ENTRY - points. Gold based: a gold candle closing above ENTRY buys, below ENTRY sells (target / SL in gold points, one position at a time). Side based: each side (BUY gold, SELL = mirrored gold) has its own lines and a close above its ENTRY enters it. Target is a tick; the SL is a candle close (exit timeframe) or a tick. Optional: trailing SL, point based entry / exit, retest entry, entry confirmations (Supertrend, EMA) and a day-open rule for later entries. Plus trades per side, max trades per day and day profit / SL. Everything is closed at the window end. Results in USD.",
  goldHideColumns: ["Strike"],
  dateRange: true,
  defaultOptions: VAS_DEFAULT_OPTIONS,
  OptionsForm: VasOptionsForm,
  optionsValid: vasOptionsValid,

  stats: (day, result) => [
    { label: "Day P&L", value: inr(day.dayPnl), color: pnlColor(day.dayPnl) },
    { label: isGoldMarket() ? "BUY P&L" : "CE P&L", value: inr(day.ce.pnl), color: pnlColor(day.ce.pnl) },
    { label: isGoldMarket() ? "SELL P&L" : "PE P&L", value: inr(day.pe.pnl), color: pnlColor(day.pe.pnl) },
    { label: "Trades", value: day.totalTrades, sub: `${day.targetExits || 0} target · ${day.slExits || 0} SL${day.trailExits ? ` · ${day.trailExits} trail` : ""}` },
    { label: "VAS lines", ...lines(day) },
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
