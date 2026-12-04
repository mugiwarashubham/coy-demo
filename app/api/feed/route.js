import { PROFILES, readSwipes, publicProfile } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  const swipes = readSwipes();
  return Response.json({ profiles: PROFILES.filter(p => !swipes[p.id]).map(publicProfile) });
}
