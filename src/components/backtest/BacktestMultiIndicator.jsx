import React from "react";
import BacktestRunPage from "./BacktestRunPage";
import { MULTI_INDICATOR_VIEW } from "./multiIndicatorConfig";

const config = { title: "multi_indicator_holding_strategy", endpoint: "/api/backtest/multi_indicator_holding_strategy", ...MULTI_INDICATOR_VIEW };

const BacktestMultiIndicator = () => <BacktestRunPage config={config} />;

export default BacktestMultiIndicator;
