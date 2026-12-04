// settings for pivot_option_buying_cum ("Pivot_based_buying_strategy"); same defaults as the backend
// (pivotBased.service.js PIVOT_DEFAULTS): with these the result equals the old cumulative pivot strategy

export const PIVOT_BASED_DEFAULT_OPTIONS = {
  mode: "option", // option | index
  timeframe: 1,
  pivotDay: "current", // current = previous day's H/L/C (usual) | previous = the day before that
  strikeMode: "ltp", // ltp | offset
  strike: "ATM",
  ltpMode: "nearest", // nearest | above | below
  ltpValue: 180,
  strikeChange: { enabled: true, lower: 170, upper: 280 },
  buffer: { enabled: true, value: 12 },
  slType: "both", // both | close | tick
  slBuffer: 8,
  tradeSl: { enabled: false, unit: "points", value: 20 },
  sideTarget: "cumulative", // cumulative | trade | none
  tradeTarget: { kind: "fixed", unit: "points", value: 30 },
  rearm: true,
  startLot: 2,
  maxLot: 15,
  lotIncrease: { enabled: true, value: 1 },
  lotIncreaseEvery: 2,
  trail: { mode: "off", start: 20, step: 10, haTimeframe: 5 }, // off | points | mtm | heikin
  confirm: { type: "off", period: 20 }, // off | ema | vwap
  noEntry: { enabled: false, ranges: [{ from: "12:00", to: "13:30" }] }, // no NEW entries from <= time < to
  dayTarget: { enabled: false, value: 5000 },
  daySl: { enabled: true, value: 13000 },
  skipWeekdays: [], // weekdays with no trades at all, e.g. ["Tue"]
};

export const PIVOT_TIMEFRAMES = [1, 3, 5, 15];

// ITM = in the money (CE below ATM, PE above), OTM = out of the money
export const PIVOT_STRIKE_GROUPS = [
  { group: "At the money", items: ["ATM"] },
  { group: "In the money", items: Array.from({ length: 8 }, (_, i) => `ITM${i + 1}`) },
  { group: "Out of the money", items: Array.from({ length: 5 }, (_, i) => `OTM${i + 1}`) },
];

export const PIVOT_LTP_MODES = [
  { label: "Nearest to", value: "nearest" },
  { label: "Greater than", value: "above" },
  { label: "Lesser than", value: "below" },
];

const pos = (v) => Number(v) > 0;
const whole = (v, min, max) => Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max;

/** Enabled / chosen inputs need sensible values. */
export const pivotBasedOptionsValid = (o) =>
  !(Array.isArray(o.skipWeekdays) && o.skipWeekdays.length >= 5) &&
  (o.strikeMode !== "ltp" || pos(o.ltpValue)) &&
  (o.mode === "index" || !o.strikeChange.enabled || (pos(o.strikeChange.lower) && Number(o.strikeChange.upper) >= Number(o.strikeChange.lower) + 10)) &&
  (!o.buffer.enabled || pos(o.buffer.value)) &&
  Number(o.slBuffer) >= 0 &&
  (!o.tradeSl.enabled || pos(o.tradeSl.value)) &&
  (o.sideTarget !== "trade" || pos(o.tradeTarget.value)) &&
  whole(o.startLot, 1, 100) &&
  whole(o.maxLot, Number(o.startLot) || 1, 200) &&
  (!o.lotIncrease.enabled || whole(o.lotIncrease.value, 1, 50)) &&
  whole(o.lotIncreaseEvery, 1, 20) &&
  (!["points", "mtm"].includes(o.trail.mode) || (pos(o.trail.start) && pos(o.trail.step))) &&
  (o.confirm.type !== "ema" || whole(o.confirm.period, 1, 500)) &&
  (o.mode !== "index" || o.confirm.type !== "vwap") &&
  (!o.noEntry.enabled || (o.noEntry.ranges.length >= 1 && o.noEntry.ranges.length <= 10 && o.noEntry.ranges.every((r) => /^([01]\d|2[0-3]):[0-5]\d$/.test(r.from) && /^([01]\d|2[0-3]):[0-5]\d$/.test(r.to) && r.from < r.to))) &&
  (!o.dayTarget.enabled || pos(o.dayTarget.value)) &&
  (!o.daySl.enabled || pos(o.daySl.value));
