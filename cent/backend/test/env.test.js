import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { envSchema } from "../dist/config/env.js";

describe("backend environment configuration", () => {
  it("accepts an HTTPS origin in production", () => {
    const result = envSchema.safeParse({
      NODE_ENV: "production",
      CLIENT_ORIGIN: "https://app.cent.example",
    });
    assert.equal(result.success, true);
  });

  it("rejects HTTP origins in production", () => {
    const result = envSchema.safeParse({
      NODE_ENV: "production",
      CLIENT_ORIGIN: "http://app.cent.example",
    });
    assert.equal(result.success, false);
    if (!result.success) {
      assert.ok(result.error.issues.some((issue) =>
        issue.path.join(".") === "CLIENT_ORIGIN" && issue.message.includes("HTTPS"),
      ));
    }
  });

  it("rejects URLs that are not bare browser origins", () => {
    for (const CLIENT_ORIGIN of [
      "https://app.cent.example/path",
      "https://user:password@app.cent.example",
      "https://app.cent.example?debug=1",
      "ftp://app.cent.example",
    ]) {
      assert.equal(envSchema.safeParse({ CLIENT_ORIGIN }).success, false, CLIENT_ORIGIN);
    }
  });

  it("continues to allow a local HTTP origin outside production", () => {
    const result = envSchema.safeParse({
      NODE_ENV: "development",
      CLIENT_ORIGIN: "http://localhost:3000",
    });
    assert.equal(result.success, true);
  });
});
