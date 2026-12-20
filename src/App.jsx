import { useState } from 'react'
import '@mantine/core/styles.css';

import { MantineProvider, Text } from '@mantine/core';
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import Users from './components/Users';
import Strategies from './components/Strategies';
import Subscriptions from './components/Subscriptions';
import Broker from './components/Broker';
import Tradingactivity from './components/Tradingactivity';
import Reports from './components/Reports';
import Education from './components/Education';
import Notifications from './components/Notifications';
import Settings from './components/Settings';
import Home from './modules/Home';
import Createstratergy from './components/Createstratergy';
import Tradingsignal from './components/Tradingsignal';
import Planspricing from './components/Planspricing';
import Tutorials from './components/Tutorials';
import Login from './components/Login';
import Createtradersignal from './components/Createtradersignal';
import Coupons from './components/coupons';
import StockSelection from './components/StockSelect';
import Emergency_exit from './components/Emergency_exit';
import EmergencyTradeExit from './components/EmergencyTradeExit';
import Tokenlogs from './components/Tokenlogs';
import { ModalsProvider } from "@mantine/modals";
import Expenseincome from './components/Expenseincome';
import Backtest from './components/backtest/Backtest';
import BacktestPivotCum from './components/backtest/BacktestPivotCum';
import BacktestRangeTracing from './components/backtest/BacktestRangeTracing';
import BacktestSupertrendStrategy from './components/backtest/BacktestSupertrendStrategy';
import BacktestMultiIndicator from './components/backtest/BacktestMultiIndicator';
import BacktestGannLevels from './components/backtest/BacktestGannLevels';
import BacktestVasLevels from './components/backtest/BacktestVasLevels';
import BacktestHeikinAshi from './components/backtest/BacktestHeikinAshi';
import BacktestReversalLevels from './components/backtest/BacktestReversalLevels';
import BacktestPivotBuffer from './components/backtest/BacktestPivotBuffer';
import BacktestPivotFixedTarget from './components/backtest/BacktestPivotFixedTarget';
import BacktestLevelBreakout from './components/backtest/BacktestLevelBreakout';
import BacktestHourlyRange from './components/backtest/BacktestHourlyRange';
import BacktestHourlyRange1m from './components/backtest/BacktestHourlyRange1m';
import BacktestHourlyRangeCustom from './components/backtest/BacktestHourlyRangeCustom';
import BacktestHourlyOpenClose from './components/backtest/BacktestHourlyOpenClose';
import BacktestFuturesPivotVwap from './components/backtest/BacktestFuturesPivotVwap';
import BacktestFirstCandleLine from './components/backtest/BacktestFirstCandleLine';
import BacktestRsiEmaCrossover from './components/backtest/BacktestRsiEmaCrossover';
import BacktestRangeLinesSelling from './components/backtest/BacktestRangeLinesSelling';
import BacktestBearishBreakout from './components/backtest/BacktestBearishBreakout';
import BacktestHullMa from './components/backtest/BacktestHullMa';
import BacktestEmaRetest from './components/backtest/BacktestEmaRetest';
import BacktestEmaSupertrend from './components/backtest/BacktestEmaSupertrend';
import BacktestEmaSupertrendRejection from './components/backtest/BacktestEmaSupertrendRejection';
import BacktestSupertrendEma1min from './components/backtest/BacktestSupertrendEma1min';
import BacktestSdFibBuyAboveSt from './components/backtest/BacktestSdFibBuyAboveSt';


function App() {

  return (
    <MantineProvider>
          <ModalsProvider>

      <Router>
        <Routes>

          <Route
            path="/auth/login"
            element={
                <Login />
            }
          />
          <Route path='/' element={<Home/>}>


          <Route index element={<Dashboard/>} />
          <Route path='users' element={<Users/>} />
          <Route path='stratergies' element={<Strategies/>} />
          <Route path='subscriptions' element={<Subscriptions/>} />
          <Route path='broker' element={<Broker/>} />
          <Route path='trading-activity' element={<Tradingactivity/>} />
          <Route path='reports' element={<Reports/>} />
          <Route path='education' element={<Education/>} />
          <Route path='notifications' element={<Notifications/>} />
          <Route path='settings' element={<Settings/>} />
          <Route path='create-stratergy' element={<Createstratergy/>} />
          <Route path='create-signal' element={<Tradingsignal/>} />
          <Route path='trading-signal' element={<Createtradersignal/>} />
          <Route path='plans-pricing' element={<Planspricing/>} />
          <Route path='tutorials' element={<Tutorials/>} />
          <Route path='coupons' element={<Coupons/>} />
          <Route path='select-coupons' element={<StockSelection/>} />
          <Route path='emergency' element={<Emergency_exit/>} />
          <Route path='emergency-trade-exit' element={<EmergencyTradeExit/>} />
          <Route path='token-logs' element={<Tokenlogs/>} />
          <Route path='expense-income' element={<Expenseincome/>} />
          <Route path='backtest' element={<Backtest/>} />
          <Route path='backtest/pivot-cumulative-option-buying' element={<BacktestPivotCum/>} />
          <Route path='backtest/range-tracing-strategy' element={<BacktestRangeTracing/>} />
          <Route path='backtest/supertrend-strategy' element={<BacktestSupertrendStrategy/>} />
          <Route path='backtest/multi-indicator-holding' element={<BacktestMultiIndicator/>} />
          <Route path='backtest/gann-levels-strategy' element={<BacktestGannLevels/>} />
          <Route path='backtest/vas-levels-strategy' element={<BacktestVasLevels/>} />
          <Route path='backtest/heikin-ashi-strategy' element={<BacktestHeikinAshi/>} />
          <Route path='backtest/reversal-levels-strategy' element={<BacktestReversalLevels/>} />
          <Route path='backtest/nifty-option-pivot-buffer' element={<BacktestPivotBuffer/>} />
          <Route path='backtest/nifty-option-pivot-fixed-target' element={<BacktestPivotFixedTarget/>} />
          <Route path='backtest/nifty-option-level-breakout' element={<BacktestLevelBreakout/>} />
          <Route path='backtest/nifty-hourly-range-touch' element={<BacktestHourlyRange/>} />
          <Route path='backtest/nifty-hourly-range-touch-1m' element={<BacktestHourlyRange1m/>} />
          <Route path='backtest/nifty-hourly-range-touch-custom' element={<BacktestHourlyRangeCustom/>} />
          <Route path='backtest/nifty-hourly-open-close-touch' element={<BacktestHourlyOpenClose/>} />
          <Route path='backtest/nifty-futures-pivot-vwap' element={<BacktestFuturesPivotVwap/>} />
          <Route path='backtest/nifty-first-candle-line' element={<BacktestFirstCandleLine/>} />
          <Route path='backtest/nifty-rsi-ema-crossover' element={<BacktestRsiEmaCrossover/>} />
          <Route path='backtest/nifty-range-lines-selling' element={<BacktestRangeLinesSelling/>} />
          <Route path='backtest/nifty-bearish-breakout-option-buying' element={<BacktestBearishBreakout/>} />
          <Route path='backtest/nifty-hull-ma-option-buying' element={<BacktestHullMa/>} />
          <Route path='backtest/nifty-ema-crossover-retest-option-buying' element={<BacktestEmaRetest/>} />
          <Route path='backtest/nifty-ema-supertrend-option-buying' element={<BacktestEmaSupertrend/>} />
          <Route path='backtest/nifty-ema-supertrend-rejection-option-buying' element={<BacktestEmaSupertrendRejection/>} />
          <Route path='backtest/nifty-supertrend-ema-buying-1min' element={<BacktestSupertrendEma1min/>} />
          <Route path='backtest/nifty-sd-fib-buy-above-st' element={<BacktestSdFibBuyAboveSt/>} />

          
          
          </Route>
        </Routes>
      </Router>
      </ModalsProvider>
    </MantineProvider>
  )
}

export default App
