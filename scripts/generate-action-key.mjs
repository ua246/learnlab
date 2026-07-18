import { createHash, randomBytes } from "node:crypto";

const key = randomBytes(32).toString("base64url");
const keyHash = createHash("sha256").update(key).digest("hex");

console.log("Give this access key to exactly one fictional demo user:");
console.log(key);
console.log("\nPut only this SHA-256 hash in LEARNLAB_ACTION_ACCESS_GRANTS:");
console.log(keyHash);
