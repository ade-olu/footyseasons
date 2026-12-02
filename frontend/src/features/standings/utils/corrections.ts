import type { TableCorrection } from "@/types/api";
import { countLabel } from "@/utils/plural";

// "8 points deducted", "3 goals not counted", "3 goals conceded not counted"
export function correctionNote({
  points,
  goalsFor,
  goalsAgainst,
}: TableCorrection) {
  const notes = [];
  if (points < 0) notes.push(`${countLabel(-points, "point")} deducted`);
  if (goalsFor < 0) notes.push(`${countLabel(-goalsFor, "goal")} not counted`);
  if (goalsAgainst < 0) {
    notes.push(`${countLabel(-goalsAgainst, "goal")} conceded not counted`);
  }
  return notes.join(", ");
}
