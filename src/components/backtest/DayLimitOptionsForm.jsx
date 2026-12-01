import React from "react";
import { Group, NumberInput, Paper, SegmentedControl, SimpleGrid, Stack, Switch, Text } from "@mantine/core";
import { DAY_LIMIT_FIELDS } from "./dayLimitOptions";

/** Day MTM target, day SL (points or rupees) and the option-gap switch for the level strategies. */
export const DayLimitOptionsForm = ({ value, onChange, disabled }) => {
  const set = (key, patch) => onChange({ ...value, [key]: { ...value[key], ...patch } });
  const points = value.limitUnit === "points";

  return (
    <Paper withBorder radius="md" p="sm" bg="var(--mantine-color-gray-0)">
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Day limits are in
          </Text>
          <SegmentedControl
            value={value.limitUnit}
            onChange={(v) => {
              // an untouched default follows the unit (20 points <-> Rs 3,000 target, Rs 2,000 SL); a value you typed is kept
              const to = { points: { dayTarget: 20, daySl: 20 }, rupees: { dayTarget: 3000, daySl: 2000 } };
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
            {points ? "Price points added over CE and PE." : "Rupees over CE and PE (1 lot each)."}
          </Text>
        </Stack>

        {DAY_LIMIT_FIELDS.map(([key, label, hint]) => (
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

        <Stack gap={4}>
          <Group justify="space-between" wrap="nowrap">
            <Text size="sm" fw={500}>
              Move levels by the gap
            </Text>
            <Switch size="sm" checked={value.gapShift} onChange={(e) => onChange({ ...value, gapShift: e.currentTarget.checked })} disabled={disabled} aria-label="Move levels by the gap" />
          </Group>
          <Text size="xs" c="dimmed">
            Each option's gap = today's 09:15 open minus the previous close of the same strike. Gap up adds those points to every level, gap down subtracts them.
          </Text>
        </Stack>
      </SimpleGrid>
    </Paper>
  );
};
