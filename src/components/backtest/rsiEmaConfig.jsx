import React from "react";
import { Text } from "@mantine/core";
import { ExitCell, PriceTime, SideBadge } from "./BacktestRunPage";
import { inr, pnlColor } from "./backtestUtils";
import { RsiEmaCandlesPanel, RsiEmaStrikesPanel } from "./RsiEmaPanels";
import { RsiEmaOptionsForm } from "./RsiEmaOptionsForm";
import { RSI_EMA_DEFAULT_OPTIONS, rsiEmaOptionsValid } from "./rsiEmaOptions";

/** Page settings of nifty_rsi_ema_crossover_option_buying (title / endpoint / key are added by the page) */
export const RSI_EMA_VIEW = {
  subtitle:
    "NIFTY option buying, CE and PE on their own charts. At 09:16 the strike is picked by LTP (nearest ₹180 by default) or ATM / ITM. After a fresh EMA 9 over EMA 21 crossover, a candle close with RSI above 50 (the crossover candle counts) buys 1 lot, only before the reverse crossover and once per crossover. " +
    "Per-trade target / SL in points (20 / 20 by default), trades per day, day MTM target / SL in points or rupees; everything closes at 15:14. Pick one date or a range.",
  dateRange: true,
  defaultOptions: RSI_EMA_DEFAULT_OPTIONS,
  OptionsForm: RsiEmaOptionsForm,
  optionsValid: rsiEmaOptionsValid,

  stats: (day, result) => [
    { label: "Day P&L", value: inr(day.dayPnl), color: pnlColor(day.dayPnl), sub: day.closeReason },
    { label: "CE P&L", value: inr(day.ce.pnl), color: pnlColor(day.ce.pnl) },
    { label: "PE P&L", value: inr(day.pe.pnl), color: pnlColor(day.pe.pnl) },
    { label: "Trades", value: day.totalTrades },
    {
      label: "Win rate",
      value: `${result.summary?.winRatePct ?? 0}%`,
      sub: `avg win ${inr(result.summary?.avgWin)} · avg loss ${inr(result.summary?.avgLoss)}`,
    },
    { label: "Points", value: `${Math.round(day.trades.reduce((a, t) => a + t.points, 0) * 100) / 100}`, sub: "price points over all trades" },
  ],

  tradeColumns: [
    { header: "Side", render: (t) => <SideBadge side={t.side} /> },
    { header: "Strike", render: (t) => <Text size="sm" fw={600}>{t.strike}</Text> },
    { header: "Entry", render: (t) => <PriceTime price={t.entryPrice} time={t.entryTime} /> },
    { header: "Exit", render: (t) => <PriceTime price={t.exitPrice} time={t.exitTime} /> },
    {
      header: "Signal",
      render: (t) => (
        <>
          <Text size="sm">
            EMA {t.signal?.ema9} / {t.signal?.ema21}
          </Text>
          <Text size="xs" c="dimmed">
            RSI {t.signal?.rsi}
          </Text>
        </>
      ),
    },
    { header: "Exit type", wrap: true, render: (t) => <ExitCell t={t} /> },
    { header: "Points", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.points)}>{t.points}</Text> },
    { header: "P&L", align: "right", render: (t) => <Text size="sm" fw={700} c={pnlColor(t.pnl)}>{inr(t.pnl)}</Text> },
    { header: "Side P&L", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.sidePnlAfter)}>{inr(t.sidePnlAfter)}</Text> },
  ],

  extraPanels: (day) => <RsiEmaStrikesPanel day={day} />,
  bottomPanels: (day, result) => <RsiEmaCandlesPanel rows={day.indicatorRows} trades={day.trades} timeframe={result.params?.candleMinutes} warmup={day.warmup} />,
};
