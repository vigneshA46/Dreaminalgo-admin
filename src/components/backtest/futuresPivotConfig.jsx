import React from "react";
import { Text } from "@mantine/core";
import { ExitCell, PriceTime, SideBadge } from "./BacktestRunPage";
import { inr, pnlColor } from "./backtestUtils";
import { FuturesLevelsPanel } from "./FuturesPanels";

/** Page settings of nifty_futures_pivot_vwap_option_buying (runs on the Cloudflare data only: needs NIFTY futures history) */
export const FUTURES_PIVOT_VWAP_VIEW = {
  subtitle:
    "Low-budget, always 1 lot. Signals from 5-min candles of the current-month NIFTY futures with two lines: the daily pivot P and the futures' VWAP. At 09:20 the CE and PE nearest ₹200 are picked for the day. " +
    "A close above both buys CE (exits on a later close below either), a close below both buys PE (exits on a later close above either). One overall MTM for both legs: +₹3,000 or −₹3,000 closes everything for the day; open trades close at 15:14. " +
    "Runs on the Cloudflare data only (it needs NIFTY futures history). Pick one date or a range.",
  dateRange: true,
  cloudflareOnly: true,
  needsFutures: true,

  stats: (day, result) => [
    { label: "Day P&L", value: inr(day.dayPnl), color: pnlColor(day.dayPnl), sub: day.closeReason },
    { label: "CE P&L", value: inr(day.ce.pnl), color: pnlColor(day.ce.pnl) },
    { label: "PE P&L", value: inr(day.pe.pnl), color: pnlColor(day.pe.pnl) },
    { label: "Trades", value: day.totalTrades, sub: `${day.trades.filter((t) => t.exitType === "SIGNAL").length} closed on a signal` },
    {
      label: "Win rate",
      value: `${result.summary?.winRatePct ?? 0}%`,
      sub: `avg win ${inr(result.summary?.avgWin)} · avg loss ${inr(result.summary?.avgLoss)}`,
    },
  ],

  tradeColumns: [
    { header: "Side", render: (t) => <SideBadge side={t.side} /> },
    { header: "Strike", render: (t) => <Text size="sm" fw={600}>{t.strike}</Text> },
    { header: "Entry", render: (t) => <PriceTime price={t.entryPrice} time={t.entryTime} /> },
    { header: "Exit", render: (t) => <PriceTime price={t.exitPrice} time={t.exitTime} /> },
    {
      header: "Entry signal",
      render: (t) => (
        <>
          <Text size="sm">futures close {t.signal?.futuresClose}</Text>
          <Text size="xs" c="dimmed">
            P {t.signal?.pivot} · VWAP {t.signal?.vwap}
          </Text>
        </>
      ),
    },
    { header: "Exit type", wrap: true, render: (t) => <ExitCell t={t} /> },
    { header: "P&L", align: "right", render: (t) => <Text size="sm" fw={700} c={pnlColor(t.pnl)}>{inr(t.pnl)}</Text> },
  ],

  extraPanels: (day) => <FuturesLevelsPanel day={day} />,
};
