import fs from "fs";
import path from "path";
import os from "os";

const names = ["Aanya","Riya","Meera","Ishita","Kavya","Tara","Naina","Sanya","Diya","Anika","Zoya","Pooja","Simran","Aditi","Mira","Nisha","Rhea","Sara","Tanvi","Veda","Arjun","Kabir","Rohan","Vihaan","Aarav","Dev","Ishaan","Neil","Yash","Karan","Samar","Aditya"];
const places = ["Delhi University","IIT Delhi","Jamia Millia Islamia","Gurgaon","Noida","Mumbai","Bengaluru","Pune","Hauz Khas, Delhi","Ashoka University","Christ University","Jaipur"];
const interestPool = ["Chai","Indie music","Trekking","Photography","Stand-up comedy","Chess","Football","Reading","Cooking","Film","Travel","Gaming","Yoga","Dance","Coffee","Startups","Poetry","Cricket","Street food","Sketching"];
const bios = ["Will rate your playlist honestly.","Looking for someone to split the fries with.","Weekend plan: anywhere with good chai.","Professional overthinker, amateur cook.","Ask me about my last trek.","Here for good conversation and better memes.","Can talk about films for hours.","Early riser, late-night snacker."];

// Deterministic seed. `likedYou` is server-only and is never sent to the client.
export const PROFILES = names.map((name, i) => ({
  id: i + 1, name, age: 19 + ((i * 7) % 10),
  photo: `https://picsum.photos/seed/coy${i + 1}/600/800`,
  bio: bios[i % bios.length], place: places[(i * 5) % places.length],
  interests: [0, 3, 7].map(k => interestPool[(i * 3 + k * 2) % interestPool.length]),
  likedYou: i % 3 !== 2,
}));

const FILE = process.env.VERCEL ? path.join(os.tmpdir(), "coy-state.json") : path.join(process.cwd(), "data", "state.json");

export function readSwipes() {
  try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return {}; }
}
export function writeSwipes(s) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(s));
}
export const publicProfile = ({ likedYou, ...rest }) => rest;
export const isMatch = (p, swipes) => swipes[p.id] === "like" && p.likedYou;
