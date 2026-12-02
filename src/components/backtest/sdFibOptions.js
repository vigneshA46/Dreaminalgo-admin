// settings for nifty_sd_fib_buy_above_st: the strategy inputs plus the shared day limits (same defaults as the backend,
// sdFibBuyAbove.service.js SDFIB_DEFAULTS and dayLimits.js)
import { DAY_LIMIT_DEFAULT_OPTIONS, dayLimitOptionsValid } from "./dayLimitOptions";

export const SDFIB_DEFAULT_OPTIONS = {
  ...DAY_LIMIT_DEFAULT_OPTIONS,
  entryTf: 5,
  exitTf: 5,
  stPeriod: 10,
  stFactor: 3,
  strikeMode: "offset", // offset (ATM / ITM / OTM) | ltp
  strike: "ATM",
  ltpMode: "nearest", // nearest | above | below
  ltpValue: 100,
  entryLevel: "BUY ABOVE",
  tickEntry: true,
  retest: false,
};

export const SDFIB_TIMEFRAMES = [1, 3, 5, 15];

export const SDFIB_LEVELS = ["BUY ABOVE", "TGT-1", "TGT-2", "REV.ZONE 1", "REV.ZONE 2", "TGT-3", "TGT-4", "TGT-5", "TGT-6", "TGT-7", "TGT-8", "TGT-9", "TGT-10", "TGT-11", "TGT-12"];

// ITM = in the money (CE below ATM, PE above), OTM = out of the money
export const SDFIB_STRIKE_GROUPS = [
  { group: "At the money", items: ["ATM"] },
  { group: "In the money", items: Array.from({ length: 8 }, (_, i) => `ITM${i + 1}`) },
  { group: "Out of the money", items: Array.from({ length: 5 }, (_, i) => `OTM${i + 1}`) },
];

export const SDFIB_LTP_MODES = [
  { label: "Nearest to", value: "nearest" },
  { label: "Greater than", value: "above" },
  { label: "Lesser than", value: "below" },
];

export const sdFibOptionsValid = (o) =>
  dayLimitOptionsValid(o) &&
  Number.isInteger(Number(o.stPeriod)) && Number(o.stPeriod) >= 1 && Number(o.stPeriod) <= 100 &&
  Number(o.stFactor) > 0 && Number(o.stFactor) <= 20 &&
  (o.strikeMode !== "ltp" || Number(o.ltpValue) > 0);
