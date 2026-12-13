// settings for nifty_heikin_ashi_option_buying ("Heikin_ashi_strategy"); same defaults as the backend (heikinAshi.service.js HA_DEFAULTS)

export const HEIKIN_ASHI_DEFAULT_OPTIONS = {
  timeframe: 5, // option candles: 1 | 3 | 5 | 15
  strikeMode: "offset", // offset | ltp
  strike: "ATM",
  ltpMode: "nearest",
  ltpValue: 150,
  tradeStart: "09:20",
  squareOff: "15:14",
  dayTarget: { enabled: false, value: 5000 },
  daySl: { enabled: true, value: 5000 },
};

const pos = (v) => Number(v) > 0;
const okTime = (x) => /^([01]\d|2[0-3]):[0-5]\d$/.test(x);

export const haTimesError = (o) => {
  if (!okTime(o.tradeStart) || o.tradeStart < "09:16") return "Trade start: from 09:16";
  if (!okTime(o.squareOff) || o.squareOff > "15:14") return "Square off: up to 15:14";
  return o.tradeStart < o.squareOff ? null : "Trade start must be before square off";
};

export const heikinAshiOptionsValid = (o) =>
  !haTimesError(o) &&
  (o.strikeMode !== "ltp" || pos(o.ltpValue)) &&
  (!o.dayTarget.enabled || pos(o.dayTarget.value)) &&
  (!o.daySl.enabled || pos(o.daySl.value));
