// settings for nifty_reversal_levels_option_buying ("Reversal_levels_strategy"); same defaults as the backend (reversalStrategy.service.js LEVELS_DEFAULTS)

export const REVERSAL_LEVELS_DEFAULT_OPTIONS = {
  levelTfs: { h4: true, h1: true },
  lookbackMonths: 3,
  pivotLeft: 3,
  pivotRight: 3,
  pivotSource: "close", // close | wick
  swing4h: { minSwing: 10, major: 50 },
  swing1h: { minSwing: 5, major: 25 },
  levelKind: "major", // major | all
  rangePts: 300,
  mergePts: 10,
  minPivots: 1,
  bothTfs: false,
  modes: { bounce: true, breakout: true, retest: true },
  zone: 5,
  entryTf: 5,
  exitTf: 5,
  closeEntry: true,
  tickEntry: false,
  wickMin: 3,
  breakDist: 3,
  retestWait: 6,
  maxPerLevel: { enabled: true, value: 1 },
  confirm: { type: "off", period: 20, stPeriod: 10, stFactor: 1.5 }, // off | ema | supertrend
  slType: "both", // both | close | tick
  slBuffer: 5,
  indexTarget: { kind: "level", rr: 2, minDist: 10 }, // level | rr | off
  strikeMode: "offset",
  strike: "ATM",
  ltpMode: "nearest",
  ltpValue: 150,
  tradeSl: { enabled: false, unit: "points", value: 20 },
  sideTarget: "none", // trade | none
  tradeTarget: { kind: "fixed", unit: "points", value: 30 },
  reentrySl: true,
  reentryTarget: true,
  maxTrades: { enabled: false, value: 5 },
  startLot: 1,
  maxLot: 10,
  lotIncrease: { enabled: false, value: 1 },
  lotIncreaseEvery: 2,
  lotIncreaseOn: "sl", // sl | target
  trail: { mode: "off", start: 20, step: 10, haTimeframe: 5 },
  noEntry: { enabled: false, ranges: [{ from: "12:00", to: "13:30" }] },
  dayTarget: { enabled: false, value: 5000 },
  daySl: { enabled: true, value: 5000 },
  skipWeekdays: [],
};

const pos = (v) => Number(v) > 0;
const whole = (v, min, max) => Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max;
const okTime = (x) => /^([01]\d|2[0-3]):[0-5]\d$/.test(x);

/** Enabled / chosen inputs need sensible values. */
export const reversalLevelsOptionsValid = (o) =>
  (o.levelTfs.h4 || o.levelTfs.h1) &&
  whole(o.lookbackMonths, 1, 6) &&
  whole(o.pivotLeft, 1, 20) && whole(o.pivotRight, 1, 20) &&
  Number(o.swing4h.minSwing) >= 0 && pos(o.swing4h.major) &&
  Number(o.swing1h.minSwing) >= 0 && pos(o.swing1h.major) &&
  pos(o.rangePts) && Number(o.mergePts) >= 0 && whole(o.minPivots, 1, 20) &&
  (!o.bothTfs || (o.levelTfs.h4 && o.levelTfs.h1)) &&
  (o.modes.bounce || o.modes.breakout || o.modes.retest) &&
  Number(o.zone) >= 0 && Number(o.wickMin) >= 0 && Number(o.breakDist) >= 0 &&
  whole(o.retestWait, 1, 100) &&
  (!o.modes.breakout || o.closeEntry || o.tickEntry) &&
  (!o.maxPerLevel.enabled || whole(o.maxPerLevel.value, 1, 50)) &&
  (o.confirm.type !== "ema" || whole(o.confirm.period, 1, 500)) &&
  (o.confirm.type !== "supertrend" || (whole(o.confirm.stPeriod, 1, 100) && Number(o.confirm.stFactor) > 0 && Number(o.confirm.stFactor) <= 20)) &&
  Number(o.slBuffer) >= 0 &&
  (o.indexTarget.kind !== "rr" || pos(o.indexTarget.rr)) &&
  (o.indexTarget.kind !== "level" || Number(o.indexTarget.minDist) >= 0) &&
  !(Array.isArray(o.skipWeekdays) && o.skipWeekdays.length >= 5) &&
  (o.strikeMode !== "ltp" || pos(o.ltpValue)) &&
  (!o.tradeSl.enabled || pos(o.tradeSl.value)) &&
  (o.sideTarget !== "trade" || pos(o.tradeTarget.value)) &&
  (!o.maxTrades.enabled || whole(o.maxTrades.value, 1, 100)) &&
  whole(o.startLot, 1, 100) &&
  whole(o.maxLot, Number(o.startLot) || 1, 200) &&
  (!o.lotIncrease.enabled || whole(o.lotIncrease.value, 1, 50)) &&
  whole(o.lotIncreaseEvery, 1, 20) &&
  (!["points", "mtm"].includes(o.trail.mode) || (pos(o.trail.start) && pos(o.trail.step))) &&
  (!o.noEntry.enabled || (o.noEntry.ranges.length >= 1 && o.noEntry.ranges.length <= 10 && o.noEntry.ranges.every((r) => okTime(r.from) && okTime(r.to) && r.from < r.to))) &&
  (!o.dayTarget.enabled || pos(o.dayTarget.value)) &&
  (!o.daySl.enabled || pos(o.daySl.value));
