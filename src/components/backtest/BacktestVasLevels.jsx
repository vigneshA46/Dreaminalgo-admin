import React from "react";
import BacktestRunPage from "./BacktestRunPage";
import { VAS_VIEW } from "./vasConfig";

const config = { title: "VAS_levels_strategy", endpoint: "/api/backtest/nifty_vas_levels_strategy", ...VAS_VIEW };

const BacktestVasLevels = () => <BacktestRunPage config={config} />;

export default BacktestVasLevels;
