import React, { useState } from "react";
import { Chip, Group, NumberInput, Stack, Switch, Text, TextInput } from "@mantine/core";
import { parseEmaLengths } from "./rangeTracingOptions";

/** "9, 21, 50": keeps what is being typed, passes on the list when it is a valid one */
const EmaLengthsInput = ({ value, onChange, disabled }) => {
  const [text, setText] = useState(value.join(", "));
  return (
    <TextInput
      value={text}
      onChange={(e) => {
        setText(e.currentTarget.value);
        onChange(parseEmaLengths(e.currentTarget.value) ?? []);
      }}
      disabled={disabled}
      leftSection="EMA"
      leftSectionWidth={48}
      aria-label="EMA lengths"
      error={parseEmaLengths(text) ? null : "Up to 5 lengths, like 9, 21"}
    />
  );
};

const INDICATORS = [
  { value: "supertrend", label: "Supertrend" },
  { value: "rsi", label: "RSI" },
  { value: "hull", label: "Hull MA" },
  { value: "emas", label: "EMA" },
  { value: "vwap", label: "VWAP" },
];

const KEYS = ["supertrend", "rsi", "hull", "emas"];
const pos = (x) => Number(x) > 0;
const whole = (x, min, max) => Number.isInteger(Number(x)) && Number(x) >= min && Number(x) <= max;

/** Multi-select of the confirmation indicators with their settings; used by the range and the Heikin Ashi strategies. */
export const IndicatorBox = ({ value: v, onChange, disabled, indexChart, hint }) => {
  const sub = (key, patch) => onChange({ ...v, [key]: { ...v[key], ...patch } });
  const chosen = [...KEYS.filter((k) => v[k].enabled), ...(v.confirm.type === "vwap" ? ["vwap"] : [])];
  const choose = (list) =>
    onChange({
      ...v,
      ...Object.fromEntries(KEYS.map((k) => [k, { ...v[k], enabled: list.includes(k) }])),
      confirm: { ...v.confirm, type: list.includes("vwap") ? "vwap" : "off" },
    });
  const num = (val, onC, extra = {}) => <NumberInput value={val} onChange={onC} disabled={disabled} min={0} decimalScale={2} {...extra} />;

  return (
    <Stack gap={4}>
      <Text size="sm" fw={500}>
        Indicator confirmation
      </Text>
          <Chip.Group multiple value={chosen} onChange={choose}>
            <Group gap={6}>
              {INDICATORS.map((x) => (
                <Chip key={x.value} value={x.value} size="xs" disabled={disabled || (x.value === "vwap" && indexChart)}>
                  {x.label}
                </Chip>
              ))}
            </Group>
          </Chip.Group>
          {v.supertrend.enabled && (
            <Group gap="xs" wrap="nowrap" align="flex-start">
              {num(v.supertrend.period, (x) => sub("supertrend", { period: x }), { min: 1, max: 100, step: 1, allowDecimal: false, leftSection: "ST len", leftSectionWidth: 58, "aria-label": "Supertrend period", error: !whole(v.supertrend.period, 1, 100) ? "1 to 100" : null })}
              {num(v.supertrend.factor, (x) => sub("supertrend", { factor: x }), { min: 0.1, max: 20, step: 0.1, leftSection: "factor", leftSectionWidth: 52, "aria-label": "Supertrend factor", error: !(pos(v.supertrend.factor) && Number(v.supertrend.factor) <= 20) ? "Above 0" : null })}
            </Group>
          )}
          {v.rsi.enabled && (
            <>
              <Group gap="xs" wrap="nowrap" align="flex-start">
                {num(v.rsi.length, (x) => sub("rsi", { length: x }), { min: 2, max: 200, step: 1, allowDecimal: false, leftSection: "RSI len", leftSectionWidth: 62, "aria-label": "RSI length", error: !whole(v.rsi.length, 2, 200) ? "2 to 200" : null })}
                {num(v.rsi.level, (x) => sub("rsi", { level: x }), { min: 1, max: 99, step: 1, leftSection: "level", leftSectionWidth: 48, "aria-label": "RSI level", error: !(pos(v.rsi.level) && Number(v.rsi.level) < 100) ? "1 to 99" : null })}
              </Group>
              <Text size="xs" c="dimmed">Rising-price trades need RSI above the level, falling-price trades below it.</Text>
            </>
          )}
          {v.hull.enabled && num(v.hull.length, (x) => sub("hull", { length: x }), { min: 2, max: 500, step: 1, allowDecimal: false, leftSection: "Hull len", leftSectionWidth: 68, "aria-label": "Hull MA length", error: !whole(v.hull.length, 2, 500) ? "2 to 500" : null })}
          {v.emas.enabled && (
            <>
              <EmaLengthsInput value={v.emas.lengths} onChange={(lengths) => sub("emas", { lengths })} disabled={disabled} />
              <Switch size="sm" label="Crossover (faster EMA beyond the slower one)" checked={v.emas.crossover} onChange={(e) => sub("emas", { crossover: e.currentTarget.checked })} disabled={disabled} />
              <Text size="xs" c="dimmed">{v.emas.crossover ? "Needs two or more lengths, in order." : "The price must be beyond every EMA."}</Text>
            </>
          )}
      <Text size="xs" c="dimmed">
        {chosen.length ? hint : "None selected. Pick one or more."}
      </Text>
    </Stack>
  );
};
