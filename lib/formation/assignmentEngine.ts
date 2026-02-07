import { prisma } from "@/lib/prisma";

type AssignDiscipleshipPathwayInput = {
  userId: string;
  condition: string;
  band: string;
};

export async function assignDiscipleshipPathway({
  userId,
  condition,
  band
}: AssignDiscipleshipPathwayInput) {
  // If you already had logic here, paste it back under this comment.
  // For now, keep it safe and deterministic for the demo.

  const dateKey = new Date().toISOString().slice(0, 10);

  // Example assignment record for demo purposes (non-destructive)
  await prisma.assignment.create({
    data: {
      userId,
      dateKey,
      title: "Next step",
      prompt: `Condition: ${condition}. Band: ${band}. Take one simple obedience step today.`,
      stage: "FOUNDATION",
      completed: false
    }
  });

  return { ok: true };
}
