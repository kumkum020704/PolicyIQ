"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  DEFAULT_ANSWERS,
  recommendForAnswers,
  type CoverageNeed,
  type FamilyStage,
  type Lifestyle,
  type WizardAnswers,
} from "@/utils/wizard";
import { formatINR } from "@/utils/format";
import { cn } from "@/utils/format";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { Button, buttonClasses } from "./ui/Button";
import { RecommendationCard } from "./RecommendationCard";
import {
  CloseIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  SparkleIcon,
  UserIcon,
  UsersIcon,
  WalletIcon,
  ShieldIcon,
  HeartIcon,
} from "./icons";

interface WizardProps {
  open: boolean;
  onClose: () => void;
}

const STEPS = ["Age", "Family", "Budget", "Coverage", "Health", "Lifestyle"];

const FAMILY_OPTIONS: { value: FamilyStage; label: string; hint: string }[] = [
  { value: "single", label: "Just me", hint: "Individual cover" },
  { value: "couple", label: "Me & partner", hint: "Two adults" },
  { value: "family", label: "Family with kids", hint: "Adults + children" },
  { value: "multigen", label: "Multi-generation", hint: "Including parents" },
];

const COVERAGE_OPTIONS: { value: CoverageNeed; label: string; hint: string }[] = [
  { value: "essential", label: "Essential", hint: "Core protection on a budget" },
  { value: "balanced", label: "Balanced", hint: "Solid all-round cover" },
  { value: "comprehensive", label: "Comprehensive", hint: "Maximum protection" },
];

const LIFESTYLE_OPTIONS: { value: Lifestyle; label: string }[] = [
  { value: "health", label: "Health-conscious" },
  { value: "traveller", label: "Frequent traveller" },
  { value: "vehicle", label: "Own a vehicle" },
  { value: "homeowner", label: "Own a home" },
];

export function RecommendationWizard({ open, onClose }: WizardProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<WizardAnswers>(DEFAULT_ANSWERS);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Focus trap + Esc + scroll lock + focus restore.
  useFocusTrap(dialogRef, open, onClose);

  const isResults = step === STEPS.length;
  const matches = useMemo(
    () => (isResults ? recommendForAnswers(answers, 3) : []),
    [isResults, answers],
  );

  if (!open) return null;

  const patch = (p: Partial<WizardAnswers>) => setAnswers((a) => ({ ...a, ...p }));
  const restart = () => {
    setAnswers(DEFAULT_ANSWERS);
    setStep(0);
  };

  return (
    <div className="fixed inset-0 z-[55] flex items-stretch justify-center bg-ink-900/50 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wizard-title"
        tabIndex={-1}
        className="flex w-full max-w-xl flex-col overflow-hidden bg-white shadow-drawer outline-none animate-scale-in sm:max-h-[90vh] sm:rounded-2xl"
      >
        {/* Header + progress */}
        <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
                <SparkleIcon className="h-4 w-4" />
              </span>
              <h2 id="wizard-title" className="text-base font-bold text-ink-900">
                Find My Ideal Plan
              </h2>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-500 transition-colors hover:bg-slate-100 hover:text-ink-900"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
          {!isResults && (
            <>
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-brand-600 transition-[width] duration-300"
                  style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                />
              </div>
              <p className="mt-2 text-xs font-medium text-ink-400">
                Step {step + 1} of {STEPS.length} · {STEPS[step]}
              </p>
            </>
          )}
        </div>

        {/* Body */}
        <div className="scroll-slim flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          {isResults ? (
            <div key="results" className="animate-scale-in">
              <div className="mb-4 text-center">
                <h3 className="text-lg font-bold text-ink-900">Your top matches</h3>
                <p className="mt-1 text-sm text-ink-500">
                  Based on your age, family, budget and priorities.
                </p>
              </div>
              <div className="space-y-4">
                {matches.map((m, i) => (
                  <RecommendationCard
                    key={m.policy.id}
                    policy={m.policy}
                    score={m.score}
                    reasons={m.reasons}
                    rank={i + 1}
                    onNavigate={onClose}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div key={step} className="animate-scale-in">
              <StepBody step={step} answers={answers} patch={patch} />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:px-6">
          {isResults ? (
            <>
              <Button variant="outline" onClick={restart}>
                Start over
              </Button>
              <Link href="/" onClick={onClose} className={buttonClasses({ variant: "secondary" })}>
                Browse all plans
              </Link>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
              >
                <ArrowLeftIcon className="h-4 w-4" /> Back
              </Button>
              <Button size="lg" onClick={() => setStep((s) => s + 1)}>
                {step === STEPS.length - 1 ? "See my matches" : "Continue"}
                <ArrowRightIcon className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StepBody({
  step,
  answers,
  patch,
}: {
  step: number;
  answers: WizardAnswers;
  patch: (p: Partial<WizardAnswers>) => void;
}) {
  switch (step) {
    case 0:
      return (
        <StepShell icon={<UserIcon className="h-5 w-5" />} title="How old are you?" subtitle="This shapes the cover and pricing that suit you.">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
            <p className="text-4xl font-bold tracking-tight text-ink-900">{answers.age}</p>
            <p className="text-xs font-medium text-ink-400">years</p>
            <input
              type="range"
              min={18}
              max={70}
              value={answers.age}
              onChange={(e) => patch({ age: Number(e.target.value) })}
              className="mt-4 w-full accent-brand-600"
              aria-label="Age"
            />
            <div className="flex justify-between text-[11px] text-ink-400">
              <span>18</span>
              <span>70</span>
            </div>
          </div>
        </StepShell>
      );
    case 1:
      return (
        <StepShell icon={<UsersIcon className="h-5 w-5" />} title="Who are you covering?" subtitle="We'll prioritise plans built for your household.">
          <OptionGrid>
            {FAMILY_OPTIONS.map((o) => (
              <OptionCard
                key={o.value}
                selected={answers.family === o.value}
                onClick={() => patch({ family: o.value })}
                label={o.label}
                hint={o.hint}
              />
            ))}
          </OptionGrid>
        </StepShell>
      );
    case 2:
      return (
        <StepShell icon={<WalletIcon className="h-5 w-5" />} title="What's your monthly budget?" subtitle="We'll favour plans that fit comfortably within it.">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
            <p className="text-4xl font-bold tracking-tight text-ink-900">
              {formatINR(answers.budget)}
            </p>
            <p className="text-xs font-medium text-ink-400">per month</p>
            <input
              type="range"
              min={100}
              max={2000}
              step={50}
              value={answers.budget}
              onChange={(e) => patch({ budget: Number(e.target.value) })}
              className="mt-4 w-full accent-brand-600"
              aria-label="Monthly budget"
            />
            <div className="flex justify-between text-[11px] text-ink-400">
              <span>{formatINR(100)}</span>
              <span>{formatINR(2000)}+</span>
            </div>
          </div>
        </StepShell>
      );
    case 3:
      return (
        <StepShell icon={<ShieldIcon className="h-5 w-5" />} title="How much coverage do you need?" subtitle="From essential protection to maximum peace of mind.">
          <div className="space-y-2.5">
            {COVERAGE_OPTIONS.map((o) => (
              <OptionRow
                key={o.value}
                selected={answers.coverage === o.value}
                onClick={() => patch({ coverage: o.value })}
                label={o.label}
                hint={o.hint}
              />
            ))}
          </div>
        </StepShell>
      );
    case 4:
      return (
        <StepShell icon={<HeartIcon className="h-5 w-5" />} title="Any existing health conditions?" subtitle="Helps us weight claim reliability and waiting periods.">
          <OptionGrid>
            <OptionCard selected={answers.conditions === "no"} onClick={() => patch({ conditions: "no" })} label="No" hint="No known conditions" />
            <OptionCard selected={answers.conditions === "yes"} onClick={() => patch({ conditions: "yes" })} label="Yes" hint="One or more conditions" />
          </OptionGrid>
        </StepShell>
      );
    case 5:
      return (
        <StepShell icon={<SparkleIcon className="h-5 w-5" />} title="Anything else we should know?" subtitle="Pick all that apply — these fine-tune your matches.">
          <OptionGrid>
            {LIFESTYLE_OPTIONS.map((o) => {
              const selected = answers.lifestyle.includes(o.value);
              return (
                <OptionCard
                  key={o.value}
                  selected={selected}
                  onClick={() =>
                    patch({
                      lifestyle: selected
                        ? answers.lifestyle.filter((x) => x !== o.value)
                        : [...answers.lifestyle, o.value],
                    })
                  }
                  label={o.label}
                />
              );
            })}
          </OptionGrid>
        </StepShell>
      );
    default:
      return null;
  }
}

function StepShell({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div>
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        {icon}
      </span>
      <h3 className="mt-3 text-xl font-bold tracking-tight text-ink-900">{title}</h3>
      <p className="mt-1 text-sm text-ink-500">{subtitle}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function OptionGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-3">{children}</div>;
}

function OptionCard({
  selected,
  onClick,
  label,
  hint,
}: {
  selected: boolean;
  onClick: () => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "rounded-2xl border p-4 text-left transition-all active:scale-[0.98]",
        selected
          ? "border-brand-500 bg-brand-50 ring-1 ring-brand-300"
          : "border-slate-200 bg-white hover:border-brand-200",
      )}
    >
      <p className={cn("text-sm font-bold", selected ? "text-brand-700" : "text-ink-900")}>
        {label}
      </p>
      {hint && <p className="mt-0.5 text-xs text-ink-400">{hint}</p>}
    </button>
  );
}

function OptionRow({
  selected,
  onClick,
  label,
  hint,
}: {
  selected: boolean;
  onClick: () => void;
  label: string;
  hint: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all active:scale-[0.99]",
        selected
          ? "border-brand-500 bg-brand-50 ring-1 ring-brand-300"
          : "border-slate-200 bg-white hover:border-brand-200",
      )}
    >
      <div>
        <p className={cn("text-sm font-bold", selected ? "text-brand-700" : "text-ink-900")}>
          {label}
        </p>
        <p className="mt-0.5 text-xs text-ink-400">{hint}</p>
      </div>
      <span
        className={cn(
          "flex h-5 w-5 items-center justify-center rounded-full border-2",
          selected ? "border-brand-600 bg-brand-600" : "border-slate-300",
        )}
      >
        {selected && <span className="h-2 w-2 rounded-full bg-white" />}
      </span>
    </button>
  );
}
