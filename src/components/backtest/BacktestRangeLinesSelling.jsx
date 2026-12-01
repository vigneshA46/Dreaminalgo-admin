import React from "react";
import BacktestRunPage from "./BacktestRunPage";
import { RANGE_LINES_VIEW } from "./rangeLinesConfig";

const config = {
  title: "nifty_range_lines_option_selling",
  endpoint: "/api/backtest/nifty_range_lines_option_selling",
  ...RANGE_LINES_VIEW,
};

const BacktestRangeLinesSelling = () => <BacktestRunPage config={config} />;

export default BacktestRangeLinesSelling;
