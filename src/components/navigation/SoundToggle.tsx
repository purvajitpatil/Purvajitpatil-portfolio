"use client";
import { Volume2, VolumeX } from "lucide-react";
import { useSound } from "@/hooks/useSound";

export function SoundToggle({ className = "" }: { className?: string }) {
  const { enabled, toggle } = useSound();
  const Icon = enabled ? Volume2 : VolumeX;
  return (
    <button type="button" aria-pressed={enabled} onClick={toggle} className={`label flex min-h-11 items-center gap-2 transition-colors hover:text-cyan ${enabled ? "text-cyan" : "text-mute"} ${className}`}>
      <Icon size={16} strokeWidth={1.5} aria-hidden="true" />Sound {enabled ? "on" : "off"}
    </button>
  );
}
