import React from "react";
import { Group, NumberInput, Paper, SegmentedControl, Select, SimpleGrid, Stack, Switch, Text } from "@mantine/core";
import { SDFIB_LTP_MODES, SDFIB_STRIKE_GROUPS, SDFIB_TIMEFRAMES } from "./sdFibOptions";
import { DAY_LIMIT_FIELDS } from "./dayLimitOptions";

const Field = ({ title, help, children }) => (
  <Stack gap={4}>
    <Text size="sm" fw={500}>
      {title}
    </Text>
    {children}
    {help && (
      <Text size="xs" c="dimmed">
        {help}
      </Text>
    )}
  </Stack>
);

/** A switch with a number under it (trade target, trade SL, max trades, day limits). */
const Toggle = ({ title, help, value, onChange, disabled, unit, step = 1, whole = false, max }) => (
  <Stack gap={4}>
    <Group justify="space-between" wrap="nowrap">
      <Text size="sm" fw={500}>
        {title}
      </Text>
      <Switch size="sm" checked={value.enabled} onChange={(e) => onChange({ ...value, enabled: e.currentTarget.checked })} disabled={disabled} aria-label={title} />
    </Group>
    <NumberInput
      value={value.value}
      onChange={(v) => onChange({ ...value, value: v })}
      min={whole ? 1 : 0.5}
      max={max}
      step={step}
      allowDecimal={!whole}
      decimalScale={2}
      thousandSeparator=","
      leftSection={unit}
      disabled={disabled || !value.enabled}
      aria-label={title}
      error={value.enabled && !(Number(value.value) > 0) ? "Enter an amount" : null}
    />
    <Text size="xs" c="dimmed">
      {help}
    </Text>
  </Stack>
);

/** Settings for nifty_vas_levels_strategy. */
export const VasOptionsForm = ({ value, onChange, disabled, market }) => {
  const gold = market === "xauusd";
  const set = (patch) => onChange({ ...value, ...patch });
  const index = value.mode === "index";
  const points = value.limitUnit === "points";
  const tfData = SDFIB_TIMEFRAMES.map((t) => ({ label: `${t}m`, value: String(t) }));
  const chart = gold ? "gold" : "NIFTY";
  const trailLock = Number(value.trailing.start) - Number(value.trailing.points);
  const trailBlocked = value.tradeTarget.enabled && Number(value.tradeTarget.value) <= Number(value.trailing.start);

  return (
    <Paper withBorder radius="md" p="sm" bg="var(--mantine-color-gray-0)">
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
        <Field title="Entry timeframe" help="Candles whose close above / below the ENTRY line gives the entry. The ENTRY line is the close of the first 5-minute candle.">
          <SegmentedControl value={String(value.entryTimeframe)} onChange={(v) => set({ entryTimeframe: Number(v) })} data={tfData} disabled={disabled} fullWidth />
        </Field>

        <Field title="Exit timeframe" help={value.slType === "close" ? "Candles whose close beyond the SL line exits the trade." : "Not used while the SL is tick based."}>
          <SegmentedControl value={String(value.exitTimeframe)} onChange={(v) => set({ exitTimeframe: Number(v) })} data={tfData} disabled={disabled || value.slType !== "close"} fullWidth />
        </Field>

        <Field
          title="Based on"
          help={
            gold
              ? index
                ? "Lines from the gold chart. A close above ENTRY buys, below ENTRY sells. Target / SL are gold points. One position at a time."
                : "Each side has its own lines: BUY = gold, SELL = mirrored gold. A close above a side's ENTRY enters it."
              : index
                ? "Lines from the NIFTY chart. A close above ENTRY buys a CE, below ENTRY buys a PE. Target / SL are NIFTY points. One position at a time."
                : "At 09:16 the CE and PE strikes are picked. Each option has its own lines; a close above its ENTRY buys it. Target / SL are option points."
          }
        >
          <SegmentedControl
            value={value.mode}
            onChange={(v) => set({ mode: v })}
            data={[
              { label: gold ? "Side based" : "Option based", value: "option" },
              { label: gold ? "Gold based" : "Index based", value: "index" },
            ]}
            disabled={disabled}
            fullWidth
          />
        </Field>

        {!gold && (
          <Field title={index ? "Strike (picked at the entry)" : "Strike (picked at 09:16, fixed all day)"} help={value.strikeMode === "offset" ? (index ? "From the NIFTY candle close that gave the signal." : "From the NIFTY 09:15 close.") : "The strike whose premium matches."}>
            <SegmentedControl
              value={value.strikeMode}
              onChange={(v) => set({ strikeMode: v })}
              data={[
                { label: "ATM / ITM / OTM", value: "offset" },
                { label: "By LTP", value: "ltp" },
              ]}
              disabled={disabled}
              fullWidth
            />
            {value.strikeMode === "offset" ? (
              <Select value={value.strike} onChange={(v) => v && set({ strike: v })} data={SDFIB_STRIKE_GROUPS.map((g) => ({ group: g.group, items: g.items }))} allowDeselect={false} disabled={disabled} aria-label="Strike" />
            ) : (
              <Group gap="xs" wrap="nowrap" align="flex-start">
                <Select value={value.ltpMode} onChange={(v) => v && set({ ltpMode: v })} data={SDFIB_LTP_MODES} allowDeselect={false} disabled={disabled} aria-label="LTP rule" w={140} />
                <NumberInput value={value.ltpValue} onChange={(v) => set({ ltpValue: v })} min={1} step={10} decimalScale={2} leftSection="₹" disabled={disabled} aria-label="LTP" error={!(Number(value.ltpValue) > 0) ? "Enter a price" : null} />
              </Group>
            )}
          </Field>
        )}

        <Toggle title="Trade profit (target)" help={value.tradeTarget.enabled ? `Exits when the ${index ? chart : gold ? "price" : "option"} is ${value.tradeTarget.value} points beyond the ENTRY line (tick).` : "Off: no target."} value={value.tradeTarget} onChange={(v) => set({ tradeTarget: v })} disabled={disabled} unit="pts" step={5} />
        <Toggle title="Trade SL" help={value.tradeSl.enabled ? `${value.tradeSl.value} points on the other side of the ENTRY line.` : "Off: no stop loss."} value={value.tradeSl} onChange={(v) => set({ tradeSl: v })} disabled={disabled} unit="pts" step={5} />

        <Field title="SL type" help={value.slType === "close" ? "A candle (exit timeframe) closing beyond the SL line exits at the next minute's open." : "The first tick at the SL line exits."}>
          <SegmentedControl
            value={value.slType}
            onChange={(v) => set({ slType: v })}
            data={[
              { label: "Close based", value: "close" },
              { label: "Tick based", value: "tick" },
            ]}
            disabled={disabled}
            fullWidth
          />
        </Field>

        <Stack gap={4}>
          <Group justify="space-between" wrap="nowrap">
            <Text size="sm" fw={500}>
              Trailing SL
            </Text>
            <Switch size="sm" checked={value.trailing.enabled} onChange={(e) => set({ trailing: { ...value.trailing, enabled: e.currentTarget.checked } })} disabled={disabled} aria-label="Trailing SL" />
          </Group>
          <Group gap="xs" grow wrap="nowrap" align="flex-start">
            {[
              ["start", "Trailing start"],
              ["points", "Trailing points"],
            ].map(([key, label]) => (
              <NumberInput key={key} label={label} value={value.trailing[key]} onChange={(v) => set({ trailing: { ...value.trailing, [key]: v } })} min={0.5} step={5} decimalScale={2} disabled={disabled || !value.trailing.enabled} error={value.trailing.enabled && !(Number(value.trailing[key]) > 0) ? "Enter points" : null} />
            ))}
          </Group>
          <Text size="xs" c={trailBlocked ? "orange" : "dimmed"}>
            {!value.trailing.enabled
              ? "Off."
              : trailBlocked
                ? "The target is reached before the trailing starts. Switch the target off or raise it."
                : `At +${value.trailing.start} from the entry the SL moves to ${trailLock >= 0 ? "+" : ""}${trailLock}, then up ${value.trailing.points} for every further ${value.trailing.points}. Checked ${value.slType} based.`}
          </Text>
        </Stack>

        <Toggle title="Point based entry" help={value.pointEntry.enabled ? `Buys on the tick ${value.pointEntry.value} points beyond the ENTRY line, without waiting for a candle close.` : "Off: entry on candle close."} value={value.pointEntry} onChange={(v) => set({ pointEntry: v })} disabled={disabled} unit="pts" />
        <Toggle title="Point based exit" help={value.pointExit.enabled ? `Exits on the tick ${value.pointExit.value} points back across the ENTRY line (the SL also stays active).` : "Off."} value={value.pointExit} onChange={(v) => set({ pointExit: v })} disabled={disabled} unit="pts" />

        <Field title="Retest entry" help={value.pointEntry.enabled ? "Not available with point based entry." : value.retest ? "After a candle closes beyond the ENTRY line, buys when price comes back to the line." : "Off: buys right after the candle close."}>
          <Switch checked={value.retest && !value.pointEntry.enabled} onChange={(e) => set({ retest: e.currentTarget.checked })} disabled={disabled || value.pointEntry.enabled} label="Retest needed" />
        </Field>

        <Stack gap={4}>
          <Group justify="space-between" wrap="nowrap">
            <Text size="sm" fw={500}>
              Supertrend confirmation
            </Text>
            <Switch size="sm" checked={value.supertrend.enabled} onChange={(e) => set({ supertrend: { ...value.supertrend, enabled: e.currentTarget.checked } })} disabled={disabled} aria-label="Supertrend confirmation" />
          </Group>
          <Group gap="xs" grow wrap="nowrap" align="flex-start">
            <NumberInput label="Period" value={value.supertrend.period} onChange={(v) => set({ supertrend: { ...value.supertrend, period: v } })} min={1} max={100} step={1} allowDecimal={false} disabled={disabled || !value.supertrend.enabled} />
            <NumberInput label="Scale (factor)" value={value.supertrend.factor} onChange={(v) => set({ supertrend: { ...value.supertrend, factor: v } })} min={0.1} max={20} step={0.5} decimalScale={2} disabled={disabled || !value.supertrend.enabled} />
          </Group>
          <Text size="xs" c="dimmed">
            {value.supertrend.enabled ? `Entry only when the Supertrend (${value.supertrend.period}, ${value.supertrend.factor}) of the ${index ? chart : "option"} chart is ${index ? "up for a CE, down for a PE" : "up"}.` : "Off."}
          </Text>
        </Stack>

        <Stack gap={4}>
          <Group justify="space-between" wrap="nowrap">
            <Text size="sm" fw={500}>
              EMA confirmation
            </Text>
            <Switch size="sm" checked={value.ema.enabled} onChange={(e) => set({ ema: { ...value.ema, enabled: e.currentTarget.checked } })} disabled={disabled} aria-label="EMA confirmation" />
          </Group>
          <SegmentedControl
            value={value.ema.mode}
            onChange={(v) => set({ ema: { ...value.ema, mode: v } })}
            data={[
              { label: "Single EMA", value: "single" },
              { label: "Multiple EMA", value: "multiple" },
            ]}
            disabled={disabled || !value.ema.enabled}
            fullWidth
          />
          {value.ema.mode === "single" ? (
            <NumberInput label="EMA period" value={value.ema.period} onChange={(v) => set({ ema: { ...value.ema, period: v } })} min={1} max={400} step={1} allowDecimal={false} disabled={disabled || !value.ema.enabled} />
          ) : (
            <Group gap="xs" grow wrap="nowrap" align="flex-start">
              <NumberInput label="Fast EMA" value={value.ema.fast} onChange={(v) => set({ ema: { ...value.ema, fast: v } })} min={1} max={400} step={1} allowDecimal={false} disabled={disabled || !value.ema.enabled} />
              <NumberInput label="Slow EMA" value={value.ema.slow} onChange={(v) => set({ ema: { ...value.ema, slow: v } })} min={2} max={400} step={1} allowDecimal={false} disabled={disabled || !value.ema.enabled} error={value.ema.enabled && Number(value.ema.fast) >= Number(value.ema.slow) ? "Fast must be smaller" : null} />
            </Group>
          )}
          {value.ema.mode === "multiple" && (
            <Switch checked={!!value.ema.crossExit} onChange={(e) => set({ ema: { ...value.ema, crossExit: e.currentTarget.checked } })} disabled={disabled || !value.ema.enabled} label="Exit on the opposite crossover" />
          )}
          <Text size="xs" c="dimmed">
            {!value.ema.enabled
              ? "Off."
              : value.ema.mode === "single"
                ? `Entry only when the candle closes ${index ? "above the EMA for a CE, below it for a PE" : "above the EMA"}.`
                : `Entry only when the fast EMA is ${index ? "above the slow EMA for a CE, below it for a PE" : "above the slow EMA"}.${value.ema.crossExit ? " The position is closed when the EMAs cross the other way (on a closed candle)." : ""} The EMAs are already warmed up from the first candle${index ? " (previous days of the index)" : " (previous days of the same strike and expiry)"}.`}
          </Text>
        </Stack>

        <Field title="Second entry above the day open" help={value.secondEntryAboveOpen ? `A leg's later entries also need the candle to close ${index ? "above the day open for a CE, below it for a PE" : "above the option's day open"}.` : "Off."}>
          <Switch checked={value.secondEntryAboveOpen} onChange={(e) => set({ secondEntryAboveOpen: e.currentTarget.checked })} disabled={disabled} label="Needed for the 2nd and later entries" />
        </Field>

        <Toggle title="Trades per side" help={value.tradesPerSide.enabled ? `At most ${value.tradesPerSide.value} entries on ${gold ? "BUY and on SELL" : "CE and on PE"} each, per day.` : "Off: no limit per side."} value={value.tradesPerSide} onChange={(v) => set({ tradesPerSide: v })} disabled={disabled} unit="max" whole max={100} />
        <Toggle title="Max trades per day" help={value.maxTrades.enabled ? `New entries in a day, ${gold ? "BUY and SELL" : "CE and PE"} together.` : "Off: no limit."} value={value.maxTrades} onChange={(v) => set({ maxTrades: v })} disabled={disabled} unit="max" whole max={100} />

        <Field title="Day limits are in" help={points ? (gold ? "Price points added over BUY and SELL trades." : "Price points added over CE and PE.") : gold ? "Dollars over BUY and SELL trades (your lots)." : "Rupees over CE and PE (1 lot each)."}>
          <SegmentedControl
            value={value.limitUnit}
            onChange={(v) => {
              // an untouched default follows the unit; a value you typed is kept
              const to = { points: { dayTarget: 20, daySl: 20 }, rupees: { dayTarget: 3000, daySl: 2000 } };
              const next = { ...value, limitUnit: v };
              for (const k of ["dayTarget", "daySl"]) if (Number(value[k].value) === to[value.limitUnit][k]) next[k] = { ...value[k], value: to[v][k] };
              onChange(next);
            }}
            data={[
              { label: "Points", value: "points" },
              { label: gold ? "Dollars" : "Rupees", value: "rupees" },
            ]}
            disabled={disabled}
            fullWidth
          />
        </Field>
        {DAY_LIMIT_FIELDS.map(([key, label, hint]) => (
          <Toggle key={key} title={label.replace("MTM target", "profit")} help={value[key].enabled ? hint : "Off."} value={value[key]} onChange={(v) => set({ [key]: v })} disabled={disabled} unit={points ? "pts" : gold ? "$" : "₹"} step={points ? 5 : 500} />
        ))}
      </SimpleGrid>
    </Paper>
  );
};
