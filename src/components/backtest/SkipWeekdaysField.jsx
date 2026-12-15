import React from "react";
import { Chip, Group, Stack, Text } from "@mantine/core";
import { WEEKDAYS } from "./bearishOptions";

/** "No trades on these weekdays" picker: value is a list like ["Tue"] (options.skipWeekdays). */
export const SkipWeekdaysField = ({ value, onChange, disabled, label = "No trades on these weekdays", help = "Selected days are not traded at all (shown as no-trade days). Leave empty to trade every day." }) => {
  const list = Array.isArray(value) ? value : [];
  return (
    <Stack gap={4}>
      <Text size="sm" fw={500}>
        {label}
      </Text>
      <Chip.Group multiple value={list} onChange={(v) => onChange(WEEKDAYS.filter((d) => v.includes(d)))}>
        <Group gap={6}>
          {WEEKDAYS.map((d) => (
            <Chip key={d} value={d} size="xs" disabled={disabled}>
              {d}
            </Chip>
          ))}
        </Group>
      </Chip.Group>
      <Text size="xs" c="dimmed">
        {help}
      </Text>
    </Stack>
  );
};
