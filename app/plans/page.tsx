import PlansFlow from "@/components/PlansFlow";
import { isNiche, PLAN_REGISTRY } from "@/lib/plans";

// Pede o @, consulta o perfil na Apify e mostra a página de planos personalizada.
export default async function PlansPage({ searchParams }: { searchParams: Promise<{ niche?: string; u?: string }> }) {
  const { niche, u } = await searchParams;
  // só os campos públicos vão para o navegador
  const plans = PLAN_REGISTRY.map(({ slug, followers, price }) => ({ slug, followers, price }));

  return <PlansFlow plans={plans} initialNiche={isNiche(niche) ? niche : "aleatorio"} initialUsername={u} />;
}
