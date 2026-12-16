import { describe, it, expect } from "vitest";
import { titleEpoch } from "@/src/testing/dtos";
import { roleAt } from "./engagements";

const epoch = (text: string, from: string) => titleEpoch({ titleId: text, text, from });

describe("roleAt", () => {
  it("shows the title history oldest first", () => {
    expect(
      roleAt({
        institution: "Firefly AB",
        title: "Production Technician",
        titles: [
          epoch("Production Technician", "2021-04-15"),
          epoch("Intern", "2016-02-15"),
          epoch("", "2016-06-01"),
          epoch("Design Engineer", "2017-08-16"),
        ],
      })
    ).toBe("Intern → Design Engineer → Production Technician — Firefly AB");
  });

  it("falls back to the current title without a history", () => {
    expect(roleAt({ institution: "Strivo AB", title: "System Developer", titles: [] })).toBe(
      "System Developer — Strivo AB"
    );
    expect(roleAt({ institution: "Strivo AB", title: "Consultant" })).toBe("Consultant — Strivo AB");
  });

  it("shows only the institution without any title", () => {
    expect(roleAt({ institution: "KTH" })).toBe("KTH");
  });
});
