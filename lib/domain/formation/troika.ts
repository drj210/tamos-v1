// /lib/formation/troika.ts

import type { Distress, Isolation, TroikaScores } from "@/lib/types/types";
import { clamp } from "./utils";

export function calculateTroikaScoresV2(
  identityStability: number,
  distress: Distress,
  isolation: Isolation
): TroikaScores {
  let attitude = identityStability;
  if (isolation === "yes") attitude -= 2;
  if (isolation === "maybe") attitude -= 1;
  attitude = clamp(attitude, 0, 10);

  let distressPenalty = 0;
  if (distress === "mild") distressPenalty = 1;
  if (distress === "moderate") distressPenalty = 3;
  if (distress === "severe") distressPenalty = 5;

  let behavior = identityStability - distressPenalty;
  behavior = clamp(behavior, 0, 10);

  let character = Math.round((attitude + behavior) / 2);
  character = clamp(character, 0, 10);

  let overall = Math.round((attitude + behavior + character) / 3);
  overall = clamp(overall, 0, 10);

  if (identityStability > 0) {
    attitude = Math.max(attitude, 1);
    behavior = Math.max(behavior, 1);
    character = Math.max(character, 1);
    overall = Math.max(overall, 1);
  }

  return { attitude, behavior, character, overall };
}