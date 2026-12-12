/** The part of the day the courtyard shows. */
export type SkyPhase = "dawn" | "day" | "dusk" | "night";

/** Hour of the day (0-23, local) to the sky the courtyard paints. */
export function skyPhase(hour: number): SkyPhase {
  if (hour >= 5 && hour < 7) return "dawn";
  if (hour >= 7 && hour < 17) return "day";
  if (hour >= 17 && hour < 19) return "dusk";
  return "night";
}

/** Top and horizon colours of the sky for each phase. */
export const SKY: Record<SkyPhase, { top: string; low: string; ground: [string, string]; tint: number }> = {
  dawn: { top: "#f3a7a0", low: "#fde3bd", ground: ["#ebb27e", "#d98f5c"], tint: 0.08 },
  day: { top: "#7cc6ea", low: "#e6f5ef", ground: ["#efbb85", "#df9963"], tint: 0 },
  dusk: { top: "#6d5a9c", low: "#f7b37a", ground: ["#d99a6c", "#c27a50"], tint: 0.16 },
  night: { top: "#0e1838", low: "#2e3d6e", ground: ["#8a6a5a", "#6d5046"], tint: 0.42 },
};
