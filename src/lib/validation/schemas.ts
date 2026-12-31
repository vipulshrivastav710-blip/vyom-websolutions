import { z } from "zod";

export const LEAD_STATUSES = [
  "New",
  "Contacted",
  "Qualified",
  "Proposal Sent",
  "Converted",
  "Lost",
] as const;

export const PILOT_STATUSES = [
  "New",
  "Reviewed",
  "Invited",
  "Active Pilot",
  "Deferred",
] as const;

export const MESSAGE_STATUSES = [
  "Unread",
  "Read",
  "Replied",
  "Archived",
] as const;

export const SERVICE_OPTIONS = [
  "Business Website Development",
  "E-commerce Development",
  "Custom Web Applications",
  "AI Chatbot Integrations",
  "AI Workflow Automation",
  "Business Process Automation",
  "SaaS Product Development",
  "Website Maintenance",
  "Other / Discovery Consultation",
] as const;

export const BUDGET_OPTIONS = [
  "Under ₹25,000",
  "₹25,000 – ₹75,000",
  "₹75,000 – ₹2,00,000",
  "₹2,00,000 – ₹5,00,000",
  "₹5,00,000+",
  "Not sure yet",
] as const;

export const BUSINESS_CATEGORIES = [
  "Retail & Wholesale",
  "Manufacturing & Distribution",
  "Professional Services",
  "Healthcare & Clinics",
  "Education & Training",
  "E-commerce & D2C",
  "Logistics & Field Services",
  "Startup / SaaS",
  "Other MSME",
] as const;

const phoneRegex = /^[0-9+\-() ]{0,24}$/;

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(120),
  business_name: z.string().trim().max(160).optional().default(""),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(254),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Phone can include digits, spaces, +, -, and parentheses only.")
    .max(24)
    .optional()
    .default(""),
  service: z.enum(SERVICE_OPTIONS, {
    message: "Please select the service you are interested in.",
  }),
  budget: z.string().trim().max(80).optional().default(""),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters describing your goals.")
    .max(4000, "Please keep the description under 4,000 characters."),
  consent_given: z.literal(true, {
    message: "Please confirm permission so we can respond to your enquiry.",
  }),
});

export type EnquiryFormValues = z.infer<typeof enquirySchema>;

export const pilotRequestSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  business_name: z.string().trim().min(2, "Please enter your business name.").max(160),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(254),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Please enter a valid phone number.")
    .max(24)
    .optional()
    .default(""),
  business_category: z.string().trim().min(2, "Please select a business category.").max(120),
  requirements: z
    .string()
    .trim()
    .min(10, "Please describe what you would like BusinessOS to help streamline.")
    .max(3000),
  consent_given: z.literal(true, {
    message: "Please confirm consent to join the BusinessOS pilot list.",
  }),
});

export type PilotRequestFormValues = z.infer<typeof pilotRequestSchema>;

export const messageSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(254),
  subject: z.string().trim().min(2, "Please enter a subject.").max(200),
  message: z
    .string()
    .trim()
    .min(10, "Please enter a message of at least 10 characters.")
    .max(4000),
});

export type MessageFormValues = z.infer<typeof messageSchema>;

export const projectSchema = z.object({
  title: z.string().trim().min(2, "Title is required.").max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens only.")
    .min(2)
    .max(160),
  category: z.string().trim().min(2, "Category is required.").max(80),
  description: z.string().trim().min(10, "Short description must be at least 10 characters.").max(1200),
  technologies: z.array(z.string().trim().min(1).max(60)).max(20),
  image_urls: z.array(z.string().trim().url().max(1000)).max(12),
  project_url: z
    .string()
    .trim()
    .refine((v) => v === "" || /^https?:\/\//i.test(v), "URL must start with http:// or https://")
    .default(""),
  case_study: z.string().max(20000).default(""),
  published: z.boolean().default(false),
});

export type ProjectFormValues = z.infer<typeof projectSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter your admin email address."),
  password: z.string().min(6, "Enter your password."),
});

/** Safe CSV cell escaping protecting Excel/Sheets against formula injection. */
export function csvEscapeCell(value: unknown): string {
  const str = String(value ?? "");
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replaceAll('"', '""')}"`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160);
}
