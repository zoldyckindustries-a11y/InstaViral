import type { Metadata } from "next";
import QuizFlow from "@/components/QuizFlow";
import { BRAND } from "@/lib/brand";
import { PLAN_REGISTRY } from "@/lib/plans";

export const metadata: Metadata = {
  title: `${BRAND.name} — 60-Second Instagram Growth Quiz`,
  description:
    "Answer 5 quick questions, preview your profile growth and unlock a personalized Instagram follower plan in 60 seconds. No password required.",
};

export default function QuizPage() {
  // só os campos públicos vão para o navegador
  const plans = PLAN_REGISTRY.map(({ slug, followers, price }) => ({ slug, followers, price }));
  return <QuizFlow plans={plans} />;
}
