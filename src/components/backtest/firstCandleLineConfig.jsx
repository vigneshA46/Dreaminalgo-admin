import React from "react";
import { Text } from "@mantine/core";
import { ExitCell, PriceTime, SideBadge } from "./BacktestRunPage";
import { inr, pnlColor } from "./backtestUtils";
import { LineLevelsPanel } from "./LinePanels";
import { LineOptionsForm } from "./LineOptionsForm";
import { LINE_DEFAULT_OPTIONS, lineOptionsValid } from "./lineOptions";

/** Page settings of nifty_first_candle_line_option_buying (title / endpoint / key are added by the page) */
export const FIRST_CANDLE_LINE_VIEW = {
  subtitle:
    "NIFTY option buying on 1-minute data. The first NIFTY candle's close gives ATM (shifted by your strike) for CE and PE, traded independently; the close of each option's first candle is its reference line. " +
    "A candle closing above the line with the average price above the line and below the close buys, filled at the next candle. Exit on a candle close below the line or a tick down to it. " +
    "Re-entries (can be switched off); lots start at your size and can grow after losing stops; optional trade target (fixed or recover earlier losses); day target / SL can be switched on or off (points or rupees); everything closes at 15:20. Pick one date or a range.",
  dateRange: true,
  defaultOptions: LINE_DEFAULT_OPTIONS,
  OptionsForm: LineOptionsForm,
  optionsValid: lineOptionsValid,

  stats: (day, result) => [
    { label: "Day P&L", value: inr(day.dayPnl), color: pnlColor(day.dayPnl), sub: day.closeReason },
    { label: "CE P&L", value: inr(day.ce.pnl), color: pnlColor(day.ce.pnl) },
    { label: "PE P&L", value: inr(day.pe.pnl), color: pnlColor(day.pe.pnl) },
    { label: "Trades", value: day.totalTrades, sub: `most lots in a trade: ${Math.max(0, ...day.trades.map((t) => t.lot))}` },
    {
      label: "Win rate",
      value: `${result.summary?.winRatePct ?? 0}%`,
      sub: `avg win ${inr(result.summary?.avgWin)} · avg loss ${inr(result.summary?.avgLoss)}`,
    },
    { label: "Points", value: `${Math.round(day.trades.reduce((a, t) => a + t.points, 0) * 100) / 100}`, sub: "price points over all trades" },
  ],

  tradeColumns: [
    { header: "Side", render: (t) => <SideBadge side={t.side} /> },
    {
      header: "Strike",
      render: (t) => (
        <>
          <Text size="sm" fw={600}>
            {t.strike}
          </Text>
          {t.strikeType && t.strikeType !== "ATM" && (
            <Text size="xs" c="dimmed">
              {t.strikeType}
            </Text>
          )}
        </>
      ),
    },
    { header: "Lots", align: "right", render: (t) => <Text size="sm" fw={600}>{t.lot}</Text> },
    { header: "Entry", render: (t) => <PriceTime price={t.entryPrice} time={t.entryTime} /> },
    { header: "Exit", render: (t) => <PriceTime price={t.exitPrice} time={t.exitTime} /> },
    {
      header: "Line / signal",
      render: (t) => (
        <>
          <Text size="sm">line {t.line}</Text>
          <Text size="xs" c="dimmed">
            close {t.signal?.close} · avg {t.signal?.avg}
          </Text>
        </>
      ),
    },
    { header: "Exit type", wrap: true, render: (t) => <ExitCell t={t} /> },
    { header: "Points", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.points)}>{t.points}</Text> },
    { header: "P&L", align: "right", render: (t) => <Text size="sm" fw={700} c={pnlColor(t.pnl)}>{inr(t.pnl)}</Text> },
  ],

  extraPanels: (day) => <LineLevelsPanel day={day} />,
};
