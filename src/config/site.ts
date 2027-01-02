import type {
  BrandSettings,
  BusinessOsSettings,
  ContactSettings,
  HomepageSettings,
  SocialSettings,
} from "@/types/database";

export const DEFAULT_BRAND: BrandSettings = {
  name: "VYOM Websolutions",
  tagline: "Technology that moves your business forward.",
  founder_name: "Vipul Shrivastava",
  founder_role: "Founder & CEO",
  market_focus: "Indian MSMEs and startups",
  legal_notice:
    "VYOM Websolutions is an independent technology venture. No incorporation registration is claimed until confirmed.",
  office_note:
    "Remote-first across India. Verified office address will be published upon confirmation.",
};

export const DEFAULT_CONTACT: ContactSettings = {
  email: "",
  whatsapp_number: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, ""),
  phone_display: "",
  response_window: "Typically within 1–2 business days",
  availability: "Mon–Sat, IST (India Standard Time)",
};

export const DEFAULT_SOCIAL: SocialSettings = {
  linkedin: "",
  github: "",
  x: "",
  instagram: "",
  youtube: "",
};

export const DEFAULT_HOMEPAGE: HomepageSettings = {
  hero_heading: "Technology that moves your business forward.",
  hero_subheading:
    "We build intelligent digital experiences, AI-powered solutions and business software that help ambitious businesses grow.",
  announcement_enabled: false,
  announcement_text: "",
  announcement_href: "/products/businessos",
};

export const DEFAULT_BUSINESSOS: BusinessOsSettings = {
  name: "VYOM BusinessOS",
  tagline: "AI-powered business management platform built for Indian MSMEs.",
  stage: "In Development — Pilot Interest Open",
  summary:
    "One focused workspace uniting customer management, sales and billing, inventory visibility, business analytics, an AI business assistant, and WhatsApp-enabled workflows. Currently in active architecture and early development.",
  pilot_open: true,
  pilot_note:
    "Register your business profile to be considered for early pilot cohorts as modules become ready for real-world testing.",
  modules: [
    {
      key: "crm",
      title: "Customer Management",
      description:
        "Centralized customer directory, enquiry tracking, follow-up reminders, and interaction timelines.",
      status: "In Development",
    },
    {
      key: "billing",
      title: "Sales & Billing",
      description:
        "Quotations, GST-ready invoice structure, payment status logs, and customer ledgers.",
      status: "In Development",
    },
    {
      key: "inventory",
      title: "Inventory Tracking",
      description:
        "Stock levels, low-stock alerts, SKU grouping, and purchase/sales movement logs.",
      status: "Planned",
    },
    {
      key: "analytics",
      title: "Business Analytics",
      description:
        "Clear cash-flow views, sales trends, outstanding receivables, and operational summaries.",
      status: "Planned",
    },
    {
      key: "ai_assistant",
      title: "AI Business Assistant",
      description:
        "Natural-language queries over your own business records, drafted follow-ups, and daily digests.",
      status: "Planned",
    },
    {
      key: "whatsapp",
      title: "WhatsApp-Enabled Workflows",
      description:
        "Structured reminder handoffs, invoice sharing links, and approved template notifications.",
      status: "Planned",
    },
  ],
};

export interface ServiceDetail {
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  overview: string;
  icon: "globe" | "bot" | "workflow" | "code" | "shopping";
  deliverables: string[];
  benefits: Array<{ title: string; description: string }>;
  workflow: Array<{ step: string; title: string; description: string }>;
  faqs: Array<{ question: string; answer: string }>;
  enquiryServiceValue: string;
}

export const SERVICES: ServiceDetail[] = [
  {
    slug: "web-development",
    title: "Business Website Development",
    shortTitle: "Web Development",
    tagline: "Fast, credible websites engineered to earn trust and drive enquiries.",
    summary:
      "Business websites, custom web applications, and ongoing website maintenance crafted with modern performance, accessibility, and SEO foundations.",
    overview:
      "Your website is often the first impression a customer, supplier, or partner forms about your business. We design and engineer responsive websites, interactive web applications, and dependable maintenance plans tailored for Indian MSMEs and ambitious startups — built without bloated templates or unnecessary ongoing hosting costs.",
    icon: "globe",
    deliverables: [
      "Corporate & service-business websites",
      "Custom web applications & internal portals",
      "Landing pages engineered for campaigns",
      "Technical SEO, schema markup & Core Web Vitals",
      "Mobile-first responsive layouts & accessibility",
      "Website maintenance, security updates & backups",
    ],
    benefits: [
      {
        title: "Built for speed on Indian networks",
        description:
          "Lightweight static and edge-delivered architecture keeps pages fast across mid-range smartphones and mobile data connections.",
      },
      {
        title: "Structured to convert visitors",
        description:
          "Clear messaging hierarchy, scannable proof points, and frictionless enquiry flows replace confusing brochure layouts.",
      },
      {
        title: "Maintainable, zero-lock-in code",
        description:
          "Modern TypeScript, React, and Next.js foundations make future expansion predictable and affordable.",
      },
      {
        title: "Search-engine ready from day one",
        description:
          "Semantic HTML, unique metadata, XML sitemaps, clean URLs, and structured data come built in — not bolted on later.",
      },
    ],
    workflow: [
      {
        step: "01",
        title: "Discovery & Structure",
        description: "Map business goals, target buyers, required pages, and lead capture flows.",
      },
      {
        step: "02",
        title: "Design System & Wireframes",
        description: "Approve clear visual hierarchy, responsive breakpoints, and brand tone before engineering.",
      },
      {
        step: "03",
        title: "Engineering & Integration",
        description: "Build clean components, forms, SEO metadata, analytics hooks, and optional CMS/admin flows.",
      },
      {
        step: "04",
        title: "QA, Launch & Care",
        description: "Verify mobile responsiveness, accessibility, security headers, and deploy with optional maintenance.",
      },
    ],
    faqs: [
      {
        question: "Do you handle website maintenance after launch?",
        answer:
          "Yes. Ongoing maintenance covers dependency updates, content edits, uptime checks, form monitoring, and incremental feature improvements.",
      },
      {
        question: "Can we update contact details or portfolio items ourselves?",
        answer:
          "Yes. When paired with a Supabase-backed admin portal, authorized team members can manage projects, enquiries, and site settings without editing code.",
      },
      {
        question: "Will my website work smoothly on mobile phones?",
        answer:
          "Every layout is designed mobile-first and tested across narrow phone screens, tablets, and desktop viewports before handoff.",
      },
    ],
    enquiryServiceValue: "Business Website Development",
  },
  {
    slug: "ai-solutions",
    title: "AI Solutions & Chatbot Integrations",
    shortTitle: "AI Solutions",
    tagline: "Practical, grounded AI that answers questions and speeds up everyday work.",
    summary:
      "AI chatbot integrations, knowledge assistants, and structured AI workflows designed with guardrails, human handoffs, and cost discipline.",
    overview:
      "AI creates real business value only when it solves a concrete operational bottleneck safely. We design focused AI chatbot integrations, internal knowledge assistants, and document triage tools that stay grounded in your approved business content, respect data boundaries, and keep inference costs transparent for growing teams.",
    icon: "bot",
    deliverables: [
      "Website & support AI chatbot integrations",
      "Document search & internal knowledge assistants",
      "Lead qualification & FAQ triage flows",
      "Structured extraction from enquiries & forms",
      "Human-in-the-loop escalation paths",
      "API cost monitoring & prompt guardrails",
    ],
    benefits: [
      {
        title: "Grounded in your real content",
        description:
          "Responses reference your approved services, policies, and catalogs — with clear fallback behavior when unsure.",
      },
      {
        title: "Faster first-response experience",
        description:
          "Answer repetitive buyer questions around the clock while routing nuanced requests directly to your team.",
      },
      {
        title: "Security & privacy conscious",
        description:
          "API keys stay strictly server-side behind Edge Functions, and customer data is never placed in public client bundles.",
      },
      {
        title: "Budget-aware architecture",
        description:
          "Smart caching, concise prompts, and usage limits protect lean startup and MSME operating budgets.",
      },
    ],
    workflow: [
      {
        step: "01",
        title: "Use-Case Audit",
        description: "Identify repetitive queries or tasks where AI measurably saves time without hurting quality.",
      },
      {
        step: "02",
        title: "Data & Guardrail Design",
        description: "Prepare approved source documents, define escalation triggers, and set privacy boundaries.",
      },
      {
        step: "03",
        title: "Prototype & Evaluation",
        description: "Test against realistic customer questions, edge cases, and refusal scenarios before release.",
      },
      {
        step: "04",
        title: "Deployment & Tuning",
        description: "Integrate cleanly into your website or workflow and refine prompts from real usage feedback.",
      },
    ],
    faqs: [
      {
        question: "Will an AI chatbot invent pricing or policies?",
        answer:
          "We design strict system instructions, grounded retrieval, and clear escalation rules so uncertain answers route to your team instead of guessing.",
      },
      {
        question: "Are AI model API keys exposed in the browser?",
        answer:
          "Never. All model calls execute strictly inside protected server-side Edge Functions with rate limiting and secret management.",
      },
      {
        question: "Do we need a large budget to start with AI?",
        answer:
          "No. Most MSMEs start with a narrow, high-impact pilot — such as FAQ triage or enquiry summarization — before expanding further.",
      },
    ],
    enquiryServiceValue: "AI Chatbot Integrations",
  },
  {
    slug: "business-automation",
    title: "AI Workflow & Business Automation",
    shortTitle: "Business Automation",
    tagline: "Eliminate repetitive copy-paste work across leads, follow-ups, and operations.",
    summary:
      "AI workflow automation and business process automation connecting web forms, spreadsheets, CRMs, email alerts, and approval pipelines.",
    overview:
      "Growing teams lose hours every week copying leads between emails, spreadsheets, chat messages, and billing sheets. We map your operational workflows and build dependable automations that capture enquiries reliably, trigger follow-up tasks, summarize incoming requests, and keep records synchronized without manual chasing.",
    icon: "workflow",
    deliverables: [
      "Lead capture to CRM / sheet automation",
      "AI-assisted enquiry triage & summary routing",
      "Automated follow-up reminders & status updates",
      "Internal approval & reporting workflows",
      "Webhook & REST API integrations",
      "WhatsApp-ready workflow handoffs (with official setup)",
    ],
    benefits: [
      {
        title: "Fewer dropped enquiries",
        description:
          "Every form submission lands in one structured system with timestamped tracking and clear ownership.",
      },
      {
        title: "Consistent operational execution",
        description:
          "Repeatable checklists and reminders reduce reliance on memory across sales, fulfillment, and support.",
      },
      {
        title: "Modular, inspectable workflows",
        description:
          "Clean webhook handlers and audit logs make failures visible and easy to fix rather than silently losing data.",
      },
      {
        title: "Built to fit existing tools",
        description:
          "Automate around the spreadsheets, email providers, and SaaS tools your staff already knows before replacing them.",
      },
    ],
    workflow: [
      {
        step: "01",
        title: "Process Mapping",
        description: "Document every manual step, handoff delay, and duplicate data-entry point.",
      },
      {
        step: "02",
        title: "Integration Blueprint",
        description: "Select reliable low-cost triggers, retry logic, error alerts, and data ownership rules.",
      },
      {
        step: "03",
        title: "Build & Sandbox Testing",
        description: "Implement automations with realistic edge cases including malformed inputs and retries.",
      },
      {
        step: "04",
        title: "Rollout & Handover",
        description: "Document how each workflow runs, how to pause it, and monitor logs post-launch.",
      },
    ],
    faqs: [
      {
        question: "Do we need paid enterprise automation suites?",
        answer:
          "Often no. Lightweight Supabase Edge Functions, Postgres triggers, and well-structured webhooks handle most MSME workflows within free or low-cost tiers.",
      },
      {
        question: "What happens if a third-party service is temporarily down?",
        answer:
          "Core records are saved to the primary database first so data is never lost, and downstream alerts report clear failure statuses.",
      },
      {
        question: "Can you automate WhatsApp notifications?",
        answer:
          "Yes, once an official WhatsApp Business API account and approved message templates are configured by your business.",
      },
    ],
    enquiryServiceValue: "Business Process Automation",
  },
  {
    slug: "software-development",
    title: "Software & SaaS Product Development",
    shortTitle: "Software Development",
    tagline: "Secure, modular web software built for real business workflows and scale.",
    summary:
      "SaaS product development, custom web applications, admin dashboards, and database-backed operational systems engineered with strict security.",
    overview:
      "When off-the-shelf tools force awkward workarounds, custom software unlocks speed and clarity. We partner with founders and operations leaders to turn ideas into maintainable MVPs, internal dashboards, customer portals, and multi-user SaaS products — built on Postgres, Row Level Security, TypeScript, and clean API contracts.",
    icon: "code",
    deliverables: [
      "SaaS MVP architecture & full-stack build",
      "Role-based admin portals & dashboards",
      "PostgreSQL schema design & Row Level Security",
      "REST / Edge Function APIs & third-party integrations",
      "Authentication, audit logs & security hardening",
      "Deployment pipelines & technical documentation",
    ],
    benefits: [
      {
        title: "Security built into the database",
        description:
          "Row Level Security, role verification, and least-privilege access prevent cross-user data exposure by design.",
      },
      {
        title: "MVP discipline for lean budgets",
        description:
          "Focus engineering hours on core revenue and workflow value first so you validate early without burning capital.",
      },
      {
        title: "Clean architecture & documentation",
        description:
          "Typed codebases, SQL migrations, and setup guides ensure future developers can extend the product safely.",
      },
      {
        title: "Free-tier friendly cloud foundations",
        description:
          "Start lean on modern serverless hosting and managed Postgres, scaling infrastructure only when real traffic demands it.",
      },
    ],
    workflow: [
      {
        step: "01",
        title: "Product Scoping",
        description: "Define core user roles, critical journeys, data entities, and explicit MVP boundaries.",
      },
      {
        step: "02",
        title: "Schema & Security Design",
        description: "Model database tables, indexes, RLS policies, auth flows, and API boundaries upfront.",
      },
      {
        step: "03",
        title: "Iterative Milestones",
        description: "Ship working vertical slices so you can review real functionality early and often.",
      },
      {
        step: "04",
        title: "Testing, Docs & Deployment",
        description: "Run typechecks, builds, policy verification, and hand over deployment & admin documentation.",
      },
    ],
    faqs: [
      {
        question: "Do you help validate a SaaS idea before full development?",
        answer:
          "Yes. We recommend scoping a focused MVP with clear user flows and low operating overhead before investing in secondary modules.",
      },
      {
        question: "Who owns the source code and database?",
        answer:
          "Your engagement terms define ownership cleanly; projects are structured in dedicated GitHub repositories and cloud accounts you control.",
      },
      {
        question: "Can you build separate admin portals with role permissions?",
        answer:
          "Yes. Role-based authentication, protected admin routes, audit logs, and database-enforced RLS are standard parts of our engineering stack.",
      },
    ],
    enquiryServiceValue: "SaaS Product Development",
  },
  {
    slug: "ecommerce",
    title: "E-commerce Development",
    shortTitle: "E-commerce",
    tagline: "Streamlined online storefronts crafted for fast browsing and confident orders.",
    summary:
      "E-commerce storefronts, structured product catalogs, cart flows, order tracking integrations, and mobile-first retail experiences.",
    overview:
      "Modern buyers expect online stores to load instantly on phones, show accurate availability, and make ordering effortless. We build responsive e-commerce storefronts tailored for Indian D2C brands, retailers, and wholesalers — structured around clean catalog management, clear checkout readiness, and practical post-order workflows.",
    icon: "shopping",
    deliverables: [
      "Mobile-first storefront & category browsing",
      "Product catalog, variants & search/filter flows",
      "Cart & payment-gateway integration readiness",
      "WhatsApp & enquiry-assisted order workflows",
      "Admin catalog & order management dashboards",
      "SEO metadata for product & category pages",
    ],
    benefits: [
      {
        title: "Optimized for mobile shopping",
        description:
          "Clean imagery, fast navigation, and thumb-friendly actions reduce friction on smartphone screens.",
      },
      {
        title: "Ready for Indian payment workflows",
        description:
          "Architected to integrate official UPI/card gateways once your merchant credentials are verified and active.",
      },
      {
        title: "Flexible wholesale or D2C flows",
        description:
          "Support direct checkout, bulk quote requests, or hybrid catalog-plus-enquiry experiences.",
      },
      {
        title: "Easy catalog updates",
        description:
          "Update product titles, pricing, images, and availability cleanly without touching source code.",
      },
    ],
    workflow: [
      {
        step: "01",
        title: "Catalog & Sales Model",
        description: "Align product categories, pricing rules, tax requirements, and shipping/pickup flows.",
      },
      {
        step: "02",
        title: "Storefront UX",
        description: "Design clear discovery, filtering, product detail pages, and streamlined checkout screens.",
      },
      {
        step: "03",
        title: "Build & Integrations",
        description: "Implement catalog backend, cart state, admin tools, and verified gateway hooks when ready.",
      },
      {
        step: "04",
        title: "Launch & Optimization",
        description: "Verify mobile flows, SEO indexing, and prepare clear documentation for day-to-day store management.",
      },
    ],
    faqs: [
      {
        question: "Do you store customer card or UPI secrets?",
        answer:
          "Never. All sensitive payments should run exclusively through authorized PCI-compliant payment gateways using server-verified webhooks.",
      },
      {
        question: "Can we start with an enquiry-based catalog before online payments?",
        answer:
          "Yes. Many wholesalers and B2B suppliers launch with a searchable catalog and quote request flow while onboarding payment gateways in parallel.",
      },
      {
        question: "Can inventory tie into VYOM BusinessOS later?",
        answer:
          "That is part of our long-term product roadmap. Inventory tracking in BusinessOS is currently labeled as planned while core CRM and billing modules progress.",
      },
    ],
    enquiryServiceValue: "E-commerce Development",
  },
];

export interface IndustryDetail {
  slug: string;
  title: string;
  summary: string;
  challenges: string[];
  solutions: string[];
  businessOsFit: string;
  recommendedServices: string[];
}

export const INDUSTRIES: IndustryDetail[] = [
  {
    slug: "retail",
    title: "Retail & Wholesale",
    summary:
      "Helping neighborhood stores, multi-outlet retailers, and wholesale traders organize catalogs, billing, stock visibility, and digital enquiries.",
    challenges: [
      "Manual order tracking scattered across notebooks, spreadsheets, and chat threads",
      "Difficulty keeping product availability and customer follow-ups synchronized",
      "No clear view of fast-moving items, pending receivables, or repeat buyers",
      "Slow or outdated websites that miss local and mobile searchers",
    ],
    solutions: [
      "Fast mobile-first storefronts and searchable wholesale catalogs",
      "Structured enquiry capture with WhatsApp-ready follow-up handoffs",
      "Automated billing/quotation preparation workflows",
      "Early-access fit with VYOM BusinessOS customer and billing modules",
    ],
    businessOsFit:
      "Retail and wholesale operators are a primary focus group for VYOM BusinessOS pilot evaluations across customer records, sales/billing structure, and planned inventory alerts.",
    recommendedServices: ["ecommerce", "web-development", "business-automation"],
  },
  {
    slug: "manufacturing",
    title: "Manufacturing & Distribution",
    summary:
      "Practical digital catalogs, B2B RFQ workflows, distributor portals, and process automation for growing Indian manufacturers and suppliers.",
    challenges: [
      "Buyer RFQs arriving through unorganized emails and calls with slow turnaround",
      "Scattered product specifications, MOQ sheets, and quotation revisions",
      "Repetitive manual coordination between sales, dispatch, and billing teams",
      "Limited online visibility when buyers research reliable suppliers",
    ],
    solutions: [
      "Structured B2B product websites with specification sheets and RFQ forms",
      "Automated lead routing, status tracking, and follow-up reminders",
      "Custom internal portals for quotation and dispatch coordination",
      "AI-assisted enquiry triage to summarize incoming buyer requirements",
    ],
    businessOsFit:
      "Manufacturers and distributors benefit from structured customer directories, quotation logs, and planned inventory/receivable analytics inside BusinessOS.",
    recommendedServices: ["web-development", "software-development", "business-automation"],
  },
  {
    slug: "professional-services",
    title: "Professional Services",
    summary:
      "Modern digital presence, client intake workflows, AI FAQ assistants, and internal tracking systems for consultancies, clinics, agencies, and advisory firms.",
    challenges: [
      "Unstructured lead intake wasting senior team time on repetitive discovery questions",
      "Manual scheduling, status updates, and proposal follow-ups",
      "Websites that fail to communicate expertise clearly on mobile devices",
      "Fragmented client notes across multiple personal inboxes",
    ],
    solutions: [
      "Authority-building service websites with structured project intake forms",
      "Protected admin lead pipelines with statuses, notes, and follow-up dates",
      "Grounded AI assistants for common service FAQs and intake qualification",
      "Automated onboarding checklists and client communication templates",
    ],
    businessOsFit:
      "Service firms gain immediate value from BusinessOS's planned CRM timelines, billing logs, and AI-drafted follow-up workflows.",
    recommendedServices: ["web-development", "ai-solutions", "software-development"],
  },
];

export const DEVELOPMENT_PROCESS = [
  {
    step: "01",
    title: "Discovery",
    description:
      "Understand your business model, audience, bottlenecks, and realistic budget constraints before writing code.",
  },
  {
    step: "02",
    title: "Architecture & Design",
    description:
      "Define clean site structure, visual direction, database schema, and security boundaries upfront.",
  },
  {
    step: "03",
    title: "Build & Automate",
    description:
      "Ship responsive interfaces, backend workflows, and AI integrations in focused, reviewable milestones.",
  },
  {
    step: "04",
    title: "Verify & Launch",
    description:
      "Test mobile layouts, form validation, RLS policies, and performance headers before going live.",
  },
];

export const HOME_FAQS = [
  {
    question: "Who does VYOM Websolutions work with?",
    answer:
      "We focus primarily on Indian MSMEs, growing family businesses, independent service providers, and early-stage startups seeking practical, high-craft websites, automation, AI integrations, and business software.",
  },
  {
    question: "Is VYOM BusinessOS available for purchase today?",
    answer:
      "Not yet. VYOM BusinessOS is currently in active development. Core modules like customer management and billing structure are in progress, while inventory, analytics, AI assistant, and WhatsApp workflows are planned. Interested businesses can request early pilot consideration.",
  },
  {
    question: "Can we start with a small budget or single focused project?",
    answer:
      "Yes. We design architectures around lean, low-overhead cloud tiers so businesses can start with a well-scoped website, workflow automation, or MVP and expand only when value is proven.",
  },
  {
    question: "Is VYOM Websolutions an incorporated Private Limited company?",
    answer:
      "No incorporation claim is made until registration is officially completed and confirmed. VYOM Websolutions currently operates transparently as an independent technology venture led by Founder & CEO Vipul Shrivastava.",
  },
  {
    question: "How do I start a conversation about a project?",
    answer:
      "Use the Contact page enquiry form to share your goals, service interest, and rough timeline. Enquiries are stored privately inside our protected database and are never displayed publicly.",
  },
];

export const NAV_LINKS = [
  { label: "Services", href: "/services" },
  { label: "BusinessOS", href: "/products/businessos" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Industries", href: "/industries" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const SITE_STATIC_ROUTES = [
  "/",
  "/marketplace",
  "/solutions",
  "/ai-labs",
  "/developers",
  "/about",
  "/services",
  "/services/web-development",
  "/services/ai-solutions",
  "/services/business-automation",
  "/services/software-development",
  "/services/ecommerce",
  "/products",
  "/products/businessos",
  "/portfolio",
  "/industries",
  "/industries/retail",
  "/industries/manufacturing",
  "/industries/professional-services",
  "/contact",
  "/careers",
  "/privacy-policy",
  "/terms-and-conditions",
  "/refund-policy",
] as const;
