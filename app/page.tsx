import HomeClient from "./HomeClient";
import { getAllThoughtsMeta, getThoughtMetaEs } from "@/lib/thoughts";

// Home: preloader APS → entrada con las dos puertas (Portfolio / Blog)
export default function Home() {
  const latest = getAllThoughtsMeta()[0] ?? null;
  const latestEs = latest ? getThoughtMetaEs(latest.slug) : null;
  return <HomeClient latestTitle={latest ? latest.title : null} latestTitleEs={latestEs ? latestEs.title : null} />;
}
