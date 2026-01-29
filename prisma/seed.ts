import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Tracks
  const tracks = [
    { slug: "discipleship", name: "Spiritual Formation / Discipleship" },
    { slug: "leadership", name: "Leadership" },
    { slug: "family", name: "Family" },
    { slug: "parenting", name: "Parenting" },
    { slug: "mental-health", name: "Mental Health" },
    { slug: "physical-health", name: "Physical Health" },
    { slug: "ministry-growth", name: "Ministry Growth" },
  ];

  for (const t of tracks) {
    await prisma.track.upsert({
      where: { slug: t.slug },
      update: { name: t.name, isActive: true },
      create: { slug: t.slug, name: t.name, isActive: true },
    });
  }

  // Minimal short24 items (8 per domain)
  const version = "short24";

  const items = [
    // A — Attitude
    { domain: "A", prompt: "I approach God with humility and openness." },
    { domain: "A", prompt: "I trust God even when I feel uncertainty." },
    { domain: "A", prompt: "I surrender my plans to God’s leadership." },
    { domain: "A", prompt: "I receive correction without defensiveness." },
    { domain: "A", prompt: "I choose gratitude over complaint." },
    { domain: "A", prompt: "I pursue peace rather than winning arguments." },
    { domain: "A", prompt: "I show patience under pressure." },
    { domain: "A", prompt: "I respond with kindness when I feel wronged." },

    // B — Behavior
    { domain: "B", prompt: "I keep a consistent prayer rhythm." },
    { domain: "B", prompt: "I engage Scripture regularly (reading/study)." },
    { domain: "B", prompt: "I practice confession and repentance quickly." },
    { domain: "B", prompt: "I follow through on commitments." },
    { domain: "B", prompt: "I maintain healthy boundaries (time/attention)." },
    { domain: "B", prompt: "I serve others consistently (not occasionally)." },
    { domain: "B", prompt: "I practice Sabbath/rest intentionally." },
    { domain: "B", prompt: "I seek wise counsel when making decisions." },

    // C — Character (Gentleness, Faithfulness, Self-Control centered here)
    { domain: "C", prompt: "I demonstrate gentleness in conflict and correction." },
    { domain: "C", prompt: "I am faithful and reliable over time." },
    { domain: "C", prompt: "I practice self-control with words, appetites, and impulses." },
    { domain: "C", prompt: "I tell the truth even when it costs me." },
    { domain: "C", prompt: "I treat people with dignity and respect." },
    { domain: "C", prompt: "I resist hidden compromise and secret sin patterns." },
    { domain: "C", prompt: "I take responsibility rather than shifting blame." },
    { domain: "C", prompt: "Others can trust me with what matters." },
  ] as const;

  for (const it of items) {
    // If duplicates happen, ignore them (safe for reruns)
    await prisma.assessmentItem
      .create({
        data: {
          version,
          domain: it.domain as any,
          prompt: it.prompt,
          weight: 1.0,
          reverseCoded: false,
        },
      })
      .catch(() => {});
  }

  console.log("✅ Seed complete: tracks + short24 assessment items");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Seed failed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });