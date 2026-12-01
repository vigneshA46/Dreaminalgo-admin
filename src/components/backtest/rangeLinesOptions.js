// settings for nifty_range_lines_option_selling (shared by the page and its form); same defaults as the backend
// (rangeLinesSelling.service.js RANGE_LINES_DEFAULTS)

export const RANGE_LINES_DEFAULT_OPTIONS = {
  timeframe: 1,
  strike: "ITM8", // CE = ATM - 400, PE = ATM + 400
  trail: { enabled: true, sl: 15, tsl: 30, step: 10 }, // option points from the sell price
  limitUnit: "points",
  dayTarget: { enabled: true, value: 38 },
  daySl: { enabled: false, value: 38 },
};

export const RANGE_LINES_TIMEFRAMES = [1, 3, 5, 15];

// ITM: CE strike below ATM, PE strike above (both deep in the money when sold)
export const RANGE_LINES_STRIKE_GROUPS = [
  { group: "At the money", items: ["ATM"] },
  { group: "In the money", items: Array.from({ length: 12 }, (_, i) => `ITM${i + 1}`) },
  { group: "Out of the money", items: Array.from({ length: 8 }, (_, i) => `OTM${i + 1}`) },
];

/** "ITM8" -> 8 steps (400 points), "OTM2" -> -2, "ATM" -> 0 */
export const strikeSteps = (s) => (s === "ATM" ? 0 : s.startsWith("ITM") ? Number(s.slice(3)) : -Number(s.slice(3)));

export const RANGE_LINES_DAY_LIMITS = [
  ["dayTarget", "Day MTM target", "Close everything for the day at this combined CE + PE profit"],
  ["daySl", "Day SL", "Close everything for the day at this combined CE + PE loss"],
];

export const rangeLinesOptionsValid = (o) => {
  const t = o.trail;
  const pos = (v) => Number(v) > 0;
  return (
    (!t.enabled || (pos(t.sl) && pos(t.tsl) && pos(t.step) && Number(t.sl) <= Number(t.tsl))) &&
    RANGE_LINES_DAY_LIMITS.every(([k]) => !o[k].enabled || pos(o[k].value))
  );
};
