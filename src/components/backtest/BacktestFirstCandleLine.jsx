import React from "react";
import BacktestRunPage from "./BacktestRunPage";
import { FIRST_CANDLE_LINE_VIEW } from "./firstCandleLineConfig";

const config = {
  title: "nifty_first_candle_line_option_buying",
  endpoint: "/api/backtest/nifty_first_candle_line_option_buying",
  ...FIRST_CANDLE_LINE_VIEW,
};

const BacktestFirstCandleLine = () => <BacktestRunPage config={config} />;

export default BacktestFirstCandleLine;
