import HomeLanding from "@/components/HomeLanding";
import { PLAN_REGISTRY } from "@/lib/plans";

export default function Home() {
  // só os campos públicos vão para o navegador
  const plans = PLAN_REGISTRY.map(({ slug, followers, price }) => ({ slug, followers, price }));
  return <HomeLanding plans={plans} />;
}
