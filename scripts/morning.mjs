// Sends the morning Bible of Progress push. Run by .github/workflows/morning.yml
import fs from "node:fs";
import webpush from "web-push";

const SUB = "data/push-subscription.json";
if (!fs.existsSync(SUB)) { console.log("No subscription yet — skipping."); process.exit(0); }
const sub = JSON.parse(fs.readFileSync(SUB, "utf8"));
const bible = JSON.parse(fs.readFileSync("data/bible.json", "utf8"));

const items = [
  ...bible.statements.map(s => ({ title: "Identity", body: s, url: "./#bible" })),
  ...bible.chapters.flatMap(c => [c.core, ...c.points].map(p => ({ title: `${c.icon} ${c.title}`, body: p, url: `./#ch-${c.id}` })))
];
const day = Math.floor(Date.now() / 864e5);
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const stride = [11, 13, 17, 19, 23, 29].find(k => gcd(k, items.length) === 1) || 1; // visits every item, jumping chapters
const pick = items[(day * stride) % items.length];

webpush.setVapidDetails("mailto:noreply@example.com",
  "BBqBs3mGnaUp7D440oiugYsZbUnwqBVX66JFW1jBrzApsX0GKLPluCz08ptPl-QjeHXasT6BZOIszjuEOdX3mTg",
  process.env.VAPID_PRIVATE_KEY);

await webpush.sendNotification(sub, JSON.stringify(pick), { TTL: 6 * 3600 });
console.log("Sent:", pick.title, "—", pick.body);
