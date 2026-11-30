// settings for nifty_first_candle_line_option_buying (shared by the page and its form); same defaults as the backend
// (firstCandleLine.service.js LINE_DEFAULTS)

export const LINE_DEFAULT_OPTIONS = {
  timeframe: 1,
  strike: "ATM",
  slType: "close",
  limitUnit: "points",
  dayTarget: { enabled: true, value: 8 },
  daySl: { enabled: false, value: 8 },
};

export const LINE_TIMEFRAMES = [1, 3, 5, 15];

// ITM = in the money (CE below ATM, PE above), OTM = out of the money
export const LINE_STRIKE_GROUPS = [
  { group: "At the money", items: ["ATM"] },
  { group: "In the money", items: Array.from({ length: 8 }, (_, i) => `ITM${i + 1}`) },
  { group: "Out of the money", items: Array.from({ length: 5 }, (_, i) => `OTM${i + 1}`) },
];

export const LINE_LIMITS = [
  ["dayTarget", "Day MTM target", "Close everything for the day at this combined CE + PE profit"],
  ["daySl", "Day SL", "Close everything for the day at this combined CE + PE loss"],
];

/** Enabled limits need a value above 0. */
export const lineOptionsValid = (o) => LINE_LIMITS.every(([k]) => !o[k].enabled || Number(o[k].value) > 0);
