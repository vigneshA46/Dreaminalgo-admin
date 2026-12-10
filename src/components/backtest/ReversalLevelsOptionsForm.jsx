import React from "react";
import { ActionIcon, Button, Group, NumberInput, Paper, SegmentedControl, Select, SimpleGrid, Stack, Switch, Text } from "@mantine/core";
import { SkipWeekdaysField } from "./SkipWeekdaysField";
import { PIVOT_LTP_MODES, PIVOT_STRIKE_GROUPS, PIVOT_TIMEFRAMES } from "./pivotBasedOptions";

const Box = ({ title, hint, right, children }) => (
  <Stack gap={4}>
    <Group justify="space-between" wrap="nowrap">
      <Text size="sm" fw={500}>
        {title}
      </Text>
      {right}
    </Group>
    {children}
    {hint && (
      <Text size="xs" c="dimmed">
        {hint}
      </Text>
    )}
  </Stack>
);

/** Settings for Reversal_levels_strategy (nifty_reversal_levels_option_buying). */
export const ReversalLevelsOptionsForm = ({ value: v, onChange, disabled }) => {
  const set = (patch) => onChange({ ...v, ...patch });
  const sub = (key, patch) => onChange({ ...v, [key]: { ...v[key], ...patch } });
  const pos = (x) => Number(x) > 0;
  const whole = (x, min, max) => Number.isInteger(Number(x)) && Number(x) >= min && Number(x) <= max;
  const money = (unit) => (unit === "points" ? "pts" : "₹");
  const tfData = PIVOT_TIMEFRAMES.map((t) => ({ label: `${t}m`, value: String(t) }));
  const num = (val, onC, extra = {}) => <NumberInput value={val} onChange={onC} disabled={disabled} min={0} decimalScale={2} {...extra} />;

  return (
    <Paper withBorder radius="md" p="sm" bg="var(--mantine-color-gray-0)">
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
        <Box
          title="Level timeframes"
          hint="Support / resistance levels come from the swing highs and lows of these NIFTY candles (TradingView session candles: 1H from 09:15, 4H = 09:15-13:15 and 13:15-15:30). A level is used only after the candles that confirm it have closed."
        >
          <Group gap="lg">
            <Switch size="sm" label="4 hour" checked={v.levelTfs.h4} onChange={(e) => sub("levelTfs", { h4: e.currentTarget.checked })} disabled={disabled || (v.levelTfs.h4 && !v.levelTfs.h1)} />
            <Switch size="sm" label="1 hour" checked={v.levelTfs.h1} onChange={(e) => sub("levelTfs", { h1: e.currentTarget.checked })} disabled={disabled || (v.levelTfs.h1 && !v.levelTfs.h4)} />
          </Group>
        </Box>

        <Box title="Lookback" hint="Pivots of the last months (30 days each) are used; the pivot sequence starts a little earlier to warm up.">
          {num(v.lookbackMonths, (x) => set({ lookbackMonths: x }), { min: 1, max: 6, step: 1, allowDecimal: false, leftSection: "months", "aria-label": "Lookback months", error: !whole(v.lookbackMonths, 1, 6) ? "1 to 6" : null })}
        </Box>

        <Box title="Pivot detection" hint="A swing high / low needs this many weaker candles on each side. Source: candle close (like the indicator) or the candle's high / low.">
          <Group gap="xs" wrap="nowrap" align="flex-start">
            {num(v.pivotLeft, (x) => set({ pivotLeft: x }), { min: 1, max: 20, step: 1, allowDecimal: false, leftSection: "left", "aria-label": "Left bars", error: !whole(v.pivotLeft, 1, 20) ? "1 to 20" : null })}
            {num(v.pivotRight, (x) => set({ pivotRight: x }), { min: 1, max: 20, step: 1, allowDecimal: false, leftSection: "right", "aria-label": "Right bars", error: !whole(v.pivotRight, 1, 20) ? "1 to 20" : null })}
          </Group>
          <SegmentedControl value={v.pivotSource} onChange={(x) => set({ pivotSource: x })} data={[{ label: "Close", value: "close" }, { label: "High / low", value: "wick" }]} disabled={disabled} fullWidth />
        </Box>

        <Box title="4H swing sizes" hint="Minimum: a pivot closer than this to the last pivot is ignored. Major: a pivot at least this far from the last one is a major level.">
          <Group gap="xs" wrap="nowrap" align="flex-start">
            {num(v.swing4h.minSwing, (x) => sub("swing4h", { minSwing: x }), { disabled: disabled || !v.levelTfs.h4, min: 0, step: 1, leftSection: "min", "aria-label": "4H swing sizes minimum", error: !(Number(v.swing4h.minSwing) >= 0) ? "0 or more" : null })}
            {num(v.swing4h.major, (x) => sub("swing4h", { major: x }), { disabled: disabled || !v.levelTfs.h4, min: 1, step: 5, leftSection: "major", "aria-label": "4H swing sizes major", error: !pos(v.swing4h.major) ? "Above 0" : null })}
          </Group>
        </Box>

        <Box title="1H swing sizes" hint="Minimum: a pivot closer than this to the last pivot is ignored. Major: a pivot at least this far from the last one is a major level.">
          <Group gap="xs" wrap="nowrap" align="flex-start">
            {num(v.swing1h.minSwing, (x) => sub("swing1h", { minSwing: x }), { disabled: disabled || !v.levelTfs.h1, min: 0, step: 1, leftSection: "min", "aria-label": "1H swing sizes minimum", error: !(Number(v.swing1h.minSwing) >= 0) ? "0 or more" : null })}
            {num(v.swing1h.major, (x) => sub("swing1h", { major: x }), { disabled: disabled || !v.levelTfs.h1, min: 1, step: 5, leftSection: "major", "aria-label": "1H swing sizes major", error: !pos(v.swing1h.major) ? "Above 0" : null })}
          </Group>
        </Box>

        <Box title="Levels used" hint={v.levelKind === "major" ? "Only major levels trade (dashed lines on the chart are minor)." : "Major and minor levels both trade."}>
          <SegmentedControl value={v.levelKind} onChange={(x) => set({ levelKind: x })} data={[{ label: "Major only", value: "major" }, { label: "Major + minor", value: "all" }]} disabled={disabled} fullWidth />
        </Box>

        <Box title="Active range, merge, strength" hint={`Only levels within ±${v.rangePts} points of the price are active. Levels within ${v.mergePts} points become one. A level needs ${v.minPivots} pivot${Number(v.minPivots) === 1 ? "" : "s"}${v.bothTfs ? " and must be seen on both 4H and 1H" : ""}.`}>
          <Group gap="xs" wrap="nowrap" align="flex-start">
            {num(v.rangePts, (x) => set({ rangePts: x }), { min: 1, step: 50, leftSection: "±", "aria-label": "Active range", error: !pos(v.rangePts) ? "Above 0" : null })}
            {num(v.mergePts, (x) => set({ mergePts: x }), { min: 0, step: 5, leftSection: "merge", "aria-label": "Merge points", error: !(Number(v.mergePts) >= 0) ? "0 or more" : null })}
            {num(v.minPivots, (x) => set({ minPivots: x }), { min: 1, max: 20, step: 1, allowDecimal: false, leftSection: "min", "aria-label": "Minimum pivots", error: !whole(v.minPivots, 1, 20) ? "1 to 20" : null })}
          </Group>
          <Switch size="sm" label="Must be on both 4H and 1H" checked={v.bothTfs} onChange={(e) => set({ bothTfs: e.currentTarget.checked })} disabled={disabled || !(v.levelTfs.h4 && v.levelTfs.h1)} />
        </Box>

        <Box
          title="Modes"
          hint="Bounce: a rejection wick at a level (support buys a CE, resistance a PE). Breakout: a close through a level. Break and retest: after a break, price comes back to the level and holds. Any combination; one position at a time."
        >
          <Stack gap={6}>
            <Switch size="sm" label="Bounce" checked={v.modes.bounce} onChange={(e) => sub("modes", { bounce: e.currentTarget.checked })} disabled={disabled} />
            <Switch size="sm" label="Breakout" checked={v.modes.breakout} onChange={(e) => sub("modes", { breakout: e.currentTarget.checked })} disabled={disabled} />
            <Switch size="sm" label="Break and retest" checked={v.modes.retest} onChange={(e) => sub("modes", { retest: e.currentTarget.checked })} disabled={disabled} />
          </Stack>
          {!(v.modes.bounce || v.modes.breakout || v.modes.retest) && <Text size="xs" c="red">Switch on at least one mode.</Text>}
        </Box>

        <Box title="Zone around a level" hint="A touch of ±N points around the level counts as reaching it (bounce and retest).">
          {num(v.zone, (x) => set({ zone: x }), { min: 0, step: 1, leftSection: "±", "aria-label": "Zone points", error: !(Number(v.zone) >= 0) ? "0 or more" : null })}
        </Box>

        <Box title="Entry timeframe" hint="NIFTY candles the entries (bounce, breakout, retest) and the confirmation read.">
          <SegmentedControl value={String(v.entryTf)} onChange={(x) => set({ entryTf: Number(x) })} data={tfData} disabled={disabled} fullWidth />
        </Box>

        <Box title="Exit timeframe" hint="NIFTY candles the candle-close stop reads. Tick stops and targets always use 1-minute prices.">
          <SegmentedControl value={String(v.exitTf)} onChange={(x) => set({ exitTf: Number(x) })} data={tfData} disabled={disabled} fullWidth />
        </Box>

        <Box
          title="Breakout entry"
          hint={`A close ${v.breakDist} points beyond a level (the candle before did not close there) and / or, with the tick switch, a tick through level ± ${v.breakDist}. Bounce and retest always enter on a candle close.`}
        >
          <Group gap="lg">
            <Switch size="sm" label="Candle close" checked={v.closeEntry} onChange={(e) => set({ closeEntry: e.currentTarget.checked })} disabled={disabled || (!v.tickEntry && v.closeEntry)} />
            <Switch size="sm" label="Tick" checked={v.tickEntry} onChange={(e) => set({ tickEntry: e.currentTarget.checked })} disabled={disabled || (!v.closeEntry && v.tickEntry)} />
          </Group>
          {num(v.breakDist, (x) => set({ breakDist: x }), { min: 0, step: 1, leftSection: "break", "aria-label": "Break distance", error: !(Number(v.breakDist) >= 0) ? "0 or more" : null })}
        </Box>

        <Box title="Bounce wick" hint="The rejection candle needs a wick of at least this many points beyond its body towards the level (and must close back on the original side).">
          {num(v.wickMin, (x) => set({ wickMin: x }), { min: 0, step: 1, leftSection: "pts", "aria-label": "Minimum wick", error: !(Number(v.wickMin) >= 0) ? "0 or more" : null })}
        </Box>

        <Box title="Retest wait" hint="After a break the price must first close beyond the zone, then come back to the level within this many entry candles; a close back through the level cancels it.">
          {num(v.retestWait, (x) => set({ retestWait: x }), { min: 1, max: 100, step: 1, allowDecimal: false, leftSection: "candles", "aria-label": "Retest wait", error: !whole(v.retestWait, 1, 100) ? "1 to 100" : null })}
        </Box>

        <Box
          title="Max entries per level per day"
          hint={v.maxPerLevel.enabled ? `A level takes at most ${v.maxPerLevel.value} entr${Number(v.maxPerLevel.value) === 1 ? "y" : "ies"} a day (all modes together).` : "Off: a level can be traded again and again."}
          right={<Switch size="sm" checked={v.maxPerLevel.enabled} onChange={(e) => sub("maxPerLevel", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Max entries per level" />}
        >
          {num(v.maxPerLevel.value, (x) => sub("maxPerLevel", { value: x }), { disabled: disabled || !v.maxPerLevel.enabled, min: 1, max: 50, step: 1, allowDecimal: false, "aria-label": "Entries per level", error: v.maxPerLevel.enabled && !whole(v.maxPerLevel.value, 1, 50) ? "1 to 50" : null })}
        </Box>

        <Box
          title="Entry confirmation"
          hint={v.confirm.type === "off" ? "Off." : v.confirm.type === "ema" ? "The last completed entry-timeframe NIFTY candle must close above the EMA for a CE, below it for a PE." : "The Supertrend of the entry-timeframe NIFTY candles must be bullish for a CE, bearish for a PE."}
        >
          <SegmentedControl value={v.confirm.type} onChange={(x) => sub("confirm", { type: x })} data={[{ label: "Off", value: "off" }, { label: "EMA", value: "ema" }, { label: "Supertrend", value: "supertrend" }]} disabled={disabled} fullWidth />
          {v.confirm.type === "ema" && num(v.confirm.period, (x) => sub("confirm", { period: x }), { min: 1, max: 500, step: 1, allowDecimal: false, leftSection: "EMA", "aria-label": "EMA period", error: !whole(v.confirm.period, 1, 500) ? "1 to 500" : null })}
          {v.confirm.type === "supertrend" && (
            <Group gap="xs" wrap="nowrap" align="flex-start">
              {num(v.confirm.stPeriod, (x) => sub("confirm", { stPeriod: x }), { min: 1, max: 100, step: 1, allowDecimal: false, leftSection: "period", "aria-label": "Supertrend period", error: !whole(v.confirm.stPeriod, 1, 100) ? "1 to 100" : null })}
              {num(v.confirm.stFactor, (x) => sub("confirm", { stFactor: x }), { min: 0.1, max: 20, step: 0.1, leftSection: "factor", "aria-label": "Supertrend factor", error: !(Number(v.confirm.stFactor) > 0 && Number(v.confirm.stFactor) <= 20) ? "Above 0" : null })}
            </Group>
          )}
        </Box>

        <Box title="Stop loss" hint={`The stop line sits ${v.slBuffer} points beyond the level (below it for a CE, above it for a PE). ${v.slType === "both" ? "Exits on an exit-timeframe candle close through it, or a tick through it." : v.slType === "close" ? "Exits when an exit-timeframe candle closes through it." : "Exits on a tick through it."}`}>
          <SegmentedControl value={v.slType} onChange={(x) => set({ slType: x })} data={[{ label: "Close + tick", value: "both" }, { label: "Close", value: "close" }, { label: "Tick", value: "tick" }]} disabled={disabled} fullWidth />
          {num(v.slBuffer, (x) => set({ slBuffer: x }), { min: 0, step: 1, leftSection: "buf", "aria-label": "Stop buffer", error: !(Number(v.slBuffer) >= 0) ? "0 or more" : null })}
        </Box>

        <Box
          title="Index target"
          hint={v.indexTarget.kind === "off" ? "Off: only the option target, stop, trail and day limits exit." : v.indexTarget.kind === "level" ? `Exits when the NIFTY reaches the next level in the trade's direction (at least ${v.indexTarget.minDist} points away; none = no target).` : `Exits at ${v.indexTarget.rr} times the distance from the entry to the stop line.`}
        >
          <SegmentedControl value={v.indexTarget.kind} onChange={(x) => sub("indexTarget", { kind: x })} data={[{ label: "Off", value: "off" }, { label: "Next level", value: "level" }, { label: "R multiple", value: "rr" }]} disabled={disabled} fullWidth />
          {v.indexTarget.kind === "level" && num(v.indexTarget.minDist, (x) => sub("indexTarget", { minDist: x }), { min: 0, step: 5, leftSection: "min dist", "aria-label": "Minimum distance", error: !(Number(v.indexTarget.minDist) >= 0) ? "0 or more" : null })}
          {v.indexTarget.kind === "rr" && num(v.indexTarget.rr, (x) => sub("indexTarget", { rr: x }), { min: 0.1, max: 20, step: 0.5, leftSection: "R", "aria-label": "R multiple", error: !(Number(v.indexTarget.rr) > 0) ? "Above 0" : null })}
        </Box>

        <Box title="Strike" hint="Chosen at the moment of entry (a CE ITM is below the ATM, a PE ITM above it).">
          <SegmentedControl value={v.strikeMode} onChange={(x) => set({ strikeMode: x })} data={[{ label: "By LTP", value: "ltp" }, { label: "ATM / ITM / OTM", value: "offset" }]} disabled={disabled} fullWidth />
          {v.strikeMode === "offset" ? (
            <Select value={v.strike} onChange={(x) => x && set({ strike: x })} data={PIVOT_STRIKE_GROUPS.map((g) => ({ group: g.group, items: g.items }))} allowDeselect={false} disabled={disabled} aria-label="Strike" />
          ) : (
            <Group gap="xs" wrap="nowrap" align="flex-start">
              <Select value={v.ltpMode} onChange={(x) => x && set({ ltpMode: x })} data={PIVOT_LTP_MODES} allowDeselect={false} disabled={disabled} aria-label="LTP rule" w={140} />
              {num(v.ltpValue, (x) => set({ ltpValue: x }), { min: 1, step: 10, leftSection: "₹", "aria-label": "LTP", error: !pos(v.ltpValue) ? "Enter a price" : null })}
            </Group>
          )}
        </Box>

        <Box
          title="Per-trade SL"
          hint={v.tradeSl.enabled ? `Exits the option when it is ${v.tradeSl.value} ${v.tradeSl.unit === "points" ? "points" : "rupees"} below the entry price (rupees count the lots).` : "Off: only the level stop."}
          right={<Switch size="sm" checked={v.tradeSl.enabled} onChange={(e) => sub("tradeSl", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Per-trade SL" />}
        >
          <SegmentedControl value={v.tradeSl.unit} onChange={(x) => sub("tradeSl", { unit: x, value: x === "points" ? 20 : 1500 })} data={[{ label: "Points", value: "points" }, { label: "MTM ₹", value: "mtm" }]} disabled={disabled || !v.tradeSl.enabled} fullWidth />
          {num(v.tradeSl.value, (x) => sub("tradeSl", { value: x }), { disabled: disabled || !v.tradeSl.enabled, min: 0.5, step: v.tradeSl.unit === "points" ? 5 : 500, leftSection: money(v.tradeSl.unit), thousandSeparator: ",", "aria-label": "Per-trade SL value", error: v.tradeSl.enabled && !pos(v.tradeSl.value) ? "Above 0" : null })}
        </Box>

        <Box
          title="Target"
          hint={v.sideTarget === "trade" ? "A target on every trade from its entry price." : "No target: trades end on the index target, the level stop, trail, day limit or 15:14."}
        >
          <SegmentedControl value={v.sideTarget} onChange={(x) => set({ sideTarget: x })} data={[{ label: "Per trade", value: "trade" }, { label: "None", value: "none" }]} disabled={disabled} fullWidth />
          {v.sideTarget === "trade" && (
            <>
              <SegmentedControl value={v.tradeTarget.kind} onChange={(x) => sub("tradeTarget", { kind: x })} data={[{ label: "Fixed", value: "fixed" }, { label: "Recover loss + target", value: "recover" }]} disabled={disabled} fullWidth />
              <Group gap="xs" wrap="nowrap" align="flex-start">
                <SegmentedControl value={v.tradeTarget.unit} onChange={(x) => sub("tradeTarget", { unit: x, value: x === "points" ? 30 : 2000 })} data={[{ label: "Pts", value: "points" }, { label: "₹", value: "mtm" }]} disabled={disabled} />
                {num(v.tradeTarget.value, (x) => sub("tradeTarget", { value: x }), { min: 0.5, step: v.tradeTarget.unit === "points" ? 5 : 500, leftSection: money(v.tradeTarget.unit), thousandSeparator: ",", "aria-label": "Target value", error: !pos(v.tradeTarget.value) ? "Above 0" : null })}
              </Group>
            </>
          )}
        </Box>

        <Box
          title="Re-entry after SL"
          hint={v.reentrySl ? "After a losing exit the side can trade again." : "Off: after a losing exit (level stop, trade SL or trail at a loss) that side takes no more trades that day."}
          right={<Switch size="sm" checked={v.reentrySl} onChange={(e) => set({ reentrySl: e.currentTarget.checked })} disabled={disabled} aria-label="Re-entry after SL" />}
        />

        <Box
          title="Re-entry after target"
          hint={v.reentryTarget ? "After a target the side can trade again." : "Off: once a side hits its target it takes no more trades that day."}
          right={<Switch size="sm" checked={v.reentryTarget} onChange={(e) => set({ reentryTarget: e.currentTarget.checked })} disabled={disabled || v.sideTarget !== "trade"} aria-label="Re-entry after target" />}
        />

        <Box
          title="Max trades per day"
          hint={v.maxTrades.enabled ? `No new entry once ${v.maxTrades.value} trade${Number(v.maxTrades.value) === 1 ? "" : "s"} (both sides together) have been taken; an open trade still runs to its exit.` : "Off: no limit on the number of trades."}
          right={<Switch size="sm" checked={v.maxTrades.enabled} onChange={(e) => sub("maxTrades", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Max trades per day" />}
        >
          {num(v.maxTrades.value, (x) => sub("maxTrades", { value: x }), { disabled: disabled || !v.maxTrades.enabled, min: 1, max: 100, step: 1, allowDecimal: false, "aria-label": "Max trades", error: v.maxTrades.enabled && !whole(v.maxTrades.value, 1, 100) ? "1 to 100" : null })}
        </Box>

        <Box title="Lots" hint="Start lot and the most it can grow to.">
          <Group gap="xs" wrap="nowrap" align="flex-start">
            {num(v.startLot, (x) => set({ startLot: x }), { min: 1, max: 100, step: 1, allowDecimal: false, leftSection: "start", "aria-label": "Start lot", error: !whole(v.startLot, 1, 100) ? "1 to 100" : null })}
            {num(v.maxLot, (x) => set({ maxLot: x }), { min: 1, max: 200, step: 1, allowDecimal: false, leftSection: "max", "aria-label": "Max lot", error: !whole(v.maxLot, Number(v.startLot) || 1, 200) ? "At least start" : null })}
          </Group>
        </Box>

        <Box
          title="Lot increase"
          hint={v.lotIncrease.enabled ? (v.lotIncreaseOn === "sl" ? `+${v.lotIncrease.value} lot after every ${v.lotIncreaseEvery === 1 ? "stop loss" : `${v.lotIncreaseEvery} stop losses in a row`}; back to the start lot after a target.` : `+${v.lotIncrease.value} lot after every ${v.lotIncreaseEvery === 1 ? "target" : `${v.lotIncreaseEvery} targets in a row`}; back to the start lot after a stop.`) : "Off: the lot stays at the start lot."}
          right={<Switch size="sm" checked={v.lotIncrease.enabled} onChange={(e) => sub("lotIncrease", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Lot increase" />}
        >
          <Group gap="xs" wrap="nowrap" align="flex-start">
            {num(v.lotIncrease.value, (x) => sub("lotIncrease", { value: x }), { disabled: disabled || !v.lotIncrease.enabled, min: 1, max: 50, step: 1, allowDecimal: false, leftSection: "+lots", "aria-label": "Lots added", error: v.lotIncrease.enabled && !whole(v.lotIncrease.value, 1, 50) ? "1 to 50" : null })}
            {num(v.lotIncreaseEvery, (x) => set({ lotIncreaseEvery: x }), { disabled: disabled || !v.lotIncrease.enabled, min: 1, max: 20, step: 1, allowDecimal: false, leftSection: "every", "aria-label": "Every N consecutive stop losses", error: !whole(v.lotIncreaseEvery, 1, 20) ? "1 to 20" : null })}
          </Group>
          <SegmentedControl value={v.lotIncreaseOn} onChange={(x) => set({ lotIncreaseOn: x })} data={[{ label: "After SL", value: "sl" }, { label: "After target", value: "target" }]} disabled={disabled || !v.lotIncrease.enabled} fullWidth />
        </Box>

        <Box
          title="Trailing SL"
          hint={
            v.trail.mode === "off"
              ? "Off."
              : v.trail.mode === "heikin"
                ? `After the first ${v.trail.haTimeframe}-min Heikin Ashi candle completes, the stop is that candle's low (high for a PE) and follows each next candle, never backwards. Replaces the level stop once it has started.`
                : `Starts when the profit reaches the start; the stop then sits at the entry and moves up one step each time the profit grows by a step. Replaces the level stop once it has started.`
          }
        >
          <SegmentedControl value={v.trail.mode} onChange={(x) => sub("trail", { mode: x, ...(x === "mtm" ? { start: 2000, step: 1000 } : x === "points" ? { start: 20, step: 10 } : {}) })} data={[{ label: "Off", value: "off" }, { label: "Points", value: "points" }, { label: "MTM ₹", value: "mtm" }, { label: "Heikin Ashi", value: "heikin" }]} disabled={disabled} fullWidth />
          {(v.trail.mode === "points" || v.trail.mode === "mtm") && (
            <Group gap="xs" wrap="nowrap" align="flex-start">
              {num(v.trail.start, (x) => sub("trail", { start: x }), { min: 0.5, step: v.trail.mode === "points" ? 5 : 500, leftSection: "start", thousandSeparator: ",", "aria-label": "Trailing start", error: !pos(v.trail.start) ? "Above 0" : null })}
              {num(v.trail.step, (x) => sub("trail", { step: x }), { min: 0.5, step: v.trail.mode === "points" ? 5 : 500, leftSection: "step", thousandSeparator: ",", "aria-label": "Trailing step", error: !pos(v.trail.step) ? "Above 0" : null })}
            </Group>
          )}
          {v.trail.mode === "heikin" && <SegmentedControl value={String(v.trail.haTimeframe)} onChange={(x) => sub("trail", { haTimeframe: Number(x) })} data={tfData} disabled={disabled} fullWidth />}
        </Box>

        <Box
          title="No new entries between"
          hint={v.noEntry.enabled ? "Only new entries are blocked; open trades run on. From is included, to is not." : "Off: entries any time from 09:17 to 15:14."}
          right={<Switch size="sm" checked={v.noEntry.enabled} onChange={(e) => sub("noEntry", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="No entry ranges" />}
        >
          {v.noEntry.ranges.map((r, i) => {
            const okT = (x) => /^([01]\d|2[0-3]):[0-5]\d$/.test(x);
            const bad = v.noEntry.enabled && !(okT(r.from) && okT(r.to) && r.from < r.to);
            const edit = (patch) => sub("noEntry", { ranges: v.noEntry.ranges.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
            return (
              <Group key={i} gap="xs" wrap="nowrap" align="flex-start">
                <input type="time" value={r.from} onChange={(e) => edit({ from: e.target.value })} disabled={disabled || !v.noEntry.enabled} aria-label="From" style={{ flex: 1, padding: 6, borderRadius: 6, border: `1px solid ${bad ? "var(--mantine-color-red-6)" : "var(--mantine-color-gray-4)"}` }} />
                <Text size="sm" mt={6}>
                  to
                </Text>
                <input type="time" value={r.to} onChange={(e) => edit({ to: e.target.value })} disabled={disabled || !v.noEntry.enabled} aria-label="To" style={{ flex: 1, padding: 6, borderRadius: 6, border: `1px solid ${bad ? "var(--mantine-color-red-6)" : "var(--mantine-color-gray-4)"}` }} />
                <ActionIcon variant="subtle" color="red" mt={2} disabled={disabled || !v.noEntry.enabled || v.noEntry.ranges.length <= 1} onClick={() => sub("noEntry", { ranges: v.noEntry.ranges.filter((_, j) => j !== i) })} aria-label="Remove range">
                  ✕
                </ActionIcon>
              </Group>
            );
          })}
          <Button size="xs" variant="light" disabled={disabled || !v.noEntry.enabled || v.noEntry.ranges.length >= 10} onClick={() => sub("noEntry", { ranges: [...v.noEntry.ranges, { from: "14:00", to: "14:30" }] })}>
            Add range
          </Button>
        </Box>

        <SkipWeekdaysField value={v.skipWeekdays} onChange={(skipWeekdays) => set({ skipWeekdays })} disabled={disabled} />

        {[["dayTarget", "Day MTM target"], ["daySl", "Day MTM SL"]].map(([key, label]) => (
          <Box
            key={key}
            title={label}
            hint={key === "dayTarget" ? "Closes both sides at this combined profit (₹)." : "Closes both sides at this combined loss (₹)."}
            right={<Switch size="sm" checked={v[key].enabled} onChange={(e) => sub(key, { enabled: e.currentTarget.checked })} disabled={disabled} aria-label={label} />}
          >
            {num(v[key].value, (x) => sub(key, { value: x }), { disabled: disabled || !v[key].enabled, min: 1, step: 500, leftSection: "₹", thousandSeparator: ",", "aria-label": label, error: v[key].enabled && !pos(v[key].value) ? "Enter an amount" : null })}
          </Box>
        ))}
      </SimpleGrid>
    </Paper>
  );
};
