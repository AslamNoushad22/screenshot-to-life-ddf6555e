import { describe, expect, it } from "vitest";
import { coupleNames, createCalendar, event, getCountdown, whatsappUrl } from "@/lib/event";

describe("Confirmed invitation rules", () => {
  it("preserves both names and parent relationships", () => {
    expect(event.bride).toBe("Fathima Rinsha");
    expect(event.groom).toBe("Anjoom Irshad");
    expect(event.brideParents).toBe("Abdu Razakh Pulikkal & Failusath Razakh");
    expect(event.groomParents).toBe("Irshad PT & Febitha Irshad");
    expect(event.compliments).toBe("Rania, Rubaa, Rahaa & Shahzad");
  });
  it("targets 26 December 2026 at 9:30 AM India time", () => {
    expect(event.timezone).toBe("Asia/Kolkata");
    expect(new Date(event.start).toISOString()).toBe("2026-12-26T04:00:00.000Z");
    expect(getCountdown(Date.parse("2026-12-25T03:00:00Z"))).toEqual({ days: 1, hours: 1, minutes: 0, seconds: 0, status: "upcoming" });
  });
  it("uses the confirmed 2 PM end and handles started and ended events", () => {
    expect(new Date(event.end).toISOString()).toBe("2026-12-26T08:30:00.000Z");
    expect(getCountdown(Date.parse("2026-12-26T04:00:00Z"))).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0, status: "started" });
    expect(getCountdown(Date.parse("2026-12-26T08:30:00Z"))).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0, status: "ended" });
  });
  it("preserves the exact venue and supplied directions destination", () => {
    expect(event.venue).toBe("Rozia Convention Centre");
    expect(event.location).toBe("Kondotty");
    expect(event.mapsUrl).toBe("https://maps.app.goo.gl/GDiJjSg1tPteKMhU9");
  });
  it("exports a valid folded calendar with UTC start, end and event information", () => {
    const calendar = createCalendar(new Date("2026-12-01T09:30:00Z"));
    const unfolded = calendar.replace(/\r\n /g, "");
    expect(unfolded).toContain("DTSTART:20261226T040000Z\r\n");
    expect(unfolded).toContain("DTEND:20261226T083000Z\r\n");
    expect(unfolded).toContain("SUMMARY:Nikah Ceremony — Fathima Rinsha & Anjoom Irshad");
    expect(unfolded).toContain("LOCATION:Rozia Convention Centre\\, Kondotty");
    expect(calendar.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0")).toBe(true);
    expect(calendar.endsWith("END:VEVENT\r\nEND:VCALENDAR\r\n")).toBe(true);
    for (const line of calendar.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });
  it("shares the actual page URL and confirmed event information", () => {
    const url = new URL(whatsappUrl("https://example.org/real-invitation"));
    const message = url.searchParams.get("text");
    expect(url.origin + url.pathname).toBe("https://wa.me/");
    expect(message).toContain(coupleNames);
    expect(message).toContain("Saturday, 26 December 2026");
    expect(message).toContain("9:30 AM");
    expect(message).toContain("Rozia Convention Centre, Kondotty");
    expect(message).toContain("https://example.org/real-invitation");
  });
});