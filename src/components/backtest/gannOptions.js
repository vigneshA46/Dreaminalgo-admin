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
};

const whole = (v, min, max) => Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max;

export const gannOptionsValid = (o) =>
  (!o.tradeTarget.enabled || Number(o.tradeTarget.value) > 0) &&
  (!o.tradeSl.enabled || Number(o.tradeSl.value) > 0) &&
  DAY_LIMIT_FIELDS.every(([k]) => !o[k].enabled || Number(o[k].value) > 0) &&
  (!o.maxTrades.enabled || whole(o.maxTrades.value, 1, 100)) &&
  (o.strikeMode !== "ltp" || Number(o.ltpValue) > 0);
