import { PROFILES, readSwipes, writeSwipes, isMatch, publicProfile } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function POST(req) {
  const { profileId, action } = await req.json().catch(() => ({}));
  const p = PROFILES.find(x => x.id === Number(profileId));
  if (!p) return Response.json({ error: "Profile not found" }, { status: 404 });
  if (!["like", "pass"].includes(action)) return Response.json({ error: "action must be like or pass" }, { status: 400 });
  const swipes = readSwipes();
  if (swipes[p.id]) return Response.json({ error: "Already swiped" }, { status: 409 });
  swipes[p.id] = action;
  writeSwipes(swipes);
  const match = isMatch(p, swipes);
  return Response.json({ match, profile: match ? publicProfile(p) : null });
}
