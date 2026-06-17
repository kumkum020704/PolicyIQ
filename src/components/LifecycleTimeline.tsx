import type { ComponentType, SVGProps } from "react";
import type { Policy } from "@/types/policy";
import { Card } from "./ui/Card";
import { GlossaryTerm } from "./GlossaryTerm";
import { WalletIcon, ClockIcon, ShieldIcon, FileIcon, CheckIcon } from "./icons";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

interface Stage {
  label: string;
  description: string;
  icon: Icon;
  accent?: boolean;
}

/** Buy → Waiting Period → Active → Claim → Settlement, derived per plan. */
export function LifecycleTimeline({ policy }: { policy: Policy }) {
  const waiting = policy.details.waitingPeriod.split(";")[0].trim();

  const stages: Stage[] = [
    { label: "Buy", description: "Pick the plan and pay your first premium.", icon: WalletIcon },
    { label: "Waiting Period", description: waiting, icon: ClockIcon },
    {
      label: "Active",
      description: "Cover is live — cashless and benefits available.",
      icon: ShieldIcon,
      accent: true,
    },
    { label: "Claim", description: "Raise a claim whenever you need to.", icon: FileIcon },
    {
      label: "Settlement",
      description: `Insurer assesses and pays out (${policy.claimSettlementRatio}% settled).`,
      icon: CheckIcon,
    },
  ];

  return (
    <Card title="Policy lifecycle">
      <p className="-mt-2 mb-5 text-sm text-ink-600">
        From purchase to payout. Note the{" "}
        <GlossaryTerm termKey="waiting period">waiting period</GlossaryTerm> before full cover begins.
      </p>
      <ol className="flex flex-col gap-6 sm:flex-row sm:gap-0">
        {stages.map((s, i) => {
          const Icon = s.icon;
          const last = i === stages.length - 1;
          return (
            <li key={s.label} className="relative flex flex-1 gap-4 sm:flex-col sm:items-center sm:gap-0 sm:text-center">
              {/* connector */}
              {!last && (
                <>
                  <span aria-hidden className="absolute left-[15px] top-9 h-[calc(100%-12px)] w-px bg-slate-200 sm:hidden" />
                  <span aria-hidden className="absolute left-1/2 top-4 hidden h-px w-full bg-slate-200 sm:block" />
                </>
              )}
              <span
                className={[
                  "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-4 ring-white",
                  s.accent ? "bg-trust-500 text-white" : "bg-brand-50 text-brand-600",
                ].join(" ")}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="sm:mt-2 sm:px-2">
                <p className="text-sm font-bold text-ink-900">{s.label}</p>
                <p className="mt-0.5 text-xs text-ink-600">{s.description}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
