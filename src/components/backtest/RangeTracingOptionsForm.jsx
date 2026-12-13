import React, { useState } from "react";
import { ActionIcon, Button, Chip, Group, NumberInput, Paper, SegmentedControl, Select, SimpleGrid, Stack, Switch, Text, TextInput } from "@mantine/core";
import { SkipWeekdaysField } from "./SkipWeekdaysField";
import { PIVOT_LTP_MODES, PIVOT_STRIKE_GROUPS, PIVOT_TIMEFRAMES } from "./pivotBasedOptions";
import { RANGE_BASES, RANGE_TRACKING_TF, parseEmaLengths, rangeEnd, rangeTimesError } from "./rangeTracingOptions";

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

/** "9, 21, 50": keeps what is being typed, passes on the list when it is a valid one */
const EmaLengthsInput = ({ value, onChange, disabled }) => {
  const [text, setText] = useState(value.join(", "));
  return (
    <TextInput
      value={text}
      onChange={(e) => {
        setText(e.currentTarget.value);
        onChange(parseEmaLengths(e.currentTarget.value) ?? []);
      }}
      disabled={disabled}
      leftSection="EMA"
      leftSectionWidth={48}
      aria-label="EMA lengths"
      error={parseEmaLengths(text) ? null : "Up to 5 lengths, like 9, 21"}
    />
  );
};

const INDICATORS = [
  { value: "supertrend", label: "Supertrend" },
  { value: "rsi", label: "RSI" },
  { value: "hull", label: "Hull MA" },
  { value: "emas", label: "EMA" },
  { value: "vwap", label: "VWAP" },
];

/** Settings for Range_tracing_strategy (range_tracing_strategy). */
export const RangeTracingOptionsForm = ({ value: v, onChange, disabled }) => {
  const set = (patch) => onChange({ ...v, ...patch });
  const sub = (key, patch) => onChange({ ...v, [key]: { ...v[key], ...patch } });
  const index = v.mode === "index";
  const sell = v.tradeType === "sell";
  const heikin = v.candleType === "heikin";
  const noRange = v.entryLine === "none";
  const candleTrail = v.trail.mode === "candle";
  const timesError = rangeTimesError(v);
  const candleName = heikin ? "Heikin Ashi" : "normal";
  const chosen = [...["supertrend", "rsi", "hull", "emas"].filter((k) => v[k].enabled), ...(v.confirm.type === "vwap" ? ["vwap"] : [])];
  const choose = (list) =>
    onChange({
      ...v,
      ...Object.fromEntries(["supertrend", "rsi", "hull", "emas"].map((k) => [k, { ...v[k], enabled: list.includes(k) }])),
      confirm: { ...v.confirm, type: list.includes("vwap") ? "vwap" : "off" },
    });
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
          hint={index
            ? (sell ? "NIFTY chart gives the signals: a break above the range sells a PE, a break below sells a CE. The strike is chosen at the entry." : "NIFTY chart gives the signals: a break above the range buys a CE, a break below buys a PE. The strike is chosen at the entry.")
            : (sell ? "Each option (CE, PE) on its own chart with its own range: an option breaking below its range is sold; the strike is picked at 09:16." : "Each option (CE, PE) on its own chart with its own range, buying only; the strike is picked at 09:16.")}
        >
          <SegmentedControl value={v.mode} onChange={(x) => set({ mode: x, ...(x === "index" && v.confirm.type === "vwap" ? { confirm: { ...v.confirm, type: "off" } } : {}) })} data={[{ label: "Option chart", value: "option" }, { label: "Index chart", value: "index" }]} disabled={disabled} fullWidth />
        </Box>

        <Box
          title="Trading type"
          hint={sell ? "Selling: the mirror image of buying. Profit when the sold option falls; the target sits below the entry price and the stop above it." : "Buying: profit when the bought option rises."}
        >
          <SegmentedControl value={v.tradeType} onChange={(x) => set({ tradeType: x })} data={[{ label: "Buying", value: "buy" }, { label: "Selling", value: "sell" }]} disabled={disabled} fullWidth />
        </Box>

        <Box title="Candle type" hint={heikin ? "Entry, stop, trailing and indicators read Heikin Ashi candles. Trades still fill at real prices." : "Ordinary candles."}>
          <SegmentedControl value={v.candleType} onChange={(x) => set({ candleType: x })} data={[{ label: "Normal", value: "normal" }, { label: "Heikin Ashi", value: "heikin" }]} disabled={disabled} fullWidth />
          {heikin && !noRange && (
            <>
              <Text size="xs" fw={500}>Range marked by</Text>
              <SegmentedControl value={v.rangeCandle} onChange={(x) => set({ rangeCandle: x })} data={[{ label: "Normal candle", value: "normal" }, { label: "Heikin Ashi candle", value: "heikin" }]} disabled={disabled} fullWidth />
            </>
          )}
        </Box>

        <Box
          title="Entry line"
          hint={noRange ? "No range: the candle colour gives the entry (green / red), and the stop is that candle's low / high." : "A range is drawn and the candle has to close beyond it."}
        >
          <SegmentedControl value={v.entryLine} onChange={(x) => set({ entryLine: x, ...(x === "none" ? { closeEntry: true, pointEntry: { ...v.pointEntry, enabled: false } } : {}) })} data={[{ label: "Range", value: "range" }, { label: "None (colour only)", value: "none" }]} disabled={disabled} fullWidth />
        </Box>

        <Box title="Candle timeframe" hint={`${index ? "NIFTY" : "Option"} candles the candle-close entry, stop loss and confirmation read. Tick rules use 1-minute prices.`}>
          <SegmentedControl value={String(v.timeframe)} onChange={(x) => set({ timeframe: Number(x) })} data={tfData} disabled={disabled} fullWidth />
        </Box>

        {!noRange && (
          <>
        <Box title="Range tracked by" hint={`${v.tracking.kind === "candle" ? "One candle from the start time" : "Everything between from and to"}${rangeEnd(v.tracking) ? `; the range is complete at ${rangeEnd(v.tracking)} and nothing trades before that` : ""}.`}>
          <SegmentedControl value={v.tracking.kind} onChange={(x) => sub("tracking", { kind: x })} data={[{ label: "Candle", value: "candle" }, { label: "Time", value: "time" }]} disabled={disabled} fullWidth />
          {v.tracking.kind === "candle" ? (
            <Group gap="xs" wrap="nowrap" align="flex-start">
              <input type="time" value={v.tracking.start} onChange={(e) => sub("tracking", { start: e.target.value })} disabled={disabled} aria-label="Candle start" style={{ flex: 1, padding: 6, borderRadius: 6, border: "1px solid var(--mantine-color-gray-4)" }} />
              <Select value={String(v.tracking.tf)} onChange={(x) => x && sub("tracking", { tf: Number(x) })} data={RANGE_TRACKING_TF.map((t) => ({ label: `${t} min`, value: String(t) }))} allowDeselect={false} disabled={disabled} aria-label="Candle timeframe" w={110} />
            </Group>
          ) : (
            <Group gap="xs" wrap="nowrap" align="flex-start">
              <input type="time" value={v.tracking.from} onChange={(e) => sub("tracking", { from: e.target.value })} disabled={disabled} aria-label="From" style={{ flex: 1, padding: 6, borderRadius: 6, border: "1px solid var(--mantine-color-gray-4)" }} />
              <Text size="sm" mt={6}>
                to
              </Text>
              <input type="time" value={v.tracking.to} onChange={(e) => sub("tracking", { to: e.target.value })} disabled={disabled} aria-label="To" style={{ flex: 1, padding: 6, borderRadius: 6, border: "1px solid var(--mantine-color-gray-4)" }} />
            </Group>
          )}
          {!rangeEnd(v.tracking) && <Text size="xs" c="red">Enter valid times (from before to).</Text>}
        </Box>

        <Box title="Range lines" hint={v.basis === "highlow" ? "Upper line = highest high, lower line = lowest low of the range." : v.basis === "openclose" ? "Upper line = the larger of the open and the close, lower line = the smaller." : (sell ? "One line at that value: a break below it sells (index: above it sells a PE), a close back through it is the stop." : "One line at that value: above it buys, a close back below it is the stop (index: below it buys a PE).")}>
          <Select value={v.basis} onChange={(x) => x && set({ basis: x })} data={RANGE_BASES} allowDeselect={false} disabled={disabled} aria-label="Range lines" />
        </Box>
          </>
        )}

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
          title="Entry on a candle close"
          hint={v.closeEntry ? `${v.confirmCandles === 2 ? "Two" : "One"} ${v.timeframe}-min ${candleName} candle${v.confirmCandles === 2 ? "s in a row" : ""} ${noRange ? "of the trade's colour" : `closing beyond the line (${heikin ? "with the trade's colour" : "average price rule"})`}, filled at the next tick.` : "Off."}
          right={<Switch size="sm" checked={v.closeEntry} onChange={(e) => set({ closeEntry: e.currentTarget.checked })} disabled={disabled || !v.pointEntry.enabled} aria-label="Candle close entry" />}
        >
          <SegmentedControl value={String(v.confirmCandles)} onChange={(x) => set({ confirmCandles: Number(x) })} data={[{ label: "Single candle", value: "1" }, { label: "Double candle", value: "2" }]} disabled={disabled || !v.closeEntry} fullWidth />
        </Box>

        <Box
          title="Point based entry (tick)"
          hint={v.pointEntry.enabled ? `${sell ? "Sells" : "Buys"} on the first tick ${v.pointEntry.value} points beyond the line (0 = the line itself). Whichever entry comes first wins.` : "Off."}
          right={<Switch size="sm" checked={v.pointEntry.enabled} onChange={(e) => sub("pointEntry", { enabled: e.currentTarget.checked })} disabled={disabled || noRange || (!v.closeEntry && v.pointEntry.enabled)} aria-label="Point entry" />}
        >
          {num(v.pointEntry.value, (x) => sub("pointEntry", { value: x }), { disabled: disabled || !v.pointEntry.enabled, min: 0, step: 1, leftSection: "pts", "aria-label": "Buffer points", error: v.pointEntry.enabled && !(Number(v.pointEntry.value) >= 0) ? "0 or more" : null })}
        </Box>

        <Box title="Stop loss" hint={candleTrail ? "The candle trail below is the stop, from the entry on. This setting chooses how it is hit." : noRange ? "The signal candle's low / high." : `${index ? "On the NIFTY chart. " : ""}${v.basis === "highlow" || v.basis === "openclose" ? (v.slLine === "opposite" ? "On the other line of the range. " : "Back through the broken line. ") : "Back through the line. "}${v.slType === "both" ? "Exits on a candle close through it, or a tick beyond it by the buffer." : v.slType === "close" ? "Exits when a candle closes through it." : "Exits when the price trades the buffer beyond it."}`}>
          {!noRange && !candleTrail && (v.basis === "highlow" || v.basis === "openclose") && (
            <SegmentedControl value={v.slLine} onChange={(x) => set({ slLine: x })} data={[{ label: "Other line", value: "opposite" }, { label: "Broken line", value: "entry" }]} disabled={disabled} fullWidth />
          )}
          <SegmentedControl value={v.slType} onChange={(x) => set({ slType: x })} data={[{ label: "Close + tick", value: "both" }, { label: "Close", value: "close" }, { label: "Tick", value: "tick" }]} disabled={disabled} fullWidth />
          {num(v.slBuffer, (x) => set({ slBuffer: x }), { disabled: disabled || candleTrail || v.slType === "close", min: 0, step: 1, leftSection: "buf", "aria-label": "Tick stop buffer", error: !(Number(v.slBuffer) >= 0) ? "0 or more" : null })}
        </Box>

        <Box
          title="Per-trade SL"
          hint={v.tradeSl.enabled ? `Exits the option when it is ${v.tradeSl.value} ${v.tradeSl.unit === "points" ? "points" : "rupees"} below the entry price (rupees count the lots).` : "Off: only the range stop."}
          right={<Switch size="sm" checked={v.tradeSl.enabled} onChange={(e) => sub("tradeSl", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Per-trade SL" />}
        >
          <SegmentedControl value={v.tradeSl.unit} onChange={(x) => sub("tradeSl", { unit: x, value: x === "points" ? 20 : 1500 })} data={[{ label: "Points", value: "points" }, { label: "MTM ₹", value: "mtm" }]} disabled={disabled || !v.tradeSl.enabled} fullWidth />
          {num(v.tradeSl.value, (x) => sub("tradeSl", { value: x }), { disabled: disabled || !v.tradeSl.enabled, min: 0.5, step: v.tradeSl.unit === "points" ? 5 : 500, leftSection: money(v.tradeSl.unit), thousandSeparator: ",", "aria-label": "Per-trade SL value", error: v.tradeSl.enabled && !pos(v.tradeSl.value) ? "Above 0" : null })}
        </Box>

        <Box
          title="Target"
          hint={v.sideTarget === "trade" ? "A target on every trade from its entry price." : "No target: trades end on a stop, trail, day limit or 15:14."}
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
          title="Allow re-entry after target"
          hint={v.allowReentry ? "On: after a target that side can trade again (the re-arm setting below applies)." : "Off: once a side hits its target it takes no more trades that day."}
          right={<Switch size="sm" checked={v.allowReentry} onChange={(e) => set({ allowReentry: e.currentTarget.checked })} disabled={disabled} aria-label="Allow re-entry after target" />}
        />

        <Box
          title="Re-arm"
          hint={v.rearmMode === "colour" ? `After an exit an opposite ${candleName} candle has to be seen, then the entry condition again.` : noRange ? "With no range line the next matching candle can enter." : "After a stop the price has to touch the line again."}
        >
          <SegmentedControl value={v.rearmMode} onChange={(x) => set({ rearmMode: x })} data={[{ label: noRange ? "None" : "Retest", value: "retest" }, { label: "Colour change", value: "colour" }]} disabled={disabled} fullWidth />
          <Switch size="sm" label="Also after a target (off: the next entry can follow straight away)" checked={v.rearm} onChange={(e) => set({ rearm: e.currentTarget.checked })} disabled={disabled || !v.allowReentry} />
        </Box>

        <Box
          title="Max trades per day"
          hint={v.maxTrades.enabled ? `No new entry once ${v.maxTrades.value} trade${Number(v.maxTrades.value) === 1 ? "" : "s"} (both sides together) have been taken; an open trade still runs to its exit.` : "Off: no limit on the number of trades."}
          right={<Switch size="sm" checked={v.maxTrades.enabled} onChange={(e) => sub("maxTrades", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Max trades per day" />}
        >
          {num(v.maxTrades.value, (x) => sub("maxTrades", { value: x }), { disabled: disabled || !v.maxTrades.enabled, min: 1, max: 100, step: 1, allowDecimal: false, "aria-label": "Max trades", error: v.maxTrades.enabled && !whole(v.maxTrades.value, 1, 100) ? "1 to 100" : null })}
        </Box>

        <Box
          title="Max trades per side"
          hint={v.maxPerSide.enabled ? `CE and PE can each take ${v.maxPerSide.value} trades a day.` : "Off: no limit per side."}
          right={<Switch size="sm" checked={v.maxPerSide.enabled} onChange={(e) => sub("maxPerSide", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Max trades per side" />}
        >
          {num(v.maxPerSide.value, (x) => sub("maxPerSide", { value: x }), { disabled: disabled || !v.maxPerSide.enabled, min: 1, max: 100, step: 1, allowDecimal: false, "aria-label": "Max trades per side", error: v.maxPerSide.enabled && !whole(v.maxPerSide.value, 1, 100) ? "1 to 100" : null })}
        </Box>

        <Box
          title="One position at a time"
          hint={v.onePosition ? "A CE and a PE are never open together." : "Off: the CE side and the PE side trade independently."}
          right={<Switch size="sm" checked={v.onePosition} onChange={(e) => set({ onePosition: e.currentTarget.checked })} disabled={disabled} aria-label="One position at a time" />}
        />

        <Box title="Trade time" hint="No entry before the start; open trades are closed at the square-off time (latest 15:14).">
          <Group gap="xs" grow align="flex-start">
            <TextInput type="time" label="Start" value={v.tradeStart} onChange={(e) => set({ tradeStart: e.currentTarget.value })} disabled={disabled} />
            <TextInput type="time" label="Square off" value={v.squareOff} onChange={(e) => set({ squareOff: e.currentTarget.value })} disabled={disabled} />
          </Group>
          {timesError && <Text size="xs" c="red">{timesError}</Text>}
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
              : candleTrail
                ? `From the entry the stop is the low of the ${v.trail.candle === "previous2" ? "candle before the previous one" : "previous candle"} (the high when the trade needs a falling price)${Number(v.trail.buffer) ? `, ${v.trail.buffer} points further away` : ""}. It moves with every candle, never backwards.`
              : v.trail.mode === "heikin"
                ? `After the first ${v.trail.haTimeframe}-min Heikin Ashi candle completes, the stop is that candle's low (high for the index PE side) and follows each next candle, never backwards. Replaces the range stop.`
                : `Starts when the profit reaches the start; the stop then sits at the entry and moves up one step each time the profit grows by a step. Replaces the range stop.`
          }
        >
          <SegmentedControl value={v.trail.mode} onChange={(x) => sub("trail", { mode: x, ...(x === "mtm" ? { start: 2000, step: 1000 } : x === "points" ? { start: 20, step: 10 } : {}) })} data={[{ label: "Off", value: "off" }, { label: "Points", value: "points" }, { label: "MTM ₹", value: "mtm" }, { label: "Heikin Ashi", value: "heikin" }, { label: "Candle low", value: "candle" }]} disabled={disabled} fullWidth />
          {candleTrail && (
            <>
              <SegmentedControl value={v.trail.candle} onChange={(x) => sub("trail", { candle: x })} data={[{ label: "Previous candle", value: "previous" }, { label: "Previous's previous", value: "previous2" }]} disabled={disabled} fullWidth />
              {num(v.trail.buffer, (x) => sub("trail", { buffer: x }), { min: 0, step: 1, leftSection: "buf", "aria-label": "Candle trail buffer", error: !(Number(v.trail.buffer) >= 0) ? "0 or more" : null })}
            </>
          )}
          {(v.trail.mode === "points" || v.trail.mode === "mtm") && (
            <Group gap="xs" wrap="nowrap" align="flex-start">
              {num(v.trail.start, (x) => sub("trail", { start: x }), { min: 0.5, step: v.trail.mode === "points" ? 5 : 500, leftSection: "start", thousandSeparator: ",", "aria-label": "Trailing start", error: !pos(v.trail.start) ? "Above 0" : null })}
              {num(v.trail.step, (x) => sub("trail", { step: x }), { min: 0.5, step: v.trail.mode === "points" ? 5 : 500, leftSection: "step", thousandSeparator: ",", "aria-label": "Trailing step", error: !pos(v.trail.step) ? "Above 0" : null })}
            </Group>
          )}
          {v.trail.mode === "heikin" && <SegmentedControl value={String(v.trail.haTimeframe)} onChange={(x) => sub("trail", { haTimeframe: Number(x) })} data={tfData} disabled={disabled} fullWidth />}
        </Box>

        <Box
          title="Colour change exit"
          hint={v.colourExit.enabled ? `Exits after ${v.colourExit.value} opposite ${candleName} candle${Number(v.colourExit.value) === 1 ? "" : "s"} in a row. Works together with any stop or trail.` : "Off."}
          right={<Switch size="sm" checked={v.colourExit.enabled} onChange={(e) => sub("colourExit", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Colour change exit" />}
        >
          {num(v.colourExit.value, (x) => sub("colourExit", { value: x }), { disabled: disabled || !v.colourExit.enabled, min: 1, max: 20, step: 1, allowDecimal: false, leftSection: "in a row", leftSectionWidth: 70, "aria-label": "Consecutive opposite candles", error: v.colourExit.enabled && !whole(v.colourExit.value, 1, 20) ? "1 to 20" : null })}
        </Box>

        <Box
          title="Indicator confirmation"
          hint={chosen.length ? `Every selected one must agree on the last completed ${v.timeframe}-min ${candleName} candle.${!index ? " On a newly picked strike long lengths have little past data." : ""}` : "None selected. Pick one or more."}
        >
          <Chip.Group multiple value={chosen} onChange={choose}>
            <Group gap={6}>
              {INDICATORS.map((x) => (
                <Chip key={x.value} value={x.value} size="xs" disabled={disabled || (x.value === "vwap" && index)}>
                  {x.label}
                </Chip>
              ))}
            </Group>
          </Chip.Group>
          {v.supertrend.enabled && (
            <Group gap="xs" wrap="nowrap" align="flex-start">
              {num(v.supertrend.period, (x) => sub("supertrend", { period: x }), { min: 1, max: 100, step: 1, allowDecimal: false, leftSection: "ST len", leftSectionWidth: 58, "aria-label": "Supertrend period", error: !whole(v.supertrend.period, 1, 100) ? "1 to 100" : null })}
              {num(v.supertrend.factor, (x) => sub("supertrend", { factor: x }), { min: 0.1, max: 20, step: 0.1, leftSection: "factor", leftSectionWidth: 52, "aria-label": "Supertrend factor", error: !(pos(v.supertrend.factor) && Number(v.supertrend.factor) <= 20) ? "Above 0" : null })}
            </Group>
          )}
          {v.rsi.enabled && (
            <>
              <Group gap="xs" wrap="nowrap" align="flex-start">
                {num(v.rsi.length, (x) => sub("rsi", { length: x }), { min: 2, max: 200, step: 1, allowDecimal: false, leftSection: "RSI len", leftSectionWidth: 62, "aria-label": "RSI length", error: !whole(v.rsi.length, 2, 200) ? "2 to 200" : null })}
                {num(v.rsi.level, (x) => sub("rsi", { level: x }), { min: 1, max: 99, step: 1, leftSection: "level", leftSectionWidth: 48, "aria-label": "RSI level", error: !(pos(v.rsi.level) && Number(v.rsi.level) < 100) ? "1 to 99" : null })}
              </Group>
              <Text size="xs" c="dimmed">Rising-price trades need RSI above the level, falling-price trades below it.</Text>
            </>
          )}
          {v.hull.enabled && num(v.hull.length, (x) => sub("hull", { length: x }), { min: 2, max: 500, step: 1, allowDecimal: false, leftSection: "Hull len", leftSectionWidth: 68, "aria-label": "Hull MA length", error: !whole(v.hull.length, 2, 500) ? "2 to 500" : null })}
          {v.emas.enabled && (
            <>
              <EmaLengthsInput value={v.emas.lengths} onChange={(lengths) => sub("emas", { lengths })} disabled={disabled} />
              <Switch size="sm" label="Crossover (faster EMA beyond the slower one)" checked={v.emas.crossover} onChange={(e) => sub("emas", { crossover: e.currentTarget.checked })} disabled={disabled} />
              <Text size="xs" c="dimmed">{v.emas.crossover ? "Needs two or more lengths, in order." : "The price must be beyond every EMA."}</Text>
            </>
          )}
        </Box>

        <Box
          title="No new entries between"
          hint={v.noEntry.enabled ? "Only new entries are blocked; open trades run on. Touches of the line still arm inside a range. From is included, to is not." : "Off: entries any time from 09:17 to 15:14."}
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
