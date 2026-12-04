// settings for nifty_option_level_breakout: the same inputs as nifty_sd_fib_buy_above_st, with this strategy's levels
// (buy above, T1 ... T11); defaults = the old behaviour (ATM, 5-min / 5-min, Supertrend 10, 3, buy above, candle close only)
import { SDFIB_DEFAULT_OPTIONS, sdFibOptionsValid } from "./sdFibOptions";

export const LEVEL_BREAKOUT_LEVELS = ["BUY ABOVE", ...Array.from({ length: 11 }, (_, i) => `T${i + 1}`)];

export const LEVEL_BREAKOUT_DEFAULT_OPTIONS = { ...SDFIB_DEFAULT_OPTIONS, tickEntry: false };

export const levelBreakoutOptionsValid = (o) => sdFibOptionsValid(o, LEVEL_BREAKOUT_LEVELS);
