import React from "react";
import { Group, SegmentedControl, Select, Stack, Text } from "@mantine/core";
import { RANGE_BASES, RANGE_TRACKING_TF, rangeEnd } from "./rangeTracingOptions";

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

/** How the range is drawn (tracked window and lines); used by the range and the Heikin Ashi strategies. */
export const RangeSelectBoxes = ({ value: v, onChange, disabled, singleHint }) => {
  const set = (patch) => onChange({ ...v, ...patch });
  const sub = (key, patch) => onChange({ ...v, [key]: { ...v[key], ...patch } });

  return (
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

        <Box title="Range lines" hint={v.basis === "highlow" ? "Upper line = highest high, lower line = lowest low of the range." : v.basis === "openclose" ? "Upper line = the larger of the open and the close, lower line = the smaller." : singleHint}>
          <Select value={v.basis} onChange={(x) => x && set({ basis: x })} data={RANGE_BASES} allowDeselect={false} disabled={disabled} aria-label="Range lines" />
        </Box>
    </>
  );
};
