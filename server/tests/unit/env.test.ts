describe("env config", () => {
  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    jest.resetModules();
    // Prevent dotenv from reloading real values (e.g. DATABASE_URL_TEST) from
    // the actual .env file over whatever this test sets on process.env.
    jest.mock("dotenv", () => ({ config: jest.fn() }));
    process.env = { ...ORIGINAL_ENV };
  });

  afterAll(() => {
    process.env = ORIGINAL_ENV;
  });

  it("does not require DATABASE_URL_TEST outside of NODE_ENV=test", () => {
    process.env.NODE_ENV = "production";
    delete process.env.DATABASE_URL_TEST;
    process.env.DATABASE_URL = "postgresql://user:pass@host:5432/db";
    process.env.JWT_ACCESS_SECRET = "access-secret";
    process.env.JWT_REFRESH_SECRET = "refresh-secret";
    process.env.ADMIN_SIGNUP_SECRET = "admin-secret";

    expect(() => require("../../src/config/env")).not.toThrow();
  });
});
