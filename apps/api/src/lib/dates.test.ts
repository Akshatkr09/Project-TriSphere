import { describe, it, expect } from "vitest";
import { eachNight, parseDateOnly } from "./dates.js";

describe("date-only utilities",()=>{
  it("parses a valid date without timezone drift",()=>expect(parseDateOnly("2026-12-09").toISOString()).toBe("2026-12-09T00:00:00.000Z"));
  it("rejects impossible calendar dates",()=>expect(()=>parseDateOnly("2026-02-30")).toThrow());
  it("uses check-out as exclusive",()=>expect(eachNight(parseDateOnly("2026-12-09"),parseDateOnly("2026-12-11"))).toHaveLength(2));
  it("rejects malformed input",()=>expect(()=>parseDateOnly("09-12-2026")).toThrow());
});
