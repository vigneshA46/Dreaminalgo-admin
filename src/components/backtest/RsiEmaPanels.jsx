import React from "react";
import { Badge, Group, Paper, SimpleGrid, Table, Tabs, Text } from "@mantine/core";
import { inr, pnlColor } from "./backtestUtils";

/** Day panel of nifty_rsi_ema_crossover_option_buying: the strikes picked at 09:16. */
export const RsiEmaStrikesPanel = ({ day }) => {
  if (!day.strikes) return null;
  const tiles = [
    { label: "CE strike", value: day.strikes.CE, sub: `09:15 close ${day.selectLtp?.CE ?? "-"}` },
    { label: "PE strike", value: day.strikes.PE, sub: `09:15 close ${day.selectLtp?.PE ?? "-"}` },
    { label: "Trades taken", value: day.tradesToday ?? day.totalTrades, sub: "CE and PE together" },
  ];
  return (
    <Paper withBorder radius="md" p="md">
      <Text fw={600} mb="sm">
        Strikes of the day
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

/** Each option's candles with EMA 9, EMA 21, RSI 14, the crossover signals and the trades on their candles. */
export const RsiEmaCandlesPanel = ({ rows, trades = [], timeframe, warmup }) => {
  if (!rows?.CE?.length && !rows?.PE?.length) return null;
  const marks = (side, c) => {
    const out = [];
    for (const t of trades.filter((x) => x.side === side)) {
      if (t.entryTime === c.end) out.push({ key: `in${t.entryTime}`, color: "teal", text: `BUY @ ${t.entryPrice}` });
      if (t.exitTime === c.end) out.push({ key: `out${t.exitTime}${t.entryTime}`, color: pnlColor(t.pnl), text: `EXIT ${inr(t.pnl)}` });
    }
    return out;
  };
  return (
    <Paper withBorder radius="md" p="md">
      <Text fw={600} mb={2}>
        EMA 9 / EMA 21 / RSI 14 · {timeframe}-min candles
      </Text>
      <Text size="xs" c="dimmed" mb="sm">
        A fresh EMA 9 over EMA 21 crossover arms the option; the first candle close with RSI above 50 (before the reverse crossover) buys, filled at the next tick.
        {warmup ? ` Warmed up on ${warmup.CE ?? 0} (CE) / ${warmup.PE ?? 0} (PE) previous-day candles.` : ""}
      </Text>
      <Tabs defaultValue="CE" keepMounted={false}>
        <Tabs.List mb="sm">
          {["CE", "PE"].map((s) => (
            <Tabs.Tab key={s} value={s}>
              {s}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {["CE", "PE"].map((s) => (
          <Tabs.Panel key={s} value={s}>
            <Table.ScrollContainer minWidth={700} mah={420}>
              <Table verticalSpacing={4} fz="sm" striped stickyHeader>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Candle</Table.Th>
                    <Table.Th ta="right">Open</Table.Th>
                    <Table.Th ta="right">High</Table.Th>
                    <Table.Th ta="right">Low</Table.Th>
                    <Table.Th ta="right">Close</Table.Th>
                    <Table.Th ta="right">EMA 9</Table.Th>
                    <Table.Th ta="right">EMA 21</Table.Th>
                    <Table.Th ta="right">RSI</Table.Th>
                    <Table.Th>Signal / trades</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {(rows[s] || []).map((c) => {
                    const m = marks(s, c);
                    return (
                      <Table.Tr key={c.time} bg={c.signal || m.length ? "var(--mantine-color-yellow-0)" : undefined}>
                        <Table.Td style={{ whiteSpace: "nowrap" }}>
                          {c.time} – {c.end}
                        </Table.Td>
                        <Table.Td ta="right">{c.open}</Table.Td>
                        <Table.Td ta="right">{c.high}</Table.Td>
                        <Table.Td ta="right">{c.low}</Table.Td>
                        <Table.Td ta="right" fw={600}>
                          {c.close}
                        </Table.Td>
                        <Table.Td ta="right" c="dimmed">
                          {c.ema9}
                        </Table.Td>
                        <Table.Td ta="right" c="dimmed">
                          {c.ema21}
                        </Table.Td>
                        <Table.Td ta="right" c={c.rsi > 50 ? "teal" : undefined}>
                          {c.rsi ?? "-"}
                        </Table.Td>
                        <Table.Td>
                          <Group gap={4} wrap="wrap">
                            {c.signal && (
                              <Badge size="xs" variant="light" color={/BUY|UP/.test(c.signal) ? "teal" : "red"}>
                                {c.signal}
                              </Badge>
                            )}
                            {m.map((x) => (
                              <Badge key={x.key} size="xs" variant="light" color={x.color}>
                                {x.text}
                              </Badge>
                            ))}
                          </Group>
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </Tabs.Panel>
        ))}
      </Tabs>
    </Paper>
  );
};
