// settings for nifty_vas_levels_strategy ("VAS_levels_strategy"); same defaults as the backend (vasLevels.service.js VAS_DEFAULTS)
import { DAY_LIMIT_FIELDS } from "./dayLimitOptions";

export const VAS_DEFAULT_OPTIONS = {
  entryTimeframe: 5,
  exitTimeframe: 5,
  mode: "option", // option | index
  strikeMode: "offset", // offset (ATM / ITM / OTM) | ltp
  strike: "ATM",
  ltpMode: "nearest", // nearest | above | below
  ltpValue: 100,
  tradeTarget: { enabled: true, value: 25 }, // points above the ENTRY line
  tradeSl: { enabled: true, value: 25 }, // points below the ENTRY line
  slType: "close", // close | tick
  tradesPerSide: { enabled: false, value: 2 },
  limitUnit: "points",
  dayTarget: { enabled: false, value: 20 },
  daySl: { enabled: false, value: 20 },
  maxTrades: { enabled: false, value: 4 },
  trailing: { enabled: false, start: 25, points: 25 },
  pointEntry: { enabled: false, value: 8 }, // points beyond the ENTRY line
  pointExit: { enabled: false, value: 8 }, // points back across the ENTRY line
  retest: false,
  supertrend: { enabled: false, period: 10, factor: 3 },
  ema: { enabled: false, mode: "single", period: 20, fast: 9, slow: 21, crossExit: false }, // single: close vs the EMA; multiple: fast EMA vs slow EMA
  secondEntryAboveOpen: false,
};

const whole = (v, min, max) => Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max;

export const vasOptionsValid = (o) =>
  (!o.tradeTarget.enabled || Number(o.tradeTarget.value) > 0) &&
  (!o.tradeSl.enabled || Number(o.tradeSl.value) > 0) &&
  DAY_LIMIT_FIELDS.every(([k]) => !o[k].enabled || Number(o[k].value) > 0) &&
  (!o.tradesPerSide.enabled || whole(o.tradesPerSide.value, 1, 100)) &&
  (!o.maxTrades.enabled || whole(o.maxTrades.value, 1, 100)) &&
  (!o.pointEntry.enabled || Number(o.pointEntry.value) > 0) &&
  (!o.pointExit.enabled || Number(o.pointExit.value) > 0) &&
  (!o.supertrend.enabled || (whole(o.supertrend.period, 1, 100) && Number(o.supertrend.factor) > 0 && Number(o.supertrend.factor) <= 20)) &&
  (!o.ema.enabled ||
    (o.ema.mode === "single" ? whole(o.ema.period, 1, 400) : whole(o.ema.fast, 1, 400) && whole(o.ema.slow, 2, 400) && Number(o.ema.fast) < Number(o.ema.slow))) &&
  (!o.trailing.enabled || (Number(o.trailing.start) > 0 && Number(o.trailing.points) > 0)) &&
  (o.strikeMode !== "ltp" || Number(o.ltpValue) > 0);
