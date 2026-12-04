import { PROFILES, readSwipes, isMatch, publicProfile } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  const swipes = readSwipes();
  return Response.json({ matches: PROFILES.filter(p => isMatch(p, swipes)).map(publicProfile) });
}
