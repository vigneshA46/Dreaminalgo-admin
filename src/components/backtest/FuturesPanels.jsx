import React from "react";
import { Paper, SimpleGrid, Text } from "@mantine/core";

/** Day panel of nifty_futures_pivot_vwap_option_buying: the pivot, the previous day and today's futures, the strikes */
export const FuturesLevelsPanel = ({ day }) => {
  if (day.pivot === undefined) return null;
  const p = day.prevDay;
  const f = day.futuresDay;
  const tiles = [
    { label: "Pivot P", value: day.pivot, sub: p ? `from futures H ${p.high} · L ${p.low} · C ${p.close}` : "" },
    { label: "Futures today", value: f ? `${f.open} → ${f.close}` : "-", sub: f ? `H ${f.high} · L ${f.low}` : "" },
    { label: "CE strike", value: day.strikes?.CE ?? "-", sub: "nearest Rs. 200 at 09:20" },
    { label: "PE strike", value: day.strikes?.PE ?? "-", sub: "nearest Rs. 200 at 09:20" },
  ];
  return (
    <Paper withBorder radius="md" p="md">
      <Text fw={600} mb="sm">
        Levels of the day
      </Text>
      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md">
        {tiles.map((t) => (
          <div key={t.label}>
            <Text size="xs" c="dimmed">
              {t.label}
            </Text>
            <Text fw={700} size="lg">
              {t.value}
            </Text>
            {t.sub && (
              <Text size="xs" c="dimmed">
                {t.sub}
              </Text>
            )}
          </div>
        ))}
      </SimpleGrid>
    </Paper>
  );
};
