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

/** Settings for Supertrend_strategy (nifty_supertrend_option_buying). */
export const SupertrendOptionsForm = ({ value: v, onChange, disabled }) => {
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
        <Box title="Candle timeframe" hint="NIFTY candles the Supertrend is calculated on and the candle-close entry / exit read. Tick rules use 1-minute prices.">
          <SegmentedControl value={String(v.timeframe)} onChange={(x) => set({ timeframe: Number(x) })} data={tfData} disabled={disabled} fullWidth />
        </Box>

        <Box
          title="Supertrend scale"
          hint={`Supertrend (${v.stPeriod}, ${v.stFactor}) on the NIFTY chart: bullish buys a CE, bearish buys a PE. It runs over the previous days too, so it is warmed up at 09:15.`}
        >
          <Group gap="xs" wrap="nowrap" align="flex-start">
            {num(v.stPeriod, (x) => set({ stPeriod: x }), { min: 1, max: 100, step: 1, allowDecimal: false, leftSection: "period", "aria-label": "Supertrend period", error: !whole(v.stPeriod, 1, 100) ? "1 to 100" : null })}
            {num(v.stFactor, (x) => set({ stFactor: x }), { min: 0.1, max: 20, step: 0.1, decimalScale: 2, leftSection: "factor", "aria-label": "Supertrend factor", error: !(Number(v.stFactor) > 0 && Number(v.stFactor) <= 20) ? "Above 0" : null })}
          </Group>
        </Box>

        <Box
          title="First entry: first candle close"
          hint={v.firstCandle ? "The first entry of the day also needs the close beyond the close of the first 1-min candle (09:15): a CE above it, a PE below it. Later entries only need the Supertrend." : "Off: the first entry is taken as soon as the Supertrend says so."}
          right={<Switch size="sm" checked={v.firstCandle} onChange={(e) => set({ firstCandle: e.currentTarget.checked })} disabled={disabled} aria-label="First candle close breakout" />}
        />

        <Box
          title="Entry on a candle close"
          hint={v.closeEntry ? `A ${v.timeframe}-min candle closes while flat and the Supertrend is on the trade's side; filled at the next tick.` : "Off."}
          right={<Switch size="sm" checked={v.closeEntry} onChange={(e) => set({ closeEntry: e.currentTarget.checked })} disabled={disabled || (!v.tickEntry && v.closeEntry)} aria-label="Candle close entry" />}
        />

        <Box
          title="Entry on a tick"
          hint={v.tickEntry ? "While flat, a tick through the Supertrend line against its trend enters before the candle closes (a CE through the upper line, a PE through the lower line). Whichever entry comes first wins." : "Off."}
          right={<Switch size="sm" checked={v.tickEntry} onChange={(e) => set({ tickEntry: e.currentTarget.checked })} disabled={disabled || (!v.closeEntry && v.tickEntry)} aria-label="Tick entry" />}
        />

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
          hint={v.tradeSl.enabled ? `Exits the option when it is ${v.tradeSl.value} ${v.tradeSl.unit === "points" ? "points" : "rupees"} below the entry price (rupees count the lots).` : "Off: only the Supertrend exit."}
          right={<Switch size="sm" checked={v.tradeSl.enabled} onChange={(e) => sub("tradeSl", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Per-trade SL" />}
        >
          <SegmentedControl value={v.tradeSl.unit} onChange={(x) => sub("tradeSl", { unit: x, value: x === "points" ? 20 : 1500 })} data={[{ label: "Points", value: "points" }, { label: "MTM ₹", value: "mtm" }]} disabled={disabled || !v.tradeSl.enabled} fullWidth />
          {num(v.tradeSl.value, (x) => sub("tradeSl", { value: x }), { disabled: disabled || !v.tradeSl.enabled, min: 0.5, step: v.tradeSl.unit === "points" ? 5 : 500, leftSection: money(v.tradeSl.unit), thousandSeparator: ",", "aria-label": "Per-trade SL value", error: v.tradeSl.enabled && !pos(v.tradeSl.value) ? "Above 0" : null })}
        </Box>

        <Box
          title="Target"
          hint={v.sideTarget === "trade" ? "A target on every trade from its entry price." : "No target: trades end on the Supertrend turning, a stop, trail, day limit or 15:14."}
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
          hint={v.reentrySl ? "After a losing exit the side can trade again." : "Off: after a losing exit (stop, trail or Supertrend turn at a loss) that side takes no more trades that day."}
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
                ? `After the first ${v.trail.haTimeframe}-min Heikin Ashi candle completes, the stop is that candle's low (high for a PE) and follows each next candle, never backwards. Replaces the Supertrend exit once it has started.`
                : `Starts when the profit reaches the start; the stop then sits at the entry and moves up one step each time the profit grows by a step. Replaces the Supertrend exit once it has started.`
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
