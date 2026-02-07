import { prisma } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";

export async function ensureImageBearer() {
  const user = await currentUser();

  if (!user) return null;

  const email = user.emailAddresses[0]?.emailAddress;

  const bearer = await prisma.imageBearer.upsert({
    where: { email },
    update: {},
    create: {
      clerkUserId: user.id,
      email,
      displayName:
        `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() ||
        "Image Bearer",
    },
  });

  return bearer;
}
