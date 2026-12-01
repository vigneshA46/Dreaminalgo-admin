import React from "react";
import { Group, NumberInput, Paper, SegmentedControl, Select, SimpleGrid, Stack, Switch, Text } from "@mantine/core";
import { RANGE_LINES_DAY_LIMITS, RANGE_LINES_STRIKE_GROUPS, RANGE_LINES_TIMEFRAMES, strikeSteps } from "./rangeLinesOptions";

/** Settings for nifty_range_lines_option_selling: timeframe, strike, profit lock (SL / TSL / step), day target and day SL. */
export const RangeLinesOptionsForm = ({ value, onChange, disabled }) => {
  const set = (key, patch) => onChange({ ...value, [key]: { ...value[key], ...patch } });
  const points = value.limitUnit === "points";
  const t = value.trail;
  const steps = strikeSteps(value.strike);
  const pts = Math.abs(steps) * 50;
  const trailError = t.enabled && Number(t.sl) > Number(t.tsl) ? "SL cannot be larger than the TSL" : null;

  const trailField = (key, label, hint) => (
    <Stack gap={4}>
      <Text size="sm" fw={500}>
        {label}
      </Text>
      <NumberInput
        value={t[key]}
        onChange={(v) => set("trail", { [key]: v })}
        disabled={disabled || !t.enabled}
        min={1}
        step={5}
        decimalScale={2}
        leftSection="pts"
        aria-label={label}
        error={t.enabled && !(Number(t[key]) > 0) ? "Enter points" : key === "sl" ? trailError : null}
      />
      <Text size="xs" c="dimmed">
        {hint}
      </Text>
    </Stack>
  );

  return (
    <Paper withBorder radius="md" p="sm" bg="var(--mantine-color-gray-0)">
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Timeframe
          </Text>
          <SegmentedControl
            value={String(value.timeframe)}
            onChange={(v) => onChange({ ...value, timeframe: Number(v) })}
            data={RANGE_LINES_TIMEFRAMES.map((x) => ({ label: `${x}m`, value: String(x) }))}
            disabled={disabled}
            fullWidth
          />
          <Text size="xs" c="dimmed">
            NIFTY candles watched after 10:00. The 09:55–10:00 marking candle stays 5-min.
          </Text>
        </Stack>

        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Strike
          </Text>
          <Select value={value.strike} onChange={(v) => v && onChange({ ...value, strike: v })} data={RANGE_LINES_STRIKE_GROUPS} allowDeselect={false} disabled={disabled} aria-label="Strike" />
          <Text size="xs" c="dimmed">
            {steps === 0 ? "CE and PE at the ATM of the 10:00 close." : `CE = ATM ${steps > 0 ? "−" : "+"} ${pts}, PE = ATM ${steps > 0 ? "+" : "−"} ${pts}.`}
          </Text>
        </Stack>

        <Stack gap={4}>
          <Group justify="space-between" wrap="nowrap">
            <Text size="sm" fw={500}>
              Profit lock (SL + TSL)
            </Text>
            <Switch size="sm" checked={t.enabled} onChange={(e) => set("trail", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Enable profit lock" />
          </Group>
          <Text size="xs" c="dimmed">
            Off until the price has fallen by the TSL points; then the SL locks profit and both move down with the price.
          </Text>
        </Stack>
        <div />

        {trailField("sl", "SL (points locked)", "Bought back when the price rises back to entry − SL.")}
        {trailField("tsl", "TSL (points)", "Active only after the price has fallen this much from the sell price.")}
        {trailField("step", "Trail step (points)", "SL and TSL move down by this for every further step of fall.")}
        <div />

        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Day rule is in
          </Text>
          <SegmentedControl
            value={value.limitUnit}
            onChange={(v) => {
              // an untouched default follows the unit (38 points <-> Rs 2,500 target, Rs 2,000 SL); a value you typed is kept
              const to = { points: { dayTarget: 38, daySl: 38 }, rupees: { dayTarget: 2500, daySl: 2000 } };
              const next = { ...value, limitUnit: v };
              for (const k of ["dayTarget", "daySl"]) {
                if (Number(value[k].value) === to[value.limitUnit][k]) next[k] = { ...value[k], value: to[v][k] };
              }
              onChange(next);
            }}
            data={[
              { label: "Points", value: "points" },
              { label: "Rupees", value: "rupees" },
            ]}
            disabled={disabled}
            fullWidth
          />
          <Text size="xs" c="dimmed">
            {points ? "Points gained over CE and PE (sold, so a fall is a gain)." : "Rupees over CE and PE (1 lot each)."}
          </Text>
        </Stack>

        {RANGE_LINES_DAY_LIMITS.map(([key, label, hint]) => (
          <Stack key={key} gap={4}>
            <Group justify="space-between" wrap="nowrap">
              <Text size="sm" fw={500}>
                {label}
              </Text>
              <Switch size="sm" checked={value[key].enabled} onChange={(e) => set(key, { enabled: e.currentTarget.checked })} disabled={disabled} aria-label={`Enable ${label}`} />
            </Group>
            <NumberInput
              value={value[key].value}
              onChange={(v) => set(key, { value: v })}
              disabled={disabled || !value[key].enabled}
              min={points ? 0.5 : 1}
              step={points ? 5 : 500}
              decimalScale={2}
              thousandSeparator=","
              leftSection={points ? "pts" : "₹"}
              placeholder={hint}
              aria-label={label}
              error={value[key].enabled && !(Number(value[key].value) > 0) ? "Enter an amount" : null}
            />
          </Stack>
        ))}
      </SimpleGrid>
    </Paper>
  );
};
