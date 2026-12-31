export type UserRole = "user" | "admin" | "super_admin";

export type LeadStatus =
  | "New"
  | "Contacted"
  | "Qualified"
  | "Proposal Sent"
  | "Converted"
  | "Lost";

export type PilotStatus =
  | "New"
  | "Reviewed"
  | "Invited"
  | "Active Pilot"
  | "Deferred";

export type MessageStatus = "Unread" | "Read" | "Replied" | "Archived";

export type FeatureStatus =
  | "Available"
  | "Pilot"
  | "In Development"
  | "Planned";

export interface ProfileRow {
  id: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface EnquiryRow {
  id: string;
  name: string;
  business_name: string;
  email: string;
  phone: string;
  service: string;
  budget: string;
  message: string;
  consent_given: boolean;
  status: LeadStatus;
  archived: boolean;
  private_notes: string;
  follow_up_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  technologies: string[];
  image_urls: string[];
  project_url: string;
  case_study: string;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface PilotRequestRow {
  id: string;
  name: string;
  business_name: string;
  email: string;
  phone: string;
  business_category: string;
  requirements: string;
  consent_given: boolean;
  status: PilotStatus;
  private_notes: string;
  created_at: string;
  updated_at: string;
}

export interface MessageRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  created_at: string;
}

export interface AuditLogRow {
  id: string;
  actor_id: string | null;
  action: string;
  resource_type: string;
  resource_id: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface SiteSettingRow {
  id: string;
  setting_key: string;
  setting_value: Record<string, unknown> | unknown[];
  updated_at: string;
}

export interface BrandSettings {
  name: string;
  tagline: string;
  founder_name: string;
  founder_role: string;
  market_focus: string;
  legal_notice: string;
  office_note: string;
}

export interface ContactSettings {
  email: string;
  whatsapp_number: string;
  phone_display: string;
  response_window: string;
  availability: string;
}

export interface SocialSettings {
  linkedin: string;
  github: string;
  x: string;
  instagram: string;
  youtube: string;
}

export interface SeoSettings {
  title_template: string;
  default_title: string;
  default_description: string;
  default_og_image: string;
}

export interface HomepageSettings {
  hero_heading: string;
  hero_subheading: string;
  announcement_enabled: boolean;
  announcement_text: string;
  announcement_href: string;
}

export interface BusinessOsModule {
  key: string;
  title: string;
  description: string;
  status: FeatureStatus;
}

export interface BusinessOsSettings {
  name: string;
  tagline: string;
  stage: string;
  summary: string;
  pilot_open: boolean;
  pilot_note: string;
  modules: BusinessOsModule[];
}

export interface BusinessOsUpdate {
  id: string;
  date: string;
  title: string;
  summary: string;
  tag: "Milestone" | "Development" | "Pilot" | "Notice";
}

export interface ServiceCatalogItem {
  slug: string;
  title: string;
  short_description: string;
  enabled: boolean;
}
