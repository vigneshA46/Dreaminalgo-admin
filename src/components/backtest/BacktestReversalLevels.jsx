import React from "react";
import { Badge, Text } from "@mantine/core";
import BacktestRunPage, { ExitCell, PriceTime, SideBadge } from "./BacktestRunPage";
import { ReversalLevelsOptionsForm } from "./ReversalLevelsOptionsForm";
import { REVERSAL_LEVELS_DEFAULT_OPTIONS, reversalLevelsOptionsValid } from "./reversalLevelsOptions";
import { inr, pnlColor } from "./backtestUtils";

const MODE_COLOR = { BOUNCE: "teal", BREAKOUT: "blue", RETEST: "grape" };

const config = {
  title: "Reversal_levels_strategy",
  endpoint: "/api/backtest/nifty_reversal_levels_option_buying",
  subtitle:
    "Support / resistance levels from the 4H and 1H swing pivots of the NIFTY index (last 1–6 months, merged, kept within a price range, known only after confirmation). Three modes, any combination: bounce (rejection wick at a level), breakout (candle close or tick through a level) and break and retest. CE / PE are bought with the strike chosen at entry. Separate entry and exit timeframes, EMA / Supertrend confirmation, stop beyond the level, index target (next level or R multiple), per-trade SL / target, trailing, re-entry switches, max entries per level and per day, lots, no-entry time ranges, no-trade weekdays and day MTM target / SL. Pick one date or a range.",
  dateRange: true,
  defaultOptions: REVERSAL_LEVELS_DEFAULT_OPTIONS,
  OptionsForm: ReversalLevelsOptionsForm,
  optionsValid: reversalLevelsOptionsValid,

  stats: (day, result) => [
    { label: "Day P&L", value: inr(day.dayPnl), color: pnlColor(day.dayPnl) },
    { label: "CE P&L", value: inr(day.ce.pnl), color: pnlColor(day.ce.pnl) },
    { label: "PE P&L", value: inr(day.pe.pnl), color: pnlColor(day.pe.pnl) },
    { label: "Trades", value: day.totalTrades, sub: `${day.targets} target · ${day.stopLosses} level SL${day.trailExits || day.tradeStops ? ` · ${(day.trailExits || 0) + (day.tradeStops || 0)} trail / trade SL` : ""}` },
    {
      label: "Win rate",
      value: `${result.summary?.winRatePct ?? 0}%`,
      sub: `avg win ${inr(result.summary?.avgWin)} · avg loss ${inr(result.summary?.avgLoss)}`,
    },
    { label: "Max lot", value: result.summary?.maxLotUsed ?? "-", sub: `profit factor ${result.summary?.profitFactor ?? "-"}` },
  ],

  tradeColumns: [
    { header: "Side", render: (t) => <SideBadge side={t.side} /> },
    { header: "Mode", render: (t) => <Badge color={MODE_COLOR[t.mode] || "gray"} variant="light">{t.mode}</Badge> },
    { header: "Level", render: (t) => <Text size="xs">{t.levelTfs} {t.level}</Text> },
    { header: "Strike", render: (t) => <Text size="sm" fw={600}>{t.strike}</Text> },
    { header: "Lot (qty)", render: (t) => `${t.lot} (${t.quantity})` },
    { header: "Entry", render: (t) => <PriceTime price={t.entryPrice} time={t.entryTime} /> },
    { header: "Exit", render: (t) => <PriceTime price={t.exitPrice} time={t.exitTime} /> },
    { header: "Stop / target (NIFTY)", render: (t) => <Text size="xs">{t.stopLine ?? "-"} / {t.indexTarget ?? "-"}</Text> },
    { header: "Entry type", render: (t) => <Text size="xs">{t.entryType === "TICK" ? "tick" : "candle close"}</Text> },
    { header: "Entry reason", wrap: true, render: (t) => <Text size="xs">{t.entryReason}</Text> },
    { header: "Exit type", wrap: true, render: (t) => <ExitCell t={t} /> },
    { header: "Points", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.points)}>{t.points}</Text> },
    { header: "P&L", align: "right", render: (t) => <Text size="sm" fw={700} c={pnlColor(t.pnl)}>{inr(t.pnl)}</Text> },
    { header: "Side P&L", align: "right", render: (t) => <Text size="sm" c={pnlColor(t.sidePnlAfter)}>{inr(t.sidePnlAfter)}</Text> },
  ],
};

const BacktestReversalLevels = () => <BacktestRunPage config={config} />;

export default BacktestReversalLevels;
