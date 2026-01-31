import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { prayerId, intercessorId } = await req.json();

  return prisma.prayerAssignment.create({
    data: {
      prayerId,
      intercessorId
    }
  });
}
