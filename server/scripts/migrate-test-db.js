// Applies pending Prisma migrations to the test database (DATABASE_URL_TEST),
// since `prisma migrate dev` only targets DATABASE_URL. Never prints the
// connection string: it's passed straight into the child process env.
const dotenv = require("dotenv");
const { spawnSync } = require("child_process");

dotenv.config();

const result = spawnSync("npx", ["prisma", "migrate", "deploy"], {
  stdio: "inherit",
  env: { ...process.env, DATABASE_URL: process.env.DATABASE_URL_TEST },
});

process.exit(result.status ?? 1);
