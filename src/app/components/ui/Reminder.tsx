"use client";
import { useLanguage } from "../../context/LanguageContext";

export default function Reminder({ title }: { title: string }) {
  const { ui } = useLanguage();
  return (
    <details>
      <summary className="text-green-800 underline">
        {ui("Calendar reminder")}
      </summary>
      <form
        className="mt-2 grid gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const when = new Date(
            String(new FormData(event.currentTarget).get("date")),
          );
          const stamp = (date: Date) =>
            date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
          const summary = title
            .replace(/[\\,;]/g, "\\$&")
            .replace(/[\r\n]/g, " ");
          const lines = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//FinGuide//Tasks//EN",
            "BEGIN:VEVENT",
            "UID:" + crypto.randomUUID() + "@finguide",
            "DTSTAMP:" + stamp(new Date()),
            "DTSTART:" + stamp(when),
            "DURATION:PT15M",
            "SUMMARY:" + summary,
            "BEGIN:VALARM",
            "TRIGGER:-PT15M",
            "ACTION:DISPLAY",
            "DESCRIPTION:FinGuide",
            "END:VALARM",
            "END:VEVENT",
            "END:VCALENDAR",
            "",
          ];
          const link = document.createElement("a");
          link.download = "finguide.ics";
          link.href = URL.createObjectURL(
            new Blob([lines.join("\r\n")], {
              type: "text/calendar;charset=utf-8",
            }),
          );
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        }}
      >
        <input
          type="datetime-local"
          required
          name="date"
          aria-label={ui("Calendar reminder")}
        />
        <button className="underline">{ui("Download calendar event")}</button>
      </form>
    </details>
  );
}
