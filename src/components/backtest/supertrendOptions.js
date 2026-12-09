// settings for nifty_supertrend_option_buying ("Supertrend_strategy"); same defaults as the backend (supertrendStrategy.service.js ST_DEFAULTS)

export const SUPERTREND_DEFAULT_OPTIONS = {
  timeframe: 1, // NIFTY candles: 1 | 3 | 5 | 15
  stPeriod: 10,
  stFactor: 1.5,
  firstCandle: true, // the first entry of the day needs a close beyond the first 1-min candle's close
  closeEntry: true,
  tickEntry: false,
  strikeMode: "offset", // offset | ltp
  strike: "ITM4",
  ltpMode: "nearest",
  ltpValue: 150,
  tradeSl: { enabled: false, unit: "points", value: 20 },
  sideTarget: "none", // trade | none
  tradeTarget: { kind: "fixed", unit: "points", value: 30 },
  reentrySl: true,
  reentryTarget: true,
  maxTrades: { enabled: false, value: 5 },
  startLot: 1,
  maxLot: 10,
  lotIncrease: { enabled: false, value: 1 },
  lotIncreaseEvery: 2,
  lotIncreaseOn: "sl", // sl | target
  trail: { mode: "off", start: 20, step: 10, haTimeframe: 5 },
  noEntry: { enabled: false, ranges: [{ from: "12:00", to: "13:30" }] },
  dayTarget: { enabled: true, value: 10000 },
  daySl: { enabled: true, value: 10000 },
  skipWeekdays: [],
};

const pos = (v) => Number(v) > 0;
const whole = (v, min, max) => Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max;
const okTime = (x) => /^([01]\d|2[0-3]):[0-5]\d$/.test(x);

/** Enabled / chosen inputs need sensible values. */
export const supertrendOptionsValid = (o) =>
  whole(o.stPeriod, 1, 100) &&
  Number(o.stFactor) > 0 && Number(o.stFactor) <= 20 &&
  (o.closeEntry || o.tickEntry) &&
  !(Array.isArray(o.skipWeekdays) && o.skipWeekdays.length >= 5) &&
  (o.strikeMode !== "ltp" || pos(o.ltpValue)) &&
  (!o.tradeSl.enabled || pos(o.tradeSl.value)) &&
  (o.sideTarget !== "trade" || pos(o.tradeTarget.value)) &&
  (!o.maxTrades.enabled || whole(o.maxTrades.value, 1, 100)) &&
  whole(o.startLot, 1, 100) &&
  whole(o.maxLot, Number(o.startLot) || 1, 200) &&
  (!o.lotIncrease.enabled || whole(o.lotIncrease.value, 1, 50)) &&
  whole(o.lotIncreaseEvery, 1, 20) &&
  (!["points", "mtm"].includes(o.trail.mode) || (pos(o.trail.start) && pos(o.trail.step))) &&
  (!o.noEntry.enabled || (o.noEntry.ranges.length >= 1 && o.noEntry.ranges.length <= 10 && o.noEntry.ranges.every((r) => okTime(r.from) && okTime(r.to) && r.from < r.to))) &&
  (!o.dayTarget.enabled || pos(o.dayTarget.value)) &&
  (!o.daySl.enabled || pos(o.daySl.value));
