// settings for nifty_first_candle_line_option_buying (shared by the page and its form); same defaults as the backend
// (firstCandleLine.service.js LINE_DEFAULTS)

export const LINE_DEFAULT_OPTIONS = {
  timeframe: 1,
  strike: "ATM",
  slType: "close",
  limitUnit: "points",
  dayTarget: { enabled: true, value: 8 },
  daySl: { enabled: false, value: 8 },
  strikeMode: "offset", // offset (ATM / ITM / OTM) | ltp
  ltpMode: "nearest", // nearest | above | below
  ltpValue: 100,
  startLot: 1,
  resetLot: 1, // lot after a trade target
  tradeTarget: { enabled: false, kind: "fixed", unit: "points", value: 5 },
  reentry: true,
  rearm: false,
  pointEntry: { enabled: false, value: 8 },
  lotIncrease: { enabled: false, value: 1 },
  lotIncreaseEvery: { enabled: false, value: 1 },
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
export const lineOptionsValid = (o) => {
  const whole = (v, min, max) => Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max;
  return (
    LINE_LIMITS.every(([k]) => !o[k].enabled || Number(o[k].value) > 0) &&
    (!o.pointEntry.enabled || Number(o.pointEntry.value) > 0) &&
    (o.strikeMode !== "ltp" || Number(o.ltpValue) > 0) &&
    whole(o.startLot, 1, 100) &&
    whole(o.resetLot, 1, 100) &&
    (!o.tradeTarget.enabled || Number(o.tradeTarget.value) > 0) &&
    (!o.lotIncrease.enabled || whole(o.lotIncrease.value, 1, 50)) &&
    (!o.lotIncreaseEvery.enabled || whole(o.lotIncreaseEvery.value, 1, 20))
  );
};

export const LTP_MODES = [
  { label: "Nearest to", value: "nearest" },
  { label: "Greater than", value: "above" },
  { label: "Lesser than", value: "below" },
];
