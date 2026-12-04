import React from "react";
import { Group, Paper, Table, Text } from "@mantine/core";

const BASIS = { highlow: "high / low", openclose: "open / close", close: "close", open: "open", high: "high", low: "low" };

/** The day's range lines: per option (option mode) or of the NIFTY (index mode). */
export const RangePanel = ({ range }) => {
  if (!range) return null;
  const rows = range.NIFTY ? [["NIFTY", range.NIFTY]] : [["CE", range.CE], ["PE", range.PE]].filter((r) => r[1]);
  if (!rows.length) return null;
  return (
    <Paper withBorder radius="md" p="md">
      <Group justify="space-between" mb="xs">
        <Text fw={600}>Range</Text>
        <Text size="xs" c="dimmed">
          {range.from} – {range.to} · {BASIS[range.basis] ?? range.basis}
        </Text>
      </Group>
      <Table verticalSpacing={4} fz="sm" maw={620}>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Chart</Table.Th>
            <Table.Th ta="right">Open</Table.Th>
            <Table.Th ta="right">High</Table.Th>
            <Table.Th ta="right">Low</Table.Th>
            <Table.Th ta="right">Close</Table.Th>
            <Table.Th>Lines</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map(([name, r]) => (
            <Table.Tr key={name}>
              <Table.Td fw={600}>
                {name}
                {r.strike ? ` ${r.strike}` : ""}
              </Table.Td>
              <Table.Td ta="right">{r.open}</Table.Td>
              <Table.Td ta="right">{r.high}</Table.Td>
              <Table.Td ta="right">{r.low}</Table.Td>
              <Table.Td ta="right">{r.close}</Table.Td>
              <Table.Td>{Object.entries(r.lines || {}).map(([k, v]) => `${k} ${v}`).join(" · ")}</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Paper>
  );
};
