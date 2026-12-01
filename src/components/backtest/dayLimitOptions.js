// settings shared by nifty_option_level_breakout and nifty_sd_fib_buy_above_st: day MTM target / day SL and the gap shift
// (same defaults as the backend, dayLimits.js)

export const DAY_LIMIT_DEFAULT_OPTIONS = {
  limitUnit: "points",
  dayTarget: { enabled: false, value: 20 },
  daySl: { enabled: false, value: 20 },
  gapShift: false,
};

export const DAY_LIMIT_FIELDS = [
  ["dayTarget", "Day MTM target", "Close everything for the day at this combined CE + PE profit"],
  ["daySl", "Day SL", "Close everything for the day at this combined CE + PE loss"],
];

/** Enabled limits need a value above 0. */
export const dayLimitOptionsValid = (o) => DAY_LIMIT_FIELDS.every(([k]) => !o[k].enabled || Number(o[k].value) > 0);
