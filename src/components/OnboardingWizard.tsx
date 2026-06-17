"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Command, ArrowRight, ArrowLeft, Plus, X, Loader2, Sparkles, Check } from "lucide-react";
import { api } from "@/lib/client";
import { useToast } from "@/components/Toast";
import { INDUSTRY_OPTIONS, INDUSTRY_PACKS } from "@/lib/industry-packs";

interface PersonaDraft { title: string; pain_points: string; selected: boolean; }
interface ProofDraft { customer_name: string; metric: string; context: string; }

const STEPS = ["Company", "Product", "Competitors", "Personas", "Proof", "Review"];

export function OnboardingWizard({ initialName, initialIndustry }: { initialName: string; initialIndustry: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [company, setCompany] = useState({
    name: initialName, website: "", industry: initialIndustry,
    elevator_pitch: "", value_props: "", pricing_model: "subscription",
  });
  const [competitors, setCompetitors] = useState<string[]>(["", ""]);
  const [personas, setPersonas] = useState<PersonaDraft[]>(() => packPersonas(initialIndustry));
  const [proofs, setProofs] = useState<ProofDraft[]>([{ customer_name: "", metric: "", context: "" }]);

  function packPersonas(industry: string): PersonaDraft[] {
    const pack = INDUSTRY_PACKS[industry] || INDUSTRY_PACKS.b2b_saas;
    return pack.personas.map((p, i) => ({ title: p.title, pain_points: p.pain_points.join(", "), selected: i < 3 }));
  }
  function onIndustryChange(ind: string) {
    setCompany((c) => ({ ...c, industry: ind }));
    setPersonas(packPersonas(ind));
  }

  async function submit() {
    setSubmitting(true);
    try {
      const payload = {
        company: {
          ...company,
          value_props: company.value_props.split("\n").map((s) => s.trim()).filter(Boolean),
        },
        competitors: competitors.filter((c) => c.trim()).map((name) => ({ name })),
        personas: personas.filter((p) => p.selected && p.title.trim()).map((p) => ({
          title: p.title, pain_points: p.pain_points.split(",").map((s) => s.trim()).filter(Boolean),
        })),
        proof_points: proofs.filter((p) => p.metric.trim()),
      };
      const res = await api<{ data: any }>("/api/onboarding", { method: "POST", json: payload });
      const d = res.data;
      toast(`Command center built — ${d.templates} templates, ${d.objections} objections, ${d.battlecards} battle cards${d.ai_source === "fallback" ? " (template engine)" : " (AI)"}`);
      router.push("/dashboard");
      router.refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
      setSubmitting(false);
    }
  }

  const canNext =
    step === 0 ? company.name.trim().length > 0 :
    step === 2 ? competitors.some((c) => c.trim()) :
    step === 3 ? personas.some((p) => p.selected) : true;

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-400 text-navy-950"><Command size={18} /></div>
          <div className="font-extrabold text-navy-50">Set up your command center</div>
        </div>

        {/* Stepper */}
        <div className="mb-6 flex items-center gap-1.5">
          {STEPS.map((s, i) => (
            <div key={s} className="flex flex-1 items-center gap-1.5">
              <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${i < step ? "bg-gold-400 text-navy-950" : i === step ? "border-2 border-gold-400 text-gold-300" : "border border-navy-700 text-navy-500"}`}>
                {i < step ? <Check size={14} /> : i + 1}
              </div>
              {i < STEPS.length - 1 && <div className={`h-0.5 flex-1 ${i < step ? "bg-gold-400" : "bg-navy-800"}`} />}
            </div>
          ))}
        </div>

        <div className="card p-6">
          <h2 className="mb-1 text-lg font-bold text-navy-50">{["Company basics", "Product & positioning", "Competitors", "Target personas", "Proof points", "Review & generate"][step]}</h2>
          <p className="mb-5 text-sm text-navy-400">{[
            "Tell us who you are.",
            "What you sell and why it's different.",
            "Who you compete against — we'll build battle cards.",
            "Who you sell to — we'll seed SPIN questions & templates.",
            "Customer wins we can turn into proof points.",
            "We'll generate a populated command center from this.",
          ][step]}</p>

          {step === 0 && (
            <div className="space-y-4">
              <Field label="Company name *"><input className="input" value={company.name} onChange={(e) => setCompany((c) => ({ ...c, name: e.target.value }))} /></Field>
              <Field label="Website"><input className="input" value={company.website} onChange={(e) => setCompany((c) => ({ ...c, website: e.target.value }))} placeholder="https://…" /></Field>
              <Field label="Industry"><select className="input" value={company.industry} onChange={(e) => onIndustryChange(e.target.value)}>{INDUSTRY_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select></Field>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <Field label="Elevator pitch"><textarea className="input min-h-[90px]" value={company.elevator_pitch} onChange={(e) => setCompany((c) => ({ ...c, elevator_pitch: e.target.value }))} placeholder="We help X do Y so they can Z." /></Field>
              <Field label="Value props (one per line)"><textarea className="input min-h-[90px]" value={company.value_props} onChange={(e) => setCompany((c) => ({ ...c, value_props: e.target.value }))} placeholder={"Faster onboarding\nLower cost\nBetter support"} /></Field>
              <Field label="Pricing model"><select className="input" value={company.pricing_model} onChange={(e) => setCompany((c) => ({ ...c, pricing_model: e.target.value }))}><option>freemium</option><option>subscription</option><option>usage</option><option>custom</option></select></Field>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-2">
              {competitors.map((c, i) => (
                <div key={i} className="flex gap-2">
                  <input className="input" value={c} onChange={(e) => setCompetitors((arr) => arr.map((x, j) => j === i ? e.target.value : x))} placeholder={`Competitor ${i + 1}`} />
                  {competitors.length > 1 && <button className="btn-ghost px-2" onClick={() => setCompetitors((arr) => arr.filter((_, j) => j !== i))}><X size={16} /></button>}
                </div>
              ))}
              {competitors.length < 5 && <button className="btn-outline" onClick={() => setCompetitors((a) => [...a, ""])}><Plus size={15} /> Add competitor</button>}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-2">
              {personas.map((p, i) => (
                <div key={i} className={`rounded-lg border p-3 ${p.selected ? "border-gold-400/50 bg-gold-400/5" : "border-navy-800"}`}>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={p.selected} onChange={(e) => setPersonas((arr) => arr.map((x, j) => j === i ? { ...x, selected: e.target.checked } : x))} />
                    <input className="input flex-1" value={p.title} onChange={(e) => setPersonas((arr) => arr.map((x, j) => j === i ? { ...x, title: e.target.value } : x))} />
                  </label>
                  {p.selected && <input className="input mt-2 text-sm" value={p.pain_points} onChange={(e) => setPersonas((arr) => arr.map((x, j) => j === i ? { ...x, pain_points: e.target.value } : x))} placeholder="Pain points, comma-separated" />}
                </div>
              ))}
              <button className="btn-outline" onClick={() => setPersonas((a) => [...a, { title: "", pain_points: "", selected: true }])}><Plus size={15} /> Add custom persona</button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              {proofs.map((p, i) => (
                <div key={i} className="card space-y-2 p-3">
                  <div className="flex gap-2">
                    <input className="input" value={p.metric} onChange={(e) => setProofs((arr) => arr.map((x, j) => j === i ? { ...x, metric: e.target.value } : x))} placeholder="Metric (e.g. 40% faster)" />
                    <input className="input" value={p.customer_name} onChange={(e) => setProofs((arr) => arr.map((x, j) => j === i ? { ...x, customer_name: e.target.value } : x))} placeholder="Customer (optional)" />
                  </div>
                  <textarea className="input text-sm" value={p.context} onChange={(e) => setProofs((arr) => arr.map((x, j) => j === i ? { ...x, context: e.target.value } : x))} placeholder="Context" />
                </div>
              ))}
              {proofs.length < 5 && <button className="btn-outline" onClick={() => setProofs((a) => [...a, { customer_name: "", metric: "", context: "" }])}><Plus size={15} /> Add proof point</button>}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-3 text-sm">
              <Summary label="Company" value={`${company.name} · ${INDUSTRY_OPTIONS.find((o) => o.id === company.industry)?.label}`} />
              <Summary label="Competitors" value={competitors.filter((c) => c.trim()).join(", ") || "—"} />
              <Summary label="Personas" value={personas.filter((p) => p.selected).map((p) => p.title).join(", ") || "—"} />
              <Summary label="Proof points" value={`${proofs.filter((p) => p.metric.trim()).length} entered`} />
              <div className="rounded-lg border border-gold-400/30 bg-gold-400/5 p-4 text-gold-100">
                <div className="mb-1 flex items-center gap-2 font-semibold"><Sparkles size={16} /> We'll generate</div>
                <p className="text-sm text-gold-200/80">Battle cards per competitor · email templates (cold + follow-up) per persona · SPIN questions per persona · objection handlers for your industry. All saved as drafts for your review.</p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <button className="btn-ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}><ArrowLeft size={16} /> Back</button>
          {step < STEPS.length - 1 ? (
            <button className="btn-primary" onClick={() => setStep((s) => s + 1)} disabled={!canNext}>Next <ArrowRight size={16} /></button>
          ) : (
            <button className="btn-primary" onClick={submit} disabled={submitting}>{submitting ? <><Loader2 size={16} className="animate-spin" /> Generating…</> : <><Sparkles size={16} /> Generate command center</>}</button>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="label">{label}</label>{children}</div>;
}
function Summary({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-4 border-b border-navy-800 pb-2"><span className="text-navy-400">{label}</span><span className="text-right text-navy-100">{value}</span></div>;
}
