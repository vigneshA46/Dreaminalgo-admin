import React from "react";
import { SdFibOptionsForm } from "./SdFibOptionsForm";
import { LEVEL_BREAKOUT_LEVELS } from "./levelBreakoutOptions";

/** Settings for nifty_option_level_breakout: the SD fib settings with the buy above / T1 ... T11 levels. */
export const LevelBreakoutOptionsForm = (props) => <SdFibOptionsForm {...props} levels={LEVEL_BREAKOUT_LEVELS} />;
