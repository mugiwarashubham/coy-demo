import { writeSwipes } from "@/lib/db";
export async function POST() { writeSwipes({}); return Response.json({ ok: true }); }
