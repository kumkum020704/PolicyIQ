import { notFound } from "next/navigation";
import { POLICIES } from "@/data/policies";
import { getPolicy } from "@/utils/catalogue";
import { PolicyDetail } from "@/components/PolicyDetail";

/** Pre-render a static page for every policy in the catalogue. */
export function generateStaticParams() {
  return POLICIES.map((p) => ({ id: p.id }));
}

export function generateMetadata({ params }: { params: { id: string } }) {
  const policy = getPolicy(params.id);
  if (!policy) return { title: "Plan not found — PolicyIQ" };
  return {
    title: `${policy.planName} by ${policy.insurer} — PolicyIQ`,
    description: `${policy.type} plan: ${policy.claimSettlementRatio}% claim settlement, rated ${policy.rating}/5.`,
  };
}

export default function PolicyPage({ params }: { params: { id: string } }) {
  const policy = getPolicy(params.id);
  if (!policy) notFound();
  return <PolicyDetail policy={policy} />;
}
