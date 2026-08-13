import bcrypt from "bcryptjs";

const password = process.argv[2];

if (!password) {
  console.error('Usage: npm run auth:hash -- "your-password"');
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
// Next.js expands $VAR in .env files — escape so bcrypt hashes survive loadEnvConfig.
const escaped = hash.replaceAll("$", "\\$");
console.log(escaped);
console.error("Paste into .env.local as:");
console.error(`ADMIN_PASSWORD_HASH=${escaped}`);
