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

/** Settings for Pivot_based_buying_strategy (pivot_option_buying_cum). */
export const PivotBasedOptionsForm = ({ value: v, onChange, disabled }) => {
  const set = (patch) => onChange({ ...v, ...patch });
  const sub = (key, patch) => onChange({ ...v, [key]: { ...v[key], ...patch } });
  const index = v.mode === "index";
  const pos = (x) => Number(x) > 0;
  const whole = (x, min, max) => Number.isInteger(Number(x)) && Number(x) >= min && Number(x) <= max;
  const money = (unit) => (unit === "points" ? "pts" : "₹");
  const tfData = PIVOT_TIMEFRAMES.map((t) => ({ label: `${t}m`, value: String(t) }));
  const num = (val, onC, extra = {}) => <NumberInput value={val} onChange={onC} disabled={disabled} min={0} decimalScale={2} {...extra} />;

  return (
    <Paper withBorder radius="md" p="sm" bg="var(--mantine-color-gray-0)">
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
        <Box
          title="Trade on"
          hint={index ? "NIFTY chart gives the signals: a close above a pivot buys a CE, a close below buys a PE. The strike is chosen at the entry." : "Each option (CE, PE) on its own chart with its own pivots; the strike is picked at 09:16."}
        >
          <SegmentedControl value={v.mode} onChange={(x) => set({ mode: x, ...(x === "index" && v.confirm.type === "vwap" ? { confirm: { ...v.confirm, type: "off" } } : {}) })} data={[{ label: "Option chart", value: "option" }, { label: "Index chart", value: "index" }]} disabled={disabled} fullWidth />
        </Box>

        <Box title="Candle timeframe" hint={`${index ? "NIFTY" : "Option"} candles the candle-close entry, stop loss and confirmation read. Tick rules use 1-minute prices.`}>
          <SegmentedControl value={String(v.timeframe)} onChange={(x) => set({ timeframe: Number(x) })} data={tfData} disabled={disabled} fullWidth />
        </Box>

        <Box title="Pivot of" hint={`${index ? "NIFTY" : "Each option"}: ${v.pivotDay === "current" ? "the previous trading day's high, low and close (the usual pivot)." : "the day before the previous trading day. Days right after an expiry have no such option data and are skipped."}`}>
          <SegmentedControl value={v.pivotDay} onChange={(x) => set({ pivotDay: x })} data={[{ label: "Previous day", value: "current" }, { label: "Day before", value: "previous" }]} disabled={disabled} fullWidth />
        </Box>

        <Box title="Strike" hint={index ? "Chosen at the moment of entry (CE below / PE above the ATM for ITM)." : "Picked at 09:16 on the option chain."}>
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
          title="Strike change"
          hint={index ? "Not used in index mode (the strike is chosen at every entry)." : v.strikeChange.enabled ? "When the flat option's premium leaves the band, it moves to a strike inside it (also overrides an ATM / ITM pick)." : "Off: the strike picked at 09:16 stays all day."}
          right={<Switch size="sm" checked={v.strikeChange.enabled} onChange={(e) => sub("strikeChange", { enabled: e.currentTarget.checked })} disabled={disabled || index} aria-label="Strike change" />}
        >
          <Group gap="xs" wrap="nowrap">
            {num(v.strikeChange.lower, (x) => sub("strikeChange", { lower: x }), { disabled: disabled || index || !v.strikeChange.enabled, leftSection: "low", "aria-label": "Lower premium", error: v.strikeChange.enabled && !index && !pos(v.strikeChange.lower) ? "Above 0" : null })}
            {num(v.strikeChange.upper, (x) => sub("strikeChange", { upper: x }), { disabled: disabled || index || !v.strikeChange.enabled, leftSection: "high", "aria-label": "Upper premium", error: v.strikeChange.enabled && !index && Number(v.strikeChange.upper) < Number(v.strikeChange.lower) + 10 ? "10 above low" : null })}
          </Group>
        </Box>

        <Box
          title="Pivot buffer entry"
          hint={v.buffer.enabled ? `Buys on the tick ${index ? "that is" : ""} ${v.buffer.value} points beyond the armed pivot (above it; for the index PE side below it). Also the point-based entry after re-arming.` : "Off: only candle-close entries."}
          right={<Switch size="sm" checked={v.buffer.enabled} onChange={(e) => sub("buffer", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Buffer entry" />}
        >
          {num(v.buffer.value, (x) => sub("buffer", { value: x }), { disabled: disabled || !v.buffer.enabled, min: 0.5, step: 1, leftSection: "pts", "aria-label": "Buffer points", error: v.buffer.enabled && !pos(v.buffer.value) ? "Above 0" : null })}
        </Box>

        <Box title="Stop loss on the pivot" hint={`${index ? "On the NIFTY chart. " : ""}${v.slType === "both" ? "Exits on a candle close back through the pivot, or a tick beyond it by the buffer." : v.slType === "close" ? "Exits when a candle closes back through the pivot." : "Exits when the price trades the buffer beyond the pivot."}`}>
          <SegmentedControl value={v.slType} onChange={(x) => set({ slType: x })} data={[{ label: "Close + tick", value: "both" }, { label: "Close", value: "close" }, { label: "Tick", value: "tick" }]} disabled={disabled} fullWidth />
          {num(v.slBuffer, (x) => set({ slBuffer: x }), { disabled: disabled || v.slType === "close", min: 0, step: 1, leftSection: "buf", "aria-label": "Tick stop buffer", error: !(Number(v.slBuffer) >= 0) ? "0 or more" : null })}
        </Box>

        <Box
          title="Per-trade SL"
          hint={v.tradeSl.enabled ? `Exits the option when it is ${v.tradeSl.value} ${v.tradeSl.unit === "points" ? "points" : "rupees"} below the entry price (rupees count the lots).` : "Off: only the pivot stop."}
          right={<Switch size="sm" checked={v.tradeSl.enabled} onChange={(e) => sub("tradeSl", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Per-trade SL" />}
        >
          <SegmentedControl value={v.tradeSl.unit} onChange={(x) => sub("tradeSl", { unit: x, value: x === "points" ? 20 : 1500 })} data={[{ label: "Points", value: "points" }, { label: "MTM ₹", value: "mtm" }]} disabled={disabled || !v.tradeSl.enabled} fullWidth />
          {num(v.tradeSl.value, (x) => sub("tradeSl", { value: x }), { disabled: disabled || !v.tradeSl.enabled, min: 0.5, step: v.tradeSl.unit === "points" ? 5 : 500, leftSection: money(v.tradeSl.unit), thousandSeparator: ",", "aria-label": "Per-trade SL value", error: v.tradeSl.enabled && !pos(v.tradeSl.value) ? "Above 0" : null })}
        </Box>

        <Box
          title="Target"
          hint={v.sideTarget === "cumulative" ? "Cumulative side target: ₹3,250, then +₹3,250 each time (the old behaviour)." : v.sideTarget === "trade" ? "A target on every trade from its entry price." : "No target: trades end on a stop, trail, day limit or 15:14."}
        >
          <SegmentedControl value={v.sideTarget} onChange={(x) => set({ sideTarget: x })} data={[{ label: "Cumulative", value: "cumulative" }, { label: "Per trade", value: "trade" }, { label: "None", value: "none" }]} disabled={disabled} fullWidth />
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
          title="Re-arm after target"
          hint={v.rearm ? "After a target, a fresh pivot touch is needed before the next entry (a stop always needs one)." : "Off: after a target the next entry can follow straight away when its condition matches."}
          right={<Switch size="sm" checked={v.rearm} onChange={(e) => set({ rearm: e.currentTarget.checked })} disabled={disabled} aria-label="Re-arm" />}
        />

        <Box title="Lots" hint="Start lot, the most it can grow to, and the lot after every target.">
          <Group gap="xs" wrap="nowrap" align="flex-start">
            {num(v.startLot, (x) => set({ startLot: x }), { min: 1, max: 100, step: 1, allowDecimal: false, leftSection: "start", "aria-label": "Start lot", error: !whole(v.startLot, 1, 100) ? "1 to 100" : null })}
            {num(v.maxLot, (x) => set({ maxLot: x }), { min: 1, max: 200, step: 1, allowDecimal: false, leftSection: "max", "aria-label": "Max lot", error: !whole(v.maxLot, Number(v.startLot) || 1, 200) ? "At least start" : null })}
          </Group>
        </Box>

        <Box
          title="Lot increase on SL"
          hint={v.lotIncrease.enabled ? `+${v.lotIncrease.value} lot after every ${v.lotIncreaseEvery === 1 ? "stop loss" : `${v.lotIncreaseEvery} stop losses in a row`}; back to the start lot after a target.` : "Off: the lot stays at the start lot."}
          right={<Switch size="sm" checked={v.lotIncrease.enabled} onChange={(e) => sub("lotIncrease", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Lot increase" />}
        >
          <Group gap="xs" wrap="nowrap" align="flex-start">
            {num(v.lotIncrease.value, (x) => sub("lotIncrease", { value: x }), { disabled: disabled || !v.lotIncrease.enabled, min: 1, max: 50, step: 1, allowDecimal: false, leftSection: "+lots", "aria-label": "Lots added", error: v.lotIncrease.enabled && !whole(v.lotIncrease.value, 1, 50) ? "1 to 50" : null })}
            {num(v.lotIncreaseEvery, (x) => set({ lotIncreaseEvery: x }), { disabled: disabled || !v.lotIncrease.enabled, min: 1, max: 20, step: 1, allowDecimal: false, leftSection: "every", "aria-label": "Every N consecutive stop losses", error: !whole(v.lotIncreaseEvery, 1, 20) ? "1 to 20" : null })}
          </Group>
        </Box>

        <Box
          title="Trailing SL"
          hint={
            v.trail.mode === "off"
              ? "Off."
              : v.trail.mode === "heikin"
                ? `After the first ${v.trail.haTimeframe}-min Heikin Ashi candle completes, the stop is that candle's low (high for the index PE side) and follows each next candle, never backwards. Replaces the pivot stop.`
                : `Starts when the profit reaches the start; the stop then sits at the entry and moves up one step each time the profit grows by a step. Replaces the pivot stop.`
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
          title="Entry confirmation"
          hint={
            v.confirm.type === "off"
              ? "Off."
              : `The last completed ${v.timeframe}-min candle must close ${index ? "above the " + (v.confirm.type === "ema" ? "EMA for a CE, below it for a PE" : "VWAP") : "above the " + (v.confirm.type === "ema" ? "EMA" : "VWAP")} on the ${index ? "NIFTY" : "option"} chart (candle based).`
          }
        >
          <SegmentedControl value={v.confirm.type} onChange={(x) => sub("confirm", { type: x })} data={[{ label: "Off", value: "off" }, { label: "EMA", value: "ema" }, { label: "VWAP", value: "vwap", disabled: index }]} disabled={disabled} fullWidth />
          {v.confirm.type === "ema" && num(v.confirm.period, (x) => sub("confirm", { period: x }), { min: 1, max: 500, step: 1, allowDecimal: false, leftSection: "EMA", "aria-label": "EMA period", error: !whole(v.confirm.period, 1, 500) ? "1 to 500" : null })}
          {index && <Text size="xs" c="dimmed">VWAP needs option volume, so it is only for option charts.</Text>}
        </Box>

        <Box
          title="No new entries between"
          hint={v.noEntry.enabled ? "Only new entries are blocked; open trades run on. Pivot touches still arm inside a range. From is included, to is not." : "Off: entries any time from 09:17 to 15:14."}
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
