import { expect, it } from "vitest";
import { instantAt, timeZoneGroups, timeZoneLabel, validTimeZone, wallTime } from "./timezones";

const winter = new Date("2026-01-15T12:00:00Z");

it("labels a zone with its offset and city", () => {
  expect(timeZoneLabel("Europe/Berlin", winter)).toBe("(GMT+1) Berlin");
  expect(timeZoneLabel("America/Argentina/Buenos_Aires", winter)).toBe("(GMT-3) Buenos Aires");
  expect(timeZoneLabel("UTC", winter)).toBe("(GMT+0) UTC");
});

it("groups the zones by region", () => {
  const groups = timeZoneGroups(winter);
  const europe = groups.find((g) => g.region === "Europe")!;
  expect(europe.zones).toContainEqual({ value: "Europe/Berlin", label: "(GMT+1) Berlin" });
  expect(groups.every((g) => g.zones.length)).toBe(true);
});

it("accepts only known zones", () => {
  expect(validTimeZone("Europe/Berlin")).toBe(true);
  expect(validTimeZone("Mars/Base")).toBe(false);
  expect(validTimeZone(null)).toBe(false);
});

it("reads the wall time of an instant in a zone", () => {
  expect(wallTime("2026-12-01T22:30:05.000Z", "Europe/Berlin")).toBe("2026-12-01T23:30:05");
  expect(wallTime("2026-12-01T23:30:05.000Z", "Europe/Berlin")).toBe("2026-12-02T00:30:05");
  expect(wallTime("2026-07-01T00:00:00.000Z", "Asia/Kolkata")).toBe("2026-07-01T05:30:00");
  expect(wallTime("someday", "Europe/Berlin")).toBeUndefined();
});

it("turns a wall time in a zone into its instant", () => {
  expect(instantAt("2026-12-01T00:00:00", "Europe/Berlin")).toBe("2026-11-30T23:00:00.000Z");
  expect(instantAt("2026-07-01T00:00:00", "Europe/Berlin")).toBe("2026-06-30T22:00:00.000Z");
  expect(instantAt("2026-07-01T05:30:00", "Asia/Kolkata")).toBe("2026-07-01T00:00:00.000Z");
});

it("takes the later time where the clocks skip an hour, and the first where they repeat one", () => {
  // Berlin goes from 02:00 to 03:00 on 29 March 2026, and from 03:00 back to 02:00 on 25 October 2026.
  expect(instantAt("2026-03-29T02:30:00", "Europe/Berlin")).toBe("2026-03-29T01:30:00.000Z");
  expect(instantAt("2026-10-25T02:30:00", "Europe/Berlin")).toBe("2026-10-25T00:30:00.000Z");
  expect(instantAt("2026-10-25T03:00:00", "Europe/Berlin")).toBe("2026-10-25T02:00:00.000Z");
});
