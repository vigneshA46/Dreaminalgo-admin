import React from "react";
import { Group, NumberInput, Paper, SegmentedControl, Select, SimpleGrid, Stack, Switch, Text } from "@mantine/core";
import { SkipWeekdaysField } from "./SkipWeekdaysField";
import { SDFIB_LTP_MODES, SDFIB_STRIKE_GROUPS, SDFIB_TIMEFRAMES } from "./sdFibOptions";

const Field = ({ title, help, children }) => (
  <Stack gap={4}>
    <Text size="sm" fw={500}>
      {title}
    </Text>
    {children}
    {help && (
      <Text size="xs" c="dimmed">
        {help}
      </Text>
    )}
  </Stack>
);

/** Settings for multi_indicator_holding_strategy. */
export const MultiIndicatorOptionsForm = ({ value, onChange, disabled }) => {
  const set = (patch) => onChange({ ...value, ...patch });
  const num = (val, apply, label, props = {}) => (
    <NumberInput value={val} onChange={apply} min={1} step={1} disabled={disabled} leftSection={label} leftSectionWidth={56} aria-label={label} style={{ flex: 1 }} {...props} />
  );
  const sub = (key, field) => (v) => set({ [key]: { ...value[key], [field]: v } });

  return (
    <Paper withBorder radius="md" p="sm" bg="var(--mantine-color-gray-0)">
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
        <Field title="Timeframe (NIFTY chart)" help="All signals are read on the close of these candles.">
          <SegmentedControl value={String(value.timeframe)} onChange={(v) => set({ timeframe: Number(v) })} data={SDFIB_TIMEFRAMES.map((t) => ({ label: `${t}m`, value: String(t) }))} disabled={disabled} fullWidth />
        </Field>

        <Field title="EMA crossover" help="Fast above slow = CE side, below = PE side. A crossover starts a signal.">
          <Group gap="xs" wrap="nowrap">
            {num(value.emaFast, (v) => set({ emaFast: v }), "fast", { error: Number(value.emaFast) >= Number(value.emaSlow) })}
            {num(value.emaSlow, (v) => set({ emaSlow: v }), "slow")}
          </Group>
        </Field>

        <Field title="MACD" help="Line above its signal = buy side.">
          <Group gap="xs" wrap="nowrap">
            {num(value.macd.fast, sub("macd", "fast"), "fast", { error: Number(value.macd.fast) >= Number(value.macd.slow) })}
            {num(value.macd.slow, sub("macd", "slow"), "slow")}
            {num(value.macd.signal, sub("macd", "signal"), "sig")}
          </Group>
        </Field>

        <Field title="Supertrend" help="Uptrend = buy side.">
          <Group gap="xs" wrap="nowrap">
            {num(value.supertrend.period, sub("supertrend", "period"), "ATR")}
            {num(value.supertrend.factor, sub("supertrend", "factor"), "×", { min: 0.1, step: 0.5, decimalScale: 2 })}
          </Group>
        </Field>

        <Field title="RSI" help="Above the level = buy side (CE), below = sell side (PE).">
          <Group gap="xs" wrap="nowrap">
            {num(value.rsi.length, sub("rsi", "length"), "len")}
            {num(value.rsi.level, sub("rsi", "level"), "level")}
          </Group>
        </Field>

        <Field
          title="Holding"
          help={value.holding === "carry" ? "Kept over later days until an indicator turns; closed at 15:14 on the expiry day at the latest." : "Everything is closed at 15:14 the same day."}
        >
          <SegmentedControl
            value={value.holding}
            onChange={(v) => set({ holding: v })}
            data={[
              { label: "Carry to next days", value: "carry" },
              { label: "Intraday", value: "intraday" },
            ]}
            disabled={disabled}
            fullWidth
          />
        </Field>

        <Field title="Lot cycle" help="Entries alternate between the two, CE or PE alike. Starts at the first again each day.">
          <Group gap="xs" wrap="nowrap">
            {num(value.lots.first, sub("lots", "first"), "1st", { max: 100 })}
            {num(value.lots.second, sub("lots", "second"), "2nd", { max: 100 })}
          </Group>
        </Field>

        <Field title="Strike (picked at the entry)">
          <SegmentedControl
            value={value.strikeMode}
            onChange={(v) => set({ strikeMode: v })}
            data={[
              { label: "ATM / ITM / OTM", value: "offset" },
              { label: "By LTP", value: "ltp" },
            ]}
            disabled={disabled}
            fullWidth
          />
          {value.strikeMode === "offset" ? (
            <Select value={value.strike} onChange={(v) => v && set({ strike: v })} data={SDFIB_STRIKE_GROUPS} allowDeselect={false} disabled={disabled} aria-label="Strike" />
          ) : (
            <Group gap="xs" wrap="nowrap">
              <Select value={value.ltpMode} onChange={(v) => v && set({ ltpMode: v })} data={SDFIB_LTP_MODES} allowDeselect={false} disabled={disabled} aria-label="LTP rule" w={140} />
              {num(value.ltpValue, (v) => set({ ltpValue: v }), "₹", { step: 10, decimalScale: 2 })}
            </Group>
          )}
        </Field>

        <Stack gap={4}>
          <Group justify="space-between" wrap="nowrap">
            <Text size="sm" fw={500}>
              Max trades per day
            </Text>
            <Switch size="sm" checked={value.maxTrades.enabled} onChange={(e) => set({ maxTrades: { ...value.maxTrades, enabled: e.currentTarget.checked } })} disabled={disabled} aria-label="Max trades per day" />
          </Group>
          <NumberInput value={value.maxTrades.value} onChange={sub("maxTrades", "value")} min={1} max={100} step={1} allowDecimal={false} disabled={disabled || !value.maxTrades.enabled} aria-label="Max trades" />
          <Text size="xs" c="dimmed">
            {value.maxTrades.enabled ? "New entries in a day, CE and PE together." : "Off: no limit."}
          </Text>
        </Stack>

        <SkipWeekdaysField value={value.noEntryDays} onChange={(noEntryDays) => set({ noEntryDays })} disabled={disabled} label="No new entries on these weekdays" help="An open position is still managed on these days." />
      </SimpleGrid>
    </Paper>
  );
};
