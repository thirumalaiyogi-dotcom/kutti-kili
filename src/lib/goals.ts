import type { Role } from "./store";

export type GoalTemplate = {
  key: string;
  emoji: string;
  ta: string;
  en: string;
  timeOfDay: "morning" | "afternoon" | "evening" | "any";
};

export const GOAL_TEMPLATES: GoalTemplate[] = [
  { key: "water", emoji: "💧", ta: "8 டம்ளர் தண்ணீர்", en: "8 glasses of water", timeOfDay: "any" },
  { key: "walk", emoji: "🚶", ta: "10 நிமிட நடை", en: "10-minute walk", timeOfDay: "evening" },
  { key: "study", emoji: "📖", ta: "25 நிமிடம் கவனமாகப் படிப்பு", en: "25 minutes of focused study", timeOfDay: "any" },
  { key: "sleep", emoji: "🌙", ta: "11 மணிக்குள் தூக்கம்", en: "Asleep by 11 PM", timeOfDay: "evening" },
  { key: "callhome", emoji: "📞", ta: "அம்மா/அப்பாவுக்கு ஒரு போன்", en: "Call Amma or Appa", timeOfDay: "evening" },
  { key: "pray", emoji: "🪔", ta: "5 நிமிட அமைதி / பிரார்த்தனை", en: "5 quiet minutes or prayer", timeOfDay: "morning" },
  { key: "save50", emoji: "🪙", ta: "இன்று ₹50 சேமிப்பு", en: "Save ₹50 today", timeOfDay: "any" },
  { key: "lunch", emoji: "🍛", ta: "நேரத்துக்கு மதிய சாப்பாடு", en: "Lunch on time", timeOfDay: "afternoon" },
  { key: "accounts", emoji: "🧾", ta: "இன்றைய கணக்கை எழுது", en: "Write today's accounts", timeOfDay: "evening" },
  { key: "sun", emoji: "☀️", ta: "காலை வெயிலில் 10 நிமிடம்", en: "10 minutes of morning sun", timeOfDay: "morning" },
  { key: "metime", emoji: "🌿", ta: "எனக்கான 15 நிமிடம்", en: "15 minutes just for me", timeOfDay: "afternoon" },
  { key: "stretch", emoji: "🧘", ta: "5 நிமிடம் உடலை நீட்டு", en: "5-minute stretch", timeOfDay: "morning" },
  { key: "read", emoji: "📚", ta: "10 பக்கம் வாசிப்பு", en: "Read 10 pages", timeOfDay: "evening" },
  { key: "nophone", emoji: "📵", ta: "எழுந்ததும் 30 நிமிடம் போன் இல்லை", en: "No phone for 30 minutes after waking", timeOfDay: "morning" },
];

export const ROLE_SUGGESTIONS: Record<Role, string[]> = {
  student: ["study", "water", "sleep"],
  working: ["walk", "water", "lunch"],
  business: ["accounts", "save50", "walk"],
  home: ["metime", "walk", "callhome"],
};

export const MAX_GOALS = 5;

export function templateByKey(key: string) {
  return GOAL_TEMPLATES.find((g) => g.key === key);
}

/** Order templates so the role's suggestions come first. */
export function orderedTemplates(role: Role | null): GoalTemplate[] {
  const first = role ? ROLE_SUGGESTIONS[role] : [];
  return [
    ...first.map((k) => templateByKey(k)!),
    ...GOAL_TEMPLATES.filter((g) => !first.includes(g.key)),
  ];
}
