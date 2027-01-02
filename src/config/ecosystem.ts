export const ECOSYSTEM_BRAND = {
  platformName: "VYOM Digital Products",
  companyName: "VYOM Websolutions",
  tagline: "Build once. Deploy everywhere. Scale globally.",
  founder: "Vipul Shrivastava",
  role: "Founder & CEO",
  origin: "India",
  market: "Global",
  githubAccount: "vipulshrivastav710-blip",
} as const;

export const DIVISIONS = [
  {
    key: "products",
    name: "VYOM Products",
    href: "/products",
    eyebrow: "Division 01",
    summary:
      "Proprietary software and multi-tenant SaaS platforms engineered for long-term reliability, led by MSME BusinessOS.",
  },
  {
    key: "marketplace",
    name: "VYOM Marketplace",
    href: "/marketplace",
    eyebrow: "Division 02",
    summary:
      "Global digital product catalog for discovering, comparing, and licensing software, templates, AI agents, and workflows.",
  },
  {
    key: "solutions",
    name: "VYOM Solutions",
    href: "/solutions",
    eyebrow: "Division 03",
    summary:
      "Custom websites, e-commerce storefronts, enterprise portals, and full-stack software built for global teams.",
  },
  {
    key: "ai-labs",
    name: "VYOM AI Labs",
    href: "/ai-labs",
    eyebrow: "Division 04",
    summary:
      "Provider-independent AI assistants, support agents, documentation engines, and safe workflow automation.",
  },
  {
    key: "developers",
    name: "VYOM Developer Hub",
    href: "/developers",
    eyebrow: "Division 05",
    summary:
      "APIs, Edge Function patterns, RLS security blueprints, templates, and documentation for modern builders.",
  },
] as const;

export const AI_LABS_MODULES = [
  {
    key: "website-assistant",
    title: "AI Website Assistant",
    status: "Architecture Ready",
    description:
      "Grounded Q&A assistant answering visitor questions strictly from approved product and service docs.",
  },
  {
    key: "business-assistant",
    title: "AI Business Assistant",
    status: "In Development",
    description:
      "Natural-language summaries over tenant-isolated BusinessOS records, invoices, and operational notes.",
  },
  {
    key: "support-agent",
    title: "AI Customer Support Agent",
    status: "Planned",
    description:
      "First-line ticket triage and drafted replies with strict human escalation paths.",
  },
  {
    key: "docs-generator",
    title: "AI Documentation Generator",
    status: "Architecture Ready",
    description:
      "Turn READMEs, changelogs, and API outlines into structured onboarding and user documentation.",
  },
  {
    key: "workflow-automation",
    title: "AI Workflow Automation",
    status: "In Development",
    description:
      "Summarize incoming enquiries, extract structured intent, and route follow-ups automatically.",
  },
  {
    key: "code-assistant",
    title: "AI Code Assistant",
    status: "Architecture Ready",
    description:
      "Internal developer helper focused on TypeScript, SQL RLS reviews, and boilerplate refactoring.",
  },
  {
    key: "product-recommender",
    title: "AI Product Recommendation Engine",
    status: "Planned",
    description:
      "Match customer needs, budget, and stack directly to relevant Marketplace products or Solutions scopes.",
  },
] as const;

export const BUSINESSOS_FOUNDATION_MODULES = [
  { key: "dashboard", name: "Business Dashboard", status: "Foundation Ready" },
  { key: "customers", name: "Customer Management", status: "Foundation Ready" },
  { key: "inventory", name: "Inventory Management", status: "Foundation Ready" },
  { key: "sales", name: "Sales Management", status: "Foundation Ready" },
  { key: "purchases", name: "Purchase Management", status: "Foundation Ready" },
  { key: "invoices", name: "Invoice Management", status: "Foundation Ready" },
  { key: "expenses", name: "Expense Tracking", status: "Foundation Ready" },
  { key: "employees", name: "Employee Management", status: "Foundation Ready" },
  { key: "reports", name: "Reports & Analytics", status: "In Development" },
  { key: "ai_insights", name: "AI Business Insights", status: "Planned" },
  { key: "workflows", name: "Workflow Automation", status: "Foundation Ready" },
] as const;

export function formatMoneyMinor(minor: number, currency: "INR" | "USD"): string {
  const major = minor / 100;
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: major % 1 === 0 ? 0 : 2,
  }).format(major);
}
