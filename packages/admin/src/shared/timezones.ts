/** The zone the device runs in. */
export const deviceTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** A zone the browser knows. Stored values MAY be stale or invalid, and `Intl` throws for them. */
export function validTimeZone(zone: string | null | undefined): zone is string {
  if (!zone) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/** `(GMT+1) Berlin`: the offset at `date` and the last part of the IANA name. */
export function timeZoneLabel(zone: string, date = new Date()) {
  // Engines print UTC as `GMT` or `GMT+0`.
  const offset = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "shortOffset" })
    .formatToParts(date)
    .find((part) => part.type === "timeZoneName")?.value;
  return `(${offset === "GMT" ? "GMT+0" : offset}) ${zone.split("/").at(-1)!.replaceAll("_", " ")}`;
}

/** Every zone of the browser, grouped by the first part of its IANA name. */
export function timeZoneGroups(date = new Date()) {
  const groups = new Map<string, { value: string; label: string }[]>();
  for (const zone of Intl.supportedValuesOf("timeZone")) {
    const region = zone.includes("/") ? zone.split("/")[0] : "Other";
    if (!groups.has(region)) groups.set(region, []);
    groups.get(region)!.push({ value: zone, label: timeZoneLabel(zone, date) });
  }
  return [...groups].map(([region, zones]) => ({ region, zones }));
}

/** The date and time a clock in `zone` shows at `instant`, as `2026-12-01T23:30:05`. `undefined` for no valid time. */
export function wallTime(instant: string | number | Date, zone: string): string | undefined {
  const date = new Date(instant);
  if (Number.isNaN(date.getTime())) return undefined;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    calendar: "iso8601",
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const { year, month, day, hour, minute, second } = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return `${year!.padStart(4, "0")}-${month}-${day}T${hour}:${minute}:${second}`;
}

const DAY = 86_400_000;

/**
 * The instant at which a clock in `zone` shows `wall` (`2026-12-01T12:00:00`), as an ISO time. Where the clocks skip
 * that time it is as much later as they skip, and where they repeat it, it is the first one.
 */
export function instantAt(wall: string, zone: string): string {
  const asUtc = Date.parse(`${wall}Z`);
  // The offset a day before and a day after covers a change of the clocks in between.
  const [before, after] = [asUtc - DAY, asUtc + DAY].map(
    (at) => asUtc - (Date.parse(`${wallTime(at, zone)}Z`) - at),
  ) as [number, number];
  const shows = (at: number) => Date.parse(`${wallTime(at, zone)}Z`) === asUtc;
  return new Date(!shows(before) && shows(after) ? after : before).toISOString();
}
