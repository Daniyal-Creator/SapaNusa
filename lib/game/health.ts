export const MAX_HEALTH = 100;

const HIGH_HEALTH_ABOVE = 60;
const MEDIUM_HEALTH_ABOVE = 30;

export type HealthLevel = "high" | "medium" | "low";

export function getHealthLevel(health: number): HealthLevel {
  if (health > HIGH_HEALTH_ABOVE) return "high";
  if (health > MEDIUM_HEALTH_ABOVE) return "medium";
  return "low";
}
