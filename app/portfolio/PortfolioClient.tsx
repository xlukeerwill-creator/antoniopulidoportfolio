"use client";
import Hero from "@/components/sections/Hero";

export default function PortfolioClient() {
  return (
    <main className="min-h-screen bg-bg-primary text-text-primary">
      <Hero startAnimation={true} instantVisible={false} />
    </main>
  );
}
