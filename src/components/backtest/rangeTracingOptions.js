// settings for range_tracing_strategy ("Range_tracing_strategy"); same defaults as the backend (rangeTracing.service.js RANGE_DEFAULTS)

export const RANGE_TRACING_DEFAULT_OPTIONS = {
  mode: "option", // option | index
  tradeType: "buy", // buy | sell (selling is the mirror image)
  candleType: "normal", // normal | heikin
  rangeCandle: "normal", // Heikin Ashi only: normal | heikin candles draw the range
  entryLine: "range", // range | none
  confirmCandles: 1, // 1 single | 2 double
  rearmMode: "retest", // retest | colour
  maxPerSide: { enabled: false, value: 3 },
  onePosition: false,
  colourExit: { enabled: false, value: 2 },
  tradeStart: "09:17",
  squareOff: "15:14",
  supertrend: { enabled: false, period: 10, factor: 1.5 },
  rsi: { enabled: false, length: 14, level: 50 },
  hull: { enabled: false, length: 20 },
  emas: { enabled: false, lengths: [9, 21], crossover: false },
  timeframe: 1, // candles the close entry / stop / confirmation read
  tracking: { kind: "candle", start: "09:15", tf: 15, from: "09:15", to: "09:30" }, // candle: start + tf | time: from - to
  basis: "highlow", // highlow | openclose | close | open | high | low
  strikeMode: "offset", // offset | ltp
  strike: "ATM",
  ltpMode: "nearest",
  ltpValue: 150,
  strikeChange: { enabled: false, lower: 100, upper: 250 },
  closeEntry: true,
  pointEntry: { enabled: false, value: 5 },
  pointStop: { enabled: false, value: 8 }, // trades entered on a tick: stop = a tick this many points beyond the line + a candle close beyond it
  slType: "both", // both | close | tick | colour (Heikin Ashi only)
  slBuffer: 0,
  slLine: "opposite", // opposite | entry
  tradeSl: { enabled: false, unit: "points", value: 20 },
  sideTarget: "trade", // trade | none
  tradeTarget: { kind: "fixed", unit: "points", value: 30 },
  allowReentry: true, // false: after a target that side takes no more trades that day
  rearm: true,
  maxTrades: { enabled: false, value: 5 }, // trades per day, both sides together
  startLot: 1,
  maxLot: 10,
  lotIncrease: { enabled: false, value: 1 },
  lotIncreaseEvery: 2,
  lotIncreaseOn: "sl", // sl | target
  trail: { mode: "off", start: 20, step: 10, haTimeframe: 5, candle: "previous", buffer: 0 },
  confirm: { type: "off", period: 20 },
  noEntry: { enabled: false, ranges: [{ from: "12:00", to: "13:30" }] },
  dayTarget: { enabled: false, value: 5000 },
  daySl: { enabled: true, value: 5000 },
  skipWeekdays: [],
};

/** "9, 21" -> [9, 21]; null when an entry is not a whole number from 1 to 500 or there are none / more than five */
export const parseEmaLengths = (text) => {
  const parts = String(text).split(/[,\s]+/).filter(Boolean).map(Number);
  return parts.length >= 1 && parts.length <= 5 && parts.every((n) => Number.isInteger(n) && n >= 1 && n <= 500) ? parts : null;
};

export const rangeTimesError = (o) => {
  const ok = (x) => /^([01]\d|2[0-3]):[0-5]\d$/.test(x ?? "");
  if (!ok(o.tradeStart) || o.tradeStart < "09:16") return "Trade start: from 09:16";
  if (!ok(o.squareOff) || o.squareOff > "15:14") return "Square off: up to 15:14";
  return o.tradeStart < o.squareOff ? null : "Trade start must be before square off";
};

/** the chosen indicators have sensible values (shared with the Heikin Ashi strategy) */
export const indicatorsValid = (o) =>
  (!o.supertrend.enabled || (whole(o.supertrend.period, 1, 100) && pos(o.supertrend.factor) && Number(o.supertrend.factor) <= 20)) &&
  (!o.rsi.enabled || (whole(o.rsi.length, 2, 200) && pos(o.rsi.level) && Number(o.rsi.level) < 100)) &&
  (!o.hull.enabled || whole(o.hull.length, 2, 500)) &&
  (!o.emas.enabled || (o.emas.lengths.length >= 1 && (!o.emas.crossover || new Set(o.emas.lengths).size >= 2)));

/** the settings added with Heikin Ashi, the indicators and the candle trail */
const extrasValid = (o) =>
  !rangeTimesError(o) &&
  (o.entryLine !== "none" || o.closeEntry) &&
  (!o.maxPerSide.enabled || whole(o.maxPerSide.value, 1, 100)) &&
  (!(o.colourExit.enabled || o.slType === "colour") || whole(o.colourExit.value, 1, 20)) &&
  (o.slType !== "colour" || o.candleType === "heikin") &&
  indicatorsValid(o) &&
  (o.trail.mode !== "candle" || Number(o.trail.buffer) >= 0);

export const RANGE_TRACKING_TF = [1, 3, 5, 15, 30, 60];
export const RANGE_BASES = [
  { value: "highlow", label: "High and low" },
  { value: "openclose", label: "Open and close" },
  { value: "close", label: "Only close" },
  { value: "open", label: "Only open" },
  { value: "high", label: "Only high" },
  { value: "low", label: "Only low" },
];

const pos = (v) => Number(v) > 0;
const whole = (v, min, max) => Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max;
const okTime = (x) => /^([01]\d|2[0-3]):[0-5]\d$/.test(x);
const toMin = (x) => Number(x.slice(0, 2)) * 60 + Number(x.slice(3));

/** end of the tracked range (HH:MM) or null when the inputs are not valid */
export const rangeEnd = (t) => {
  if (t.kind === "candle") return okTime(t.start) && RANGE_TRACKING_TF.includes(Number(t.tf)) ? `${String(Math.floor((toMin(t.start) + Number(t.tf)) / 60)).padStart(2, "0")}:${String((toMin(t.start) + Number(t.tf)) % 60).padStart(2, "0")}` : null;
  return okTime(t.from) && okTime(t.to) && t.from < t.to ? t.to : null;
};
const rangeStart = (t) => (t.kind === "candle" ? t.start : t.from);

/** the tracked window is complete and lies between 09:15 and 15:00 */
export const trackingValid = (t) => {
  const end = rangeEnd(t);
  return !!end && rangeStart(t) >= "09:15" && end <= "15:00";
};

/** Enabled / chosen inputs need sensible values. */
export const rangeTracingOptionsValid = (o) => {
  return (
    extrasValid(o) &&
    trackingValid(o.tracking) &&
    !(Array.isArray(o.skipWeekdays) && o.skipWeekdays.length >= 5) &&
    (o.closeEntry || (o.pointEntry.enabled && Number(o.pointEntry.value) >= 0)) &&
    (!o.pointEntry.enabled || Number(o.pointEntry.value) >= 0) &&
    (!o.pointStop.enabled || Number(o.pointStop.value) >= 0) &&
    (o.strikeMode !== "ltp" || pos(o.ltpValue)) &&
    (o.mode === "index" || !o.strikeChange.enabled || (pos(o.strikeChange.lower) && Number(o.strikeChange.upper) >= Number(o.strikeChange.lower) + 10)) &&
    Number(o.slBuffer) >= 0 &&
    (!o.tradeSl.enabled || pos(o.tradeSl.value)) &&
    (o.sideTarget !== "trade" || pos(o.tradeTarget.value)) &&
    whole(o.startLot, 1, 100) &&
    whole(o.maxLot, Number(o.startLot) || 1, 200) &&
    (!o.lotIncrease.enabled || whole(o.lotIncrease.value, 1, 50)) &&
    whole(o.lotIncreaseEvery, 1, 20) &&
    (!o.maxTrades.enabled || whole(o.maxTrades.value, 1, 100)) &&
    (!["points", "mtm"].includes(o.trail.mode) || (pos(o.trail.start) && pos(o.trail.step))) &&
    (o.confirm.type !== "ema" || whole(o.confirm.period, 1, 500)) &&
    (o.mode !== "index" || o.confirm.type !== "vwap") &&
    (!o.noEntry.enabled || (o.noEntry.ranges.length >= 1 && o.noEntry.ranges.length <= 10 && o.noEntry.ranges.every((r) => okTime(r.from) && okTime(r.to) && r.from < r.to))) &&
    (!o.dayTarget.enabled || pos(o.dayTarget.value)) &&
    (!o.daySl.enabled || pos(o.daySl.value))
  );
};
