import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ensureUser } from "@/lib/onboarding/ensureUser";
import { prisma } from "@/lib/db/prisma";

export default async function IntentPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const cu = await currentUser();
  const email = cu?.emailAddresses?.[0]?.emailAddress;
  if (!email) redirect("/sign-in");

  const dbUser = await ensureUser({
    clerkUserId: userId,
    email,
    displayName: cu?.firstName
      ? `${cu.firstName} ${cu.lastName ?? ""}`.trim()
      : cu?.username ?? null,
  });

  async function setIntent(formData: FormData) {
    "use server";

    const primaryPathway = String(formData.get("primaryPathway"));
    const primaryContext = String(formData.get("primaryContext"));

    const allowedPathways = ["DISCIPLESHIP", "MARKETPLACE"] as const;
    const allowedContexts = ["PERSONAL", "MINISTRY", "MARKETPLACE"] as const;

    if (!allowedPathways.includes(primaryPathway as any)) {
      throw new Error(`Invalid primaryPathway: ${primaryPathway}`);
    }

    if (!allowedContexts.includes(primaryContext as any)) {
      throw new Error(`Invalid primaryContext: ${primaryContext}`);
    }

    await prisma.profile.update({
      where: { id: dbUser.id },
      data: {
        primaryPathway: primaryPathway as any,
        primaryContext: primaryContext as any,
      },
    });

    redirect("/onboarding/assessment");
  }

  return (
    <main className="max-w-2xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-semibold">
        TaMOS Onboarding — Intent Discernment
      </h1>

      <p className="text-sm text-gray-600">
        We start by discerning your primary context and pathway. This helps TaMOS
        serve you with Scripture-first formation.
      </p>

      <form action={setIntent} className="space-y-6">
        <section className="space-y-2">
          <h2 className="font-medium">1) Primary pathway</h2>

          <label className="block">
            <input
              type="radio"
              name="primaryPathway"
              value="DISCIPLESHIP"
              defaultChecked
            />{" "}
            Christian Discipleship
          </label>

          <label className="block">
            <input
              type="radio"
              name="primaryPathway"
              value="MARKETPLACE"
            />{" "}
            Marketplace Development
          </label>
        </section>

        <section className="space-y-2">
          <h2 className="font-medium">2) Primary context</h2>

          <label className="block">
            <input
              type="radio"
              name="primaryContext"
              value="MARKETPLACE"
              defaultChecked
            />{" "}
            Marketplace
          </label>

          <label className="block">
            <input
              type="radio"
              name="primaryContext"
              value="MINISTRY"
            />{" "}
            Ministry
          </label>

          <label className="block">
            <input
              type="radio"
              name="primaryContext"
              value="PERSONAL"
            />{" "}
            Personal
          </label>
        </section>

        <section className="rounded-lg border p-4 space-y-2">
          <div className="text-sm font-medium">Scripture prompt</div>
          <div className="text-sm">John 1:38 — “What do you seek?”</div>
          <div className="text-xs text-gray-600">
            A: Attitude begins with honest desire.
          </div>
        </section>

        <button className="px-4 py-2 rounded bg-black text-white">
          Continue → Assessment
        </button>
      </form>
    </main>
  );
}
