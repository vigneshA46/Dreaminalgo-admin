import React from "react";
import BacktestRunPage from "./BacktestRunPage";
import { FUTURES_PIVOT_VWAP_VIEW } from "./futuresPivotConfig";

const config = {
  title: "nifty_futures_pivot_vwap_option_buying",
  endpoint: "/api/backtest/nifty_futures_pivot_vwap_option_buying",
  ...FUTURES_PIVOT_VWAP_VIEW,
};

const BacktestFuturesPivotVwap = () => <BacktestRunPage config={config} />;

export default BacktestFuturesPivotVwap;
