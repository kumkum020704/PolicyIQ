import type { Policy } from "@/types/policy";
import { formatINR, formatINRCompact } from "@/utils/format";

/** Quick difference insights across the selected plans (premium/coverage/claim). */
export function CompareInsights({ policies }: { policies: Policy[] }) {
  if (policies.length < 2) return null;

  const by = <T,>(sel: (p: Policy) => number, dir: "min" | "max") =>
    [...policies].sort((a, b) => (dir === "min" ? sel(a) - sel(b) : sel(b) - sel(a)))[0];

  const cheapest = by((p) => p.monthlyPremium, "min");
  const priciest = by((p) => p.monthlyPremium, "max");
  const premiumGap = priciest.monthlyPremium - cheapest.monthlyPremium;
  const premiumPct = Math.round((premiumGap / priciest.monthlyPremium) * 100);

  const widest = by((p) => p.coverage, "max");
  const narrowest = by((p) => p.coverage, "min");
  const coverageGap = widest.coverage - narrowest.coverage;

  const bestClaim = by((p) => p.claimSettlementRatio, "max");
  const worstClaim = by((p) => p.claimSettlementRatio, "min");
  const claimGap = Math.round((bestClaim.claimSettlementRatio - worstClaim.claimSettlementRatio) * 10) / 10;

  const insights = [
    {
      label: "Premium difference",
      value: premiumGap === 0 ? "Same price" : `${formatINR(premiumGap)}/mo`,
      detail:
        premiumGap === 0
          ? "All selected plans cost the same."
          : `${cheapest.planName} is ${premiumPct}% cheaper than ${priciest.planName}.`,
      tone: "trust" as const,
    },
    {
      label: "Coverage difference",
      value: coverageGap === 0 ? "Same cover" : `${formatINRCompact(coverageGap)}`,
      detail:
        coverageGap === 0
          ? "Identical sum assured."
          : `${widest.planName} offers the most cover of the set.`,
      tone: "brand" as const,
    },
    {
      label: "Claim ratio difference",
      value: claimGap === 0 ? "Level" : `${claimGap} pts`,
      detail:
        claimGap === 0
          ? "Equally reliable on claims."
          : `${bestClaim.planName} settles the highest share of claims.`,
      tone: "violet" as const,
    },
  ];

  const TONES = {
    trust: "bg-trust-50 text-trust-700",
    brand: "bg-brand-50 text-brand-700",
    violet: "bg-violet-50 text-violet-700",
  };

  return (
    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
      {insights.map((i) => (
        <div key={i.label} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-card">
          <p className="text-[11px] font-bold uppercase tracking-wide text-ink-500">{i.label}</p>
          <p className={`mt-1 inline-flex rounded-md px-2 py-0.5 text-sm font-bold ${TONES[i.tone]}`}>
            {i.value}
          </p>
          <p className="mt-1.5 text-xs text-ink-600">{i.detail}</p>
        </div>
      ))}
    </div>
  );
}
