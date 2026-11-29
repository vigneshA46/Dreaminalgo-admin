import React from "react";
import { Alert, Badge, Box, Group, List, Paper, SimpleGrid, Stack, Table, Tabs, Text } from "@mantine/core";
import dayjs from "dayjs";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { inr, pnlColor } from "./backtestUtils";

/**
 * Analysis of a finished range run (result.analytics, built by the backend from the run's own days and trades):
 * scorecard, equity and drawdown, where it wins and loses, reliability and data flags.
 * Same file in the admin panel and the user app.
 */

const GREEN = "var(--mantine-color-teal-6)";
const RED = "var(--mantine-color-red-6)";
const BLUE = "var(--mantine-color-blue-6)";

const d = (iso) => (iso ? dayjs(iso).format("DD MMM YY") : "-");
const num = (v, digits = 2) => (v === null || v === undefined ? "-" : Number(v).toLocaleString("en-IN", { maximumFractionDigits: digits }));
const compact = (v) => {
  const a = Math.abs(v);
  const s = a >= 100000 ? `${(a / 100000).toFixed(1)}L` : a >= 1000 ? `${(a / 1000).toFixed(0)}k` : `${a}`;
  return `${v < 0 ? "-" : ""}${s}`;
};

const Tile = ({ label, value, sub, color }) => (
  <Box>
    <Text size="xs" c="dimmed">
      {label}
    </Text>
    <Text fw={700} size="lg" c={color}>
      {value}
    </Text>
    {sub && (
      <Text size="xs" c="dimmed">
        {sub}
      </Text>
    )}
  </Box>
);

const Section = ({ title, note, children }) => (
  <Paper withBorder radius="md" p="md">
    <Text fw={600}>{title}</Text>
    {note && (
      <Text size="xs" c="dimmed" mb="sm">
        {note}
      </Text>
    )}
    {!note && <Box mb="sm" />}
    {children}
  </Paper>
);

const Pnl = ({ v, signed }) => (
  <Text span fw={600} c={pnlColor(v)} size="sm">
    {signed && v > 0 ? "+" : ""}
    {inr(v)}
  </Text>
);

const Th = ({ children, right }) => <Table.Th ta={right ? "right" : undefined}>{children}</Table.Th>;

/** a group table: trades-based rows ({key, trades, pnl, winRatePct, avg}) or day-based rows ({key, days, pnl, avgPerDay, greenPct}) */
const CutTable = ({ rows, label = "Group", minWidth = 420 }) => {
  if (!rows?.length) return <Text size="sm" c="dimmed">No data for this cut.</Text>;
  const byDay = "days" in rows[0];
  return (
    <Table.ScrollContainer minWidth={minWidth}>
      <Table verticalSpacing={4} fz="sm" striped>
        <Table.Thead>
          <Table.Tr>
            <Th>{label}</Th>
            <Th right>{byDay ? "Days" : "Trades"}</Th>
            <Th right>Net P&L</Th>
            <Th right>{byDay ? "Avg / day" : "Avg / trade"}</Th>
            <Th right>{byDay ? "Green days" : "Win rate"}</Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((r) => (
            <Table.Tr key={r.key}>
              <Table.Td fw={600}>{r.key}</Table.Td>
              <Table.Td ta="right">{byDay ? r.days : r.trades}</Table.Td>
              <Table.Td ta="right">
                <Pnl v={r.pnl} />
              </Table.Td>
              <Table.Td ta="right">
                <Text span size="sm" c={pnlColor(byDay ? r.avgPerDay : r.avg)}>
                  {inr(byDay ? r.avgPerDay : r.avg)}
                </Text>
              </Table.Td>
              <Table.Td ta="right">{byDay ? r.greenPct : r.winRatePct}%</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
};

const heatBg = (v, max) => {
  if (!v || !max) return undefined;
  const a = Math.min(Math.abs(v) / max, 1) * 0.55;
  return v > 0 ? `rgba(18, 184, 134, ${a})` : `rgba(250, 82, 82, ${a})`;
};

const ChartBox = ({ children, height = 240 }) => (
  <Box h={height} style={{ minWidth: 0 }}>
    <ResponsiveContainer width="100%" height="100%">
      {children}
    </ResponsiveContainer>
  </Box>
);

const moneyTip = (v) => [inr(v), ""];

// ---------- scorecard ----------

const Scorecard = ({ a }) => {
  const s = a.scorecard;
  const ep = s.maxDrawdownEpisode;
  const tiles = [
    { label: "Net P&L", value: inr(s.netPnl), color: pnlColor(s.netPnl), sub: `${inr(s.avgPerDay)} / day · ${inr(s.avgPerTrade)} / trade` },
    { label: "Win rate", value: `${s.winRatePct}%`, sub: `${s.trades} trades` },
    { label: "Avg win / avg loss", value: `${inr(s.avgWin)} / ${inr(s.avgLoss)}`, sub: `payoff ratio ${num(s.payoffRatio)}` },
    { label: "Profit factor", value: num(s.profitFactor), sub: `expectancy ${inr(s.expectancy)} / trade` },
    { label: "Max drawdown", value: inr(s.maxDrawdown), color: pnlColor(s.maxDrawdown), sub: ep ? `${d(ep.peakDate)} to ${d(ep.recoveryDate || ep.troughDate)} (${ep.days} days${ep.recovered ? "" : ", not recovered"})` : "none" },
    { label: "Longest drawdown", value: `${s.longestDrawdownDays} days`, sub: "peak to new high" },
    { label: "Calmar", value: num(s.calmar), sub: "net P&L ÷ max drawdown" },
    { label: "Sharpe / Sortino", value: `${num(s.sharpe)} / ${num(s.sortino)}`, sub: "daily P&L, 0% risk-free" },
    { label: "Red days", value: `${s.redDaysPct}%`, sub: `longest run ${s.longestLosingStreakDays} day(s)` },
    { label: "Best day", value: inr(s.bestDay.pnl), color: pnlColor(s.bestDay.pnl), sub: d(s.bestDay.date) },
    { label: "Worst day", value: inr(s.worstDay.pnl), color: pnlColor(s.worstDay.pnl), sub: d(s.worstDay.date) },
    { label: "Largest loss trade", value: s.largestLossTrade ? inr(s.largestLossTrade.pnl) : "-", color: "red", sub: s.largestLossTrade ? d(s.largestLossTrade.date) : "" },
    { label: "Top 10 days", value: inr(s.top10Days.sum), sub: s.top10Days.shareOfNetPct === null ? "net P&L is not positive" : `${s.top10Days.shareOfNetPct}% of net P&L` },
    { label: "Top 20 days", value: inr(s.top20Days.sum), sub: s.top20Days.shareOfNetPct === null ? "net P&L is not positive" : `${s.top20Days.shareOfNetPct}% of net P&L` },
    { label: "Worst week", value: inr(s.worstWeek.pnl), color: pnlColor(s.worstWeek.pnl), sub: `week of ${d(s.worstWeek.key)}` },
    { label: "Worst month", value: inr(s.worstMonth.pnl), color: pnlColor(s.worstMonth.pnl), sub: dayjs(`${s.worstMonth.key}-01`).format("MMM YYYY") },
    { label: "Day loss limit hit", value: `${s.dayLimitLoss.days} day(s)`, color: s.dayLimitLoss.days ? "red" : undefined, sub: s.dayLimitLoss.days ? `net ${inr(s.dayLimitLoss.pnl)} on those days` : "never triggered" },
    { label: "Day profit target hit", value: `${s.dayLimitProfit.days} day(s)`, color: s.dayLimitProfit.days ? "teal" : undefined, sub: s.dayLimitProfit.days ? `net ${inr(s.dayLimitProfit.pnl)} on those days` : "never triggered" },
    ...(s.maxLot ? [{ label: "Largest lot size used", value: `${s.maxLot} lots` }] : []),
  ];
  const run = s.losingTradeRuns;
  return (
    <Stack gap="lg">
      <Paper withBorder radius="md" p="md">
        <SimpleGrid cols={{ base: 2, sm: 3, lg: 4 }} spacing="md" verticalSpacing="md">
          {tiles.map((t) => (
            <Tile key={t.label} {...t} />
          ))}
        </SimpleGrid>
      </Paper>
      <Section title="Losing trades in a row" note={`Longest run: ${s.longestLosingTradeStreak.trades} trades, ${inr(s.longestLosingTradeStreak.pnl)}.`}>
        <Table verticalSpacing={4} fz="sm" striped maw={420}>
          <Table.Thead>
            <Table.Tr>
              <Th>Run length</Th>
              <Th right>How often</Th>
              <Th right>Total P&L of those runs</Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {[
              ["3 or more", run.atLeast3],
              ["5 or more", run.atLeast5],
              ["7 or more", run.atLeast7],
            ].map(([k, v]) => (
              <Table.Tr key={k}>
                <Table.Td fw={600}>{k}</Table.Td>
                <Table.Td ta="right">{v.runs}</Table.Td>
                <Table.Td ta="right">
                  <Pnl v={v.pnl} />
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Section>
      <Section title="Inputs used" note="The settings this run was made with, so the report can be reproduced.">
        <Group gap={6}>
          {a.dataFlags.dataSource && (
            <Badge variant="light" color="gray" tt="none">
              {String(a.dataFlags.dataSource).startsWith("Cloudflare") ? "Cloudflare stored data" : "Dhan data"}
            </Badge>
          )}
          <Badge variant="light" color="gray" tt="none">
            {d(a.period.from)} to {d(a.period.to)} · {a.period.days} trading days
          </Badge>
          {Object.entries(a.inputs?.params || {})
            .filter(([k, v]) => v !== null && v !== false && typeof v !== "object" && !["fromDate", "toDate", "lotSize"].includes(k))
            .map(([k, v]) => (
              <Badge key={k} variant="light" color="gray" tt="none" style={{ maxWidth: "100%" }}>
                {k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}: {String(v).length > 70 ? `${String(v).slice(0, 70)}…` : String(v)}
              </Badge>
            ))}
        </Group>
      </Section>
    </Stack>
  );
};

// ---------- equity and drawdown ----------

const EquityTab = ({ a }) => {
  const e = a.equity;
  const maxMonth = Math.max(1, ...e.monthly.rows.flatMap((r) => r.months.filter((x) => x !== null).map(Math.abs)));
  const ticks = { tickFormatter: (x) => dayjs(x).format("MMM YY"), minTickGap: 48, fontSize: 11 };
  return (
    <Stack gap="lg">
      <Section title="Equity curve" note="Cumulative P&L at the end of each trading day.">
        <ChartBox>
          <AreaChart data={e.series} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="date" {...ticks} />
            <YAxis tickFormatter={compact} fontSize={11} width={52} />
            <Tooltip formatter={moneyTip} labelFormatter={(x) => dayjs(x).format("DD MMM YYYY")} />
            <ReferenceLine y={0} stroke="gray" opacity={0.5} />
            <Area isAnimationActive={false} type="monotone" dataKey="cum" name="Cumulative P&L" stroke={BLUE} fill={BLUE} fillOpacity={0.15} dot={false} strokeWidth={2} />
          </AreaChart>
        </ChartBox>
      </Section>

      <Section title="Drawdown (underwater)" note="How far the equity is below its previous high, every day.">
        <ChartBox height={200}>
          <AreaChart data={e.series} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="date" {...ticks} />
            <YAxis tickFormatter={compact} fontSize={11} width={52} />
            <Tooltip formatter={moneyTip} labelFormatter={(x) => dayjs(x).format("DD MMM YYYY")} />
            <Area isAnimationActive={false} type="monotone" dataKey="dd" name="Drawdown" stroke={RED} fill={RED} fillOpacity={0.25} dot={false} strokeWidth={1.5} />
          </AreaChart>
        </ChartBox>
      </Section>

      <Section title="Five deepest drawdowns">
        <Table.ScrollContainer minWidth={520}>
          <Table verticalSpacing={4} fz="sm" striped>
            <Table.Thead>
              <Table.Tr>
                <Th>Peak</Th>
                <Th>Trough</Th>
                <Th>Recovered</Th>
                <Th right>Depth</Th>
                <Th right>Days</Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {e.drawdowns.map((x, i) => (
                <Table.Tr key={i}>
                  <Table.Td>{x.peakDate ? d(x.peakDate) : "start"}</Table.Td>
                  <Table.Td>{d(x.troughDate)}</Table.Td>
                  <Table.Td>{x.recovered ? d(x.recoveryDate) : <Badge color="red" variant="light">not yet</Badge>}</Table.Td>
                  <Table.Td ta="right">
                    <Pnl v={x.depth} />
                  </Table.Td>
                  <Table.Td ta="right">{x.days}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Section>

      {e.rolling.window ? (
        <Section title={`Rolling ${e.rolling.window}-day profit factor`} note="Profit factor of the last 60 trading days at each date; the dashed line is 1 (break-even). A downward drift would mean the edge is fading.">
          <ChartBox height={220}>
            <LineChart data={e.rolling.points} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="date" {...ticks} />
              <YAxis fontSize={11} width={40} domain={["auto", "auto"]} />
              <Tooltip labelFormatter={(x) => dayjs(x).format("DD MMM YYYY")} />
              <ReferenceLine y={1} stroke="gray" strokeDasharray="4 4" />
              <Line isAnimationActive={false} type="monotone" dataKey="pf" name="Profit factor" stroke={BLUE} dot={false} strokeWidth={2} connectNulls />
            </LineChart>
          </ChartBox>
        </Section>
      ) : (
        <Text size="xs" c="dimmed">
          The rolling profit factor needs at least 80 trading days.
        </Text>
      )}

      <Section title="Monthly P&L" note="Net P&L per calendar month; greener is better, redder is worse.">
        <Table.ScrollContainer minWidth={760}>
          <Table verticalSpacing={4} fz="xs" withColumnBorders>
            <Table.Thead>
              <Table.Tr>
                <Th>Year</Th>
                {e.monthly.monthNames.map((m) => (
                  <Th key={m} right>
                    {m}
                  </Th>
                ))}
                <Th right>Total</Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {e.monthly.rows.map((r) => (
                <Table.Tr key={r.year}>
                  <Table.Td fw={700}>{r.year}</Table.Td>
                  {r.months.map((v, i) => (
                    <Table.Td key={i} ta="right" style={{ background: heatBg(v, maxMonth) }}>
                      {v === null ? "" : compact(v)}
                    </Table.Td>
                  ))}
                  <Table.Td ta="right" fw={700} c={pnlColor(r.total)}>
                    {compact(r.total)}
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Section>

      <Section title="Daily P&L distribution" note="How many trading days ended in each P&L range; shows the tails.">
        <ChartBox height={220}>
          <BarChart data={e.histogram.map((b) => ({ ...b, label: compact(b.from), mid: b.from + (b.to - b.from) / 2 }))} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="label" fontSize={11} interval="preserveStartEnd" minTickGap={24} />
            <YAxis allowDecimals={false} fontSize={11} width={32} />
            <Tooltip formatter={(v) => [v, "Days"]} labelFormatter={(l, p) => (p?.[0] ? `${inr(p[0].payload.from)} to ${inr(p[0].payload.to)}` : l)} />
            <Bar isAnimationActive={false} dataKey="count" name="Days" fill={BLUE} />
          </BarChart>
        </ChartBox>
      </Section>
    </Stack>
  );
};

// ---------- where it wins and loses ----------

const DayList = ({ title, list, color }) => (
  <Box style={{ minWidth: 0 }}>
    <Text fw={600} c={color} mb={4}>
      {title}
    </Text>
    <Table verticalSpacing={2} fz="xs" striped>
      <Table.Tbody>
        {list.days.map((x) => (
          <Table.Tr key={x.date}>
            <Table.Td>{d(x.date)}</Table.Td>
            <Table.Td>{x.day}</Table.Td>
            <Table.Td ta="right">
              <Pnl v={x.pnl} />
            </Table.Td>
            <Table.Td ta="right">{x.trades} tr</Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  </Box>
);

const traitLine = (t) => {
  const wd = Object.entries(t.weekdays).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(", ");
  const ex = Object.entries(t.exits).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} ${v}`).join(", ");
  return `Weekdays: ${wd || "-"} · expiry days ${t.expiryPct}% · ${t.avgTrades} trades a day · CE ${inr(t.cePnl)} / PE ${inr(t.pePnl)} · main exits: ${ex || "-"}`;
};

const WinsLossesTab = ({ a }) => {
  const c = a.cuts;
  const maxCell = Math.max(1, ...c.timeByWeekday.rows.flatMap((r) => r.cells.map((x) => Math.abs(x.pnl))));
  return (
    <Stack gap="lg">
      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
        <Section title="Weekday">
          <CutTable rows={c.byWeekday} label="Weekday" />
        </Section>
        <Section title="Expiry day or normal day">
          <CutTable rows={c.expiry} label="Day type" />
        </Section>
        <Section title="Calendar month">
          <CutTable rows={c.byMonthOfYear} label="Month" />
        </Section>
        <Section title="Exit type">
          <CutTable rows={c.byExitType} label="Exit" />
        </Section>
        <Section title="CE or PE">
          <CutTable rows={c.bySide} label="Side" />
        </Section>
        <Section title="Premium at entry (Rs.)">
          <CutTable rows={c.byPremium} label="Price" />
        </Section>
        {c.byLotStep.length > 0 && (
          <Section title="Lot size (lot ladder step)" note="Shows whether the larger sizes add or subtract value.">
            <CutTable rows={c.byLotStep} label="Size" />
          </Section>
        )}
        <Section title="Trade number within the day">
          <CutTable rows={c.byTradeNumber} label="Trade" />
        </Section>
        <Section title="After the previous trade">
          <CutTable rows={c.afterPrevious} label="Situation" />
        </Section>
      </SimpleGrid>

      <Section title="Entry time" note="Trades grouped by the 30-minute window they were entered in.">
        <CutTable rows={c.byEntryTime} label="Entry time" />
      </Section>

      <Section title="Entry time by weekday" note="Net P&L (and trade count) of every 30-minute window on every weekday.">
        <Table.ScrollContainer minWidth={560}>
          <Table verticalSpacing={4} fz="xs" withColumnBorders>
            <Table.Thead>
              <Table.Tr>
                <Th>Time</Th>
                {c.timeByWeekday.weekdays.map((w) => (
                  <Th key={w} right>
                    {w}
                  </Th>
                ))}
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {c.timeByWeekday.rows.map((r) => (
                <Table.Tr key={r.bucket}>
                  <Table.Td fw={600}>{r.bucket}</Table.Td>
                  {r.cells.map((x, i) => (
                    <Table.Td key={i} ta="right" style={{ background: heatBg(x.pnl, maxCell) }}>
                      {x.trades ? (
                        <>
                          {compact(x.pnl)}
                          <Text span size="xs" c="dimmed">
                            {" "}
                            ({x.trades})
                          </Text>
                        </>
                      ) : (
                        ""
                      )}
                    </Table.Td>
                  ))}
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Section>

      <Section title={`Best ${c.bestDays.days.length} and worst ${c.worstDays.days.length} days`} note="What the best and the worst days have in common, compared with all days.">
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg" mb="md">
          <DayList title="Best days" list={c.bestDays} color="teal" />
          <DayList title="Worst days" list={c.worstDays} color="red" />
        </SimpleGrid>
        <List size="sm" spacing={4}>
          <List.Item>
            <b>Best days</b> — {traitLine(c.bestDays.traits)}
          </List.Item>
          <List.Item>
            <b>Worst days</b> — {traitLine(c.worstDays.traits)}
          </List.Item>
          <List.Item>
            <b>All days</b> — {traitLine(c.allDays)}
          </List.Item>
        </List>
      </Section>
    </Stack>
  );
};

// ---------- reliability and data flags ----------

const SliceTable = ({ rows, label }) =>
  rows?.length ? (
    <Table.ScrollContainer minWidth={560}>
      <Table verticalSpacing={4} fz="sm" striped>
        <Table.Thead>
          <Table.Tr>
            <Th>{label}</Th>
            <Th right>Days</Th>
            <Th right>Trades</Th>
            <Th right>Net P&L</Th>
            <Th right>Win rate</Th>
            <Th right>Profit factor</Th>
            <Th right>Max drawdown</Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((r) => (
            <Table.Tr key={r.key}>
              <Table.Td fw={600}>{r.key}</Table.Td>
              <Table.Td ta="right">{r.days}</Table.Td>
              <Table.Td ta="right">{r.trades}</Table.Td>
              <Table.Td ta="right">
                <Pnl v={r.net} />
              </Table.Td>
              <Table.Td ta="right">{r.winRatePct}%</Table.Td>
              <Table.Td ta="right">{num(r.profitFactor)}</Table.Td>
              <Table.Td ta="right">
                <Pnl v={r.maxDrawdown} />
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  ) : (
    <Text size="sm" c="dimmed">
      Not enough days for this split.
    </Text>
  );

const ReliabilityTab = ({ a }) => {
  const r = a.reliability;
  const f = a.dataFlags;
  const b = r.bootstrap;
  const verdictColor = { improving: "teal", flat: "gray", decaying: "red" };
  return (
    <Stack gap="lg">
      <Section title="Result by year">
        <SliceTable rows={r.perYear} label="Year" />
      </Section>
      <Section title="Result by quarter">
        <SliceTable rows={r.perQuarter} label="Quarter" />
      </Section>
      {r.halves.length > 0 && (
        <Section title="First half against second half" note="The trading days of the period split in the middle: does the edge hold in both?">
          <SliceTable rows={r.halves.map((h) => ({ ...h, key: `${h.key} (${d(h.from)} to ${d(h.to)})` }))} label="Part" />
        </Section>
      )}

      <Section title="How much does the result depend on a few days?">
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
          {r.withoutTopDays.map((x) => (
            <Tile key={x.removed} label={`Without the best ${x.removed} days`} value={inr(x.net)} color={pnlColor(x.net)} sub={`profit factor ${num(x.profitFactor)}`} />
          ))}
          <Tile label="Best month" value={inr(r.bestMonth.pnl)} color={pnlColor(r.bestMonth.pnl)} sub={`${dayjs(`${r.bestMonth.month}-01`).format("MMM YYYY")}${r.bestMonth.shareOfNetPct === null ? "" : ` · ${r.bestMonth.shareOfNetPct}% of net P&L`}`} />
        </SimpleGrid>
      </Section>

      <Section title="Bootstrap confidence" note={`The ${a.period.days} trading days are resampled ${b.runs} times (with replacement) to see how much luck is in the result.`}>
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
          <Tile label="Net P&L, 95% range" value={`${inr(b.netCi95[0])} to ${inr(b.netCi95[1])}`} />
          <Tile label="Profit factor, 95% range" value={b.profitFactorCi95 ? `${num(b.profitFactorCi95[0])} to ${num(b.profitFactorCi95[1])}` : "-"} />
          <Tile label="Resamples that ended in profit" value={`${b.probabilityProfitPct}%`} color={b.probabilityProfitPct >= 90 ? "teal" : b.probabilityProfitPct >= 70 ? undefined : "red"} />
        </SimpleGrid>
      </Section>

      <Section title="Edge decay" note="Slope of the rolling 60-day profit factor over the period.">
        {r.edgeDecay ? (
          <Group gap="sm">
            <Badge color={verdictColor[r.edgeDecay.verdict]} variant="light" size="lg">
              {r.edgeDecay.verdict}
            </Badge>
            <Text size="sm">
              Profit factor went from {num(r.edgeDecay.first)} to {num(r.edgeDecay.last)} (trend {r.edgeDecay.slopePer60Days > 0 ? "+" : ""}
              {r.edgeDecay.slopePer60Days} per 60 days).
            </Text>
          </Group>
        ) : (
          <Text size="sm" c="dimmed">
            Needs at least 80 trading days.
          </Text>
        )}
      </Section>

      <Section title="Data quality">
        <SimpleGrid cols={{ base: 2, sm: 5 }} spacing="md" mb="sm">
          <Tile label="Weekdays in range" value={f.weekdays} />
          <Tile label="Traded days" value={f.okDays} />
          <Tile label="Holidays / no data" value={f.holidays} />
          <Tile label="Skipped" value={f.skippedDays} color={f.skippedDays ? "orange" : undefined} />
          <Tile label="Errored" value={f.errorDays} color={f.errorDays ? "red" : undefined} />
        </SimpleGrid>
        {f.problems.length > 0 && (
          <Alert color="orange" variant="light" mb="sm" title="Days that were not traded because of a problem">
            <List size="sm" spacing={2}>
              {f.problems.map((p) => (
                <List.Item key={p.date}>
                  {d(p.date)} · {p.status}
                  {p.message ? ` · ${p.message}` : ""}
                </List.Item>
              ))}
            </List>
          </Alert>
        )}
        <List size="sm" spacing={4}>
          {f.notes.map((n, i) => (
            <List.Item key={i}>{n}</List.Item>
          ))}
        </List>
      </Section>
    </Stack>
  );
};

// ---------- market regime ----------

const RegimeTab = ({ a }) => {
  const g = a.regime;
  return (
    <Stack gap="lg">
      <Alert color="blue" variant="light">
        {g.note} {g.days} trading days.
      </Alert>
      {g.metrics.map((m) => (
        <Section key={m.key} title={m.title} note={`Days sorted into five equal groups by ${m.unit}.`}>
          <Text size="sm" fw={500} mb="xs">
            {m.statement}
          </Text>
          <Table.ScrollContainer minWidth={520}>
            <Table verticalSpacing={4} fz="sm" striped>
              <Table.Thead>
                <Table.Tr>
                  <Th>Group</Th>
                  <Th>Range</Th>
                  <Th right>Days</Th>
                  <Th right>Net P&L</Th>
                  <Th right>Avg / day</Th>
                  <Th right>Green days</Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {m.quintiles.map((q) => (
                  <Table.Tr key={q.key}>
                    <Table.Td fw={600}>{q.key}</Table.Td>
                    <Table.Td>
                      {q.from} to {q.to}
                    </Table.Td>
                    <Table.Td ta="right">{q.days}</Table.Td>
                    <Table.Td ta="right">
                      <Pnl v={q.pnl} />
                    </Table.Td>
                    <Table.Td ta="right">
                      <Text span size="sm" c={pnlColor(q.avgPerDay)}>
                        {inr(q.avgPerDay)}
                      </Text>
                    </Table.Td>
                    <Table.Td ta="right">{q.greenPct}%</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        </Section>
      ))}
      {g.opening.length > 0 && (
        <Section title="Type of opening" note="Gap against the previous day's close.">
          <CutTable rows={g.opening} label="Open" />
        </Section>
      )}
    </Stack>
  );
};

// ---------- trade anatomy ----------

const AnatomyTab = ({ a }) => {
  const n = a.anatomy;
  const maeTiles = [
    { label: "Winners: average worst point", value: inr(n.mae.winnersAvg), color: "red", sub: "how far a winner went against you first" },
    { label: "Losers: average worst point", value: inr(n.mae.losersAvg), color: "red" },
    { label: "Winners that went halfway to an average loss", value: `${n.mae.winnersHalfWayToAvgLossPct}%`, sub: `average loss is ${inr(n.mae.avgLoss)}` },
    { label: "Winners that went 80% of the way", value: `${n.mae.winnersNearAvgLossPct}%`, sub: "close calls before they turned" },
    { label: "Winners never under water", value: `${n.mae.winnersNeverUnderwaterPct}%` },
  ];
  const mfe = n.mfe;
  const mfeTiles = [
    { label: "Average best point (all trades)", value: inr(mfe.avgAll), color: "teal" },
    { label: "Winners: average best point", value: inr(mfe.winnersAvg), color: "teal" },
    { label: "Winners: share of their peak kept", value: mfe.captureRatioPct === null ? "-" : `${mfe.captureRatioPct}%`, sub: `average per trade ${mfe.winnersCapturePct ?? "-"}%` },
    { label: "Winners: given back from the peak", value: inr(mfe.winnersGivenBack), color: "red", sub: "average, before the exit" },
    { label: "Losers that were once in profit", value: `${mfe.losersOnceInProfitPct}%`, sub: mfe.losersOnceInProfitAvgPeak === null ? "" : `average peak ${inr(mfe.losersOnceInProfitAvgPeak)}` },
    { label: "Minutes to the peak", value: `${mfe.minutesToPeakWinners ?? "-"} / ${mfe.minutesToPeakLosers ?? "-"}`, sub: "winners / losers" },
  ];
  return (
    <Stack gap="lg">
      <Alert color="blue" variant="light">
        Best and worst points come from the option's 1-minute bars between entry and exit. {n.coverage.trades} of {n.coverage.of} trades have this detail
        {n.scatter.length < n.coverage.trades ? `; the charts show a sample of ${n.scatter.length}.` : "."}
      </Alert>

      <Section title="How close did winners come to the stop?" note="Worst unrealised P&L of each trade against its final P&L.">
        <Paper p="md" radius="md" bg="var(--mantine-color-gray-light)" mb="md">
          <SimpleGrid cols={{ base: 2, sm: 3, lg: 5 }} spacing="md">
            {maeTiles.map((t) => (
              <Tile key={t.label} {...t} />
            ))}
          </SimpleGrid>
        </Paper>
        <ChartBox height={280}>
          <ScatterChart margin={{ left: 0, right: 12, top: 8, bottom: 16 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis type="number" dataKey="mae" name="Worst point" tickFormatter={compact} fontSize={11} label={{ value: "Worst point during the trade (Rs.)", position: "insideBottom", offset: -8, fontSize: 11 }} />
            <YAxis type="number" dataKey="pnl" name="Final P&L" tickFormatter={compact} fontSize={11} width={52} />
            <ReferenceLine y={0} stroke="gray" opacity={0.6} />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} formatter={(v) => inr(v)} />
            <Scatter name="Winners" data={n.scatter.filter((x) => x.pnl > 0)} fill={GREEN} fillOpacity={0.55} isAnimationActive={false} />
            <Scatter name="Losers" data={n.scatter.filter((x) => x.pnl <= 0)} fill={RED} fillOpacity={0.55} isAnimationActive={false} />
          </ScatterChart>
        </ChartBox>
      </Section>

      <Section title="How much of the move did the trades keep?" note="Best unrealised P&L of each trade against its final P&L.">
        <Paper p="md" radius="md" bg="var(--mantine-color-gray-light)" mb="md">
          <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="md">
            {mfeTiles.map((t) => (
              <Tile key={t.label} {...t} />
            ))}
          </SimpleGrid>
        </Paper>
        <ChartBox height={280}>
          <ScatterChart margin={{ left: 0, right: 12, top: 8, bottom: 16 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis type="number" dataKey="mfe" name="Best point" tickFormatter={compact} fontSize={11} label={{ value: "Best point during the trade (Rs.)", position: "insideBottom", offset: -8, fontSize: 11 }} />
            <YAxis type="number" dataKey="pnl" name="Final P&L" tickFormatter={compact} fontSize={11} width={52} />
            <ReferenceLine y={0} stroke="gray" opacity={0.6} />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} formatter={(v) => inr(v)} />
            <Scatter name="Winners" data={n.scatter.filter((x) => x.pnl > 0)} fill={GREEN} fillOpacity={0.55} isAnimationActive={false} />
            <Scatter name="Losers" data={n.scatter.filter((x) => x.pnl <= 0)} fill={RED} fillOpacity={0.55} isAnimationActive={false} />
          </ScatterChart>
        </ChartBox>
      </Section>

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
        <Section title="Holding time" note={`Winners held ${n.holding.avgWinnersMin ?? "-"} min on average, losers ${n.holding.avgLosersMin ?? "-"} min.`}>
          <CutTable rows={n.holding.buckets} label="Held for" />
        </Section>
        <Section title="Quick stops" note={`Stopped trades (${n.stopTrades}) that ended within N minutes of entry.`}>
          <Table.ScrollContainer minWidth={420}>
            <Table verticalSpacing={4} fz="sm" striped>
              <Table.Thead>
                <Table.Tr>
                  <Th>Within</Th>
                  <Th right>Trades</Th>
                  <Th right>% of all trades</Th>
                  <Th right>% of stops</Th>
                  <Th right>Net P&L</Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {n.quickStops.map((q) => (
                  <Table.Tr key={q.within}>
                    <Table.Td fw={600}>{q.within} min</Table.Td>
                    <Table.Td ta="right">{q.trades}</Table.Td>
                    <Table.Td ta="right">{q.shareOfAllPct}%</Table.Td>
                    <Table.Td ta="right">{q.shareOfStopsPct}%</Table.Td>
                    <Table.Td ta="right">
                      <Pnl v={q.pnl} />
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        </Section>
        <Section title="Strike chosen (steps from ATM)" note="In the money (ITM) or out of the money (OTM), from NIFTY at the entry minute.">
          <CutTable rows={n.byMoneyness} label="Strike" />
        </Section>
        {n.byPivotDistance.length > 0 && (
          <Section title="Entry price beyond the pivot level" note="How far above the pivot the option was when the trade was entered.">
            <CutTable rows={n.byPivotDistance} label="Distance" />
          </Section>
        )}
      </SimpleGrid>
    </Stack>
  );
};

// ---------- profit left on the table ----------

const LeftTab = ({ a }) => {
  const l = a.leftOnTable;
  const g = l.daysGivingBack;
  const tiles = [
    { label: "Winners: given back from the peak", value: inr(l.capture.winnersGivenBack), color: "red", sub: "average, before the exit" },
    { label: "Winners: share of their peak kept", value: l.capture.captureRatioPct === null ? "-" : `${l.capture.captureRatioPct}%` },
    { label: "Stopped trades that came back to the entry price", value: `${l.stopped.backToEntryPct}%`, sub: `within 30 minutes (${l.stopped.trades} stops)`, color: l.stopped.backToEntryPct >= 50 ? "orange" : undefined },
    { label: "... and went on to gain an average win", value: `${l.stopped.backAboveTargetPct}%` },
    { label: "Average best price after a stop", value: inr(l.stopped.avgBestAfterStop), sub: "against the stop price, within 30 min" },
  ];
  return (
    <Stack gap="lg">
      <Alert color="blue" variant="light">
        Diagnostics only: they show where to look. Nothing here was re-simulated or turned into a changed setting.
      </Alert>
      <Paper withBorder radius="md" p="md">
        <SimpleGrid cols={{ base: 2, sm: 3, lg: 5 }} spacing="md">
          {tiles.map((t) => (
            <Tile key={t.label} {...t} />
          ))}
        </SimpleGrid>
        <Text size="xs" c="dimmed" mt="sm">
          {l.stopped.note}
        </Text>
      </Paper>

      <Section title="Where did the price go after each exit?" note="Average move of the option against the exit price, 5 / 15 / 30 minutes later (per trade, in rupees). Positive = it kept rising after we got out.">
        <Table.ScrollContainer minWidth={560}>
          <Table verticalSpacing={4} fz="sm" striped>
            <Table.Thead>
              <Table.Tr>
                <Th>Exits</Th>
                <Th right>Trades</Th>
                <Th right>After 5 min</Th>
                <Th right>After 15 min</Th>
                <Th right>After 30 min</Th>
                <Th right>Higher after 15 min</Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {l.postExit.map((r) => (
                <Table.Tr key={r.key}>
                  <Table.Td fw={600}>{r.key}</Table.Td>
                  <Table.Td ta="right">{r.trades}</Table.Td>
                  {[r.d5, r.d15, r.d30].map((v, i) => (
                    <Table.Td key={i} ta="right">
                      {v === null ? "-" : <Pnl v={v} signed />}
                    </Table.Td>
                  ))}
                  <Table.Td ta="right">{r.risingAfter15Pct}%</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Section>

      <Section title="Days that gave profit back" note="Each day's best running P&L against where the day closed.">
        <SimpleGrid cols={{ base: 2, sm: 3, lg: 5 }} spacing="md" mb="md">
          <Tile label="Days in profit at some point" value={g.daysWithProfitAtSomePoint} />
          <Tile label="Average peak" value={inr(g.avgPeak)} color="teal" />
          <Tile label="Average given back" value={inr(g.avgGiveBack)} color="red" />
          <Tile label="Peaked in profit, closed red" value={g.peakedInProfitClosedRed} color={g.peakedInProfitClosedRed ? "orange" : undefined} />
          <Tile label="Gave back half or more of the peak" value={g.gaveBackHalf} sub="peaks of Rs. 2,000 or more" />
        </SimpleGrid>
        <Table.ScrollContainer minWidth={460}>
          <Table verticalSpacing={4} fz="sm" striped>
            <Table.Thead>
              <Table.Tr>
                <Th>Day</Th>
                <Th right>Best running P&L</Th>
                <Th right>Closed at</Th>
                <Th right>Given back</Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {g.top.map((x) => (
                <Table.Tr key={x.date}>
                  <Table.Td>{d(x.date)}</Table.Td>
                  <Table.Td ta="right">
                    <Pnl v={x.peak} />
                  </Table.Td>
                  <Table.Td ta="right">
                    <Pnl v={x.close} />
                  </Table.Td>
                  <Table.Td ta="right">
                    <Pnl v={-x.giveBack} />
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Section>
    </Stack>
  );
};

// ---------- risk: Monte-Carlo, capital, day limits ----------

const MonteCarlo = ({ a }) => {
  const m = a.monteCarlo;
  const series = a.equity.series;
  const data = m.fan.map((f) => ({ ...f, band: [f.p5, f.p95], actual: series[f.day - 1]?.cum ?? null }));
  const dd = m.drawdown;
  const rows = [
    ["Typical (median)", dd.median],
    ["Bad (1 in 10)", dd.p90],
    ["Very bad (1 in 20, 95th percentile)", dd.p95],
    ["Extreme (1 in 100, 99th percentile)", dd.p99],
    ["Worst of all shuffles", dd.worst],
  ];
  return (
    <Section
      title="Monte-Carlo: the same days in a different order"
      note={`The ${m.days} daily results are reshuffled ${m.runs} times. Every path ends at the same ${inr(m.finalNet)}; only the order changes, and with it the drawdown and the losing streaks. Settings are not changed and nothing is re-run.`}
    >
      <Text size="sm" fw={500} mb="sm">
        Your actual maximum drawdown was {inr(m.actualMaxDrawdown)}. {m.shareWithDeeperDrawdownPct}% of the reshuffled orders had a deeper drawdown, so the order of days in this run was{" "}
        {m.shareWithDeeperDrawdownPct >= 60 ? "kinder than usual" : m.shareWithDeeperDrawdownPct <= 40 ? "harsher than usual" : "about typical"}.
      </Text>
      <ChartBox height={260}>
        <ComposedChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
          <XAxis dataKey="day" fontSize={11} label={{ value: "Trading day", position: "insideBottom", offset: -2, fontSize: 11 }} height={32} />
          <YAxis tickFormatter={compact} fontSize={11} width={52} />
          <Tooltip formatter={(v, name) => (Array.isArray(v) ? [`${inr(v[0])} to ${inr(v[1])}`, "90% of paths"] : [inr(v), name])} labelFormatter={(x) => `Day ${x}`} />
          <ReferenceLine y={0} stroke="gray" opacity={0.5} />
          <Area isAnimationActive={false} type="monotone" dataKey="band" name="90% of paths" stroke="none" fill={BLUE} fillOpacity={0.18} />
          <Line isAnimationActive={false} type="monotone" dataKey="p50" name="Median path" stroke={BLUE} dot={false} strokeWidth={1.5} strokeDasharray="4 3" />
          <Line isAnimationActive={false} type="monotone" dataKey="actual" name="Actual run" stroke={GREEN} dot={false} strokeWidth={2} />
        </ComposedChart>
      </ChartBox>
      <Table.ScrollContainer minWidth={460}>
        <Table verticalSpacing={4} fz="sm" striped mt="md" maw={620}>
          <Table.Thead>
            <Table.Tr>
              <Th>How bad could the drawdown be</Th>
              <Th right>Drawdown</Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map(([k, v]) => (
              <Table.Tr key={k}>
                <Table.Td fw={600}>{k}</Table.Td>
                <Table.Td ta="right">
                  <Pnl v={v} />
                </Table.Td>
              </Table.Tr>
            ))}
            <Table.Tr>
              <Table.Td fw={600}>Longest run of losing days (actual {m.losingStreakDays.actual})</Table.Td>
              <Table.Td ta="right">
                {m.losingStreakDays.median} typical · {m.losingStreakDays.p95} (95%) · {m.losingStreakDays.p99} (99%)
              </Table.Td>
            </Table.Tr>
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
    </Section>
  );
};

const CapitalSection = ({ a }) => {
  const c = a.capital;
  return (
    <Section title="Capital the trades needed" note="Premium paid for the buy positions that were open at the same time (options buying needs no margin beyond the premium).">
      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md" mb="md">
        <Tile label="Peak outlay (any day)" value={inr(c.max)} />
        <Tile label="95th percentile day" value={inr(c.p95)} />
        <Tile label="Average day" value={inr(c.avg)} sub={`median ${inr(c.median)}`} />
        <Tile label="Most positions open at once" value={c.maxOpenPositions} />
      </SimpleGrid>
      <Table.ScrollContainer minWidth={320}>
        <Table verticalSpacing={4} fz="sm" striped maw={420}>
          <Table.Thead>
            <Table.Tr>
              <Th>Five heaviest days</Th>
              <Th right>Premium outlay</Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {c.top.map((x) => (
              <Table.Tr key={x.date}>
                <Table.Td>{d(x.date)}</Table.Td>
                <Table.Td ta="right">{inr(x.exposure)}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
    </Section>
  );
};

const DayRiskTab = ({ a }) => {
  const r = a.dayRisk;
  const hist = (h) => h.map((b) => ({ ...b, label: compact(b.from) }));
  const chart = (data, color) => (
    <ChartBox height={220}>
      <BarChart data={hist(data)} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
        <XAxis dataKey="label" fontSize={11} interval="preserveStartEnd" minTickGap={24} />
        <YAxis allowDecimals={false} fontSize={11} width={32} />
        <Tooltip formatter={(v) => [v, "Days"]} labelFormatter={(l, p) => (p?.[0] ? `${inr(p[0].payload.from)} to ${inr(p[0].payload.to)}` : l)} />
        <Bar isAnimationActive={false} dataKey="count" name="Days" fill={color} />
      </BarChart>
    </ChartBox>
  );
  return (
    <Stack gap="lg">
      {a.monteCarlo && <MonteCarlo a={a} />}
      {a.capital && <CapitalSection a={a} />}
      {r && (
        <>
          <Alert color="blue" variant="light">
            {r.note}
          </Alert>
          <Section
            title="Deepest point of each day (trough)"
            note={`Average ${inr(r.trough.avg)}, median ${inr(r.trough.median)}, worst ${inr(r.trough.worst)}.${r.dayLossLimit ? ` The day loss limit is ${inr(r.dayLossLimit)}.` : " No day loss limit was set."}`}
          >
            {chart(r.trough.histogram, RED)}
            {r.trough.bands && (
              <Box mt="md">
                <CutTable rows={r.trough.bands} label="Trough against the limit" />
              </Box>
            )}
          </Section>
          <Section
            title="Highest point of each day (peak)"
            note={`Average ${inr(r.peak.avg)}, median ${inr(r.peak.median)}, best ${inr(r.peak.best)}.${r.dayProfitTarget ? ` The day profit target is ${inr(r.dayProfitTarget)}.` : " No day profit target was set."}`}
          >
            {chart(r.peak.histogram, GREEN)}
            {r.peak.bands && (
              <Box mt="md">
                <CutTable rows={r.peak.bands} label="Peak against the target" />
              </Box>
            )}
          </Section>
        </>
      )}
    </Stack>
  );
};

// ---------- the panel ----------

export const AnalyticsPanels = ({ analytics }) => {
  if (!analytics) return null;
  return (
    <Paper withBorder radius="md" p="md">
      <Text fw={700} size="lg" mb={2}>
        Deep analysis
      </Text>
      <Text size="xs" c="dimmed" mb="md">
        Observations on this run's own results (nothing is re-simulated and no setting is changed). {analytics.period.days} trading days, {d(analytics.period.from)} to {d(analytics.period.to)}.
      </Text>
      <Tabs defaultValue="score" keepMounted={false}>
        <Tabs.List mb="md" style={{ flexWrap: "wrap" }}>
          <Tabs.Tab value="score">Scorecard</Tabs.Tab>
          <Tabs.Tab value="equity">Equity & drawdown</Tabs.Tab>
          <Tabs.Tab value="cuts">Wins & losses</Tabs.Tab>
          {analytics.regime && <Tabs.Tab value="regime">Market regime</Tabs.Tab>}
          {analytics.anatomy && <Tabs.Tab value="anatomy">Trade anatomy</Tabs.Tab>}
          {analytics.leftOnTable && <Tabs.Tab value="left">Profit left on the table</Tabs.Tab>}
          {(analytics.dayRisk || analytics.monteCarlo || analytics.capital) && <Tabs.Tab value="risk">Risk</Tabs.Tab>}
          <Tabs.Tab value="rel">Reliability & data</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="score">
          <Scorecard a={analytics} />
        </Tabs.Panel>
        <Tabs.Panel value="equity">
          <EquityTab a={analytics} />
        </Tabs.Panel>
        <Tabs.Panel value="cuts">
          <WinsLossesTab a={analytics} />
        </Tabs.Panel>
        {analytics.regime && (
          <Tabs.Panel value="regime">
            <RegimeTab a={analytics} />
          </Tabs.Panel>
        )}
        {analytics.anatomy && (
          <Tabs.Panel value="anatomy">
            <AnatomyTab a={analytics} />
          </Tabs.Panel>
        )}
        {analytics.leftOnTable && (
          <Tabs.Panel value="left">
            <LeftTab a={analytics} />
          </Tabs.Panel>
        )}
        {(analytics.dayRisk || analytics.monteCarlo || analytics.capital) && (
          <Tabs.Panel value="risk">
            <DayRiskTab a={analytics} />
          </Tabs.Panel>
        )}
        <Tabs.Panel value="rel">
          <ReliabilityTab a={analytics} />
        </Tabs.Panel>
      </Tabs>
    </Paper>
  );
};
