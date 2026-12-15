import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { clinicA, clinicB } from "@/test/fixtures/clinics";
import { ClinicList } from "./clinic-schedule";

describe("ClinicList", () => {
  it("shows an empty schedule without a month heading", () => {
    const html = renderToStaticMarkup(<ClinicList clinics={[]} />);

    expect(html).toContain("No clinics are scheduled");
    expect(html).not.toContain("<h2");
  });

  it("keeps service order and displays the location and capacity of each clinic", () => {
    const html = renderToStaticMarkup(<ClinicList clinics={[clinicA, clinicB]} />);

    expect(html).toContain("2 clinics");
    expect(html).toContain(clinicA.name);
    expect(html).toContain(clinicB.name);
    expect(html.indexOf(clinicA.name)).toBeLessThan(html.indexOf(clinicB.name));
    for (const clinic of [clinicA, clinicB]) {
      expect(html).toContain(clinic.location);
      expect(html).toContain(`Up to ${clinic.capacity} swimmers`);
    }
  });

  it("uses the Pacific calendar month and adjusts the time for daylight saving", () => {
    const lateMarch = {
      ...clinicB,
      starts_at: "2027-04-01T01:00:00.000Z",
      ends_at: "2027-04-01T02:00:00.000Z",
    };
    const html = renderToStaticMarkup(<ClinicList clinics={[clinicA, lateMarch]} />);

    expect(html).toContain("March 2027");
    expect(html).not.toContain("April 2027");
    expect(html).toContain("10:00"); // March 7, 18:00 UTC is 10 AM PST.
    expect(html).toContain("6:00"); // April 1, 01:00 UTC is 6 PM PDT on March 31.
    expect(html).toMatch(/7:00\sPM/);
  });
});
