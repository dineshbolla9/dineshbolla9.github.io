import { describe, expect, it } from "vitest";
import { isSpam, validateContact } from "@/lib/contact";

const ok = { name: "Ada Lovelace", email: "ada@example.org", org: "", message: "I would like to talk about a data placement.", website: "" };

describe("validateContact", () => {
  it("accepts a complete message", () => expect(validateContact(ok)).toEqual({}));
  it("flags a short name, bad email and short message", () => {
    const e = validateContact({ ...ok, name: "A", email: "nope", message: "hi" });
    expect(Object.keys(e).sort()).toEqual(["email", "message", "name"]);
  });
  it("rejects an over-long message", () => expect(validateContact({ ...ok, message: "x".repeat(4001) }).message).toMatch(/4,000/));
  it("organisation is optional", () => expect(validateContact({ ...ok, org: "" }).org).toBeUndefined());
});

describe("isSpam", () => {
  it("blocks a filled honeypot", () => expect(isSpam({ website: "http://spam" }, 60000)).toBe(true));
  it("blocks an instant submit", () => expect(isSpam({ website: "" }, 300)).toBe(true));
  it("allows a normal submit", () => expect(isSpam({ website: "" }, 9000)).toBe(false));
});
