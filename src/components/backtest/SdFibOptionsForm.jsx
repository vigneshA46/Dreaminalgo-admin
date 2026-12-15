import React from "react";
import { Group, NumberInput, Paper, SegmentedControl, Select, SimpleGrid, Stack, Switch, Text } from "@mantine/core";
import { SkipWeekdaysField } from "./SkipWeekdaysField";
import { DayLimitOptionsForm } from "./DayLimitOptionsForm";
import { SDFIB_LEVELS, SDFIB_LTP_MODES, SDFIB_STRIKE_GROUPS, SDFIB_TIMEFRAMES } from "./sdFibOptions";

/** Settings for nifty_sd_fib_buy_above_st (and nifty_option_level_breakout with its own `levels`): timeframes, Supertrend, strike, entry level, retest, then the day limits. */
export const SdFibOptionsForm = ({ value, onChange, disabled, levels = SDFIB_LEVELS }) => {
  const tfData = SDFIB_TIMEFRAMES.map((t) => ({ label: `${t}m`, value: String(t) }));

  return (
    <Stack gap="sm">
      <Paper withBorder radius="md" p="sm" bg="var(--mantine-color-gray-0)">
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
          <Stack gap={4}>
            <Text size="sm" fw={500}>
              Entry timeframe
            </Text>
            <SegmentedControl value={String(value.entryTf)} onChange={(v) => onChange({ ...value, entryTf: Number(v) })} data={tfData} disabled={disabled} fullWidth />
            <Text size="xs" c="dimmed">
              Candles whose close above the entry level places the entry.
            </Text>
          </Stack>

          <Stack gap={4}>
            <Text size="sm" fw={500}>
              Tracking and exit timeframe
            </Text>
            <SegmentedControl value={String(value.exitTf)} onChange={(v) => onChange({ ...value, exitTf: Number(v) })} data={tfData} disabled={disabled} fullWidth />
            <Text size="xs" c="dimmed">
              Candles of the Supertrend; the exit is the trend turning bearish on a close of this size.
            </Text>
          </Stack>

          <Stack gap={4}>
            <Text size="sm" fw={500}>
              Supertrend scale
            </Text>
            <Group gap="xs" wrap="nowrap" align="flex-start">
              <NumberInput
                value={value.stPeriod}
                onChange={(v) => onChange({ ...value, stPeriod: v })}
                min={1}
                max={100}
                step={1}
                allowDecimal={false}
                leftSection="ATR"
                disabled={disabled}
                aria-label="Supertrend period"
                error={!(Number.isInteger(Number(value.stPeriod)) && Number(value.stPeriod) >= 1 && Number(value.stPeriod) <= 100) ? "1 to 100" : null}
              />
              <NumberInput
                value={value.stFactor}
                onChange={(v) => onChange({ ...value, stFactor: v })}
                min={0.1}
                max={20}
                step={0.5}
                decimalScale={2}
                leftSection="×"
                disabled={disabled}
                aria-label="Supertrend factor"
                error={!(Number(value.stFactor) > 0 && Number(value.stFactor) <= 20) ? "Above 0" : null}
              />
            </Group>
            <Text size="xs" c="dimmed">
              Period and multiplier, e.g. 10 and 3.
            </Text>
          </Stack>

          <Stack gap={4}>
            <Text size="sm" fw={500}>
              Strike (picked at 09:16, fixed all day)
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
                  data={SDFIB_STRIKE_GROUPS.map((g) => ({ group: g.group, items: g.items }))}
                  allowDeselect={false}
                  disabled={disabled}
                  aria-label="Strike"
                />
                <Text size="xs" c="dimmed">
                  From the NIFTY 09:15 close. ITM: CE below ATM, PE above.
                </Text>
              </>
            ) : (
              <>
                <Group gap="xs" wrap="nowrap" align="flex-start">
                  <Select value={value.ltpMode} onChange={(v) => v && onChange({ ...value, ltpMode: v })} data={SDFIB_LTP_MODES} allowDeselect={false} disabled={disabled} aria-label="LTP rule" w={140} />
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
                  Each side takes the strike whose 09:16 price is {value.ltpMode === "nearest" ? "nearest to" : value.ltpMode === "above" ? "the lowest at or above" : "the highest at or below"} this.
                </Text>
              </>
            )}
          </Stack>

          <Stack gap={4}>
            <Text size="sm" fw={500}>
              Entry trigger level
            </Text>
            <Select value={value.entryLevel} onChange={(v) => v && onChange({ ...value, entryLevel: v, ...(value.targetLevel !== "off" && levels.indexOf(value.targetLevel) <= levels.indexOf(v) ? { targetLevel: "off" } : {}) })} data={levels} allowDeselect={false} disabled={disabled} aria-label="Entry trigger level" searchable />
            <Text size="xs" c="dimmed">
              Enters when a candle of the entry timeframe closes above this level after trading below it.
            </Text>
            <Group justify="space-between" wrap="nowrap" mt={4}>
              <Text size="sm" fw={500}>
                Enter on a candle close
              </Text>
              <Switch size="sm" checked={value.candleEntry} onChange={(e) => onChange({ ...value, candleEntry: e.currentTarget.checked })} disabled={disabled || value.retest || !value.tickEntry} aria-label="Candle close entry" />
            </Group>
            <Group justify="space-between" wrap="nowrap">
              <Text size="sm" fw={500}>
                Enter on a tick at level + 8
              </Text>
              <Switch size="sm" checked={value.tickEntry && !value.retest} onChange={(e) => onChange({ ...value, tickEntry: e.currentTarget.checked })} disabled={disabled || value.retest || (!value.candleEntry && value.tickEntry)} aria-label="Tick entry" />
            </Group>
            <Text size="xs" c="dimmed">
              {value.retest ? "The tick entry is off while the retest is on." : "At least one of the two stays on."}
            </Text>
          </Stack>

          <Stack gap={4}>
            <Group justify="space-between" wrap="nowrap">
              <Text size="sm" fw={500}>
                Retest required
              </Text>
              <Switch size="sm" checked={value.retest} onChange={(e) => onChange({ ...value, retest: e.currentTarget.checked, ...(e.currentTarget.checked ? { candleEntry: true } : {}) })} disabled={disabled} aria-label="Retest required" />
            </Group>
            <Text size="xs" c="dimmed">
              {value.retest
                ? "After the close above the level, the entry is taken when the price comes back to the level (the retest), as long as the Supertrend is still bullish and no candle closed back below it."
                : "Off: enters right after the close above the level."}
            </Text>
          </Stack>

          <Stack gap={4}>
            <Text size="sm" fw={500}>
              Target level
            </Text>
            <Select
              value={value.targetLevel}
              onChange={(v) => v && onChange({ ...value, targetLevel: v })}
              data={[{ value: "off", label: "No target" }, ...levels.map((l, i) => ({ value: l, label: l, disabled: i <= levels.indexOf(value.entryLevel) }))]}
              allowDeselect={false}
              disabled={disabled}
              aria-label="Target level"
              error={value.targetLevel !== "off" && levels.indexOf(value.targetLevel) <= levels.indexOf(value.entryLevel) ? "Pick a level above the entry level" : null}
            />
            <Text size="xs" c="dimmed">
              A tick at or above this level closes the trade; that option (CE or PE) is not traded again that day.
            </Text>
          </Stack>

          <Stack gap={4}>
            <Group justify="space-between" wrap="nowrap">
              <Text size="sm" fw={500}>
                Buffer exit below the entry level
              </Text>
              <Switch size="sm" checked={value.bufferExit.enabled} onChange={(e) => onChange({ ...value, bufferExit: { ...value.bufferExit, enabled: e.currentTarget.checked } })} disabled={disabled} aria-label="Buffer exit" />
            </Group>
            <NumberInput
              value={value.bufferExit.value}
              onChange={(v) => onChange({ ...value, bufferExit: { ...value.bufferExit, value: v } })}
              min={0.05}
              step={1}
              decimalScale={2}
              leftSection="pts"
              disabled={disabled || !value.bufferExit.enabled}
              aria-label="Buffer exit points"
              error={value.bufferExit.enabled && !(Number(value.bufferExit.value) > 0) ? "Above 0" : null}
            />
            <Text size="xs" c="dimmed">
              {value.bufferExit.enabled ? `Exits on a tick ${value.bufferExit.value} points below the entry trigger level (the level itself, not the fill price). The Supertrend exit stays.` : "Off: no point stop."}
            </Text>
          </Stack>

          <Stack gap={4}>
            <Group justify="space-between" wrap="nowrap">
              <Text size="sm" fw={500}>
                Max trades per day
              </Text>
              <Switch size="sm" checked={value.maxTrades.enabled} onChange={(e) => onChange({ ...value, maxTrades: { ...value.maxTrades, enabled: e.currentTarget.checked } })} disabled={disabled} aria-label="Max trades per day" />
            </Group>
            <NumberInput
              value={value.maxTrades.value}
              onChange={(v) => onChange({ ...value, maxTrades: { ...value.maxTrades, value: v } })}
              min={1}
              max={100}
              step={1}
              allowDecimal={false}
              disabled={disabled || !value.maxTrades.enabled}
              aria-label="Max trades"
              error={value.maxTrades.enabled && !(Number.isInteger(Number(value.maxTrades.value)) && value.maxTrades.value >= 1 && value.maxTrades.value <= 100) ? "1 to 100" : null}
            />
            <Text size="xs" c="dimmed">
              {value.maxTrades.enabled ? "CE and PE together. No new entry once they are used up." : "Off: no limit."}
            </Text>
          </Stack>

          <SkipWeekdaysField value={value.skipWeekdays} onChange={(skipWeekdays) => onChange({ ...value, skipWeekdays })} disabled={disabled} />
        </SimpleGrid>
      </Paper>

      <DayLimitOptionsForm value={value} onChange={onChange} disabled={disabled} />
    </Stack>
  );
};
