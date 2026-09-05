export const COUNTRIES = [
  { name: "India", code: "IN" },
  { name: "United States", code: "US" },
  { name: "United Kingdom", code: "GB" },
  { name: "Canada", code: "CA" },
  { name: "Australia", code: "AU" },
  { name: "United Arab Emirates", code: "AE" },
  { name: "Germany", code: "DE" },
  { name: "Singapore", code: "SG" },
  { name: "France", code: "FR" },
  { name: "Netherlands", code: "NL" },
];

export const CATEGORY_SUGGESTIONS = [
  "restaurant",
  "dental clinic",
  "law firm",
  "real estate agency",
  "gym",
  "salon",
  "hotel",
  "clinic",
  "accounting firm",
  "construction company",
];

export const LEAD_STATUSES = [
  "scraped",
  "enriched",
  "verified",
  "qualified",
  "ready_for_outreach",
  "contacted",
  "replied",
  "interested",
  "ai_handling",
  "human_review_required",
  "meeting_scheduled",
  "won",
  "lost",
  "not_interested",
  "unsubscribed",
  "invalid",
  "suppressed",
  "follow_up_exhausted",
  "snoozed",
  "closed_switched",
];

export const PROJECT_OPTIONS = [
  { value: "new_website", label: "New website" },
  { value: "website_upgrade", label: "Website upgrade" },
  { value: "custom_web_app", label: "Custom web app" },
  { value: "booking_system", label: "Booking system" },
  { value: "ecommerce", label: "Ecommerce" },
  { value: "seo", label: "SEO" },
  { value: "smo", label: "SMO / social" },
  { value: "google_ads", label: "Google Ads" },
  { value: "meta_ads", label: "Meta Ads" },
  { value: "it_services", label: "IT services" },
  { value: "other", label: "Other" },
];

export function projectLabel(value: string | undefined) {
  return PROJECT_OPTIONS.find((item) => item.value === value)?.label || value || "—";
}

export const JOB_STATUSES = ["queued", "running", "paused", "completed", "failed", "cancelled"];

export const CAMPAIGN_STATUSES = ["draft", "active", "paused", "completed", "cancelled"];

export const GEMINI_CHAT_MODELS = [
  "gemini-3.6-flash",
  "gemini-2.5-flash",
  "gemini-2.5-pro",
  "gemini-1.5-flash",
  "gemini-1.5-pro",
];

export const GEMINI_EMBED_MODELS = ["text-embedding-004", "gemini-embedding-001"];

export const OPENAI_CHAT_MODELS = ["gpt-4o-mini", "gpt-4o", "gpt-4.1-mini", "gpt-4.1", "o4-mini"];

export const OPENAI_EMBED_MODELS = ["text-embedding-3-small", "text-embedding-3-large"];
