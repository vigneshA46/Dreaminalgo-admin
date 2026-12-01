// settings for nifty_rsi_ema_crossover_option_buying (shared by the page and its form); same defaults as the backend
// (rsiEmaCrossover.service.js RSI_EMA_DEFAULTS)

export const RSI_EMA_DEFAULT_OPTIONS = {
  timeframe: 5,
  strikeMode: "ltp", // ltp | offset
  ltpMode: "nearest", // nearest | above | below
  ltpValue: 180,
  strike: "ATM",
  tradeTarget: { enabled: true, value: 20 }, // option points from the entry price
  tradeSl: { enabled: true, value: 20 },
  maxTrades: { enabled: false, value: 4 }, // per day, CE and PE together
  limitUnit: "points",
  dayTarget: { enabled: false, value: 20 },
  daySl: { enabled: false, value: 20 },
};

export const RSI_EMA_TIMEFRAMES = [1, 3, 5, 15];

export const RSI_EMA_STRIKE_GROUPS = [
  { group: "At the money", items: ["ATM"] },
  { group: "In the money", items: Array.from({ length: 8 }, (_, i) => `ITM${i + 1}`) },
  { group: "Out of the money", items: Array.from({ length: 5 }, (_, i) => `OTM${i + 1}`) },
];

export const RSI_EMA_LTP_MODES = [
  { label: "Nearest to", value: "nearest" },
  { label: "Greater than", value: "above" },
  { label: "Lesser than", value: "below" },
];

export const RSI_EMA_DAY_LIMITS = [
  ["dayTarget", "Day MTM target", "Close everything for the day at this combined CE + PE profit"],
  ["daySl", "Day SL", "Close everything for the day at this combined CE + PE loss"],
];

export const rsiEmaOptionsValid = (o) =>
  (o.strikeMode !== "ltp" || Number(o.ltpValue) > 0) &&
  (!o.tradeTarget.enabled || Number(o.tradeTarget.value) > 0) &&
  (!o.tradeSl.enabled || Number(o.tradeSl.value) > 0) &&
  (!o.maxTrades.enabled || (Number.isInteger(Number(o.maxTrades.value)) && Number(o.maxTrades.value) >= 1 && Number(o.maxTrades.value) <= 100)) &&
  RSI_EMA_DAY_LIMITS.every(([k]) => !o[k].enabled || Number(o[k].value) > 0);
