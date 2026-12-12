/** The part of the day the courtyard shows. */
export type SkyPhase = "dawn" | "day" | "dusk" | "night";

/** Hour of the day (0-23, local) to the sky the courtyard paints. */
export function skyPhase(hour: number): SkyPhase {
  if (hour >= 5 && hour < 7) return "dawn";
  if (hour >= 7 && hour < 17) return "day";
  if (hour >= 17 && hour < 19) return "dusk";
  return "night";
}
