import React from "react";
import { Paper, SimpleGrid, Text } from "@mantine/core";

/** Day panel of nifty_first_candle_line_option_buying: ATM, the strikes traded and each option's reference line */
export const LineLevelsPanel = ({ day }) => {
  if (day.atm === undefined) return null;
  const tiles = [
    { label: "ATM (first NIFTY candle)", value: day.atm, sub: `NIFTY closed ${day.niftyFirstClose}` },
    { label: "CE strike / line", value: `${day.strikes?.CE} · ${day.lines?.CE}`, sub: "close of the CE's first candle" },
    { label: "PE strike / line", value: `${day.strikes?.PE} · ${day.lines?.PE}`, sub: "close of the PE's first candle" },
  ];
  return (
    <Paper withBorder radius="md" p="md">
      <Text fw={600} mb="sm">
        Levels of the day
      </Text>
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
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
