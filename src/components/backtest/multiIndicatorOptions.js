// settings for multi_indicator_holding_strategy (same defaults as the backend, multiIndicatorHolding.service.js MIH_DEFAULTS)

export const MIH_DEFAULT_OPTIONS = {
  timeframe: 5,
  emaFast: 5,
  emaSlow: 10,
  macd: { fast: 12, slow: 26, signal: 9 },
  supertrend: { period: 10, factor: 1.5 },
  rsi: { length: 14, level: 50 },
  holding: "carry", // carry | intraday
  lots: { first: 2, second: 4 },
  strikeMode: "offset", // offset (ATM / ITM / OTM) | ltp
  strike: "ATM",
  ltpMode: "nearest", // nearest | above | below
  ltpValue: 100,
  maxTrades: { enabled: false, value: 4 },
  noEntryDays: [], // weekdays with no new entries (an open position is still managed)
};

const whole = (v, min, max) => Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max;

export const mihOptionsValid = (o) =>
  whole(o.emaFast, 1, 200) && whole(o.emaSlow, 2, 500) && Number(o.emaFast) < Number(o.emaSlow) &&
  whole(o.macd.fast, 1, 200) && whole(o.macd.slow, 2, 200) && whole(o.macd.signal, 1, 100) && Number(o.macd.fast) < Number(o.macd.slow) &&
  whole(o.supertrend.period, 1, 100) && Number(o.supertrend.factor) > 0 && Number(o.supertrend.factor) <= 20 &&
  whole(o.rsi.length, 2, 200) && Number(o.rsi.level) > 0 && Number(o.rsi.level) < 100 &&
  whole(o.lots.first, 1, 100) && whole(o.lots.second, 1, 100) &&
  (o.strikeMode !== "ltp" || Number(o.ltpValue) > 0) &&
  (!o.maxTrades.enabled || whole(o.maxTrades.value, 1, 100)) &&
  o.noEntryDays.length < 5;
