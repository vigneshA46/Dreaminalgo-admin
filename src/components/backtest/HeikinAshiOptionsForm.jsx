import React from "react";
import { Group, NumberInput, Paper, SegmentedControl, Select, SimpleGrid, Stack, Switch, Text, TextInput } from "@mantine/core";
import { PIVOT_LTP_MODES, PIVOT_STRIKE_GROUPS, PIVOT_TIMEFRAMES } from "./pivotBasedOptions";
import { haTimesError } from "./heikinAshiOptions";
import { IndicatorBox } from "./IndicatorBox";
import { RangeSelectBoxes } from "./RangeSelectBoxes";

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

/** Settings for Heikin_ashi_strategy (nifty_heikin_ashi_option_buying). */
export const HeikinAshiOptionsForm = ({ value: v, onChange, disabled }) => {
  const set = (patch) => onChange({ ...v, ...patch });
  const sub = (key, patch) => onChange({ ...v, [key]: { ...v[key], ...patch } });
  const pos = (x) => Number(x) > 0;
  const num = (val, onC, extra = {}) => <NumberInput value={val} onChange={onC} disabled={disabled} min={0} decimalScale={2} {...extra} />;
  const timesError = haTimesError(v);
  const index = v.mode === "index";
  const candleTrail = v.trail.mode === "candle";
  const useRange = v.entryLine === "range";
  const rangeStop = useRange && v.stopFrom === "range";
  const money = v.tradeTarget.unit === "points" ? "pts" : "₹";

  return (
    <Paper withBorder radius="md" p="sm" bg="var(--mantine-color-gray-0)">
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
        <Box
          title="Signals from"
          hint={index ? "NIFTY chart. CE: buy on green with open = low, exit on red with open = high. PE is the mirror: buy on red with open = high, exit on green with open = low. Stop: wick of the last such opposite candle." : "Each option's own chart. Buy: green with open = low. Stop: low of the last red candle with open = high. Exit: the next such red candle."}
        >
          <SegmentedControl value={v.mode} onChange={(x) => set({ mode: x, ...(x === "index" && v.confirm.type === "vwap" ? { confirm: { ...v.confirm, type: "off" } } : {}) })} data={[{ label: "Option chart", value: "option" }, { label: "Index chart", value: "index" }]} disabled={disabled} fullWidth />
        </Box>

        <Box title="Candle timeframe" hint={`${v.timeframe}-min Heikin Ashi candles of the ${index ? "NIFTY" : "CE and the PE"} chart.`}>
          <SegmentedControl value={String(v.timeframe)} onChange={(x) => set({ timeframe: Number(x) })} data={PIVOT_TIMEFRAMES.map((t) => ({ label: `${t}m`, value: String(t) }))} disabled={disabled} fullWidth />
        </Box>

        <Box
          title="Entry range"
          hint={useRange ? `The signal candle must also close beyond the range line${index ? " (CE above the upper line, PE below the lower one)" : " (above the upper line)"}. Nothing trades before the range is complete.` : "Off: the signal candle alone gives the entry."}
        >
          <SegmentedControl value={v.entryLine} onChange={(x) => set({ entryLine: x })} data={[{ label: "None", value: "none" }, { label: "Range", value: "range" }]} disabled={disabled} fullWidth />
          {useRange && (
            <>
              <Text size="xs" fw={500}>Range marked by</Text>
              <SegmentedControl value={v.rangeCandle} onChange={(x) => set({ rangeCandle: x })} data={[{ label: "Normal candle", value: "normal" }, { label: "Heikin Ashi candle", value: "heikin" }]} disabled={disabled} fullWidth />
            </>
          )}
        </Box>

        {useRange && (
          <>
            <RangeSelectBoxes value={v} onChange={onChange} disabled={disabled} singleHint="One line at that value: the signal candle has to close beyond it." />

            <Box title="Re-arm after an exit" hint={v.rearmMode === "retest" ? "The price has to touch the range line again. The day's first entry needs no touch." : "An opposite colour candle has to be seen before the next entry."}>
              <SegmentedControl value={v.rearmMode} onChange={(x) => set({ rearmMode: x })} data={[{ label: "Retest", value: "retest" }, { label: "Colour change", value: "colour" }]} disabled={disabled} fullWidth />
            </Box>

            <Box title="Stop loss from" hint={rangeStop ? `${v.slType === "both" ? "Exits on a candle close through the line, or a tick beyond it by the buffer." : v.slType === "close" ? "Exits when a candle closes through the line." : "Exits when the price trades the buffer beyond the line."} The opposite-candle exit still applies.` : "The wick of the last opposite candle with no wick on its own side."}>
              <SegmentedControl value={v.stopFrom} onChange={(x) => set({ stopFrom: x })} data={[{ label: "Opposite candle", value: "candle" }, { label: "Range line", value: "range" }]} disabled={disabled} fullWidth />
              {rangeStop && (
                <>
                  {(v.basis === "highlow" || v.basis === "openclose") && (
                    <SegmentedControl value={v.slLine} onChange={(x) => set({ slLine: x })} data={[{ label: "Other line", value: "opposite" }, { label: "Broken line", value: "entry" }]} disabled={disabled} fullWidth />
                  )}
                  <Group gap="xs" wrap="nowrap" align="flex-start">
                    <SegmentedControl value={v.slType} onChange={(x) => set({ slType: x })} data={[{ label: "Close + tick", value: "both" }, { label: "Close", value: "close" }, { label: "Tick", value: "tick" }]} disabled={disabled} />
                    {num(v.slBuffer, (x) => set({ slBuffer: x }), { disabled: disabled || v.slType === "close", step: 1, leftSection: "buf", "aria-label": "Stop buffer", error: !(Number(v.slBuffer) >= 0) ? "0 or more" : null })}
                  </Group>
                </>
              )}
            </Box>
          </>
        )}

        <Box title="Strike" hint={`${index ? "Chosen at the moment of entry" : "Picked at 09:16 and kept for the day"} (a CE ITM is below the ATM, a PE ITM above it).`}>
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

        <Box title="Trade time" hint="No entry before the start; an open trade is closed at the square-off time (latest 15:14).">
          <Group gap="xs" grow align="flex-start">
            <TextInput type="time" label="Start" value={v.tradeStart} onChange={(e) => set({ tradeStart: e.currentTarget.value })} disabled={disabled} />
            <TextInput type="time" label="Square off" value={v.squareOff} onChange={(e) => set({ squareOff: e.currentTarget.value })} disabled={disabled} />
          </Group>
          {timesError && <Text size="xs" c="red">{timesError}</Text>}
        </Box>

        {[["maxTrades", "Max trades per day", "CE and PE together."], ["maxPerSide", "Max trades per side", "CE and PE each."]].map(([key, label, note]) => (
          <Box
            key={key}
            title={label}
            hint={v[key].enabled ? note : "Off: no limit."}
            right={<Switch size="sm" checked={v[key].enabled} onChange={(e) => sub(key, { enabled: e.currentTarget.checked })} disabled={disabled} aria-label={label} />}
          >
            {num(v[key].value, (x) => sub(key, { value: x }), { disabled: disabled || !v[key].enabled, min: 1, max: 100, step: 1, allowDecimal: false, "aria-label": label, error: v[key].enabled && !(Number.isInteger(Number(v[key].value)) && v[key].value >= 1 && v[key].value <= 100) ? "1 to 100" : null })}
          </Box>
        ))}

        <Box
          title="Per-trade SL"
          hint={v.tradeSl.enabled ? `Sells when the option is ${v.tradeSl.value} ${v.tradeSl.unit === "points" ? "points" : "rupees"} below the entry price. The candle stop still applies; the one hit first closes the trade.` : "Off: only the candle stop."}
          right={<Switch size="sm" checked={v.tradeSl.enabled} onChange={(e) => sub("tradeSl", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Per-trade SL" />}
        >
          <Group gap="xs" wrap="nowrap" align="flex-start">
            <SegmentedControl value={v.tradeSl.unit} onChange={(x) => sub("tradeSl", { unit: x, value: x === "points" ? 20 : 1500 })} data={[{ label: "Pts", value: "points" }, { label: "₹", value: "mtm" }]} disabled={disabled || !v.tradeSl.enabled} />
            {num(v.tradeSl.value, (x) => sub("tradeSl", { value: x }), { disabled: disabled || !v.tradeSl.enabled, min: 0.5, step: v.tradeSl.unit === "points" ? 5 : 500, leftSection: v.tradeSl.unit === "points" ? "pts" : "₹", thousandSeparator: ",", "aria-label": "Per-trade SL value", error: v.tradeSl.enabled && !pos(v.tradeSl.value) ? "Above 0" : null })}
          </Group>
        </Box>

        <Box
          title="Per-trade profit target"
          hint={v.sideTarget === "trade" ? "Sells at this profit on each trade, from the option's entry price." : "Off: no profit target."}
          right={<Switch size="sm" checked={v.sideTarget === "trade"} onChange={(e) => set({ sideTarget: e.currentTarget.checked ? "trade" : "none" })} disabled={disabled} aria-label="Per-trade profit target" />}
        >
          {v.sideTarget === "trade" && (
            <>
              <SegmentedControl value={v.tradeTarget.kind} onChange={(x) => sub("tradeTarget", { kind: x })} data={[{ label: "Fixed", value: "fixed" }, { label: "Recover loss + target", value: "recover" }]} disabled={disabled} fullWidth />
              <Group gap="xs" wrap="nowrap" align="flex-start">
                <SegmentedControl value={v.tradeTarget.unit} onChange={(x) => sub("tradeTarget", { unit: x, value: x === "points" ? 30 : 2000 })} data={[{ label: "Pts", value: "points" }, { label: "₹", value: "mtm" }]} disabled={disabled} />
                {num(v.tradeTarget.value, (x) => sub("tradeTarget", { value: x }), { min: 0.5, step: v.tradeTarget.unit === "points" ? 5 : 500, leftSection: money, thousandSeparator: ",", "aria-label": "Target value", error: !pos(v.tradeTarget.value) ? "Above 0" : null })}
              </Group>
            </>
          )}
        </Box>

        <Box
          title="Trailing SL"
          hint={
            v.trail.mode === "off"
              ? "Off."
              : candleTrail
                ? `The stop follows the low of the ${v.trail.candle === "previous2" ? "candle before the previous one" : "previous candle"}${index ? " (the high for a PE)" : ""}${Number(v.trail.buffer) ? `, ${v.trail.buffer} points further away` : ""}. Never backwards, never looser than the stop.`
                : "Starts when the option's profit reaches the start; the stop then sits at the entry and moves up one step each time the profit grows by a step."
          }
        >
          <SegmentedControl value={v.trail.mode} onChange={(x) => sub("trail", { mode: x, ...(x === "mtm" ? { start: 2000, step: 1000 } : x === "points" ? { start: 20, step: 10 } : {}) })} data={[{ label: "Off", value: "off" }, { label: "Points", value: "points" }, { label: "MTM ₹", value: "mtm" }, { label: "Candle low", value: "candle" }]} disabled={disabled} fullWidth />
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
        </Box>

        <IndicatorBox value={v} onChange={onChange} disabled={disabled} indexChart={index} hint={`Every selected one must agree on the signal candle (${v.timeframe}-min Heikin Ashi).`} />

        {[["daySl", "Day SL (MTM)"], ["dayTarget", "Day MTM target"]].map(([key, label]) => (
          <Box
            key={key}
            title={label}
            hint={key === "dayTarget" ? "Closes the open trade and stops for the day at this profit (₹)." : "Closes the open trade and stops for the day at this loss (₹)."}
            right={<Switch size="sm" checked={v[key].enabled} onChange={(e) => sub(key, { enabled: e.currentTarget.checked })} disabled={disabled} aria-label={label} />}
          >
            {num(v[key].value, (x) => sub(key, { value: x }), { disabled: disabled || !v[key].enabled, min: 1, step: 500, leftSection: "₹", thousandSeparator: ",", "aria-label": label, error: v[key].enabled && !pos(v[key].value) ? "Enter an amount" : null })}
          </Box>
        ))}
      </SimpleGrid>
    </Paper>
  );
};
