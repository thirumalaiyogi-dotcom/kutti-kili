/**
 * Festival calendar (Tamil Nadu government holiday list 2027, Christmas 2026,
 * Karthigai Deepam per the panchangam). Each festival runs for one week:
 * 3 days before to 3 days after. Kili and the courtyard dress up, and there
 * is one special goal for the week.
 */
import { addDays, daysBetween } from "./dates.ts";

export type Decor = "star" | "pongal" | "lamps" | "crescent" | "thoranam" | "modak" | "flowers";

export type Festival = {
  key: string;
  date: string;
  ta: string;
  en: string;
  goal: { emoji: string; ta: string; en: string };
  decor: Decor;
  /** what Kili wears for the week */
  kili: "star" | "sugarcane" | "lamp" | "crescent" | "jasmine" | "flower";
};

export const FESTIVALS: Festival[] = [
  { key: "christmas-2026", date: "2026-12-25", ta: "கிறிஸ்துமஸ்", en: "Christmas", decor: "star", kili: "star",
    goal: { emoji: "🎁", ta: "ஒருவருக்கு அன்பான குறிப்பு எழுது", en: "Write a kind note to someone" } },
  { key: "pongal-2027", date: "2027-01-15", ta: "பொங்கல்", en: "Pongal", decor: "pongal", kili: "sugarcane",
    goal: { emoji: "🌾", ta: "வாசலில் ஒரு கோலம் போடு", en: "Draw a kolam at the doorstep" } },
  { key: "ramzan-2027", date: "2027-03-10", ta: "ரம்ஜான்", en: "Ramzan", decor: "crescent", kili: "crescent",
    goal: { emoji: "🍲", ta: "ஒருவருடன் உணவைப் பகிர்ந்துகொள்", en: "Share a meal with someone" } },
  { key: "puthandu-2027", date: "2027-04-14", ta: "தமிழ்ப் புத்தாண்டு", en: "Tamil New Year", decor: "thoranam", kili: "jasmine",
    goal: { emoji: "📝", ta: "இந்த ஆண்டுக்கு ஒரு சின்ன உறுதிமொழி எழுது", en: "Write one small promise for the year" } },
  { key: "bakrid-2027", date: "2027-05-17", ta: "பக்ரீத்", en: "Bakrid", decor: "crescent", kili: "crescent",
    goal: { emoji: "🤝", ta: "அக்கம்பக்கத்தாருடன் ஒன்றைப் பகிர்", en: "Share something with a neighbour" } },
  { key: "aadiperukku-2027", date: "2027-08-03", ta: "ஆடிப்பெருக்கு", en: "Aadi Perukku", decor: "flowers", kili: "flower",
    goal: { emoji: "🪴", ta: "ஒரு செடிக்குத் தண்ணீர் ஊற்று", en: "Water a plant" } },
  { key: "vinayagar-2027", date: "2027-09-04", ta: "விநாயகர் சதுர்த்தி", en: "Vinayagar Chathurthi", decor: "modak", kili: "jasmine",
    goal: { emoji: "🌱", ta: "ஒரு புதிய சின்ன வேலையைத் தொடங்கு", en: "Start one small new thing" } },
  { key: "ayudha-2027", date: "2027-10-08", ta: "ஆயுத பூஜை", en: "Ayudha Pooja", decor: "thoranam", kili: "flower",
    goal: { emoji: "🧹", ta: "உன் புத்தகங்கள் / கருவிகளைச் சுத்தம் செய்", en: "Clean your books or tools" } },
  { key: "deepavali-2027", date: "2027-10-28", ta: "தீபாவளி", en: "Deepavali", decor: "lamps", kili: "lamp",
    goal: { emoji: "📞", ta: "ஒரு பெரியவரை அழைத்து வாழ்த்து சொல்", en: "Call an elder and wish them" } },
  { key: "karthigai-2027", date: "2027-12-11", ta: "கார்த்திகை தீபம்", en: "Karthigai Deepam", decor: "lamps", kili: "lamp",
    goal: { emoji: "🪔", ta: "மாலையில் ஒரு விளக்கேற்று", en: "Light a lamp in the evening" } },
  { key: "christmas-2027", date: "2027-12-25", ta: "கிறிஸ்துமஸ்", en: "Christmas", decor: "star", kili: "star",
    goal: { emoji: "🎁", ta: "ஒருவருக்கு அன்பான குறிப்பு எழுது", en: "Write a kind note to someone" } },
];

export function festivalWeek(f: Festival): { from: string; to: string } {
  return { from: addDays(f.date, -3), to: addDays(f.date, 3) };
}

export function activeFestival(today: string): Festival | null {
  return FESTIVALS.find((f) => {
    const w = festivalWeek(f);
    return today >= w.from && today <= w.to;
  }) ?? null;
}

export function upcomingFestivals(today: string, n = 12): (Festival & { inDays: number })[] {
  return FESTIVALS.filter((f) => festivalWeek(f).to >= today)
    .slice(0, n)
    .map((f) => ({ ...f, inDays: daysBetween(today, f.date) }));
}

/** The festival goal is a normal goal row while the festival week lasts. */
export function festivalGoalId(f: Festival) {
  return `fest:${f.key}`;
}
