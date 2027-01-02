export type RepoCategory =
  | "unclassified"
  | "client_project"
  | "internal_product"
  | "experiment"
  | "template";

export type RepoStatus =
  | "discovered"
  | "under_review"
  | "approved"
  | "hidden"
  | "archived";

export interface GitHubRepositoryRow {
  id: string;
  github_id: number;
  owner_login: string;
  name: string;
  full_name: string;
  description: string;
  readme_excerpt: string;
  primary_language: string;
  topics: string[];
  technologies: string[];
  html_url: string;
  deployment_url: string;
  visibility: "public" | "private" | "internal";
  is_archived: boolean;
  is_fork: boolean;
  repo_category: RepoCategory;
  client_name: string;
  project_status: RepoStatus;
  approved_for_portfolio: boolean;
  linked_project_id: string | null;
  pushed_at: string | null;
  last_synced_at: string;
  created_at: string;
  updated_at: string;
}

export interface GitHubSyncRunRow {
  id: string;
  account_login: string;
  mode: "public_api" | "oauth_token";
  repos_found: number;
  repos_upserted: number;
  status: "success" | "partial" | "failed";
  error_summary: string;
  created_at: string;
}

export const MARKETPLACE_CATEGORIES = [
  "AI Agents",
  "SaaS Applications",
  "Business Management Software",
  "CRM Systems",
  "ERP Systems",
  "Cybersecurity Tools",
  "Developer Tools",
  "Website Templates",
  "Mobile Applications",
  "Automation Workflows",
  "E-commerce Solutions",
  "Educational Technology",
] as const;

export type MarketplaceCategory = (typeof MARKETPLACE_CATEGORIES)[number];

export type PricingModel =
  | "free"
  | "paid"
  | "subscription"
  | "lifetime"
  | "enterprise";

export type ProductStage =
  | "Available"
  | "Beta"
  | "Pilot"
  | "In Development"
  | "Planned";

export interface MarketplaceProductRow {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  category: MarketplaceCategory;
  logo_url: string;
  screenshot_urls: string[];
  features: string[];
  supported_platforms: string[];
  technical_requirements: string;
  demo_url: string;
  docs_url: string;
  documentation_md: string;
  support_info: string;
  faq_items: Array<{ question: string; answer: string }>;
  changelog: Array<{ version: string; date: string; notes: string }>;
  version: string;
  pricing_model: PricingModel;
  license_type: string;
  price_inr_paise: number;
  price_usd_cents: number;
  billing_interval: "one_time" | "monthly" | "yearly" | "custom";
  product_stage: ProductStage;
  purchasable: boolean;
  download_storage_path: string;
  featured: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductReviewRow {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  title: string;
  body: string;
  verified_purchase: boolean;
  approved: boolean;
  created_at: string;
}

export interface CouponRow {
  id: string;
  code: string;
  discount_type: "percent" | "fixed_inr" | "fixed_usd";
  discount_value: number;
  max_redemptions: number | null;
  redemptions_count: number;
  active: boolean;
  expires_at: string | null;
  created_at: string;
}

export interface OrderRow {
  id: string;
  order_number: string;
  user_id: string;
  currency: "INR" | "USD";
  subtotal_minor: number;
  discount_minor: number;
  tax_minor: number;
  total_minor: number;
  coupon_code: string;
  provider: "none" | "free" | "razorpay" | "stripe";
  provider_order_id: string;
  provider_payment_id: string;
  status: "pending" | "paid" | "failed" | "refunded" | "cancelled";
  invoice_number: string;
  created_at: string;
}

export interface LicenseRow {
  id: string;
  license_key: string;
  user_id: string;
  product_id: string;
  order_id: string | null;
  license_type: string;
  status: "active" | "suspended" | "revoked" | "expired";
  max_activations: number;
  activations_count: number;
  expires_at: string | null;
  created_at: string;
}

export interface SubscriptionRow {
  id: string;
  user_id: string;
  product_id: string;
  provider: "razorpay" | "stripe";
  provider_subscription_id: string;
  billing_interval: "monthly" | "yearly";
  currency: "INR" | "USD";
  amount_minor: number;
  status: "active" | "trialing" | "past_due" | "cancelled" | "paused";
  current_period_end: string | null;
  created_at: string;
}

export interface SupportTicketRow {
  id: string;
  ticket_number: string;
  user_id: string;
  product_id: string | null;
  subject: string;
  priority: "low" | "normal" | "high" | "urgent";
  status: "open" | "in_progress" | "waiting_customer" | "resolved" | "closed";
  created_at: string;
  updated_at: string;
}

export interface TicketMessageRow {
  id: string;
  ticket_id: string;
  sender_id: string;
  is_staff: boolean;
  body: string;
  created_at: string;
}

export interface ClientRow {
  id: string;
  name: string;
  company_name: string;
  email: string;
  phone: string;
  country: string;
  project_name: string;
  delivery_status: "discovery" | "proposal" | "active" | "review" | "delivered" | "on_hold" | "archived";
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface ClientProposalRow {
  id: string;
  client_id: string;
  title: string;
  amount_minor: number;
  currency: "INR" | "USD";
  status: "draft" | "sent" | "accepted" | "declined" | "expired";
  summary: string;
  created_at: string;
}

export interface ClientInvoiceRow {
  id: string;
  client_id: string;
  invoice_number: string;
  amount_minor: number;
  currency: "INR" | "USD";
  status: "draft" | "issued" | "paid" | "overdue" | "cancelled";
  due_date: string | null;
  notes: string;
  created_at: string;
}

export interface ContentPostRow {
  id: string;
  content_type: "blog" | "case_study" | "doc" | "testimonial";
  title: string;
  slug: string;
  excerpt: string;
  body_md: string;
  author_name: string;
  seo_title: string;
  seo_description: string;
  published: boolean;
  published_at: string | null;
  created_at: string;
}

export interface AuthEventRow {
  id: string;
  user_id: string | null;
  event_type: string;
  severity: "info" | "warn" | "critical";
  details: Record<string, unknown>;
  created_at: string;
}

export interface TenantRow {
  id: string;
  name: string;
  slug: string;
  industry: string;
  currency: "INR" | "USD";
  gstin: string;
  owner_user_id: string;
  plan: "early_access" | "starter" | "growth" | "enterprise";
  created_at: string;
}
