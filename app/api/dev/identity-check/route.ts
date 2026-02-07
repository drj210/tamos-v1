import { ensureImageBearer } from "@/lib/db/ensureImageBearer";

export async function GET() {
  const bearer = await ensureImageBearer();

  return Response.json({
    status: bearer ? "IDENTITY_CONFIRMED" : "NO_AUTH_SESSION",
    bearer,
  });
}
