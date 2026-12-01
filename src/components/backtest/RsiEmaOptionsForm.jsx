import React from "react";
import { Group, NumberInput, Paper, SegmentedControl, Select, SimpleGrid, Stack, Switch, Text } from "@mantine/core";
import { RSI_EMA_DAY_LIMITS, RSI_EMA_LTP_MODES, RSI_EMA_STRIKE_GROUPS, RSI_EMA_TIMEFRAMES } from "./rsiEmaOptions";

/** Settings for nifty_rsi_ema_crossover_option_buying. */
export const RsiEmaOptionsForm = ({ value, onChange, disabled }) => {
  const set = (key, patch) => onChange({ ...value, [key]: { ...value[key], ...patch } });
  const points = value.limitUnit === "points";

  const toggleNumber = (key, label, hint, props) => (
    <Stack gap={4}>
      <Group justify="space-between" wrap="nowrap">
        <Text size="sm" fw={500}>
          {label}
        </Text>
        <Switch size="sm" checked={value[key].enabled} onChange={(e) => set(key, { enabled: e.currentTarget.checked })} disabled={disabled} aria-label={`Enable ${label}`} />
      </Group>
      <NumberInput
        value={value[key].value}
        onChange={(v) => set(key, { value: v })}
        disabled={disabled || !value[key].enabled}
        aria-label={label}
        error={value[key].enabled && !(Number(value[key].value) > 0) ? "Enter an amount" : null}
        {...props}
      />
      <Text size="xs" c="dimmed">
        {hint}
      </Text>
    </Stack>
  );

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
            data={RSI_EMA_TIMEFRAMES.map((t) => ({ label: `${t}m`, value: String(t) }))}
            disabled={disabled}
            fullWidth
          />
          <Text size="xs" c="dimmed">
            Candles of each option; EMA 9, EMA 21 and RSI 14 are drawn on them.
          </Text>
        </Stack>

        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Strike (picked at 09:16)
          </Text>
          <SegmentedControl
            value={value.strikeMode}
            onChange={(v) => onChange({ ...value, strikeMode: v })}
            data={[
              { label: "By LTP", value: "ltp" },
              { label: "ATM / ITM / OTM", value: "offset" },
            ]}
            disabled={disabled}
            fullWidth
          />
          {value.strikeMode === "offset" ? (
            <Select
              value={value.strike}
              onChange={(v) => v && onChange({ ...value, strike: v })}
              data={RSI_EMA_STRIKE_GROUPS}
              allowDeselect={false}
              disabled={disabled}
              aria-label="Strike"
            />
          ) : (
            <Group gap="xs" wrap="nowrap" align="flex-start">
              <Select
                value={value.ltpMode}
                onChange={(v) => v && onChange({ ...value, ltpMode: v })}
                data={RSI_EMA_LTP_MODES}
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
          )}
          <Text size="xs" c="dimmed">
            {value.strikeMode === "offset"
              ? "From the NIFTY 09:15 close's ATM. ITM: CE below, PE above."
              : `CE and PE each take the strike whose 09:15 close is ${value.ltpMode === "nearest" ? "nearest to" : value.ltpMode === "above" ? "the lowest at or above" : "the highest at or below"} this price.`}
          </Text>
        </Stack>

        {toggleNumber("maxTrades", "Trades per day", "Total over CE and PE together; no new entry after this many.", { min: 1, max: 100, step: 1, allowDecimal: false })}

        {toggleNumber("tradeTarget", "Trade target (points)", "Close a trade at this many option points of profit.", { min: 0.5, step: 1, decimalScale: 2, leftSection: "pts" })}
        {toggleNumber("tradeSl", "Trade SL (points)", "Close a trade at this many option points of loss.", { min: 0.5, step: 1, decimalScale: 2, leftSection: "pts" })}

        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Day limits are in
          </Text>
          <SegmentedControl
            value={value.limitUnit}
            onChange={(v) => {
              // an untouched default follows the unit (20 points <-> Rs 3,000 target, Rs 2,000 SL); a value you typed is kept
              const to = { points: { dayTarget: 20, daySl: 20 }, rupees: { dayTarget: 3000, daySl: 2000 } };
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
            {points ? "Price points added over CE and PE." : "Rupees over CE and PE (1 lot each)."}
          </Text>
        </Stack>

        {RSI_EMA_DAY_LIMITS.map(([key, label, hint]) => (
          <React.Fragment key={key}>
            {toggleNumber(key, label, hint, { min: points ? 0.5 : 1, step: points ? 5 : 500, decimalScale: 2, thousandSeparator: ",", leftSection: points ? "pts" : "₹" })}
          </React.Fragment>
        ))}
      </SimpleGrid>
    </Paper>
  );
};
