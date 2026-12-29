"use client";
import { useEffect, useState } from "react";

const format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Kolkata" });

/** Real time in India. Empty until the browser takes over, so server and client never disagree. */
export function Clock() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const tick = () => setNow(format.format(new Date()));
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, []);
  return <span className="tabular-nums">{now ? `${now} IST` : "--:--:-- IST"}</span>;
}
