import React from "react";
import { Paper } from "@mantine/core";
import { SkipWeekdaysField } from "./SkipWeekdaysField";

/** Settings for nifty_bearish_breakout_option_buying (only the weekday filter). */
export const BearishOptionsForm = ({ value: v, onChange, disabled }) => (
  <Paper withBorder radius="md" p="sm" bg="var(--mantine-color-gray-0)">
    <SkipWeekdaysField value={v.skipWeekdays} onChange={(skipWeekdays) => onChange({ ...v, skipWeekdays })} disabled={disabled} />
  </Paper>
);
