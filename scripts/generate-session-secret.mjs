/**
 * Creates a random, per-deployment session signing secret when the hosting
 * platform does not provide ADMIN_SESSION_SECRET.
 *
 * The file is git-ignored, so every fresh clone/build (e.g. each Vercel
 * deployment) gets its own secret that never lands in the repository.
 */
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const target = join(process.cwd(), "src/lib/generated-session-secret.ts");

if (existsSync(target)) {
  process.exit(0);
}

mkdirSync(dirname(target), { recursive: true });
const secret = randomBytes(48).toString("base64url");
writeFileSync(
  target,
  `// AUTO-GENERATED at build time. Do not commit.\nexport const GENERATED_SESSION_SECRET = ${JSON.stringify(secret)};\n`,
);
console.log("[generate-session-secret] created src/lib/generated-session-secret.ts");
