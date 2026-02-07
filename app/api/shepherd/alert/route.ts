import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  const { id, status } = await req.json();

  const alert = await prisma.shepherdInboxItem.update({
    where: { id },
    data: { status }
  });

  return Response.json(alert);
}
