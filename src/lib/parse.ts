/**
 * Understands short Tamil or English phrases for "+ சேர்":
 *   "நாளை 5 மணிக்கு டியூஷன்" -> tomorrow, 17:00, "டியூஷன்"
 *   "தினமும் காலை 6 மணிக்கு யோகா" -> daily, 06:00, "யோகா"
 *   "call amma tomorrow 7pm" -> tomorrow, 19:00, "call amma"
 */
import { addDays, weekday } from "./dates.ts";

export type ParsedTask = {
  title: string;
  date: string | null; // null = every day
  time: string | null; // "HH:MM"
  emoji: string;
};

const WEEKDAYS: [RegExp, number][] = [
  [/ஞாயிற்றுக்கிழமை|ஞாயிறு|sunday|\bsun\b/i, 0],
  [/திங்கட்கிழமை|திங்கள்|monday|\bmon\b/i, 1],
  [/செவ்வாய்க்கிழமை|செவ்வாய்|tuesday|\btue\b/i, 2],
  [/புதன்கிழமை|புதன்|wednesday|\bwed\b/i, 3],
  [/வியாழக்கிழமை|வியாழன்|thursday|\bthu\b/i, 4],
  [/வெள்ளிக்கிழமை|வெள்ளி|friday|\bfri\b/i, 5],
  [/சனிக்கிழமை|சனி|saturday|\bsat\b/i, 6],
];

const EMOJI: [RegExp, string][] = [
  [/டியூஷன்|படி|படிப்பு|tuition|study|exam|தேர்வு|class|வகுப்பு/i, "📖"],
  [/நட|walk|வாக்கிங்/i, "🚶"],
  [/போன்|call|அழை/i, "📞"],
  [/தண்ணீர்|water/i, "💧"],
  [/யோகா|yoga|stretch|உடற்பயிற்சி|exercise|gym/i, "🧘"],
  [/கோயில்|temple|பிரார்த்தனை|pray|church|சர்ச்|மசூதி|mosque|தொழுகை/i, "🪔"],
  [/சேமி|save|₹|ரூபாய்|பணம்|bank|வங்கி/i, "🪙"],
  [/மருந்து|medicine|tablet|மாத்திரை/i, "💊"],
  [/சாப்பா|சாப்பிடு|lunch|dinner|breakfast|உணவு/i, "🍛"],
  [/தூக்கம்|தூங்கு|sleep/i, "🌙"],
  [/வாசி|புத்தகம்|read|book/i, "📚"],
  [/கடை|shop|market|சந்தை|வாங்க/i, "🛍️"],
];

export function parseTask(input: string, today: string): ParsedTask {
  let text = ` ${input.trim()} `;
  let date: string | null = today;
  let time: string | null = null;

  const take = (re: RegExp) => {
    const m = text.match(re);
    if (m) text = text.replace(m[0], " ");
    return m;
  };

  // --- day ---
  if (take(/தினமும்|தினசரி|ஒவ்வொரு நாளும்|every\s*day|daily/i)) date = null;
  else if (take(/நாளை மறுநாள்|நாளன்னைக்கு|day after tomorrow/i)) date = addDays(today, 2);
  else if (take(/நாளைக்கு|நாளை|tomorrow|tmrw/i)) date = addDays(today, 1);
  else if (take(/இன்னைக்கு|இன்றைக்கு|இன்று|today/i)) date = today;
  else {
    for (const [re, dow] of WEEKDAYS) {
      if (take(re)) {
        const diff = (dow - weekday(today) + 7) % 7 || 7;
        date = addDays(today, diff);
        break;
      }
    }
  }

  // --- part of day ---
  let part: "am" | "noon" | "pm" | "night" | null = null;
  if (take(/காலையில்|காலை|morning|\bam\b|a\.m\./i)) part = "am";
  else if (take(/மதியம்|afternoon|noon/i)) part = "noon";
  else if (take(/சாயங்காலம்|மாலையில்|மாலை|evening/i)) part = "pm";
  else if (take(/இரவில்|இரவு|ராத்திரி|night/i)) part = "night";

  // --- clock time ---
  const m =
    take(/(\d{1,2})(?:[:.](\d{2}))?\s*(?:மணிக்கு|மணி)/) ??
    take(/(?:at\s*)?(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)/i) ??
    take(/\bat\s+(\d{1,2})(?:[:.](\d{2}))?\b/i) ??
    take(/\b(\d{1,2})[:.](\d{2})\b/);
  if (m) {
    let h = Number(m[1]);
    const min = Number(m[2] ?? 0);
    const ampm = (m[3] ?? "").toLowerCase().replace(/\./g, "");
    if (ampm === "pm" && h < 12) h += 12;
    else if (ampm === "am" && h === 12) h = 0;
    else if (!ampm && h <= 12) {
      if (part === "am") h = h === 12 ? 0 : h;
      else if (part === "noon") h = h < 6 ? h + 12 : h;
      else if (part === "pm" || part === "night") h = h < 12 ? h + 12 : h;
      // No hint: 1-6 is usually afternoon/evening (tuition at 5), 7-11 morning.
      else if (h >= 1 && h <= 6) h += 12;
    }
    if (h < 24 && min < 60) time = `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
  } else if (part) {
    time = { am: "07:00", noon: "13:00", pm: "18:00", night: "21:00" }[part];
  }

  const title = text
    .replace(/\s+(க்கு|ல்|இல்)\s+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s,.-]+|[\s,.-]+$/g, "")
    .trim();
  const emoji = EMOJI.find(([re]) => re.test(input))?.[1] ?? "✨";
  return { title, date, time, emoji };
}
