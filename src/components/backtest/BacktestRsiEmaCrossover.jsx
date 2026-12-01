import React from "react";
import BacktestRunPage from "./BacktestRunPage";
import { RSI_EMA_VIEW } from "./rsiEmaConfig";

const config = {
  title: "nifty_rsi_ema_crossover_option_buying",
  endpoint: "/api/backtest/nifty_rsi_ema_crossover_option_buying",
  ...RSI_EMA_VIEW,
};

const BacktestRsiEmaCrossover = () => <BacktestRunPage config={config} />;

export default BacktestRsiEmaCrossover;
