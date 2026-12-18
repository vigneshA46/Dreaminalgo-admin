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
  candleEntry: true, // enter on a candle close above the level
  tickEntry: true, // enter on a tick at level + 8 (not with the retest)
  targetLevel: "off", // off | a level above the entry level: reached = trade closed, that option done for the day
  retest: false,
  noEntry: { enabled: false, ranges: [{ from: "12:00", to: "13:30" }] }, // no new entries inside these ranges
  maxTrades: { enabled: false, value: 2 }, // trades per day, CE and PE together
  bufferExit: { enabled: false, value: 10 }, // exit on a tick this many points below the entry level
  skipWeekdays: [], // weekdays with no trades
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

export const sdFibOptionsValid = (o, levels = SDFIB_LEVELS) =>
  dayLimitOptionsValid(o) &&
  (!o.noEntry.enabled || (o.noEntry.ranges.length >= 1 && o.noEntry.ranges.length <= 10 && o.noEntry.ranges.every((r) => /^([01]\d|2[0-3]):[0-5]\d$/.test(r.from) && /^([01]\d|2[0-3]):[0-5]\d$/.test(r.to) && r.from < r.to))) &&
  (!o.maxTrades.enabled || (Number.isInteger(Number(o.maxTrades.value)) && Number(o.maxTrades.value) >= 1 && Number(o.maxTrades.value) <= 100)) &&
  (!o.bufferExit.enabled || Number(o.bufferExit.value) > 0) &&
  !(Array.isArray(o.skipWeekdays) && o.skipWeekdays.length >= 5) &&
  (o.targetLevel === "off" || levels.indexOf(o.targetLevel) > levels.indexOf(o.entryLevel)) &&
  (o.retest ? o.candleEntry : o.candleEntry || o.tickEntry) &&
  Number.isInteger(Number(o.stPeriod)) && Number(o.stPeriod) >= 1 && Number(o.stPeriod) <= 100 &&
  Number(o.stFactor) > 0 && Number(o.stFactor) <= 20 &&
  (o.strikeMode !== "ltp" || Number(o.ltpValue) > 0);
