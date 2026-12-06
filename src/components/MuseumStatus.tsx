"use client";

import { useEffect, useState } from "react";

type Status = {
  open: boolean;
  label: string;
};

const WEEKDAYS: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function computeStatus(): Status {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());

  const weekday = parts.find((part) => part.type === "weekday")?.value ?? "Mon";
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
  const day = WEEKDAYS[weekday] ?? 1;
  const minutes = hour * 60 + minute;

  if (day === 5) {
    return { open: false, label: "Closed today — Friday" };
  }
  if (minutes < 10 * 60) {
    return { open: false, label: "Closed now — opens at 10:00 AM" };
  }
  if (minutes >= 17 * 60) {
    return { open: false, label: "Closed now — opens tomorrow at 10:00 AM" };
  }
  return { open: true, label: "Open now — closes at 5:00 PM" };
}

/** Live open/closed state for the ASI museum, shown in India Standard Time. */
export default function MuseumStatus() {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    const update = () => setStatus(computeStatus());
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const open = status?.open ?? false;

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-bold ${
        !status
          ? "border-white/20 bg-white/10 text-white/80"
          : open
            ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-200"
            : "border-amber-300/40 bg-amber-300/15 text-amber-200"
      }`}
      suppressHydrationWarning
    >
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full ${
          !status ? "bg-white/50" : open ? "animate-pulse bg-emerald-400" : "bg-amber-300"
        }`}
      />
      {status ? status.label : "Checking museum hours…"}
    </span>
  );
}
