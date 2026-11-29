/**
 * PDF of a backtest result (one day or a date range), made in the browser from the result already on screen.
 * Same file in the admin panel and the user app. jsPDF is loaded only when the button is used.
 * The built-in PDF fonts have no rupee sign, so amounts are written as "Rs. 1,23,456".
 */

import { addAnalyticsPages } from "./backtestPdfAnalytics";

/** the built-in PDF fonts only know Latin-1: map the common symbols, drop the rest (a stray symbol garbles the whole line) */
const clean = (v) =>
  String(v ?? "")
    .replace(/\u20b9\s?/g, "Rs. ")
    .replace(/[\u2212\u2013\u2014]/g, "-")
    .replace(/\u2192/g, "->")
    .replace(/\u2190/g, "<-")
    .replace(/\u2265/g, ">=")
    .replace(/\u2264/g, "<=")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u00b1/g, "+/-")
    .replace(/[^\x20-\x7e\u00a0-\u00ff\u2022]/g, "");

const num = (v) => (v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v));

const rs = (v, signed = false) => {
  const n = num(v);
  if (n === null) return "-";
  const body = Math.abs(n).toLocaleString("en-IN", { maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(n) ? 0 : 2 });
  return `${n < 0 ? "-" : signed && n > 0 ? "+" : ""}Rs. ${body}`;
};

const NAVY = [30, 41, 59];
const GREY = [100, 116, 139];
const GREEN = [22, 128, 60];
const RED = [200, 40, 40];

const pnlColor = (v) => (num(v) > 0 ? GREEN : num(v) < 0 ? RED : null);

const dateLabel = (iso) => {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const simple = (v) => (v === null || v === undefined || typeof v === "object" ? null : clean(v));

/** "key: value" lines of the settings this run used (result.params), only plain values */
const settingLines = (params) => {
  if (!params || typeof params !== "object") return [];
  const out = [];
  for (const [k, v] of Object.entries(params)) {
    if (["fromDate", "toDate", "lotSize", "cycles"].includes(k)) continue;
    const s = simple(v);
    if (s === null || s === "false" || s === "") continue;
    const label = k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
    out.push([label, s]);
  }
  return out;
};

/**
 * @param {object} p
 * @param {string} p.title    strategy title
 * @param {object} p.result   the run result ({ summary, analysis, days, params, meta })
 * @param {object} [p.options] the settings the user picked on the page (timeframe, strike, limits ...)
 */
export async function downloadBacktestPdf({ title, result, options }) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const M = 36;
  const days = result?.days || [];
  const okDays = days.filter((d) => d.status === "ok");
  const from = days[0]?.date;
  const to = days[days.length - 1]?.date;
  const isRange = days.length > 1;
  const sm = result?.summary;
  const source = String(result?.meta?.dataSource || "");

  // a section heading: on the current page when there is room for it and a few rows, else on a new page
  let y = 80;
  const startSection = (heading) => {
    const last = doc.lastAutoTable?.finalY ?? y;
    let top = last + 22;
    if (top > doc.internal.pageSize.getHeight() - 110) {
      doc.addPage();
      top = 44;
    }
    doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(...NAVY);
    doc.text(clean(heading), M, top);
    return top + 8;
  };

  // ---------- header ----------
  doc.setFont("helvetica", "bold").setFontSize(18).setTextColor(...NAVY);
  doc.text(clean(title || "Backtest"), M, 44);
  doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(...GREY);
  doc.text(
    `${isRange ? `${dateLabel(from)} to ${dateLabel(to)}` : dateLabel(from)}   |   ${okDays.length} trading day(s)   |   ${
      source.startsWith("Cloudflare") ? "Data: Cloudflare stored data" : "Data: Dhan"
    }`,
    M,
    62
  );
  doc.text(`Generated ${new Date().toLocaleString("en-GB")}`, W - M, 44, { align: "right" });

  // ---------- summary ----------
  const rows = [];
  if (sm) {
    rows.push(["Net P&L", rs(sm.netPnl, true), "Trades", `${sm.totalTrades ?? 0} (${sm.winningTrades ?? 0} won / ${sm.losingTrades ?? 0} lost)`]);
    rows.push(["CE P&L", rs(sm.cePnl, true), "Win rate", `${sm.winRatePct ?? 0}%`]);
    rows.push(["PE P&L", rs(sm.pePnl, true), "Avg win / avg loss", `${rs(sm.avgWin)} / ${rs(sm.avgLoss)}`]);
    if (isRange) {
      rows.push(["Days traded", `${sm.daysTraded ?? okDays.length} (${sm.winDays ?? 0} green, ${sm.lossDays ?? 0} red, ${sm.flatDays ?? 0} flat)`, "Profit factor", String(sm.profitFactor ?? "-")]);
      rows.push(["Max drawdown", rs(sm.maxDrawdown), "Avg P&L / day", rs(sm.avgPnlPerDay, true)]);
      if (sm.bestDay && sm.worstDay) {
        rows.push(["Best day", `${rs(sm.bestDay.pnl, true)} (${dateLabel(sm.bestDay.date)})`, "Worst day", `${rs(sm.worstDay.pnl, true)} (${dateLabel(sm.worstDay.date)})`]);
      }
    }
  }
  if (rows.length) {
    autoTable(doc, {
      startY: y,
      body: rows,
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 4, lineColor: [226, 232, 240], textColor: NAVY },
      columnStyles: { 0: { fontStyle: "bold", fillColor: [241, 245, 249], cellWidth: 110 }, 2: { fontStyle: "bold", fillColor: [241, 245, 249], cellWidth: 120 } },
      didParseCell: (d) => {
        if (d.section === "body" && (d.column.index === 1 || d.column.index === 3)) {
          const label = d.row.raw[d.column.index - 1];
          if (/P&L|drawdown|Best|Worst/.test(label)) {
            const m = String(d.cell.raw).match(/^(-|\+)?Rs\./);
            if (m) d.cell.styles.textColor = m[1] === "-" ? RED : m[1] === "+" ? GREEN : NAVY;
          }
        }
      },
      margin: { left: M, right: M },
    });
    y = doc.lastAutoTable.finalY + 14;
  }

  // ---------- settings ----------
  const settings = [];
  if (options && typeof options === "object") {
    for (const [k, v] of Object.entries(options)) {
      if (v && typeof v === "object" && "enabled" in v) settings.push([k, v.enabled ? `on, ${rs(v.value)}` : "off"]);
      else if (simple(v) !== null) settings.push([k, simple(v)]);
    }
  }
  const params = settingLines(result?.params);
  if (settings.length || params.length) {
    doc.setFont("helvetica", "bold").setFontSize(11).setTextColor(...NAVY);
    doc.text("Settings used", M, y + 6);
    autoTable(doc, {
      startY: y + 12,
      head: [["Setting", "Value"]],
      body: [...settings.map(([k, v]) => [`Option: ${k}`, v]), ...params],
      theme: "striped",
      styles: { fontSize: 8, cellPadding: 3, textColor: NAVY },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255] },
      columnStyles: { 0: { cellWidth: 190 } },
      margin: { left: M, right: M },
    });
    y = doc.lastAutoTable.finalY + 14;
  }

  // ---------- analysis ----------
  if (result?.analysis?.length) {
    doc.setFont("helvetica", "bold").setFontSize(11).setTextColor(...NAVY);
    if (y > 520) {
      doc.addPage();
      y = M;
    }
    doc.text("Analysis", M, y + 6);
    autoTable(doc, {
      startY: y + 12,
      body: result.analysis.map((a) => [`\u2022  ${clean(a)}`]),
      theme: "plain",
      styles: { fontSize: 9, cellPadding: { top: 2, bottom: 2, left: 2, right: 2 }, textColor: NAVY },
      margin: { left: M, right: M },
    });
    y = doc.lastAutoTable.finalY + 14;
  }

  // ---------- deep analysis (range runs with enough days) ----------
  if (result?.analytics) {
    addAnalyticsPages(doc, autoTable, result.analytics, { clean, rs, dateLabel });
    doc.lastAutoTable = { finalY: doc.internal.pageSize.getHeight() }; // the next section starts on a fresh page
  }

  // ---------- day by day ----------
  if (isRange) {
    y = startSection("Day by day");
    autoTable(doc, {
      startY: y,
      head: [["Date", "Day", "Trades", "CE P&L", "PE P&L", "Day P&L", "Cumulative", "Note"]],
      body: days.map((d) =>
        d.status === "ok"
          ? [dateLabel(d.date), d.day, d.totalTrades ?? d.trades?.length ?? 0, rs(d.ce?.pnl), rs(d.pe?.pnl), rs(d.dayPnl, true), rs(d.cumulativePnl, true), clean(d.closeReason || "")]
          : [dateLabel(d.date), d.day, "-", "-", "-", "-", "-", clean(d.message || d.status)]
      ),
      theme: "striped",
      styles: { fontSize: 8, cellPadding: 3, textColor: NAVY },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255] },
      columnStyles: { 2: { halign: "right" }, 3: { halign: "right" }, 4: { halign: "right" }, 5: { halign: "right", fontStyle: "bold" }, 6: { halign: "right" } },
      didParseCell: (d) => {
        if (d.section === "body" && [3, 4, 5, 6].includes(d.column.index)) {
          const c = pnlColor(String(d.cell.raw).replace(/Rs\. ?/, "").replace(/,/g, ""));
          if (c) d.cell.styles.textColor = c;
        }
      },
      margin: { left: M, right: M },
    });
  }

  // ---------- trades ----------
  const trades = okDays.flatMap((d) => (d.trades || []).map((t) => ({ ...t, _date: d.date })));
  if (trades.length) {
    y = startSection(`Trades (${trades.length})`);
    autoTable(doc, {
      startY: y,
      head: [["Date", "Side", "Strike", "Lots", "Entry", "Exit", "Exit type", "P&L", "Exit reason"]],
      body: trades.map((t) => [
        dateLabel(t._date),
        clean(t.side),
        clean(t.strike),
        t.lot ?? "",
        `${clean(t.entryTime)}  @ ${t.entryPrice ?? ""}`,
        `${clean(t.exitTime)}  @ ${t.exitPrice ?? ""}`,
        clean(t.exitType),
        rs(t.pnl, true),
        clean(t.exitReason),
      ]),
      theme: "striped",
      styles: { fontSize: 7.5, cellPadding: 2.5, textColor: NAVY, overflow: "linebreak" },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255] },
      columnStyles: { 3: { halign: "right" }, 7: { halign: "right", fontStyle: "bold" }, 8: { cellWidth: 230 } },
      didParseCell: (d) => {
        if (d.section === "body" && d.column.index === 7) {
          const c = pnlColor(String(d.cell.raw).replace(/Rs\. ?/, "").replace(/,/g, ""));
          if (c) d.cell.styles.textColor = c;
        }
      },
      margin: { left: M, right: M },
    });
  }

  // ---------- footer on every page ----------
  const pages = doc.getNumberOfPages();
  const H = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(...GREY);
    doc.text(`${title || "Backtest"}  -  simulated results on historical data, not trading advice`, M, H - 18);
    doc.text(`Page ${i} of ${pages}`, W - M, H - 18, { align: "right" });
  }

  const slug = String(title || "backtest").replace(/[^a-z0-9_-]+/gi, "_");
  doc.save(`${slug}_${from || "run"}${isRange ? `_to_${to}` : ""}.pdf`);
}
