// settings for nifty_heikin_ashi_option_buying ("Heikin_ashi_strategy"); same defaults as the backend (heikinAshi.service.js HA_DEFAULTS)

import { indicatorsValid, trackingValid } from "./rangeTracingOptions";

export const HEIKIN_ASHI_DEFAULT_OPTIONS = {
  mode: "option", // option: each option's chart | index: the NIFTY chart
  entryLine: "none", // none | range
  rangeCandle: "normal", // normal | heikin candles draw the range
  tracking: { kind: "candle", start: "09:15", tf: 15, from: "09:15", to: "09:30" }, // candle: start + tf | time: from - to
  basis: "highlow", // highlow | openclose | close | open | high | low
  rearmMode: "retest", // retest | colour
  stopFrom: "candle", // candle | range
  slLine: "opposite", // opposite | entry
  slType: "both", // both | close | tick (range stop)
  slBuffer: 0,
  timeframe: 5, // option candles: 1 | 3 | 5 | 15
  strikeMode: "offset", // offset | ltp
  strike: "ATM",
  ltpMode: "nearest",
  ltpValue: 150,
  tradeStart: "09:20",
  squareOff: "15:14",
  dayTarget: { enabled: false, value: 5000 },
  daySl: { enabled: true, value: 5000 },
  maxTrades: { enabled: false, value: 5 }, // per day, both sides together
  maxPerSide: { enabled: false, value: 3 },
  supertrend: { enabled: false, period: 10, factor: 1.5 },
  rsi: { enabled: false, length: 14, level: 50 },
  hull: { enabled: false, length: 20 },
  emas: { enabled: false, lengths: [9, 21], crossover: false },
  confirm: { type: "off" }, // off | vwap (option chart)
  tradeSl: { enabled: false, unit: "points", value: 20 },
  sideTarget: "none", // none | trade
  tradeTarget: { kind: "fixed", unit: "points", value: 30 },
  trail: { mode: "off", start: 20, step: 10, candle: "previous", buffer: 0 }, // off | points | mtm | candle
};

const pos = (v) => Number(v) > 0;
const count = (c) => !c.enabled || (Number.isInteger(Number(c.value)) && Number(c.value) >= 1 && Number(c.value) <= 100);
const okTime = (x) => /^([01]\d|2[0-3]):[0-5]\d$/.test(x);

export const haTimesError = (o) => {
  if (!okTime(o.tradeStart) || o.tradeStart < "09:16") return "Trade start: from 09:16";
  if (!okTime(o.squareOff) || o.squareOff > "15:14") return "Square off: up to 15:14";
  return o.tradeStart < o.squareOff ? null : "Trade start must be before square off";
};

export const heikinAshiOptionsValid = (o) =>
  !haTimesError(o) &&
  count(o.maxTrades) &&
  count(o.maxPerSide) &&
  indicatorsValid(o) &&
  (o.entryLine !== "range" || (trackingValid(o.tracking) && (o.stopFrom !== "range" || Number(o.slBuffer) >= 0))) &&
  (o.mode !== "index" || o.confirm.type !== "vwap") &&
  (!o.tradeSl.enabled || pos(o.tradeSl.value)) &&
  (o.sideTarget !== "trade" || pos(o.tradeTarget.value)) &&
  (!["points", "mtm"].includes(o.trail.mode) || (pos(o.trail.start) && pos(o.trail.step))) &&
  (o.trail.mode !== "candle" || Number(o.trail.buffer) >= 0) &&
  (o.strikeMode !== "ltp" || pos(o.ltpValue)) &&
  (!o.dayTarget.enabled || pos(o.dayTarget.value)) &&
  (!o.daySl.enabled || pos(o.daySl.value));
