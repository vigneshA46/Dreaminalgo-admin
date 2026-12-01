import React from "react";
import { Paper, SimpleGrid, Text } from "@mantine/core";

/** Day panel of nifty_range_lines_option_selling: the 09:55-10:00 candle, its two lines, ATM and the strikes sold. */
export const RangeLinesPanel = ({ day }) => {
  if (!day.lines) return null;
  const tiles = [
    { label: "09:55–10:00 candle", value: `${day.markCandle?.open} → ${day.markCandle?.close}`, sub: "open → close of the NIFTY 5-min candle" },
    { label: "TOP line", value: day.lines.top, sub: "a close above it sells the PE" },
    { label: "BOTTOM line", value: day.lines.bottom, sub: "a close below it sells the CE" },
    { label: "ATM", value: day.atm, sub: "close of the marking candle" },
    { label: "CE strike", value: day.strikes?.CE, sub: "sold when the index is below the bottom" },
    { label: "PE strike", value: day.strikes?.PE, sub: "sold when the index is above the top" },
  ];
  return (
    <Paper withBorder radius="md" p="md">
      <Text fw={600} mb="sm">
        Lines and strikes of the day
      </Text>
      <SimpleGrid cols={{ base: 1, sm: 3, lg: 6 }} spacing="md">
        {tiles.map((t) => (
          <div key={t.label}>
            <Text size="xs" c="dimmed">
              {t.label}
            </Text>
            <Text fw={700} size="lg">
              {t.value}
            </Text>
            <Text size="xs" c="dimmed">
              {t.sub}
            </Text>
          </div>
        ))}
      </SimpleGrid>
    </Paper>
  );
};
