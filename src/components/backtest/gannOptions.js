// settings for nifty_gann_levels_strategy ("Gann_levels_strategy"); same defaults as the backend (gannLevels.service.js GANN_DEFAULTS)
import { DAY_LIMIT_FIELDS } from "./dayLimitOptions";

export const GANN_DEFAULT_OPTIONS = {
  timeframe: 5,
  mode: "option", // option | index
  strikeMode: "offset", // offset (ATM / ITM / OTM) | ltp
  strike: "ATM",
  ltpMode: "nearest", // nearest | above | below
  ltpValue: 100,
  tradeTarget: { enabled: true, value: 20 }, // option points above the entry
  tradeSl: { enabled: true, value: 10 }, // option points below the entry
  limitUnit: "points",
  dayTarget: { enabled: false, value: 20 },
  daySl: { enabled: false, value: 20 },
  maxTrades: { enabled: false, value: 4 },
  supertrend: { enabled: false, period: 10, factor: 3 },
  ema: { enabled: false, mode: "single", period: 20, fast: 9, slow: 21, crossExit: false }, // single: close vs the EMA; multiple: fast EMA vs slow EMA
  secondEntryAboveOpen: false,
};

const whole = (v, min, max) => Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max;

export const gannOptionsValid = (o) =>
  (!o.tradeTarget.enabled || Number(o.tradeTarget.value) > 0) &&
  (!o.tradeSl.enabled || Number(o.tradeSl.value) > 0) &&
  DAY_LIMIT_FIELDS.every(([k]) => !o[k].enabled || Number(o[k].value) > 0) &&
  (!o.maxTrades.enabled || whole(o.maxTrades.value, 1, 100)) &&
  (!o.supertrend.enabled || (whole(o.supertrend.period, 1, 100) && Number(o.supertrend.factor) > 0 && Number(o.supertrend.factor) <= 20)) &&
  (!o.ema.enabled ||
    (o.ema.mode === "single" ? whole(o.ema.period, 1, 400) : whole(o.ema.fast, 1, 400) && whole(o.ema.slow, 2, 400) && Number(o.ema.fast) < Number(o.ema.slow))) &&
  (o.strikeMode !== "ltp" || Number(o.ltpValue) > 0);
