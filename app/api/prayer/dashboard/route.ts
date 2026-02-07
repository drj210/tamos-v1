import { prisma } from "@/lib/prisma";

export async function GET() {
  const prayers = await prisma.prayerRequest.findMany({
    where: { status: "OPEN" },
    orderBy: [{ urgency: "desc" }, { createdAt: "asc" }],
    take: 100
  });

  return Response.json({ prayers });
}
