import React from "react";
import { Badge, Text } from "@mantine/core";
import { ExitCell, PriceTime, SideBadge } from "./BacktestRunPage";
import { inr, pnlColor } from "./backtestUtils";
import { RangeLinesPanel } from "./RangeLinesPanels";
import { RangeLinesOptionsForm } from "./RangeLinesOptionsForm";
import { RANGE_LINES_DEFAULT_OPTIONS, rangeLinesOptionsValid } from "./rangeLinesOptions";

/** Page settings of nifty_range_lines_option_selling (title / endpoint / key are added by the page) */
export const RANGE_LINES_VIEW = {
  subtitle:
    "NIFTY option SELLING. The 5-min NIFTY candle 09:55–10:00 gives a top line (larger of open / close), a bottom line and the ATM; CE = ATM − 400, PE = ATM + 400 (the strike is an input). " +
    "From 10:01 an index candle closing above the top line (average between the line and the close) sells the PE, one closing below the bottom line sells the CE; bought back when the index closes back over its line. " +
    "Profit lock: nothing until the price falls 30 points, then the SL locks 15 points and both trail in steps of 10. Day target 38 points (points or rupees, day SL optional). Pick one date or a range.",
  dateRange: true,
  defaultOptions: RANGE_LINES_DEFAULT_OPTIONS,
  OptionsForm: RangeLinesOptionsForm,
  optionsValid: rangeLinesOptionsValid,

  stats: (day, result) => [
    { label: "Day P&L", value: inr(day.dayPnl), color: pnlColor(day.dayPnl), sub: day.closeReason },
    { label: "CE P&L", value: inr(day.ce.pnl), color: pnlColor(day.ce.pnl), sub: "sold CE" },
    { label: "PE P&L", value: inr(day.pe.pnl), color: pnlColor(day.pe.pnl), sub: "sold PE" },
    { label: "Trades", value: day.totalTrades },
    {
      label: "Win rate",
      value: `${result.summary?.winRatePct ?? 0}%`,
      sub: `avg win ${inr(result.summary?.avgWin)} · avg loss ${inr(result.summary?.avgLoss)}`,
    },
    { label: "Points", value: `${Math.round(day.trades.reduce((a, t) => a + t.points, 0) * 100) / 100}`, sub: "points gained over all trades" },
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
          <Badge size="xs" variant="light" color="grape">
            SELL
          </Badge>
        </>
      ),
    },
    { header: "Sold", render: (t) => <PriceTime price={t.entryPrice} time={t.entryTime} /> },
    { header: "Bought back", render: (t) => <PriceTime price={t.exitPrice} time={t.exitTime} /> },
    {
      header: "Line / signal",
      render: (t) => (
        <>
          <Text size="sm">
            {t.pivot === "TOP_LINE" ? "top" : "bottom"} {t.line}
          </Text>
          <Text size="xs" c="dimmed">
            close {t.signal?.close} · avg {t.signal?.avg}
          </Text>
        </>
      ),
    },
    {
      header: "Profit lock",
      render: (t) => (
        <Text size="xs" c="dimmed">
          {t.trailActive ? `active, ${t.trailSteps} step${t.trailSteps === 1 ? "" : "s"}` : "not reached"}
        </Text>
      ),
    },
    { header: "Exit type", wrap: true, render: (t) => <ExitCell t={t} /> },
    { header: "Points", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.points)}>{t.points}</Text> },
    { header: "P&L", align: "right", render: (t) => <Text size="sm" fw={700} c={pnlColor(t.pnl)}>{inr(t.pnl)}</Text> },
    { header: "Side P&L", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.sidePnlAfter)}>{inr(t.sidePnlAfter)}</Text> },
  ],

  extraPanels: (day) => <RangeLinesPanel day={day} />,
};
