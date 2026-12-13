import React from "react";
import { Group, NumberInput, Paper, SegmentedControl, Select, SimpleGrid, Stack, Switch, Text, TextInput } from "@mantine/core";
import { PIVOT_LTP_MODES, PIVOT_STRIKE_GROUPS, PIVOT_TIMEFRAMES } from "./pivotBasedOptions";
import { haTimesError } from "./heikinAshiOptions";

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

  return (
    <Paper withBorder radius="md" p="sm" bg="var(--mantine-color-gray-0)">
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
        <Box title="Candle timeframe" hint={`Heikin Ashi of ${v.timeframe}-min candles of the CE and the PE chart. Buy: green with open = low. Stop: low of the last red candle with open = high. Exit: the next such red candle.`}>
          <SegmentedControl value={String(v.timeframe)} onChange={(x) => set({ timeframe: Number(x) })} data={PIVOT_TIMEFRAMES.map((t) => ({ label: `${t}m`, value: String(t) }))} disabled={disabled} fullWidth />
        </Box>

        <Box title="Strike" hint="Picked at 09:16 and kept for the day (a CE ITM is below the ATM, a PE ITM above it).">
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
