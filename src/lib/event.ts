export const event = {
  bride: "Fathima Rinsha",
  groom: "Anjoom Irshad",
  brideParents: "Abdu Razakh Pulikkal & Failusath Razakh",
  groomParents: "Irshad PT & Febitha Irshad",
  dateLabel: "Saturday, 26 December 2026",
  timeLabel: "9:30 AM",
  hoursLabel: "9:30 AM–2:00 PM",
  start: "2026-12-26T09:30:00+05:30",
  end: "2026-12-26T14:00:00+05:30",
  timezone: "Asia/Kolkata",
  venue: "Rozia Convention Centre",
  location: "Kondotty",
  mapsUrl: "https://maps.app.goo.gl/GDiJjSg1tPteKMhU9",
  compliments: "Rania, Rubaa, Rahaa & Shahzad",
} as const;

export const announcement = {
  blessing: "WITH THE BLESSINGS OF ALLAH",
  invitation: "Together with their families, invite you to celebrate their Nikah.",
} as const;

export const coupleNames = `${event.bride} & ${event.groom}`;
export const bismillah = "In the name of Allah, the Most Gracious, the Most Merciful";
export const dua = "May Allah bless you both, shower His blessings upon you, and unite you in goodness.";

export function getCountdown(now: number) {
  const remaining = Math.max(0, Math.floor((Date.parse(event.start) - now) / 1000));
  return {
    days: Math.floor(remaining / 86400),
    hours: Math.floor((remaining % 86400) / 3600),
    minutes: Math.floor((remaining % 3600) / 60),
    seconds: remaining % 60,
    status: now < Date.parse(event.start) ? "upcoming" : now < Date.parse(event.end) ? "started" : "ended",
  };
}

function calendarDate(date: string) {
  return new Date(date).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function escapeIcs(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

// RFC 5545 content lines are folded at no more than 75 UTF-8 octets.
function foldLine(line: string) {
  const encoder = new TextEncoder();
  let current = "";
  const lines: string[] = [];
  for (const char of line) {
    if (encoder.encode(current + char).length > 75) {
      lines.push(current);
      current = " " + char;
    } else current += char;
  }
  lines.push(current);
  return lines.join("\r\n");
}

export function createCalendar(now = new Date()) {
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Golden Heritage//Nikah Invitation//EN",
    "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
    "UID:fathima-rinsha-anjoom-irshad-20261226@golden-heritage.invitation",
    `DTSTAMP:${calendarDate(now.toISOString())}`,
    `DTSTART:${calendarDate(event.start)}`, `DTEND:${calendarDate(event.end)}`,
    `SUMMARY:${escapeIcs(`Nikah Ceremony — ${coupleNames}`)}`,
    `LOCATION:${escapeIcs(`${event.venue}, ${event.location}`)}`,
    `DESCRIPTION:${escapeIcs(`Together with their families, ${coupleNames} request the pleasure of your presence and blessings at their Nikah ceremony. ${event.dateLabel}. ${event.hoursLabel} (${event.timezone}). Directions: ${event.mapsUrl}`)}`,
    "STATUS:CONFIRMED", "END:VEVENT", "END:VCALENDAR",
  ].map(foldLine).join("\r\n") + "\r\n";
}

export function whatsappUrl(pageUrl: string) {
  const message = `You are warmly invited to the Nikah of ${coupleNames}.\n${event.dateLabel}\nNikah Ceremony — ${event.timeLabel}\nEvent hours — ${event.hoursLabel} (${event.timezone})\n${event.venue}, ${event.location}\n\nYour presence and duas will make this occasion even more meaningful.\n${pageUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}