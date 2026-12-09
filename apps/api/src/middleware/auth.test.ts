import { describe, expect, it } from "vitest";
import { getBearerToken } from "./auth.js";

describe("getBearerToken", () => {
  it("extracts a bearer token from a standard authorization header", () => {
    expect(getBearerToken("Bearer abc.def.ghi")).toBe("abc.def.ghi");
  });

  it("accepts case-insensitive bearer prefixes and extra whitespace", () => {
    expect(getBearerToken("bearer   abc.def.ghi")).toBe("abc.def.ghi");
  });

  it("rejects missing, malformed, or empty authorization headers", () => {
    expect(getBearerToken(undefined)).toBeUndefined();
    expect(getBearerToken("")).toBeUndefined();
    expect(getBearerToken("Basic abc")).toBeUndefined();
    expect(getBearerToken("Bearer   ")).toBeUndefined();
  });
});
