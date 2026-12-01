import type { Metadata } from "next";
import PortfolioClient from "./PortfolioClient";

export const metadata: Metadata = {
  title: "Portfolio — Antonio Pulido Sáez",
  description: "Bridging law, business and technology.",
};

export default function PortfolioPage() {
  return <PortfolioClient />;
}
