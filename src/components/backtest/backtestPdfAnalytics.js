/**
 * The "Deep analysis" part of the backtest PDF (result.analytics): tables plus a few charts drawn straight into the
 * page with jsPDF (no screenshots). Called by backtestPdf.js, which hands over jsPDF, autoTable and its text helpers.
 * Same file in the admin panel and the user app.
 */

const NAVY = [30, 41, 59];
const GREY = [100, 116, 139];
const GREEN = [22, 128, 60];
const RED = [200, 40, 40];
const BLUE = [37, 99, 235];
const LIGHT = [226, 232, 240];

export function addAnalyticsPages(doc, autoTable, a, h) {
  const { clean, rs, dateLabel } = h;
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 36;
  const CW = W - 2 * M;
  const nz = (v, d = 2) => (v === null || v === undefined ? "-" : Number(v).toLocaleString("en-IN", { maximumFractionDigits: d }));
  const pct = (v) => (v === null || v === undefined ? "-" : `${v}%`);
  const pnlColor = (txt) => (/^\+Rs\./.test(txt) ? GREEN : /^-Rs\./.test(txt) ? RED : null);
  const rsS = (v) => rs(v, true);

  let y = M;
  const newPage = () => {
    doc.addPage();
    y = M + 6;
  };
  const ensure = (need) => {
    if (y + need > H - 44) newPage();
  };
  const heading = (title, size = 13) => {
    ensure(70);
    doc.setFont("helvetica", "bold").setFontSize(size).setTextColor(...NAVY);
    doc.text(clean(title), M, y + 4);
    y += size === 13 ? 14 : 12;
  };
  const note = (text) => {
    if (!text) return;
    const lines = doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(...GREY).splitTextToSize(clean(text), CW);
    ensure(lines.length * 11 + 6);
    doc.text(lines, M, y + 6);
    y += lines.length * 11 + 6;
  };

  const table = (head, body, opts = {}) => {
    if (!body.length) return;
    ensure(60);
    autoTable(doc, {
      startY: y,
      head: head ? [head] : undefined,
      body,
      theme: opts.theme || "striped",
      styles: { fontSize: opts.font || 8, cellPadding: 2.5, textColor: NAVY, overflow: "linebreak" },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255] },
      columnStyles: opts.columns || {},
      tableWidth: opts.width || "auto",
      margin: { left: opts.left ?? M, right: opts.right ?? M },
      didParseCell: (d) => {
        if (d.section === "body" && !opts.noColor) {
          const c = pnlColor(String(d.cell.raw));
          if (c) d.cell.styles.textColor = c;
        }
        if (opts.cell) opts.cell(d);
      },
    });
    y = doc.lastAutoTable.finalY + 12;
  };

  const kvTable = (pairs, cols = 2) => {
    const rows = [];
    for (let i = 0; i < pairs.length; i += cols) {
      const r = [];
      for (let j = 0; j < cols; j++) r.push(...(pairs[i + j] || ["", ""]));
      rows.push(r);
    }
    const columns = {};
    for (let j = 0; j < cols; j++) columns[j * 2] = { fontStyle: "bold", fillColor: [241, 245, 249], cellWidth: 118 };
    table(null, rows, { theme: "grid", columns, font: 8.5 });
  };

  // ----- small vector charts -----
  const frame = (x, top, w, ht, minV, maxV, fmt, labels) => {
    doc.setDrawColor(...LIGHT).setLineWidth(0.5).rect(x, top, w, ht);
    doc.setFont("helvetica", "normal").setFontSize(7).setTextColor(...GREY);
    for (let i = 0; i <= 4; i++) {
      const v = maxV - ((maxV - minV) * i) / 4;
      const yy = top + (ht * i) / 4;
      if (i > 0 && i < 4) doc.line(x, yy, x + w, yy);
      doc.text(fmt(v), x - 3, yy + 2.5, { align: "right" });
    }
    if (minV < 0 && maxV > 0) {
      const zy = top + (ht * maxV) / (maxV - minV);
      doc.setDrawColor(150, 160, 175).line(x, zy, x + w, zy);
    }
    if (labels) {
      doc.text(labels[0], x, top + ht + 10);
      doc.text(labels[1], x + w, top + ht + 10, { align: "right" });
    }
  };
  const short = (v) => {
    const k = Math.abs(v);
    const t = k >= 100000 ? `${(k / 100000).toFixed(1)}L` : k >= 1000 ? `${(k / 1000).toFixed(0)}k` : `${Math.round(k)}`;
    return `${v < 0 ? "-" : ""}${t}`;
  };

  /** series: [{ ys: number[], color, width? }], optional band { lo: [], hi: [] } drawn first; xs are 0..n-1 */
  const lineChart = (title, series, opts = {}) => {
    const w = opts.w || CW;
    const ht = opts.h || 120;
    ensure(ht + 40);
    doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(...NAVY);
    doc.text(clean(title), M, y + 4);
    y += 10;
    const x0 = M + 36;
    const cw = w - 40;
    const n = Math.max(...series.map((s) => s.ys.length), opts.band ? opts.band.hi.length : 0);
    const all = series.flatMap((s) => s.ys.filter((v) => v !== null)).concat(opts.band ? [...opts.band.lo, ...opts.band.hi] : []).concat(opts.baseline !== undefined ? [opts.baseline] : []);
    let mn = Math.min(...all);
    let mx = Math.max(...all);
    if (mn === mx) {
      mn -= 1;
      mx += 1;
    }
    const pad = (mx - mn) * 0.05;
    mn -= pad;
    mx = opts.maxV !== undefined ? opts.maxV : mx + pad;
    frame(x0, y, cw, ht, mn, mx, opts.fmt || short, opts.labels);
    const px = (i) => x0 + (n <= 1 ? 0 : (i * cw) / (n - 1));
    const py = (v) => y + ((mx - v) / (mx - mn)) * ht;
    if (opts.band) {
      const pts = opts.band.hi.map((v, i) => [px(i), py(v)]).concat(opts.band.lo.map((v, i) => [px(i), py(v)]).reverse());
      doc.setFillColor(215, 226, 250);
      doc.lines(pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]]), pts[0][0], pts[0][1], [1, 1], "F", true);
    }
    if (opts.baseline !== undefined) {
      doc.setDrawColor(150, 160, 175).setLineDashPattern([3, 2], 0).line(x0, py(opts.baseline), x0 + cw, py(opts.baseline));
      doc.setLineDashPattern([], 0);
    }
    for (const s of series) {
      doc.setDrawColor(...s.color).setLineWidth(s.width || 1);
      if (s.dash) doc.setLineDashPattern(s.dash, 0);
      let prev = null;
      s.ys.forEach((v, i) => {
        if (v === null) {
          prev = null;
          return;
        }
        const p = [px(i), py(v)];
        if (prev) doc.line(prev[0], prev[1], p[0], p[1]);
        prev = p;
      });
      doc.setLineDashPattern([], 0);
    }
    doc.setLineWidth(0.5);
    y += ht + (opts.labels ? 18 : 10);
  };

  const barChart = (title, bins, color, opts = {}) => {
    const ht = opts.h || 100;
    ensure(ht + 40);
    doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(...NAVY);
    doc.text(clean(title), M, y + 4);
    y += 10;
    const x0 = M + 36;
    const cw = CW - 40;
    const mx = Math.max(1, ...bins.map((b) => b.count));
    frame(x0, y, cw, ht, 0, mx, (v) => `${Math.round(v)}`);
    const bw = cw / bins.length;
    doc.setFillColor(...color);
    bins.forEach((b, i) => {
      const bh = (b.count / mx) * ht;
      if (bh > 0) doc.rect(x0 + i * bw + 0.5, y + ht - bh, Math.max(bw - 1, 0.5), bh, "F");
    });
    doc.setFont("helvetica", "normal").setFontSize(7).setTextColor(...GREY);
    const every = Math.max(1, Math.ceil(bins.length / 10));
    bins.forEach((b, i) => {
      if (i % every === 0) doc.text(short(b.from), x0 + i * bw, y + ht + 10);
    });
    y += ht + 18;
  };

  const scatter = (title, pts, xKey, xLabel) => {
    const ht = 130;
    ensure(ht + 44);
    doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(...NAVY);
    doc.text(clean(title), M, y + 4);
    y += 10;
    const x0 = M + 36;
    const cw = CW - 40;
    const xs = pts.map((p) => p[xKey]);
    const ys = pts.map((p) => p.pnl);
    let x1 = Math.min(...xs);
    let x2 = Math.max(...xs);
    let y1 = Math.min(...ys, 0);
    let y2 = Math.max(...ys, 0);
    if (x1 === x2) x2 += 1;
    if (y1 === y2) y2 += 1;
    frame(x0, y, cw, ht, y1, y2, short);
    for (const p of pts) {
      const cx = x0 + ((p[xKey] - x1) / (x2 - x1)) * cw;
      const cy = y + ((y2 - p.pnl) / (y2 - y1)) * ht;
      doc.setFillColor(...(p.pnl > 0 ? GREEN : RED));
      doc.circle(cx, cy, 1.2, "F");
    }
    doc.setFont("helvetica", "normal").setFontSize(7).setTextColor(...GREY);
    doc.text(`${short(x1)}`, x0, y + ht + 10);
    doc.text(`${xLabel}   ${short(x2)}`, x0 + cw, y + ht + 10, { align: "right" });
    y += ht + 18;
  };

  const cutRows = (rows) =>
    rows.map((r) =>
      "days" in r ? [r.key, r.days, rsS(r.pnl), rsS(r.avgPerDay), `${r.greenPct}%`] : [r.key, r.trades, rsS(r.pnl), rsS(r.avg), `${r.winRatePct}%`]
    );
  const cutHead = (label, byDay) => [label, byDay ? "Days" : "Trades", "Net P&L", byDay ? "Avg / day" : "Avg / trade", byDay ? "Green days" : "Win rate"];
  const cutTable = (title, rows, label) => {
    if (!rows?.length) return;
    heading(title, 10);
    table(cutHead(label, "days" in rows[0]), cutRows(rows), { columns: { 1: { halign: "right" }, 2: { halign: "right" }, 3: { halign: "right" }, 4: { halign: "right" } }, font: 7.5 });
  };

  // =====================================================================
  newPage();
  doc.setFont("helvetica", "bold").setFontSize(16).setTextColor(...NAVY);
  doc.text("Deep analysis", M, y + 8);
  y += 16;
  note(`${a.period.days} trading days, ${dateLabel(a.period.from)} to ${dateLabel(a.period.to)}. Observations on this run's own results: nothing is re-simulated and no setting is changed.`);

  // ---------- scorecard ----------
  const s = a.scorecard;
  const ep = s.maxDrawdownEpisode;
  heading("Scorecard");
  kvTable([
    ["Net P&L", rsS(s.netPnl)],
    ["Average per day / trade", `${rsS(s.avgPerDay)} / ${rsS(s.avgPerTrade)}`],
    ["Win rate", `${pct(s.winRatePct)} of ${s.trades} trades`],
    ["Average win / loss", `${rs(s.avgWin)} / ${rs(s.avgLoss)}`],
    ["Payoff ratio", nz(s.payoffRatio)],
    ["Profit factor", nz(s.profitFactor)],
    ["Expectancy per trade", rsS(s.expectancy)],
    ["Max drawdown", `${rsS(s.maxDrawdown)}${ep ? ` (${dateLabel(ep.peakDate)} to ${dateLabel(ep.recoveryDate || ep.troughDate)}, ${ep.days} days${ep.recovered ? "" : ", not recovered"})` : ""}`],
    ["Longest drawdown", `${s.longestDrawdownDays} days`],
    ["Longest losing run", `${s.longestLosingStreakDays} day(s) / ${s.longestLosingTradeStreak.trades} trades (${rsS(s.longestLosingTradeStreak.pnl)})`],
    ["Calmar", nz(s.calmar)],
    ["Sharpe / Sortino", `${nz(s.sharpe)} / ${nz(s.sortino)} (daily P&L, 0% risk-free)`],
    ["Red days", pct(s.redDaysPct)],
    ["Best / worst day", `${rsS(s.bestDay.pnl)} (${dateLabel(s.bestDay.date)}) / ${rsS(s.worstDay.pnl)} (${dateLabel(s.worstDay.date)})`],
    ["Top 10 days", `${rsS(s.top10Days.sum)}${s.top10Days.shareOfNetPct === null ? "" : ` (${s.top10Days.shareOfNetPct}% of net)`}`],
    ["Top 20 days", `${rsS(s.top20Days.sum)}${s.top20Days.shareOfNetPct === null ? "" : ` (${s.top20Days.shareOfNetPct}% of net)`}`],
    ["Worst week", `${rsS(s.worstWeek.pnl)} (week of ${dateLabel(s.worstWeek.key)})`],
    ["Worst month", `${rsS(s.worstMonth.pnl)} (${s.worstMonth.key})`],
    ["Largest loss trade", s.largestLossTrade ? `${rsS(s.largestLossTrade.pnl)} (${dateLabel(s.largestLossTrade.date)})` : "-"],
    ["Day loss limit hit", `${s.dayLimitLoss.days} day(s), net ${rsS(s.dayLimitLoss.pnl)}`],
    ["Day profit target hit", `${s.dayLimitProfit.days} day(s), net ${rsS(s.dayLimitProfit.pnl)}`],
    ...(s.maxLot ? [["Largest lot size", `${s.maxLot} lots`]] : []),
  ]);
  const run = s.losingTradeRuns;
  heading("Losing trades in a row", 10);
  table(["Run length", "How often", "Total P&L of those runs"], [["3 or more", run.atLeast3.runs, rsS(run.atLeast3.pnl)], ["5 or more", run.atLeast5.runs, rsS(run.atLeast5.pnl)], ["7 or more", run.atLeast7.runs, rsS(run.atLeast7.pnl)]], { width: 380, columns: { 1: { halign: "right" }, 2: { halign: "right" } } });

  // ---------- equity ----------
  const e = a.equity;
  newPage();
  heading("Equity and drawdown");
  const labels = [dateLabel(a.period.from), dateLabel(a.period.to)];
  lineChart("Equity curve (cumulative P&L at the end of each day)", [{ ys: e.series.map((x) => x.cum), color: BLUE, width: 1.2 }], { baseline: 0, labels });
  lineChart("Drawdown (distance below the previous high)", [{ ys: e.series.map((x) => x.dd), color: RED, width: 1 }], { baseline: 0, labels, h: 90, maxV: 0 });
  heading("Five deepest drawdowns", 10);
  table(["Peak", "Trough", "Recovered", "Depth", "Days"], e.drawdowns.map((x) => [x.peakDate ? dateLabel(x.peakDate) : "start", dateLabel(x.troughDate), x.recovered ? dateLabel(x.recoveryDate) : "not yet", rsS(x.depth), x.days]), { width: 520, columns: { 3: { halign: "right" }, 4: { halign: "right" } } });
  if (e.rolling.window) {
    lineChart(`Rolling ${e.rolling.window}-day profit factor (dashed line = 1)`, [{ ys: e.rolling.points.map((x) => x.pf), color: BLUE, width: 1.2 }], { baseline: 1, fmt: (v) => v.toFixed(2), h: 90, labels: [dateLabel(e.rolling.points[0]?.date), dateLabel(e.rolling.points[e.rolling.points.length - 1]?.date)] });
  }
  heading("Monthly P&L", 10);
  const maxM = Math.max(1, ...e.monthly.rows.flatMap((r) => r.months.filter((v) => v !== null).map(Math.abs)));
  table(
    ["Year", ...e.monthly.monthNames, "Total"],
    e.monthly.rows.map((r) => [r.year, ...r.months.map((v) => (v === null ? "" : short(v))), short(r.total)]),
    {
      font: 7.5,
      noColor: true,
      columns: Object.fromEntries(Array.from({ length: 13 }, (_, i) => [i + 1, { halign: "right" }])),
      cell: (d) => {
        if (d.section === "body" && d.column.index >= 1 && d.column.index <= 12) {
          const v = e.monthly.rows[d.row.index]?.months[d.column.index - 1];
          if (v !== null && v !== undefined) {
            const t = Math.min(Math.abs(v) / maxM, 1) * 0.6;
            d.cell.styles.fillColor = v > 0 ? [255 - 255 * t * 0.9, 255 - 40 * t, 255 - 120 * t] : [255, 255 - 190 * t, 255 - 190 * t];
          }
        }
        if (d.section === "body" && d.column.index === 13) d.cell.styles.textColor = String(d.cell.raw).startsWith("-") ? RED : GREEN;
      },
    }
  );
  barChart("Daily P&L distribution (days per P&L range)", e.histogram, BLUE);

  // ---------- wins and losses ----------
  const c = a.cuts;
  newPage();
  heading("Where it wins and loses");
  cutTable("Weekday", c.byWeekday, "Weekday");
  cutTable("Expiry day or normal day", c.expiry, "Day type");
  cutTable("Calendar month", c.byMonthOfYear, "Month");
  cutTable("Exit type", c.byExitType, "Exit");
  cutTable("CE or PE", c.bySide, "Side");
  cutTable("Premium at entry (Rs.)", c.byPremium, "Price");
  if (c.byLotStep.length) cutTable("Lot size (lot ladder step)", c.byLotStep, "Size");
  cutTable("Trade number within the day", c.byTradeNumber, "Trade");
  cutTable("After the previous trade", c.afterPrevious, "Situation");
  cutTable("Entry time (30-minute windows)", c.byEntryTime, "Entry time");
  heading("Entry time by weekday (net P&L, trades)", 10);
  const maxC = Math.max(1, ...c.timeByWeekday.rows.flatMap((r) => r.cells.map((x) => Math.abs(x.pnl))));
  table(
    ["Time", ...c.timeByWeekday.weekdays],
    c.timeByWeekday.rows.map((r) => [r.bucket, ...r.cells.map((x) => (x.trades ? `${short(x.pnl)} (${x.trades})` : ""))]),
    {
      font: 7.5,
      noColor: true,
      columns: Object.fromEntries(Array.from({ length: 5 }, (_, i) => [i + 1, { halign: "right" }])),
      cell: (d) => {
        if (d.section === "body" && d.column.index >= 1) {
          const v = c.timeByWeekday.rows[d.row.index]?.cells[d.column.index - 1]?.pnl;
          if (v) {
            const t = Math.min(Math.abs(v) / maxC, 1) * 0.6;
            d.cell.styles.fillColor = v > 0 ? [255 - 255 * t * 0.9, 255 - 40 * t, 255 - 120 * t] : [255, 255 - 190 * t, 255 - 190 * t];
          }
        }
      },
    }
  );
  heading(`Best ${c.bestDays.days.length} and worst ${c.worstDays.days.length} days`, 10);
  const half = (CW - 12) / 2;
  const dayRows = (list) => list.days.map((x) => [dateLabel(x.date), x.day, rsS(x.pnl), `${x.trades} tr`]);
  ensure(300);
  const startY = y;
  autoTable(doc, { startY, head: [["Best days", "", "", ""]], body: dayRows(c.bestDays), theme: "striped", styles: { fontSize: 7, cellPadding: 1.8, textColor: NAVY }, headStyles: { fillColor: GREEN, textColor: [255, 255, 255] }, tableWidth: half, margin: { left: M, right: M + half + 12 }, didParseCell: (d) => { if (d.section === "body") { const col = pnlColor(String(d.cell.raw)); if (col) d.cell.styles.textColor = col; } } });
  const endLeft = doc.lastAutoTable.finalY;
  const pageLeft = doc.getNumberOfPages();
  doc.setPage(pageLeft);
  autoTable(doc, { startY, head: [["Worst days", "", "", ""]], body: dayRows(c.worstDays), theme: "striped", styles: { fontSize: 7, cellPadding: 1.8, textColor: NAVY }, headStyles: { fillColor: RED, textColor: [255, 255, 255] }, tableWidth: half, margin: { left: M + half + 12, right: M }, didParseCell: (d) => { if (d.section === "body") { const col = pnlColor(String(d.cell.raw)); if (col) d.cell.styles.textColor = col; } } });
  y = Math.max(endLeft, doc.lastAutoTable.finalY) + 12;
  const trait = (t) => {
    const wd = Object.entries(t.weekdays).sort((p, q) => q[1] - p[1]).map(([k, v]) => `${k} ${v}`).join(", ");
    const ex = Object.entries(t.exits).sort((p, q) => q[1] - p[1]).slice(0, 3).map(([k, v]) => `${k} ${v}`).join(", ");
    return `weekdays ${wd || "-"}; expiry days ${t.expiryPct}%; ${t.avgTrades} trades a day; CE ${rs(t.cePnl)} / PE ${rs(t.pePnl)}; main exits ${ex || "-"}`;
  };
  note(`Best days: ${trait(c.bestDays.traits)}`);
  note(`Worst days: ${trait(c.worstDays.traits)}`);
  note(`All days: ${trait(c.allDays)}`);

  // ---------- regime ----------
  if (a.regime) {
    newPage();
    heading("Market regime");
    note(a.regime.note);
    for (const m of a.regime.metrics) {
      heading(`${m.title} (${m.unit})`, 10);
      note(m.statement);
      table(["Group", "Range", "Days", "Net P&L", "Avg / day", "Green days"], m.quintiles.map((q) => [q.key, `${q.from} to ${q.to}`, q.days, rsS(q.pnl), rsS(q.avgPerDay), `${q.greenPct}%`]), { font: 7.5, columns: { 2: { halign: "right" }, 3: { halign: "right" }, 4: { halign: "right" }, 5: { halign: "right" } } });
    }
    cutTable("Type of opening", a.regime.opening, "Open");
  }

  // ---------- anatomy ----------
  if (a.anatomy) {
    const n = a.anatomy;
    newPage();
    heading("Trade anatomy");
    note(`Best and worst points come from the option's 1-minute bars between entry and exit. ${n.coverage.trades} of ${n.coverage.of} trades have this detail.`);
    kvTable([
      ["Winners: avg worst point", rsS(n.mae.winnersAvg)],
      ["Losers: avg worst point", rsS(n.mae.losersAvg)],
      ["Winners halfway to avg loss", pct(n.mae.winnersHalfWayToAvgLossPct)],
      ["Winners 80% of the way", pct(n.mae.winnersNearAvgLossPct)],
      ["Winners never under water", pct(n.mae.winnersNeverUnderwaterPct)],
      ["Average loss", rs(n.mae.avgLoss)],
      ["Winners: avg best point", rsS(n.mfe.winnersAvg)],
      ["Winners: share of peak kept", n.mfe.captureRatioPct === null ? "-" : pct(n.mfe.captureRatioPct)],
      ["Winners: given back from peak", rs(n.mfe.winnersGivenBack)],
      ["Losers once in profit", pct(n.mfe.losersOnceInProfitPct)],
      ["Minutes to peak (winners / losers)", `${nz(n.mfe.minutesToPeakWinners)} / ${nz(n.mfe.minutesToPeakLosers)}`],
      ["Average hold (winners / losers)", `${nz(n.holding.avgWinnersMin)} / ${nz(n.holding.avgLosersMin)} min`],
    ]);
    scatter("Worst point during the trade against final P&L (green = winners, red = losers)", n.scatter, "mae", "Worst point (Rs.)");
    scatter("Best point during the trade against final P&L", n.scatter, "mfe", "Best point (Rs.)");
    cutTable("Holding time", n.holding.buckets, "Held for");
    heading("Quick stops", 10);
    note(`Stopped trades (${n.stopTrades}) that ended within N minutes of entry.`);
    table(["Within", "Trades", "% of all trades", "% of stops", "Net P&L"], n.quickStops.map((q) => [`${q.within} min`, q.trades, `${q.shareOfAllPct}%`, `${q.shareOfStopsPct}%`, rsS(q.pnl)]), { width: 520, columns: { 1: { halign: "right" }, 2: { halign: "right" }, 3: { halign: "right" }, 4: { halign: "right" } } });
    cutTable("Strike chosen (steps from ATM)", n.byMoneyness, "Strike");
    if (n.byPivotDistance.length) cutTable("Entry price beyond the pivot level", n.byPivotDistance, "Distance");
  }

  // ---------- left on the table ----------
  if (a.leftOnTable) {
    const l = a.leftOnTable;
    const g = l.daysGivingBack;
    newPage();
    heading("Profit left on the table");
    note("Diagnostics only: they show where to look. Nothing here was re-simulated or turned into a changed setting.");
    kvTable([
      ["Winners: given back from peak", rs(l.capture.winnersGivenBack)],
      ["Winners: share of peak kept", l.capture.captureRatioPct === null ? "-" : pct(l.capture.captureRatioPct)],
      ["Stopped trades back at entry price", `${pct(l.stopped.backToEntryPct)} of ${l.stopped.trades} (within 30 min)`],
      ["... and on to an average win", pct(l.stopped.backAboveTargetPct)],
      ["Average best price after a stop", rsS(l.stopped.avgBestAfterStop)],
      ["Days in profit at some point", g.daysWithProfitAtSomePoint],
      ["Average peak / given back", `${rsS(g.avgPeak)} / ${rs(g.avgGiveBack)}`],
      ["Peaked in profit, closed red", g.peakedInProfitClosedRed],
      ["Gave back half or more of peak", g.gaveBackHalf],
    ]);
    heading("Where the price went after each exit (average per trade, Rs.)", 10);
    note("Positive = the option kept rising after we got out.");
    table(["Exits", "Trades", "After 5 min", "After 15 min", "After 30 min", "Higher after 15 min"], l.postExit.map((r) => [r.key, r.trades, r.d5 === null ? "-" : rsS(r.d5), r.d15 === null ? "-" : rsS(r.d15), r.d30 === null ? "-" : rsS(r.d30), `${r.risingAfter15Pct}%`]), { font: 7.5, columns: { 1: { halign: "right" }, 2: { halign: "right" }, 3: { halign: "right" }, 4: { halign: "right" }, 5: { halign: "right" } } });
    heading("Days that gave the most profit back", 10);
    table(["Day", "Best running P&L", "Closed at", "Given back"], g.top.map((x) => [dateLabel(x.date), rsS(x.peak), rsS(x.close), rsS(-x.giveBack)]), { width: 560, columns: { 1: { halign: "right" }, 2: { halign: "right" }, 3: { halign: "right" } } });
  }

  // ---------- risk ----------
  if (a.monteCarlo || a.capital || a.dayRisk) {
    newPage();
    heading("Risk");
  }
  if (a.monteCarlo) {
    const m = a.monteCarlo;
    heading("Monte-Carlo: the same days in a different order", 10);
    note(`The ${m.days} daily results are reshuffled ${m.runs} times. Every path ends at the same ${rs(m.finalNet)}; only the order changes, and with it the drawdown and the losing streaks. Your actual maximum drawdown was ${rs(m.actualMaxDrawdown)}; ${m.shareWithDeeperDrawdownPct}% of the reshuffled orders had a deeper one.`);
    lineChart(
      "Equity paths: 90% band of the reshuffled paths, median (dashed) and the actual run",
      [
        { ys: m.fan.map((f) => f.p50), color: BLUE, width: 1, dash: [3, 2] },
        { ys: m.fan.map((f) => e.series[f.day - 1]?.cum ?? null), color: GREEN, width: 1.4 },
      ],
      { band: { lo: m.fan.map((f) => f.p5), hi: m.fan.map((f) => f.p95) }, baseline: 0, labels: ["Day 1", `Day ${m.days}`] }
    );
    table(
      ["How bad could the drawdown be", "Drawdown"],
      [
        ["Typical (median)", rsS(m.drawdown.median)],
        ["Bad (1 in 10)", rsS(m.drawdown.p90)],
        ["Very bad (1 in 20, 95th percentile)", rsS(m.drawdown.p95)],
        ["Extreme (1 in 100, 99th percentile)", rsS(m.drawdown.p99)],
        ["Worst of all shuffles", rsS(m.drawdown.worst)],
        [`Longest run of losing days (actual ${m.losingStreakDays.actual})`, `${m.losingStreakDays.median} typical, ${m.losingStreakDays.p95} (95%), ${m.losingStreakDays.p99} (99%)`],
      ],
      { width: 520, columns: { 1: { halign: "right" } } }
    );
  }
  if (a.capital) {
    const k = a.capital;
    heading("Capital the trades needed", 10);
    note("Premium paid for the buy positions that were open at the same time (options buying needs no margin beyond the premium).");
    kvTable([
      ["Peak outlay (any day)", rs(k.max)],
      ["95th percentile day", rs(k.p95)],
      ["Average day / median", `${rs(k.avg)} / ${rs(k.median)}`],
      ["Most positions open at once", k.maxOpenPositions],
    ]);
    table(["Five heaviest days", "Premium outlay"], k.top.map((x) => [dateLabel(x.date), rs(x.exposure)]), { width: 380, columns: { 1: { halign: "right" } }, noColor: true });
  }
  if (a.dayRisk) {
    const r = a.dayRisk;
    heading("Day limits", 10);
    note(r.note);
    barChart(`Deepest point of each day (trough)${r.dayLossLimit ? `, day loss limit ${rs(r.dayLossLimit)}` : ""}`, r.trough.histogram, RED, { h: 80 });
    if (r.trough.bands) cutTable("Trough against the day loss limit", r.trough.bands, "Trough");
    barChart(`Highest point of each day (peak)${r.dayProfitTarget ? `, day profit target ${rs(r.dayProfitTarget)}` : ""}`, r.peak.histogram, GREEN, { h: 80 });
    if (r.peak.bands) cutTable("Peak against the day profit target", r.peak.bands, "Peak");
  }

  // ---------- reliability ----------
  const rel = a.reliability;
  newPage();
  heading("Reliability of the result");
  const slice = (rows, label) =>
    table([label, "Days", "Trades", "Net P&L", "Win rate", "Profit factor", "Max drawdown"], rows.map((x) => [x.key, x.days, x.trades, rsS(x.net), `${x.winRatePct}%`, nz(x.profitFactor), rsS(x.maxDrawdown)]), { font: 7.5, columns: { 1: { halign: "right" }, 2: { halign: "right" }, 3: { halign: "right" }, 4: { halign: "right" }, 5: { halign: "right" }, 6: { halign: "right" } } });
  heading("Result by year", 10);
  slice(rel.perYear, "Year");
  heading("Result by quarter", 10);
  slice(rel.perQuarter, "Quarter");
  if (rel.halves.length) {
    heading("First half against second half", 10);
    slice(rel.halves.map((x) => ({ ...x, key: `${x.key} (${dateLabel(x.from)} to ${dateLabel(x.to)})` })), "Part");
  }
  heading("How much does the result depend on a few days?", 10);
  table(["Check", "Net P&L", "Profit factor"], [...rel.withoutTopDays.map((x) => [`Without the best ${x.removed} days`, rsS(x.net), nz(x.profitFactor)]), [`Best month (${rel.bestMonth.month})${rel.bestMonth.shareOfNetPct === null ? "" : `: ${rel.bestMonth.shareOfNetPct}% of net P&L`}`, rsS(rel.bestMonth.pnl), ""]], { width: 560, columns: { 1: { halign: "right" }, 2: { halign: "right" } } });
  const b = rel.bootstrap;
  heading("Bootstrap confidence", 10);
  note(`The ${a.period.days} trading days are resampled ${b.runs} times (with replacement) to see how much luck is in the result.`);
  table(null, [["Net P&L, 95% range", `${rsS(b.netCi95[0])} to ${rsS(b.netCi95[1])}`], ["Profit factor, 95% range", b.profitFactorCi95 ? `${nz(b.profitFactorCi95[0])} to ${nz(b.profitFactorCi95[1])}` : "-"], ["Resamples that ended in profit", pct(b.probabilityProfitPct)], ["Edge decay", rel.edgeDecay ? `${rel.edgeDecay.verdict}: profit factor ${nz(rel.edgeDecay.first)} to ${nz(rel.edgeDecay.last)} (${rel.edgeDecay.slopePer60Days > 0 ? "+" : ""}${rel.edgeDecay.slopePer60Days} per 60 days)` : "needs 80 or more trading days"]], { theme: "grid", width: 600, columns: { 0: { fontStyle: "bold", fillColor: [241, 245, 249], cellWidth: 190 } }, noColor: true });

  // ---------- data quality ----------
  const f = a.dataFlags;
  heading("Data quality", 10);
  table(["Weekdays in range", "Traded days", "Holidays / no data", "Skipped", "Errored"], [[f.weekdays, f.okDays, f.holidays, f.skippedDays, f.errorDays]], { width: 520, noColor: true });
  if (f.problems.length) {
    note("Days that were not traded because of a problem:");
    table(["Day", "Status", "Message"], f.problems.map((x) => [dateLabel(x.date), x.status, clean(x.message || "")]), { font: 7.5, noColor: true, columns: { 2: { cellWidth: 420 } } });
  }
  for (const t of f.notes) note(`- ${t}`);
}
