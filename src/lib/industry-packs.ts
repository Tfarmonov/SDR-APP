// Industry Packs — pre-built persona/objection/terminology sets that seed a new
// org's instance (spec §10). Keep these data-only so they can be edited freely.

export interface PackPersona {
  title: string;
  seniority: string;
  department: string;
  pain_points: string[];
  priorities: string[];
  buying_triggers: string[];
}

export interface IndustryPack {
  id: string;
  label: string;
  terminology: string[];
  compliance_note: string;
  tone: string;
  personas: PackPersona[];
  common_objections: { objection_text: string; category: string }[];
}

export const INDUSTRY_PACKS: Record<string, IndustryPack> = {
  govtech: {
    id: "govtech",
    label: "GovTech / Public Sector",
    terminology: ["RFP", "IFB", "cooperative contract", "sole source", "bid tabulation"],
    compliance_note: "Formal tone, no aggressive CTAs, reference cooperative purchasing.",
    tone: "formal",
    personas: [
      {
        title: "Procurement Director",
        seniority: "director",
        department: "Procurement",
        pain_points: ["Manual bid management", "Vendor response rates", "Compliance/audit risk"],
        priorities: ["Process efficiency", "Transparency", "Cost savings"],
        buying_triggers: ["New fiscal year budget", "Audit findings", "Cooperative contract renewal"],
      },
      {
        title: "IT Director",
        seniority: "director",
        department: "IT",
        pain_points: ["Legacy system integration", "Security/compliance", "Limited budget & staff"],
        priorities: ["Reliability", "Interoperability", "Vendor support"],
        buying_triggers: ["End-of-life systems", "Security mandate", "Modernization initiative"],
      },
      {
        title: "City/County Manager",
        seniority: "executive",
        department: "Administration",
        pain_points: ["Citizen service expectations", "Budget constraints", "Staff capacity"],
        priorities: ["Public accountability", "Service delivery", "Fiscal responsibility"],
        buying_triggers: ["Council mandate", "Public pressure", "Grant funding"],
      },
      {
        title: "Purchasing Agent",
        seniority: "individual_contributor",
        department: "Procurement",
        pain_points: ["High volume of solicitations", "Vendor outreach", "Tracking deadlines"],
        priorities: ["Speed", "Accuracy", "Documentation"],
        buying_triggers: ["Volume spikes", "Process complaints"],
      },
    ],
    common_objections: [
      { objection_text: "We have to go through an RFP process.", category: "timing" },
      { objection_text: "We're under contract with our current vendor.", category: "timing" },
      { objection_text: "There's no budget allocated for this fiscal year.", category: "budget" },
      { objection_text: "We need cooperative contract pricing.", category: "budget" },
    ],
  },
  b2b_saas: {
    id: "b2b_saas",
    label: "B2B SaaS (General)",
    terminology: ["ARR", "churn", "integration", "API", "SSO", "onboarding"],
    compliance_note: "Standard B2B, ROI-focused.",
    tone: "conversational",
    personas: [
      {
        title: "VP Engineering",
        seniority: "vp",
        department: "Engineering",
        pain_points: ["Tooling sprawl", "Developer productivity", "Reliability at scale"],
        priorities: ["Velocity", "Stability", "Cost per engineer"],
        buying_triggers: ["Team growth", "Outage", "New funding round"],
      },
      {
        title: "CTO",
        seniority: "executive",
        department: "Engineering",
        pain_points: ["Build vs buy", "Security posture", "Technical debt"],
        priorities: ["Scalability", "Security", "Strategic fit"],
        buying_triggers: ["Scaling pressure", "Security incident", "Board mandate"],
      },
      {
        title: "Head of Product",
        seniority: "director",
        department: "Product",
        pain_points: ["Slow time-to-market", "Lack of insights", "Roadmap pressure"],
        priorities: ["Speed to ship", "User insights", "Differentiation"],
        buying_triggers: ["Missed roadmap goals", "Competitive pressure"],
      },
      {
        title: "IT Buyer",
        seniority: "manager",
        department: "IT",
        pain_points: ["Vendor management", "Integration overhead", "Compliance"],
        priorities: ["Ease of rollout", "Support", "TCO"],
        buying_triggers: ["Renewal", "Consolidation initiative"],
      },
    ],
    common_objections: [
      { objection_text: "We're already using a competitor's tool.", category: "competitor" },
      { objection_text: "We don't have budget right now.", category: "budget" },
      { objection_text: "Now isn't a good time, check back next quarter.", category: "timing" },
      { objection_text: "I'm not the right person for this decision.", category: "authority" },
      { objection_text: "We're happy with how things are.", category: "status_quo" },
    ],
  },
  healthcare_it: {
    id: "healthcare_it",
    label: "Healthcare IT",
    terminology: ["EHR", "HIPAA", "interoperability", "HL7", "clinical workflow"],
    compliance_note: "HIPAA-compliant language, no PHI in examples.",
    tone: "formal",
    personas: [
      { title: "CIO", seniority: "executive", department: "IT", pain_points: ["System fragmentation", "Security/HIPAA", "Budget pressure"], priorities: ["Compliance", "Interoperability", "Uptime"], buying_triggers: ["Compliance audit", "EHR migration"] },
      { title: "CMIO", seniority: "executive", department: "Clinical", pain_points: ["Clinician burnout", "Documentation burden", "Workflow friction"], priorities: ["Clinical efficiency", "Adoption", "Patient outcomes"], buying_triggers: ["Burnout metrics", "Quality mandate"] },
      { title: "Director of HIM", seniority: "director", department: "Health Information", pain_points: ["Data integrity", "Release of information", "Coding accuracy"], priorities: ["Accuracy", "Compliance", "Throughput"], buying_triggers: ["Audit risk", "Backlog"] },
      { title: "Compliance Officer", seniority: "director", department: "Compliance", pain_points: ["Regulatory change", "Audit readiness", "Risk exposure"], priorities: ["Risk mitigation", "Documentation", "Training"], buying_triggers: ["New regulation", "Breach"] },
    ],
    common_objections: [
      { objection_text: "We can't risk anything that touches PHI.", category: "need" },
      { objection_text: "It has to integrate with our EHR.", category: "need" },
      { objection_text: "Compliance review takes months.", category: "timing" },
    ],
  },
  financial_services: {
    id: "financial_services",
    label: "Financial Services",
    terminology: ["SOC 2", "PCI-DSS", "audit trail", "regulatory", "fiduciary"],
    compliance_note: "Compliance-first messaging, risk mitigation framing.",
    tone: "formal",
    personas: [
      { title: "CTO", seniority: "executive", department: "Technology", pain_points: ["Legacy modernization", "Security", "Regulatory load"], priorities: ["Security", "Reliability", "Compliance"], buying_triggers: ["Regulatory change", "Modernization"] },
      { title: "CISO", seniority: "executive", department: "Security", pain_points: ["Threat surface", "Audit readiness", "Vendor risk"], priorities: ["Risk reduction", "Visibility", "Compliance"], buying_triggers: ["Incident", "Audit"] },
      { title: "Head of Compliance", seniority: "director", department: "Compliance", pain_points: ["Regulatory complexity", "Reporting", "Audit trails"], priorities: ["Auditability", "Accuracy", "Timeliness"], buying_triggers: ["New regulation", "Exam findings"] },
      { title: "VP Operations", seniority: "vp", department: "Operations", pain_points: ["Process inefficiency", "Manual reconciliation", "Cost"], priorities: ["Efficiency", "Accuracy", "Scalability"], buying_triggers: ["Cost pressure", "Volume growth"] },
    ],
    common_objections: [
      { objection_text: "Are you SOC 2 / PCI compliant?", category: "need" },
      { objection_text: "Our security review process is very long.", category: "timing" },
      { objection_text: "We can't move data outside our environment.", category: "need" },
    ],
  },
  edtech: {
    id: "edtech",
    label: "EdTech",
    terminology: ["LMS", "SIS", "student outcomes", "digital equity", "FERPA"],
    compliance_note: "FERPA compliance, equity-focused language.",
    tone: "warm",
    personas: [
      { title: "Superintendent", seniority: "executive", department: "Administration", pain_points: ["Budget", "Outcomes accountability", "Equity gaps"], priorities: ["Student outcomes", "Equity", "Fiscal stewardship"], buying_triggers: ["Board mandate", "Grant funding"] },
      { title: "Director of IT", seniority: "director", department: "IT", pain_points: ["Device management", "Integration", "Security/FERPA"], priorities: ["Reliability", "Interoperability", "Support"], buying_triggers: ["1:1 rollout", "Renewal"] },
      { title: "Curriculum Director", seniority: "director", department: "Curriculum", pain_points: ["Standards alignment", "Teacher adoption", "Data visibility"], priorities: ["Outcomes", "Adoption", "Alignment"], buying_triggers: ["Curriculum cycle", "Outcome gaps"] },
      { title: "Dean of Faculty", seniority: "director", department: "Faculty", pain_points: ["Faculty workload", "Engagement", "Retention"], priorities: ["Engagement", "Support", "Efficiency"], buying_triggers: ["Retention concerns"] },
    ],
    common_objections: [
      { objection_text: "Is it FERPA compliant?", category: "need" },
      { objection_text: "Our budget is set by the board annually.", category: "budget" },
      { objection_text: "Teachers are already overwhelmed with tools.", category: "status_quo" },
    ],
  },
  real_estate_tech: {
    id: "real_estate_tech",
    label: "Real Estate Tech",
    terminology: ["MLS", "CRM", "IDX", "lead routing", "transaction management"],
    compliance_note: "Agent productivity framing, commission-aware.",
    tone: "conversational",
    personas: [
      { title: "Broker/Owner", seniority: "executive", department: "Leadership", pain_points: ["Agent retention", "Lead conversion", "Tech stack cost"], priorities: ["Agent productivity", "Growth", "ROI"], buying_triggers: ["Agent churn", "Market shift"] },
      { title: "Director of Operations", seniority: "director", department: "Operations", pain_points: ["Process inconsistency", "Transaction errors", "Tool sprawl"], priorities: ["Efficiency", "Consistency", "Visibility"], buying_triggers: ["Scaling", "Errors"] },
      { title: "CTO", seniority: "executive", department: "Technology", pain_points: ["Integration with MLS/IDX", "Data quality", "Security"], priorities: ["Integration", "Reliability", "Data"], buying_triggers: ["Platform migration"] },
      { title: "Agent Success Lead", seniority: "manager", department: "Enablement", pain_points: ["Agent onboarding", "Adoption", "Lead follow-up"], priorities: ["Adoption", "Speed-to-lead", "Support"], buying_triggers: ["New agent cohort"] },
    ],
    common_objections: [
      { objection_text: "It needs to sync with our MLS.", category: "need" },
      { objection_text: "Agents won't adopt another tool.", category: "status_quo" },
      { objection_text: "Who pays for this, the brokerage or the agent?", category: "budget" },
    ],
  },
};

export function getPack(industry: string): IndustryPack {
  return INDUSTRY_PACKS[industry] || INDUSTRY_PACKS.b2b_saas;
}

export const INDUSTRY_OPTIONS = Object.values(INDUSTRY_PACKS).map((p) => ({ id: p.id, label: p.label }));
