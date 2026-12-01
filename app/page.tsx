import HomeClient from "./HomeClient";
import { getAllThoughtsMeta } from "@/lib/thoughts";

// Home: preloader APS → entrada con las dos puertas (Portfolio / Blog)
export default function Home() {
  const latest = getAllThoughtsMeta()[0] ?? null;
  return <HomeClient latestTitle={latest ? latest.title : null} />;
}
