"use client";
/** The three 9:16 report cards: day, week, month. Drawn on a canvas, original art and layout. */
import { H, THEMES, W, drawKili, drawMood, fit, newCard, roundRect, type Theme } from "./cardCanvas";
import { headlineKey, type DailyReport, type MonthlyReport, type WeeklyReport } from "./report";
import { weekday } from "./dates";
import type { Strings } from "./i18n";

export type CardOptions = { name: string; kiliName: string; showName: boolean; showMood: boolean; lang: "ta" | "en" };

const PANEL_X = 70;
const PANEL_W = W - 140;

function dayLabel(t: Strings, date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return `${d} ${t.monthNames[m - 1]} ${y}`;
}

async function frame(theme: Theme, t: Strings, title: string, sub: string, headline: string, o: CardOptions, panelH = 900) {
  const { c, g, font } = await newCard(theme);
  g.fillStyle = theme.accent;
  g.font = font(700, 50);
  g.fillText(title, W / 2, 150);
  g.fillStyle = theme.soft;
  g.font = font(500, 38);
  g.fillText(sub, W / 2, 210);
  await drawKili(g, W / 2 - 150, 250, 300);
  let y = 630;
  if (o.showName && (o.name || o.kiliName)) {
    g.fillStyle = theme.soft;
    g.font = font(600, 38);
    g.fillText(fit(g, [o.name, o.kiliName].filter(Boolean).join("  ·  🦜 "), W - 160), W / 2, y + 10);
    y += 60;
  }
  g.fillStyle = theme.ink;
  let size = 62;
  g.font = font(700, size);
  while (size > 44 && g.measureText(headline).width > W - 120) g.font = font(700, (size -= 2));
  g.fillText(fit(g, headline, W - 120), W / 2, y + 90);
  // panel
  g.fillStyle = "rgba(255,255,255,0.1)";
  roundRect(g, PANEL_X, 840, PANEL_W, panelH, 48);
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.7)";
  g.font = font(600, 34);
  g.fillText(t.cardFooter, W / 2, H - 100);
  return { c, g, font };
}

export async function drawDayCard(r: DailyReport, t: Strings, o: CardOptions) {
  const th = THEMES.day;
  const hl = t.hl.day[headlineKey("day", r.done.length)];
  const shown = r.done.slice(0, 6);
  const more = r.done.length > shown.length ? 1 : 0;
  const extras: string[] = [];
  if (r.thanked) extras.push(t.cardThanks);
  if (r.calm) extras.push(t.cardCalm(r.calm));
  if (r.focus) extras.push(t.cardFocus(r.focus));
  const mood = o.showMood && r.mood ? r.mood : null;
  const panelH = 190 + 76 * (shown.length + more) + (mood ? 120 : 0) + (extras.length ? 90 : 0);
  const { c, g, font } = await frame(th, t, t.cardDay, dayLabel(t, r.date), hl, o, Math.max(panelH, 260));
  g.fillStyle = th.accent;
  g.font = font(700, 74);
  g.fillText(t.cardGoals(r.done.length, r.planned), W / 2, 950);

  g.textAlign = "left";
  g.font = font(500, 44);
  let y = 1050;
  for (const line of shown) {
    g.fillStyle = th.ink;
    g.fillText(fit(g, `${line.emoji}  ${line.title}`, PANEL_W - 140), PANEL_X + 70, y);
    g.fillStyle = th.accent;
    g.fillText("✓", PANEL_X + PANEL_W - 90, y);
    y += 76;
  }
  if (more) {
    g.fillStyle = th.soft;
    g.fillText(t.cardMoreGoals(r.done.length - shown.length), PANEL_X + 70, y);
    y += 76;
  }
  g.textAlign = "center";
  if (mood) {
    drawMood(g, W / 2, y + 20, 44, mood);
    y += 100;
  }
  if (extras.length) {
    g.fillStyle = th.soft;
    g.font = font(500, 38);
    g.fillText(fit(g, extras.join("   "), PANEL_W - 60), W / 2, y + 30);
  }
  return c;
}

export async function drawWeekCard(r: WeeklyReport, t: Strings, o: CardOptions) {
  const th = THEMES.week;
  const hl = t.hl.week[headlineKey("week", r.daysHere)];
  const [, m1, d1] = r.start.split("-").map(Number);
  const [, m2, d2] = r.end.split("-").map(Number);
  const sub = `${d1} ${t.monthNames[m1 - 1]} – ${d2} ${t.monthNames[m2 - 1]}`;
  const { c, g, font } = await frame(th, t, t.cardWeek, sub, hl, o);
  g.fillStyle = th.accent;
  g.font = font(700, 74);
  g.fillText(t.cardDaysHere(r.daysHere), W / 2, 950);

  // bars
  const max = Math.max(3, ...r.days.map((d) => d.goals));
  const colW = PANEL_W / 7;
  const base = 1440;
  const top = o.showMood ? 1120 : 1040;
  r.days.forEach((d, i) => {
    const cx = PANEL_X + colW * i + colW / 2;
    g.fillStyle = "rgba(255,255,255,0.15)";
    roundRect(g, cx - 26, top, 52, base - top, 26);
    g.fill();
    const h = ((base - top) * d.goals) / max;
    if (h > 0) {
      g.fillStyle = d.here ? th.accent : "rgba(255,255,255,0.5)";
      roundRect(g, cx - 26, base - Math.max(h, 52), 52, Math.max(h, 52), 26);
      g.fill();
    }
    if (o.showMood && d.mood) drawMood(g, cx, 1060, 30, d.mood);
    g.fillStyle = th.soft;
    g.font = font(600, 34);
    g.fillText(t.weekdays[weekday(d.date)], cx, base + 60);
    g.font = font(700, 34);
    g.fillStyle = th.ink;
    g.fillText(String(d.goals), cx, base + 110);
  });

  const stats = [`✅ ${r.goals}`, `🌙 ${r.thanks}`, `🌬️ ${r.calm}`];
  g.fillStyle = th.soft;
  g.font = font(600, 42);
  g.fillText(stats.join("     "), W / 2, 1670);
  return c;
}

export async function drawMonthCard(r: MonthlyReport, t: Strings, o: CardOptions) {
  const th = THEMES.month;
  const hl = t.hl.month[headlineKey("month", r.daysHere)];
  const monthName = t.monthNames[r.month - 1];
  const { c, g, font } = await frame(th, t, t.cardMonth(monthName), String(r.year), hl, o);
  g.fillStyle = th.accent;
  g.font = font(700, 74);
  g.fillText(t.cardDaysHere(r.daysHere), W / 2, 950);

  // calendar, Monday first
  const colW = (PANEL_W - 80) / 7;
  const x0 = PANEL_X + 40;
  const heads = [1, 2, 3, 4, 5, 6, 0].map((d) => t.weekdays[d]);
  g.font = font(600, 30);
  g.fillStyle = th.soft;
  heads.forEach((h, i) => g.fillText(h, x0 + colW * i + colW / 2, 1030));
  const rowH = 92;
  r.days.forEach((d, i) => {
    const cell = r.lead + i;
    const cx = x0 + colW * (cell % 7) + colW / 2;
    const cy = 1095 + rowH * Math.floor(cell / 7);
    g.beginPath();
    g.arc(cx, cy, 36, 0, Math.PI * 2);
    if (d.here) {
      g.fillStyle = th.accent;
      g.fill();
    } else {
      g.strokeStyle = d.future ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.4)";
      g.lineWidth = 3;
      g.stroke();
    }
    g.fillStyle = d.here ? "#3e1526" : d.future ? "rgba(255,255,255,0.3)" : th.ink;
    g.font = font(700, 32);
    g.fillText(String(i + 1), cx, cy + 11);
  });

  const stats = [`✅ ${r.goals}`, `🌙 ${r.thanks}`, t.cardPostcards(r.postcards)];
  g.fillStyle = th.soft;
  g.font = font(600, 40);
  g.fillText(fit(g, stats.join("     "), PANEL_W - 40), W / 2, 1690);
  return c;
}
