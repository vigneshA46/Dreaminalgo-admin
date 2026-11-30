import React from "react";
import { Group, NumberInput, Paper, SegmentedControl, Select, SimpleGrid, Stack, Switch, Text } from "@mantine/core";
import { LINE_LIMITS, LINE_STRIKE_GROUPS, LINE_TIMEFRAMES } from "./lineOptions";

/** Settings for nifty_first_candle_line_option_buying: timeframe, strike, SL type, day SL and day MTM target. */
export const LineOptionsForm = ({ value, onChange, disabled }) => {
  const set = (key, patch) => onChange({ ...value, [key]: { ...value[key], ...patch } });
  const points = value.limitUnit === "points";

  return (
    <Paper withBorder radius="md" p="sm" bg="var(--mantine-color-gray-0)">
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Timeframe
          </Text>
          <SegmentedControl
            value={String(value.timeframe)}
            onChange={(v) => onChange({ ...value, timeframe: Number(v) })}
            data={LINE_TIMEFRAMES.map((t) => ({ label: `${t}m`, value: String(t) }))}
            disabled={disabled}
            fullWidth
          />
          <Text size="xs" c="dimmed">
            Candles of the NIFTY and the options. The first candle of this size marks ATM and the reference line.
          </Text>
        </Stack>

        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Strike
          </Text>
          <Select
            value={value.strike}
            onChange={(v) => v && onChange({ ...value, strike: v })}
            data={LINE_STRIKE_GROUPS.map((g) => ({ group: g.group, items: g.items }))}
            allowDeselect={false}
            disabled={disabled}
            aria-label="Strike"
          />
          <Text size="xs" c="dimmed">
            From the first NIFTY candle's ATM. ITM: CE below, PE above.
          </Text>
        </Stack>

        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Stop loss
          </Text>
          <SegmentedControl
            value={value.slType}
            onChange={(v) => onChange({ ...value, slType: v })}
            data={[
              { label: "Close based", value: "close" },
              { label: "Tick based", value: "tick" },
            ]}
            disabled={disabled}
            fullWidth
          />
          <Text size="xs" c="dimmed">
            {value.slType === "close" ? "Exit when a candle closes below the line." : "Exit the moment the price trades down to the line."}
          </Text>
        </Stack>

        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Day limits are in
          </Text>
          <SegmentedControl
            value={value.limitUnit}
            onChange={(v) => {
              // an untouched default follows the unit (8 points <-> Rs 3,000 target, Rs 2,000 SL); a value you typed is kept
              const to = { points: { dayTarget: 8, daySl: 8 }, rupees: { dayTarget: 3000, daySl: 2000 } };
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
            {points ? "Price points added over CE and PE (lots not counted)." : "Rupees over CE and PE (lots counted)."}
          </Text>
        </Stack>

        {LINE_LIMITS.map(([key, label, hint]) => (
          <Stack key={key} gap={4}>
            <Group justify="space-between" wrap="nowrap">
              <Text size="sm" fw={500}>
                {label}
              </Text>
              <Switch
                size="sm"
                checked={value[key].enabled}
                onChange={(e) => set(key, { enabled: e.currentTarget.checked })}
                disabled={disabled}
                aria-label={`Enable ${label}`}
              />
            </Group>
            <NumberInput
              value={value[key].value}
              onChange={(v) => set(key, { value: v })}
              disabled={disabled || !value[key].enabled}
              min={points ? 0.5 : 1}
              step={points ? 1 : 500}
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
