/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  rootDir: ".",
  testMatch: ["<rootDir>/tests/**/*.test.ts"],
  // Integration tests share one real Postgres test database; running test
  // files in parallel workers lets one suite's cleanup (e.g. deleteMany)
  // race another suite's fixtures and fail with FK violations.
  maxWorkers: 1,
};
