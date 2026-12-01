import React from "react";
import { Group, NumberInput, Paper, SegmentedControl, Select, SimpleGrid, Stack, Switch, Text } from "@mantine/core";
import { LINE_LIMITS, LINE_STRIKE_GROUPS, LINE_TIMEFRAMES, LTP_MODES } from "./lineOptions";

/** Settings for nifty_first_candle_line_option_buying: timeframe, strike, SL type, day limits, lots, trade target and re-entry. */
export const LineOptionsForm = ({ value, onChange, disabled }) => {
  const set = (key, patch) => onChange({ ...value, [key]: { ...value[key], ...patch } });
  const points = value.limitUnit === "points";
  const whole = (v, min, max) => Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max;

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
          <SegmentedControl
            value={value.strikeMode}
            onChange={(v) => onChange({ ...value, strikeMode: v })}
            data={[
              { label: "ATM / ITM / OTM", value: "offset" },
              { label: "By LTP", value: "ltp" },
            ]}
            disabled={disabled}
            fullWidth
          />
          {value.strikeMode === "offset" ? (
            <>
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
            </>
          ) : (
            <>
              <Group gap="xs" wrap="nowrap" align="flex-start">
                <Select
                  value={value.ltpMode}
                  onChange={(v) => v && onChange({ ...value, ltpMode: v })}
                  data={LTP_MODES}
                  allowDeselect={false}
                  disabled={disabled}
                  aria-label="LTP rule"
                  w={140}
                />
                <NumberInput
                  value={value.ltpValue}
                  onChange={(v) => onChange({ ...value, ltpValue: v })}
                  min={1}
                  step={10}
                  decimalScale={2}
                  leftSection="₹"
                  disabled={disabled}
                  aria-label="LTP"
                  error={!(Number(value.ltpValue) > 0) ? "Enter a price" : null}
                />
              </Group>
              <Text size="xs" c="dimmed">
                Each side (CE, PE) takes the strike whose premium at the close of its first candle is {value.ltpMode === "nearest" ? "nearest to" : value.ltpMode === "above" ? "the lowest at or above" : "the highest at or below"} this price.
              </Text>
            </>
          )}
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

        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Starting lot
          </Text>
          <NumberInput value={value.startLot} onChange={(v) => onChange({ ...value, startLot: v })} min={1} max={100} step={1} allowDecimal={false} disabled={disabled} aria-label="Starting lot" error={!whole(value.startLot, 1, 100) ? "1 to 100" : null} />
          <Text size="xs" c="dimmed">
            Lot of the first trade of each side, every day.
          </Text>
        </Stack>

        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Lot after a trade target
          </Text>
          <NumberInput value={value.resetLot} onChange={(v) => onChange({ ...value, resetLot: v })} min={1} max={100} step={1} allowDecimal={false} disabled={disabled || !value.tradeTarget.enabled} aria-label="Lot reset after target" error={!whole(value.resetLot, 1, 100) ? "1 to 100" : null} />
          <Text size="xs" c="dimmed">
            After a trade target is hit, the next entry of that side uses this lot (needs the trade target).
          </Text>
        </Stack>

        <Stack gap={4}>
          <Group justify="space-between" wrap="nowrap">
            <Text size="sm" fw={500}>
              Re-entry
            </Text>
            <Switch size="sm" checked={value.reentry} onChange={(e) => onChange({ ...value, reentry: e.currentTarget.checked })} disabled={disabled} aria-label="Allow re-entry" />
          </Group>
          <Text size="xs" c="dimmed">
            {value.reentry ? "A side can enter again after it exits." : "Each side trades once a day."}
          </Text>
          <Group justify="space-between" wrap="nowrap" mt={4}>
            <Text size="sm" fw={500}>
              Re-arm first
            </Text>
            <Switch size="sm" checked={value.rearm} onChange={(e) => onChange({ ...value, rearm: e.currentTarget.checked })} disabled={disabled || !value.reentry} aria-label="Re-arm before re-entry" />
          </Group>
          <Text size="xs" c="dimmed">
            {value.rearm ? "After an exit, a candle must close at or below the line before the next entry." : "Off: enters again as soon as the entry rule matches."}
          </Text>
        </Stack>

        <Stack gap={4}>
          <Group justify="space-between" wrap="nowrap">
            <Text size="sm" fw={500}>
              Points entry
            </Text>
            <Switch size="sm" checked={value.pointEntry.enabled} onChange={(e) => set("pointEntry", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Enable points entry" />
          </Group>
          <NumberInput value={value.pointEntry.value} onChange={(v) => set("pointEntry", { value: v })} min={0.5} step={0.5} decimalScale={2} disabled={disabled || !value.pointEntry.enabled} aria-label="Entry points above the line" error={value.pointEntry.enabled && !(Number(value.pointEntry.value) > 0) ? "Above 0" : null} />
          <Text size="xs" c="dimmed">
            {value.pointEntry.enabled ? `Buys on the first tick ${value.pointEntry.value} points above the line (no candle-close rule).` : "Off: buys on the next candle after a close above the line."}
          </Text>
        </Stack>

        <Stack gap={4}>
          <Group justify="space-between" wrap="nowrap">
            <Text size="sm" fw={500}>
              Trade target
            </Text>
            <Switch size="sm" checked={value.tradeTarget.enabled} onChange={(e) => set("tradeTarget", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Enable trade target" />
          </Group>
          <SegmentedControl
            value={value.tradeTarget.kind}
            onChange={(v) => set("tradeTarget", { kind: v })}
            data={[
              { label: "Fixed", value: "fixed" },
              { label: "Recover loss + target", value: "recover" },
            ]}
            disabled={disabled || !value.tradeTarget.enabled}
            fullWidth
          />
          <Group gap="xs" wrap="nowrap" align="flex-start">
            <SegmentedControl
              value={value.tradeTarget.unit}
              onChange={(v) => set("tradeTarget", { unit: v, value: v === "points" ? 5 : 1500 })}
              data={[
                { label: "Points", value: "points" },
                { label: "MTM ₹", value: "mtm" },
              ]}
              disabled={disabled || !value.tradeTarget.enabled}
            />
            <NumberInput
              value={value.tradeTarget.value}
              onChange={(v) => set("tradeTarget", { value: v })}
              min={0.5}
              step={value.tradeTarget.unit === "points" ? 1 : 500}
              decimalScale={2}
              thousandSeparator=","
              disabled={disabled || !value.tradeTarget.enabled}
              aria-label="Trade target value"
              error={value.tradeTarget.enabled && !(Number(value.tradeTarget.value) > 0) ? "Enter an amount" : null}
            />
          </Group>
          <Text size="xs" c="dimmed">
            {value.tradeTarget.kind === "fixed" ? "Exit a trade at this profit (points = price move; MTM = rupees for the lots held)." : "Target = this amount plus the unrecovered losses of that side so far today."}
          </Text>
        </Stack>

        <Stack gap={4}>
          <Group justify="space-between" wrap="nowrap">
            <Text size="sm" fw={500}>
              Lot increase on SL
            </Text>
            <Switch size="sm" checked={value.lotIncrease.enabled} onChange={(e) => set("lotIncrease", { enabled: e.currentTarget.checked })} disabled={disabled} aria-label="Enable lot increase on SL" />
          </Group>
          <NumberInput value={value.lotIncrease.value} onChange={(v) => set("lotIncrease", { value: v })} min={1} max={50} step={1} allowDecimal={false} leftSection="+" disabled={disabled || !value.lotIncrease.enabled} aria-label="Lots added after SL" error={value.lotIncrease.enabled && !whole(value.lotIncrease.value, 1, 50) ? "1 to 50" : null} />
          <Text size="xs" c="dimmed">
            After a losing stop-loss exit the next entry of that side has this many lots more.
          </Text>
        </Stack>

        <Stack gap={4}>
          <Group justify="space-between" wrap="nowrap">
            <Text size="sm" fw={500}>
              Lot increase frequency
            </Text>
            <Switch size="sm" checked={value.lotIncreaseEvery.enabled} onChange={(e) => set("lotIncreaseEvery", { enabled: e.currentTarget.checked })} disabled={disabled || !value.lotIncrease.enabled} aria-label="Enable lot increase frequency" />
          </Group>
          <NumberInput value={value.lotIncreaseEvery.value} onChange={(v) => set("lotIncreaseEvery", { value: v })} min={1} max={20} step={1} allowDecimal={false} leftSection="every" disabled={disabled || !value.lotIncrease.enabled || !value.lotIncreaseEvery.enabled} aria-label="Consecutive SLs per increase" error={value.lotIncreaseEvery.enabled && !whole(value.lotIncreaseEvery.value, 1, 20) ? "1 to 20" : null} />
          <Text size="xs" c="dimmed">
            {value.lotIncreaseEvery.enabled && Number(value.lotIncreaseEvery.value) > 1 ? `Lots go up on every ${value.lotIncreaseEvery.value}th consecutive SL.` : "Lots go up on every SL."} A winning trade restarts the count.
          </Text>
        </Stack>
      </SimpleGrid>
    </Paper>
  );
};
