import { PrismaClient, CovenantState, CalibrationState } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {

  //////////////////////////////////////////////////////
  // Create the First ImageBearer (Steward)
  //////////////////////////////////////////////////////

  const steward = await prisma.imageBearer.upsert({
    where: { email: "steward@tamos.local" }, // change later if desired
    update: {},
    create: {
      clerkUserId: "genesis-steward",
      email: "steward@tamos.local",
      displayName: "Founding Steward",
      covenantState: CovenantState.ABIDING,
      calibration: CalibrationState.ATTACHED,
    },
  });

  //////////////////////////////////////////////////////
  // Create the First Tribe
  //////////////////////////////////////////////////////

  const tribe = await prisma.tribe.create({
    data: {
      name: "The Covenant House",
      stewardId: steward.id,
      members: {
        connect: { id: steward.id },
      },
    },
  });

  //////////////////////////////////////////////////////
  // Establish Covenant Readiness (optional but powerful)
  //////////////////////////////////////////////////////

  await prisma.recalibrationEvent.create({
    data: {
      bearerId: steward.id,
      truthAnchor: "John 15:5",
      decisionAxis: "Remain in the Vine",
      isTrue: true,
    },
  });

  console.log("🌿 Genesis planted successfully.");
  console.log("Steward ID:", steward.id);
  console.log("Tribe ID:", tribe.id);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
