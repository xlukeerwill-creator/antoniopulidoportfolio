"use client";
import { useState, useEffect, useLayoutEffect } from "react";
import dynamic from "next/dynamic";
import Gate from "@/components/gate/Gate";

const Preloader = dynamic(() => import("@/components/preloader/Preloader"), { ssr: false });

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// El preloader solo se ve una vez por visita
const VISIT_KEY = "aps-visited";
let preloaderShownThisSession = false;

function alreadyVisited() {
  if (preloaderShownThisSession) return true;
  try {
    return sessionStorage.getItem(VISIT_KEY) === "1";
  } catch {
    return false;
  }
}

interface Props {
  latestTitle: string | null;
}

export default function HomeClient({ latestTitle }: Props) {
  const [phase, setPhase] = useState<"pending" | "preloader" | "ready">("pending");

  useIsoLayoutEffect(() => {
    setPhase(alreadyVisited() ? "ready" : "preloader");
  }, []);

  const handlePreloaderComplete = () => {
    preloaderShownThisSession = true;
    try {
      sessionStorage.setItem(VISIT_KEY, "1");
    } catch {}
    setPhase("ready");
  };

  return (
    <main className="min-h-screen bg-bg-primary text-text-primary">
      {phase === "preloader" && <Preloader onComplete={handlePreloaderComplete} />}
      {phase === "ready" && <Gate latestTitle={latestTitle} />}
    </main>
  );
}
