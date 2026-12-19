// formatting helpers shared by the backtest pages

// the money symbol of the market being shown: "₹" (NIFTY) or "$" (gold). The run page sets it before it draws a result.
let moneySymbol = "₹";
export const setMarketMoney = (market) => {
  moneySymbol = market === "xauusd" ? "$" : "₹";
};
export const isGoldMarket = () => moneySymbol === "$";

export const inr = (x) => {
  if (x === null || x === undefined || Number.isNaN(Number(x))) return "-";
  const n = Number(x);
  return `${n < 0 ? "-" : ""}${moneySymbol}${Math.abs(n).toLocaleString(moneySymbol === "$" ? "en-US" : "en-IN", { maximumFractionDigits: 0 })}`;
};

export const pnlColor = (x) => (x > 0 ? "teal" : x < 0 ? "red" : "gray");

export const exitColor = {
  TARGET: "teal",
  TRAIL: "teal",
  CYCLE_TARGET: "teal",
  DAY_TARGET: "teal",
  PARTIAL_TARGET: "teal",
  TRADE_TARGET: "teal",
  LINE_TOUCH: "blue",
  FLIP: "blue",
  REVERSE_CROSS: "blue",
  SUPERTREND: "blue",
  SIGNAL: "blue",
  COLOUR: "blue",
  SL: "red",
  CYCLE_SL: "red",
  DAY_SL: "red",
  TSL: "teal",
  TRADE_SL: "red",
  BUFFER: "red",
  FORCE: "orange",
};
