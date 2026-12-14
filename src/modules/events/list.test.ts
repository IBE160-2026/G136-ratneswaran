import { describe, expect, it } from "vitest";
import {
  daysUntil,
  draftPath,
  eventDateFormat,
  groupEvents,
  isPast,
  missingForPublish,
  type DraftProgress,
  type ListedEvent,
} from "./list";

const now = new Date("2026-10-19T12:00:00Z");
type Listed = ListedEvent & DraftProgress;
const event = (id: string, fields: Partial<Listed> = {}): Listed => ({
  id,
  name: id,
  starts_at: null,
  ends_at: null,
  time_zone: "Europe/Oslo",
  published_at: null,
  cancelled_at: null,
  event_type: null,
  unknown_answers: [],
  guests: [{ count: 0 }],
  ...fields,
});
const published = "2026-09-01T00:00:00Z";

describe("groupEvents", () => {
  it("returns two empty groups for no Events", () => {
    expect(groupEvents([], now)).toEqual({ upcoming: [], past: [] });
  });

  it("sorts upcoming by date with undated last, and past newest first with cancelled in past", () => {
    const { upcoming, past } = groupEvents(
      [
        event("undated-draft"),
        event("next-month", { starts_at: "2026-11-19T18:00:00Z", published_at: published }),
        event("next-week", { starts_at: "2026-10-26T18:00:00Z", published_at: published }),
        event("last-year", {
          starts_at: "2025-10-19T18:00:00Z",
          ends_at: "2025-10-19T22:00:00Z",
          published_at: published,
        }),
        event("cancelled-future", {
          starts_at: "2026-12-01T18:00:00Z",
          published_at: published,
          cancelled_at: published,
        }),
        event("undated-cancelled", { cancelled_at: published }),
        event("last-month", { starts_at: "2026-09-19T18:00:00Z", published_at: published }),
      ],
      now,
    );
    expect(upcoming.map((card) => card.id)).toEqual(["next-week", "next-month", "undated-draft"]);
    expect(past.map((card) => card.id)).toEqual([
      "cancelled-future",
      "last-month",
      "last-year",
      "undated-cancelled",
    ]);
  });

  it("keeps an Event in progress upcoming", () => {
    const running = event("running", {
      starts_at: "2026-10-19T10:00:00Z",
      ends_at: "2026-10-19T14:00:00Z",
    });
    expect(isPast(running, now)).toBe(false);
    expect(groupEvents([running], now).upcoming).toHaveLength(1);
  });

  it("gives an Event with no end 24 hours from its start", () => {
    const started = (hoursAgo: number) =>
      event("open-ended", {
        starts_at: new Date(now.getTime() - hoursAgo * 3_600_000).toISOString(),
      });
    expect(isPast(started(23), now)).toBe(false);
    expect(isPast(started(25), now)).toBe(true);
  });

  it("opens every uncancelled draft at setup, also a past one, and every other card at the home", () => {
    const { upcoming, past } = groupEvents(
      [
        event("draft", { starts_at: "2026-11-01T18:00:00Z" }),
        event("live", { starts_at: "2026-11-01T18:00:00Z", published_at: published }),
        event("past-draft", { starts_at: "2026-10-01T18:00:00Z" }),
        event("cancelled-draft", { starts_at: "2026-09-01T18:00:00Z", cancelled_at: published }),
      ],
      now,
    );
    expect(upcoming.map((card) => card.href)).toEqual(["/events/draft/setup", "/events/live"]);
    expect(past.map((card) => card.href)).toEqual([
      "/events/past-draft/setup",
      "/events/cancelled-draft",
    ]);
  });
});

describe("draftPath", () => {
  const draft = (fields: Partial<Listed>) => draftPath(event("d", { name: null, ...fields }));

  it("opens step 1 until the questionnaire is saved, even with a name", () => {
    expect(draft({})).toBe("/events/d/setup");
    expect(draft({ name: "Plan B" })).toBe("/events/d/setup");
  });

  it("counts a saved Not sure yet as an answered step 1", () => {
    expect(draft({ unknown_answers: ["event_type"] })).toBe("/events/d/setup/guests");
  });

  it("opens step 2 without guests, step 3 with guests, and the home once named", () => {
    expect(draft({ event_type: "birthday" })).toBe("/events/d/setup/guests");
    expect(draft({ event_type: "birthday", guests: [{ count: 2 }] })).toBe(
      "/events/d/setup/description",
    );
    expect(draft({ event_type: "birthday", name: "Lucas 40" })).toBe("/events/d");
  });
});

describe("eventDateFormat", () => {
  it("shows the date where the Event happens, not in UTC", () => {
    // 23:30 UTC on Monday is already Tuesday in Oslo.
    const date = new Date("2026-10-19T23:30:00Z");
    const format = (timeZone: string | null) =>
      new Intl.DateTimeFormat("en", eventDateFormat({ time_zone: timeZone })).format(date);
    expect(format("Europe/Oslo")).toBe("Tue, Oct 20, 2026");
    expect(format(null)).toBe("Mon, Oct 19, 2026");
  });
});

describe("missingForPublish", () => {
  const complete = {
    name: "Lucas 40",
    starts_at: "2027-06-01T16:00:00Z",
    ends_at: "2027-06-01T20:00:00Z",
    time_zone: "Europe/Oslo",
    language: "en",
  };

  it("finds nothing missing on a complete draft", () => {
    expect(missingForPublish(complete)).toEqual([]);
  });

  it("lists the missing fields in order", () => {
    expect(missingForPublish({ ...complete, language: null, name: null, ends_at: null })).toEqual([
      "name",
      "ends_at",
      "language",
    ]);
  });
});

describe("daysUntil", () => {
  it("counts calendar days in the Event's time zone, not 24-hour spans", () => {
    // 23:30 UTC on 1 May is already 2 May in Oslo.
    const now = new Date("2027-05-01T23:30:00Z");
    expect(daysUntil("2027-05-03T16:00:00Z", "Europe/Oslo", now)).toBe(1);
    expect(daysUntil("2027-05-03T16:00:00Z", null, now)).toBe(2);
    expect(daysUntil("2027-04-30T16:00:00Z", "Europe/Oslo", now)).toBe(-2);
  });
});
