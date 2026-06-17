import type { Policy } from "@/types/policy";
import type { ScoreBreakdown } from "@/utils/score";
import { explainPolicy } from "@/utils/recommend";
import { Card } from "./ui/Card";
import { SparkleIcon, CheckIcon } from "./icons";

/** Explainability panel — the reasons behind a plan's recommendation. */
export function WhyThisPlan({ policy, score }: { policy: Policy; score: ScoreBreakdown }) {
  const points = explainPolicy(policy, score);

  return (
    <Card
      title="Why this plan?"
      action={
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <SparkleIcon className="h-4 w-4" />
        </span>
      }
    >
      <ul className="space-y-3">
        {points.map((p) => (
          <li key={p.title} className="flex gap-3">
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-trust-500" />
            <div>
              <p className="text-sm font-semibold text-ink-900">{p.title}</p>
              <p className="text-sm text-ink-600">{p.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
