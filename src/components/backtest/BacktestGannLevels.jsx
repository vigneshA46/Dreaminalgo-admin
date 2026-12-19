import React from "react";
import BacktestRunPage from "./BacktestRunPage";
import { GANN_VIEW } from "./gannConfig";

const config = { title: "Gann_levels_strategy", endpoint: "/api/backtest/nifty_gann_levels_strategy", ...GANN_VIEW };

const BacktestGannLevels = () => <BacktestRunPage config={config} />;

export default BacktestGannLevels;
